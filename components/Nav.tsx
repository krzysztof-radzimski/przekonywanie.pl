"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { YouTubeIcon, MenuIcon, CloseIcon, SearchIcon } from "./Icons";

const links = [{ label: "Start", href: "/#top" }, ...site.nav];

export default function Nav({ blog = false }: { blog?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("/#top");
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = blog ? [] : links.flatMap(({ href }) => {
      const element = document.getElementById(href === site.blogUrl ? "blog" : href.slice(2));
      return element ? [{ href, element }] : [];
    });
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (blog) return;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const current = sections.filter(({ element }) => atEnd || element.getBoundingClientRect().top <= 110);
      setActive(current.at(-1)?.href ?? "/#top");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [blog]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const items = links.map(({ href, label }) => (
    <a
      key={href}
      className="nav__link"
      href={href}
      aria-current={(blog ? site.blogUrl : active) === href ? "location" : undefined}
      onClick={() => setOpen(false)}
    >
      {label}
    </a>
  ));

  return (
    <header
      className={`nav ${scrolled || open ? "is-scrolled" : ""}`}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="container nav__inner">
        <a className="nav__brand" href={blog ? "/" : "#top"} aria-label={site.brand.fullName} onClick={() => setOpen(false)}>
          <img src="/logo.svg" alt="" width={42} height={42} />
          <span>{site.brand.name}</span>
        </a>
        <nav className="nav__links" aria-label="Główna nawigacja">{items}</nav>
        <div className="nav__actions">
          <a
            href={blog ? `${site.blogUrl}#szukaj-wpisu` : "#szukaj"}
            className="nav__search"
            aria-label={blog ? "Szukaj na blogu" : "Szukaj odcinka"}
            onClick={() => setOpen(false)}
          >
            <SearchIcon />
          </a>
          <a
            className="nav__cta"
            href={site.youtubeSubscribeUrl}
            aria-label="Subskrybuj na YouTube"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            <YouTubeIcon /> Subskrybuj
          </a>
          <button
            type="button"
            ref={toggle}
            className="nav__toggle"
            aria-label={open ? "Zamknij menu" : "Otwórz menu"}
            aria-expanded={open}
            aria-controls="nav-mobile"
            onClick={() => setOpen(v => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <nav id="nav-mobile" aria-label="Menu mobilne" className={`nav__mobile ${open ? "is-open" : ""}`} inert={!open}>
        {items}
      </nav>
    </header>
  );
}
