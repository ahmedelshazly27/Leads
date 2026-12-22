"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import * as D from "./data";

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
};

const Ctx = createContext<Store | null>(null);
export const useOS = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useOS outside provider");
  return s;
};

let seq = 0;
// Simulated clock: the demo day is Thu Dec 17, 14:20. Each logged action advances it a minute.
let mins = 14 * 60 + 20;
const now = () => {
  mins += 1;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
};

export function OSProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState<D.Scope>("all");
  const [nav, setNav] = useState<{ view: View; focus: string | null }>({ view: "home", focus: null });
  const [deals, setDealsS] = useState(D.deals);
  const [leads, setLeadsS] = useState(D.leads);
  const [tasks, setTasksS] = useState(D.tasks);
  const [approvals, setApprovals] = useState(D.approvals);
  const [ic, setIc] = useState(D.intercompany);
  const [projects, setProjectsS] = useState(D.projects);
  const [orgs, setOrgsS] = useState(D.orgs);
  const [assets, setAssetsS] = useState(D.companyAssets);
  const [docs, setDocsS] = useState(D.docs);
  const [create, setCreate] = useState<Store["create"]>(null);
  const [pos, setPos] = useState(D.purchaseOrders);
  const [audit, setAudit] = useState(D.audit);
  const [chans, setChansS] = useState(D.channels);
  const [levels, setLevels] = useState<Record<string, number>>(Object.fromEntries(D.agents.map((a) => [a.id, a.level])));
  const [toast, setToast] = useState<string | null>(null);
  const [ask, setAsk] = useState({ open: false, q: "" });

  const log = useCallback((a: Omit<D.Audit, "t">) => setAudit((l) => [{ t: now(), ...a }, ...l]), []);
  const notify = useCallback((t: string) => {
    setToast(t);
    window.setTimeout(() => setToast((c) => (c === t ? null : c)), 3200);
  }, []);
  const request = useCallback(
    (a: Omit<D.Approval, "id" | "status">) => {
      setApprovals((l) => [{ ...a, id: `r${++seq}`, status: "pending" }, ...l]);
      log({ actor: a.by, action: `Requested approval: ${a.title}`, accessed: "—", changed: "Approval queue", approval: `Level ${a.level} · pending` });
      notify("Sent to Decisions for founder approval");
    },
    [log, notify],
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
      log({
        actor: "Ahmed El Shazly",
        action: `${s === "approved" ? "Approved" : "Rejected"}: ${a.title}`,
        accessed: a.evidence.join(", ") || "—",
        changed: s === "approved" ? (a.kind === "External email" ? "Email sent via Outlook" : `${a.kind} record`) : "Nothing",
        approval: `Level ${a.level} · ${s}`,
      });
      notify(s === "approved" ? (a.kind === "External email" ? "Approved · sent from Outlook" : "Approved and logged") : "Rejected and logged");
    },
    [approvals, log, notify],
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
      setDeals: (f) => setDealsS(f),
      leads,
      setLeads: (f) => setLeadsS(f),
      tasks,
      setTasks: (f) => setTasksS(f),
      approvals,
      request,
      decide,
      projects,
      setProjects: (f) => setProjectsS(f),
      orgs,
      setOrgs: (f) => setOrgsS(f),
      assets,
      setAssets: (f) => setAssetsS(f),
      docs,
      setDocs: (f) => setDocsS(f),
      create,
      openCreate: (kind, preset) => setCreate({ kind, preset }),
      closeCreate: () => setCreate(null),
      ic,
      pos,
      setPos: (f) => setPos(f),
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
    }),
    [scope, nav, deals, leads, tasks, approvals, request, decide, projects, orgs, assets, docs, create, ic, pos, audit, log, chans, levels, toast, notify, ask],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
