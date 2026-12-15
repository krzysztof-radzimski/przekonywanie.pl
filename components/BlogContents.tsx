"use client";

import { useEffect, useRef, useState } from "react";
import type { BlogHeading } from "@/lib/blog";
import { fixOrphans } from "@/lib/client";
import { ChevronIcon } from "./Icons";

export default function BlogContents({ headings }: { headings: BlogHeading[] }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");

  useEffect(() => {
    const article = progress.current?.closest("article");
    if (!article) return;
    const wide = window.matchMedia("(min-width: 62rem)");
    function setPanel() {
      if (panel.current) panel.current.open = wide.matches;
    }
    const sections = headings.map(({ id }) => document.getElementById(id));
    const banner = document.querySelector(".cookie");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const visible = window.innerHeight - (banner?.getBoundingClientRect().height ?? 0);
      const distance = article.getBoundingClientRect().bottom + window.scrollY - visible;
      const ratio = distance <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / distance));
      if (progress.current) progress.current.style.transform = `scaleX(${ratio})`;
      const current = sections.filter(node => node && node.getBoundingClientRect().top <= 150).at(-1);
      setActive(current?.id ?? "");
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    setPanel();
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    if (banner) observer.observe(banner);
    wide.addEventListener("change", setPanel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      wide.removeEventListener("change", setPanel);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  return (
    <>
      <div className="blog-progress" aria-hidden="true" ref={progress} />
      {headings.length >= 2 && (
        <nav className="contents" aria-label="Spis treści">
          <details ref={panel}>
            <summary>W artykule <ChevronIcon /></summary>
            <ol>
              {headings.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${encodeURIComponent(id)}`} aria-current={active === id ? "location" : undefined}>
                    {fixOrphans(title)}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        </nav>
      )}
    </>
  );
}
