/* eslint-disable @next/next/no-img-element */
import katex from "katex";
import type { ReactNode } from "react";
import type { Block } from "./types";

export const anchor = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Keeps "p = 0.004" and "(1.43 to 6.64)" on one line. */
const unbroken = (s: string) =>
  s.replace(/\bp ([=<]) /g, "p\u00a0$1\u00a0").replace(/\([^()]* to [^()]*\d%?\)/g, (m) => (m.length < 20 ? m.replace(/ /g, "\u00a0") : m));

function Tex({ tex, display }: { tex: string; display?: boolean }) {
  // The source is our own article text, never user input.
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: display }) }} />;
}

/** Text with inline $maths$ and [n] citations linked to the reference list. */
export function Rich({ text }: { text: string }) {
  return text.split(/(\$[^$]+\$|\[\d+(?:, \d+)*\])/).map((part, i) => {
    if (i % 2 === 0) return unbroken(part);
    if (part.startsWith("$")) return <Tex tex={part.slice(1, -1)} key={i} />;
    return (
      <span className="fxi-cite" key={i}>
        [
        {part
          .slice(1, -1)
          .split(", ")
          .map((n, j) => (
            <span key={n}>
              {j > 0 && ", "}
              <a href={`#ref-${n}`} aria-label={`Reference ${n}`}>
                {n}
              </a>
            </span>
          ))}
        ]
      </span>
    );
  });
}

function Figure({ name, title, note, children }: { name: string; title: string; note?: string; children: ReactNode }) {
  return (
    <figure className="fxi-fig">
      <figcaption>
        <b>
          {name}. {title}
        </b>
        {note && (
          <span>
            <Rich text={note} />
          </span>
        )}
      </figcaption>
      {children}
    </figure>
  );
}

function Bars({ block }: { block: Extract<Block, { kind: "bars" }> }) {
  const { rows, max, unit } = block;
  const pct = (v: number) => `${(v / max) * 100}%`;
  return (
    <div className="fxi-bars">
      {rows.map((r) => (
        <div className="fxi-bar" key={r.label}>
          <span className="fxi-bar__label">{r.label}</span>
          <span className="fxi-bar__track">
            <span className="fxi-bar__fill" data-accent={r.accent || undefined} style={{ width: pct(r.value) }} />
            {r.ci && <i className="fxi-bar__ci" style={{ left: pct(r.ci[0]), width: pct(r.ci[1] - r.ci[0]) }} />}
          </span>
          <span className="fxi-bar__value">
            {r.value}
            {unit}
          </span>
        </div>
      ))}
    </div>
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
                <Rich text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) =>
                i ? (
                  <td key={i}>
                    <Rich text={c} />
                  </td>
                ) : (
                  <th key={i} scope="row">
                    <Rich text={c} />
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One block of an article. `n` is its number among equations, tables or figures. */
export function ArticleBlock({ block, n }: { block: Block; n: number }) {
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
    case "eq":
      return (
        <div className="fxi-eq">
          <Tex tex={block.tex} display />
          <span>({n})</span>
        </div>
      );
    case "bars":
      return (
        <Figure name={`Figure ${n}`} title={block.title} note={block.note}>
          <Bars block={block} />
        </Figure>
      );
    case "plot":
      return (
        <Figure name={`Figure ${n}`} title={block.title} note={block.note}>
          <img src={block.img} alt={block.alt} loading="lazy" />
        </Figure>
      );
    case "table":
      return (
        <Figure name={`Table ${n}`} title={block.title} note={block.note}>
          <DataTable head={block.head} rows={block.rows} />
        </Figure>
      );
  }
}
