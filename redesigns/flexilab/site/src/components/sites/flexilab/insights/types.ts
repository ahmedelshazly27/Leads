/** Inline links in paragraph text are written as [label](https://…). */
export type Line = { name: string; points: [number, number][]; accent?: boolean };
export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "formula"; text: string; note: string }
  | {
      kind: "bars";
      title: string;
      note: string;
      unit: string;
      max: number;
      mark?: { at: number; label: string };
      rows: { label: string; value: number; accent?: boolean }[];
    }
  | { kind: "lines"; title: string; note: string; x: string; y: string; unit: string; yMin?: number; yMax: number; lines: Line[] }
  | { kind: "table"; title: string; head: string[]; rows: string[][] }
  | { kind: "calculator" };

export type Post = {
  slug: string;
  type: "Experiment" | "Method";
  date: string;
  title: string;
  excerpt: string;
  img: string;
  alt: string;
  caption: string;
  body: Block[];
  sources: { label: string; href: string }[];
  code: string[];
};
export type PostSummary = Pick<Post, "slug" | "type" | "date" | "title" | "excerpt" | "img" | "alt">;
