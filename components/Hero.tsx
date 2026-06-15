"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { YouTubeIcon, PlayIcon } from "./Icons";

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Pause the loop while the hero is scrolled out of view.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <section className="hero" id="top">
      <div className="hero__media">
        {reduce ? (
          <img src="/background.jpg" alt="" />
        ) : (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/background.jpg"
          >
            <source src="/hero.mp4" type="video/mp4" />
          </video>
        )}
      </div>
      <div className="hero__glow" />
      <div className="hero__scrim" />
      <div className="hero__border" />

      <div className="hero__content">
        <img className="hero__logo" src="/logo.svg" alt="" width={76} height={76} />
        <p className="eyebrow hero__eyebrow">{site.brand.eyebrow}</p>
        <h1 className="hero__title">
          {site.brand.name}
          <span className="hero__title-accent">{site.brand.nameAccent}</span>
        </h1>
        <hr className="hero__rule" />
        <div className="hero__cta-row">
          <a
            className="btn btn--gold"
            href={site.youtubeSubscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <YouTubeIcon /> {site.hero.primaryCta}
          </a>
          <a className="btn btn--ghost" href="#odcinki">
            <PlayIcon /> {site.hero.secondaryCta}
          </a>
        </div>
      </div>

      <a className="scroll-cue" href="#o-kanale" aria-label={site.hero.scrollLabel}>
        <span className="scroll-cue__line" />
        <span className="scroll-cue__label">{site.hero.scrollLabel}</span>
      </a>
    </section>
  );
}
