// Generic HTTP helpers for Cloudflare Pages Functions.
// Files/dirs prefixed with "_" are never turned into routes.

export function jsonResponse(data: unknown, sMaxAge = 1800, status = 200): Response {
  // Errors and explicit sMaxAge<=0 must never be cached (browser or edge),
  // so a transient upstream blip doesn't get pinned for minutes.
  const cacheControl =
    status >= 400 || sMaxAge <= 0 ? "no-store" : `public, max-age=300, s-maxage=${sMaxAge}`;
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
    },
  });
}

// Edge-cache a computed JSON payload keyed by the request URL, plus a long-lived
// backup copy. `isValid` gates caching: an empty/parse-miss payload is never
// cached as fresh. If a live refresh fails or returns an invalid payload, the
// last known-good backup is served instead of an error — so a transient upstream
// (InnerTube) blip never surfaces as "failed to load" once the data has been
// fetched successfully at least once.
const BACKUP_TTL = 604800; // 7 days

export async function withCache(
  context: any,
  compute: () => Promise<unknown>,
  sMaxAge = 1800,
  isValid: (data: any) => boolean = () => true
): Promise<Response> {
  const cache = (caches as any).default as Cache;
  const url = new URL(context.request.url);
  const freshKey = new Request(url.toString(), { method: "GET" });
  const backupUrl = new URL(url.toString());
  backupUrl.searchParams.set("__backup", "1");
  const backupKey = new Request(backupUrl.toString(), { method: "GET" });

  const hit = await cache.match(freshKey);
  if (hit) return hit;

  try {
    const data = await compute();
    if (!isValid(data)) {
      const backup = await cache.match(backupKey);
      if (backup) return backup; // serve last known-good rather than emptiness
      return jsonResponse(data, 0, 200);
    }
    const response = jsonResponse(data, sMaxAge);
    context.waitUntil(cache.put(freshKey, response.clone()));
    context.waitUntil(cache.put(backupKey, jsonResponse(data, BACKUP_TTL)));
    return response;
  } catch (e) {
    console.error(e);
    const backup = await cache.match(backupKey);
    if (backup) return backup; // serve last known-good on upstream failure
    return jsonResponse({ error: "upstream_unavailable" }, 0, 502);
  }
}
