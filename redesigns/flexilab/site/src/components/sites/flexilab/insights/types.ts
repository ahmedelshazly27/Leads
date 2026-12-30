/** Paragraph text may cite references as [1] or [1, 3]; numbers follow the order of `references`. */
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
  abstract: string;
  facts: { label: string; text: string }[];
  img: string;
  alt: string;
  /** Caption of Figure 1, the cover. */
  caption: string;
  body: Block[];
  references: { text: string; href: string }[];
  code: string[];
};
export type PostSummary = Pick<Post, "slug" | "type" | "date" | "title" | "excerpt" | "img" | "alt">;
