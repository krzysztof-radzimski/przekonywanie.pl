import { withCache, jsonResponse } from "../_shared/http";

const WP =
  "https://public-api.wordpress.com/rest/v1.1/sites/radzimski.wordpress.com/posts/?number=6";

function decodeEntities(s: string): string {
  return (s || "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&hellip;/g, "…")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function stripHtml(s: string): string {
  return decodeEntities((s || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

// Truncate on a word boundary, adding an ellipsis only when actually cut.
function clip(s: string, n: number): string {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const i = cut.lastIndexOf(" ");
  const base = (i > 40 ? cut.slice(0, i) : cut).replace(/[\s.,;:!?„"–-]+$/, "");
  return base.endsWith("…") ? base : base + "…";
}

// Only allow https URLs through to the client (drops "" and any javascript:/data:).
function safeHttps(u: unknown): string | null {
  return typeof u === "string" && /^https:\/\//i.test(u) ? u : null;
}

export async function onRequestGet(context: any): Promise<Response> {
  try {
    return await withCache(
      context,
      async () => {
        const r = await fetch(WP, { headers: { accept: "application/json" } });
        if (!r.ok) throw new Error(`WordPress -> HTTP ${r.status}`);
        const d: any = await r.json();
        const posts = (d.posts ?? [])
          .map((p: any) => ({
            title: stripHtml(p.title ?? ""),
            url: safeHttps(p.URL),
            excerpt: clip(stripHtml(p.excerpt ?? ""), 200),
            thumbnail: safeHttps(p.post_thumbnail?.URL || p.featured_image || ""),
            date: p.date ?? "",
          }))
          .filter((p: any) => p.url); // require a safe permalink
        return { posts };
      },
      3600,
      (d) => (d?.posts?.length ?? 0) > 0
    );
  } catch (e) {
    // Soft-fail: the section hides itself when posts is empty.
    console.error(e);
    return jsonResponse({ error: "upstream_unavailable", posts: [] }, 60, 200);
  }
}
