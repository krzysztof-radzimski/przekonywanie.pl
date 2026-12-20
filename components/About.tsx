"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { fetchChannel, fixOrphans, type Channel } from "@/lib/client";
import Reveal from "./Reveal";
import { YouTubeIcon, ArrowUpRightIcon } from "./Icons";

export default function About() {
  const [channel, setChannel] = useState<Channel | null>(null);

  useEffect(() => {
    let alive = true;
    fetchChannel().then(data => {
      if (alive) setChannel(data);
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const { about } = site;
  const stats = [channel?.subscribersText, channel?.videosText].filter(Boolean).join(" · ");

  return (
    <section className="section section--light about" id="o-kanale">
      <div className="container">
        <Reveal className="about__grid">
          <div className="about__profile">
            <img
              className="avatar"
              src={site.brand.logo}
              alt=""
              width={104}
              height={104}
              loading="lazy"
            />
            <p className="eyebrow">{about.eyebrow}</p>
            <h2 className="section__title">{about.authorName}</h2>
            <a className="link" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
              {site.handle} <ArrowUpRightIcon />
            </a>
            {stats && <p className="about__stats">{stats}</p>}
            <a className="btn btn--gold" href={site.youtubeSubscribeUrl} target="_blank" rel="noopener noreferrer">
              <YouTubeIcon /> Subskrybuj na YouTube
            </a>
            <nav className="about__links" aria-label="Więcej o autorze">
              {about.pages.map(({ slug, label }) => (
                <Link key={slug} className="btn btn--ghost btn--sm" href={`${site.blogUrl}${slug}/`}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="about__body">
            <p className="pull-quote">{about.pullQuote}</p>
            {about.paragraphs.map(p => <p key={p}>{fixOrphans(p)}</p>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
