"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { YouTubeIcon, MenuIcon, CloseIcon } from "./Icons";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container nav__inner">
        <a className="nav__brand" href="#top" aria-label={site.brand.fullName}>
          <img src="/logo.svg" alt="" width={34} height={34} />
          <span className="nav__wordmark">{site.brand.name}</span>
        </a>

        <nav className="nav__links" aria-label="Główna nawigacja">
          {site.nav.map((item) => (
            <a key={item.href} className="nav__link" href={item.href}>
              {item.label}
            </a>
          ))}
          <a
            className="nav__cta"
            href={site.youtubeSubscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <YouTubeIcon /> Subskrybuj
          </a>
        </nav>

        <button
          className="nav__toggle"
          aria-label={open ? "Zamknij menu" : "Otwórz menu"}
          aria-expanded={open}
          aria-controls="nav-mobile"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      <div id="nav-mobile" className={`nav__mobile ${open ? "is-open" : ""}`} inert={open ? undefined : true}>
        {site.nav.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <a href={site.youtubeSubscribeUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
          Subskrybuj na YouTube
        </a>
      </div>
    </header>
  );
}
