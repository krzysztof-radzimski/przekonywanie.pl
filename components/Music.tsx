"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { cleanTitle, fixOrphans, type PlayerItem, type Video } from "@/lib/client";
import { ArrowUpRightIcon, ChevronIcon, PlayIcon } from "./Icons";

const PAGE_SIZE = 5;
const { music } = site;

interface Props {
  tracks?: Video[] | null;
  onLoad: (id: string) => void;
  onOpen: (item: PlayerItem) => void;
}

export default function Music({ tracks, onLoad, onOpen }: Props) {
  const section = useRef<HTMLElement>(null);
  const [offset, setStart] = useState(0);
  const total = tracks?.length ?? 0;
  // Po usunięciu utworu z YouTube ostatnia strona mogła zniknąć.
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);
  const start = Math.min(offset, lastPage * PAGE_SIZE);
  const end = Math.min(start + PAGE_SIZE, total);

  // Seria wybrana wcześniej u góry strony ma już pobraną listę utworów.
  useEffect(() => {
    if (tracks !== undefined || !section.current) return;
    if (!("IntersectionObserver" in window)) {
      onLoad(music.id);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        onLoad(music.id);
      }
    }, { rootMargin: "500px" });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [tracks, onLoad]);

  return (
    <section ref={section} id="muzyka" className="music section section--dark" aria-labelledby="music-title">
      <div className="container music__grid">
        <div className="music__cover">
          <img src={music.cover} width={800} height={450} loading="lazy" alt="" />
          <p className="eyebrow">Do słuchania</p>
          <h2 className="section__title" id="music-title">{music.name}</h2>
          <button
            type="button"
            className="btn btn--gold"
            aria-haspopup="dialog"
            aria-describedby="youtube-notice"
            onClick={() => onOpen({ id: music.id, title: music.name, thumbnail: music.cover, playlist: true })}
          >
            <PlayIcon /> Odtwórz playlistę
          </button>
        </div>
        <div className="music__tracks">
          <div className="music__head">
            <a
              className="link"
              href={`https://www.youtube.com/playlist?list=${music.id}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Na YouTube — ${music.name}`}
            >
              Na YouTube <ArrowUpRightIcon />
            </a>
            {total > PAGE_SIZE && (
              <>
                <span className="music__range" role="status">
                  <span className="sr-only">Utwory </span>{start + 1}–{end} z {total}
                </span>
                <div className="music__controls">
                  <button
                    type="button"
                    aria-label="Poprzednie utwory"
                    aria-controls="music-list"
                    disabled={start === 0}
                    onClick={() => setStart(start - PAGE_SIZE)}
                  >
                    <ChevronIcon />
                  </button>
                  <button
                    type="button"
                    aria-label="Następne utwory"
                    aria-controls="music-list"
                    disabled={end === total}
                    onClick={() => setStart(end)}
                  >
                    <ChevronIcon />
                  </button>
                </div>
              </>
            )}
          </div>
          {tracks === undefined ? (
            <p className="music__message" role="status">Wczytywanie utworów…</p>
          ) : !tracks?.length ? (
            <div className="music__message" role="status">
              <p>{tracks ? "Na playliście nie ma jeszcze utworów." : "Nie udało się wczytać utworów."}</p>
              <button type="button" className="link" onClick={() => onLoad(music.id)}>Spróbuj ponownie</button>
            </div>
          ) : (
            <ol id="music-list" className="music__list" start={start + 1} aria-label="Utwory">
              {tracks.slice(start, end).map((track, index) => {
                const title = cleanTitle(track.title);
                return (
                  <li key={`${track.id}-${start + index}`}>
                    <button
                      type="button"
                      className="music__track"
                      aria-haspopup="dialog"
                      aria-describedby="youtube-notice"
                      aria-label={`Odtwórz: ${title}`}
                      onClick={() => onOpen(track)}
                    >
                      <img
                        src={track.thumbnail || music.cover}
                        width={96}
                        height={54}
                        loading="lazy"
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={event => {
                          if (event.currentTarget.getAttribute("src") !== music.cover) event.currentTarget.src = music.cover;
                        }}
                      />
                      <span>{fixOrphans(title)}</span>
                      <span className="music__duration">{track.lengthText}</span>
                      <PlayIcon />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
