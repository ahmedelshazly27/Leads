"use client";

import { useState } from "react";
import * as D from "./data";
import { useLive } from "./live";
import { useOS, type View } from "./store";
import { AppBadge, Avatar, Card, CoTag, Empty, firstName, fmtH, Ico, Label, Pill } from "./ui";

export const runway = (co: "flexilab" | "afterwave") => D.finance[co].cash / D.finance[co].burn;

export function ApprovalCard({ a, compact }: { a: D.Approval; compact?: boolean }) {
  const { decide } = useOS();
  const [open, setOpen] = useState(!compact);
  return (
    <article className="fxw-approval" data-status={a.status}>
      <header>
        <div>
          <span className="fxw-approval__meta">
            <Pill s={a.kind}>{a.kind}</Pill> <CoTag co={a.co} /> <span className="mono">Level {a.level}</span>
          </span>
          <b>{a.title}</b>
          <span>Requested by {a.by}</span>
        </div>
        {compact && (
          <button type="button" className="fxw-link" onClick={() => setOpen((o) => !o)}>
            {open ? "Hide" : "Review"}
          </button>
        )}
      </header>
      {open && (
        <div className="fxw-approval__body">
          <p>{a.detail}</p>
          {a.preview && <pre className="fxw-draft">{a.preview}</pre>}
          {a.evidence.length > 0 && (
            <div className="fxw-evidence">
              <Label>Evidence</Label>
              {a.evidence.map((e) => (
                <span key={e} className="fxw-tag">
                  <Ico name="link" size={11} /> {e}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      {a.status === "pending" ? (
        <div className="fxw-approval__actions">
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" onClick={() => decide(a.id, "approved")}>
            <Ico name="check" size={14} /> Approve
          </button>
          <button type="button" className="fxw-btn" onClick={() => decide(a.id, "rejected")}>
            Reject
          </button>
        </div>
      ) : (
        <div className="fxw-approval__done">
          <Pill s={a.status === "approved" ? "Paid" : "Overdue"}>{a.status === "approved" ? "Approved" : "Rejected"}</Pill> logged to audit trail
        </div>
      )}
    </article>
  );
}

export function Home() {
  const { scope, deals, tasks, approvals, projects, go, openAsk } = useOS();
  const sc = (co: D.Co) => D.inScope(scope, co);
  const live = useLive();
  const today = live ? live.events.filter((e) => e.day === live.todayIdx).sort((a, b) => a.start - b.start) : D.events.filter((e) => e.day === D.TODAY_IDX && sc(e.co));
  const myTasks = tasks.filter((t) => !t.done && sc(t.co));
  const pending = approvals.filter((a) => a.status === "pending" && sc(a.co));
  const important = live ? live.mails.filter((m) => m.unread && m.ai !== "FYI").slice(0, 6) : D.mails.filter((m) => m.ai !== "FYI" && sc(m.co));
  const hour = new Date().getHours();
  const cos = (["flexilab", "afterwave"] as const).filter((c) => scope === "all" || scope === c);
  const [taskTab, setTaskTab] = useState<"Mine" | "Overdue" | "Unassigned">("Mine");
  const taskList = myTasks.filter((t) => (taskTab === "Mine" ? t.owner === "ahmed" : taskTab === "Overdue" ? t.overdue : t.owner === null));

  return (
    <div className="fxw-home">
      <section className="fxw-hero">
        <div>
          <Label>{live ? new Date().toLocaleDateString("en-GB", { weekday: "long", month: "long", day: "numeric" }) : "Thursday, December 17"}</Label>
          <h2>{live ? `Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, ${live.user.name.split(" ")[0]}.` : "Good afternoon, Ahmed."}</h2>
          <p>
            {pending.length} decisions waiting · {myTasks.filter((t) => t.overdue).length} overdue tasks · {today.filter((e) => !e.past).length} meetings left today
          </p>
        </div>
        <button type="button" className="fxw-askbar" onClick={() => openAsk()}>
          <Ico name="spark" />
          <span>Ask Company OS to do something…</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="fxw-suggest">
          {["Prepare the weekly founder briefing", "Which customers need a follow-up?", "robot regression testing"].map((s) => (
            <button key={s} type="button" className="fxw-chip" onClick={() => openAsk(s)}>
              {s}
            </button>
          ))}
        </div>
      </section>

      <div className="fxw-grid">
        {/* Company health */}
        {cos.map((c) => {
          const f = D.finance[c];
          const pipe = deals.filter((d) => d.co === c && d.stage !== "Won").reduce((n, d) => n + d.value, 0);
          const pr = projects.filter((p) => p.co === c);
          const rw = runway(c);
          return (
            <Card key={c} title={`${D.companies[c].name} · health`} action={<span className="fxw-sub">{D.companies[c].tag}</span>}>
              <div className="fxw-health-grid">
                <div>
                  <span>Cash</span>
                  <b>{D.eur(f.cash)}</b>
                </div>
                <div data-tone={rw < 12 ? "bad" : undefined}>
                  <span>Runway</span>
                  <b>{rw.toFixed(1)} mo</b>
                </div>
                <div>
                  <span>Open pipeline</span>
                  <b>{D.eur(pipe)}</b>
                </div>
                <div>
                  <span>Dec revenue</span>
                  <b>€{f.rev[5]}k</b>
                </div>
              </div>
              <ul className="fxw-list fxw-list--tight">
                {pr.map((p) => (
                  <li key={p.id} className="fxw-rowline">
                    <button type="button" className="fxw-textbtn" onClick={() => go("projects", p.id)}>
                      {p.name}
                    </button>
                    <Pill s={p.health} />
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
        {scope === "shared" && (
          <Card title="Shared · intercompany">
            <p className="fxw-muted">Shared records cover founders, policies and intercompany services. Finance is kept per company.</p>
            <button type="button" className="fxw-link" onClick={() => go("erp", "Intercompany")}>
              Open intercompany ledger <Ico name="arrow" size={14} />
            </button>
          </Card>
        )}

        {/* My day */}
        <Card title="My day" action={<AppBadge app="calendar" size={20} />}>
          <ul className="fxw-list">
            {today.map((e) => (
              <li key={e.id} className="fxw-agenda" data-past={e.past}>
                <time>{live ? new Date(0, 0, 0, Math.floor(e.start), Math.round((e.start % 1) * 60)).toTimeString().slice(0, 5) : fmtH(e.start)}</time>
                <div>
                  <b>{e.title}</b>
                  <span>{e.past ? (live ? "Done" : "Done · notes ready") : e.who}</span>
                </div>
                {e.past ? (
                  <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => go("calendar", e.id)}>
                    Notes
                  </button>
                ) : (
                  e.teams &&
                  ("joinUrl" in e && typeof e.joinUrl === "string" ? (
                    <a className="fxw-join" href={e.joinUrl} target="_blank" rel="noreferrer">
                      <Ico name="video" size={14} /> Join
                    </a>
                  ) : (
                    <button type="button" className="fxw-join">
                      <Ico name="video" size={14} /> Join
                    </button>
                  ))
                )}
              </li>
            ))}
            {(live ? [] : myTasks)
              .filter((t) => t.owner === "ahmed")
              .slice(0, 2)
              .map((t) => (
                <li key={t.id} className="fxw-agenda">
                  <time>{t.due.replace("Dec ", "")}</time>
                  <div>
                    <b>{t.title}</b>
                    <span>{t.overdue ? "Overdue" : "Due"} · {t.due}</span>
                  </div>
                </li>
              ))}
            {today.length === 0 && <Empty>{live ? "Nothing on your calendar today." : "Nothing scheduled for this company."}</Empty>}
          </ul>
        </Card>

        {/* Decisions */}
        <Card title={`Decisions · ${pending.length} pending`} className="fxw-span2">
          <div className="fxw-stack fxw-stack--sm">
            {pending.slice(0, 3).map((a) => (
              <ApprovalCard key={a.id} a={a} compact />
            ))}
            {pending.length === 0 && <Empty>No pending decisions.</Empty>}
          </div>
        </Card>

        {/* Alerts */}
        <Card title="Alerts" action={<span className="fxw-sub">Risks · opportunities</span>}>
          <ul className="fxw-list">
            {D.insights
              .filter((i) => sc(i.co))
              .map((i) => (
                <li key={i.id} className="fxw-insight" data-kind={i.kind}>
                  <span className="mono">{i.kind}</span>
                  <p>{i.text}</p>
                  <div>
                    {i.go && (
                      <button type="button" className="fxw-link" onClick={() => go(i.go as View)}>
                        Open <Ico name="arrow" size={12} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </Card>

        {/* Inbox intelligence */}
        <Card title="Inbox intelligence" className="fxw-span2" action={<button type="button" className="fxw-link" onClick={() => go("inbox")}><AppBadge app="outlook" size={20} /> Open inbox</button>}>
          <ul className="fxw-list">
            {important.map((m) => (
              <li key={m.id} className="fxw-intel">
                {live ? <Pill s="Sent">Unread</Pill> : <Pill s={m.ai} />}
                <button type="button" className="fxw-textbtn" onClick={() => go("inbox", m.id)}>
                  <b>{m.from}</b> <span>{m.subject}</span>
                </button>
                <span className="fxw-sub">{m.waiting ? `Unanswered ${m.waiting}` : m.time}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Founder tasks */}
        <Card title="Founder tasks" action={<div className="fxw-seg">{(["Mine", "Overdue", "Unassigned"] as const).map((t) => <button key={t} type="button" data-active={taskTab === t} onClick={() => setTaskTab(t)}>{t}</button>)}</div>}>
          <ul className="fxw-list">
            {taskList.map((t) => (
              <TaskRow key={t.id} t={t} />
            ))}
            {taskList.length === 0 && <Empty>Nothing here.</Empty>}
          </ul>
        </Card>

        {/* Activity */}
        <Card title="Activity across both companies" className="fxw-span3">
          <ul className="fxw-feed">
            {D.activity
              .filter((a) => sc(a.co))
              .map((a, i) => (
                <li key={i}>
                  <time>{a.t}</time>
                  <Avatar id={a.who} size={22} />
                  <p>
                    <b>{firstName(a.who)}</b> {a.text}
                  </p>
                  <CoTag co={a.co} />
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export function TaskRow({ t }: { t: D.Task }) {
  const { setTasks, log } = useOS();
  return (
    <li className="fxw-task" data-done={t.done}>
      <button
        type="button"
        className="fxw-check"
        aria-label={`Complete ${t.title}`}
        onClick={() => {
          setTasks((l) => l.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
          if (!t.done) log({ actor: "Ahmed El Shazly", action: `Completed task: ${t.title}`, accessed: "Tasks", changed: "Task status", approval: "User action" });
        }}
      >
        {t.done && <Ico name="check" size={12} />}
      </button>
      <div>
        <b>{t.title}</b>
        <span>
          {t.owner ? firstName(t.owner) : <em>Unassigned</em>} · {t.overdue && !t.done ? <em className="fxw-bad">Overdue {t.due}</em> : `Due ${t.due}`}
          {t.source ? ` · from ${t.source}` : ""}
        </span>
      </div>
      <CoTag co={t.co} />
    </li>
  );
}
