import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { rest } from "@/lib/db";
import { DRAFT_STATUSES, EMAIL_RE, FORM_DEFAULTS, SEGMENTS, type DraftStatus, type FormSettings, type LeadDraft } from "@/lib/lead-types";

// Lead drafts live in os_records like everything else, but in collections that /api/db neither
// returns nor accepts: the list is large, and status changes have to go through the checks here.
const DRAFTS = "leadDrafts";
const CONFIG = "leadConfig";
type Rec<T> = { id: string; data: T; updated_at: string };
const q = encodeURIComponent;

export class LeadError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function handleLeads(fn: () => Promise<unknown>) {
  try {
    return Response.json(await fn(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof LeadError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: "Database unavailable" }, { status: 502 });
  }
}

/* ---------- drafts ---------- */
export async function listDrafts(): Promise<LeadDraft[]> {
  const out: LeadDraft[] = [];
  for (let offset = 0; ; offset += 1000) {
    const rows = await rest<Rec<LeadDraft>[]>(`/os_records?collection=eq.${DRAFTS}&select=id,data&order=id.asc&limit=1000&offset=${offset}`);
    out.push(...rows.map((r) => r.data));
    if (rows.length < 1000) return out;
  }
}

async function record(id: string): Promise<Rec<LeadDraft>> {
  const rows = await rest<Rec<LeadDraft>[]>(`/os_records?collection=eq.${DRAFTS}&id=eq.${q(id)}&select=id,data,updated_at`);
  if (!rows[0]) throw new LeadError(404, "That draft no longer exists.");
  return rows[0];
}
export const getDraft = async (id: string) => (await record(id)).data;

/**
 * Changes one draft, only if its status is still one of `from` and nobody changed it in between.
 * That is what stops a message from going out twice.
 */
