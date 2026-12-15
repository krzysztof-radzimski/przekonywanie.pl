import Link from "next/link";
import { site } from "@/content/site";
import type { BlogPreview } from "@/lib/blog";
import { fixOrphans, formatDate } from "@/lib/client";
import { ArrowRightIcon, ClockIcon } from "./Icons";
import "@/app/blog-cards.css";

export function PostMeta({ date, minutes, author }: { date: string; minutes: number; author?: string }) {
  return (
    <span className="post-meta">
      {author && <span>{author}</span>}
      <time dateTime={date}>{formatDate(date, "UTC")}</time>
      <span className="post-meta__time"><ClockIcon />{minutes} min czytania</span>
    </span>
  );
}

type Props = {
  entries: BlogPreview[];
  archive?: boolean;
  featureFirst?: boolean;
};

export default function BlogCards({ entries, archive, featureFirst }: Props) {
  const Heading = archive ? "h2" : "h3";
  return (
    <ul className="blog-grid">
      {entries.map((entry, index) => {
        const lead = featureFirst && index === 0;
        const initial = entry.title.match(/\p{L}/u)?.[0];
        return (
          <li key={entry.href} className={lead ? "blog-grid__lead" : undefined}>
            <Link className="blog-card" href={entry.href} prefetch={false}>
              <span className="blog-card__thumb">
                {entry.image ? (
                  <img src={entry.image} alt="" loading={lead ? "eager" : "lazy"} decoding="async" />
                ) : (
                  <span className="blog-card__initial" aria-hidden="true">{initial}</span>
                )}
              </span>
              <div className="blog-card__body">
                {lead && <span className="eyebrow blog-kicker">Najnowszy wpis</span>}
                <Heading className="blog-card__title">{fixOrphans(entry.title)}</Heading>
                <PostMeta date={entry.date} minutes={entry.minutes} />
                {entry.description && <span className="blog-card__excerpt">{fixOrphans(entry.description)}</span>}
                {lead && <span className="btn btn--gold" aria-hidden="true">{site.blog.readMore} <ArrowRightIcon /></span>}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
