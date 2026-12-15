import Link from "next/link";
import { site } from "@/content/site";
import { blogCategoryHref, blogEntryHref, categorySlug, getBlogCategories, getBlogEntries } from "@/lib/blog";
import BlogCards from "./BlogCards";

export default function BlogArchive({ category }: { category?: string }) {
  const entries = getBlogEntries();
  const posts = entries.filter(entry => entry.kind === "posts");
  const pages = entries.filter(entry => entry.kind === "pages")
    .sort((a, b) => a.title.localeCompare(b.title, "pl"));
  const categories = getBlogCategories(posts);
  const activeCategory = category ? categorySlug(category) : undefined;
  const visiblePosts = activeCategory
    ? posts.filter(entry => entry.categories.some(name => categorySlug(name) === activeCategory))
    : posts;

  return (
    <>
      <header className="section-head blog-index__head">
        <h1 className="section__title">{category ?? "Blog"}</h1>
        <hr className="gold-rule" />
        {pages.length > 0 && (
          <nav aria-label="Strony bloga" className="blog-pages">
            <ul>
              {pages.map(page => (
                <li key={page.slug}><Link className="link" href={blogEntryHref(page.slug)}>{page.title}</Link></li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      {categories.length > 0 && (
        <nav className="blog-categories" aria-label="Kategorie wpisów">
          <ul>
            <li>
              <Link href={site.blogUrl} aria-current={activeCategory ? undefined : "page"}>Wszystkie wpisy</Link>
            </li>
            {categories.map(name => (
              <li key={name}>
                <Link
                  href={blogCategoryHref(name)}
                  aria-current={categorySlug(name) === activeCategory ? "page" : undefined}
                  prefetch={false}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {visiblePosts.length ? <BlogCards entries={visiblePosts} /> : <p>Na razie brakuje wpisów w archiwum.</p>}
    </>
  );
}
