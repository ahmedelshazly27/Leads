"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowIcon, ArrowLeftIcon } from "./icons";

function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`fx-reveal ${className}`} data-in={inView} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

/** Sticky left column whose list highlights the card currently in view (as on the template). */
export function Capabilities({
  head,
  items,
  children,
}: {
  head: ReactNode;
  items: string[];
  children: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const cardsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = cardsRef.current;
    if (!root) return;
    const cards = [...root.children];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(cards.indexOf(e.target));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return (
    <section className="fx-caps" id="solutions">
      <div className="fx-caps__left">
        {head}
        <ul className="fx-caps__list">
          {items.map((t, i) => (
            <li key={t} data-on={i === active}>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="fx-caps__cards" ref={cardsRef}>
        {children}
      </div>
    </section>
  );
}

export type Slide = { brand: string; text: string; who: string; role: string };

export function Slider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const n = slides.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  return (
    <>
      <div className="fx-slider" aria-roledescription="carousel">
        {slides.map((s, k) => {
          let pos = k - i;
          if (pos > n / 2) pos -= n;
          if (pos < -n / 2) pos += n;
          const hidden = Math.abs(pos) > 1;
          return (
            <article
              key={s.brand}
              className="fx-slide"
              data-pos={pos}
              aria-hidden={pos !== 0}
              style={{ transform: `translateX(${pos * 704}px)`, visibility: hidden ? "hidden" : "visible" }}
            >
              <div>
                <div className="fx-slide__brand">{s.brand}</div>
                <p className="fx-slide__quote">{s.text}</p>
              </div>
              <div className="fx-slide__foot">
                <div>
                  {s.who}
                  <small>— {s.role}</small>
                </div>
                <a href="#contact" className="fx-slide__link" tabIndex={pos === 0 ? 0 : -1}>
                  Discuss your setup
                  <span className="fx-arrow fx-arrow--sm">
                    <ArrowIcon />
                  </span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <div className="fx-slider__nav">
        <button type="button" aria-label="Previous" onClick={() => go(-1)}>
          <ArrowLeftIcon />
        </button>
        <button type="button" aria-label="Next" onClick={() => go(1)}>
          <ArrowIcon />
        </button>
      </div>
    </>
  );
}

const TIMELINES = ["As soon as possible", "Within 1–3 months", "Within 3–6 months", "More than 6 months", "Not sure yet"];
const TYPES = [
  "Test Automation",
  "Equipment Integration",
  "Hardware Validation",
  "Reliability Testing",
  "Power Electronics Testing",
  "Laboratory Automation",
  "Custom Engineering",
  "Other",
];
const STAGES = [
  "Early exploration",
  "Defining requirements",
  "Prototype / proof of concept",
  "Active development",
  "Existing setup improvement",
  "Production validation",
];

function Select({ id, label, placeholder, options }: { id: string; label: string; placeholder: string; options: string[] }) {
  return (
    <div className="fx-field">
      <label htmlFor={id}>{label} *</label>
      <select id={id} name={id} required defaultValue="">
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export function ContactForm() {
  const [sent, setSent] = useState(false);
  return (
    <form
      className="fx-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <h3>Project inquiry</h3>
      <p>Tell us what you are testing and where your setup stands today.</p>
      <div className="fx-field">
        <label htmlFor="name">Full name *</label>
        <input id="name" name="name" placeholder="John" required />
      </div>
      <div className="fx-field">
        <label htmlFor="company">Company *</label>
        <input id="company" name="company" placeholder="Company name" required />
      </div>
      <div className="fx-field">
        <label htmlFor="email">Work email *</label>
        <input id="email" name="email" type="email" placeholder="jon@company.com" required />
      </div>
      <div className="fx-field">
        <label htmlFor="phone">Phone</label>
        <input id="phone" name="phone" type="tel" placeholder="+31 …" />
      </div>
      <div className="fx-field">
        <label htmlFor="role">Role / job title</label>
        <input id="role" name="role" placeholder="Test engineer" />
      </div>
      <Select id="timeline" label="Target timeline" placeholder="Select a timeline" options={TIMELINES} />
      <Select id="projectType" label="Project type" placeholder="Select a project type" options={TYPES} />
      <Select id="projectStage" label="Project stage" placeholder="Select the current stage" options={STAGES} />
      <div className="fx-field fx-field--full">
        <label htmlFor="message">What are you testing? *</label>
        <textarea id="message" name="message" placeholder="Tell us about your test setup" required />
      </div>
      <label className="fx-consent">
        <input type="checkbox" required /> I agree that FlexiLab may contact me about this inquiry.
      </label>
      <button type="submit" className="fx-btn fx-btn--cream">
        Send Project Inquiry
      </button>
      {sent && (
        <p className="fx-form__ok" role="status">
          Thanks — this is a design preview, so nothing was sent.
        </p>
      )}
    </form>
  );
}
