// Client-side data layer: types, fetchers against the Cloudflare Pages
// Functions (/api/*), and Polish typography helpers.

export interface Video {
  id: string;
  title: string;
  lengthText: string;
  viewsText: string;
  publishedText: string;
  thumbnail: string;
}

export type PlayerItem = Pick<Video, "id" | "title" | "thumbnail"> & { playlist?: boolean };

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

// Fetch JSON with a couple of retries — the API proxies a flaky upstream
// (InnerTube), so an occasional 5xx/blip is expected and retrying hides it.
async function getJson<T>(url: string, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: { accept: "application/json" } });
      if (res.ok) return (await res.json()) as T;
      lastErr = new Error(`${url} -> HTTP ${res.status}`);
      // Client errors (bad id, etc.) won't recover on retry.
      if (res.status >= 400 && res.status < 500 && res.status !== 429) throw lastErr;
    } catch (e) {
      lastErr = e;
    }
    if (attempt < retries) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  }
  throw lastErr;
}

export const fetchPlaylist = (id: string) => getJson<Playlist>(`/api/playlist/${id}`);
export const fetchChannel = () => getJson<Channel>(`/api/channel`);
export const fetchPlaylists = () => getJson<{ playlists: PlaylistTile[] }>(`/api/playlists`);

// Nie odpytujemy serwera w ukrytej karcie. Po powrocie sprawdzamy listy od razu.
export function onPlaylistRefresh(refresh: () => void) {
  const check = () => {
    if (!document.hidden) refresh();
  };
  const timer = window.setInterval(check, 60_000);
  document.addEventListener("visibilitychange", check);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
  };
}

// ── Polish typography ────────────────────────────────────────────────────

const NBSP = " ";

// Glue single-letter words (i o w z a u) to the next word with a non-breaking
// space so they never end a line ("sierotki"). Operates on plain strings.
// Uses a zero-width lookbehind so the preceding boundary is NOT consumed —
// otherwise adjacent orphans ("o i z Pisma") would skip every other one.
const ORPHAN_RE = /(?<=^|[\s(„"])([aiouwzAIOUWZ])[ \t]+/g;

export function fixOrphans(text: string): string {
  if (!text) return text;
  return text.replace(ORPHAN_RE, (_m, letter) => `${letter}${NBSP}`);
}

// Normalize decorated YouTube titles: fold mathematical/styled unicode letters
// to plain Latin (NFKC) and strip emoji / enclosed symbols / decoration, while
// keeping Polish diacritics. "⌛ 🅲🅲🅱 ✝️ Od początku do końca" → "Od początku do końca".
const DECORATION_RE =
  /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2460}-\u{24FF}\u{1D000}-\u{1D24F}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}]/gu;

// Squared / circled "emoji letters" (🅰🅱🅲 …) carry meaning. Fold a run back to
// plain letters when it spells a word (≥4 letters, e.g. ADWENT), but drop short
// decorative tags (CCB, TFB) that just duplicate the title text.
const ENCLOSED_RUN = /[\u{1F130}-\u{1F149}\u{1F150}-\u{1F169}\u{1F170}-\u{1F189}]+/gu;
function foldEnclosed(s: string): string {
  return s.replace(ENCLOSED_RUN, (run) => {
    let letters = "";
    for (const ch of run) {
      const cp = ch.codePointAt(0) ?? 0;
      if (cp >= 0x1f170) letters += String.fromCharCode(65 + (cp - 0x1f170));
      else if (cp >= 0x1f150) letters += String.fromCharCode(65 + (cp - 0x1f150));
      else letters += String.fromCharCode(65 + (cp - 0x1f130));
    }
    return letters.length >= 4 ? letters : "";
  });
}

export function cleanTitle(s: string): string {
  if (!s) return s;
  const stripped = foldEnclosed(s).normalize("NFKC").replace(DECORATION_RE, "");
  const trimmed = stripped
    .replace(/\s+/g, " ")
    .replace(/^[\s|·•:–—-]+|[\s|·•:–—-]+$/g, "")
    .trim();
  return trimmed || s;
}

// Accent- and case-insensitive key for search matching, e.g. "Księga" and
// "ksiega" both fold to "ksiega". NFD strips most diacritics; Polish "ł" has no
// combining form, so it is mapped explicitly.
export function foldText(s: string): string {
  return (s || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/ł/g, "l");
}

// Format a YouTube ISO date string ("2025-09-01T...") to Polish long form.
export function formatDate(iso: string, timeZone?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric", timeZone });
}
