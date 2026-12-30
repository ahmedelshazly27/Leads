"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import type { PostSummary } from "../insights/types";

/** Red square + TYPE · DATE label used on every insights card (template "cms-info-tile"). */
export function PostMeta({ post }: { post: PostSummary }) {
  return (
    <div className="fxi-meta">
      <span className="fxi-meta__type">
        <i aria-hidden="true" />
        {post.type}
      </span>
      <span aria-hidden="true">·</span>
      <span>{post.date}</span>
    </div>
  );
}

/** Two-column listing card (template "link-cms"). */
export function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link href={`/insights/${post.slug}`} className="fxi-card">
      <div className="fxi-card__img">
        <img src={post.img} alt={post.alt} loading="lazy" />
      </div>
      <div className="fxi-card__info">
        <PostMeta post={post} />
        <h3 className="fxi-h6">{post.title}</h3>
        <p className="fxi-body">{post.excerpt}</p>
      </div>
    </Link>
  );
}

const TABS = [
  { label: "All", type: null },
  { label: "Benchmarks", type: "Benchmark" },
  { label: "Analyses", type: "Analysis" },
] as const;

/** Tabbed listing: All / Benchmarks / Analyses (template "tabs-cms"). */
export function InsightsListing({ posts }: { posts: PostSummary[] }) {
  const [tab, setTab] = useState(0);
  const type = TABS[tab].type;
  const shown = type ? posts.filter((p) => p.type === type) : posts;
  return (
    <div className="fxi-tabs">
      <div className="fxi-tabs__menu" role="tablist" aria-label="Filter insights">
        {TABS.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={i === tab}
            className="fxi-tabs__link"
            data-on={i === tab}
            onClick={() => setTab(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="fxi-halves" role="tabpanel">
        {shown.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </div>
  );
}
