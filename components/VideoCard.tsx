import type { Video } from "@/lib/client";
import { fixOrphans, cleanTitle } from "@/lib/client";
import { PlayIcon } from "./Icons";

export default function VideoCard({
  video,
  onOpen,
}: {
  video: Video;
  onOpen: (v: Video) => void;
}) {
  const title = cleanTitle(video.title);
  return (
    <button type="button" className="video-card" onClick={() => onOpen(video)} aria-haspopup="dialog" aria-label={`Odtwórz: ${title}`}>
      <span className="video-card__thumb">
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          width={480}
          height={270}
          referrerPolicy="no-referrer"
          onError={event => {
            const image = event.currentTarget;
            const fallback = `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`;
            if (image.src === fallback) image.hidden = true;
            else image.src = fallback;
          }}
        />
        {video.lengthText && <span className="video-card__badge">{video.lengthText}</span>}
        <span className="video-card__play" aria-hidden="true">
          <PlayIcon />
        </span>
      </span>
      <span className="video-card__body">
        <span className="video-card__title">{fixOrphans(title)}</span>
        <span className="video-card__meta">
          {video.viewsText && <span>{video.viewsText}</span>}
          {video.viewsText && video.publishedText && <span className="dot">·</span>}
          {video.publishedText && <span>{video.publishedText}</span>}
        </span>
      </span>
    </button>
  );
}
