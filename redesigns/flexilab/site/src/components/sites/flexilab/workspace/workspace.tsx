"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AfterwaveMark } from "../icons";
import * as D from "./data";
import { Briefing, Governance } from "./m-ai";
import { Calendar, Inbox, Teams } from "./m-comms";
import { Crm, gtmActions } from "./m-crm";
import { Docs } from "./m-docs";
import { Erp } from "./m-erp";
import { Home } from "./m-home";
import { People } from "./m-people";
import { Projects } from "./m-projects";
import { CreateModal } from "./create";
import { LiveCalendar, LiveDirectory, LiveDrive, LiveInbox, LiveProvider, LiveTeams, Photo, useLive, type LiveUser } from "./live";
import { signOutAction } from "@/app/actions";
import { OSProvider, useOS, type Creatable, type View } from "./store";
import { AppBadge, appName, Avatar, CoTag, Ico, Label } from "./ui";

const nav: { id: View; label: string; group: string; n: string; app?: string; ico?: string }[] = [
  { id: "home", label: "Executive home", group: "Company OS", n: "01", ico: "home" },
  { id: "crm", label: "CRM & GTM", group: "Business", n: "03", ico: "crm" },
  { id: "erp", label: "ERP & finance", group: "Business", n: "04", ico: "erp" },
  { id: "projects", label: "Projects", group: "Business", n: "05", ico: "projects" },
  { id: "people", label: "People & equity", group: "Business", n: "06", ico: "people" },
  { id: "inbox", label: "Outlook", group: "Communications · M365", n: "02", app: "outlook" },
  { id: "calendar", label: "Calendar", group: "Communications · M365", n: "02", app: "calendar" },
  { id: "teams", label: "Teams", group: "Communications · M365", n: "02", app: "teams" },
  { id: "docs", label: "OneDrive", group: "Communications · M365", n: "07", app: "onedrive" },
  { id: "directory", label: "Directory", group: "Communications · M365", n: "08", ico: "people" },
  { id: "gov", label: "Governance", group: "Admin", n: "09", ico: "gov" },
];
const scopes: { id: D.Scope; label: string }[] = [
  { id: "all", label: "All companies" },
  { id: "flexilab", label: "Flexilab" },
  { id: "afterwave", label: "Afterwave" },
  { id: "shared", label: "Shared" },
];

export function Workspace({ user }: { user?: LiveUser }) {
  const shell = (
    <OSProvider>
      <Shell />
    </OSProvider>
  );
  return user ? <LiveProvider user={user}>{shell}</LiveProvider> : shell;
}

const M365_VIEWS: View[] = ["inbox", "calendar", "teams", "docs", "directory"];

