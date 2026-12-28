"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, type ReactNode } from "react";
import { BookCallButton, useBooking } from "../chrome";
import type { LoopStep } from "./service-content";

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

/* ---------- Service B: feedback loop between the physical robot and its simulation ---------- */
const R = 190;
const C = 260;
/** Node centre for step i of n, clockwise from the top. */
const at = (i: number, n: number, r = R) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return [Math.round((C + r * Math.cos(a)) * 10) / 10, Math.round((C + r * Math.sin(a)) * 10) / 10];
};

export function LoopDiagram({ steps }: { steps: LoopStep[] }) {
  const n = steps.length;
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % n), 3000);
    return () => window.clearInterval(t);
  }, [held, n]);

  const pick = (i: number) => {
    setActive(i);
    setHeld(true);
  };
  const real = steps[active].side === "real";

  return (
    <div className="fxs-loop__grid" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
      <svg className="fxs-loop__svg" viewBox="0 0 520 520" aria-hidden="true">
        <circle cx={C} cy={C} r={R} className="fxs-loop__ring" />
        <circle
          cx={C}
          cy={C}
          r={R}
          pathLength={n}
          className="fxs-loop__arc"
          strokeDasharray={`${active} ${n}`}
          transform={`rotate(-90 ${C} ${C})`}
        />
        {steps.map((s, i) => {
          const [x, y] = at(i, n);
          return (
            <g key={s.title} className="fxs-loop__node" data-side={s.side} data-on={i === active} onClick={() => pick(i)}>
              <circle cx={x} cy={y} r={30} />
              <text x={x} y={y + 5}>
                {i + 1}
              </text>
            </g>
          );
        })}
        <text x={C} y={C - 8} className="fxs-loop__side">
          {real ? "Physical robot" : "Simulation and AI"}
        </text>
        <text x={C} y={C + 26} className="fxs-loop__now">
          {steps[active].title}
        </text>
      </svg>
      <ol className="fxs-loop__steps">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button type="button" data-on={i === active} aria-pressed={i === active} onClick={() => pick(i)} onFocus={() => pick(i)}>
              <span className="fxs-mono">{i + 1}</span>
              <span>{s.text}</span>
              <span className="fxs-mono fxs-loop__where">{s.side === "real" ? "Physical" : "Simulation"}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Service B: contact form (look only; submit does nothing) ---------- */
const SUBJECTS = ["AI behaviour testing", "Machine health monitoring", "Engineering test infrastructure", "Something else"];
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
