"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { useConsent, setConsent, onConsentOpen, type ConsentValue } from "@/lib/consent";

export default function CookieConsent() {
  const consent = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const open = consent === null || settingsOpen;
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => onConsentOpen(() => setSettingsOpen(true)), []);

  function choose(value: ConsentValue) {
    setConsent(value);
    setSettingsOpen(false);
  }

  useEffect(() => {
    const banner = bannerRef.current;
    if (!open || !banner) return;

    const root = document.documentElement.style;
    const updateHeight = () => root.setProperty("--cookie-banner-height", `${banner.offsetHeight}px`);
    const observer = new ResizeObserver(updateHeight);
    updateHeight();
    observer.observe(banner, { box: "border-box" });

    return () => {
      observer.disconnect();
      root.removeProperty("--cookie-banner-height");
    };
  }, [open]);

  const notice = consent === null
    ? "Włączając materiał, zezwalasz na jego wczytanie z YouTube i zapis plików cookie."
    : "Odtwarzanie z YouTube może wiązać się z zapisem plików cookie.";

  if (!open) return <span id="youtube-notice" hidden>{notice}</span>;

  return (
    <div ref={bannerRef} className="cookie" role="dialog" aria-label="Zgoda na pliki cookie" aria-live="polite">
      <div className="cookie__inner">
        <div className="cookie__text">
          <p>
            <span id="youtube-notice">{notice}</span>{" "}
            <a className="link" href={site.legal.privacyUrl}>
              Szczegóły
            </a>
            .
          </p>
        </div>
        <div className="cookie__actions">
          <button className="btn btn--ghost btn--sm" onClick={() => choose("rejected")}>
            Tylko niezbędne
          </button>
          <button className="btn btn--gold btn--sm" onClick={() => choose("accepted")}>
            Zezwól zawsze
          </button>
        </div>
      </div>
    </div>
  );
}
