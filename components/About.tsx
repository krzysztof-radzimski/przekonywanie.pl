"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { fetchChannel, fetchPlaylists, fixOrphans } from "@/lib/client";
import Reveal from "./Reveal";
import { YouTubeIcon, ArrowRightIcon } from "./Icons";

export default function About() {
  const [avatar, setAvatar] = useState<string>("/logo.png");
  const [playlistCount, setPlaylistCount] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetchChannel()
      .then((c) => {
        if (alive && c.avatar) setAvatar(c.avatar);
      })
      .catch(() => {});
    fetchPlaylists()
      .then((d) => {
        if (alive && d.playlists?.length) setPlaylistCount(d.playlists.length);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const { about } = site;
  // Keep the "Playlist" stat in sync with the live public playlist count.
  const stats = about.stats.map((s) =>
    s.caption === "Playlist" && playlistCount ? { ...s, number: String(playlistCount) } : s
  );

  return (
    <section className="section section--light" id="o-kanale">
      <div className="container">
        <Reveal>
          <div className="about__grid">
            <div className="about__media">
              <img
                className="avatar"
                src={avatar}
                alt={`${about.authorName} — ${site.brand.fullName}`}
                width={200}
                height={200}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/logo.png";
                }}
              />
              <div className="stats">
                {stats.map((s) => (
                  <div className="stat" key={s.caption}>
                    <div className="stat__num">{s.number}</div>
                    <div className="stat__cap">{s.caption}</div>
                  </div>
                ))}
              </div>
              <div className="about__actions">
                <a className="btn btn--ghost" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
                  <YouTubeIcon /> YouTube
                </a>
                <a className="btn btn--ghost" href={site.blogUrl} target="_blank" rel="noopener noreferrer">
                  Czytaj blog <ArrowRightIcon />
                </a>
              </div>
            </div>

            <div className="about__body">
              <p className="eyebrow">{about.eyebrow}</p>
              <hr className="gold-rule" />
              <h2 className="section__title">{about.authorName}</h2>
              <p className="pull-quote">{about.pullQuote}</p>
              {about.paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? "dropcap" : undefined}>
                  {fixOrphans(p)}
                </p>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
