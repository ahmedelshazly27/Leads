"use client";

import { Fragment, useState } from "react";
import * as D from "./data";
import { gtmActions } from "./m-crm";
import { ApprovalCard, runway } from "./m-home";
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
        <span className="mono">Executive agent · Week 51 · both companies</span>
        <h3 className="fxw-h3">Weekly founder briefing</h3>
      </header>
      {sec("Company performance", [
        { t: `Flexilab: December revenue €${D.finance.flexilab.rev[5]}k (+17% m/m), runway ${runway("flexilab").toFixed(1)} months.`, v: "erp", f: "Finance" },
        { t: `Afterwave: December revenue €${D.finance.afterwave.rev[5]}k (+29% m/m), runway ${runway("afterwave").toFixed(1)} months, down from 13.1.`, v: "erp", f: "Finance" },
      ])}
      {sec("Sales pipeline changes", [
        { t: `Open pipeline ${D.eur(open.reduce((n, d) => n + d.value, 0))} across ${open.length} opportunities; weighted ${D.eur(open.reduce((n, d) => n + d.value * D.stageProb[d.stage], 0))}.`, v: "crm" },
        { t: "Halden moved to Proposal. SOW redlines are with us and overdue.", v: "crm" },
        { t: `${leads.filter((l) => !l.owner).length} leads have no owner.`, v: "crm", f: "Leads" },
      ])}
      {sec("Project progress", projects.map((p) => ({ t: `${p.name}: ${p.progress}% · ${p.health}${p.health !== "On track" ? ` (${p.risks[0].text})` : ""}`, v: "projects" as View, f: p.id })))}
      {sec("Important communications", [
        { t: "Nordwerk wants thresholds agreed and a quote for Line C.", v: "inbox", f: "m1" },
        { t: "New inbound lead: Rhein Robotics (cobot validation, proposal by Jan 15).", v: "inbox", f: "m0" },
        { t: "Brightline asked for a per-site price split. Proposal expires Dec 21.", v: "inbox", f: "m4" },
      ])}
      {sec("Financial developments", [
        { t: "Brightline invoice AW-2026-043 (€37,500) is 14 days overdue.", v: "erp", f: "Accounting" },
        { t: "Azure spend is 42% above its 3-month average.", v: "erp", f: "Accounting" },
        { t: "€23.2k of intercompany engineering is waiting for approval.", v: "erp", f: "Intercompany" },
      ])}
      {sec("Outstanding decisions", pending.length ? pending.map((a) => ({ t: a.title, v: "ai" as View, f: "Decisions" })) : [{ t: "None" }])}
      {sec("Prioritised recommendations", [
        { t: "1. Return the Halden SOW today. Work is 47% done without a signature.", v: "projects", f: "p3" },
        { t: "2. Approve the Brightline reminder and send the revised proposal before Dec 21.", v: "ai", f: "Decisions" },
        { t: "3. Decide on the lab lease before the Dec 31 notice deadline.", v: "erp", f: "Contracts" },
        { t: `4. Close ${tasks.filter((t) => t.overdue && !t.done).length} overdue founder tasks.` },
      ])}
    </div>
  );
}

const AI_TABS = ["Decisions", "Agents", "How it works", "Weekly briefing", "Audit trail"] as const;

export function AICenter() {
  const { focus, approvals, levels, setLevel, deals, leads, log } = useOS();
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
                      log({ actor: "Ahmed El Shazly", action: `Set ${a.name} max level to ${e.target.value}`, accessed: "Governance", changed: "Agent permission", approval: "Founder action" });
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
const GOV_TABS = ["Users & roles", "Access policies", "Microsoft connections", "Approval workflows", "Audit trail", "Data & recovery"] as const;

export function Governance() {
  const { levels, log } = useOS();
  const [tab, setTab] = useState<(typeof GOV_TABS)[number]>("Microsoft connections");
  const [on, setOn] = useState<Record<string, boolean>>({ outlook: true, calendar: true, onedrive: true, teams: true });
  const [tenant, setTenant] = useState<string | null>(null);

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
          <Card title="Microsoft 365 tenant setup" action={<Pill s={tenant ? "Paid" : "Sent"}>{tenant ? "Decided" : "Open decision"}</Pill>}>
            <p className="fxw-muted">This affects sign-in, permissions, Teams and OneDrive access. Decide it before the database schema and Graph integrations.</p>
            <div className="fxw-radio">
              {[
                ["One tenant", "Both companies use the same Microsoft 365 organization, users and Teams."],
                ["Two tenants", "Each company has its own Microsoft 365 subscription and organization."],
                ["Not set up yet", "Still deciding how to set up the Microsoft environment."],
              ].map(([k, d]) => (
                <button
                  key={k}
                  type="button"
                  data-active={tenant === k}
                  onClick={() => {
                    setTenant(k);
                    log({ actor: "Ahmed El Shazly", action: `Proposed tenant setup: ${k}`, accessed: "Governance", changed: "Architecture decision (draft)", approval: "Founder action" });
                  }}
                >
                  <i />
                  <b>{k}</b>
                  <span>{d}</span>
                </button>
              ))}
            </div>
          </Card>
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
          <Card title="Change notifications & sync health" action={<span className="fxw-sub">Webhooks trigger updates · delta queries reconcile</span>}>
            <table className="fxw-table">
              <thead>
                <tr>
                  <th>Subscription</th>
                  <th>Expires in</th>
                  <th>Last delta sync</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {D.subscriptions.map((s) => (
                  <tr key={s.resource}>
                    <td className="mono">{s.resource}</td>
                    <td>{s.expires}</td>
                    <td className="mono">{s.delta}</td>
                    <td>
                      <Pill s={s.status === "Healthy" ? "Paid" : "Sent"}>{s.status}</Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === "Approval workflows" && (
        <Card title="Agent permissions">
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Agent</th>
                {D.permLevels.map((p) => (
                  <th key={p.level} className="num">
                    L{p.level}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {D.agents.map((a) => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  {D.permLevels.map((p) => (
                    <td key={p.level} className="num">
                      {p.level === 4 ? <span className="fxw-sub">Approval</span> : p.level <= levels[a.id] ? <Ico name="check" size={14} /> : <span className="fxw-sub">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="fxw-note">
            Agents can&apos;t sign contracts, transfer money, change founder equity or send binding commercial commitments without a founder&apos;s approval.
          </p>
        </Card>
      )}

      {tab === "Audit trail" && <AuditTable />}

      {tab === "Data & recovery" && (
        <div className="fxw-cards3">
          {[
            ["Storage", "Microsoft data is stored as metadata and references only. Mailboxes and drives are not copied."],
            ["Retention", "Emails 24 months, AI action logs 7 years, deleted records purged after 30 days."],
            ["Backups", "Nightly database backup · 35-day point-in-time restore · last restore test Dec 01."],
            ["Encryption", "TLS in transit, AES-256 at rest, secrets in Key Vault."],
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
