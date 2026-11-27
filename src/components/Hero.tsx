"use client";

import { useEffect, useRef, useState } from "react";
import { site, wa } from "@/content/site";
import { Button } from "./Button";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeIn = (t: number) => t * t * t;

/**
 * Desktop: a pinned scene. "CHRIST" is cut out of a black plate with the studio video wall playing through the
 * letters; scrolling pushes the camera through the "I" until the plate is gone and the full wall is revealed, then the
 * headline arrives. Phones get the same scene with a portrait video.
 */
export function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const pivot = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const subline = useRef<HTMLSpanElement>(null);
  const [revealed, setRevealed] = useState(false);

  // Phones get the portrait floor clip, wider screens the three-panel wall; swap if the breakpoint changes.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const mq = window.matchMedia("(max-width: 900px)");
    const pick = () => {
      const src = mq.matches ? "/media/hero-floor.mp4" : "/media/hero-wall.mp4";
      v.poster = mq.matches ? "/media/hero-floor-poster.webp" : "/media/hero-wall-poster.webp";
      if (v.getAttribute("src") !== src) v.src = src;
      void v.play().catch(() => {});
    };
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  // Scroll-driven zoom through the wordmark.
  useEffect(() => {
    const sec = scene.current;
    const pl = plate.current;
    const pv = pivot.current;
    if (!sec || !pl || !pv) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Size MANUFACTURING so it spans exactly the width of CHRIST.
    const fit = () => {
      const w = word.current;
      const m = subline.current;
      if (!w || !m) return;
      m.style.fontSize = "100px";
      const ratio = w.getBoundingClientRect().width / m.getBoundingClientRect().width;
      m.style.fontSize = `${100 * ratio}px`;
    };

    const setOrigin = () => {
      const a = pl.getBoundingClientRect();
      const b = pv.getBoundingClientRect();
      // Aim at the I's stem so the push lands inside the stroke.
      pl.style.transformOrigin = `${b.left - a.left + b.width * 0.5}px ${b.top - a.top + b.height * 0.55}px`;
    };

    let raf = 0;
    const frame = () => {
      raf = 0;
      if (sec.offsetParent === null) return;
      const r = sec.getBoundingClientRect();
      const p = reduced ? 1 : clamp(-r.top / (r.height - window.innerHeight));
      const z = easeIn(range(p, 0.02, 0.62));
      pl.style.transform = `scale(${1 + z * 90})`;
      pl.style.opacity = String(1 - range(p, 0.5, 0.62));
      sec.style.setProperty("--intro", String(1 - range(p, 0, 0.12)));
      sec.style.setProperty("--shade", String(range(p, 0.5, 0.75)));
      sec.style.setProperty("--wall", String(1.12 - 0.12 * range(p, 0, 0.7)));
      setRevealed(p > 0.66);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const reset = () => {
      pl.style.transform = "none";
      fit();
      setOrigin();
      frame();
    };

    void document.fonts.ready.then(reset);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", reset);
    };
  }, []);

  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div ref={scene} className={`dhero ${revealed ? "dhero--in" : ""}`}>
        <div className="dhero__pin">
          <video
            ref={video}
            className="dhero__wall"
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
          <div className="dhero__shade" aria-hidden="true" />

          <div ref={plate} className="dhero__plate" aria-hidden="true">
            <span className="dhero__lockup">
              <span ref={word} className="dhero__word">
                CHR<span ref={pivot}>I</span>ST
              </span>
              <span ref={subline} className="dhero__sub">
                MANUFACTURING
              </span>
            </span>
          </div>

          <div className="dhero__intro" aria-hidden="true">
            <span>Premium clothing manufacturing</span>
            <span className="dhero__scroll">
              <b>Scroll</b>
              <i />
            </span>
            <span>
              {site.city}, {site.country}
            </span>
          </div>

          <div className="dhero__content">
            <p className="dhero__eyebrow">Premium clothing manufacturing</p>
            <h1 className="dhero__title">
              <span className="line"><span>Where ideas</span></span>
              <span className="line"><span>become clothing</span></span>
            </h1>
            <p className="dhero__lede">
              Samples, bulk production and quality finishing for fashion brands, made by hand on our floor in {site.city}.
            </p>
            <Button href={wa()} external variant="ghost" className="dhero__btn" tabIndex={revealed ? 0 : -1}>
              Start a sample
            </Button>
          </div>

          <div className="dhero__foot">
            <span>
              {site.city}, {site.country}
            </span>
            <span className="dhero__foot-mid">Samples &nbsp;|&nbsp; Bulk production &nbsp;|&nbsp; Quality finishing</span>
            <a href={site.tiktok} target="_blank" rel="noopener noreferrer" tabIndex={revealed ? 0 : -1}>
              {site.tiktokHandle}
            </a>
          </div>
        </div>
      </div>

    </section>
  );
}
