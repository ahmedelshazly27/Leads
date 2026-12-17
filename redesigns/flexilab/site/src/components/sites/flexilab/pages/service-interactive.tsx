"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { BookCallButton, useBooking } from "../chrome";
import { ArrowIcon, ArrowLeftIcon } from "../icons";
import type { CaseSlide } from "./service-content";

/* ---------- Service A: tabbed section (Webflow tabs, ease-out fade) ---------- */
type Tab = { tab: string; title: string; text: string; img: string };

export function ServiceTabs({ tabs, head, widget }: { tabs: Tab[]; head: ReactNode; widget: ReactNode }) {
  const [active, setActive] = useState(0);
  return (
    <div className="fxs-tabs">
      <div className="fxs-tabs__left">
        {head}
        <div className="fxs-tabs__menu" role="tablist" aria-label="Monitoring steps">
          {tabs.map((t, i) => (
            <button
              key={t.tab}
              type="button"
              role="tab"
              id={`fxs-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`fxs-pane-${i}`}
              className="fxs-tabs__tab"
              data-on={i === active}
              onClick={() => setActive(i)}
            >
              <span className="fxs-dot" />
              {t.tab}
            </button>
          ))}
        </div>
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.tab}
          className="fxs-tabs__pane"
          role="tabpanel"
          id={`fxs-pane-${i}`}
          aria-labelledby={`fxs-tab-${i}`}
          data-on={i === active}
          hidden={i !== active}
        >
          <div className="fxs-tabs__media">
            <img src={t.img} alt="" />
            <div className="fxs-tabs__widget">{widget}</div>
          </div>
          <div className="fxs-tabs__copy">
            <h3 className="fxs-h6">{t.title}</h3>
            <p className="fxs-small fx-mute">{t.text}</p>
            <BookCallButton className="fx-btn fx-btn--cream" label="Talk to an expert" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Service B: testimonial case carousel (autoplay 3s, 0.5s slide, infinite) ---------- */
export function CaseCarousel({ slides }: { slides: CaseSlide[] }) {
  const n = slides.length;
  const [state, setState] = useState({ i: 0, prev: 0 });
  const [paused, setPaused] = useState(false);
  const go = (d: number) => setState((s) => ({ i: (s.i + d + n) % n, prev: s.i }));

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setState((s) => ({ i: (s.i + 1) % n, prev: s.i })), 3500);
    return () => window.clearInterval(t);
  }, [paused, n]);

  const norm = (p: number) => {
    let v = p;
    if (v > n / 2) v -= n;
    if (v < -n / 2) v += n;
    return v;
  };

  return (
    <div
      className="fxs-cases"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="fxs-cases__track" aria-roledescription="carousel" aria-label="Testimonials">
        {slides.map((s, k) => {
          const pos = norm(k - state.i);
          const was = norm(k - state.prev);
          const jump = Math.abs(pos - was) > 1;
          return (
            <article
              key={s.name}
              className="fxs-case"
              data-pos={pos}
              aria-hidden={pos !== 0}
              aria-roledescription="slide"
              style={
                {
                  "--pos": pos,
                  transition: jump ? "none" : undefined,
                  visibility: Math.abs(pos) > 1 ? "hidden" : "visible",
                } as CSSProperties
              }
            >
              <div className="fxs-case__media">
                <img src={s.img} alt="" />
                <div className="fxs-case__tag">
                  <span className="fxs-accent">{s.stat}</span>
                  <span className="fxs-accent">→</span>
                  <span className="fx-mute">{s.statText}</span>
                </div>
              </div>
              <img className="fxs-case__logo" src={s.logo} alt={s.logoAlt} />
              <p className="fxs-case__quote">“{s.quote}”</p>
              <div className="fxs-case__foot">
                <div className="fxs-case__person">
                  <img src={s.photo} alt="" />
                  <div>
                    <b>{s.name}</b>
                    <span className="fx-mute">— {s.role}</span>
                  </div>
                </div>
                <Link href="/#contact" className="fxs-case__link" tabIndex={pos === 0 ? 0 : -1}>
                  View Case Study
                  <span className="fxs-mini-btn">
                    <ArrowIcon />
                  </span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <div className="fxs-cases__nav">
        <button type="button" className="fxs-arrow-btn" aria-label="Previous testimonial" onClick={() => go(-1)}>
          <ArrowLeftIcon />
        </button>
        <button type="button" className="fxs-arrow-btn" aria-label="Next testimonial" onClick={() => go(1)}>
          <ArrowIcon />
        </button>
      </div>
    </div>
  );
}

/* ---------- Service B: contact form (look only; submit does nothing) ---------- */
const SUBJECTS = ["AI behaviour testing", "Robot health monitoring", "Test infrastructure", "Something else"];
const TIMES = ["10am - 12pm", "12pm - 2pm", "2pm - 4pm", "4pm - 6pm"];

export function ContactForm() {
  return (
    <form className="fxs-form" onSubmit={(e) => e.preventDefault()}>
      <div className="fxs-form__head">
        <h3>Send us a message</h3>
        <p className="fxs-small fx-mute">Choose a subject and tell us more about what you need to test.</p>
      </div>
      <div className="fxs-form__fields">
        <div className="fxs-form__halves">
          <div className="fx-field">
            <label htmlFor="sb-name">Full name</label>
            <input id="sb-name" name="name" placeholder="John" />
          </div>
          <div className="fx-field">
            <label htmlFor="sb-email">Email</label>
            <input id="sb-email" name="email" type="email" placeholder="jon@doe.com" />
          </div>
        </div>
        <div className="fxs-form__halves">
          <div className="fx-field">
            <label htmlFor="sb-subject">Subject</label>
            <select id="sb-subject" name="subject" defaultValue="">
              <option value="" disabled>
                Type of project
              </option>
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="fx-field">
            <label htmlFor="sb-time">Preferred time</label>
            <select id="sb-time" name="time" defaultValue="">
              <option value="" disabled>
                Select one...
              </option>
              {TIMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="fx-field">
          <label htmlFor="sb-msg">Message</label>
          <textarea id="sb-msg" name="message" placeholder="Tell us about your robots and models" />
        </div>
      </div>
      <label className="fxs-check">
        <input type="checkbox" />
        <span>I allow Afterwave to store my details for communication.</span>
      </label>
      <button type="submit" className="fx-btn fx-btn--cream fxs-form__submit">
        Send request
      </button>
    </form>
  );
}

/** A card-shaped button that opens the shared Book-a-call drawer. */
export function BookCallCard({ className, children }: { className: string; children: ReactNode }) {
  const open = useBooking();
  return (
    <button type="button" className={className} onClick={open}>
      {children}
    </button>
  );
}
