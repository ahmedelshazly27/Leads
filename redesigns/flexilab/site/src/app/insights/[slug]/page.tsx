/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/insights.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { A, posts } from "@/components/sites/flexilab/content";
import { Author, PostCard, PostMeta } from "@/components/sites/flexilab/pages/insights";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  return { title: post ? post.title : "Not found | Afterwave", description: post?.excerpt };
}

// Body images sit after the first and second headed sections, as in the template article.
const BODY_IMAGES = [`${A}/img/Article-Body-Image.png`, `${A}/img/Article-Body-Image-1.png`];

const anchor = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const index = posts.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const post = posts[index];
  const [lead, ...rest] = post.body;
  const sections = rest.filter((b) => b.heading);
  const more = [1, 2].map((n) => posts[(index + n) % posts.length]);

  return (
    <SiteShell>
      <section className="fxi-article">
        <div className="fxi-wrap">
          <div className="fxi-article__hero">
            <div className="fxi-article__left">
              <div className="fxi-article__top">
                <PostMeta post={post} />
                <h1 className="fx-h1 fxi-h1">{post.title}</h1>
              </div>
              <Author name={post.author} role={post.role} />
            </div>
            <div className="fxi-article__thumb">
              <img src={post.img} alt="" />
            </div>
          </div>
          <div className="fxi-divider fxi-divider--top" />
          <div className="fxi-article__body">
            <div className="fxi-rich">
              <h5 className="fxi-lead">{lead.text}</h5>
              {rest.map((b, i) => {
                const n = sections.indexOf(b);
                return (
                  <div key={i} id={b.heading ? anchor(b.heading) : undefined} className="fxi-rich__section">
                    {b.heading && <h6 className="fxi-h6">{b.heading}</h6>}
                    <p>{b.text}</p>
                    {n >= 0 && BODY_IMAGES[n] && (
                      <figure>
                        <img src={BODY_IMAGES[n]} alt="" loading="lazy" />
                      </figure>
                    )}
                  </div>
                );
              })}
            </div>
            {sections.length > 0 && (
              <nav className="fxi-toc" aria-label="Contents">
                {sections.map((b) => (
                  <a key={b.heading} href={`#${anchor(b.heading ?? "")}`} className="fxi-toc__link">
                    {b.heading}
                  </a>
                ))}
              </nav>
            )}
          </div>
        </div>
      </section>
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
