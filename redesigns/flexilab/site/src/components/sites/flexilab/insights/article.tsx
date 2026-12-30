import type { ReactNode } from "react";
import type { Block, Line } from "./types";

export const anchor = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Paragraph text with [label](https://…) links. */
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(/\[([^\]]+)\]\((https:[^)]+)\)/g)) {
    out.push(
      text.slice(last, m.index),
      <a key={m.index} href={m[2]} target="_blank" rel="noopener noreferrer">
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  return (
    <>
      {out}
      {text.slice(last)}
    </>
  );
}

function Figure({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <figure className="fxi-fig">
      <figcaption>
        <b>{title}</b>
        {note && <span>{note}</span>}
      </figcaption>
      {children}
    </figure>
  );
}

function Bars({ block }: { block: Extract<Block, { kind: "bars" }> }) {
  const { rows, max, unit, mark } = block;
  return (
    <Figure title={block.title} note={block.note}>
      <div className="fxi-bars">
        {rows.map((r) => (
          <div className="fxi-bar" key={r.label}>
            <span className="fxi-bar__label">{r.label}</span>
            <span className="fxi-bar__track">
              <span className="fxi-bar__fill" data-accent={r.accent || undefined} style={{ width: `${(r.value / max) * 100}%` }} />
              {mark && <i style={{ left: `${(mark.at / max) * 100}%` }} aria-hidden="true" />}
            </span>
            <span className="fxi-bar__value">
              {r.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
      {mark && (
        <p className="fxi-key">
          <i aria-hidden="true" /> {mark.label}, {mark.at}
          {unit}
        </p>
      )}
    </Figure>
  );
}

const W = 640;
const H = 340;
const M = { l: 46, r: 104, t: 14, b: 52 };

function Lines({ block }: { block: Extract<Block, { kind: "lines" }> }) {
  const { lines, unit, yMax, yMin = 0 } = block;
  const xs = lines.flatMap((l) => l.points.map((p) => p[0]));
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const px = (x: number) => M.l + ((x - x0) / (x1 - x0)) * (W - M.l - M.r);
  const py = (y: number) => M.t + (1 - (y - yMin) / (yMax - yMin)) * (H - M.t - M.b);
  const step = [2, 10, 25].find((n) => (yMax - yMin) / n <= 5) ?? 25;
  const ticks = Array.from({ length: (yMax - yMin) / step + 1 }, (_, i) => yMin + i * step);
  const all = [...new Set(xs)].sort((a, b) => a - b);
  // Skip x labels that would touch the one before.
  const labels = all.reduce<number[]>((a, x) => (!a.length || px(x) - px(a[a.length - 1]) > 30 ? [...a, x] : a), []);
  // Name each line at its right end, pushed apart where ends meet.
  const ends = lines
    .map((l) => ({ l, y: py(l.points[l.points.length - 1][1]) }))
    .sort((a, b) => a.y - b.y)
    .reduce<{ l: Line; y: number }[]>((a, e) => [...a, { l: e.l, y: a.length ? Math.max(e.y, a[a.length - 1].y + 17) : e.y }], []);
  return (
    <Figure title={block.title} note={block.note}>
      <div className="fxi-lines">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${block.title}. The values are in the table below.`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.l} x2={W - M.r} y1={py(t)} y2={py(t)} className="fxi-grid" />
              <text x={M.l - 10} y={py(t) + 4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {labels.map((x) => (
            <text key={x} x={px(x)} y={H - M.b + 20} textAnchor="middle">
              {x}
            </text>
          ))}
          <text x={M.l} y={H - 4}>
            {block.x}
          </text>
          {[...lines].sort((a, b) => Number(!!a.accent) - Number(!!b.accent)).map((l) => (
            <g key={l.name} className="fxi-line" data-accent={l.accent || undefined}>
              <polyline points={l.points.map(([x, y]) => `${px(x)},${py(y)}`).join(" ")} />
              {l.points.map(([x, y]) => (
                <g key={x} className="fxi-dot">
                  <circle cx={px(x)} cy={py(y)} r={4} />
                  <circle cx={px(x)} cy={py(y)} r={13} className="fxi-hit">
                    <title>{`${l.name}, ${x}: ${y}${unit}`}</title>
                  </circle>
                </g>
              ))}
            </g>
          ))}
          {lines.length > 1 &&
            ends.map(({ l, y }) => (
              <text key={l.name} x={W - M.r + 14} y={y + 4} className="fxi-end">
                {l.name}
              </text>
            ))}
        </svg>
      </div>
      <details className="fxi-data">
        <summary>Show the numbers</summary>
        <DataTable
          head={[block.x, ...lines.map((l) => (lines.length > 1 ? l.name : block.y))]}
          rows={all.map((x) => [
            String(x),
            ...lines.map((l) => {
              const p = l.points.find((q) => q[0] === x);
              return p ? `${p[1]}${unit}` : "";
            }),
          ])}
        />
      </details>
    </Figure>
  );
}

function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="fxi-table">
      <table>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One block of an article. `calculator` is passed in because it is the only interactive part. */
export function ArticleBlock({ block, calculator }: { block: Block; calculator: ReactNode }) {
  switch (block.kind) {
    case "p":
      return (
        <p>
          <Rich text={block.text} />
        </p>
      );
    case "h":
      return (
        <h2 className="fxi-h6" id={anchor(block.text)}>
          {block.text}
        </h2>
      );
    case "formula":
      return (
        <div className="fxi-formula">
          <code>{block.text.split(/(_[a-z]+)/).map((t, i) => (i % 2 ? <sub key={i}>{t.slice(1)}</sub> : t))}</code>
          <span>{block.note}</span>
        </div>
      );
    case "bars":
      return <Bars block={block} />;
    case "lines":
      return <Lines block={block} />;
    case "table":
      return (
        <Figure title={block.title}>
          <DataTable head={block.head} rows={block.rows} />
        </Figure>
      );
    case "calculator":
      return calculator;
  }
}
