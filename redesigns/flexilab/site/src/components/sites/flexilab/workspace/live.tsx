"use client";

// Live Microsoft 365 modules. Data comes from /api/m365/*, which calls Microsoft Graph
// on the server with the signed-in user's delegated token. Nothing here is sample data.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppBadge, Avatar, Card, Empty, FileIcon, fmtH, Ico, Label, Pill } from "./ui";

/* ---------- fetch helpers ---------- */
type ApiError = { error?: { code: string; message: string } };
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const body = (await res.json().catch(() => ({}))) as T & ApiError;
  if (res.status === 401) {
    window.location.href = `/signin?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
    throw new Error("Signed out");
  }
  if (!res.ok) throw new Error(body.error?.message ?? `Request failed (${res.status})`);
  return body;
}
const post = <T,>(path: string, body: unknown, method = "POST") => api<T>(path, { method, body: JSON.stringify(body) });

/* ---------- Graph shapes (only the fields we select) ---------- */
type GAddr = { emailAddress?: { name?: string; address?: string } };
type GMail = { id: string; subject: string | null; bodyPreview: string; body?: { content: string }; from?: GAddr; receivedDateTime: string; isRead: boolean; inferenceClassification?: "focused" | "other"; flag?: { flagStatus: string }; webLink?: string };
type GEvent = {
  id: string;
  subject: string | null;
  start: { dateTime: string };
  end: { dateTime: string };
  isAllDay: boolean;
  isCancelled?: boolean;
  isOnlineMeeting: boolean;
  onlineMeeting?: { joinUrl?: string } | null;
  organizer?: GAddr;
  attendees?: (GAddr & { type?: string; status?: { response?: string } })[];
  location?: { displayName?: string };
  bodyPreview?: string;
  webLink?: string;
};
type GMsg = { id: string; messageType: string; createdDateTime: string; from?: { user?: { displayName?: string; id?: string } } | null; body: { contentType: string; content: string }; deletedDateTime?: string | null };
type GDrive = { id: string; name: string; size?: number; webUrl: string; lastModifiedDateTime: string; lastModifiedBy?: { user?: { displayName?: string } }; file?: { mimeType?: string }; folder?: { childCount: number }; remoteItem?: GDrive };

/* ---------- formatting ---------- */
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const hm = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
const shortDate = (d: Date) => d.toLocaleDateString([], { month: "short", day: "numeric" });
function when(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  if (sameDay(d, now)) return hm(d);
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return "Yesterday";
  return shortDate(d);
}
const utc = (s: string) => new Date(/Z$|[+-]\d\d:\d\d$/.test(s) ? s : `${s}Z`);
const htmlText = (html: string) => {
  if (typeof window === "undefined") return html;
  const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n"), "text/html");
  return (doc.body.textContent ?? "").trim();
};
const fileType = (name: string, folder: boolean) => (folder ? "folder" : (name.split(".").pop() ?? "").toLowerCase().slice(0, 4));
const bytes = (n?: number) => (n == null ? "" : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : n > 1e3 ? `${Math.round(n / 1e3)} KB` : `${n} B`);
const domainOf = (a?: string) => a?.split("@")[1]?.toLowerCase() ?? "";

/* ---------- workspace-wide live state: who is signed in, mail and this week's calendar ---------- */
export type LiveUser = { name: string; email: string };
export type LMail = { id: string; from: string; email: string; subject: string; preview: string; body: string; time: string; unread: boolean; focused: boolean; webLink?: string; flagged: boolean; received: string };
type Kind = "client" | "internal" | "focus";
export type LEv = { id: string; day: number; start: number; end: number; title: string; who: string; teams: boolean; kind: Kind; past: boolean; startAt: Date; endAt: Date; allDay: boolean; joinUrl?: string; webLink?: string; location?: string; preview?: string; attendees: { name: string; email: string; response?: string }[] };

type Live = {
  user: LiveUser;
  mails: LMail[];
  mailErr: string | null;
  reloadMail: (q?: string) => Promise<void>;
  setMails: (f: (m: LMail[]) => LMail[]) => void;
  events: LEv[];
  calErr: string | null;
  week: Date;
  setWeek: (d: Date) => void;
  weekDays: string[];
  todayIdx: number;
  reloadCal: () => Promise<void>;
};
const LiveCtx = createContext<Live | null>(null);
export const useLive = () => useContext(LiveCtx);

const monday = (d: Date) => {
  const m = new Date(d);
  m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
};

function toMail(m: GMail): LMail {
  return {
    id: m.id,
    from: m.from?.emailAddress?.name ?? m.from?.emailAddress?.address ?? "Unknown sender",
    email: m.from?.emailAddress?.address ?? "",
    subject: m.subject || "(no subject)",
    preview: m.bodyPreview,
    body: m.body?.content?.trim() ?? m.bodyPreview,
    time: when(m.receivedDateTime),
    received: m.receivedDateTime,
    unread: !m.isRead,
    focused: m.inferenceClassification !== "other",
    flagged: m.flag?.flagStatus === "flagged",
    webLink: m.webLink,
  };
}

function toEvent(e: GEvent, week: Date, myDomain: string): LEv | null {
  const s = utc(e.start.dateTime);
  const en = utc(e.end.dateTime);
  const day = Math.floor((new Date(s).setHours(0, 0, 0, 0) - week.getTime()) / 864e5);
  if (day < 0 || day > 4 || e.isCancelled) return null;
  const att = (e.attendees ?? []).map((a) => ({ name: a.emailAddress?.name ?? a.emailAddress?.address ?? "", email: a.emailAddress?.address ?? "", response: a.status?.response }));
  const external = att.some((a) => a.email && domainOf(a.email) !== myDomain);
  const kind: Kind = att.length === 0 ? "focus" : external ? "client" : "internal";
  const org = e.organizer?.emailAddress?.name ?? "";
  return {
    id: e.id,
    day,
    start: e.isAllDay ? 8 : s.getHours() + s.getMinutes() / 60,
    end: e.isAllDay ? 8.5 : sameDay(s, en) ? en.getHours() + en.getMinutes() / 60 : 18,
    title: e.subject || "(no title)",
    who: att.length ? att.slice(0, 3).map((a) => a.name.split(" ")[0]).join(", ") + (att.length > 3 ? ` +${att.length - 3}` : "") : org || "Just you",
    teams: e.isOnlineMeeting,
    kind,
    past: en.getTime() < Date.now(),
    startAt: s,
    endAt: en,
    allDay: e.isAllDay,
    joinUrl: e.onlineMeeting?.joinUrl,
    webLink: e.webLink,
    location: e.location?.displayName || undefined,
    preview: e.bodyPreview?.trim() || undefined,
    attendees: att,
  };
}

export function LiveProvider({ user, children }: { user: LiveUser; children: ReactNode }) {
  const [mails, setMailsS] = useState<LMail[]>([]);
  const [mailErr, setMailErr] = useState<string | null>(null);
  const [week, setWeek] = useState(() => monday(new Date()));
  const [events, setEvents] = useState<LEv[]>([]);
  const [calErr, setCalErr] = useState<string | null>(null);
  const myDomain = domainOf(user.email);

  const reloadMail = useCallback(async (q?: string) => {
    try {
      const r = await api<{ value: GMail[] }>(`/api/m365/mail${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      setMailsS(r.value.map(toMail));
      setMailErr(null);
    } catch (e) {
      setMailErr((e as Error).message);
    }
  }, []);
  const reloadCal = useCallback(async () => {
    const end = new Date(week);
    end.setDate(end.getDate() + 5);
    try {
      const r = await api<{ value: GEvent[] }>(`/api/m365/calendar?start=${week.toISOString()}&end=${end.toISOString()}`);
      setEvents(r.value.map((e) => toEvent(e, week, myDomain)).filter((e): e is LEv => e !== null));
      setCalErr(null);
    } catch (e) {
      setCalErr((e as Error).message);
    }
  }, [week, myDomain]);

  useEffect(() => {
    // Load once on mount, then poll; setState happens after the awaited fetch, not synchronously.
    const first = window.setTimeout(() => void reloadMail(), 0);
    const t = window.setInterval(() => void reloadMail(), 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [reloadMail]);
  useEffect(() => {
    const first = window.setTimeout(() => void reloadCal(), 0);
    return () => window.clearTimeout(first);
  }, [reloadCal]);

  const value = useMemo<Live>(() => {
    const days = Array.from({ length: 5 }, (_, i) => {
      const d = new Date(week);
      d.setDate(d.getDate() + i);
      return d;
    });
    return {
      user,
      mails,
      mailErr,
      reloadMail,
      setMails: (f) => setMailsS(f),
      events,
      calErr,
      week,
      setWeek,
      weekDays: days.map((d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })),
      todayIdx: days.findIndex((d) => sameDay(d, new Date())),
      reloadCal,
    };
  }, [user, mails, mailErr, reloadMail, events, calErr, week, reloadCal]);
  return <LiveCtx.Provider value={value}>{children}</LiveCtx.Provider>;
}
const useL = () => {
  const l = useContext(LiveCtx);
  if (!l) throw new Error("Live module outside LiveProvider");
  return l;
};

