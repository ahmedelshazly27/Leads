/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/insights.css";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { posts } from "@/components/sites/flexilab/content";
import { Author, InsightsListing, PostMeta } from "@/components/sites/flexilab/pages/insights";

export const metadata: Metadata = { title: "Insights | Afterwave" };

export default function InsightsPage() {
  const featured = posts[0];
  return (
    <SiteShell>
      <section className="fxi-hero">
        <div className="fxi-wrap">
          <div className="fxi-headline">
            <h1 className="fx-h1 fxi-h1">Insights</h1>
            <p className="fxi-body">
              Articles, case studies and notes on monitoring robot health, testing AI behaviour and building reliable
              evidence for physical AI.
            </p>
          </div>
          <Link href={`/insights/${featured.slug}`} className="fxi-large">
            <div className="fxi-large__img">
              <img src={featured.img} alt="" />
            </div>
            <div className="fxi-large__info">
              <div className="fxi-large__tile">
                <PostMeta post={featured} />
                <h2 className="fxi-h3">{featured.title}</h2>
              </div>
              <div className="fxi-large__tile">
                <p className="fxi-body">{featured.excerpt}</p>
                <Author name={featured.author} role={featured.role} />
              </div>
            </div>
          </Link>
        </div>
      </section>
      <section className="fxi-listing">
        <div className="fxi-wrap">
          <InsightsListing posts={posts} />
        </div>
      </section>
      <CtaSection />
    </SiteShell>
  );
}
