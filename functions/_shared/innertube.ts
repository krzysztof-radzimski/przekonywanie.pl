// InnerTube (YouTube's private "youtubei/v1" API) client + parsers.
// Runs on the Cloudflare Workers runtime inside Pages Functions, so it can
// reach YouTube server-side (the browser is blocked by CORS). No API key/quota
// of the official Data API is used — this is the same endpoint the YT web app hits.

const INNERTUBE_KEY = "AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8";
const CLIENT = {
  clientName: "WEB",
  clientVersion: "2.20240101.00.00",
  hl: "pl",
  gl: "PL",
};
const BASE = "https://www.youtube.com/youtubei/v1";

export interface Video {
  id: string;
  title: string;
  lengthText: string;
  viewsText: string;
  publishedText: string;
  thumbnail: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  videoCount: string;
  viewsText: string;
  videos: Video[];
}

export interface Channel {
  title: string;
  description: string;
  avatar: string;
  banner: string;
  subscribersText: string;
  videosText: string;
  handle: string;
}

export interface PlaylistTile {
  id: string;
  title: string;
  videoCount: string;
  thumbnail: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// InnerTube intermittently returns a 5xx (or a network blip) when called from
// datacenter IPs. Retry a few times with a short backoff so a single bad roll
// doesn't surface to the visitor as "failed to load".
async function browse(body: Record<string, unknown>, attempts = 3): Promise<any> {
  let lastErr: unknown = new Error("InnerTube browse failed");
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${BASE}/browse?key=${INNERTUBE_KEY}&prettyPrint=false`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          origin: "https://www.youtube.com",
          referer: "https://www.youtube.com/",
          "user-agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "x-youtube-client-name": "1",
          "x-youtube-client-version": CLIENT.clientVersion,
        },
        body: JSON.stringify({ context: { client: CLIENT }, ...body }),
      });
      if (res.ok) return await res.json();
      lastErr = new Error(`InnerTube browse -> HTTP ${res.status}`);
    } catch (e) {
      lastErr = e;
    }
    if (i < attempts - 1) await sleep(180 * (i + 1));
  }
  throw lastErr;
}

function last<T>(arr: T[] | undefined | null): T | undefined {
  return arr && arr.length ? arr[arr.length - 1] : undefined;
}

// Deep-search an object for the first real YouTube thumbnail URL.
function findThumb(o: any): string {
  let found = "";
  const visit = (x: any) => {
    if (found || x == null) return;
    if (typeof x === "string") {
      if (/i\.ytimg\.com\/vi\//.test(x)) found = x;
      return;
    }
    if (Array.isArray(x)) {
      for (const e of x) {
        visit(e);
        if (found) return;
      }
      return;
    }
    if (typeof x === "object") {
      for (const k in x) {
        visit(x[k]);
        if (found) return;
      }
    }
  };
  visit(o);
  return found;
}

// A "lockupViewModel" is YouTube's current component model for a video tile.
function parseLockup(node: any): Video | null {
  const lvm = node?.lockupViewModel;
  if (!lvm || !lvm.contentId) return null;

  const md = lvm.metadata?.lockupMetadataViewModel;
  const title: string = md?.title?.content ?? "";

  // Duration badge lives in the thumbnail's bottom overlay.
  let lengthText = "";
  const overlays = lvm.contentImage?.thumbnailViewModel?.overlays ?? [];
  for (const o of overlays) {
    const badges =
      o?.thumbnailBottomOverlayViewModel?.badges ??
      o?.thumbnailOverlayBadgeViewModel?.badges ??
      [];
    for (const b of badges) {
      const t: string | undefined = b?.thumbnailBadgeViewModel?.text;
      if (t && /^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(t.trim())) lengthText = t.trim();
    }
  }

  // Metadata rows hold "X wyświetleń" and "Y temu".
  let viewsText = "";
  let publishedText = "";
  const rows = md?.metadata?.contentMetadataViewModel?.metadataRows ?? [];
  for (const r of rows) {
    const parts: string[] = (r?.metadataParts ?? [])
      .map((p: any) => p?.text?.content)
      .filter(Boolean);
    for (const p of parts) {
      if (/wyświetl/i.test(p)) viewsText = p;
      else if (/temu/i.test(p)) publishedText = p;
    }
  }

  return {
    id: lvm.contentId,
    title,
    lengthText,
    viewsText,
    publishedText,
    // Derive a stable thumbnail from the id (InnerTube urls carry signed params).
    thumbnail: `https://i.ytimg.com/vi/${lvm.contentId}/hqdefault.jpg`,
  };
}

