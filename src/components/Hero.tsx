"use client";

import { useEffect, useRef } from "react";
import { site, wa } from "@/content/site";
import { Arrow } from "./Mark";

const services = ["Samples", "Bulk production", "Quality finishing"];

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);

  // Desktop and mobile each have their own hero video; only the visible one gets a source, so the other never downloads.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)");
    const load = () => {
      root.current?.querySelectorAll<HTMLVideoElement>("video[data-src]").forEach((v) => {
        if (v.offsetParent === null) {
          v.pause();
          return;
        }
        if (!v.getAttribute("src")) v.src = v.dataset.src!;
        void v.play().catch(() => {});
      });
    };
    load();
    mq.addEventListener("change", load);
    return () => mq.removeEventListener("change", load);
  }, []);

  // Gentle pointer parallax on the video (desktop, motion allowed).
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section id="top" ref={root} className="hero" aria-label="Introduction">
      {/* Desktop */}
      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="hero__dot" aria-hidden="true" />
            Now taking samples &amp; bulk orders
          </p>
          <h1 className="hero__title">
            <span className="line"><span>Your idea,</span></span>
            <span className="line"><span>cut, sewn</span></span>
            <span className="line">
              <span>
                &amp; <em className="script">finished.</em>
              </span>
            </span>
          </h1>
          <p className="hero__lede">
            A premium clothing manufacturer for fashion brands. From your first sample to your full drop, made by hand on
            our floor in {site.city}.
          </p>
          <div className="hero__actions">
            <a className="btn btn--light" href={wa()} target="_blank" rel="noopener noreferrer">
              Start a sample <Arrow />
            </a>
            <a className="link-caps hero__link" href="#pieces">
              See the work
            </a>
          </div>
          <ol className="hero__services">
            {services.map((s, i) => (
              <li key={s}>
                <span>0{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        <div className="hero__stage" ref={stage}>
          <figure className="hero__film">
            <video data-src="/media/hero.mp4" poster="/media/hero-poster.webp" muted loop playsInline preload="auto" />
            <figcaption className="hero__live">
              <span className="hero__dot" aria-hidden="true" />
              Live from the floor · {site.city}
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Mobile */}
      <div className="mhero">
        <video className="mhero__video" data-src="/media/hero-floor.mp4" poster="/media/hero-floor-poster.webp" muted loop playsInline preload="auto" aria-hidden="true" />
        <div className="mhero__shade" aria-hidden="true" />
        <div className="mhero__content">
          <p className="mhero__eyebrow">Premium clothing manufacturing</p>
          <h1 className="mhero__title">
            <span className="line"><span>Where ideas</span></span>
            <span className="line"><span>become clothing</span></span>
          </h1>
          <p className="mhero__lede">
            Samples, bulk production and quality finishing for fashion brands, made by hand on our floor in {site.city}.
          </p>
          <a className="btn btn--ghost" href={wa()} target="_blank" rel="noopener noreferrer">
            Start a sample
          </a>
        </div>
        <div className="mhero__foot">
          <span>
            {site.city}, {site.country}
          </span>
          <a href={site.tiktok} target="_blank" rel="noopener noreferrer">
            {site.tiktokHandle}
          </a>
        </div>
      </div>
    </section>
  );
}
