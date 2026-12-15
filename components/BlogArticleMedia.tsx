"use client";

import { useCallback, useMemo, useState, type MouseEvent } from "react";
import Lightbox from "./Lightbox";

type Props = { html: string; title: string; image?: string };
type Player = { id: string; playlist: boolean };

export default function BlogArticleMedia({ html, title, image }: Props) {
  const [player, setPlayer] = useState<Player | null>(null);
  const close = useCallback(() => setPlayer(null), []);
  const markup = useMemo(() => ({ __html: html }), [html]);

  function open(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[data-blog-player]");
    if (!link) return;
    const url = new URL(link.href);
    if (url.origin !== "https://www.youtube.com") return;
    const playlist = url.pathname === "/playlist";
    if (!playlist && url.pathname !== "/watch") return;
    const id = url.searchParams.get(playlist ? "list" : "v");
    if (!id) return;
    event.preventDefault();
    link.focus({ preventScroll: true });
    setPlayer({ id, playlist });
  }

  return (
    <>
      <div className="blog-prose" onClick={open} dangerouslySetInnerHTML={markup} />
      {player && (
        <Lightbox
          video={{ id: player.id, title, thumbnail: image }}
          playlist={player.playlist}
          onClose={close}
        />
      )}
    </>
  );
}
