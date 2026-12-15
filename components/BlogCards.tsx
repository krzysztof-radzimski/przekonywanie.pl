import Link from "next/link";
import { site } from "@/content/site";
import { blogEntryHref, type BlogEntry } from "@/lib/blog";
import { fixOrphans, formatDate } from "@/lib/client";

export default function BlogCards({ entries }: { entries: BlogEntry[] }) {
  return (
    <ul className="blog-grid">
      {entries.map(entry => (
        <li key={entry.slug}>
          <Link className="blog-card" href={blogEntryHref(entry.slug)} prefetch={false}>
            {entry.image && (
              <span className="blog-card__thumb">
                <img src={entry.image} alt="" loading="lazy" decoding="async" />
              </span>
            )}
            <span className="blog-card__body">
              <time className="blog-card__date" dateTime={entry.date}>{formatDate(entry.date, "UTC")}</time>
              <span className="blog-card__title">{fixOrphans(entry.title)}</span>
              {entry.description && (
                <span className="blog-card__excerpt">{fixOrphans(entry.description)}</span>
              )}
              <span className="blog-card__more link" aria-hidden="true">{site.blog.readMore}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