function collectItems(json: any): any[] {
  const tabs = json?.contents?.twoColumnBrowseResultsRenderer?.tabs ?? [];
  const content = tabs[0]?.tabRenderer?.content;
  const sections = content?.sectionListRenderer?.contents ?? [];
  let items: any[] = [];
  for (const s of sections) {
    const c = s?.itemSectionRenderer?.contents ?? [];
    items = items.concat(c);
    // Fallback for grid/rich layouts.
    const grid = s?.itemSectionRenderer?.contents?.[0]?.gridRenderer?.items;
    if (grid) items = items.concat(grid);
  }
  return items;
}

function findContinuationToken(items: any[]): string {
  for (const it of items) {
    const t = it?.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token;
    if (t) return t;
  }
  return "";
}

const MAX_PAGES = 5; // ~100 items/page -> up to ~500 videos

export async function getPlaylist(playlistId: string): Promise<Playlist> {
  let json = await browse({ browseId: "VL" + playlistId });
  let firstItems = collectItems(json);

  // Datacenter IPs sometimes get an empty/consent response even with HTTP 200;
  // re-fetch a couple of times before giving up so the playlist still loads.
  for (let i = 0; i < 2 && firstItems.length === 0; i++) {
    await sleep(200);
    json = await browse({ browseId: "VL" + playlistId });
    firstItems = collectItems(json);
  }

  const videos: Video[] = firstItems
    .map(parseLockup)
    .filter((v): v is Video => v !== null);

  // Follow continuation tokens — YouTube paginates ~100 items per page.
  let token = findContinuationToken(firstItems);
  let pages = 0;
  while (token && pages < MAX_PAGES) {
    pages++;
    const cont = await browse({ continuation: token });
    const contItems: any[] = (cont?.onResponseReceivedActions ?? []).flatMap(
      (a: any) => a?.appendContinuationItemsAction?.continuationItems ?? []
    );
    if (contItems.length === 0) break;
    for (const v of contItems.map(parseLockup)) if (v) videos.push(v);
    token = findContinuationToken(contItems);
  }

  const ph = json?.header?.pageHeaderRenderer;
  const phvm = ph?.content?.pageHeaderViewModel;
  const title: string = ph?.pageTitle ?? phvm?.title?.dynamicTextViewModel?.text?.content ?? "";
  const description: string =
    phvm?.description?.descriptionPreviewViewModel?.description?.content ?? "";

  let videoCount = "";
  let viewsText = "";
  const rows = phvm?.metadata?.contentMetadataViewModel?.metadataRows ?? [];
  for (const r of rows) {
    const parts: string[] = (r?.metadataParts ?? [])
      .map((p: any) => p?.text?.content)
      .filter(Boolean);
    for (const p of parts) {
      if (/film/i.test(p)) videoCount = p;
      else if (/wyświetl/i.test(p)) viewsText = p;
    }
  }

  return { id: playlistId, title, description, videoCount, viewsText, videos };
}

