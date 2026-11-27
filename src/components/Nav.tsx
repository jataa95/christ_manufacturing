"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { nav, site, wa } from "@/content/site";
import { Button } from "./Button";
import { Wordmark } from "./Mark";

const previews = ["/media/studio-racks.webp", "/media/set-white.webp", "/media/studio-threads.webp", "/media/still-txc.webp"];

function AbujaClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="nav__clock" aria-label={time ? `Local time in ${site.city}: ${time}` : undefined}>
      <span className="nav__clock-dot" aria-hidden="true" />
      {site.city} <span className="nav__clock-time">{time ?? "--:--"}</span>
    </span>
  );
}

export function Nav() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(0);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Transparent over the hero, frosted bar after it; hides while scrolling down, returns on the way up.
  useEffect(() => {
    const hero = document.getElementById("top");
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const pastHero = hero ? hero.getBoundingClientRect().bottom < 90 : y > window.innerHeight * 0.85;
      setSolid(pastHero);
      if (Math.abs(y - last) > 6) {
        setHidden(pastHero && y > last);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("menu-open", open);
    if (open) window.setTimeout(() => firstLink.current?.focus({ preventScroll: true }), 350);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className={`nav ${solid ? "nav--solid" : ""} ${hidden && !open ? "nav--hidden" : ""} ${open ? "nav--open" : ""}`}>
        <div className="nav__inner">
          <div className="nav__left">
            <button ref={toggle} className="nav__menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
              <span className="nav__burger" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="nav__menu-label roll">
                <span data-text={open ? "Close" : "Menu"}>{open ? "Close" : "Menu"}</span>
              </span>
            </button>
            <ul className="nav__links">
              {nav.map((l, i) => (
                <li key={l.href}>
                  <a href={l.href}>
                    <span className="roll">
                      <span data-text={l.label}>{l.label}</span>
                    </span>
                    <sup>0{i + 1}</sup>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <a href="#top" className="nav__brand" aria-label="CHRIST Manufacturing, back to top" onClick={close}>
            <Wordmark />
          </a>

          <div className="nav__right">
            <AbujaClock />
            <Button href={wa()} external variant={solid && !open ? "dark" : "light"} className="nav__cta">
              Start a sample
            </Button>
          </div>
        </div>
      </header>

      <div id="menu" className={`menu ${open ? "menu--open" : ""}`} aria-hidden={!open} inert={!open}>
        <nav className="menu__inner" aria-label="Menu">
          <ol className="menu__links">
            {nav.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={l.href}
                  onClick={close}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  className={hover === i ? "is-active" : ""}
                >
                  <span className="menu__n">0{i + 1}</span>
                  <span className="menu__label">{l.label}</span>
                </a>
              </li>
            ))}
          </ol>

          <div className="menu__preview" aria-hidden="true">
            {previews.map((src, i) => (
              <div key={src} className={`menu__img ${hover === i ? "is-active" : ""}`}>
                <Image src={src} alt="" fill sizes="(max-width: 900px) 0px, 30vw" />
              </div>
            ))}
          </div>

          <div className="menu__foot">
            <div>
              <p className="menu__k">Visit</p>
              <p>
                {site.city}, {site.country}
              </p>
            </div>
            <div>
              <p className="menu__k">Talk</p>
              <p>
                <a href={`tel:+${site.whatsapp}`}>{site.phoneDisplay}</a>
              </p>
            </div>
            <div>
              <p className="menu__k">Follow</p>
              <p>
                <a href={site.tiktok} target="_blank" rel="noopener noreferrer">
                  {site.tiktokHandle}
                </a>
              </p>
            </div>
            <Button href={wa()} external variant="light" className="menu__cta">
              Start on WhatsApp
            </Button>
          </div>
        </nav>
      </div>
    </>
  );
}