function ErrorLine({ msg, retry }: { msg: string; retry?: () => void }) {
  return (
    <div className="fxw-live-err" role="alert">
      <b>Microsoft 365 didn&apos;t answer.</b> <span>{msg}</span>
      {retry && (
        <button type="button" className="fxw-link" onClick={retry}>
          Retry
        </button>
      )}
    </div>
  );
}
function Loading({ what }: { what: string }) {
  return <p className="fxw-empty">Loading {what} from Microsoft 365…</p>;
}

/* ================= Home ================= */
export function LiveHome({ open }: { open: (view: "inbox" | "calendar", focus?: string) => void }) {
  const { user, mails, events, todayIdx, mailErr, calErr } = useL();
  const today = events.filter((e) => e.day === todayIdx).sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  const left = today.filter((e) => !e.past);
  const unread = mails.filter((m) => m.unread && m.focused);
  const upcoming = events.filter((e) => e.day > todayIdx).sort((a, b) => a.startAt.getTime() - b.startAt.getTime()).slice(0, 5);
  const hour = new Date().getHours();
  return (
    <div className="fxw-home">
      <section className="fxw-hero">
        <div>
          <Label>{new Date().toLocaleDateString("en-GB", { weekday: "long", month: "long", day: "numeric" })}</Label>
          <h2>{`Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, ${user.name.split(" ")[0]}.`}</h2>
          <p>
            {unread.length} unread in Focused · {left.length} {left.length === 1 ? "meeting" : "meetings"} left today
          </p>
        </div>
      </section>
      {(mailErr || calErr) && <ErrorLine msg={[mailErr, calErr].filter(Boolean).join(" · ")} />}
      <div className="fxw-grid">
        <Card title="My day" action={<AppBadge app="calendar" size={20} />}>
          <ul className="fxw-list">
            {today.map((e) => (
              <li key={e.id} className="fxw-agenda" data-past={e.past}>
                <time>{e.allDay ? "All day" : hm(e.startAt)}</time>
                <div>
                  <button type="button" className="fxw-textbtn" onClick={() => open("calendar", e.id)}>
                    <b>{e.title}</b>
                  </button>
                  <span>{e.past ? "Done" : e.who}</span>
                </div>
                {!e.past && e.joinUrl && (
                  <a className="fxw-join" href={e.joinUrl} target="_blank" rel="noreferrer">
                    <Ico name="video" size={14} /> Join
                  </a>
                )}
              </li>
            ))}
            {today.length === 0 && <Empty>Nothing on your calendar today.</Empty>}
          </ul>
        </Card>
        <Card title={`Unread · ${unread.length}`} className="fxw-span2" action={<button type="button" className="fxw-link" onClick={() => open("inbox")}><AppBadge app="outlook" size={20} /> Open Outlook</button>}>
          <ul className="fxw-list">
            {unread.slice(0, 8).map((m) => (
              <li key={m.id} className="fxw-intel">
                <Pill s="Sent">Unread</Pill>
                <button type="button" className="fxw-textbtn" onClick={() => open("inbox", m.id)}>
                  <b>{m.from}</b> <span>{m.subject}</span>
                </button>
                <span className="fxw-sub">{m.time}</span>
              </li>
            ))}
            {unread.length === 0 && <Empty>Inbox zero in Focused.</Empty>}
          </ul>
        </Card>
        <Card title="Later this week" className="fxw-span2" action={<AppBadge app="calendar" size={20} />}>
          <ul className="fxw-list">
            {upcoming.map((e) => (
              <li key={e.id} className="fxw-agenda">
                <time>{e.startAt.toLocaleDateString("en-GB", { weekday: "short" })}</time>
                <div>
                  <button type="button" className="fxw-textbtn" onClick={() => open("calendar", e.id)}>
                    <b>{e.title}</b>
                  </button>
                  <span>
                    {e.allDay ? "All day" : `${hm(e.startAt)}–${hm(e.endAt)}`} · {e.who}
                  </span>
                </div>
              </li>
            ))}
            {upcoming.length === 0 && <Empty>Nothing else scheduled this week.</Empty>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ================= Outlook ================= */
export function LiveInbox({ initial }: { initial?: string | null }) {
  const { mails, mailErr, reloadMail, setMails } = useL();
  const [filter, setFilter] = useState<"All" | "Unread" | "Focused" | "Other" | "Flagged">("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(initial ?? null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [compose, setCompose] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (mails.length || mailErr) {
      const t = window.setTimeout(() => setLoaded(true), 0);
      return () => window.clearTimeout(t);
    }
  }, [mails.length, mailErr]);

  const list = mails.filter((m) => filter === "All" || (filter === "Unread" ? m.unread : filter === "Flagged" ? m.flagged : filter === "Focused" ? m.focused : !m.focused));
  const m = mails.find((x) => x.id === sel) ?? list[0];

  const open = (x: LMail) => {
    setSel(x.id);
    setReply("");
    setNote(null);
    setCompose(false);
    if (x.unread) {
      setMails((l) => l.map((y) => (y.id === x.id ? { ...y, unread: false } : y)));
      void post("/api/m365/mail", { id: x.id, isRead: true }, "PATCH").catch(() => undefined);
    }
  };
  const flag = (x: LMail) => {
    setMails((l) => l.map((y) => (y.id === x.id ? { ...y, flagged: !x.flagged } : y)));
    void post("/api/m365/mail", { id: x.id, flagged: !x.flagged }, "PATCH").catch(() => undefined);
  };

  return (
    <div className="fxw-stack">
      <div className="fxw-chips">
        {(["All", "Unread", "Focused", "Other", "Flagged"] as const).map((f) => (
          <button key={f} type="button" className="fxw-chip" data-active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
        <form
          className="fxw-search fxw-search--sm"
          onSubmit={(e) => {
            e.preventDefault();
            void reloadMail(q.trim() || undefined);
          }}
        >
          <Ico name="search" size={14} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search mailbox" aria-label="Search mailbox" />
        </form>
        <button type="button" className="fx-btn fx-btn--cream fx-btn--small fxw-ml" onClick={() => setCompose(true)}>
          <Ico name="plus" size={14} /> New email
        </button>
      </div>
      {mailErr && <ErrorLine msg={mailErr} retry={() => void reloadMail()} />}
      <div className="fxw-split fxw-split--2">
        <div className="fxw-split__list">
          {list.map((x) => (
            <button key={x.id} type="button" className="fxw-mail" data-active={x.id === m?.id && !compose} data-unread={x.unread} onClick={() => open(x)}>
              <div className="fxw-mail__top">
                <b>{x.from}</b>
                <time>{x.time}</time>
              </div>
              <span className="fxw-mail__subj">{x.subject}</span>
              <span className="fxw-mail__prev">{x.preview}</span>
              {(x.flagged || !x.focused) && (
                <span className="fxw-mail__tags">
                  {x.flagged && <Pill s="Needs reply">Flagged</Pill>}
                  {!x.focused && <Pill s="FYI">Other</Pill>}
                </span>
              )}
            </button>
          ))}
          {!loaded && !mailErr && <Loading what="your inbox" />}
          {loaded && list.length === 0 && <Empty>No emails.</Empty>}
        </div>

        {compose ? (
          <NewMail onDone={() => setCompose(false)} />
        ) : m ? (
          <article className="fxw-split__pane">
            <header className="fxw-read__head">
              <h2>{m.subject}</h2>
              <div className="fxw-read__from">
                <span className="fxw-initial">{m.from[0]?.toUpperCase()}</span>
                <div>
                  <b>{m.from}</b>
                  <span>{m.email}</span>
                </div>
                <time>{new Date(m.received).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</time>
              </div>
              <div className="fxw-linked">
                <button type="button" className="fxw-link" onClick={() => flag(m)}>
                  {m.flagged ? "Clear flag" : "Flag"}
                </button>
                {m.webLink && (
                  <a className="fxw-link" href={m.webLink} target="_blank" rel="noreferrer">
                    Open in Outlook <Ico name="arrow" size={12} />
                  </a>
                )}
              </div>
            </header>
            <div className="fxw-read__body">{m.body}</div>
            {note && <p className="fxw-okline">{note}</p>}
            <form
              className="fxw-compose"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!reply.trim()) return;
                setBusy(true);
                try {
                  await post("/api/m365/mail", { replyTo: m.id, text: reply.trim() });
                  setReply("");
                  setNote(`Reply sent to ${m.from} from your Outlook.`);
                } catch (err) {
                  setNote(`Not sent: ${(err as Error).message}`);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Reply to ${m.from}…`} aria-label="Reply" />
              <div>
                <span className="fxw-sub">Sends from your mailbox</span>
                <button type="submit" className="fx-btn fx-btn--cream fx-btn--small" disabled={busy || !reply.trim()}>
                  {busy ? "Sending…" : "Send"}
                </button>
              </div>
            </form>
          </article>
        ) : (
          <article className="fxw-split__pane">{loaded && <Empty>Select an email.</Empty>}</article>
        )}
      </div>
    </div>
  );
}

function NewMail({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ to: "", subject: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <article className="fxw-split__pane">
      <header className="fxw-read__head">
        <h2>New email</h2>
      </header>
      <form
        className="fxw-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const to = f.to.split(/[,;\s]+/).filter(Boolean);
          if (!to.length || !f.subject.trim() || !f.text.trim()) return setErr("Add a recipient, a subject and a message.");
          setBusy(true);
          try {
            await post("/api/m365/mail", { to, subject: f.subject.trim(), text: f.text });
            onDone();
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <input className="fxw-input" placeholder="To (comma-separated)" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} aria-label="To" />
        <input className="fxw-input" placeholder="Subject" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} aria-label="Subject" />
        <textarea className="fxw-input fxw-textarea" placeholder="Message" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} aria-label="Message" />
        {err && <p className="fxw-sub">{err}</p>}
        <div className="fxw-form__row">
          <button type="button" className="fxw-btn" onClick={onDone}>
            Cancel
          </button>
          <button type="submit" className="fx-btn fx-btn--cream fx-btn--small" disabled={busy}>
            {busy ? "Sending…" : "Send"}
          </button>
        </div>
      </form>
    </article>
  );
}

/* ================= Calendar ================= */
export function LiveCalendar({ initial }: { initial?: string | null }) {
  const { events, calErr, reloadCal, week, setWeek, weekDays, todayIdx } = useL();
  const [sel, setSel] = useState<string | null>(initial ?? null);
  const hours = Array.from({ length: 10 }, (_, i) => 8 + i);
  const ev = events.find((e) => e.id === sel) ?? events.find((e) => !e.past) ?? events[0];
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;
  const shift = (n: number) => {
    const d = new Date(week);
    d.setDate(d.getDate() + 7 * n);
    setWeek(d);
    setSel(null);
  };
  const clamp = (h: number) => Math.min(18, Math.max(8, h));

  return (
    <div className="fxw-cal-wrap">
      <Card
        className="fxw-cal-card"
        title={`Week of ${week.toLocaleDateString([], { month: "long", day: "numeric" })}`}
        action={
          <div className="fxw-form__row">
            <button type="button" className="fxw-btn" onClick={() => shift(-1)} aria-label="Previous week">
              ‹
            </button>
            <button type="button" className="fxw-btn" onClick={() => setWeek(monday(new Date()))}>
              This week
            </button>
            <button type="button" className="fxw-btn" onClick={() => shift(1)} aria-label="Next week">
              ›
            </button>
          </div>
        }
      >
        {calErr && <ErrorLine msg={calErr} retry={() => void reloadCal()} />}
        <div className="fxw-cal">
          <div className="fxw-cal__hours">
            <span />
            {hours.map((h) => (
              <span key={h}>{fmtH(h)}</span>
            ))}
          </div>
          {weekDays.map((d, di) => (
            <div key={d} className="fxw-cal__day" data-today={di === todayIdx}>
              <header>{d}</header>
              <div className="fxw-cal__slots">
                {hours.map((h) => (
                  <i key={h} />
                ))}
                {di === todayIdx && nowH >= 8 && nowH <= 18 && <span className="fxw-now" style={{ top: `${(nowH - 8) * 10}%` }} />}
                {events
                  .filter((e) => e.day === di)
                  .map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      className="fxw-ev"
                      data-kind={e.kind}
                      data-active={ev?.id === e.id}
                      data-dim={e.past}
                      style={{ top: `${(clamp(e.start) - 8) * 10}%`, height: `${Math.max(0.5, clamp(e.end) - clamp(e.start)) * 10}%` }}
                      onClick={() => setSel(e.id)}
                    >
                      <b>{e.title}</b>
                      <span>{e.allDay ? "All day" : `${hm(e.startAt)}–${hm(e.endAt)}`}</span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
        <div className="fxw-legend">
          <span data-kind="client">External guests</span>
          <span data-kind="internal">Internal</span>
          <span data-kind="focus">Just you</span>
        </div>
      </Card>

      <div className="fxw-stack">
        <Card title={ev ? (ev.past ? "Past meeting" : "Meeting") : "Meeting"}>
          {ev ? (
            <div className="fxw-evd">
              <h3 className="fxw-h3">{ev.title}</h3>
              <p>
                {ev.startAt.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })} · {ev.allDay ? "All day" : `${hm(ev.startAt)}–${hm(ev.endAt)}`}
                {ev.location ? ` · ${ev.location}` : ""}
              </p>
              <div className="fxw-form__row">
                {ev.joinUrl && !ev.past && (
                  <a className="fx-btn fx-btn--cream fx-btn--small" href={ev.joinUrl} target="_blank" rel="noreferrer">
                    <Ico name="video" size={14} /> Join Teams meeting
                  </a>
                )}
                {ev.webLink && (
                  <a className="fxw-btn" href={ev.webLink} target="_blank" rel="noreferrer">
                    Open in Outlook
                  </a>
                )}
              </div>
              {ev.attendees.length > 0 && (
                <>
                  <Label>Attendees · {ev.attendees.length}</Label>
                  <ul className="fxw-list fxw-list--tight">
                    {ev.attendees.map((a) => (
                      <li key={a.email || a.name} className="fxw-rowline">
                        <span>{a.name}</span>
                        <span className="fxw-sub">{a.response && a.response !== "none" ? a.response : ""}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {ev.preview && (
                <>
                  <Label>Details</Label>
                  <p className="fxw-muted">{ev.preview}</p>
                </>
              )}
            </div>
          ) : (
            <Empty>{calErr ? "Calendar unavailable." : "No meetings this week."}</Empty>
          )}
        </Card>
        <NewMeeting weekDays={weekDays} week={week} onMade={(id) => void reloadCal().then(() => setSel(id))} />
      </div>
    </div>
  );
}

function NewMeeting({ weekDays, week, onMade }: { weekDays: string[]; week: Date; onMade: (id: string) => void }) {
  const [nf, setNf] = useState({ title: "", day: 0, start: 10, dur: 1, guests: "", online: true });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const slots = Array.from({ length: 20 }, (_, i) => 8 + i / 2);
  return (
    <Card title="New meeting">
      <form
        className="fxw-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!nf.title.trim()) return;
          const s = new Date(week);
          s.setDate(s.getDate() + nf.day);
          s.setHours(Math.floor(nf.start), (nf.start % 1) * 60, 0, 0);
          const en = new Date(s.getTime() + nf.dur * 36e5);
          setBusy(true);
          try {
            const r = await post<{ id: string }>("/api/m365/calendar", {
              subject: nf.title.trim(),
              start: s.toISOString().replace("Z", ""),
              end: en.toISOString().replace("Z", ""),
              attendees: nf.guests.split(/[,;\s]+/).filter(Boolean),
              online: nf.online,
            });
            setMsg(`Created${nf.online ? " with a Teams link" : ""}. Invites go out from your calendar.`);
            setNf({ ...nf, title: "", guests: "" });
            onMade(r.id);
          } catch (x) {
            setMsg(`Not created: ${(x as Error).message}`);
          } finally {
            setBusy(false);
          }
        }}
      >
        <input className="fxw-input" placeholder="Title" value={nf.title} onChange={(e) => setNf({ ...nf, title: e.target.value })} aria-label="Meeting title" />
        <div className="fxw-form__row">
          <select className="fxw-select" value={nf.day} onChange={(e) => setNf({ ...nf, day: Number(e.target.value) })} aria-label="Day">
            {weekDays.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
          <select className="fxw-select" value={nf.start} onChange={(e) => setNf({ ...nf, start: Number(e.target.value) })} aria-label="Start">
            {slots.map((h) => (
              <option key={h} value={h}>
                {fmtH(h)}
              </option>
            ))}
          </select>
          <select className="fxw-select" value={nf.dur} onChange={(e) => setNf({ ...nf, dur: Number(e.target.value) })} aria-label="Duration">
            {[0.5, 1, 1.5, 2].map((h) => (
              <option key={h} value={h}>
                {h * 60} min
              </option>
            ))}
          </select>
        </div>
        <input className="fxw-input" placeholder="Guests' emails (optional)" value={nf.guests} onChange={(e) => setNf({ ...nf, guests: e.target.value })} aria-label="Guests" />
        <label className="fxw-sub fxw-livecheck">
          <input type="checkbox" checked={nf.online} onChange={(e) => setNf({ ...nf, online: e.target.checked })} /> Add a Teams link
        </label>
        {msg && <span className="fxw-sub">{msg}</span>}
        <button type="submit" className="fxw-btn" disabled={busy}>
          <AppBadge app="calendar" size={16} /> {busy ? "Creating…" : "Create meeting"}
        </button>
      </form>
    </Card>
  );
}

/* ================= Teams ================= */
type Conv = { key: string; kind: "channel" | "chat"; name: string; group: string; team?: string; channel?: string; chat?: string; webUrl?: string };
type TMsg = { id: string; who: string; text: string; time: string; me: boolean };

export function LiveTeams() {
  const { user } = useL();
  const [convs, setConvs] = useState<Conv[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [cur, setCur] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<TMsg[] | null>(null);
  const [msgErr, setMsgErr] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    (async () => {
      const out: Conv[] = [];
      const errs: string[] = [];
      try {
        const r = await api<{ teams: { id: string; name: string; channels: { id: string; displayName: string; webUrl?: string }[] }[] }>("/api/m365/teams");
        r.teams.forEach((t) => t.channels.forEach((c) => out.push({ key: `c:${t.id}:${c.id}`, kind: "channel", name: c.displayName, group: t.name, team: t.id, channel: c.id, webUrl: c.webUrl })));
      } catch (e) {
        errs.push(`Teams: ${(e as Error).message}`);
      }
      try {
        type Chat = { id: string; topic: string | null; chatType: string; webUrl?: string; members?: { displayName?: string; email?: string }[] };
        const r = await api<{ value: Chat[] }>("/api/m365/chats");
        r.value.forEach((c) => {
          const others = (c.members ?? []).filter((m) => m.email?.toLowerCase() !== user.email.toLowerCase()).map((m) => m.displayName ?? "");
          out.push({ key: `h:${c.id}`, kind: "chat", name: c.topic || others.join(", ") || "Chat", group: "Chats", chat: c.id, webUrl: c.webUrl });
        });
      } catch (e) {
        errs.push(`Chats: ${(e as Error).message}`);
      }
      if (off) return;
      setConvs(out);
      setErr(errs.length ? errs.join(" · ") : null);
      setCur((c) => c ?? out[0]?.key ?? null);
    })();
    return () => {
      off = true;
    };
  }, [user.email]);

  const c = convs?.find((x) => x.key === cur);
  const load = useCallback(async (x: Conv) => {
    try {
      const url = x.kind === "channel" ? `/api/m365/teams?team=${encodeURIComponent(x.team ?? "")}&channel=${encodeURIComponent(x.channel ?? "")}` : `/api/m365/chats?id=${encodeURIComponent(x.chat ?? "")}`;
      const r = await api<{ value: GMsg[] }>(url);
      setMsgs(
        r.value
          .filter((m) => m.messageType === "message" && !m.deletedDateTime)
          .reverse()
          .map((m) => {
            const who = m.from?.user?.displayName ?? "Unknown";
            return { id: m.id, who, text: m.body.contentType === "html" ? htmlText(m.body.content) : m.body.content, time: when(m.createdDateTime), me: who === user.name };
          }),
      );
      setMsgErr(null);
    } catch (e) {
      setMsgErr((e as Error).message);
      setMsgs([]);
    }
  }, [user.name]);
  useEffect(() => {
    if (!c) return;
    const t = window.setTimeout(() => {
      setMsgs(null);
      void load(c);
    }, 0);
    const poll = window.setInterval(() => void load(c), 20_000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(poll);
    };
  }, [c, load]);

  const groups = convs ? [...new Set(convs.map((x) => x.group))] : [];
  return (
    <div className="fxw-stack">
      {err && <ErrorLine msg={err} />}
      <div className="fxw-split fxw-split--chat">
        <div className="fxw-split__list">
          {!convs && <Loading what="Teams" />}
          {convs && convs.length === 0 && <Empty>No teams or chats yet.</Empty>}
          {groups.map((g) => (
            <div key={g}>
              <Label>{g}</Label>
              {convs
                ?.filter((x) => x.group === g)
                .map((x) => (
                  <button key={x.key} type="button" className="fxw-chan" data-active={x.key === cur} onClick={() => setCur(x.key)}>
                    <span>{x.kind === "channel" ? `# ${x.name}` : x.name}</span>
                  </button>
                ))}
            </div>
          ))}
        </div>
        <section className="fxw-split__pane fxw-thread">
          {c ? (
            <>
              <header className="fxw-thread__head">
                <h2>{c.kind === "channel" ? `# ${c.name}` : c.name}</h2>
                <div className="fxw-thread__tools">
                  {c.webUrl && (
                    <a className="fxw-btn" href={c.webUrl} target="_blank" rel="noreferrer">
                      <AppBadge app="teams" size={14} /> Open in Teams
                    </a>
                  )}
                </div>
              </header>
              <div className="fxw-thread__msgs">
                {msgErr && <ErrorLine msg={msgErr} retry={() => void load(c)} />}
                {!msgs && <Loading what="messages" />}
                {msgs?.length === 0 && !msgErr && <Empty>No messages yet.</Empty>}
                {msgs?.map((m) => (
                  <div key={m.id} className="fxw-msg" data-me={m.me}>
                    <Avatar id={m.who} size={32} />
                    <div>
                      <b>
                        {m.who} <time>{m.time}</time>
                      </b>
                      <p>{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form
                className="fxw-chatbox"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!text.trim() || busy) return;
                  setBusy(true);
                  try {
                    await post("/api/m365/" + (c.kind === "channel" ? "teams" : "chats"), c.kind === "channel" ? { team: c.team, channel: c.channel, text } : { id: c.chat, text });
                    setText("");
                    await load(c);
                  } catch (x) {
                    setMsgErr(`Not sent: ${(x as Error).message}`);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message ${c.kind === "channel" ? `# ${c.name}` : c.name}`} aria-label="Message" />
                <button type="submit" aria-label="Send" disabled={busy}>
                  <Ico name="send" />
                </button>
              </form>
            </>
          ) : (
            convs && <Empty>Pick a channel or chat.</Empty>
          )}
        </section>
      </div>
    </div>
  );
}

/* ================= OneDrive ================= */
export function LiveDrive() {
  const [path, setPath] = useState<{ id: string | null; name: string }[]>([{ id: null, name: "My files" }]);
  const [mode, setMode] = useState<"folder" | "recent" | "search">("folder");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<GDrive[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const here = path[path.length - 1];

  const load = useCallback(async () => {
    setItems(null);
    try {
      const url = mode === "search" ? `/api/m365/files?q=${encodeURIComponent(q)}` : mode === "recent" ? "/api/m365/files?recent=1" : `/api/m365/files${here.id ? `?folder=${encodeURIComponent(here.id)}` : ""}`;
      const r = await api<{ value: GDrive[] }>(url);
      setItems(r.value.map((x) => (x.remoteItem ? { ...x.remoteItem, ...x, size: x.size ?? x.remoteItem.size } : x)));
      setErr(null);
    } catch (e) {
      setErr((e as Error).message);
      setItems([]);
    }
  }, [mode, q, here.id]);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
    // q only applies when a search is submitted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, here.id]);

  const sorted = (items ?? []).slice().sort((a, b) => (a.folder ? 0 : 1) - (b.folder ? 0 : 1));
  const doc = sorted.find((f) => f.id === sel);

  return (
    <div className="fxw-docs">
      <Card className="fxw-tree" title="OneDrive" action={<AppBadge app="onedrive" size={20} />}>
        <button type="button" className="fxw-tree__item fxw-tree__co" data-active={mode === "folder" && path.length === 1} onClick={() => (setMode("folder"), setPath([{ id: null, name: "My files" }]))}>
          <FileIcon t="folder" /> My files
        </button>
        <button type="button" className="fxw-tree__item" data-active={mode === "recent"} onClick={() => setMode("recent")}>
          Recent
        </button>
        {mode === "folder" &&
          path.slice(1).map((p, i) => (
            <button key={p.id} type="button" className="fxw-tree__item fxw-tree__cat" data-active={i === path.length - 2} onClick={() => setPath(path.slice(0, i + 2))}>
              {p.name}
            </button>
          ))}
      </Card>

      <div className="fxw-stack">
        <div className="fxw-crumbs">
          <AppBadge app="onedrive" size={20} /> OneDrive
          {mode === "folder" &&
            path.map((p, i) => (
              <span key={p.id ?? "root"}>
                <span>›</span>{" "}
                <button type="button" className="fxw-link" onClick={() => setPath(path.slice(0, i + 1))}>
                  {i === path.length - 1 ? <b>{p.name}</b> : p.name}
                </button>
              </span>
            ))}
          {mode !== "folder" && (
            <>
              <span>›</span> <b>{mode === "recent" ? "Recent" : `Search “${q}”`}</b>
            </>
          )}
          <form
            className="fxw-search fxw-search--sm"
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              if (mode === "search") void load();
              else setMode("search");
            }}
          >
            <Ico name="search" size={14} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search names and contents" aria-label="Search documents" />
          </form>
        </div>
        {err && <ErrorLine msg={err} retry={() => void load()} />}
        <Card>
          <table className="fxw-table fxw-table--click">
            <thead>
              <tr>
                <th>Name</th>
                <th>Modified</th>
                <th>By</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((f) => (
                <tr
                  key={f.id}
                  data-active={sel === f.id}
                  onClick={() => {
                    if (f.folder && mode === "folder") {
                      setPath([...path, { id: f.id, name: f.name }]);
                      setSel(null);
                    } else setSel(f.id);
                  }}
                >
                  <td>
                    <span className="fxw-fname">
                      <FileIcon t={fileType(f.name, Boolean(f.folder))} /> {f.name}
                    </span>
                  </td>
                  <td>{when(f.lastModifiedDateTime)}</td>
                  <td className="fxw-sub">{f.lastModifiedBy?.user?.displayName ?? "—"}</td>
                  <td className="mono">{f.folder ? `${f.folder.childCount} items` : bytes(f.size)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!items && <Loading what="files" />}
          {items && sorted.length === 0 && !err && <Empty>Nothing here.</Empty>}
        </Card>
      </div>

      <Card className="fxw-docpane" title="Details">
        {doc ? (
          <div className="fxw-stack fxw-stack--sm">
            <div className="fxw-fname">
              <FileIcon t={fileType(doc.name, Boolean(doc.folder))} /> <b>{doc.name}</b>
            </div>
            <dl className="fxw-meta">
              <dt>Modified</dt>
              <dd>{new Date(doc.lastModifiedDateTime).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</dd>
              <dt>By</dt>
              <dd>{doc.lastModifiedBy?.user?.displayName ?? "—"}</dd>
              <dt>Size</dt>
              <dd>{doc.folder ? `${doc.folder.childCount} items` : bytes(doc.size)}</dd>
              <dt>Access</dt>
              <dd>
                <Ico name="lock" size={12} /> OneDrive permissions apply
              </dd>
            </dl>
            <a className="fx-btn fx-btn--cream fx-btn--small" href={doc.webUrl} target="_blank" rel="noreferrer">
              Open in OneDrive
            </a>
          </div>
        ) : (
          <Empty>Select a file.</Empty>
        )}
      </Card>
    </div>
  );
}

/* ================= Directory ================= */
const presence: Record<string, string> = { Available: "available", AvailableIdle: "available", Busy: "meeting", BusyIdle: "meeting", DoNotDisturb: "focus", BeRightBack: "away", Away: "away", Offline: "away" };
export function LiveDirectory() {
  const [users, setUsers] = useState<{ id: string; displayName: string; jobTitle: string | null; mail: string; availability: string | null }[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let off = false;
    api<{ users: NonNullable<typeof users> }>("/api/m365/people")
      .then((r) => !off && setUsers(r.users))
      .catch((e: Error) => !off && (setErr(e.message), setUsers([])));
    return () => {
      off = true;
    };
  }, []);
  return (
    <div className="fxw-stack">
      {err && <ErrorLine msg={err} />}
      <Card title={users ? `${users.length} people in your organisation` : "People"}>
        <table className="fxw-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Title</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id}>
                <td>
                  <span className="fxw-owner">
                    <Photo id={u.id} name={u.displayName} size={24} />
                    {u.displayName}
                  </span>
                </td>
                <td className="fxw-sub">{u.jobTitle ?? "—"}</td>
                <td className="mono">{u.mail}</td>
                <td>
                  {u.availability ? (
                    <span className="fxw-presence" data-s={presence[u.availability] ?? "away"}>
                      {u.availability.replace(/([a-z])([A-Z])/g, "$1 $2")}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users && <Loading what="the directory" />}
      </Card>
    </div>
  );
}

/** Microsoft 365 profile photo, showing the person's initial until (and unless) one loads. */
export function Photo({ id, name, size = 28 }: { id?: string; name: string; size?: number }) {
  const src = id ? `/api/m365/photo?id=${encodeURIComponent(id)}` : "/api/m365/photo";
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let off = false;
    const img = new Image();
    img.onload = () => !off && setOk(true);
    img.src = src;
    return () => {
      off = true;
    };
  }, [src]);
  if (!ok) return <Avatar id={name} size={size} />;
  // eslint-disable-next-line @next/next/no-img-element -- authenticated API image, not optimisable
  return <img className="fxw-av" src={src} alt="" width={size} height={size} style={{ width: size, height: size }} />;
}
