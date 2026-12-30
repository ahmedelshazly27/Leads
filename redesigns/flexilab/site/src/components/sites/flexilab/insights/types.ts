/** Inline links in paragraph text are written as [label](https://…). */
export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | {
      kind: "bars";
      title: string;
      note: string;
      unit: string;
      max: number;
      rows: { label: string; value: number; accent?: boolean }[];
    }
  | { kind: "table"; title: string; head: string[]; rows: string[][] };

export type Post = {
  slug: string;
  type: "Benchmark" | "Analysis";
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
