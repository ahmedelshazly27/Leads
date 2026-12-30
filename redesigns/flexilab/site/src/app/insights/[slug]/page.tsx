/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/insights.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { posts, summaries } from "@/components/sites/flexilab/insights";
import { anchor, ArticleBlock } from "@/components/sites/flexilab/insights/article";
import { PostCard, PostMeta } from "@/components/sites/flexilab/pages/insights";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  return { title: post ? `${post.title} | Afterwave` : "Not found | Afterwave", description: post?.excerpt };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const index = posts.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const post = posts[index];
  const headings = post.body.flatMap((b) => (b.kind === "h" ? [b.text] : []));
  const toc = ["Abstract", ...headings.map((h, i) => `${i + 1}. ${h}`), "Data and code availability", "References"];
  const ids = ["Abstract", ...headings, "Data and code availability", "References"].map(anchor);
  // Sections, tables, charts and equations are each numbered in order of appearance.
  const numbers = post.body.map((b, i) => post.body.slice(0, i + 1).filter((x) => x.kind === b.kind).length);
  const more = [1, 2].map((n) => summaries[(index + n) % summaries.length]);

  return (
    <SiteShell>
      <article className="fxi-article">
        <div className="fxi-wrap">
          <div className="fxi-article__hero">
            <div className="fxi-article__left">
              <div className="fxi-article__top">
                <PostMeta post={post} />
                <h1 className="fx-h1 fxi-h1 fxi-h1--paper">{post.title}</h1>
              </div>
              <dl className="fxi-facts">
                {post.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="fxi-article__thumb">
              <img src={post.img} alt={post.alt} />
              <figcaption>
                <b>Figure 1.</b> {post.caption}
              </figcaption>
            </figure>
          </div>
          <div className="fxi-divider fxi-divider--top" />
          <div className="fxi-article__body">
            <div className="fxi-rich">
              <h2 className="fxi-h6" id="abstract">
                Abstract
              </h2>
              <p>{post.abstract}</p>
              {post.body.map((b, i) => (
                <ArticleBlock key={i} block={b} n={numbers[i]} />
              ))}
              <h2 className="fxi-h6" id={anchor("Data and code availability")}>
                Data and code availability
              </h2>
              <p>
                All data are public and are listed in the references. The{" "}
                <a href="/sites/flexilab/research/afterwave-insights-code.zip" download>
                  analysis code
                </a>{" "}
                reproduces the reported values ({post.code.join(", ")}). This work has not been peer reviewed.
              </p>
              <h2 className="fxi-h6" id="references">
                References
              </h2>
              <ol className="fxi-refs">
                {post.references.map((r, i) => (
                  <li key={r.href} id={`ref-${i + 1}`}>
                    <a href={r.href} target="_blank" rel="noopener noreferrer">
                      {r.text}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <nav className="fxi-toc" aria-label="Contents">
              {toc.map((h, i) => (
                <a key={h} href={`#${ids[i]}`} className="fxi-toc__link">
                  {h}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </article>
      <section className="fxi-more">
        <div className="fxi-wrap">
          <div className="fxi-divider fxi-divider--bottom" />
          <div className="fxi-halves">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>
      <CtaSection />
    </SiteShell>
  );
}
