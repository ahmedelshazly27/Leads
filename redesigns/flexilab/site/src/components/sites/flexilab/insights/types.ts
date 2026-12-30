/** Text may hold inline LaTeX as $x$ and cite references as [1] or [1, 3], in the order of `references`. */
export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "eq"; tex: string }
  | { kind: "plot"; title: string; note: string; img: string; alt: string }
  | {
      kind: "bars";
      title: string;
      note: string;
      unit: string;
      max: number;
      rows: { label: string; value: number; ci?: [number, number]; accent?: boolean }[];
    }
  | { kind: "table"; title: string; note?: string; head: string[]; rows: string[][] };

export type Post = {
  slug: string;
  type: "Benchmark" | "Analysis";
  date: string;
  title: string;
  /** One or two sentences for the listing cards and the page description. */
  excerpt: string;
  img: string;
  alt: string;
  caption: string;
  body: Block[];
  references: { text: string; href: string }[];
  code: string[];
};
export type PostSummary = Pick<Post, "slug" | "type" | "date" | "title" | "excerpt" | "img" | "alt">;