export async function changeDraft(id: string, from: readonly DraftStatus[], patch: Partial<LeadDraft>, actor: string): Promise<LeadDraft> {
  const r = await record(id);
  if (!from.includes(r.data.status)) throw new LeadError(409, `${r.data.company} is already marked "${r.data.status}".`);
  const data = { ...r.data, ...patch, id };
  const done = await rest<Rec<LeadDraft>[]>(`/os_records?collection=eq.${DRAFTS}&id=eq.${q(id)}&updated_at=eq.${q(r.updated_at)}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ data, updated_by: actor, updated_at: new Date().toISOString() }),
  });
  if (!done.length) throw new LeadError(409, `${r.data.company} was just changed by someone else. Reload to see it.`);
  return data;
}

const text = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const link = (v: unknown) => {
  const s = text(v, 500);
  return /^https?:\/\//i.test(s) && URL.canParse(s) ? s : "";
};
export const domainOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname.toLowerCase().replace(/^www\./, "") : "");

/** Builds a draft from what the finder sends. Whatever it claims, the result is never approved. */
function clean(x: Record<string, unknown>): LeadDraft | null {
  const website = link(x.website);
  const domain = domainOf(website);
  const company = text(x.company, 160);
  const segment = SEGMENTS.find((s) => s === x.segment);
  if (!company || !domain || !segment) return null;
  const email = text(x.email, 200);
  const formUrl = link(x.formUrl);
  const okEmail = EMAIL_RE.test(email) ? email : "";
  const channel = x.channel === "form" && formUrl ? "form" : x.channel !== "manual" && okEmail ? "email" : "manual";
  const score = Number(x.score);
  return {
    id: `c-${domain.replace(/[^a-z0-9]+/g, "-")}`,
    company,
    website,
    segment,
    channel,
    formUrl,
    email: okEmail,
    emailSource: link(x.emailSource),
    country: text(x.country, 60),
    score: Number.isFinite(score) ? Math.min(5, Math.max(1, Math.round(score))) : 3,
    why: text(x.why, 400),
    signal: text(x.signal, 600),
    name: text(x.name, 120),
    title: text(x.title, 160),
    linkedin: link(x.linkedin),
    subject: text(x.subject, 200),
    message: text(x.message ?? x.draft, 5000),
    sources: (Array.isArray(x.sources) ? x.sources : []).map(link).filter(Boolean).slice(0, 10),
    notes: text(x.notes, 1000),
    added: /^\d{4}-\d{2}-\d{2}$/.test(text(x.added, 10)) ? text(x.added, 10) : new Date().toISOString().slice(0, 10),
    status: x.status === "Not a fit" ? "Not a fit" : "Draft",
  };
}

/** Adds new companies only. A company the team already has, in any status, is left as it is. */
export async function addDrafts(input: unknown[]) {
  const known = new Set((await listDrafts()).map((d) => domainOf(d.website)));
  const fresh = new Map<string, LeadDraft>();
  let invalid = 0;
  let duplicates = 0;
  for (const x of input) {
    const d = x && typeof x === "object" ? clean(x as Record<string, unknown>) : null;
    if (!d) invalid++;
    else if (known.has(domainOf(d.website)) || fresh.has(d.id)) duplicates++;
    else fresh.set(d.id, d);
  }
  if (fresh.size) {
    await rest("/os_records?on_conflict=collection,id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify([...fresh.values()].map((data) => ({ collection: DRAFTS, id: data.id, data, updated_by: "Lead finder", updated_at: new Date().toISOString() }))),
    });
  }
  return { added: fresh.size, duplicates, invalid };
}

export const isStatus = (s: unknown): s is DraftStatus => DRAFT_STATUSES.some((x) => x === s);

/* ---------- settings and key ---------- */
async function config<T>(id: string): Promise<T | null> {
  const rows = await rest<Rec<T>[]>(`/os_records?collection=eq.${CONFIG}&id=eq.${id}&select=id,data`);
  return rows[0]?.data ?? null;
}
async function saveConfig(id: string, data: unknown, actor: string) {
  await rest("/os_records?on_conflict=collection,id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ collection: CONFIG, id, data, updated_by: actor, updated_at: new Date().toISOString() }]),
  });
}

export const formSettings = async (): Promise<FormSettings> => ({ ...FORM_DEFAULTS, ...(await config<Partial<FormSettings>>("forms")) });
export async function saveFormSettings(x: Record<string, unknown>, actor: string): Promise<FormSettings> {
  const perDay = Number(x.perDay);
  const s: FormSettings = {
    on: x.on === true,
    firstName: text(x.firstName, 60),
    lastName: text(x.lastName, 60),
    email: text(x.email, 200),
    perDay: Number.isFinite(perDay) ? Math.min(30, Math.max(1, Math.round(perDay))) : FORM_DEFAULTS.perDay,
  };
  if (s.on && (!s.firstName || !s.lastName || !EMAIL_RE.test(s.email))) throw new LeadError(400, "Add a first name, last name and reply address before switching this on.");
  await saveConfig("forms", s, actor);
  return s;
}

type KeyInfo = { hash: string; by: string; at: string };
const sha = (s: string) => createHash("sha256").update(s).digest();
export async function keyInfo() {
  const k = await config<KeyInfo>("agentKey");
  return k ? { by: k.by, at: k.at } : null;
}
/** Only the hash is stored, so the key can be shown once and never read back. A new key replaces the old one. */
export async function createKey(actor: string) {
  const key = `awl_${randomBytes(32).toString("base64url")}`;
  await saveConfig("agentKey", { hash: sha(key).toString("hex"), by: actor, at: new Date().toISOString() } satisfies KeyInfo, actor);
  return key;
}
export async function requireKey(req: Request) {
  const given = /^Bearer (awl_[\w-]{43})$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!given) throw new LeadError(401, "Missing key");
  const k = await config<KeyInfo>("agentKey");
  if (!k || !timingSafeEqual(sha(given), Buffer.from(k.hash, "hex"))) throw new LeadError(401, "Wrong key");
}
