"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/content/site";
import { fetchPlaylist, fetchPlaylists, fixOrphans, cleanTitle, foldText } from "@/lib/client";
import type { Playlist, PlaylistTile, Video } from "@/lib/client";
import Reveal from "./Reveal";
import VideoCard from "./VideoCard";
import Lightbox from "./Lightbox";
import { ArrowRightIcon, PlaylistIcon, SearchIcon, CloseIcon } from "./Icons";

const ALL = "__all__";
const PAGE = 12;
// Channel's hidden "all uploads" playlist (UU… mirrors the UC… channel id) —
// one fetch yields every public video, which we then search client-side.
const UPLOADS_ID = "UU" + site.channelId.slice(2);
const RESULT_CAP = 24;

function ytPlaylistUrl(id: string) {
  return `https://www.youtube.com/playlist?list=${id}`;
}

// Polish plural for "film" (1 film, 2–4 filmy, 5+ filmów).
function plVideos(n: number): string {
  const t = n % 10;
  const h = n % 100;
  if (n === 1) return "film";
  if (t >= 2 && t <= 4 && (h < 10 || h >= 20)) return "filmy";
  return "filmów";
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

  const [query, setQuery] = useState("");
  const [allVideos, setAllVideos] = useState<Video[] | null>(null);
  const [uploadsErr, setUploadsErr] = useState(false);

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
    setErrored((e) => ({ ...e, [id]: false }));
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

  // Let the visitor re-try a tab that failed to load.
  const retry = useCallback(
    (id: string) => {
      loadedRef.current.delete(id);
      setErrored((e) => ({ ...e, [id]: false }));
      if (id === ALL) loadAll();
      else loadFeatured(id);
    },
    [loadAll, loadFeatured]
  );

  // Lazily fetch every public upload once, then search runs purely client-side.
  const loadUploads = useCallback(async () => {
    if (loadedRef.current.has(UPLOADS_ID) || inflightRef.current.has(UPLOADS_ID)) return;
    inflightRef.current.add(UPLOADS_ID);
    setUploadsErr(false);
    try {
      const data = await fetchPlaylist(UPLOADS_ID);
      loadedRef.current.add(UPLOADS_ID);
      setAllVideos(data.videos);
    } catch {
      setUploadsErr(true);
    } finally {
      inflightRef.current.delete(UPLOADS_ID);
    }
  }, []);

  const q = query.trim();
  const isSearching = q.length >= 2;
  const results = useMemo(() => {
    if (!isSearching || !allVideos) return [];
    const key = foldText(q);
    return allVideos.filter((v) => foldText(cleanTitle(v.title)).includes(key));
  }, [isSearching, allVideos, q]);

  const onSearch = (value: string) => {
    setQuery(value);
    if (value.trim().length >= 2) loadUploads();
  };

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
    const isLoading = loading[activeId];
    if (isError && !data) {
      return (
        <p className="state-msg">
          Nie udało się wczytać playlisty.{" "}
          <button className="link link--btn" onClick={() => retry(activeId)}>
            Spróbuj ponownie
          </button>{" "}
          <span className="state-msg__sep">·</span>{" "}
          <a className="link" href={ytPlaylistUrl(activeId)} target="_blank" rel="noopener noreferrer">
            Otwórz na YouTube <ArrowRightIcon />
          </a>
        </p>
      );
    }
    if (!data || isLoading) return <div className="video-grid">{skeletons(6)}</div>;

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
      return (
        <p className="state-msg">
          Nie udało się wczytać listy playlist.{" "}
          <button className="link link--btn" onClick={() => retry(ALL)}>
            Spróbuj ponownie
          </button>
        </p>
      );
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

  function renderSearch() {
    if (uploadsErr && !allVideos) {
      return (
        <p className="state-msg">
          Nie udało się wczytać filmów.{" "}
          <button className="link link--btn" onClick={loadUploads}>
            Spróbuj ponownie
          </button>
        </p>
      );
    }
    if (!allVideos) return <div className="video-grid">{skeletons(6)}</div>;
    if (results.length === 0) {
      return (
        <p className="state-msg">
          Brak wyników dla „{q}”.{" "}
          <a className="link" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
            Szukaj na kanale YouTube <ArrowRightIcon />
          </a>
        </p>
      );
    }
    const shown = results.slice(0, RESULT_CAP);
    return (
      <>
        <p className="search__count">
          Znaleziono {results.length} {plVideos(results.length)} dla „{q}”
          {results.length > RESULT_CAP ? ` — pokazano pierwsze ${RESULT_CAP}` : ""}.
        </p>
        <div className="video-grid">
          {shown.map((v) => (
            <VideoCard key={v.id} video={v} onOpen={setModal} />
          ))}
        </div>
      </>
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

        <div className="searchbar">
          <SearchIcon className="searchbar__icon" />
          <input
            type="text"
            inputMode="search"
            className="searchbar__input"
            placeholder="Szukaj odcinka… (np. Koheleta, Dzieje, Psalm)"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            aria-label="Szukaj odcinka"
          />
          {query && (
            <button
              type="button"
              className="searchbar__clear"
              onClick={() => setQuery("")}
              aria-label="Wyczyść wyszukiwanie"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {isSearching ? (
          renderSearch()
        ) : (
          <>
            <div className="tabs" role="group" aria-label="Wybierz playlistę">
              {visibleFeatured.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  className={`tab ${activeId === pl.id ? "is-active" : ""}`}
                  aria-pressed={activeId === pl.id}
                  onClick={() => setActiveId(pl.id)}
                >
                  {pl.name}
                </button>
              ))}
              <button
                type="button"
                className={`tab ${activeId === ALL ? "is-active" : ""}`}
                aria-pressed={activeId === ALL}
                onClick={() => setActiveId(ALL)}
              >
                {site.playlists.allTabLabel}
              </button>
            </div>

            {activeId === ALL ? renderAll() : renderFeatured()}
          </>
        )}
      </div>

      {modal && <Lightbox video={modal} onClose={() => setModal(null)} />}
    </section>
  );
}
