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

// Edge-cache a computed JSON payload keyed by the request URL.
// `isValid` gates caching: an empty/parse-miss payload is returned but NOT
// cached, so the next request retries instead of serving stale emptiness.
export async function withCache(
  context: any,
  compute: () => Promise<unknown>,
  sMaxAge = 1800,
  isValid: (data: any) => boolean = () => true
): Promise<Response> {
  const cache = (caches as any).default as Cache;
  const cacheKey = new Request(new URL(context.request.url).toString(), { method: "GET" });

  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const data = await compute();
  if (!isValid(data)) {
    // Don't poison the cache with an empty/unexpected result.
    return jsonResponse(data, 0, 200);
  }
  const response = jsonResponse(data, sMaxAge);
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
