"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FORM_DEFAULTS, needsConsentCheck, SEGMENTS, toRow, type Channel, type DraftStatus, type FormSettings, type LeadDraft, type LeadDraftRow } from "@/lib/lead-types";
import * as D from "./data";
import { useLive } from "./live";
import { useOS } from "./store";
import { Card, Empty, firstName, Ico, Label, Pill } from "./ui";

type Key = { by: string; at: string } | null;
type Loaded = { drafts: LeadDraftRow[]; forms: FormSettings; key: Key };

const VIEWS: { id: string; label: string; has: DraftStatus[] }[] = [
  { id: "review", label: "To review", has: ["Draft"] },
  { id: "approved", label: "Approved", has: ["Approved", "Sending", "Could not send"] },
  { id: "sent", label: "Sent", has: ["Sent", "Replied"] },
  { id: "no", label: "Not a fit", has: ["Not a fit"] },
];
const ROUTE: Record<Channel, string> = { email: "Email", form: "Contact form", manual: "By hand" };
const PAGE = 25;
const SEND_MAX = 10;

async function api<T>(init?: unknown, query = ""): Promise<T> {
  const res = await fetch(`/api/leads${query}`, init ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(init) } : undefined);
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(body.error ?? "The database didn't answer. Try again.");
  return body;
}
const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function LeadDrafts() {
  const { me, setLeads, log, notify } = useOS();
  const live = useLive();
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [view, setView] = useState(VIEWS[0].id);
  const [seg, setSeg] = useState("");
  const [route, setRoute] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [settings, setSettings] = useState(false);
  const [busy, setBusy] = useState(false);
  const [armed, setArmed] = useState(false);

  const load = useCallback(
    () =>
      api<Loaded>().then(
        (d) => {
          setData(d);
          setFailed(null);
        },
        (e: Error) => setFailed(e.message),
      ),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const drafts = useMemo(() => data?.drafts ?? [], [data]);
  const current = VIEWS.find((v) => v.id === view) ?? VIEWS[0];
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return drafts
      .filter((d) => current.has.includes(d.status) && (!seg || d.segment === seg) && (!route || d.channel === route) && (!s || `${d.company} ${d.country} ${d.why} ${d.name}`.toLowerCase().includes(s)))
      .sort((a, b) => (view === "sent" ? (b.sentAt ?? "").localeCompare(a.sentAt ?? "") : b.score - a.score || b.added.localeCompare(a.added) || a.company.localeCompare(b.company)));
  }, [drafts, current, seg, route, q, view]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const at = Math.min(page, pages - 1);
  const rows = shown.slice(at * PAGE, (at + 1) * PAGE);
  const chosen = rows.filter((r) => picked.has(r.id));
  const ready = shown.filter((d) => d.status === "Approved" && d.channel === "email" && !needsConsentCheck(d.country)).slice(0, SEND_MAX);

  const reset = () => {
    setPage(0);
    setPicked(new Set());
    setArmed(false);
  };
  const put = (d: LeadDraftRow) => setData((x) => x && { ...x, drafts: x.drafts.map((y) => (y.id === d.id ? d : y)) });

  // An approved draft becomes a lead in the CRM. Taking the approval back removes it again.
  const mirror = (done: LeadDraftRow[], status: DraftStatus) => {
    const ids = new Set(done.map((d) => `draft-${d.id}`));
    if (status === "Approved") {
      const mail = live?.user.email.toLowerCase() ?? "";
      const owner = D.people.some((x) => x.id === mail) ? mail : null;
      const created = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" });
      setLeads((l) => [
        ...done
          .filter((d) => !l.some((x) => x.id === `draft-${d.id}`))
          .map((d) => ({ id: `draft-${d.id}`, org: d.company, contact: d.name || d.email || host(d.website), source: "Lead finder", owner, created, note: d.why, co: "afterwave" as D.Co })),
        ...l,
      ]);
    } else if (status === "Draft" || status === "Not a fit") setLeads((l) => (l.some((x) => ids.has(x.id)) ? l.filter((x) => !ids.has(x.id)) : l));
  };

  const setStatus = async (ids: string[], status: DraftStatus) => {
    setBusy(true);
    try {
      const r = await api<{ done: string[]; errors: string[] }>({ action: "status", ids, status });
      const done = drafts.filter((d) => r.done.includes(d.id));
      const what = done.length === 1 ? done[0].company : `${done.length} lead drafts`;
      mirror(done, status);
      log({ actor: me, action: `Marked ${what} as ${status.toLowerCase()}`, accessed: "Lead drafts", changed: "Draft status", approval: "User action" });
      notify(r.errors.length ? `${done.length} updated, ${r.errors.length} not: ${r.errors[0]}` : `${what}: ${status.toLowerCase()}`);
      setPicked(new Set());
      setOpen(null);
      await load();
    } catch (e) {
      notify((e as Error).message);
      await load();
    } finally {
      setBusy(false);
    }
  };

  const send = async (list: LeadDraftRow[], consent = false) => {
    setBusy(true);
    setArmed(false);
    let sent = 0;
    let problem = "";
    for (const d of list) {
      try {
        put(toRow(await api<LeadDraft>({ action: "send", id: d.id, consent })));
        sent++;
        log({ actor: me, action: `Emailed ${d.company}`, accessed: "Lead drafts", changed: "Sent from Outlook", approval: "User action" });
      } catch (e) {
        problem = `${d.company}: ${(e as Error).message}`;
        break;
      }
    }
    notify(problem ? `${sent} sent. Stopped at ${problem}` : sent === 1 ? `Sent to ${list[0].company}` : `${sent} emails sent`);
    if (!problem) setOpen(null);
    setBusy(false);
    await load();
  };

  if (failed && !data)
    return (
      <Card>
        <Empty>{failed}</Empty>
        <button type="button" className="fxw-btn" onClick={() => void load()}>
          Try again
        </button>
      </Card>
    );
  if (!data)
    return (
      <Card>
        <Empty>Loading lead drafts…</Empty>
      </Card>
    );

  return (
    <>
      <div className="fxw-dr-bar">
        <div className="fxw-chips">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              className="fxw-chip"
              data-active={view === v.id}
              aria-pressed={view === v.id}
              onClick={() => {
                setView(v.id);
                reset();
              }}
            >
              {v.label} <span className="fxw-dr-n">{drafts.filter((d) => v.has.includes(d.status)).length}</span>
            </button>
          ))}
        </div>
        <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => setSettings(true)}>
          Finder and form settings
        </button>
      </div>
      <Card>
        <div className="fxw-dr-filters">
          <input
            className="fxw-input"
            type="search"
            value={q}
            placeholder="Search company, country or activity"
            aria-label="Search lead drafts"
            onChange={(e) => {
              setQ(e.target.value);
              reset();
            }}
          />
          <select
            className="fxw-select"
            value={seg}
            aria-label="Type of company"
            onChange={(e) => {
              setSeg(e.target.value);
              reset();
            }}
          >
            <option value="">All types</option>
            {SEGMENTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            className="fxw-select"
            value={route}
            aria-label="How to reach them"
            onChange={(e) => {
              setRoute(e.target.value);
              reset();
            }}
          >
            <option value="">Any contact route</option>
            {(Object.keys(ROUTE) as Channel[]).map((c) => (
              <option key={c} value={c}>
                {ROUTE[c]}
              </option>
            ))}
          </select>
        </div>

        {view === "review" && rows.length > 0 && (
          <div className="fxw-dr-bulk">
            <label>
              <input type="checkbox" checked={chosen.length === rows.length} onChange={(e) => setPicked(new Set(e.target.checked ? rows.map((r) => r.id) : []))} /> Select this page
            </label>
            {chosen.length > 0 && (
              <>
                <button type="button" className="fx-btn fx-btn--cream fx-btn--small" disabled={busy} onClick={() => void setStatus(chosen.map((c) => c.id), "Approved")}>
                  Approve {chosen.length}
                </button>
                <button type="button" className="fxw-btn" disabled={busy} onClick={() => void setStatus(chosen.map((c) => c.id), "Not a fit")}>
                  Not a fit
                </button>
              </>
            )}
          </div>
        )}
        {view === "approved" && ready.length > 0 && (
          <div className="fxw-dr-bulk">
            <button type="button" className={armed ? "fx-btn fx-btn--cream fx-btn--small" : "fxw-btn"} disabled={busy} onClick={() => (armed ? void send(ready) : setArmed(true))}>
              {busy ? "Sending…" : armed ? `Yes, send ${ready.length} now` : `Send the next ${ready.length} by email`}
            </button>
            {armed && !busy ? (
              <button type="button" className="fxw-btn" onClick={() => setArmed(false)}>
                Cancel
              </button>
            ) : null}
            <span className="fxw-sub">
              {armed ? `To ${ready.map((r) => r.company).join(", ")}.` : ""} They go out from your Outlook, {live?.user.email}.
            </span>
          </div>
        )}

        {rows.length > 0 && (
          <div className="fxw-dr-scroll">
            <table className="fxw-table fxw-table--click fxw-dr-table">
              <thead>
                <tr>
                  {view === "review" && <th aria-label="Select" />}
                  <th>Company</th>
                  <th>Type</th>
                  <th>Country</th>
                  <th>Reach by</th>
                  <th>{view === "review" ? "Fit" : "Status"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id} onClick={() => setOpen(d.id)}>
                    {view === "review" && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${d.company}`}
                          checked={picked.has(d.id)}
                          onChange={() =>
                            setPicked((p) => {
                              const n = new Set(p);
                              if (!n.delete(d.id)) n.add(d.id);
                              return n;
                            })
                          }
                        />
                      </td>
                    )}
                    <td>
                      <button type="button" className="fxw-fname fxw-strong" onClick={() => setOpen(d.id)}>
                        {d.company}
                      </button>
                      <div className="fxw-sub">{d.why}</div>
                    </td>
                    <td>{d.segment === "Robot supplier or integrator" ? "Integrator" : d.segment}</td>
                    <td>{d.country || "Unknown"}</td>
                    <td>{ROUTE[d.channel]}</td>
                    <td>{view === "review" ? `${d.score} of 5` : <Pill s={d.status} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows.length === 0 && (
          <Empty>
            {drafts.length === 0
              ? "No lead drafts yet. Create a key under Finder and form settings to connect the daily lead finder."
              : q || seg || route
                ? "Nothing matches these filters."
                : view === "review"
                  ? "Everything is reviewed. New drafts arrive on weekday mornings."
                  : "Nothing here yet."}
          </Empty>
        )}
        {pages > 1 && (
          <div className="fxw-dr-pages">
            <button
              type="button"
              className="fxw-btn fxw-btn--xs"
              disabled={at === 0}
              onClick={() => {
                setPage(at - 1);
                setPicked(new Set());
              }}
            >
              Previous
            </button>
            <span className="fxw-sub">
              Page {at + 1} of {pages}
            </span>
            <button
              type="button"
              className="fxw-btn fxw-btn--xs"
              disabled={at === pages - 1}
              onClick={() => {
                setPage(at + 1);
                setPicked(new Set());
              }}
            >
              Next
            </button>
          </div>
        )}
      </Card>
      {open && <DraftDrawer key={open} id={open} busy={busy} close={() => setOpen(null)} saved={(d) => put(toRow(d))} setStatus={setStatus} send={send} />}
      {settings && <Settings forms={data.forms} keyInfo={data.key} close={() => setSettings(false)} reload={load} />}
    </>
  );
}

function Panel({ label, close, children }: { label: string; close: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [close]);
  return (
    <div className="fxw-drawer" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" className="fxw-drawer__scrim" aria-label="Close" onClick={close} />
      <aside className="fxw-drawer__panel">{children}</aside>
    </div>
  );
}

function DraftDrawer(p: {
  id: string;
  busy: boolean;
  close: () => void;
  saved: (d: LeadDraft) => void;
  setStatus: (ids: string[], s: DraftStatus) => Promise<void>;
  send: (l: LeadDraftRow[], consent?: boolean) => Promise<void>;
}) {
  const { notify } = useOS();
  const live = useLive();
  const [d, setD] = useState<LeadDraft | null>(null);
  const [f, setF] = useState({ email: "", subject: "", message: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [armed, setArmed] = useState(false);
  const { id, saved } = p;

  useEffect(() => {
    let off = false;
    api<LeadDraft>(undefined, `?id=${encodeURIComponent(id)}`).then(
      (x) => {
        if (off) return;
        setD(x);
        setF({ email: x.email, subject: x.subject, message: x.message });
      },
      (e: Error) => !off && setError(e.message),
    );
    return () => {
      off = true;
    };
  }, [id]);

  if (!d)
    return (
      <Panel label="Lead draft" close={p.close}>
        <Empty>{error ?? "Loading…"}</Empty>
      </Panel>
    );

  const editable = d.status === "Draft" || d.status === "Approved" || d.status === "Could not send";
  const dirty = f.email.trim() !== d.email || f.subject.trim() !== d.subject || f.message.trim() !== d.message;
  const strict = needsConsentCheck(d.country);
  const off = p.busy || saving;
  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const x = await api<LeadDraft>({ action: "edit", id, ...f });
      setD(x);
      setF({ email: x.email, subject: x.subject, message: x.message });
      saved(x);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  };
  const move = async (s: DraftStatus) => {
    if (dirty && editable && s !== "Not a fit" && !(await save())) return;
    await p.setStatus([id], s);
  };
  const links = [...new Map([d.website, ...d.sources, d.emailSource].filter(Boolean).map((l) => [host(l), l])).values()];

  return (
    <Panel label={d.company} close={p.close}>
      <header>
        <div>
          <Pill s={d.status} />
          <h2>{d.company}</h2>
          <span className="fxw-sub">
            {d.segment} · {d.country || "Country unknown"} · fit {d.score} of 5
          </span>
        </div>
        <button type="button" className="fxw-icon" aria-label="Close" onClick={p.close}>
          <Ico name="x" />
        </button>
      </header>
      {d.sendNote && <p className="fxw-dr-note">{d.sendNote}</p>}
      <dl className="fxw-meta">
        <dt>Work</dt>
        <dd>{d.why || "Not stated"}</dd>
        {d.name && (
          <>
            <dt>Person</dt>
            <dd>
              {d.linkedin ? (
                <a href={d.linkedin} target="_blank" rel="noreferrer">
                  {d.name}
                </a>
              ) : (
                d.name
              )}
              {d.title && `, ${d.title}`}
            </dd>
          </>
        )}
        {d.signal && (
          <>
            <dt>Recent</dt>
            <dd>{d.signal}</dd>
          </>
        )}
        <dt>Checked on</dt>
        <dd className="fxw-dr-links">
          {links.map((l) => (
            <a key={l} href={l} target="_blank" rel="noreferrer">
              {host(l)}
            </a>
          ))}
        </dd>
        <dt>Reach by</dt>
        <dd>
          {ROUTE[d.channel]}
          {d.formUrl && (
            <a href={d.formUrl} target="_blank" rel="noreferrer">
              Open contact form
            </a>
          )}
        </dd>
        {d.reviewedBy && (
          <>
            <dt>Reviewed</dt>
            <dd>{firstName(d.reviewedBy.toLowerCase())}</dd>
          </>
        )}
        {d.sentAt && d.status !== "Approved" && d.status !== "Draft" && (
          <>
            <dt>Sent</dt>
            <dd>
              {new Date(d.sentAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, {firstName(d.sentBy?.toLowerCase() ?? null)}
            </dd>
          </>
        )}
        {d.notes && (
          <>
            <dt>Notes</dt>
            <dd>{d.notes}</dd>
          </>
        )}
      </dl>

      <div className="fxw-form">
        <label>
          Email
          <input className="fxw-input" type="email" value={f.email} disabled={!editable} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </label>
        <label>
          Subject
          <input className="fxw-input" value={f.subject} disabled={!editable} onChange={(e) => setF({ ...f, subject: e.target.value })} />
        </label>
        <label>
          Message
          <textarea className="fxw-input fxw-dr-msg" value={f.message} disabled={!editable} onChange={(e) => setF({ ...f, message: e.target.value })} />
        </label>
        {d.channel === "email" && editable && <span className="fxw-sub">The last line changes to the first name of whoever sends it.</span>}
        {error && (
          <span className="fxw-bad" role="alert">
            {error}
          </span>
        )}
      </div>
      {strict && editable && (
        <p className="fxw-dr-note">
          {d.country ? `Rules on unasked business messages look stricter in ${d.country}.` : "The country is unknown."} Check before sending. This one is left out of group sending.
        </p>
      )}

      <div className="fxw-dr-actions">
        {(d.status === "Draft" || d.status === "Could not send") && (
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" disabled={off} onClick={() => void move("Approved")}>
            Approve
          </button>
        )}
        {d.status === "Approved" && d.channel === "email" && (
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" disabled={off || dirty} onClick={() => (armed ? void p.send([d], strict) : setArmed(true))}>
            {p.busy ? "Sending…" : armed ? `Yes, send to ${d.email}` : strict ? "I checked the rules, send" : "Send from my Outlook"}
          </button>
        )}
        {d.status === "Approved" && d.channel !== "email" && (
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" disabled={off} onClick={() => void move("Sent")}>
            Mark as sent
          </button>
        )}
        {d.status === "Sending" && (
          <button type="button" className="fxw-btn" disabled={off} onClick={() => void move("Could not send")}>
            Stop waiting
          </button>
        )}
        {d.status === "Sent" && (
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" disabled={off} onClick={() => void move("Replied")}>
            They replied
          </button>
        )}
        {editable && dirty && (
          <button type="button" className="fxw-btn" disabled={off} onClick={() => void save()}>
            Save changes
          </button>
        )}
        <button
          type="button"
          className="fxw-btn"
          onClick={() =>
            void navigator.clipboard.writeText(f.message).then(
              () => notify("Message copied"),
              () => notify("Couldn't copy. Select the text instead."),
            )
          }
        >
          Copy message
        </button>
        {(d.status === "Approved" || d.status === "Not a fit") && (
          <button type="button" className="fxw-btn" disabled={off} onClick={() => void move("Draft")}>
            Back to review
          </button>
        )}
        {d.status !== "Not a fit" && d.status !== "Sending" && (
          <button type="button" className="fxw-btn" disabled={off} onClick={() => void move("Not a fit")}>
            Not a fit
          </button>
        )}
      </div>
      {d.status === "Approved" && d.channel === "email" && <span className="fxw-sub">Goes out from {live?.user.email}.</span>}
    </Panel>
  );
}

function Settings({ forms, keyInfo, close, reload }: { forms: FormSettings; keyInfo: Key; close: () => void; reload: () => Promise<void> }) {
  const { notify, log, me } = useOS();
  const [f, setF] = useState({ ...FORM_DEFAULTS, ...forms });
  const [key, setKey] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const makeKey = () =>
    run(async () => {
      const res = await fetch("/api/leads/key", { method: "POST" });
      const b = (await res.json().catch(() => ({}))) as { key?: string; error?: string };
      if (!res.ok || !b.key) throw new Error(b.error ?? "No key was created. Try again.");
      setKey(b.key);
      setSure(false);
      log({ actor: me, action: "Created a lead finder key", accessed: "Lead drafts", changed: "Finder key", approval: "User action" });
    });

  return (
    <Panel label="Finder and form settings" close={close}>
      <header>
        <h2>Finder and form settings</h2>
        <button type="button" className="fxw-icon" aria-label="Close" onClick={close}>
          <Ico name="x" />
        </button>
      </header>
      <Label>Daily lead finder</Label>
      <p className="fxw-dr-p">The finder uses a key to add drafts here. The key cannot approve or edit anything.</p>
      {key ? (
        <div className="fxw-form">
          <label>
            Copy it now. It is shown only once.
            <input className="fxw-input mono" readOnly value={key} onFocus={(e) => e.target.select()} />
          </label>
          <button
            type="button"
            className="fxw-btn"
            onClick={() =>
              void navigator.clipboard.writeText(key).then(
                () => notify("Key copied"),
                () => notify("Couldn't copy. Select the text instead."),
              )
            }
          >
            Copy key
          </button>
        </div>
      ) : (
        <div className="fxw-dr-actions">
          <button type="button" className="fxw-btn" disabled={busy} onClick={() => (keyInfo && !sure ? setSure(true) : void makeKey())}>
            {!keyInfo ? "Create key" : sure ? "Yes, replace the key" : "Replace key"}
          </button>
          <span className="fxw-sub">
            {sure ? "The current key stops working at once." : keyInfo ? `Created ${new Date(keyInfo.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} by ${firstName(keyInfo.by.toLowerCase())}` : "No key yet"}
          </span>
        </div>
      )}

      <Label>Contact forms</Label>
      <p className="fxw-dr-p">When this is on, approved drafts that are reached by contact form are filled in and submitted on weekdays. Pages with a bot check are never submitted.</p>
      <form
        className="fxw-form"
        onSubmit={(e) => {
          e.preventDefault();
          void run(async () => {
            const r = await api<{ forms: FormSettings }>({ action: "settings", settings: f });
            setF(r.forms);
            log({ actor: me, action: `Contact form sending ${r.forms.on ? "on" : "off"}`, accessed: "Lead drafts", changed: "Form settings", approval: "User action" });
            notify(r.forms.on ? "Contact form sending is on" : "Saved. Contact form sending is off");
          });
        }}
      >
        <label className="fxw-dr-check">
          <input type="checkbox" checked={f.on} onChange={(e) => setF({ ...f, on: e.target.checked })} /> Submit approved contact forms for us
        </label>
        <div className="fxw-dr-two">
          <label>
            First name
            <input className="fxw-input" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
          </label>
          <label>
            Last name
            <input className="fxw-input" value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} />
          </label>
          <label>
            Reply address
            <input className="fxw-input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </label>
          <label>
            Forms a day, at most 30
            <input className="fxw-input" type="number" min={1} max={30} value={f.perDay} onChange={(e) => setF({ ...f, perDay: Number(e.target.value) })} />
          </label>
        </div>
        <button type="submit" className="fx-btn fx-btn--cream fx-btn--small" disabled={busy}>
          Save
        </button>
      </form>
      {error && (
        <span className="fxw-bad" role="alert">
          {error}
        </span>
      )}
    </Panel>
  );
}
