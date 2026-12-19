// Ten sam czas dla listy filmów i liczników na okładkach serii.
export const PLAYLIST_TTL_SECONDS = 60;

export function jsonResponse(data: unknown, sMaxAge = 1800, status = 200): Response {
  // Errors and explicit sMaxAge<=0 must never be cached (browser or edge),
  // so a transient upstream blip doesn't get pinned for minutes.
  const cacheControl =
    status >= 400 || sMaxAge <= 0
      ? "no-store"
      : `public, max-age=${Math.min(300, sMaxAge)}, s-maxage=${sMaxAge}`;
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
    },
  });
}

// Ostatnia poprawna odpowiedź jest dostępna na wypadek awarii YouTube.
const BACKUP_TTL = 604800; // 7 dni

function serveBackup(backup: Response): Response {
  // Tydzień dotyczy tylko zapasu w Cloudflare. Przeglądarka ma ponowić próbę.
  const response = new Response(backup.body, backup);
  response.headers.set("cache-control", "no-store");
  return response;
}

export async function withCache(
  context: any,
  compute: () => Promise<unknown>,
  sMaxAge = 1800,
  isValid: (data: any) => boolean = () => true
): Promise<Response> {
  const cache = (caches as any).default as Cache;
  const url = new URL(context.request.url);
  const backupUrl = new URL(url);
  // Po skróceniu czasu ważności nie korzystamy z poprzedniej, godzinnej kopii.
  url.searchParams.set("__ttl", String(sMaxAge));
  const freshKey = new Request(url, { method: "GET" });
  backupUrl.searchParams.set("__backup", "1");
  const backupKey = new Request(backupUrl.toString(), { method: "GET" });

  const hit = await cache.match(freshKey);
  if (hit) return hit;

  try {
    const data = await compute();
    if (!isValid(data)) {
      const backup = await cache.match(backupKey);
      if (backup) return serveBackup(backup);
      return jsonResponse(data, 0, 200);
    }
    const response = jsonResponse(data, sMaxAge);
    context.waitUntil(cache.put(freshKey, response.clone()));
    context.waitUntil(cache.put(backupKey, jsonResponse(data, BACKUP_TTL)));
    return response;
  } catch (e) {
    console.error(e);
    const backup = await cache.match(backupKey);
    if (backup) return serveBackup(backup);
    return jsonResponse({ error: "upstream_unavailable" }, 0, 502);
  }
}
