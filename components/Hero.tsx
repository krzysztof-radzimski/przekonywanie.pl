import { site } from "@/content/site";
import { cleanTitle, fixOrphans, type PlayerItem, type Video } from "@/lib/client";
import { ArrowUpRightIcon, PlayIcon } from "./Icons";

interface Props {
  latest?: Video;
  onOpen: (video: PlayerItem) => void;
}

export default function Hero({ latest, onOpen }: Props) {
  const { trailer } = site.hero;
  return (
    <section className="hero" id="top" aria-labelledby="channel-name">
      <img
        className="hero__image"
        src="/images/bible-at-dawn.webp"
        alt=""
        width={1983}
        height={793}
        fetchPriority="high"
      />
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