function Shell() {
  const { view, focus, go, scope, setScope, approvals, chans, toast, ask, openAsk, closeAsk, create } = useOS();
  const live = useLive();
  const navItems = live ? nav : nav.filter((n) => n.id !== "directory");
  const pending = approvals.filter((a) => a.status === "pending").length;
  const badge: Partial<Record<View, number>> = {
    inbox: (live ? live.mails : D.mails).filter((m) => m.unread).length,
    teams: live ? 0 : chans.reduce((n, c) => n + c.unread, 0),
  };
  const groups = [...new Set(navItems.map((n) => n.group))];
  const cur = nav.find((n) => n.id === view);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openAsk();
      }
      if (e.key === "Escape") closeAsk();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [openAsk, closeAsk]);

  return (
    <div className="fx fxw">
      <aside className="fxw-side">
        <i className="fxw-side__art" aria-hidden />
        <Link href="/" className="fx-brand fxw-brand" aria-label="Company OS">
          <AfterwaveMark size={24} />
          <span>
            Company OS
            <small>Flexilab × Afterwave</small>
          </span>
        </Link>
        <nav className="fxw-nav" aria-label="Modules">
          {groups.map((g) => (
            <div key={g} className="fxw-nav__group">
              <span className="fxw-nav__title">{g}</span>
              {navItems
                .filter((n) => n.group === g)
                .map((n) => (
                  <button key={n.id} type="button" className="fxw-nav__item" data-active={view === n.id} onClick={() => go(n.id)}>
                    {n.app ? <AppBadge app={n.app} size={18} /> : <Ico name={n.ico ?? "home"} />}
                    <span>{n.label}</span>
                    {badge[n.id] ? <b className="fxw-count">{badge[n.id]}</b> : null}
                  </button>
                ))}
            </div>
          ))}
        </nav>
        {live ? (
          <div className="fxw-me">
            <Photo name={live.user.name} size={32} />
            <div className="fxw-me__who">
              <b>{live.user.name}</b>
              <span>{live.user.email}</span>
              <form action={signOutAction}>
                <button type="submit" className="fxw-signout">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="fxw-me">
            <Avatar id="ahmed" size={32} />
            <div>
              <b>Ahmed El Shazly</b>
              <span>Demo · sample data</span>
            </div>
          </div>
        )}
      </aside>

      <main className="fxw-main">
        <header className="fxw-top">
          <span className="fxw-top__crumb mono">Company OS / {cur?.label}</span>
          <div className="fxw-top__right">
            <div className="fxw-scope" role="radiogroup" aria-label="Company">
              {scopes.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={scope === s.id} data-active={scope === s.id} onClick={() => setScope(s.id)}>
                  {s.label}
                </button>
              ))}
            </div>
            <NewMenu />
            <button type="button" className="fxw-search fxw-search--btn" onClick={() => openAsk()}>
              <Ico name="spark" />
              <span>Ask or search…</span>
              <kbd>⌘K</kbd>
            </button>
            <span className="fxw-sync" data-demo={!live}>
              <i /> {live ? "Microsoft 365 connected" : "Demo · sample data"}
            </span>
            <button type="button" className="fxw-icon" aria-label={`${pending} pending decisions`} onClick={() => go("home")}>
              <Ico name="bell" />
              {pending > 0 && <i className="fxw-dot" />}
            </button>
          </div>
        </header>

        <section className="fxw-banner" data-view={view} key={`b-${view}`}>
          <Label>Module {cur?.n} · Company OS</Label>
          <h1>{cur?.label}</h1>
          {live && !M365_VIEWS.includes(view) && <p className="fxw-banner__note">Sample company records. Your mail, calendar, Teams, OneDrive and directory are live.</p>}
        </section>

        <div className="fxw-body" key={`${view}-${scope}-${focus ?? ""}`}>
          {view === "home" && <Home />}
          {view === "crm" && <Crm />}
          {view === "erp" && <Erp />}
          {view === "projects" && <Projects />}
          {view === "people" && <People />}
          {view === "inbox" && (live ? <LiveInbox /> : <Inbox />)}
          {view === "calendar" && (live ? <LiveCalendar /> : <Calendar />)}
          {view === "teams" && (live ? <LiveTeams /> : <Teams />)}
          {view === "docs" && (live ? <LiveDrive /> : <Docs />)}
          {view === "directory" && live && <LiveDirectory />}
          {view === "gov" && <Governance />}
        </div>
      </main>

      {ask.open && <AskPalette initial={ask.q} />}
      {create && <CreateModal />}
      {toast && (
        <div className="fxw-toast" role="status">
          <Ico name="check" size={14} /> {toast}
        </div>
      )}
    </div>
  );
}

