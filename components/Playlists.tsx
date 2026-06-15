"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/content/site";
import { fetchPlaylist, fetchPlaylists, fixOrphans, cleanTitle } from "@/lib/client";
import type { Playlist, PlaylistTile, Video } from "@/lib/client";
import Reveal from "./Reveal";
import VideoCard from "./VideoCard";
import Lightbox from "./Lightbox";
import { ArrowRightIcon, PlaylistIcon } from "./Icons";

const ALL = "__all__";
const PAGE = 12;

function ytPlaylistUrl(id: string) {
  return `https://www.youtube.com/playlist?list=${id}`;
}

// Playlist thumbnail with a branded fallback for playlists that have no image
// (e.g. empty playlists) or whose thumbnail fails to load.
function PlaylistThumb({ thumbnail, count }: { thumbnail: string; count: string }) {
  const [failed, setFailed] = useState(false);
  const hasImage = thumbnail && !failed;
  return (
    <span className="tile__thumb">
      {hasImage ? (
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="tile__placeholder" aria-hidden="true">
          <img src="/logo.svg" alt="" width={56} height={56} />
        </span>
      )}
      {count && (
        <span className="tile__badge">
          <PlaylistIcon /> {count}
        </span>
      )}
    </span>
  );
}

export default function Playlists() {
  const featured = site.playlists.featured;
  const [activeId, setActiveId] = useState<string>(featured[0].id);
  const [cache, setCache] = useState<Record<string, Playlist>>({});
  const [tiles, setTiles] = useState<PlaylistTile[] | null>(null);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errored, setErrored] = useState<Record<string, boolean>>({});
  const [modal, setModal] = useState<Video | null>(null);
  const [expanded, setExpanded] = useState(false);

  const tabsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const tabEls = useRef<Record<string, HTMLButtonElement | null>>({});
  const loadedRef = useRef<Set<string>>(new Set());
  const inflightRef = useRef<Set<string>>(new Set());

  // Public-only guarantee: /api/playlists is the channel's playlists tab fetched
  // anonymously, so it contains PUBLIC playlists only. Featured tabs are filtered
  // against it — a non-public playlist id can never appear on the site.
  const publicIds = useMemo(() => (tiles ? new Set(tiles.map((t) => t.id)) : null), [tiles]);
  const visibleFeatured = useMemo(
    () => (publicIds ? featured.filter((f) => publicIds.has(f.id)) : featured),
    [publicIds, featured]
  );

  const loadFeatured = useCallback(async (id: string) => {
    if (loadedRef.current.has(id) || inflightRef.current.has(id)) return;
    inflightRef.current.add(id);
    setLoading((s) => ({ ...s, [id]: true }));
    try {
      const data = await fetchPlaylist(id);
      loadedRef.current.add(id);
      setCache((c) => ({ ...c, [id]: data }));
    } catch {
      setErrored((e) => ({ ...e, [id]: true }));
    } finally {
      inflightRef.current.delete(id);
      setLoading((s) => ({ ...s, [id]: false }));
    }
  }, []);

  const loadAll = useCallback(async () => {
    if (loadedRef.current.has(ALL) || inflightRef.current.has(ALL)) return;
    inflightRef.current.add(ALL);
    setLoading((s) => ({ ...s, [ALL]: true }));
    try {
      const data = await fetchPlaylists();
      loadedRef.current.add(ALL);
      setTiles(data.playlists ?? []);
    } catch {
      setErrored((e) => ({ ...e, [ALL]: true }));
    } finally {
      inflightRef.current.delete(ALL);
      setLoading((s) => ({ ...s, [ALL]: false }));
    }
  }, []);

  useEffect(() => {
    setExpanded(false);
    if (activeId === ALL) loadAll();
    else loadFeatured(activeId);
  }, [activeId, loadAll, loadFeatured]);

  // Fetch the public playlist set up-front so featured tabs can be validated.
  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // If the active featured playlist isn't public, fall back to the first public one.
  useEffect(() => {
    if (!publicIds || activeId === ALL) return;
    if (!publicIds.has(activeId)) setActiveId(visibleFeatured[0]?.id ?? ALL);
  }, [publicIds, activeId, visibleFeatured]);

  // Sliding gold underline — moves to the active tab; centers it horizontally
  // within the strip only (never scrolls the page).
  const placeIndicator = useCallback(() => {
    const el = tabEls.current[activeId];
    const ind = indicatorRef.current;
    if (el && ind) {
      ind.style.width = `${el.offsetWidth}px`;
      ind.style.transform = `translateX(${el.offsetLeft}px)`;
    }
  }, [activeId]);

  const centerTab = useCallback((id: string) => {
    const c = tabsRef.current;
    const el = tabEls.current[id];
    if (!c || !el) return;
    const target = el.offsetLeft - c.clientWidth / 2 + el.offsetWidth / 2;
    c.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, []);

  useEffect(() => {
    placeIndicator();
    const t = setTimeout(placeIndicator, 300); // re-measure after font swap
    return () => clearTimeout(t);
  }, [activeId, placeIndicator, cache, tiles]);

  useEffect(() => {
    const onResize = () => placeIndicator();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [placeIndicator]);

  const onTab = (id: string) => {
    setActiveId(id);
    requestAnimationFrame(() => centerTab(id));
  };

  function skeletons(n: number) {
    return Array.from({ length: n }).map((_, i) => (
      <div className="skeleton" key={i}>
        <div className="skeleton__thumb shimmer" />
        <div className="skeleton__line shimmer" style={{ width: "82%" }} />
        <div className="skeleton__line shimmer" style={{ width: "55%" }} />
      </div>
    ));
  }

  function renderFeatured() {
    const data = cache[activeId];
    const isError = errored[activeId];
    if (isError && !data) {
      return (
        <p className="state-msg">
          Nie udało się wczytać playlisty.{" "}
          <a className="link" href={ytPlaylistUrl(activeId)} target="_blank" rel="noopener noreferrer">
            Otwórz na YouTube <ArrowRightIcon />
          </a>
        </p>
      );
    }
    if (!data) return <div className="video-grid">{skeletons(6)}</div>;

    const videos = expanded ? data.videos : data.videos.slice(0, PAGE);
    return (
      <>
        <div className="video-grid">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} onOpen={setModal} />
          ))}
        </div>
        <div className="playlists__foot">
          {data.videos.length > PAGE && !expanded ? (
            <button className="btn btn--ghost" onClick={() => setExpanded(true)}>
              {site.playlists.showMore}
            </button>
          ) : (
            <span />
          )}
          <a className="link" href={ytPlaylistUrl(activeId)} target="_blank" rel="noopener noreferrer">
            {site.playlists.allOnYouTube} <ArrowRightIcon />
          </a>
        </div>
      </>
    );
  }

  function renderAll() {
    if (errored[ALL] && !tiles) {
      return <p className="state-msg">Nie udało się wczytać listy playlist.</p>;
    }
    if (!tiles) {
      return <div className="all-grid">{skeletons(6)}</div>;
    }
    return (
      <div className="all-grid">
        {tiles.map((t) => (
          <a className="tile" key={t.id} href={ytPlaylistUrl(t.id)} target="_blank" rel="noopener noreferrer">
            <PlaylistThumb thumbnail={t.thumbnail} count={t.videoCount} />
            <span className="tile__body">
              <span className="tile__title">{fixOrphans(cleanTitle(t.title))}</span>
              <span className="tile__more link">
                Otwórz na YouTube <ArrowRightIcon />
              </span>
            </span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <section className="section section--light" id="odcinki">
      <div className="container">
        <Reveal>
          <div className="section-head section-head--center">
            <p className="eyebrow">{site.playlists.eyebrow}</p>
            <hr className="gold-rule" />
            <h2 className="section__title">{site.playlists.title}</h2>
            <p className="section__subtitle">{site.playlists.subtitle}</p>
          </div>
        </Reveal>

        <div className="tabs__wrap">
          <div className="tabs" ref={tabsRef} role="group" aria-label="Wybierz playlistę">
            {visibleFeatured.map((pl) => (
              <button
                key={pl.id}
                ref={(el) => {
                  tabEls.current[pl.id] = el;
                }}
                className={`tab ${activeId === pl.id ? "is-active" : ""}`}
                aria-current={activeId === pl.id ? "true" : undefined}
                onClick={() => onTab(pl.id)}
              >
                {pl.name}
              </button>
            ))}
            <button
              ref={(el) => {
                tabEls.current[ALL] = el;
              }}
              className={`tab ${activeId === ALL ? "is-active" : ""}`}
              aria-current={activeId === ALL ? "true" : undefined}
              onClick={() => onTab(ALL)}
            >
              {site.playlists.allTabLabel}
            </button>
            <span className="tab-indicator" ref={indicatorRef} />
          </div>
          <span className="tabs__line" />
        </div>

        {activeId === ALL ? renderAll() : renderFeatured()}
      </div>

      {modal && <Lightbox video={modal} onClose={() => setModal(null)} />}
    </section>
  );
}
