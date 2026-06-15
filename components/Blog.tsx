"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { fetchBlog, fixOrphans, formatDate } from "@/lib/client";
import type { BlogPost } from "@/lib/client";
import Reveal from "./Reveal";
import { ArrowRightIcon } from "./Icons";

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchBlog()
      .then((d) => {
        if (alive) setPosts(d.posts ?? []);
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Soft-fail: hide the whole section if the blog feed is empty/unavailable.
  if (error || (posts && posts.length === 0)) return null;

  return (
    <section className="section section--light" id="blog">
      <div className="container">
        <Reveal>
          <div className="section-head blog__head">
            <div>
              <p className="eyebrow">{site.blog.eyebrow}</p>
              <hr className="gold-rule" />
              <h2 className="section__title">{site.blog.title}</h2>
            </div>
            <a className="link" href={site.blogUrl} target="_blank" rel="noopener noreferrer">
              {site.blog.allPosts} <ArrowRightIcon />
            </a>
          </div>
        </Reveal>

        <div className="blog-grid">
          {posts
            ? posts.map((p) => (
                <a className="blog-card" key={p.url} href={p.url} target="_blank" rel="noopener noreferrer">
                  {p.thumbnail ? (
                    <span className="blog-card__thumb">
                      <img src={p.thumbnail} alt="" loading="lazy" />
                    </span>
                  ) : null}
                  <span className="blog-card__body">
                    {p.date && <span className="blog-card__date">{formatDate(p.date)}</span>}
                    <span className="blog-card__title">{fixOrphans(p.title)}</span>
                    <span className="blog-card__excerpt">{fixOrphans(p.excerpt)}</span>
                    <span className="blog-card__more link">
                      {site.blog.readMore} <ArrowRightIcon />
                    </span>
                  </span>
                </a>
              ))
            : Array.from({ length: 3 }).map((_, i) => (
                <div className="skeleton" key={i}>
                  <div className="skeleton__thumb shimmer" />
                  <div className="skeleton__line shimmer" style={{ width: "40%" }} />
                  <div className="skeleton__line shimmer" style={{ width: "85%" }} />
                  <div className="skeleton__line shimmer" style={{ width: "70%" }} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}
