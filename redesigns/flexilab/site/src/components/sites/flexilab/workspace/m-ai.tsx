"use client";

import { Fragment, useState } from "react";
import * as D from "./data";
import { gtmActions } from "./m-crm";
import { ApprovalCard, runway } from "./shared";
import { useOS, type View } from "./store";
import { AppBadge, Card, CoTag, Empty, Ico, Label, Pill, Tabs } from "./ui";

/* Weekly founder briefing (Executive agent). Every line links to its source record. */
export function Briefing() {
  const { deals, leads, tasks, approvals, projects, go } = useOS();
  const sec = (title: string, rows: { t: string; v?: View; f?: string }[]) => (
    <section className="fxw-brief__sec">
      <Label>{title}</Label>
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            {r.t}
            {r.v && (
              <button type="button" className="fxw-link" onClick={() => go(r.v as View, r.f ?? null)}>
                <Ico name="link" size={12} /> record
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
  const open = deals.filter((d) => d.stage !== "Won");
  const pending = approvals.filter((a) => a.status === "pending");
  return (
    <div className="fxw-brief">
      <header>
        <span className="mono">Both companies · from live records</span>
        <h3 className="fxw-h3">Weekly founder briefing</h3>
      </header>
      {sec("Company performance", (["flexilab", "afterwave"] as const).map((c) => ({ t: D.finance[c].burn > 0 ? `${D.companies[c].name}: cash ${D.eur(D.finance[c].cash)}, runway ${runway(c).toFixed(1)} months.` : `${D.companies[c].name}: no finance figures entered yet.`, v: "erp" as View, f: "Finance" })))}
      {sec("Sales pipeline", [
        { t: `Open pipeline ${D.eur(open.reduce((n, d) => n + d.value, 0))} across ${open.length} opportunities; weighted ${D.eur(open.reduce((n, d) => n + d.value * D.stageProb[d.stage], 0))}.`, v: "crm" },
        { t: `${leads.filter((l) => !l.owner).length} leads have no owner.`, v: "crm", f: "Leads" },
      ])}
      {sec("Project progress", projects.length ? projects.map((p) => ({ t: `${p.name}: ${p.progress}% · ${p.health}${p.health !== "On track" && p.risks[0] ? ` (${p.risks[0].text})` : ""}`, v: "projects" as View, f: p.id })) : [{ t: "No projects yet." }])}
      {sec("Outstanding decisions", pending.length ? pending.map((a) => ({ t: a.title, v: "ai" as View, f: "Decisions" })) : [{ t: "None" }])}
      {sec("Open tasks", [{ t: `${tasks.filter((t) => t.overdue && !t.done).length} overdue, ${tasks.filter((t) => !t.done).length} open in total.`, v: "projects" }])}
    </div>
  );
}

const AI_TABS = ["Decisions", "Agents", "How it works", "Weekly briefing", "Audit trail"] as const;

export function AICenter() {
  const { me, focus, approvals, levels, setLevel, deals, leads, log } = useOS();
  const [tab, setTab] = useState<(typeof AI_TABS)[number]>(AI_TABS.includes(focus as (typeof AI_TABS)[number]) ? (focus as (typeof AI_TABS)[number]) : "Decisions");
  const [briefAt, setBriefAt] = useState<string | null>(null);
  const pending = approvals.filter((a) => a.status === "pending");
  const done = approvals.filter((a) => a.status !== "pending");

  return (
    <div className="fxw-stack">
      <div className="fxw-kpis">
        <div className="fxw-kpi">
          <Label>Pending decisions</Label>
          <strong>{pending.length}</strong>
          <span>Level 4 actions wait for a founder</span>
        </div>
        <div className="fxw-kpi">
          <Label>Agent runs today</Label>
          <strong>{D.agents.reduce((n, a) => n + a.runs, 0)}</strong>
          <span>7 specialised agents · 1 orchestrator</span>
        </div>
        <div className="fxw-kpi">
          <Label>Commercial actions</Label>
          <strong>{gtmActions(deals, leads).length}</strong>
          <span>From the GTM agent&apos;s morning check</span>
        </div>
        <div className="fxw-kpi">
          <Label>Autonomous external actions</Label>
          <strong>0</strong>
          <span>Agents never send, sign or pay alone</span>
        </div>
      </div>

      <Tabs tabs={AI_TABS} value={tab} onChange={setTab} />

      {tab === "Decisions" && (
        <div className="fxw-stack fxw-stack--sm">
          {pending.map((a) => (
            <ApprovalCard key={a.id} a={a} />
          ))}
          {pending.length === 0 && (
            <Card>
              <Empty>No pending decisions.</Empty>
            </Card>
          )}
          {done.length > 0 && (
            <>
              <Label>Resolved this session</Label>
              {done.map((a) => (
                <ApprovalCard key={a.id} a={a} compact />
              ))}
            </>
          )}
        </div>
      )}

      {tab === "Agents" && (
        <div className="fxw-cards2">
          {D.agents.map((a) => (
            <Card key={a.id}>
              <div className="fxw-agent">
                <span className="fxw-agent__ico">
                  <Ico name="ai" size={18} />
                </span>
                <div>
                  <b>{a.name}</b>
                  <p>{a.does}</p>
                  <div className="fxw-chips fxw-chips--sm">
                    {a.tools.map((t) => (
                      <span key={t} className="fxw-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="fxw-row fxw-row--foot">
                <span>
                  {a.runs} runs today · last {a.last}
                </span>
                <label className="fxw-lvl">
                  Max level
                  <select
                    className="fxw-select"
                    value={levels[a.id]}
                    onChange={(e) => {
                      setLevel(a.id, Number(e.target.value));
                      log({ actor: me, action: `Set ${a.name} max level to ${e.target.value}`, accessed: "Governance", changed: "Agent permission", approval: "Founder action" });
                    }}
                  >
                    {[1, 2, 3].map((l) => (
                      <option key={l} value={l}>
                        {l} · {D.permLevels[l - 1].cap}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "How it works" && (
        <Card>
          <div className="fxw-flow">
            <div className="fxw-flow__box fxw-flow__box--ink">
              <b>Founder request or automated trigger</b>
              <span>Natural language · email · meeting · business event</span>
            </div>
            <i>↓</i>
            <div className="fxw-flow__box">
              <b>Central AI orchestrator</b>
              <span>Understands intent · checks permissions · selects tools</span>
            </div>
            <i>↓</i>
            <div className="fxw-flow__agents">
              {D.agents.map((a) => (
                <span key={a.id}>
                  <Ico name="ai" size={14} /> {a.name}
                </span>
              ))}
            </div>
            <i>↓</i>
            <div className="fxw-flow__box">
              <b>Controlled tool execution</b>
              <span>Microsoft Graph · CRM · ERP · project database · document search</span>
            </div>
            <i>↓</i>
            <div className="fxw-flow__box">
              <b>Result + audit log</b>
              <span>Action taken · evidence · approval · status</span>
            </div>
          </div>
          <table className="fxw-table fxw-mt">
            <thead>
              <tr>
                <th>Level</th>
                <th>Capability</th>
                <th>Policy</th>
              </tr>
            </thead>
            <tbody>
              {D.permLevels.map((p) => (
                <tr key={p.level}>
                  <td className="mono">{p.level}</td>
                  <td>{p.cap}</td>
                  <td>
                    <Pill s={p.level === 4 ? "Overdue" : p.level === 3 ? "Sent" : "Paid"}>{p.policy}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "Weekly briefing" && (
        <Card
          action={
            <button
              type="button"
              className="fx-btn fx-btn--cream fx-btn--small"
              onClick={() => {
                setBriefAt("now");
                log({ actor: "Executive agent", action: "Generated weekly founder briefing", accessed: "CRM, ERP, Projects, Outlook, Calendar", changed: "—", approval: "Level 2 · automatic" });
              }}
            >
              <Ico name="spark" size={14} /> {briefAt ? "Regenerate" : "Generate now"}
            </button>
          }
          title="Runs every Monday 07:00"
        >
          {briefAt ? <Briefing /> : <Empty>Last briefing: Monday 07:00. Generate an up-to-date one now.</Empty>}
        </Card>
      )}

      {tab === "Audit trail" && <AuditTable />}
    </div>
  );
}

export function AuditTable() {
  const { audit } = useOS();
  return (
    <Card title="Audit trail" action={<span className="fxw-sub"><Ico name="lock" size={12} /> Append-only</span>}>
      <table className="fxw-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Who</th>
            <th>Action</th>
            <th>Accessed</th>
            <th>Changed</th>
            <th>Approval</th>
          </tr>
        </thead>
        <tbody>
          {audit.map((a, i) => (
            <tr key={i}>
              <td className="mono">{a.t}</td>
              <td>{a.actor}</td>
              <td className="fxw-strong">{a.action}</td>
              <td className="fxw-sub">{a.accessed}</td>
              <td>{a.changed}</td>
              <td>
                <span className="mono">{a.approval}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

/* ================= Governance ================= */
const GOV_TABS = ["Users & roles", "Access policies", "Microsoft connections", "Audit trail", "Data & recovery"] as const;

export function Governance() {
  
  const [tab, setTab] = useState<(typeof GOV_TABS)[number]>("Microsoft connections");
  const [on, setOn] = useState<Record<string, boolean>>({ outlook: true, calendar: true, onedrive: true, teams: true });

  return (
    <div className="fxw-stack">
      <Tabs tabs={GOV_TABS} value={tab} onChange={setTab} />

      {tab === "Users & roles" && (
        <Card>
          <table className="fxw-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Company access</th>
                <th>Microsoft identity</th>
              </tr>
            </thead>
            <tbody>
              {D.roles.map((r) => (
                <tr key={r.who}>
                  <td>{D.byId(r.who).name}</td>
                  <td>{r.role}</td>
                  <td>{r.access}</td>
                  <td className="mono fxw-sub">Entra ID · {r.who}@…</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "Access policies" && (
        <div className="fxw-cards2">
          {D.policies.map((p) => (
            <Card key={p.name}>
              <b className="fxw-strong">{p.name}</b>
              <p className="fxw-muted">{p.rule}</p>
            </Card>
          ))}
          <Card>
            <b className="fxw-strong">Record ownership</b>
            <p className="fxw-muted">Every customer, contract, project, transaction, document and person belongs to one owner:</p>
            <div className="fxw-chips">
              <CoTag co="flexilab" />
              <CoTag co="afterwave" />
              <CoTag co="shared" />
            </div>
          </Card>
        </div>
      )}

      {tab === "Microsoft connections" && (
        <div className="fxw-stack">
          <div className="fxw-cards2">
            {D.integrations.map((x) => (
              <Card key={x.id}>
                <div className="fxw-integ">
                  <AppBadge app={x.id} size={36} />
                  <div>
                    <b>{x.name}</b>
                    <p>{x.desc}</p>
                    <span className="mono">{x.scope}</span>
                  </div>
                  <button type="button" className="fxw-toggle" role="switch" aria-checked={on[x.id]} aria-label={`${x.name} connection`} onClick={() => setOn((o) => ({ ...o, [x.id]: !o[x.id] }))}>
                    <i />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "Audit trail" && <AuditTable />}

      {tab === "Data & recovery" && (
        <div className="fxw-cards3">
          {[
            ["Storage", "Microsoft data is stored as metadata and references only. Mailboxes and drives are not copied."],
                        ["Backups", "Business records live in Supabase (Postgres, EU region) with its daily backups."],
            ["Encryption", "TLS in transit and encryption at rest; secrets live only in Vercel environment variables."],
            ["EU data protection", "EU region hosting, data processing agreements with vendors, deletion on request."],
            ["AI provenance", "AI-generated content is labelled and kept separate from verified records."],
          ].map(([k, v]) => (
            <Fragment key={k}>
              <Card>
                <b className="fxw-strong">{k}</b>
                <p className="fxw-muted">{v}</p>
              </Card>
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
