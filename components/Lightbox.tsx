"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Video } from "@/lib/client";
import { fixOrphans, cleanTitle } from "@/lib/client";
import { getConsent, onConsentChange } from "@/lib/consent";
import { ArrowUpRightIcon, CloseIcon } from "./Icons";

const VALID_ID = /^[A-Za-z0-9_-]{11}$/;
const VALID_PLAYLIST = /^[A-Za-z0-9_-]{12,80}$/;

type Props = {
  video: Pick<Video, "id" | "title"> & { thumbnail?: string };
  onClose: () => void;
  playlist?: boolean;
};

export default function Lightbox({ video, onClose, playlist = false }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const validId = (playlist ? VALID_PLAYLIST : VALID_ID).test(video.id);
  const title = cleanTitle(video.title);
  const id = encodeURIComponent(video.id);
  const watchUrl = playlist ? `https://www.youtube.com/playlist?list=${id}` : `https://www.youtube.com/watch?v=${id}`;
  const embedUrl = playlist
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${id}&autoplay=1&playsinline=1&rel=0`
    : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;

  // Okno powstaje wyłącznie po kliknięciu odtwarzania. Odmowę sprawdzamy przed
  // pierwszym renderem, aby nawet na chwilę nie wczytać ramki wbrew ustawieniom.
  const [allowHere, setAllowHere] = useState(() => getConsent() !== "rejected");
  const showVideo = validId && allowHere;
  useEffect(() => onConsentChange(value => setAllowHere(value === "accepted")), []);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    // Make the rest of the page unreachable to keyboard + assistive tech.
    const bg = [
      document.querySelector(".nav, .subhead"),
      document.getElementById("main"),
      document.querySelector(".footer"),
      document.querySelector(".cookie"),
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
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title}>
      <div className="lightbox__overlay" onClick={onClose} />
      <div className="lightbox__panel" ref={panelRef}>
        <button ref={closeRef} className="lightbox__close" onClick={onClose} aria-label="Zamknij odtwarzacz">
          <CloseIcon />
        </button>
        <div className="lightbox__frame">
          {showVideo ? (
            <iframe
              src={embedUrl}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : validId ? (
            <div
              className="lightbox__consent"
              style={video.thumbnail ? { backgroundImage: `url(${video.thumbnail})` } : undefined}
            >
              <div className="lightbox__consent-inner">
                <p className="lightbox__consent-text">
                  Odtworzenie tego materiału połączy Cię z YouTube i może spowodować zapis plików
                  cookie Google. Twoje ustawienia pozostaną bez zmian.
                </p>
                <div className="lightbox__consent-actions">
                  <button
                    className="btn btn--gold"
                    onClick={() => setAllowHere(true)}
                  >
                    {playlist ? "Odtwórz tylko tę playlistę" : "Odtwórz tylko ten film"}
                  </button>
                  <a
                    className="btn btn--ghost"
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Otwórz na YouTube
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <a
              className="lightbox__fallback"
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Otwórz na YouTube
            </a>
          )}
        </div>
        <p className="lightbox__title">
          {fixOrphans(title)}
          {showVideo && (
            <a className="link" href={watchUrl} target="_blank" rel="noopener noreferrer">
              Otwórz na YouTube <ArrowUpRightIcon />
            </a>
          )}
        </p>
      </div>
    </div>,
    document.body
  );
}
