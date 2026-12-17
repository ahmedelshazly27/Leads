"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { A } from "./content";
import { AfterwaveMark } from "./icons";

const BookingCtx = createContext<() => void>(() => {});
export const useBooking = () => useContext(BookingCtx);

/** Wraps a page: nav, booking drawer, children, footer. */
export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = open ? "hidden" : "";
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <BookingCtx.Provider value={() => setOpen(true)}>
      <div className="fx" id="top">
        <SiteNav />
        {children}
        <SiteFooter />
        <BookCallDrawer open={open} onClose={() => setOpen(false)} />
      </div>
    </BookingCtx.Provider>
  );
}

export function BookCallButton({ className = "fx-btn fx-btn--glass", label = "Book a call" }: { className?: string; label?: string }) {
  const open = useBooking();
  return (
    <button type="button" className={className} onClick={open}>
      {className.includes("glass") && <img src={`${A}/img/Button-Icon.webp`} alt="" />}
      {label}
    </button>
  );
}

// Same nav and footer as the home page; links point back to its sections.
function SiteNav() {
  return (
    <header className="fx-nav">
      <div className="fx-nav__box">
        <Link href="/" className="fx-brand" aria-label="Afterwave home">
          <AfterwaveMark size={26} />
          Afterwave
        </Link>
        <span className="fx-nav__div" />
        <nav className="fx-nav__links" aria-label="Main">
          <Link href="/#platform">Platform</Link>
          <Link href="/#capabilities">Capabilities</Link>
          <Link href="/#who">Who we work with</Link>
          <Link href="/#approach">Approach</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </div>
      <Link href="/#contact" className="fx-btn fx-btn--cream fx-btn--small">
        Contact us
      </Link>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="fx-footer">
      <div className="fx-footer__top">
        <div className="fx-footer__col">
          <h4 className="fx-label">Afterwave</h4>
          <Link href="/#capabilities">Robot health monitoring</Link>
          <Link href="/#capabilities">AI behaviour testing</Link>
          <Link href="/#capabilities">Continuous assurance</Link>
        </div>
        <div className="fx-footer__col">
          <h4 className="fx-label">Test infrastructure</h4>
          <Link href="/#platform">Test automation</Link>
          <Link href="/#platform">Equipment integration</Link>
          <Link href="/#platform">Data infrastructure</Link>
        </div>
        <div className="fx-footer__col">
          <h4 className="fx-label">Company</h4>
          <Link href="/#idea">The idea</Link>
          <Link href="/#who">Who we work with</Link>
          <Link href="/#approach">Approach</Link>
        </div>
        <div className="fx-footer__col">
          <h4 className="fx-label">Connect</h4>
          <a href="https://afterwave.org">afterwave.org</a>
        </div>
        <div className="fx-footer__about">
          <p>
            Afterwave helps industry monitor robot health, test model behaviour and keep reliable evidence as
            intelligent machines change over time.
          </p>
        </div>
      </div>
      <div className="fx-footer__bottom">
        <div className="fx-footer__lockup">
          <AfterwaveMark size={140} />
        </div>
        <div className="fx-footer__legal">
          © 2026 Afterwave. All rights reserved.
          <br />
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  );
}

/** The template's closing CTA block with the circuit-board video. */
export function CtaSection({
  title = "Continuous assurance",
  muted = "throughout a robot's working life.",
  text = "From the condition of its hardware to the behaviour of the intelligence controlling it.",
}: {
  title?: string;
  muted?: string;
  text?: string;
}) {
  return (
    <section className="fx-cta" id="contact">
      <video autoPlay muted loop playsInline poster={`${A}/img/CTA-poster-00001.jpg`}>
        <source src={`${A}/video/cta.mp4`} type="video/mp4" />
      </video>
      <div className="fx-cta__body">
        <h2 className="fx-h2">
          {title}
          <br />
          <span className="fx-mute">{muted}</span>
        </h2>
        {text && (
          <p className="fx-p" style={{ maxWidth: 560 }}>
            {text}
          </p>
        )}
        <div className="fx-hero__ctas" style={{ marginTop: 0 }}>
          <a href="https://afterwave.org" className="fx-btn fx-btn--cream">
            afterwave.org
          </a>
          <BookCallButton />
        </div>
      </div>
    </section>
  );
}

const TIMES = ["10am - 12pm", "12pm - 2pm", "2pm - 4pm", "4pm - 6pm"];

function BookCallDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div className="fx-book" data-open={open} aria-hidden={!open}>
      <button type="button" className="fx-book__scrim" aria-label="Close" tabIndex={-1} onClick={onClose} />
      <aside className="fx-book__panel" role="dialog" aria-modal="true" aria-label="Book a call">
        <div className="fx-book__head">
          <div>
            <h3>Book a call</h3>
            <p>Tell us about your robots and what you need to test.</p>
          </div>
          <button type="button" className="fx-book__close" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form
          className="fx-book__form"
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
          }}
        >
          <div className="fx-field">
            <label htmlFor="bk-name">Full name</label>
            <input id="bk-name" name="name" placeholder="Your name" required />
          </div>
          <div className="fx-field">
            <label htmlFor="bk-phone">Phone</label>
            <input id="bk-phone" name="phone" type="tel" placeholder="Phone number" />
          </div>
          <div className="fx-field">
            <label htmlFor="bk-email">Email</label>
            <input id="bk-email" name="email" type="email" placeholder="Email" required />
          </div>
          <div className="fx-field">
            <label htmlFor="bk-time">Preferred time</label>
            <select id="bk-time" name="time" defaultValue="" required>
              <option value="" disabled>
                Select one...
              </option>
              {TIMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="fx-field">
            <label htmlFor="bk-note">Optional note</label>
            <textarea id="bk-note" name="note" placeholder="If you need to add something..." />
          </div>
          <label className="fx-consent">
            <input type="checkbox" required /> I allow Afterwave to store my details for communication.
          </label>
          <div className="fx-book__foot">
            <p>We&apos;ll confirm your time via email within 24 hours. Calls are free and non-binding.</p>
            <button type="submit" className="fx-btn fx-btn--cream">
              Book now
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
