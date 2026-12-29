import "./drafts.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { breaks, TextBreak } from "@/components/sites/flexilab/breaks";
import { HomePage } from "@/components/sites/flexilab/home";

export const metadata: Metadata = { title: "Home page drafts | Afterwave" };

const pick = (value: string | string[] | undefined, fallback: number) => {
  const n = Number(value ?? fallback);
  return Number.isInteger(n) && n >= 0 && n <= breaks.length ? n : fallback;
};

/** Try the text breaks in place on the home page. Preview only: not served in production. */
export default async function Drafts({ searchParams }: PageProps<"/drafts">) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const q = await searchParams;
  const a = pick(q.a, 3);
  const b = pick(q.b, 7);
  const rows = [
    { label: "First spot", id: "first", now: a, href: (n: number) => `/drafts?a=${n}&b=${b}#first` },
    { label: "Second spot", id: "second", now: b, href: (n: number) => `/drafts?a=${a}&b=${n}#second` },
  ];

  return (
    <>
      <HomePage first={<TextBreak n={a} id="first" />} second={<TextBreak n={b} id="second" />} />
      <nav className="drafts" aria-label="Choose text breaks">
        {rows.map((r) => (
          <div key={r.id}>
            <a href={`#${r.id}`}>{r.label}</a>
            <span>
              {[0, ...breaks.map((_, i) => i + 1)].map((n) => (
                <Link
                  key={n}
                  href={r.href(n)}
                  prefetch={false}
                  title={n ? breaks[n - 1].name : "Nothing here"}
                  aria-current={n === r.now ? "true" : undefined}
                >
                  {n || "None"}
                </Link>
              ))}
            </span>
          </div>
        ))}
      </nav>
    </>
  );
}