function NewMenu() {
  const { openCreate } = useOS();
  const [open, setOpen] = useState(false);
  const items: [Creatable, string, string][] = [
    ["project", "Project", "Onboard, create Teams channel & OneDrive folder"],
    ["deal", "Opportunity", "Add to the CRM pipeline"],
    ["lead", "Lead", "Capture with duplicate check"],
    ["org", "Organization", "Customer, supplier or partner"],
    ["asset", "Asset", "Hardware, equipment, software, cloud"],
    ["task", "Task", "Assign to someone, optionally on a project"],
  ];
  return (
    <div className="fxw-new">
      <button type="button" className="fx-btn fx-btn--cream fx-btn--small" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Ico name="plus" size={14} /> New
      </button>
      {open && (
        <>
          <button type="button" className="fxw-new__scrim" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="fxw-new__menu" role="menu">
            {items.map(([k, t, d]) => (
              <button
                key={k}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  openCreate(k);
                }}
              >
                <b>{t}</b>
                <span>{d}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- unified search + natural-language commands ---------- */
type Hit = { src: string; title: string; sub: string; co: D.Co; view: View; focus?: string };
function buildIndex(chans: typeof D.channels, deals: D.Deal[], projects: D.Project[], docs: D.FileItem[]): Hit[] {
  return [
    ...D.mails.map((m) => ({ src: "outlook", title: m.subject, sub: `${m.from} · ${m.body}`, co: m.co, view: "inbox" as View, focus: m.id })),
    ...chans.flatMap((c) => c.msgs.map((m) => ({ src: "teams", title: `# ${c.name} · ${D.byId(m.who).name}`, sub: m.text, co: c.co, view: "teams" as View, focus: c.id }))),
    ...D.events.map((e) => ({ src: "calendar", title: e.title, sub: `${D.weekDays[e.day]} · ${e.who}${e.id === "e7" ? ` · ${D.meetingIntel.e7.summary}` : D.eventNotes[e.id] ? ` · ${D.eventNotes[e.id]}` : ""}`, co: e.co, view: "calendar" as View, focus: e.id })),
    ...docs.map((f) => ({ src: "onedrive", title: f.name, sub: f.summary, co: f.co, view: "docs" as View })),
    ...deals.map((d) => ({ src: "crm", title: `${d.company} · ${d.stage}`, sub: `${d.service} · ${D.eur(d.value)} · ${d.contact}`, co: d.co, view: "crm" as View })),
    ...projects.map((p) => ({ src: "projects", title: p.name, sub: `${p.customer} · ${p.service} · ${p.risks.map((r) => r.text).join(" ")}`, co: p.co, view: "projects" as View, focus: p.id })),
  ];
}

function AskPalette({ initial }: { initial: string }) {
  const { closeAsk, go, chans, deals, leads, scope, log, projects, docs } = useOS();
  const [q, setQ] = useState(initial);
  const [run, setRun] = useState(initial.length > 0);
  const idx = useMemo(() => buildIndex(chans, deals, projects, docs), [chans, deals, projects, docs]);
  const ql = q.toLowerCase();
  const terms = ql.split(/\s+/).filter((w) => w.length > 2);
  const hits = terms.length
    ? idx
        .map((h) => {
          const hay = `${h.title} ${h.sub}`.toLowerCase();
          return { h, score: terms.filter((t) => hay.includes(t.replace(/s$/, ""))).length };
        })
        .filter((x) => x.score >= Math.min(2, terms.length) && D.inScope(scope, x.h.co))
        .sort((a, b) => b.score - a.score)
        .map((x) => x.h)
    : [];
  const wantsReport = /report|briefing|summar/.test(ql);
  const wantsFollow = /follow.?up/.test(ql);
  const wantsFinance = /financ|invoice|cash/.test(ql);
  const isCommand = wantsReport || wantsFollow || wantsFinance;
  const grouped = ["outlook", "teams", "calendar", "onedrive", "crm", "projects"].map((s) => ({ s, items: hits.filter((h) => h.src === s) })).filter((g) => g.items.length);

  const submit = () => {
    setRun(true);
    if (isCommand) log({ actor: "Ahmed El Shazly", action: `Asked: “${q.slice(0, 60)}${q.length > 60 ? "…" : ""}”`, accessed: "CRM, ERP, Projects, Graph", changed: "—", approval: "Level 1–2 · automatic" });
  };

  return (
    <div className="fxw-ask" role="dialog" aria-label="Ask Company OS">
      <button type="button" className="fxw-ask__scrim" aria-label="Close" onClick={closeAsk} />
      <div className="fxw-ask__panel">
        <form
          className="fxw-ask__input"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <Ico name="spark" size={18} />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setRun(false);
            }}
            placeholder="Search everything, or ask Company OS to do something"
            aria-label="Ask Company OS"
          />
          <button type="submit" className="fx-btn fx-btn--cream fx-btn--small">
            Ask
          </button>
        </form>
        <div className="fxw-ask__body">
          {!q && (
            <div className="fxw-stack fxw-stack--sm">
              <Label>Try</Label>
              {[
                "Prepare a weekly report for both companies, identify all outstanding customer follow-ups, summarize the engineering projects, and show me the financial items requiring attention.",
                "robot regression testing",
                "Which customers need a follow-up?",
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="fxw-ask__try"
                  onClick={() => {
                    setQ(s);
                    setRun(true);
                  }}
                >
                  {s}
                </button>
              ))}
              <p className="fxw-sub">Searches Outlook, Teams, meetings, OneDrive, CRM and projects at once. Results keep their Microsoft source link and permissions.</p>
            </div>
          )}

          {q && run && isCommand && (
            <div className="fxw-stack">
              {wantsReport && <Briefing />}
              {wantsFollow && (
                <section className="fxw-brief__sec">
                  <Label>Outstanding customer follow-ups</Label>
                  <ul>
                    {gtmActions(deals, leads).map((a, i) => (
                      <li key={i}>
                        {a.text} <span className="fxw-sub">· {a.why}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {wantsFinance && !wantsReport && (
                <button type="button" className="fxw-btn" onClick={() => go("erp")}>
                  Open finance items <Ico name="arrow" size={12} />
                </button>
              )}
            </div>
          )}

          {q && !isCommand && (
            <div className="fxw-stack fxw-stack--sm">
              {grouped.map((g) => (
                <div key={g.s} className="fxw-ask__group">
                  <Label>
                    {appName(g.s)} · {g.items.length}
                  </Label>
                  {g.items.slice(0, 4).map((h, i) => (
                    <button key={i} type="button" className="fxw-hit" onClick={() => go(h.view, h.focus ?? null)}>
                      <AppBadge app={g.s} size={22} />
                      <div>
                        <b>{h.title}</b>
                        <span>{h.sub}</span>
                      </div>
                      <CoTag co={h.co} />
                    </button>
                  ))}
                </div>
              ))}
              {grouped.length === 0 && <p className="fxw-empty">No matches in {scope === "all" ? "any company" : D.companies[scope].name}. Press Ask to run it as a request.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
