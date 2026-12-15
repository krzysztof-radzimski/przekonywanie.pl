import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogArticleMedia from "@/components/BlogArticleMedia";
import BlogCards, { PostMeta } from "@/components/BlogCards";
import BlogContents from "@/components/BlogContents";
import { ArrowRightIcon } from "@/components/Icons";
import { site } from "@/content/site";
import { blogCategoryHref, blogEntryHref, blogPreview, getBlogEntries, renderBlogBody } from "@/lib/blog";
import { fixOrphans } from "@/lib/client";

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
  const images = [{ url: entry.image ?? "/images/blog-study.webp", alt: entry.imageAlt || entry.title }];
  const openGraph = { title, description, url, images };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: entry.kind === "posts"
      ? { ...openGraph, type: "article", publishedTime: entry.date, authors: [entry.author] }
      : { ...openGraph, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function BlogArticle({ params }: Props) {
  const entry = await findEntry(params);
  const { html, headings } = renderBlogBody(entry);
  const related = getBlogEntries().filter(post =>
    post.kind === "posts" && post.slug !== entry.slug &&
    post.categories.some(name => entry.categories.includes(name))
  ).slice(0, 3);
  return (
    <>
      <article className="blog-entry">
        <header className={`blog-entry__head section--dark${entry.image ? "" : " is-plain"}`}>
          <div className="container">
            <div>
              <Link className="blog-back" href={site.blogUrl}><ArrowRightIcon /> Wszystkie wpisy</Link>
              <h1>{fixOrphans(entry.title)}</h1>
              {entry.kind === "posts" && (
                <PostMeta date={entry.date} minutes={entry.minutes} author={entry.author} />
              )}
              {entry.categories.length > 0 && (
                <ul className="blog-entry__categories" aria-label="Kategorie wpisu">
                  {entry.categories.map(category => (
                    <li key={category}><Link href={blogCategoryHref(category)}>{category}</Link></li>
                  ))}
                </ul>
              )}
            </div>
            {entry.image && (
              <img className="blog-entry__image" src={entry.image} alt={entry.imageAlt ?? ""} fetchPriority="high" />
            )}
          </div>
        </header>
        <div className="container blog-reading">
          <BlogContents headings={headings} />
          {html.includes("data-blog-player=")
            ? <BlogArticleMedia html={html} title={entry.title} image={entry.image} />
            : <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
      </article>
      {related.length > 0 && (
        <section className="container blog-related" aria-labelledby="related-title">
          <div className="blog__head">
            <h2 className="section__title" id="related-title">Przeczytaj także</h2>
            <Link className="link" href={site.blogUrl}>{site.blog.allPosts} <ArrowRightIcon /></Link>
          </div>
          <BlogCards entries={related.map(blogPreview)} />
        </section>
      )}
    </>
  );
}
