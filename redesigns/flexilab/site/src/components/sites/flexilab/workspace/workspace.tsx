"use client";

import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { AfterwaveMark } from "../icons";
import { LiveCalendar, LiveDirectory, LiveDrive, LiveHome, LiveInbox, LiveProvider, LiveTeams, Photo, useLive, type LiveUser } from "./live";
import { AppBadge, Ico, Label } from "./ui";
import { CreateModal } from "./create";
import { Governance } from "./m-ai";
import { Crm } from "./m-crm";
import { Erp } from "./m-erp";
import { People } from "./m-people";
import { Projects } from "./m-projects";
import { OSProvider, useOS, type Creatable, type View } from "./store";
import * as D from "./data";
import { useState } from "react";

const nav: { id: View; label: string; group: string; n: string; app?: string; ico?: string }[] = [
  { id: "home", label: "Home", group: "Company OS", n: "01", ico: "home" },
  { id: "crm", label: "CRM & GTM", group: "Business", n: "07", ico: "crm" },
  { id: "erp", label: "ERP & finance", group: "Business", n: "08", ico: "erp" },
  { id: "projects", label: "Projects", group: "Business", n: "09", ico: "projects" },
  { id: "people", label: "People & equity", group: "Business", n: "10", ico: "people" },
  { id: "inbox", label: "Outlook", group: "Microsoft 365", n: "02", app: "outlook" },
  { id: "calendar", label: "Calendar", group: "Microsoft 365", n: "03", app: "calendar" },
  { id: "teams", label: "Teams", group: "Microsoft 365", n: "04", app: "teams" },
  { id: "docs", label: "OneDrive", group: "Microsoft 365", n: "05", app: "onedrive" },
  { id: "directory", label: "Directory", group: "Microsoft 365", n: "06", ico: "people" },
  { id: "gov", label: "Governance", group: "Admin", n: "11", ico: "gov" },
];
const scopes: { id: D.Scope; label: string }[] = [
  { id: "all", label: "All companies" },
  { id: "flexilab", label: "Flexilab" },
  { id: "afterwave", label: "Afterwave" },
  { id: "shared", label: "Shared" },
];

export function Workspace({ user }: { user: LiveUser }) {
  return (
    <LiveProvider user={user}>
      <OSProvider>
        <Shell />
      </OSProvider>
    </LiveProvider>
  );
}

function Shell() {
  const live = useLive();
  const { view, focus, go, scope, setScope, toast, create } = useOS();
  if (!live) return null;
  const unread = live.mails.filter((m) => m.unread).length;
  const groups = [...new Set(nav.map((n) => n.group))];
  const cur = nav.find((n) => n.id === view);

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
              {nav
                .filter((n) => n.group === g)
                .map((n) => (
                  <button key={n.id} type="button" className="fxw-nav__item" data-active={view === n.id} onClick={() => go(n.id)}>
                    {n.app ? <AppBadge app={n.app} size={18} /> : <Ico name={n.ico ?? "home"} />}
                    <span>{n.label}</span>
                    {n.id === "inbox" && unread > 0 ? <b className="fxw-count">{unread}</b> : null}
                  </button>
                ))}
            </div>
          ))}
        </nav>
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
      </aside>

      <main className="fxw-main">
        <header className="fxw-top">
          <span className="fxw-top__crumb mono">Company OS / {cur?.label}</span>
          <div className="fxw-top__right">
            {!["home", "inbox", "calendar", "teams", "docs", "directory"].includes(view) && (
              <>
                <div className="fxw-scope" role="radiogroup" aria-label="Company">
                  {scopes.map((s) => (
                    <button key={s.id} type="button" role="radio" aria-checked={scope === s.id} data-active={scope === s.id} onClick={() => setScope(s.id)}>
                      {s.label}
                    </button>
                  ))}
                </div>
                <NewMenu />
              </>
            )}
            <span className="fxw-sync">
              <i /> Microsoft 365 connected
            </span>
          </div>
        </header>

        <section className="fxw-banner" data-view={view} key={`b-${view}`}>
          <Label>Module {cur?.n} · Company OS</Label>
          <h1>{cur?.label}</h1>
        </section>

        <div className="fxw-body" key={`${view}-${scope}-${focus ?? ""}`}>
          {view === "home" && <LiveHome open={(v, f) => go(v, f ?? null)} />}
          {view === "inbox" && <LiveInbox initial={focus} />}
          {view === "calendar" && <LiveCalendar initial={focus} />}
          {view === "teams" && <LiveTeams />}
          {view === "docs" && <LiveDrive />}
          {view === "directory" && <LiveDirectory />}
          {view === "crm" && <Crm />}
          {view === "erp" && <Erp />}
          {view === "projects" && <Projects />}
          {view === "people" && <People />}
          {view === "gov" && <Governance />}
        </div>
      </main>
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
    ["project", "Project", "With a Teams channel and OneDrive folder"],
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
