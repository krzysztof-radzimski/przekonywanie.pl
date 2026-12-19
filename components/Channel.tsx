"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { site } from "@/content/site";
import { cleanTitle, fetchPlaylist, fixOrphans, foldText, onPlaylistRefresh, type PlayerItem, type Video } from "@/lib/client";
import Hero from "./Hero";
import Playlists, { type Series } from "./Playlists";
import VideoCard from "./VideoCard";
import Lightbox from "./Lightbox";
import Music from "./Music";
import { ArrowUpRightIcon, CloseIcon, SearchIcon } from "./Icons";

// Lista przesłanych filmów jest wspólna dla pierwszego ekranu, nowości i wyszukiwarki.
const UPLOADS_ID = "UU" + site.channelId.slice(2);
const PAGE = 12;

function resultCount(n: number) {
  if (n === 1) return "1 film";
  const few = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
  return `${n} ${few ? "filmy" : "filmów"}`;
}

export default function Channel({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Series | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [modal, setModal] = useState<PlayerItem | null>(null);
  const closeModal = useCallback(() => setModal(null), []);
  // Brak klucza oznacza oczekiwanie na dane, null pozwala ponowić nieudany odczyt.
  const [videos, setVideos] = useState<Partial<Record<string, Video[] | null>>>({});
  const pending = useRef(new Set<string>());
  const initialScroll = useRef(true);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim();
  const searching = term.length >= 2;
  const activeId = searching || !selected ? UPLOADS_ID : selected.id;
  const current = videos[activeId];
  const uploads = videos[UPLOADS_ID];
  const tracks = videos[site.music.id];
  const musicRequested = site.music.id in videos;
  const watchUrl = activeId === UPLOADS_ID
    ? `${site.youtubeUrl}/videos`
    : `https://www.youtube.com/playlist?list=${activeId}`;

  const load = useCallback(async (id: string) => {
    if (pending.current.has(id)) return;
    pending.current.add(id);
    // W trakcie odświeżania pozostawiamy widoczną ostatnią poprawną listę.
    setVideos(previous => previous[id] ? previous : { ...previous, [id]: undefined });
    try {
      const data = await fetchPlaylist(id);
      if (!data.videos || (id === UPLOADS_ID && !data.videos.length)) {
        throw new Error("Brak listy filmów na kanale");
      }
      setVideos(previous => ({ ...previous, [id]: data.videos }));
    } catch {
      setVideos(previous => previous[id] ? previous : { ...previous, [id]: null });
    } finally {
      pending.current.delete(id);
    }
  }, []);

  useEffect(() => {
    load(activeId);
  }, [activeId, load]);

  useEffect(() => onPlaylistRefresh(() => {
    const ids = new Set([UPLOADS_ID, activeId]);
    if (musicRequested) ids.add(site.music.id);
    ids.forEach(id => load(id));
  }), [activeId, musicRequested, load]);

  // Po wejściu z bloga lista odcinków rośnie nad kotwicą. Po ręcznym przewinięciu
  // pozostawiamy czytelnika w wybranym przez niego miejscu.
  useEffect(() => {
    if (!initialScroll.current) return;
    if (uploads !== undefined) {
      initialScroll.current = false;
      if (location.hash === "#muzyka") {
        document.getElementById("muzyka")?.scrollIntoView({ behavior: "instant" });
      }
      return;
    }
    const cancel = () => { initialScroll.current = false; };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchmove", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    return () => {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, [uploads]);

  const results = useMemo(() => {
    if (!searching || !current) return current;
    const key = foldText(term);
    return current.filter(video => foldText(cleanTitle(video.title)).includes(key));
  }, [current, searching, term]);

  function selectSeries(series: Series | null) {
    setSelected(series);
    setQuery("");
    setLimit(PAGE);
    requestAnimationFrame(() => {
      resultsHeading.current?.focus({ preventScroll: true });
      document.getElementById("odcinki")?.scrollIntoView();
    });
  }

  return (
    <>
      <Hero latest={uploads?.[0]} onOpen={setModal} />
      <Playlists
        selectedId={selected?.id}
        musicCount={tracks?.length ? resultCount(tracks.length) : undefined}
        onSelect={selectSeries}
      />
      <section id="odcinki" className="episodes section--light" aria-labelledby="episodes-title">
        <div className="container">
          <div className="episodes__head">
            <div>
              <h2 className="section__title" id="episodes-title" ref={resultsHeading} tabIndex={-1}>
                {searching ? "Wyniki wyszukiwania" : fixOrphans(selected?.title ?? site.playlists.latest)}
              </h2>
              {!searching && selected && (
                <div className="episodes__selection">
                  {selected.blurb && <span>{fixOrphans(selected.blurb)}</span>}
                  <button className="link" onClick={() => selectSeries(null)}>
                    <CloseIcon /> Wróć do najnowszych
                  </button>
                </div>
              )}
            </div>
            <div className="searchbar" role="search">
              <SearchIcon className="searchbar__icon" />
              <input
                id="szukaj"
                ref={search}
                type="text"
                inputMode="search"
                className="searchbar__input"
                placeholder="Szukaj na kanale…"
                value={query}
                onChange={event => {
                  setQuery(event.target.value);
                  setLimit(PAGE);
                }}
                aria-label="Szukaj odcinka na kanale"
              />
              {query && (
                <button
                  type="button"
                  className="searchbar__clear"
                  onClick={() => {
                    setQuery("");
                    setLimit(PAGE);
                    search.current?.focus();
                  }}
                  aria-label="Wyczyść wyszukiwanie"
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>
          {term && !searching && <p className="state-msg" role="status">Wpisz co najmniej dwa znaki.</p>}
          {results === undefined ? (
            <div className="video-grid" role="status">
              <span className="sr-only">Wczytywanie filmów…</span>
              {Array.from({ length: 4 }, (_, index) => (
                <div className="skeleton" key={index} aria-hidden="true">
                  <div className="skeleton__thumb shimmer" />
                  <div className="skeleton__line shimmer" />
                </div>
              ))}
            </div>
          ) : !results || results.length === 0 ? (
            <p className="state-msg" role="status">
              {!results ? "Nie udało się wczytać filmów." : searching ? `Brak wyników dla „${term}”.` : "Brak dostępnych odcinków."}{" "}
              {!results && <button className="link" onClick={() => load(activeId)}>Spróbuj ponownie</button>}
            </p>
          ) : (
            <>
              {searching && <p className="search__count" role="status">{resultCount(results.length)} dla „{term}”</p>}
              <div className="video-grid">
                {results.slice(0, limit).map(video => (
                  <VideoCard key={video.id} video={video} onOpen={setModal} />
                ))}
              </div>
            </>
          )}
          <div className="episodes__foot">
            {results && results.length > limit && (
              <button className="btn btn--ghost" onClick={event => {
                setLimit(limit + PAGE);
                if (event.detail === 0) {
                  requestAnimationFrame(() => document.querySelectorAll<HTMLButtonElement>(".video-card")[limit]?.focus());
                }
              }}>
                {site.playlists.showMore}
              </button>
            )}
            <a className="link" href={searching ? `${site.youtubeUrl}/search?query=${encodeURIComponent(term)}` : watchUrl} target="_blank" rel="noopener noreferrer">
              {searching ? "Szukaj na YouTube" : site.playlists.allOnYouTube} <ArrowUpRightIcon />
            </a>
          </div>
        </div>
      </section>
      {children}
      <Music tracks={tracks} onLoad={load} onOpen={setModal} />
      {modal && <Lightbox video={modal} playlist={modal.playlist} onClose={closeModal} />}
    </>
  );
}
