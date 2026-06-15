"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Video } from "@/lib/client";
import { fixOrphans } from "@/lib/client";
import { CloseIcon } from "./Icons";

const VALID_ID = /^[A-Za-z0-9_-]{11}$/;

export default function Lightbox({ video, onClose }: { video: Video; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const validId = VALID_ID.test(video.id);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    // Make the rest of the page unreachable to keyboard + assistive tech.
    const bg = [
      document.querySelector(".nav"),
      document.getElementById("main"),
      document.querySelector(".footer"),
    ].filter((el): el is HTMLElement => el !== null);
    bg.forEach((el) => el.setAttribute("inert", ""));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
          'button, iframe, a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      bg.forEach((el) => el.removeAttribute("inert"));
      prevFocus?.focus?.();
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={video.title}>
      <div className="lightbox__overlay" onClick={onClose} />
      <div className="lightbox__panel" ref={panelRef}>
        <button ref={closeRef} className="lightbox__close" onClick={onClose} aria-label="Zamknij odtwarzacz">
          <CloseIcon />
        </button>
        <div className="lightbox__frame">
          {validId ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <a
              className="lightbox__fallback"
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Otwórz na YouTube
            </a>
          )}
        </div>
        <p className="lightbox__title">{fixOrphans(video.title)}</p>
      </div>
    </div>,
    document.body
  );
}
