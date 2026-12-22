"use client";

import { useState } from "react";
import * as D from "./data";
import { useOS } from "./store";
import { CoTag, firstName, Ico, Label, Pill } from "./ui";


// Runway in months; 0 when there is no burn recorded yet.
export const runway = (co: "flexilab" | "afterwave") => (D.finance[co].burn > 0 ? D.finance[co].cash / D.finance[co].burn : 0);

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

export function TaskRow({ t }: { t: D.Task }) {
  const { me, setTasks, log } = useOS();
  return (
    <li className="fxw-task" data-done={t.done}>
      <button
        type="button"
        className="fxw-check"
        aria-label={`Complete ${t.title}`}
        onClick={() => {
          setTasks((l) => l.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
          if (!t.done) log({ actor: me, action: `Completed task: ${t.title}`, accessed: "Tasks", changed: "Task status", approval: "User action" });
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
