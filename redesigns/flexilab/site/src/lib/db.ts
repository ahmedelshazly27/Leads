import "server-only";

// Company OS records in Supabase (Postgres). Server-side only, with the service-role key;
// the browser never talks to Supabase directly. Row-level security stays on with no
// policies, so the public anon key can read nothing.
const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const dbConfigured = () => Boolean(URL_ && KEY);

export const COLLECTIONS = [
  "deals", "leads", "orgs", "tasks", "projects", "approvals", "intercompany", "assets", "purchaseOrders",
  "proposals", "pilots", "contracts", "invoices", "bills", "capTables", "grants", "finance", "roles", "policies", "people", "audit",
] as const;
export type Collection = (typeof COLLECTIONS)[number];
export const isCollection = (c: string): c is Collection => (COLLECTIONS as readonly string[]).includes(c);

export async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${URL_}/rest/v1${path}`, {
    ...init,
    // New-style secret keys (sb_secret_…) go in the apikey header only; legacy JWT service_role keys also as Bearer.
    headers: { apikey: KEY ?? "", ...(KEY?.startsWith("eyJ") ? { Authorization: `Bearer ${KEY}` } : {}), "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  return (text ? JSON.parse(text) : null) as T;
}

export type Row = { collection: string; id: string; data: unknown; updated_at?: string };
export async function loadAll(): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {};
  // The API answers with at most 1000 rows at a time. Lead drafts and their settings have their own route.
  for (let offset = 0; ; offset += 1000) {
    const rows = await rest<Row[]>(`/os_records?select=collection,id,data&collection=not.in.(leadDrafts,leadConfig)&order=created_at.asc,collection.asc,id.asc&limit=1000&offset=${offset}`);
    for (const r of rows) (out[r.collection] ??= []).push(r.data);
    if (rows.length < 1000) return out;
  }
}

export type Op = { c: Collection; id: string; data?: unknown; delete?: boolean };
export async function apply(ops: Op[], actor: string) {
  const ups = ops.filter((o) => !o.delete).map((o) => ({ collection: o.c, id: o.id, data: o.data, updated_by: actor, updated_at: new Date().toISOString() }));
  if (ups.length) await rest("/os_records?on_conflict=collection,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(ups) });
  for (const o of ops.filter((x) => x.delete)) {
    await rest(`/os_records?collection=eq.${encodeURIComponent(o.c)}&id=eq.${encodeURIComponent(o.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
  }
}

export async function saveBooking(b: { start: string; end: string; name: string; email: string; company?: string; phone?: string; note?: string; event_id?: string }) {
  if (!dbConfigured()) return;
  await rest("/bookings", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(b) });
}
