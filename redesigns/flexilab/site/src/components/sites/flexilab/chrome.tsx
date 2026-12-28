"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { A, serviceGroups } from "./content";
import { AfterwaveMark, AfterwaveWordmark } from "./icons";
import { BookingForm } from "./booking-form";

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

export function BookCallButton({
  className = "fx-btn fx-btn--glass",
  label = "Book a call",
}: {
  className?: string;
  label?: string;
}) {
  const open = useBooking();
  return (
    <button type="button" className={className} onClick={open}>
      {className.includes("glass") && (
        <img src={`${A}/img/Button-Icon.webp`} alt="" />
      )}
      {label}
    </button>
  );
}

// One nav and footer for every page of the site.
function SiteNav() {
  const [drop, setDrop] = useState(false);
  const [menu, setMenu] = useState(false);
  const book = useBooking();
  const close = () => setMenu(false);
  return (
    <header className="fx-nav">
      <div className="fx-nav__box">
        <Link href="/" className="fx-brand" aria-label="Afterwave home">
          <AfterwaveMark size={24} />
          <AfterwaveWordmark />
        </Link>
        <span className="fx-nav__div" />
        <nav className="fx-nav__links" aria-label="Main">
          <div
            className="fx-drop"
            onMouseEnter={() => setDrop(true)}
            onMouseLeave={() => setDrop(false)}
          >
            <button
              type="button"
              className="fx-drop__btn"
              aria-expanded={drop}
              onClick={() => setDrop((d) => !d)}
            >
              Services
              <svg
                viewBox="0 0 12 12"
                width="10"
                height="10"
                aria-hidden="true"
              >
                <path
                  d="M3 4.5 6 7.5 9 4.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <div className="fx-drop__menu" data-open={drop}>
              {serviceGroups.map((g) =>
                g.items.length > 1 ? (
                  <div key={g.name} className="fx-drop__group">
                    <span className="fx-drop__title">{g.name}</span>
                    {g.items.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/services/${s.slug}`}
                        onClick={() => setDrop(false)}
                      >
                        <b>{s.name}</b>
                        <span>{s.short}</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div key={g.name} className="fx-drop__group">
                    <Link
                      href={`/services/${g.items[0].slug}`}
                      className="fx-drop__solo"
                      onClick={() => setDrop(false)}
                    >
                      <b className="fx-drop__title">{g.name}</b>
                      <span>{g.items[0].short}</span>
                    </Link>
                  </div>
                ),
              )}
            </div>
          </div>
          <Link href="/about">About</Link>
          <Link href="/insights">Insights</Link>
          <Link href="/careers">Careers</Link>
        </nav>
      </div>
      <div className="fx-nav__right">
        <button
          type="button"
          className="fx-btn fx-btn--cream fx-btn--small"
          onClick={book}
        >
          Book a call
        </button>
        <button
          type="button"
          className="fx-burger"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav className="fx-mnav" data-open={menu} aria-label="Mobile">
        {serviceGroups.map((g) =>
          g.items.length > 1 ? (
            <div key={g.name}>
              <span className="fx-mnav__title">{g.name}</span>
              {g.items.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}`}
                  onClick={close}
                  className="fx-mnav__sub"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          ) : (
            <Link
              key={g.name}
              href={`/services/${g.items[0].slug}`}
              onClick={close}
            >
              {g.name}
            </Link>
          ),
        )}
        <Link href="/about" onClick={close}>
          About
        </Link>
        <Link href="/insights" onClick={close}>
          Insights
        </Link>
        <Link href="/careers" onClick={close}>
          Careers
        </Link>
      </nav>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="fx-footer">
      <div className="fx-footer__top">
        <div className="fx-footer__col">
          <h4 className="fx-label">Physical AI and robotics</h4>
          {serviceGroups[0].items.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`}>
              {s.name}
            </Link>
          ))}
        </div>
        <div className="fx-footer__col">
          <h4 className="fx-label">Test infrastructure</h4>
          <Link href="/services/test-infrastructure">Overview</Link>
          <Link href="/services/test-infrastructure#applications">
            Applications
          </Link>
          <Link href="/services/test-infrastructure#python">
            Python platform
          </Link>
        </div>
        <div className="fx-footer__col">
          <h4 className="fx-label">Company</h4>
          <Link href="/about">About</Link>
          <Link href="/insights">Insights</Link>
          <Link href="/careers">Careers</Link>
        </div>
        <div className="fx-footer__col">
          <h4 className="fx-label">Connect</h4>
          <a href="https://afterwave.org">afterwave.org</a>
        </div>
        <div className="fx-footer__about">
          <p>
            Afterwave helps engineering teams connect, automate, monitor and
            validate complex physical systems, from traditional hardware testing
            to physical AI.
          </p>
        </div>
      </div>
      <div className="fx-footer__bottom fx-footer__bottom--giant">
        <div className="fx-footer__legal">
          © 2026 Afterwave. All rights reserved.
          <a href="#top">Back to top</a>
        </div>
      </div>
      <div className="fx-footer__giant" aria-hidden="true">
        <AfterwaveMark size={120} />
        <span className="fx-footer__giant-word">afterwave</span>
      </div>
    </footer>
  );
}

/** The template's closing CTA block with the circuit-board video. */
export function CtaSection({
  title = "Continuous assurance",
  muted = "throughout a machine's working life.",
  text = "From the condition of its hardware to the behaviour of the intelligence controlling it.",
}: {
  title?: string;
  muted?: string;
  text?: string;
}) {
  return (
    <section className="fx-cta" id="contact">
      <video
        autoPlay
        muted
        loop
        playsInline
        poster={`${A}/img/CTA-poster-00001.jpg`}
      >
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

function BookCallDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <div className="fx-book" data-open={open} aria-hidden={!open}>
      <button
        type="button"
        className="fx-book__scrim"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
      />
      <aside
        className="fx-book__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Book a call"
      >
        <div className="fx-book__head">
          <div>
            <h3>Book a call</h3>
            <p>Pick a 30-minute slot. You&apos;ll get a calendar invite with a Teams link.</p>
          </div>
          <button
            type="button"
            className="fx-book__close"
            aria-label="Close"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <BookingForm open={open} onClose={onClose} />
      </aside>
    </div>
  );
}
