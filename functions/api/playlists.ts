import { getChannelPlaylists } from "../_shared/innertube";
import { withCache, jsonResponse, PLAYLIST_TTL_SECONDS } from "../_shared/http";

const CHANNEL_ID = "UCYdJWS-hVoik3q1G7MOT9vg";

export async function onRequestGet(context: any): Promise<Response> {
  try {
    return await withCache(
      context,
      () => getChannelPlaylists(CHANNEL_ID),
      PLAYLIST_TTL_SECONDS,
      (d) => (d?.playlists?.length ?? 0) > 0
    );
  } catch (e) {
    console.error(e);
    return jsonResponse({ error: "upstream_unavailable", playlists: [] }, 60, 200);
  }
}
