import { compressor } from "./compressor";
import { driving } from "./driving";
import { hydraulics } from "./hydraulics";
import { recalls } from "./recalls";
import { robots } from "./robots";
import type { Post, PostSummary } from "./types";
import { wind } from "./wind";

export const posts: Post[] = [recalls, wind, driving, compressor, hydraulics, robots];

/** What the listing cards need, so article bodies stay out of the client bundle. */
export const summaries: PostSummary[] = posts.map(({ slug, type, date, title, excerpt, img, alt }) => ({
  slug,
  type,
  date,
  title,
  excerpt,
  img,
  alt,
}));
export type { Block, Post, PostSummary } from "./types";
