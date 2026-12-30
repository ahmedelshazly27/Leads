"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AfterwaveMark, AfterwaveWordmark } from "@/components/sites/flexilab/icons";
import { DURATION, RATE, runTwin, WEAK_CELL, type TwinRun } from "@/lib/twin-sim";
import { scenarioAt, type StationId, type Twin } from "./scene";

const STATIONS: { id: StationId; label: string; text: string }[] = [
  { id: "hall", label: "Test hall", text: "Four stations feed one record. Pick one, or drag to look around." },
  { id: "dyno", label: "Test infrastructure", text: "An automated procedure steps a motor through speed and load, and records every channel." },
  { id: "robot", label: "Machine health", text: "Joint 3 is compared with its own first six seconds. A wearing bearing raises the vibration." },
  { id: "ai", label: "AI behaviour", text: "80 random scenarios first, then a search around the failures to find more of them." },
  { id: "pack", label: "Battery and inverter", text: "Twelve cells under pulsed load. One weak cell heats up faster than the rest." },
];

type Line = { values: number[]; tone: "accent" | "cream" | "faint" };

function Plot({ lines, min, max, limit, at, label }: { lines: Line[]; min: number; max: number; limit?: number; at?: number; label: string }) {
  const y = (v: number) => 100 - (100 * (Math.min(max, Math.max(min, v)) - min)) / (max - min);
  return (
    <svg className="tw-plot" viewBox="0 0 400 100" preserveAspectRatio="none" role="img" aria-label={label}>
      {limit !== undefined && <line x1="0" x2="400" y1={y(limit)} y2={y(limit)} className="tw-plot__limit" />}
      {lines.map((l, i) => (
        <polyline key={i} className={`tw-plot__${l.tone}`} points={l.values.map((v, k) => `${((400 * k) / (l.values.length - 1)).toFixed(1)},${y(v).toFixed(1)}`).join(" ")} />
      ))}
      {at !== undefined && <line x1={400 * at} x2={400 * at} y1="0" y2="100" className="tw-plot__now" />}
    </svg>
  );
}

const thin = (v: number[], step: number) => v.filter((_, i) => i % step === 0);

function Readout({ id, run, t }: { id: StationId; run: TwinRun; t: number }) {
  const i = Math.min(DURATION * RATE - 1, Math.floor(t * RATE));
  const { dyno, health, scenarios, pack } = run;
  const shown = Math.min(scenarios.length, scenarioAt(t, scenarios.length) + 1);
  const failed = scenarios.slice(0, shown).filter((s) => !s.b).length;
  const changed = health.detectedAt !== null && t >= health.detectedAt;
  const speed = useMemo(() => thin(dyno.rpm, 12), [dyno]);
  const rms = useMemo(() => thin(health.rms, 12), [health]);
  const temps = useMemo(() => pack.temp[0].map((_, c) => thin(pack.temp.map((row) => row[c]), 24)), [pack]);
  const row = (name: string, value: string, hot = false) => (
    <div className={`tw-row${hot ? " tw-row--hot" : ""}`}>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  );

  if (id === "dyno")
    return (
      <>
        <Plot label="Motor speed over the run" lines={[{ values: speed, tone: "accent" }]} min={0} max={6500} at={t / DURATION} />
        <dl>
          {row("Speed", `${Math.round(dyno.rpm[i]).toLocaleString("en-GB")} rpm`)}
          {row("Load", `${dyno.torque[i].toFixed(1)} Nm`)}
          {row("Current", `${Math.round(dyno.current[i])} A`)}
          {row("Winding", `${dyno.temp[i].toFixed(1)} °C`)}
        </dl>
      </>
    );
  if (id === "robot") {
    const end = Math.max(600, Math.floor(t * health.waveRate));
    return (
      <>
        <Plot label="Joint 3 vibration, last quarter second" lines={[{ values: health.wave.slice(end - 600, end), tone: changed ? "accent" : "cream" }]} min={-0.8} max={0.8} />
        <Plot label="Vibration level over the run, with its limit" lines={[{ values: rms, tone: "cream" }]} min={0.12} max={0.26} limit={health.limit} at={t / DURATION} />
        <dl>
          {row("Vibration", `${health.rms[i].toFixed(3)}`, changed)}
          {row("Limit", `${health.limit.toFixed(3)}`)}
          {row("Status", changed ? "Change detected" : "Normal", changed)}
          {row("Detected at", health.detectedAt === null ? "No change" : changed ? `${health.detectedAt.toFixed(1)} s` : "Not yet")}
        </dl>
      </>
    );
  }
  if (id === "ai")
    return (
      <>
        <div className="tw-grid" role="img" aria-label={`${failed} of ${shown} scenarios failed`}>
          {scenarios.map((s, k) => (
            <i key={k} className={k >= shown ? "" : s.b ? "is-pass" : "is-fail"} />
          ))}
        </div>
        <dl>
          {row("Scenarios run", `${shown} of ${scenarios.length}`)}
          {row("Failed", String(failed), failed > 0)}
          {row("Light", `${Math.round(scenarios[shown - 1].light * 100)}%`)}
          {row("Part hidden", `${Math.round(scenarios[shown - 1].cover * 100)}%`)}
        </dl>
      </>
    );
  if (id === "pack") {
    const cell = pack.temp[i][WEAK_CELL];
    const rest = pack.temp[i].filter((_, c) => c !== WEAK_CELL);
    const mean = rest.reduce((a, b) => a + b, 0) / rest.length;
    return (
      <>
        <Plot label="Cell temperatures over the run" lines={temps.map((values, c) => ({ values, tone: c === WEAK_CELL ? ("accent" as const) : ("faint" as const) }))} min={24} max={48} at={t / DURATION} />
        <dl>
          {row("Cell 08", `${cell.toFixed(1)} °C`, cell - mean > 5)}
          {row("Other cells", `${mean.toFixed(1)} °C`)}
          {row("Current", `${pack.amps[i]} A`)}
          {row("Charge", `${Math.round(pack.soc[i] * 100)}%`)}
        </dl>
      </>
    );
  }
  return (
    <dl>
      {row("Powertrain", `${Math.round(dyno.rpm[i]).toLocaleString("en-GB")} rpm`)}
      {row("Robot joint 3", changed ? "Change detected" : "Normal", changed)}
      {row("AI scenarios", `${shown} run, ${failed} failed`)}
      {row("Battery cell 08", `${pack.temp[i][WEAK_CELL].toFixed(1)} °C`, pack.temp[i][WEAK_CELL] > 40)}
    </dl>
  );
}

