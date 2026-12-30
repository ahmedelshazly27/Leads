import { battery } from "./battery";
import { bearing } from "./bearing";
import { runs } from "./runs";
import { search } from "./search";
import type { Post, PostSummary } from "./types";
import { wear } from "./wear";

export const posts: Post[] = [wear, bearing, runs, search, battery];

/** What the listing cards need, so article bodies stay out of the client bundle. */
export const summaries: PostSummary[] = posts.map(({ slug, type, date, title, excerpt, img, alt }) => ({ slug, type, date, title, excerpt, img, alt }));
export type { Block, Line, Post, PostSummary } from "./types";
