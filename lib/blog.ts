import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { parse } from "yaml";
import { site } from "@/content/site";
import { foldText } from "@/lib/client";

const root = path.join(process.cwd(), "content", "blog");
const sections = ["posts", "pages"] as const;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
const isoDay = /^\d{4}-\d{2}-\d{2}$/;

export type BlogEntry = {
  kind: (typeof sections)[number];
  slug: string;
  title: string;
  date: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  author: string;
  categories: string[];
  body: string;
  format: "html" | "markdown";
};

function readEntry(section: BlogEntry["kind"], filename: string): BlogEntry {
  const file = path.join(root, section, filename);
  const source = readFileSync(file, "utf8");
  const header = frontMatter.exec(source);
  const slug = path.parse(filename).name;
  if (!header || !slugPattern.test(slug)) {
    throw new Error(`Nieprawidłowa nazwa pliku lub nagłówek wpisu: ${file}`);
  }

  const data = parse(header[1]) as Partial<BlogEntry> | null;
  const parsedDate = typeof data?.date === "string" ? new Date(data.date) : null;
  if (typeof data?.title !== "string" || !data.title.trim() ||
      typeof data.date !== "string" || !isoDay.test(data.date) || !parsedDate ||
      Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== data.date) {
    throw new Error(`Wpis wymaga tytułu i daty RRRR-MM-DD: ${file}`);
  }
  if (data.image !== undefined &&
      (typeof data.image !== "string" || !/^\/(?!\/)[a-z0-9/_.,%+@-]+$/i.test(data.image))) {
    throw new Error(`Okładka wpisu wymaga ścieżki do pliku w katalogu public: ${file}`);
  }
  if (data.categories !== undefined &&
      (!Array.isArray(data.categories) || data.categories.some(name =>
        typeof name !== "string" || !categorySlug(name)))) {
    throw new Error(`Kategorie wpisu muszą być listą nazw: ${file}`);
  }

  return {
    kind: section,
    slug,
    title: data.title.trim(),
    date: data.date,
    description: typeof data.description === "string" ? data.description : undefined,
    image: data.image,
    imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : undefined,
    author: typeof data.author === "string" && data.author.trim() ? data.author : site.about.authorName,
    categories: [...new Set(data.categories ?? [])],
    body: source.slice(header[0].length).trim(),
    format: path.extname(filename) === ".md" ? "markdown" : "html",
  };
}

export const getBlogEntries = cache(() => {
  const entries = sections.flatMap(section =>
    readdirSync(path.join(root, section))
      .filter(file => /\.(md|html)$/.test(file))
      .map(file => readEntry(section, file))
  );
  const slugs = new Set<string>();
  for (const entry of entries) {
    if (slugs.has(entry.slug)) throw new Error(`Powtórzony adres na blogu: ${entry.slug}`);
    slugs.add(entry.slug);
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "pl"));
});

export function blogEntryHref(slug: string): string {
  return `${site.blogUrl}${slug}/`;
}

export function categorySlug(name: string): string {
  return foldText(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function blogCategoryHref(name: string): string {
  return `${site.blogUrl}kategoria/${categorySlug(name)}/`;
}

export function getBlogCategories(entries: BlogEntry[]): string[] {
  const categories = new Map<string, string>();
  for (const entry of entries) {
    for (const name of entry.categories) categories.set(categorySlug(name), name);
  }
  return [...categories.values()].sort((a, b) => a.localeCompare(b, "pl"));
}

export function renderBlogBody(entry: BlogEntry): string {
  const html = entry.format === "markdown" ? marked.parse(entry.body, { async: false }) : entry.body;

  // Zachowujemy przypisy, tabele i podpisy w treści importowanej z WordPressa.
  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img", "figure", "figcaption", "details", "summary", "mark", "u",
    ],
    allowedAttributes: {
      "*": ["id", "class", "lang", "dir", "title", "role", "aria-label"],
      a: ["href", "rel", "target", "download", "data-blog-player"],
      img: ["src", "alt", "width", "height", "loading", "decoding"],
      th: ["scope", "colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      ol: ["start", "reversed"],
      li: ["value"],
      details: ["open"],
    },
    allowedClasses: {
      "*": [
        "has-text-align-center", "has-text-align-right", "wp-block-pullquote", "wp-block-footnotes",
        "wp-block-table", "wp-block-file", "blog-file", "blog-embed",
      ],
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => ({
        tagName,
        attribs: attribs.target === "_blank" ? { ...attribs, rel: "noopener noreferrer" } : attribs,
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: { alt: "", ...attribs, loading: "lazy", decoding: "async" },
      }),
    },
  });
}
