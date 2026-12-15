import Link from "next/link";
import { site } from "@/content/site";
import { blogPreview, getBlogEntries } from "@/lib/blog";
import BlogCards from "./BlogCards";
import { ArrowRightIcon } from "./Icons";

export default function Blog() {
  const posts = getBlogEntries().filter(entry => entry.kind === "posts").slice(0, 6);
  if (!posts.length) return null;

  return (
    <section className="section section--light" id="blog">
      <div className="container">
        <div className="section-head blog__head">
          <div>
            <p className="eyebrow">{site.blog.eyebrow}</p>
            <hr className="gold-rule" />
            <h2 className="section__title">{site.blog.title}</h2>
          </div>
          <Link className="link" href={site.blogUrl}>
            {site.blog.allPosts} <ArrowRightIcon />
          </Link>
        </div>
        <BlogCards entries={posts.map(blogPreview)} />
      </div>
    </section>
  );
}