export async function getChannel(channelId: string): Promise<Channel> {
  const json = await browse({ browseId: channelId });

  const meta = json?.metadata?.channelMetadataRenderer ?? {};
  const phvm = json?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;

  const banner =
    last<any>(phvm?.banner?.imageBannerViewModel?.image?.sources)?.url ?? "";
  const avatar =
    last<any>(meta?.avatar?.thumbnails)?.url ??
    last<any>(
      phvm?.image?.decoratedAvatarViewModel?.avatar?.avatarViewModel?.image?.sources
    )?.url ??
    "";

  let subscribersText = "";
  let videosText = "";
  const rows = phvm?.metadata?.contentMetadataViewModel?.metadataRows ?? [];
  for (const r of rows) {
    const parts: string[] = (r?.metadataParts ?? [])
      .map((p: any) => p?.text?.content)
      .filter(Boolean);
    for (const p of parts) {
      if (/subskry/i.test(p)) subscribersText = p;
      else if (/film/i.test(p)) videosText = p;
    }
  }

  return {
    title: meta?.title ?? "",
    description: meta?.description ?? "",
    avatar,
    banner,
    subscribersText,
    videosText,
    handle: "@przekonywanie",
  };
}

// Deep-search a lockup for its "N filmów / odcinków" count (lives in a
// collection-thumbnail overlay badge, not the metadata rows).
function findCountText(o: any): string {
  let found = "";
  const visit = (x: any) => {
    if (found || x == null) return;
    if (typeof x === "string") {
      if (/^[\d  .,]+\s*(film|odcin)/i.test(x.trim())) found = x.trim();
      return;
    }
    if (Array.isArray(x)) {
      for (const e of x) {
        visit(e);
        if (found) return;
      }
      return;
    }
    if (typeof x === "object") {
      for (const k in x) {
        visit(x[k]);
        if (found) return;
      }
    }
  };
  visit(o);
  return found;
}

function parsePlaylistTile(it: any): PlaylistTile | null {
  const lvm = it?.lockupViewModel;
  if (!lvm?.contentId) return null;
  const title: string = lvm.metadata?.lockupMetadataViewModel?.title?.content ?? "";
  return {
    id: lvm.contentId,
    title,
    videoCount: findCountText(lvm),
    thumbnail: findThumb(lvm),
  };
}

// All PUBLIC playlists from a channel's "Playlists" tab. Fetched anonymously,
// so unlisted/private playlists are never returned. Follows continuation so the
// full public set is captured (not just the first page).
export async function getChannelPlaylists(channelId: string): Promise<{ playlists: PlaylistTile[] }> {
  const json = await browse({ browseId: channelId, params: "EglwbGF5bGlzdHPyBgQKAkIA" });
  const tabs = json?.contents?.twoColumnBrowseResultsRenderer?.tabs ?? [];
  const selected = tabs.find((t: any) => t?.tabRenderer?.selected) ?? tabs[tabs.length - 1] ?? tabs[0];
  const sections = selected?.tabRenderer?.content?.sectionListRenderer?.contents ?? [];

  let items: any[] = [];
  for (const s of sections) {
    items = items.concat(
      s?.itemSectionRenderer?.contents?.[0]?.gridRenderer?.items ??
        s?.itemSectionRenderer?.contents ??
        []
    );
  }

  const seen = new Set<string>();
  const playlists: PlaylistTile[] = [];
  const addAll = (arr: any[]) => {
    for (const it of arr) {
      const tile = parsePlaylistTile(it);
      if (tile && !seen.has(tile.id)) {
        seen.add(tile.id);
        playlists.push(tile);
      }
    }
  };
  addAll(items);

  let token = findContinuationToken(items);
  let pages = 0;
  while (token && pages < MAX_PAGES) {
    pages++;
    const cont = await browse({ continuation: token });
    const contItems: any[] = (cont?.onResponseReceivedActions ?? []).flatMap(
      (a: any) => a?.appendContinuationItemsAction?.continuationItems ?? []
    );
    if (contItems.length === 0) break;
    addAll(contItems);
    token = findContinuationToken(contItems);
  }

  return { playlists };
}
