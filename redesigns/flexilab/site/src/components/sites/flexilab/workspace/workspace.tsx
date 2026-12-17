"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { AfterwaveMark } from "../icons";
import {
  alerts,
  assets,
  byId,
  channels as initialChannels,
  deals as initialDeals,
  eur,
  events,
  files,
  folders,
  integrations,
  invoices,
  mails,
  people,
  projects,
  stages,
  type Deal,
  type FileItem,
  type Msg,
} from "./data";

type View = "overview" | "pipeline" | "operations" | "team" | "inbox" | "calendar" | "files" | "chat" | "integrations";

/* ---------- icons ---------- */
const paths: Record<string, ReactNode> = {
  overview: <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />,
  pipeline: <path d="M4 6h16M7 12h10M10 18h4" />,
  operations: <path d="M4 20V10l8-6 8 6v10M9 20v-6h6v6" />,
  team: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M17 15c2.5.4 4 2.2 4 5" />,
  inbox: <path d="M3 6h18v12H3zM3 7l9 6 9-6" />,
  calendar: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />,
  files: <path d="M3 7h7l2 2h9v10H3z" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  integrations: <path d="M9 3v4M15 3v4M7 7h10v4a5 5 0 0 1-10 0zM12 16v5" />,
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.5-4.5" />,
  send: <path d="M4 12l16-8-6 16-2-7z" />,
  video: <path d="M3 7h12v10H3zM15 10l6-3v10l-6-3z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4" />,
  plus: <path d="M12 5v14M5 12h14" />,
};
function Ico({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/* Brand-neutral service glyphs for the Microsoft 365 connections. */
function AppBadge({ app, size = 28 }: { app: string; size?: number }) {
  const map: Record<string, { bg: string; letter: string }> = {
    outlook: { bg: "#0f6cbd", letter: "O" },
    calendar: { bg: "#0f6cbd", letter: "C" },
    onedrive: { bg: "#0364b8", letter: "D" },
    teams: { bg: "#5b5fc7", letter: "T" },
  };
  const m = map[app] ?? map.outlook;
  return (
    <span className="fxw-app" style={{ width: size, height: size, background: m.bg, fontSize: size * 0.45 }}>
      {m.letter}
    </span>
  );
}

function Avatar({ id, size = 28 }: { id: string; size?: number }) {
  const p = byId(id);
  return <img className="fxw-av" src={p.img} alt={p.name} width={size} height={size} style={{ width: size, height: size }} />;
}

function Label({ children }: { children: ReactNode }) {
  return <span className="fx-label">{children}</span>;
}

function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`fxw-card ${className}`}>
      {(title || action) && (
        <header className="fxw-card__head">
          {title && <Label>{title}</Label>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/* ---------- shell ---------- */
const nav: { id: View; label: string; group: string; app?: string }[] = [
  { id: "overview", label: "Overview", group: "Workspace" },
  { id: "pipeline", label: "Pipeline", group: "Workspace" },
  { id: "operations", label: "Operations", group: "Workspace" },
  { id: "team", label: "Team", group: "Workspace" },
  { id: "inbox", label: "Inbox", group: "Microsoft 365", app: "outlook" },
  { id: "calendar", label: "Calendar", group: "Microsoft 365", app: "calendar" },
  { id: "files", label: "Files", group: "Microsoft 365", app: "onedrive" },
  { id: "chat", label: "Chat", group: "Microsoft 365", app: "teams" },
  { id: "integrations", label: "Integrations", group: "Settings" },
];

export function Workspace() {
  const [view, setView] = useState<View>("overview");
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [chans, setChans] = useState(initialChannels);
  const unreadMail = mails.filter((m) => m.unread).length;
  const unreadChat = chans.reduce((n, c) => n + c.unread, 0);
  const badge: Partial<Record<View, number>> = { inbox: unreadMail, chat: unreadChat };
  const title = nav.find((n) => n.id === view)?.label ?? "";
  const groups = [...new Set(nav.map((n) => n.group))];

  return (
    <div className="fx fxw">
      <aside className="fxw-side">
        <Link href="/" className="fx-brand fxw-brand" aria-label="Afterwave home">
          <AfterwaveMark size={24} />
          Afterwave
        </Link>
        <nav className="fxw-nav" aria-label="Workspace">
          {groups.map((g) => (
            <div key={g} className="fxw-nav__group">
              <span className="fxw-nav__title">{g}</span>
              {nav
                .filter((n) => n.group === g)
                .map((n) => (
                  <button key={n.id} type="button" className="fxw-nav__item" data-active={view === n.id} onClick={() => setView(n.id)}>
                    {n.app ? <AppBadge app={n.app} size={18} /> : <Ico name={n.id} />}
                    <span>{n.label}</span>
                    {badge[n.id] ? <b className="fxw-count">{badge[n.id]}</b> : null}
                  </button>
                ))}
            </div>
          ))}
        </nav>
        <div className="fxw-me">
          <Avatar id="ahmed" size={32} />
          <div>
            <b>Ahmed El Shazly</b>
            <span>Co-founder</span>
          </div>
        </div>
      </aside>

      <main className="fxw-main">
        <header className="fxw-top">
          <div>
            <Label>Afterwave workspace</Label>
            <h1>{title}</h1>
          </div>
          <div className="fxw-top__right">
            <label className="fxw-search">
              <Ico name="search" />
              <input placeholder="Search deals, mail, files…" aria-label="Search" />
            </label>
            <span className="fxw-sync">
              <i /> Microsoft 365 synced
            </span>
            <button type="button" className="fxw-icon" aria-label="Notifications">
              <Ico name="bell" />
              <i className="fxw-dot" />
            </button>
          </div>
        </header>

        <div className="fxw-body" key={view}>
          {view === "overview" && <Overview deals={deals} go={setView} />}
          {view === "pipeline" && <Pipeline deals={deals} setDeals={setDeals} />}
          {view === "operations" && <Operations />}
          {view === "team" && <Team />}
          {view === "inbox" && <Inbox />}
          {view === "calendar" && <Calendar />}
          {view === "files" && <Files />}
          {view === "chat" && <Chat chans={chans} setChans={setChans} />}
          {view === "integrations" && <Integrations />}
        </div>
      </main>
    </div>
  );
}

/* ---------- overview ---------- */
function Overview({ deals, go }: { deals: Deal[]; go: (v: View) => void }) {
  const open = deals.filter((d) => d.stage !== "Won");
  const pipeline = open.reduce((n, d) => n + d.value, 0);
  const won = deals.filter((d) => d.stage === "Won").reduce((n, d) => n + d.value, 0);
  const outstanding = invoices.filter((i) => i.status !== "Paid" && i.status !== "Draft").reduce((n, i) => n + i.amount, 0);
  const byStage = stages.map((s) => ({ s, v: deals.filter((d) => d.stage === s).reduce((n, d) => n + d.value, 0) }));
  const max = Math.max(...byStage.map((b) => b.v), 1);
  const today = events.filter((e) => e.day === 3);

  return (
    <div className="fxw-grid">
      <div className="fxw-kpis">
        {[
          { k: "Open pipeline", v: eur(pipeline), d: "+12% vs last month" },
          { k: "Closed this quarter", v: eur(won), d: "1 deal · Atlas" },
          { k: "Robots monitored", v: "142", d: "6 sites · 3 alerts" },
          { k: "Outstanding invoices", v: eur(outstanding), d: "1 overdue" },
        ].map((x) => (
          <div key={x.k} className="fxw-kpi">
            <Label>{x.k}</Label>
            <strong>{x.v}</strong>
            <span>{x.d}</span>
          </div>
        ))}
      </div>

      <Card title="Pipeline by stage" className="fxw-span2" action={<button type="button" className="fxw-link" onClick={() => go("pipeline")}>Open pipeline <Ico name="arrow" size={14} /></button>}>
        <div className="fxw-bars">
          {byStage.map((b) => (
            <div key={b.s} className="fxw-bar">
              <span className="fxw-bar__val">{b.v ? eur(b.v) : "—"}</span>
              <div className="fxw-bar__track">
                <div className="fxw-bar__fill" style={{ height: `${(b.v / max) * 100}%` }} data-won={b.s === "Won"} />
              </div>
              <span className="fxw-bar__label">{b.s}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Today · Thursday" action={<AppBadge app="calendar" size={20} />}>
        <ul className="fxw-list">
          {today.map((e) => (
            <li key={e.id} className="fxw-agenda">
              <time>{fmtH(e.start)}</time>
              <div>
                <b>{e.title}</b>
                <span>{e.who}</span>
              </div>
              {e.teams && (
                <button type="button" className="fxw-join">
                  <Ico name="video" size={14} /> Join
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Assurance alerts" className="fxw-span2">
        <ul className="fxw-list">
          {alerts.map((a) => (
            <li key={a.text} className="fxw-alert">
              <i data-level={a.level} />
              <div>
                <b>{a.text}</b>
                <span>{a.where}</span>
              </div>
              <time>{a.time}</time>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Inbox" action={<button type="button" className="fxw-link" onClick={() => go("inbox")}><AppBadge app="outlook" size={20} /></button>}>
        <ul className="fxw-list">
          {mails.slice(0, 3).map((m) => (
            <li key={m.id} className="fxw-mini" data-unread={m.unread}>
              <b>{m.from}</b>
              <span>{m.subject}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Team chat" className="fxw-span2" action={<button type="button" className="fxw-link" onClick={() => go("chat")}><AppBadge app="teams" size={20} /></button>}>
        <ul className="fxw-list">
          {initialChannels[1].msgs.slice(-3).map((m, i) => (
            <li key={i} className="fxw-msgmini">
              <Avatar id={m.who} size={26} />
              <div>
                <b>
                  {byId(m.who).name} <span># Nordwerk pilot · {m.time}</span>
                </b>
                <p>{m.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Recent files" action={<button type="button" className="fxw-link" onClick={() => go("files")}><AppBadge app="onedrive" size={20} /></button>}>
        <ul className="fxw-list">
          {files.slice(0, 4).map((f) => (
            <li key={f.name} className="fxw-filemini">
              <FileIcon t={f.type} />
              <span>{f.name}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

const fmtH = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

/* ---------- pipeline (GTM) ---------- */
function Pipeline({ deals, setDeals }: { deals: Deal[]; setDeals: (d: Deal[]) => void }) {
  const [filter, setFilter] = useState("All");
  const servicesList = ["All", "Robot health monitoring", "AI behaviour testing", "Test infrastructure"];
  const shown = deals.filter((d) => filter === "All" || d.service === filter);
  const move = (id: string, dir: 1 | -1) =>
    setDeals(
      deals.map((d) => {
        if (d.id !== id) return d;
        const i = Math.min(stages.length - 1, Math.max(0, stages.indexOf(d.stage) + dir));
        return { ...d, stage: stages[i] };
      }),
    );
  return (
    <div className="fxw-stack">
      <div className="fxw-chips">
        {servicesList.map((s) => (
          <button key={s} type="button" className="fxw-chip" data-active={filter === s} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="fxw-kanban">
        {stages.map((s) => {
          const col = shown.filter((d) => d.stage === s);
          return (
            <div key={s} className="fxw-col">
              <header>
                <Label>{s}</Label>
                <span>{eur(col.reduce((n, d) => n + d.value, 0))}</span>
              </header>
              {col.map((d) => (
                <article key={d.id} className="fxw-deal">
                  <div className="fxw-deal__top">
                    <b>{d.company}</b>
                    <Avatar id={d.owner} size={22} />
                  </div>
                  <span className="fxw-tag">{d.service}</span>
                  <div className="fxw-deal__meta">
                    <strong>{eur(d.value)}</strong>
                    <span>{d.next}</span>
                  </div>
                  <div className="fxw-deal__move">
                    <button type="button" onClick={() => move(d.id, -1)} disabled={s === stages[0]} aria-label="Move back">
                      ←
                    </button>
                    <button type="button" onClick={() => move(d.id, 1)} disabled={s === "Won"} aria-label="Move forward">
                      →
                    </button>
                  </div>
                </article>
              ))}
              {col.length === 0 && <p className="fxw-empty">No deals</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- operations (ERP) ---------- */
function Operations() {
  const [tab, setTab] = useState<"projects" | "invoices" | "assets">("projects");
  return (
    <div className="fxw-stack">
      <div className="fxw-chips">
        {(["projects", "invoices", "assets"] as const).map((t) => (
          <button key={t} type="button" className="fxw-chip" data-active={tab === t} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "projects" && (
        <div className="fxw-cards3">
          {projects.map((p) => (
            <Card key={p.name}>
              <Label>{p.service}</Label>
              <h3 className="fxw-h3">{p.name}</h3>
              <div className="fxw-progress">
                <div style={{ width: `${p.progress}%` }} />
              </div>
              <div className="fxw-row">
                <span>{p.progress}% complete</span>
                <span>{p.robots} robots</span>
              </div>
              <div className="fxw-row fxw-row--foot">
                <span className="fxw-owner">
                  <Avatar id={p.owner} size={22} /> {byId(p.owner).name}
                </span>
                <span>Due {p.due}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
      {tab === "invoices" && (
        <Card>
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Due</th>
                <th>Status</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.no}>
                  <td className="mono">{i.no}</td>
                  <td>{i.client}</td>
                  <td>{i.due}</td>
                  <td>
                    <span className="fxw-pill" data-s={i.status}>
                      {i.status}
                    </span>
                  </td>
                  <td className="num">€{i.amount.toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {tab === "assets" && (
        <Card>
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Site</th>
                <th>Signal</th>
                <th>Health</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id}>
                  <td>
                    <span className="mono">{a.id}</span> {a.name}
                  </td>
                  <td>{a.site}</td>
                  <td>{a.signal}</td>
                  <td>
                    <span className="fxw-health">
                      <i style={{ width: `${a.health}%` }} data-low={a.health < 70} />
                    </span>
                    {a.health}
                  </td>
                  <td>
                    <span className="fxw-pill" data-s={a.trend}>
                      {a.trend}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

/* ---------- team ---------- */
function Team() {
  const label = { available: "Available", meeting: "In a Teams meeting", away: "Away", focus: "Focusing" };
  return (
    <div className="fxw-cards3">
      {people.map((p) => (
        <Card key={p.id} className="fxw-person">
          <div className="fxw-person__top">
            <img src={p.img} alt={p.name} />
            <div>
              <b>{p.name}</b>
              <span>{p.role}</span>
              <em data-s={p.status}>
                <i /> {label[p.status]}
              </em>
            </div>
          </div>
          <div className="fxw-row">
            <span>Workload this week</span>
            <span>{p.load}%</span>
          </div>
          <div className="fxw-progress">
            <div style={{ width: `${p.load}%` }} data-high={p.load > 85} />
          </div>
          <div className="fxw-person__actions">
            <button type="button" className="fxw-btn">
              <AppBadge app="teams" size={16} /> Chat
            </button>
            <button type="button" className="fxw-btn">
              <AppBadge app="outlook" size={16} /> Email
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ---------- inbox (Outlook) ---------- */
function Inbox() {
  const [sel, setSel] = useState(mails[0].id);
  const [read, setRead] = useState<string[]>([]);
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState<Record<string, string[]>>({});
  const m = mails.find((x) => x.id === sel) ?? mails[0];
  return (
    <div className="fxw-split">
      <div className="fxw-split__list">
        {mails.map((x) => (
          <button
            key={x.id}
            type="button"
            className="fxw-mail"
            data-active={x.id === sel}
            data-unread={x.unread && !read.includes(x.id)}
            onClick={() => {
              setSel(x.id);
              setRead((r) => [...r, x.id]);
            }}
          >
            <div className="fxw-mail__top">
              <b>{x.from}</b>
              <time>{x.time}</time>
            </div>
            <span className="fxw-mail__subj">{x.subject}</span>
            <span className="fxw-mail__prev">{x.preview}</span>
            {x.deal && <span className="fxw-tag">{x.deal}</span>}
          </button>
        ))}
      </div>
      <article className="fxw-split__pane">
        <header className="fxw-read__head">
          <h2>{m.subject}</h2>
          <div className="fxw-read__from">
            <span className="fxw-initial">{m.from[0]}</span>
            <div>
              <b>{m.from}</b>
              <span>{m.email}</span>
            </div>
            <time>{m.time}</time>
          </div>
          {m.deal && (
            <div className="fxw-linked">
              <Label>Linked deal</Label> {m.deal}
            </div>
          )}
        </header>
        <div className="fxw-read__body">{m.body}</div>
        {(sent[m.id] ?? []).map((t, i) => (
          <div key={i} className="fxw-sentbox">
            <Label>You replied</Label>
            <p>{t}</p>
          </div>
        ))}
        <form
          className="fxw-compose"
          onSubmit={(e) => {
            e.preventDefault();
            if (!reply.trim()) return;
            setSent((s) => ({ ...s, [m.id]: [...(s[m.id] ?? []), reply.trim()] }));
            setReply("");
          }}
        >
          <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Reply to ${m.from}…`} />
          <div>
            <span>Sends from Outlook · logged to {m.deal ?? "contact"}</span>
            <button type="submit" className="fx-btn fx-btn--cream fx-btn--small">
              Send
            </button>
          </div>
        </form>
      </article>
    </div>
  );
}

/* ---------- calendar ---------- */
function Calendar() {
  const days = ["Mon 21", "Tue 22", "Wed 23", "Thu 24", "Fri 25"];
  const hours = Array.from({ length: 10 }, (_, i) => 8 + i);
  const [sel, setSel] = useState<string | null>("e7");
  const ev = events.find((e) => e.id === sel);
  return (
    <div className="fxw-cal-wrap">
      <Card className="fxw-cal-card">
        <div className="fxw-cal">
          <div className="fxw-cal__hours">
            <span />
            {hours.map((h) => (
              <span key={h}>{fmtH(h)}</span>
            ))}
          </div>
          {days.map((d, di) => (
            <div key={d} className="fxw-cal__day" data-today={di === 3}>
              <header>{d}</header>
              <div className="fxw-cal__slots">
                {hours.map((h) => (
                  <i key={h} />
                ))}
                {events
                  .filter((e) => e.day === di)
                  .map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      className="fxw-ev"
                      data-kind={e.kind}
                      data-active={sel === e.id}
                      style={{ top: `${(e.start - 8) * 10}%`, height: `${(e.end - e.start) * 10}%` }}
                      onClick={() => setSel(e.id)}
                    >
                      <b>{e.title}</b>
                      <span>
                        {fmtH(e.start)}–{fmtH(e.end)}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Event">
        {ev ? (
          <div className="fxw-evd">
            <h3 className="fxw-h3">{ev.title}</h3>
            <p>
              {days[ev.day]} · {fmtH(ev.start)}–{fmtH(ev.end)}
            </p>
            <p>{ev.who}</p>
            {ev.teams && (
              <button type="button" className="fx-btn fx-btn--cream fx-btn--small">
                <Ico name="video" size={14} /> Join Teams meeting
              </button>
            )}
            <div className="fxw-legend">
              <span data-kind="client">Client</span>
              <span data-kind="internal">Internal</span>
              <span data-kind="focus">Focus</span>
            </div>
          </div>
        ) : (
          <p className="fxw-empty">Select an event</p>
        )}
      </Card>
    </div>
  );
}

/* ---------- files (OneDrive) ---------- */
function FileIcon({ t }: { t: FileItem["type"] }) {
  const c: Record<FileItem["type"], string> = { folder: "#c8a45a", xlsx: "#1f7a4d", docx: "#2b5fb8", pptx: "#c4532c", pdf: "#b23b3b", csv: "#4e7a6a" };
  return (
    <span className="fxw-ficon" style={{ background: c[t] }}>
      {t === "folder" ? "" : t.toUpperCase()}
    </span>
  );
}
function Files() {
  const [q, setQ] = useState("");
  const list = useMemo(() => files.filter((f) => f.name.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="fxw-stack">
      <div className="fxw-crumbs">
        <AppBadge app="onedrive" size={20} /> OneDrive <span>›</span> Afterwave <span>›</span> <b>Shared</b>
        <label className="fxw-search fxw-search--sm">
          <Ico name="search" size={14} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter files" aria-label="Filter files" />
        </label>
      </div>
      <div className="fxw-folders">
        {folders.map((f) => (
          <button key={f.name} type="button" className="fxw-folder">
            <FileIcon t="folder" />
            <b>{f.name}</b>
            <span>{f.size}</span>
          </button>
        ))}
      </div>
      <Card title="Recent">
        <table className="fxw-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Modified</th>
              <th>By</th>
              <th>Shared</th>
              <th className="num">Size</th>
            </tr>
          </thead>
          <tbody>
            {list.map((f) => (
              <tr key={f.name}>
                <td>
                  <span className="fxw-fname">
                    <FileIcon t={f.type} /> {f.name}
                  </span>
                </td>
                <td>{f.modified}</td>
                <td>
                  <span className="fxw-owner">
                    <Avatar id={f.by} size={20} /> {byId(f.by).name.split(" ")[0]}
                  </span>
                </td>
                <td>{f.shared ? `${f.shared} people` : "Only you"}</td>
                <td className="num">{f.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/* ---------- chat (Teams) ---------- */
type Chan = (typeof initialChannels)[number];
function Chat({ chans, setChans }: { chans: Chan[]; setChans: (c: Chan[]) => void }) {
  const [cur, setCur] = useState("nordwerk");
  const [text, setText] = useState("");
  const c = chans.find((x) => x.id === cur) ?? chans[0];
  const open = (id: string) => {
    setCur(id);
    setChans(chans.map((x) => (x.id === id ? { ...x, unread: 0 } : x)));
  };
  const send = () => {
    if (!text.trim()) return;
    const msg: Msg = { who: "ahmed", text: text.trim(), time: "Now" };
    setChans(chans.map((x) => (x.id === cur ? { ...x, msgs: [...x.msgs, msg] } : x)));
    setText("");
  };
  return (
    <div className="fxw-split fxw-split--chat">
      <div className="fxw-split__list">
        <Label>Afterwave team</Label>
        {chans.map((x) => (
          <button key={x.id} type="button" className="fxw-chan" data-active={x.id === cur} onClick={() => open(x.id)}>
            <span># {x.name}</span>
            {x.unread > 0 && <b className="fxw-count">{x.unread}</b>}
          </button>
        ))}
        <Label>Direct</Label>
        {people.slice(1, 5).map((p) => (
          <div key={p.id} className="fxw-chan fxw-chan--dm">
            <Avatar id={p.id} size={22} />
            <span>{p.name}</span>
          </div>
        ))}
      </div>
      <section className="fxw-split__pane fxw-thread">
        <header className="fxw-thread__head">
          <h2># {c.name}</h2>
          <button type="button" className="fxw-btn">
            <Ico name="video" size={14} /> Meet now
          </button>
        </header>
        <div className="fxw-thread__msgs">
          {c.msgs.map((m, i) => (
            <div key={i} className="fxw-msg" data-me={m.who === "ahmed"}>
              <Avatar id={m.who} size={32} />
              <div>
                <b>
                  {byId(m.who).name} <time>{m.time}</time>
                </b>
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </div>
        <form
          className="fxw-chatbox"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message # ${c.name}`} aria-label="Message" />
          <button type="submit" aria-label="Send">
            <Ico name="send" />
          </button>
        </form>
      </section>
    </div>
  );
}

/* ---------- integrations ---------- */
function Integrations() {
  const [on, setOn] = useState<Record<string, boolean>>({ outlook: true, calendar: true, onedrive: true, teams: true });
  return (
    <div className="fxw-stack">
      <Card>
        <div className="fxw-tenant">
          <div>
            <Label>Microsoft 365 tenant</Label>
            <h3 className="fxw-h3">afterwave.onmicrosoft.com</h3>
            <p>Single sign-on with Entra ID. Data stays in your tenant; the workspace reads and writes through Microsoft Graph.</p>
          </div>
          <span className="fxw-sync">
            <i /> Healthy
          </span>
        </div>
      </Card>
      <div className="fxw-cards2">
        {integrations.map((x) => (
          <Card key={x.id}>
            <div className="fxw-integ">
              <AppBadge app={x.id} size={36} />
              <div>
                <b>{x.name}</b>
                <p>{x.desc}</p>
                <span className="mono">{x.scope}</span>
              </div>
              <button
                type="button"
                className="fxw-toggle"
                role="switch"
                aria-checked={on[x.id]}
                aria-label={`${x.name} connection`}
                onClick={() => setOn((o) => ({ ...o, [x.id]: !o[x.id] }))}
              >
                <i />
              </button>
            </div>
            <div className="fxw-row fxw-row--foot">
              <span>{on[x.id] ? `Connected · synced ${x.synced}` : "Disconnected"}</span>
              <span className="fxw-pill" data-s={on[x.id] ? "Paid" : "Draft"}>
                {on[x.id] ? "Active" : "Off"}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
