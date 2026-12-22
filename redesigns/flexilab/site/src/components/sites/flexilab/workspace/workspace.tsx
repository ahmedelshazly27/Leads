"use client";

import Link from "next/link";
import { useState } from "react";
import { signOutAction } from "@/app/actions";
import { AfterwaveMark } from "../icons";
import { LiveCalendar, LiveDirectory, LiveDrive, LiveHome, LiveInbox, LiveProvider, LiveTeams, Photo, useLive, type LiveUser } from "./live";
import { AppBadge, Ico, Label } from "./ui";

type View = "home" | "inbox" | "calendar" | "teams" | "docs" | "directory";
const nav: { id: View; label: string; group: string; n: string; app?: string; ico?: string }[] = [
  { id: "home", label: "Home", group: "Company OS", n: "01", ico: "home" },
  { id: "inbox", label: "Outlook", group: "Microsoft 365", n: "02", app: "outlook" },
  { id: "calendar", label: "Calendar", group: "Microsoft 365", n: "03", app: "calendar" },
  { id: "teams", label: "Teams", group: "Microsoft 365", n: "04", app: "teams" },
  { id: "docs", label: "OneDrive", group: "Microsoft 365", n: "05", app: "onedrive" },
  { id: "directory", label: "Directory", group: "Microsoft 365", n: "06", ico: "people" },
];

export function Workspace({ user }: { user: LiveUser }) {
  return (
    <LiveProvider user={user}>
      <Shell />
    </LiveProvider>
  );
}

function Shell() {
  const live = useLive();
  const [{ view, focus }, setNav] = useState<{ view: View; focus: string | null }>({ view: "home", focus: null });
  const go = (v: View, f: string | null = null) => {
    setNav({ view: v, focus: f });
    window.scrollTo({ top: 0 });
  };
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
            <span className="fxw-sync">
              <i /> Microsoft 365 connected
            </span>
          </div>
        </header>

        <section className="fxw-banner" data-view={view} key={`b-${view}`}>
          <Label>Module {cur?.n} · Company OS</Label>
          <h1>{cur?.label}</h1>
        </section>

        <div className="fxw-body" key={`${view}-${focus ?? ""}`}>
          {view === "home" && <LiveHome open={(v, f) => go(v, f ?? null)} />}
          {view === "inbox" && <LiveInbox initial={focus} />}
          {view === "calendar" && <LiveCalendar initial={focus} />}
          {view === "teams" && <LiveTeams />}
          {view === "docs" && <LiveDrive />}
          {view === "directory" && <LiveDirectory />}
        </div>
      </main>
    </div>
  );
}
