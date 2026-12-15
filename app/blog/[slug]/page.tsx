import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogArticleMedia from "@/components/BlogArticleMedia";
import { site } from "@/content/site";
import { blogCategoryHref, blogEntryHref, getBlogEntries, renderBlogBody } from "@/lib/blog";
import { fixOrphans, formatDate } from "@/lib/client";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogEntries().map(entry => ({ slug: entry.slug }));
}

async function findEntry(params: Props["params"]) {
  const { slug } = await params;
  return getBlogEntries().find(entry => entry.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await findEntry(params);
  const title = `${entry.title} — ${site.brand.fullName}`;
  const description = entry.description || entry.title;
  const url = blogEntryHref(entry.slug);
  const images = [{ url: entry.image ?? "/logo.png", alt: entry.imageAlt || entry.title }];
  const openGraph = { title, description, url, images };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: entry.kind === "posts"
      ? { ...openGraph, type: "article", publishedTime: entry.date, authors: [entry.author] }
      : { ...openGraph, type: "website" },
    twitter: { card: entry.image ? "summary_large_image" : "summary", title, description, images },
  };
}

export default async function BlogArticle({ params }: Props) {
  const entry = await findEntry(params);
  const html = renderBlogBody(entry);
  return (
    <article className="blog-entry">
      <header className="blog-entry__head">
        <Link className="link" href={site.blogUrl}>Wszystkie wpisy</Link>
        <h1 className="blog-entry__title">{fixOrphans(entry.title)}</h1>
        {entry.kind === "posts" && (
          <div className="blog-entry__meta">
            <time dateTime={entry.date}>{formatDate(entry.date, "UTC")}</time>
            <span>{entry.author}</span>
          </div>
        )}
        {entry.categories.length > 0 && (
          <ul className="blog-entry__categories" aria-label="Kategorie wpisu">
            {entry.categories.map(category => (
              <li key={category}><Link className="link" href={blogCategoryHref(category)}>{category}</Link></li>
            ))}
          </ul>
        )}
      </header>
      {entry.image && (
        <img className="blog-entry__image" src={entry.image} alt={entry.imageAlt ?? ""} fetchPriority="high" />
      )}
      {html.includes("data-blog-player=")
        ? <BlogArticleMedia html={html} title={entry.title} image={entry.image} />
        : <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />}
    </article>
  );
}
