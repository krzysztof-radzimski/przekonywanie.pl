import { site } from "@/content/site";
import { cleanTitle, fixOrphans, type Video } from "@/lib/client";
import { ArrowUpRightIcon, PlayIcon } from "./Icons";

interface Props {
  latest?: Video;
  onOpen: (video: Video) => void;
}

export default function Hero({ latest, onOpen }: Props) {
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
      <div className="container">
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
    </section>
  );
}
