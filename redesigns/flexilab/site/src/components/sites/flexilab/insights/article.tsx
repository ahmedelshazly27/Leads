import type { ReactNode } from "react";
import type { Block } from "./types";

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
  const { rows, max, unit } = block;
  return (
    <Figure title={block.title} note={block.note}>
      <div className="fxi-bars">
        {rows.map((r) => (
          <div className="fxi-bar" key={r.label}>
            <span className="fxi-bar__label">{r.label}</span>
            <span className="fxi-bar__track">
              <span className="fxi-bar__fill" data-accent={r.accent || undefined} style={{ width: `${(r.value / max) * 100}%` }} />
            </span>
            <span className="fxi-bar__value">
              {r.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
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

/** One block of an article. */
export function ArticleBlock({ block }: { block: Block }) {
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
    case "bars":
      return <Bars block={block} />;
    case "table":
      return (
        <Figure title={block.title}>
          <DataTable head={block.head} rows={block.rows} />
        </Figure>
      );
  }
}
