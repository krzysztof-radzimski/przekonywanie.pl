import Link from "next/link";
import { site } from "@/content/site";
import { blogCategoryHref, blogEntryHref, blogPreview, categorySlug, getBlogCategories, getBlogEntries } from "@/lib/blog";
import BlogArchiveSearch from "./BlogArchiveSearch";

export default function BlogArchive({ category }: { category?: string }) {
  const entries = getBlogEntries();
  const posts = entries.filter(entry => entry.kind === "posts");
  const pages = entries.filter(entry => entry.kind === "pages")
    .sort((a, b) => a.title.localeCompare(b.title, "pl"));
  const active = category && categorySlug(category);
  const categories = getBlogCategories(posts).map(name => {
    const slug = categorySlug(name);
    return {
      name,
      href: blogCategoryHref(name),
      current: slug === active,
      count: posts.filter(post => post.categories.some(c => categorySlug(c) === slug)).length,
    };
  });
  const selected = active ? posts.filter(post => post.categories.some(c => categorySlug(c) === active)) : posts;

  return (
    <>
      <header className="blog-masthead section--dark">
        <img src="/images/blog-study.webp" width={2172} height={724} alt="" fetchPriority="high" />
        <div className="container">
          <p className="eyebrow blog-kicker">
            {category ? <Link href={site.blogUrl}>Blog - {site.blog.name}</Link> : site.about.authorName}
          </p>
          <h1 className={category ? "blog-masthead__topic" : undefined}>
            {category ?? <>Blog - <em>{site.blog.name}</em></>}
          </h1>
          {pages.length > 0 && (
            <nav aria-label="Strony bloga" className="blog-pages">
              <ul>
                {pages.map(page => (
                  <li key={page.slug}><Link href={blogEntryHref(page.slug)}>{page.title}</Link></li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>
      <div className="container blog-archive">
        <BlogArchiveSearch
          key={active ?? "all"}
          posts={selected.map(blogPreview)}
          categories={categories}
        />
      </div>
    </>
  );
}
