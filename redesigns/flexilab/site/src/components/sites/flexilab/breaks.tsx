import "./breaks.css";
import type { ReactNode } from "react";

const Mute = ({ children }: { children: ReactNode }) => <span className="fx-mute">{children}</span>;

/** A vibration trace that stays level, then starts to climb. */
const TRACE =
  "M" +
  Array.from({ length: 361 }, (_, i) => {
    const noise = 5 * Math.sin(i / 6) + 4 * Math.sin(i * 1.9) + 3 * Math.sin(i * 3.7 + 1);
    const climb = i < 250 ? 0 : (i - 250) ** 1.45 * 0.09;
    return `${i * 4},${(108 - noise - climb).toFixed(1)}`;
  }).join("L");

type Break = { name: string; className?: string; body: ReactNode };

export const breaks: Break[] = [
  { name: "Machines change", className: "fxb--center", body: <p className="fxb-xl">Machines change.<br /><Mute>Tests should notice.</Mute></p> },
  { name: "One small sentence", body: <p className="fxb-s fxb-narrow">Afterwave builds the software that runs hardware tests, watches the machine while it works, and keeps the result.</p> },
  {
    name: "A motor wears",
    body: (
      <p className="fxb-l fxb-wide">
        A motor wears. A battery ages. A new model reaches for the same part a little differently.{" "}
        <Mute>Each change is small, and most go unseen until something stops. We build the tests that catch them while they are still small.</Mute>
      </p>
    ),
  },
  { name: "What we test", body: <p className="fxb-xl">Powertrains, batteries, inverters, motors, <Mute>power electronics, test rigs, robots.</Mute></p> },
  {
    name: "Again",
    className: "fxb--split",
    body: (
      <>
        <p className="fxb-huge">Again.</p>
        <p className="fxb-s fxb-narrow fx-mute">A test is worth keeping when you can run it a second time and trust the difference.</p>
      </>
    ),
  },
  {
    name: "Regression, noun",
    body: (
      <div className="fxb-half">
        <p className="fxb-l">regression</p>
        <p className="fxb-s fx-mute"><i>noun</i></p>
        <p className="fxb-s fxb-def">Something that worked before the last update.</p>
      </div>
    ),
  },
  { name: "What changed?", className: "fxb--center", body: <p className="fxb-l">What changed since the last test?</p> },
  { name: "Connect, automate, record", body: <div className="fxb-three"><p className="fxb-l">Connect</p><p className="fxb-l">Automate</p><p className="fxb-l">Record</p></div> },
  {
    name: "Starting to wear",
    className: "fxb--trace",
    body: (
      <>
        <svg viewBox="0 0 1440 124" aria-hidden="true"><path d={TRACE} /></svg>
        <p className="fxb-s fx-mute">Something is starting to wear.</p>
      </>
    ),
  },
  {
    name: "Three rows",
    body: (
      <dl className="fxb-rows fxb-s">
        <div><dt>Where we test</dt><dd>Your factory, R&amp;D site or partner lab</dd></div>
        <div><dt>On what</dt><dd>The equipment you already own</dd></div>
        <div><dt>Starting with</dt><dd>One test, on one rig</dd></div>
      </dl>
    ),
  },
  { name: "Yours is fine", className: "fxb--right", body: <p className="fxb-l">We don&apos;t own a lab. <Mute>Yours is fine.</Mute></p> },
  { name: "Hardware ages (cream)", className: "fxb--cream", body: <p className="fxb-xl fxb-wide">Hardware ages. Software updates. <Mute>The test has to keep up with both.</Mute></p> },
];

/** Text break by its 1-based number; nothing for 0 or unknown numbers. */
export function TextBreak({ n, id }: { n: number; id?: string }) {
  const b = breaks[n - 1];
  if (!b) return id ? <div id={id} /> : null;
  return (
    <section id={id} className={`fxb ${b.className ?? ""}`}>
      {b.body}
    </section>
  );
}
