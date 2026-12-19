"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { cleanTitle, fetchPlaylists, fixOrphans, onPlaylistRefresh, type PlaylistTile } from "@/lib/client";
import { ArrowRightIcon, ChevronIcon, PlaylistIcon } from "./Icons";

export interface Series {
  id: string;
  title: string;
  cover: string;
  count?: string;
  blurb?: string;
}

interface Props {
  selectedId?: string;
  musicCount?: string;
  onSelect: (series: Series) => void;
}

function seriesList(tiles: PlaylistTile[] | null, expanded: boolean) {
  // Po pobraniu kanału pokazujemy tylko te cykle, które nadal są publiczne.
  const available = new Map(tiles?.map(tile => [tile.id, tile]));
  const series: Series[] = [];
  for (const { id, name, cover, blurb } of site.playlists.featured) {
    if (tiles && !available.has(id)) continue;
    series.push({ id, title: name, cover, blurb, count: available.get(id)?.videoCount });
    available.delete(id);
  }
  if (expanded) {
    for (const tile of available.values()) {
      series.push({
        id: tile.id,
        title: cleanTitle(tile.title),
        cover: tile.thumbnail,
        count: tile.videoCount,
      });
    }
  }
  return series;
}

export default function Playlists({ selectedId, musicCount, onSelect }: Props) {
  const [tiles, setTiles] = useState<PlaylistTile[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const rail = useRef<HTMLDivElement>(null);
  const series = seriesList(tiles, expanded);

  useEffect(() => {
    if (failed) return;
    let alive = true;
    let pending = false;
    async function load(initial = false) {
      if (pending) return;
      pending = true;
      try {
        const data = await fetchPlaylists();
        if (!data.playlists.length) throw new Error("Brak playlist kanału");
        if (alive) setTiles(data.playlists);
      } catch {
        if (alive && initial) setFailed(true);
      } finally {
        pending = false;
      }
    }
    load(true);
    const unsubscribe = onPlaylistRefresh(load);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [failed]);

  useEffect(() => {
    const row = rail.current;
    if (!row || expanded) return;
    const measure = () => {
      const start = row.scrollLeft <= 1;
      const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, [expanded, series.length]);

  function scrollSeries(direction: number) {
    const row = rail.current;
    const first = row?.children[0] as HTMLElement | undefined;
    const second = row?.children[1] as HTMLElement | undefined;
    if (!first || !second) return;
    row?.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  return (
    <section className="series section--dark" id="serie" aria-labelledby="series-title">
      <div className="container">
        <div className="series__head">
          <h2 id="series-title" className="section__title">{site.playlists.title}</h2>
          {tiles ? (
            <button type="button" className="link series__all" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="series-list">
              {expanded ? "Wyróżnione serie" : site.playlists.allTabLabel}
              <ArrowRightIcon />
            </button>
          ) : (
            <a className="link series__all" href={site.youtubeUrl + "/playlists"} target="_blank" rel="noopener noreferrer">
              {site.playlists.allTabLabel} <ArrowRightIcon />
            </a>
          )}
          {!expanded && !(edges.start && edges.end) && (
            <div className="series__controls">
              <button type="button" aria-label="Poprzednie serie" aria-controls="series-list" disabled={edges.start} onClick={() => scrollSeries(-1)}>
                <ChevronIcon />
              </button>
              <button type="button" aria-label="Następne serie" aria-controls="series-list" disabled={edges.end} onClick={() => scrollSeries(1)}>
                <ChevronIcon />
              </button>
            </div>
          )}
        </div>
        <div ref={rail} id="series-list" className={`series__list ${expanded ? "is-expanded" : ""}`}>
          {series.map(item => (
            <a
              key={item.id}
              className="series-card"
              href={`https://www.youtube.com/playlist?list=${item.id}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-current={item.id === selectedId ? "true" : undefined}
              onClick={event => {
                if (!tiles || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onSelect(item);
              }}
            >
              <span className="series-card__cover">
                {item.cover && (
                  <img
                    src={item.cover}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={event => { event.currentTarget.hidden = true; }}
                  />
                )}
              </span>
              <span className="series-card__title">{fixOrphans(item.title)}</span>
              <span className="series-card__count">
                <PlaylistIcon /> {(item.id === site.music.id && musicCount) || item.count || "Playlista"}
              </span>
            </a>
          ))}
        </div>
        {failed && (
          <p className="series__status" role="status">
            Nie udało się pobrać playlist. Okładki prowadzą bezpośrednio do YouTube.{" "}
            <button type="button" className="link" onClick={() => setFailed(false)}>Spróbuj ponownie</button>
          </p>
        )}
        {tiles && !series.length && <p className="series__status">Brak wyróżnionych serii.</p>}
      </div>
    </section>
  );
}
