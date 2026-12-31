import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { cleanTitle, fixOrphans, type PlayerItem, type Video } from "@/lib/client";
import { ArrowUpRightIcon, PauseIcon, PlayIcon } from "./Icons";

interface Props {
  latest?: Video;
  onOpen: (video: PlayerItem) => void;
}

const poster = "/images/lake-at-dawn.webp";

function HeroBackground() {
  const video = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [motion, setMotion] = useState(false);
  const [playing, setPlaying] = useState(false);

  function playBackground(player: HTMLVideoElement) {
    void player.play().catch((error: DOMException) => {
      // Po blokadzie autostartu lub przerwaniu ładowania można ponowić próbę przyciskiem.
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") setMotion(false);
    });
  }

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotion(!preference.matches);
      if (preference.matches) setPlaying(false);
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!player) return;

    // Po powrocie do nagłówka respektujemy pauzę wybraną przez czytelnika.
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && !pausedByUser.current) {
        playBackground(player);
      } else {
        player.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      player.pause();
    };
  }, [motion]);

  function togglePlayback() {
    const player = video.current;
    if (!player) return;
    pausedByUser.current = !player.paused;
    if (pausedByUser.current) player.pause();
    else playBackground(player);
  }

  if (!motion) {
    return <img className="hero__image" src={poster} alt="" width={1920} height={768} fetchPriority="high" />;
  }

  const label = playing ? site.hero.pauseBackground : site.hero.playBackground;
  return (
    <>
      <video
        ref={video}
        className="hero__image"
        poster={poster}
        src="/images/lake-at-dawn.mp4"
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setMotion(false)}
      />
      <button className="hero__motion" type="button" aria-label={label} title={label} onClick={togglePlayback}>
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
}

export default function Hero({ latest, onOpen }: Props) {
  const { trailer } = site.hero;
  return (
    <section className="hero" id="top" aria-labelledby="channel-name">
      <HeroBackground />
      <div className="container hero__grid">
        <div>
          <p className="eyebrow hero__author">{site.about.authorName}</p>
          <h1 className="hero__title" id="channel-name">
            {site.brand.name} <em>{site.brand.nameAccent}</em>
          </h1>
          <p className="hero__description">{fixOrphans(site.hero.description)}</p>
          <div className="hero__actions">
            {latest ? (
              <button
                className="btn btn--gold"
                type="button"
                aria-haspopup="dialog"
                aria-describedby="youtube-notice"
                aria-label={`${site.hero.primaryCta}: ${cleanTitle(latest.title)}`}
                title={cleanTitle(latest.title)}
                onClick={() => onOpen(latest)}
              >
                <PlayIcon /> {site.hero.primaryCta}
              </button>
            ) : (
              <a className="btn btn--gold" href={`${site.youtubeUrl}/videos`} target="_blank" rel="noopener noreferrer">
                <PlayIcon /> Oglądaj odcinki
              </a>
            )}
            <a className="btn btn--ghost" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
              {site.hero.secondaryCta} <ArrowUpRightIcon />
            </a>
          </div>
        </div>
        <a
          href={`https://youtu.be/${trailer.id}`}
          className="hero__trailer"
          aria-haspopup="dialog"
          aria-describedby="youtube-notice"
          aria-label={`Odtwórz: ${trailer.title} (${trailer.lengthText})`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={event => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            onOpen(trailer);
          }}
        >
          <img src={trailer.thumbnail} width={960} height={540} alt="" />
          <span className="hero__caption"><PlayIcon /> {trailer.title}</span>
          <span className="hero__duration">{trailer.lengthText}</span>
        </a>
      </div>
    </section>
  );
}
