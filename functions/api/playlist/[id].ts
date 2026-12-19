import { getPlaylist } from "../../_shared/innertube";
import { withCache, jsonResponse, PLAYLIST_TTL_SECONDS } from "../../_shared/http";

export async function onRequestGet(context: any): Promise<Response> {
  const id = String(context.params?.id ?? "");
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(id)) {
    return jsonResponse({ error: "invalid_id" }, 0, 400);
  }
  try {
    return await withCache(
      context,
      () => getPlaylist(id),
      PLAYLIST_TTL_SECONDS,
      (d) => (d?.videos?.length ?? 0) > 0
    );
  } catch (e) {
    console.error(e);
    return jsonResponse({ error: "upstream_unavailable" }, 60, 502);
  }
}
