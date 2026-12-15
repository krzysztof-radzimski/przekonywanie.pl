"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { getConsent, setConsent, onConsentChange, onConsentOpen } from "@/lib/consent";

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Show on first visit (no choice yet); also re-openable from the footer.
    if (getConsent() === null) setOpen(true);
    const unsubscribeOpen = onConsentOpen(() => setOpen(true));
    const unsubscribeChange = onConsentChange(() => setOpen(false));
    return () => {
      unsubscribeOpen();
      unsubscribeChange();
    };
  }, []);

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

  if (!open) return null;

  return (
    <div ref={bannerRef} className="cookie" role="dialog" aria-label="Zgoda na pliki cookie" aria-live="polite">
      <div className="cookie__inner">
        <div className="cookie__text">
          <p>
            Odtwarzanie filmów z YouTube może zapisywać pliki cookie. Szczegóły w{" "}
            <a className="link" href={site.legal.privacyUrl}>
              Polityce prywatności
            </a>
            .
          </p>
        </div>
        <div className="cookie__actions">
          <button className="btn btn--ghost btn--sm" onClick={() => setConsent("rejected")}>
            Tylko niezbędne
          </button>
          <button className="btn btn--gold btn--sm" onClick={() => setConsent("accepted")}>
            Akceptuję
          </button>
        </div>
      </div>
    </div>
  );
}