export function TwinView() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const twin = useRef<Twin | null>(null);
  const clock = useRef(0);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [station, setStation] = useState<StationId>("hall");
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const [faults, setFaults] = useState({ bearing: true, cell: true });
  const run = useMemo(() => runTwin(faults), [faults]);
  const latest = useRef(run);

  useEffect(() => {
    latest.current = run;
    twin.current?.setRun(run);
  }, [run]);

  useEffect(() => {
    let gone = false;
    const el = canvas.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./scene")
      .then(({ createTwin }) => (gone ? null : createTwin(el, latest.current, calm)))
      .then((made) => {
        if (!made) return;
        if (gone) return made.dispose();
        made.setRun(latest.current);
        made.setTime(clock.current);
        twin.current = made;
        if (calm) setPlaying(false);
        setState("ready");
      })
      .catch((error) => {
        console.error(error);
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
      twin.current?.dispose();
      twin.current = null;
    };
  }, []);

  useEffect(() => {
    if (!playing || state !== "ready") return;
    let frame = 0;
    let before = performance.now();
    let shown = 0;
    const tick = (now: number) => {
      // The first frame can be stamped slightly before the effect ran, so never step backwards.
      clock.current = (clock.current + Math.min(0.1, Math.max(0, now - before) / 1000)) % DURATION;
      before = now;
      twin.current?.setTime(clock.current);
      if (now - shown > 80) {
        shown = now;
        setT(clock.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, state]);

  const seek = (value: number) => {
    clock.current = value;
    twin.current?.setTime(value);
    setT(value);
  };
  const go = (id: StationId) => {
    setStation(id);
    twin.current?.goTo(id);
  };
  const current = STATIONS.find((s) => s.id === station) ?? STATIONS[0];

  return (
    <main className="fx tw">
      <canvas ref={canvas} className="tw-canvas" aria-label="3D model of the test hall. Drag to look around." />
      <header className="tw-top">
        <Link href="/" className="tw-logo" aria-label="Afterwave home">
          <AfterwaveMark size={28} />
          <AfterwaveWordmark />
        </Link>
        <p className="tw-note">Simulated data</p>
      </header>

      {state !== "ready" && <p className="tw-state" role="status">{state === "loading" ? "Loading the test hall" : "This browser couldn’t open the 3D view. Try a recent version of Chrome, Safari or Edge."}</p>}

      <nav className="tw-nav" aria-label="Stations">
        {STATIONS.map((s) => (
          <button key={s.id} type="button" aria-pressed={s.id === station} onClick={() => go(s.id)}>
            {s.label}
          </button>
        ))}
      </nav>

      <section className="tw-panel" aria-label={current.label}>
        <h1>{current.label}</h1>
        <p>{current.text}</p>
        <Readout id={station} run={run} t={t} />
        {(station === "robot" || station === "hall") && (
          <label className="tw-switch">
            <input type="checkbox" checked={faults.bearing} onChange={(e) => setFaults((f) => ({ ...f, bearing: e.target.checked }))} />
            <span>Worn bearing in joint 3</span>
          </label>
        )}
        {(station === "pack" || station === "hall") && (
          <label className="tw-switch">
            <input type="checkbox" checked={faults.cell} onChange={(e) => setFaults((f) => ({ ...f, cell: e.target.checked }))} />
            <span>Weak battery cell</span>
          </label>
        )}
      </section>

      <div className="tw-time">
        <button type="button" onClick={() => setPlaying((p) => !p)} disabled={state !== "ready"}>
          {playing ? "Pause" : "Play"}
        </button>
        <input type="range" min={0} max={DURATION - 0.05} step={0.05} value={t} onChange={(e) => seek(Number(e.target.value))} aria-label="Time in the run" style={{ "--p": `${(t / DURATION) * 100}%` } as React.CSSProperties} />
        <output>{t.toFixed(1)} s</output>
      </div>
    </main>
  );
}
