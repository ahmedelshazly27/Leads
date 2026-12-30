"use client";

import { useState } from "react";
import cuts from "./barnard-cut.json";

const CUT = cuts as Record<string, number>;

/** Probability of each number of successes in n runs. */
function pmf(n: number, p: number) {
  const out = new Array<number>(n + 1);
  let logC = 0;
  for (let k = 0; k <= n; k++) {
    out[k] = Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
    logC += Math.log((n - k) / (k + 1));
  }
  return out;
}

/** Exact chance that Barnard's one-sided test (5% false alarms) flags the new version. */
function chance(n: number, before: number, after: number) {
  const [a, b, cut] = [pmf(n, before), pmf(n, after), CUT[n]];
  let sum = 0;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < i; j++) {
      const p = (i + j) / (2 * n);
      if ((i - j) / n >= cut * Math.sqrt((2 * p * (1 - p)) / n)) sum += a[i] * b[j];
    }
  return sum;
}

/** Power wobbles slightly as n grows, so take the first size after which it stays at 80% or more. */
function smallestFor80(before: number, after: number) {
  const short = Object.keys(CUT).map(Number).findLast((n) => chance(n, before, after) < 0.8) ?? 0;
  return short < 400 ? short + 5 : undefined;
}

function Slider({ label, value, unit, ...rest }: { label: string; value: number; unit: string; min: number; max: number; step: number; onSet: (n: number) => void }) {
  const { onSet, ...range } = rest;
  return (
    <label className="fxi-slider">
      <span>
        {label}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input type="range" value={value} {...range} onChange={(e) => onSet(Number(e.target.value))} />
    </label>
  );
}

export function RunsCalculator() {
  const [before, setBefore] = useState(90);
  const [after, setAfter] = useState(80);
  const [n, setN] = useState(20);
  const worse = after < before;
  const p = worse ? chance(n, before / 100, after / 100) : 0;
  const need = worse ? smallestFor80(before / 100, after / 100) : undefined;
  return (
    <div className="fxi-calc">
      <b className="fxi-calc__title">Try it with your own numbers</b>
      <div className="fxi-calc__sliders">
        <Slider label="Old version succeeds" value={before} unit="%" min={50} max={99} step={1} onSet={setBefore} />
        <Slider label="New version succeeds" value={after} unit="%" min={30} max={98} step={1} onSet={setAfter} />
        <Slider label="Runs per version" value={n} unit="" min={5} max={400} step={5} onSet={setN} />
      </div>
      <div className="fxi-calc__out" aria-live="polite">
        {worse ? (
          <>
            <strong>{p > 0.995 ? "over 99" : Math.round(p * 100)}%</strong>
            <span>
              chance that the test notices the drop.{" "}
              {need
                ? `About ${need} runs per version give an 80% chance.`
                : "Even 400 runs per version give less than an 80% chance."}
            </span>
          </>
        ) : (
          <span>Set the new version below the old one to see the chance of noticing the drop.</span>
        )}
      </div>
    </div>
  );
}
