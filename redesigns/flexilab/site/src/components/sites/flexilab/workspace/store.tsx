"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as D from "./data";
import { useLive } from "./live";

export type Creatable = "project" | "deal" | "lead" | "org" | "asset" | "task";
export type Asset = D.AssetItem;
export type View = "home" | "ai" | "crm" | "erp" | "projects" | "people" | "inbox" | "calendar" | "teams" | "docs" | "directory" | "gov";

type Store = {
  scope: D.Scope;
  setScope: (s: D.Scope) => void;
  view: View;
  focus: string | null;
  go: (v: View, focus?: string | null) => void;
  deals: D.Deal[];
  setDeals: (f: (d: D.Deal[]) => D.Deal[]) => void;
  leads: D.Lead[];
  setLeads: (f: (d: D.Lead[]) => D.Lead[]) => void;
  tasks: D.Task[];
  setTasks: (f: (d: D.Task[]) => D.Task[]) => void;
  approvals: D.Approval[];
  request: (a: Omit<D.Approval, "id" | "status">) => void;
  decide: (id: string, s: "approved" | "rejected") => void;
  projects: D.Project[];
  setProjects: (f: (d: D.Project[]) => D.Project[]) => void;
  orgs: D.Org[];
  setOrgs: (f: (d: D.Org[]) => D.Org[]) => void;
  assets: D.AssetItem[];
  setAssets: (f: (d: D.AssetItem[]) => D.AssetItem[]) => void;
  docs: D.FileItem[];
  setDocs: (f: (d: D.FileItem[]) => D.FileItem[]) => void;
  create: { kind: Creatable; preset?: Record<string, string> } | null;
  openCreate: (kind: Creatable, preset?: Record<string, string>) => void;
  closeCreate: () => void;
  ic: D.Ico[];
  pos: typeof D.purchaseOrders;
  setPos: (f: (d: typeof D.purchaseOrders) => typeof D.purchaseOrders) => void;
  audit: D.Audit[];
  log: (a: Omit<D.Audit, "t">) => void;
  chans: typeof D.channels;
  setChans: (f: (c: typeof D.channels) => typeof D.channels) => void;
  levels: Record<string, number>;
  setLevel: (id: string, l: number) => void;
  toast: string | null;
  notify: (t: string) => void;
  ask: { open: boolean; q: string };
  openAsk: (q?: string) => void;
  closeAsk: () => void;
  me: string;
  ready: boolean;
  dbError: string | null;
};

const Ctx = createContext<Store | null>(null);
export const useOS = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useOS outside provider");
  return s;
};


type Op = { c: string; id: string; data?: unknown; delete?: boolean };
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Collections only shown, not edited in the UI: loaded from the database into the shared arrays. */
const READ_ONLY: [string, unknown[]][] = [
  ["proposals", D.proposals], ["pilots", D.pilots], ["contracts", D.contracts], ["invoices", D.invoices], ["bills", D.bills],
  ["grants", D.grants], ["roles", D.roles], ["policies", D.policies],
];

/** State that writes every change through to the database (diffed by key). */
function useSynced<T>(c: string, key: (x: T) => string, push: (ops: Op[]) => void) {
  const [state, setState] = useState<T[]>([]);
  const ref = useRef<T[]>([]);
  const set = useCallback(
    (f: (p: T[]) => T[]) => {
      const prev = ref.current;
      const next = f(prev);
      ref.current = next;
      setState(next);
      const pm = new Map(prev.map((x) => [key(x), x]));
      const nm = new Map(next.map((x) => [key(x), x]));
      const ops: Op[] = [];
      nm.forEach((v, k) => {
        const o = pm.get(k);
        if (o !== v && JSON.stringify(o) !== JSON.stringify(v)) ops.push({ c, id: k, data: v });
      });
      pm.forEach((_, k) => !nm.has(k) && ops.push({ c, id: k, delete: true }));
      if (ops.length) push(ops);
    },
    // key and c are constant per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [push],
  );
  const hydrate = useCallback((rows: T[]) => {
    ref.current = rows;
    setState(rows);
  }, []);
  return [state, set, hydrate] as const;
}

