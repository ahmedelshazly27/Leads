/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/insights.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { posts, summaries } from "@/components/sites/flexilab/insights";
import { anchor, ArticleBlock } from "@/components/sites/flexilab/insights/article";
import { RunsCalculator } from "@/components/sites/flexilab/insights/calculator";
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
  const headings = [...post.body.flatMap((b) => (b.kind === "h" ? [b.text] : [])), "Sources and code"];
  const more = [1, 2].map((n) => summaries[(index + n) % summaries.length]);

  return (
    <SiteShell>
      <article className="fxi-article">
        <div className="fxi-wrap">
          <div className="fxi-article__hero">
            <div className="fxi-article__left">
              <div className="fxi-article__top">
                <PostMeta post={post} />
                <h1 className="fx-h1 fxi-h1">{post.title}</h1>
              </div>
              <p className="fxi-standfirst">{post.excerpt}</p>
            </div>
            <figure className="fxi-article__thumb">
              <img src={post.img} alt={post.alt} />
              <figcaption>{post.caption}</figcaption>
            </figure>
          </div>
          <div className="fxi-divider fxi-divider--top" />
          <div className="fxi-article__body">
            <div className="fxi-rich">
              {post.body.map((b, i) => (
                <ArticleBlock key={i} block={b} calculator={<RunsCalculator />} />
              ))}
              <h2 className="fxi-h6" id={anchor("Sources and code")}>
                Sources and code
              </h2>
              <ul className="fxi-sources">
                {post.sources.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p>
                The numbers marked as ours come from Python scripts you can{" "}
                <a href="/sites/flexilab/research/afterwave-experiments.zip" download>
                  download and run
                </a>
                . This article uses {post.code.join(", ").replace(/, ([^,]*)$/, " and $1")}.
              </p>
            </div>
            <nav className="fxi-toc" aria-label="Contents">
              {headings.map((h) => (
                <a key={h} href={`#${anchor(h)}`} className="fxi-toc__link">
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
