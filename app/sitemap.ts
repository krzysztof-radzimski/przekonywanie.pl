import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { blogCategoryHref, blogEntryHref, getBlogCategories, getBlogEntries } from "@/lib/blog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = getBlogEntries();
  const categories = getBlogCategories(entries.filter(entry => entry.kind === "posts"));
  const routes = ["/", site.blogUrl, site.legal.privacyUrl, ...categories.map(blogCategoryHref)];
  return [
    ...routes.map(route => ({ url: new URL(route, site.seo.url).href })),
    ...entries.map(entry => ({ url: new URL(blogEntryHref(entry.slug), site.seo.url).href })),
  ];
}