export function OSProvider({ children }: { children: ReactNode }) {
  const live = useLive();
  const me = live?.user.name ?? "You";
  const [scope, setScope] = useState<D.Scope>("all");
  const [nav, setNav] = useState<{ view: View; focus: string | null }>({ view: "home", focus: null });
  const [toast, setToast] = useState<string | null>(null);
  const [ask, setAsk] = useState({ open: false, q: "" });
  const [create, setCreate] = useState<Store["create"]>(null);
  const [ready, setReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const notify = useCallback((t: string) => {
    setToast(t);
    window.setTimeout(() => setToast((c) => (c === t ? null : c)), 3200);
  }, []);
  const push = useCallback(
    (ops: Op[]) => {
      void fetch("/api/db", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ops }) })
        .then((r) => {
          if (!r.ok) throw new Error();
        })
        .catch(() => notify("Not saved: the database didn't answer. Reload and try again."));
    },
    [notify],
  );

  const [deals, setDeals, hDeals] = useSynced<D.Deal>("deals", (x) => x.id, push);
  const [leads, setLeads, hLeads] = useSynced<D.Lead>("leads", (x) => x.id, push);
  const [tasks, setTasks, hTasks] = useSynced<D.Task>("tasks", (x) => x.id, push);
  const [approvals, setApprovals, hApprovals] = useSynced<D.Approval>("approvals", (x) => x.id, push);
  const [ic, setIc, hIc] = useSynced<D.Ico>("intercompany", (x) => x.id, push);
  const [projects, setProjects, hProjects] = useSynced<D.Project>("projects", (x) => x.id, push);
  const [orgs, setOrgs, hOrgs] = useSynced<D.Org>("orgs", (x) => x.name, push);
  const [assets, setAssets, hAssets] = useSynced<D.AssetItem>("assets", (x) => x.id, push);
  const [pos, setPos, hPos] = useSynced<(typeof D.purchaseOrders)[number]>("purchaseOrders", (x) => x.po, push);
  const [audit, setAudit, hAudit] = useSynced<D.Audit>("audit", (x) => x.id ?? `${x.t}-${x.action}`, push);
  const [docs, setDocsS] = useState<D.FileItem[]>([]);
  const [chans, setChansS] = useState(D.channels);
  const [levels, setLevels] = useState<Record<string, number>>({});

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const [dbRes, dirRes] = await Promise.all([fetch("/api/db"), fetch("/api/m365/people").catch(() => null)]);
        const db = (await dbRes.json()) as Record<string, unknown[]> & { error?: string };
        if (!dbRes.ok) throw new Error(db.error ?? "Database unavailable");
        // Team members come from the Microsoft 365 directory; roles and ownership details from the database.
        const extra = new Map(((db.people ?? []) as D.Person[]).map((p) => [p.id, p]));
        if (dirRes?.ok) {
          const dir = (await dirRes.json()) as { users: { displayName: string; jobTitle: string | null; mail: string; availability: string | null }[] };
          const st: Record<string, D.Person["status"]> = { Available: "available", Busy: "meeting", DoNotDisturb: "focus", Away: "away", BeRightBack: "away", Offline: "away" };
          const ppl = dir.users.map((u) => ({ id: u.mail.toLowerCase(), name: u.displayName, role: u.jobTitle ?? "", img: "", co: "shared" as D.Co, kind: "employee" as const, status: st[u.availability ?? ""] ?? "away", load: 0, ...extra.get(u.mail.toLowerCase()) }));
          D.people.splice(0, D.people.length, ...ppl);
          D.founders.splice(0, D.founders.length, ...ppl.filter((p) => p.kind === "founder"));
        }
        READ_ONLY.forEach(([c, arr]) => arr.splice(0, arr.length, ...((db[c] ?? []) as never[])));
        ((db.finance ?? []) as { id: "flexilab" | "afterwave" }[]).forEach((f) => Object.assign(D.finance[f.id] ?? {}, f));
        ((db.capTables ?? []) as { id: "flexilab" | "afterwave"; rows: { holder: string; shares: number; kind: string }[] }[]).forEach((c) => (D.capTables[c.id] = c.rows));
        if (off) return;
        hDeals((db.deals ?? []) as D.Deal[]);
        hLeads((db.leads ?? []) as D.Lead[]);
        hTasks((db.tasks ?? []) as D.Task[]);
        hApprovals((db.approvals ?? []) as D.Approval[]);
        hIc((db.intercompany ?? []) as D.Ico[]);
        hProjects((db.projects ?? []) as D.Project[]);
        hOrgs((db.orgs ?? []) as D.Org[]);
        hAssets((db.assets ?? []) as D.AssetItem[]);
        hPos((db.purchaseOrders ?? []) as typeof D.purchaseOrders);
        hAudit(((db.audit ?? []) as D.Audit[]).slice().reverse());
        // app.afterwave.org/workspace#lead-drafts opens the review list directly.
        if (window.location.hash === "#lead-drafts") setNav({ view: "crm", focus: "Lead drafts" });
        setReady(true);
      } catch (e) {
        if (!off) {
          setDbError((e as Error).message);
          setReady(true);
        }
      }
    })();
    return () => {
      off = true;
    };
  }, [hDeals, hLeads, hTasks, hApprovals, hIc, hProjects, hOrgs, hAssets, hPos, hAudit]);

  const log = useCallback((a: Omit<D.Audit, "t">) => setAudit((l) => [{ id: uid(), t: `${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} ${clock()}`, ...a }, ...l]), [setAudit]);
  const request = useCallback(
    (a: Omit<D.Approval, "id" | "status">) => {
      setApprovals((l) => [{ ...a, id: `r${uid()}`, status: "pending" }, ...l]);
      log({ actor: a.by, action: `Requested approval: ${a.title}`, accessed: "—", changed: "Approval queue", approval: `Level ${a.level} · pending` });
      notify("Sent to Decisions for founder approval");
    },
    [log, notify, setApprovals],
  );
  const decide = useCallback(
    (id: string, s: "approved" | "rejected") => {
      const a = approvals.find((x) => x.id === id);
      if (!a) return;
      setApprovals((l) => l.map((x) => (x.id === id ? { ...x, status: s } : x)));
      if (s === "approved") {
        if (a.kind === "Intercompany") setIc((l) => l.map((x) => (a.title.includes(x.id) ? { ...x, status: "Approved" } : x)));
        if (a.kind === "Spend") setPos((l) => l.map((x) => (a.title.includes(x.po) ? { ...x, status: "Approved" } : x)));
      }
      log({ actor: me, action: `${s === "approved" ? "Approved" : "Rejected"}: ${a.title}`, accessed: a.evidence.join(", ") || "—", changed: s === "approved" ? `${a.kind} record` : "Nothing", approval: `Level ${a.level} · ${s}` });
      notify(s === "approved" ? "Approved and logged" : "Rejected and logged");
    },
    [approvals, log, notify, me, setApprovals, setIc, setPos],
  );

  const value: Store = useMemo(
    () => ({
      scope,
      setScope,
      view: nav.view,
      focus: nav.focus,
      go: (view, focus = null) => {
        setNav({ view, focus });
        setAsk({ open: false, q: "" });
        window.scrollTo({ top: 0 });
      },
      deals,
      setDeals,
      leads,
      setLeads,
      tasks,
      setTasks,
      approvals,
      request,
      decide,
      projects,
      setProjects,
      orgs,
      setOrgs,
      assets,
      setAssets,
      docs,
      setDocs: (f) => setDocsS(f),
      create,
      openCreate: (kind, preset) => setCreate({ kind, preset }),
      closeCreate: () => setCreate(null),
      ic,
      pos,
      setPos,
      audit,
      log,
      chans,
      setChans: (f) => setChansS(f),
      levels,
      setLevel: (id, l) => setLevels((x) => ({ ...x, [id]: l })),
      toast,
      notify,
      ask,
      openAsk: (q = "") => setAsk({ open: true, q }),
      closeAsk: () => setAsk({ open: false, q: "" }),
      me,
      ready,
      dbError,
    }),
    [scope, nav, deals, setDeals, leads, setLeads, tasks, setTasks, approvals, request, decide, projects, setProjects, orgs, setOrgs, assets, setAssets, docs, create, ic, pos, setPos, audit, log, chans, levels, toast, notify, ask, me, ready, dbError],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
