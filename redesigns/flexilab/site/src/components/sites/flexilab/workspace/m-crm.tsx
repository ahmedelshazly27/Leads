"use client";

import { useState } from "react";
import * as D from "./data";
import { LeadDrafts } from "./m-drafts";
import { useOS } from "./store";
import { AppBadge, Avatar, Card, CoTag, Empty, firstName, Ico, Kpi, Label, Pill, Tabs } from "./ui";

const TABS = ["Pipeline", "Lead drafts", "Leads", "Organizations", "Proposals & pilots", "Forecast"] as const;

export function gtmActions(deals: D.Deal[], leads: D.Lead[]) {
  const out: { text: string; why: string; deal?: string; co: D.Co }[] = [];
  deals.filter((d) => d.stage !== "Won" && d.idle >= 14).forEach((d) => out.push({ text: `Re-engage ${d.company}`, why: `No activity for ${d.idle} days`, deal: d.id, co: d.co }));
  D.mails.filter((m) => m.waiting).forEach((m) => out.push({ text: `Reply to ${m.from} (${m.deal})`, why: `Waiting ${m.waiting}`, co: m.co }));
  D.proposals.filter((p) => p.status === "Sent").forEach((p) => out.push({ text: `Revise ${p.id} for ${p.deal}`, why: `Proposal expires ${p.expires}`, co: "afterwave" }));
  D.events.filter((e) => e.kind === "client" && !e.past).forEach((e) => out.push({ text: `Prep for ${e.title}`, why: `${D.weekDays[e.day]} meeting`, co: e.co }));
  leads.filter((l) => !l.owner).forEach((l) => out.push({ text: `Assign an owner to ${l.org}`, why: "Lead has no owner", co: l.co }));
  return out;
}

export function Crm() {
  const { me, scope, focus, deals, setDeals, leads, setLeads, orgs, docs, log, notify, openCreate } = useOS();
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS.find((t) => t === focus) ?? "Pipeline");
  const [sel, setSel] = useState<string | null>(null);
  const [svc, setSvc] = useState("All");
  const sd = deals.filter((d) => D.inScope(scope, d.co));
  const sl = leads.filter((l) => D.inScope(scope, l.co));
  const actions = gtmActions(sd, sl);
  const open = sd.filter((d) => d.stage !== "Won");
  const weighted = open.reduce((n, d) => n + d.value * D.stageProb[d.stage], 0);

  const move = (id: string, dir: 1 | -1) =>
    setDeals((l) =>
      l.map((d) => {
        if (d.id !== id) return d;
        const i = Math.min(D.stages.length - 1, Math.max(0, D.stages.indexOf(d.stage) + dir));
        log({ actor: me, action: `Moved ${d.company} to ${D.stages[i]}`, accessed: "CRM", changed: "Deal stage", approval: "User action" });
        return { ...d, stage: D.stages[i], idle: 0 };
      }),
    );
  const deal = deals.find((d) => d.id === sel);

  return (
    <div className="fxw-stack">
      <div className="fxw-kpis">
        <Kpi k="Open pipeline" v={D.eur(open.reduce((n, d) => n + d.value, 0))} d={`${open.length} opportunities`} />
        <Kpi k="Weighted forecast" v={D.eur(weighted)} d="Stage-probability weighted" />
        <Kpi k="Won this quarter" v={D.eur(sd.filter((d) => d.stage === "Won").reduce((n, d) => n + d.value, 0))} d={`${sd.filter((d) => d.stage === "Won").length} won`} tone="good" />
        <Kpi k="Needs attention" v={String(actions.length)} d="Computed from your records" tone={actions.length ? "bad" : undefined} />
      </div>

      <Card title="Today's commercial action list">
        {!actions.length && <Empty>Nothing needs attention. Actions appear here when deals go quiet, leads lack an owner or proposals are out.</Empty>}
        <ol className="fxw-actions">
          {actions.map((a, i) => (
            <li key={i}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <b>{a.text}</b>
                <span>{a.why}</span>
              </div>
              <CoTag co={a.co} />
              {a.deal && (
                <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => setSel(a.deal ?? null)}>
                  Open
                </button>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <div className="fxw-tabbar">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />
        <div className="fxw-tabbar__actions">
          <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => openCreate("org")}>
            <Ico name="plus" size={12} /> Organization
          </button>
          <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => openCreate("lead")}>
            <Ico name="plus" size={12} /> Lead
          </button>
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" onClick={() => openCreate("deal")}>
            <Ico name="plus" size={12} /> Opportunity
          </button>
        </div>
      </div>

      {tab === "Pipeline" && (
        <>
          <div className="fxw-chips">
            {["All", "Robot health monitoring", "AI behaviour testing", "Test infrastructure"].map((s) => (
              <button key={s} type="button" className="fxw-chip" data-active={svc === s} onClick={() => setSvc(s)}>
                {s}
              </button>
            ))}
          </div>
          <div className="fxw-kanban">
            {D.stages.map((s) => {
              const col = sd.filter((d) => d.stage === s && (svc === "All" || d.service === svc));
              return (
                <div key={s} className="fxw-col">
                  <header>
                    <Label>{s}</Label>
                    <span>{D.eur(col.reduce((n, d) => n + d.value, 0))}</span>
                  </header>
                  {col.map((d) => (
                    <article key={d.id} className="fxw-deal" data-stale={d.idle >= 14 && d.stage !== "Won"}>
                      <button type="button" className="fxw-deal__top" onClick={() => setSel(d.id)}>
                        <b>{d.company}</b>
                        <Avatar id={d.owner} size={22} />
                      </button>
                      <div className="fxw-deal__tags">
                        <CoTag co={d.co} />
                        <span className="fxw-tag">{d.service}</span>
                      </div>
                      <div className="fxw-deal__meta">
                        <strong>{D.eur(d.value)}</strong>
                        <span>{d.idle >= 14 && d.stage !== "Won" ? `Idle ${d.idle} d` : d.next}</span>
                      </div>
                      <div className="fxw-deal__move">
                        <button type="button" onClick={() => move(d.id, -1)} disabled={s === D.stages[0]} aria-label="Move back">
                          ←
                        </button>
                        <button type="button" onClick={() => move(d.id, 1)} disabled={s === "Won"} aria-label="Move forward">
                          →
                        </button>
                      </div>
                    </article>
                  ))}
                  {col.length === 0 && <Empty>No deals</Empty>}
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === "Lead drafts" && <LeadDrafts />}

      {tab === "Leads" && (
        <Card>
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Company</th>
                <th>Source</th>
                <th>Owner</th>
                <th>Created</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sl.map((l) => (
                <tr key={l.id}>
                  <td>
                    <b className="fxw-strong">{l.org}</b>
                    <div className="fxw-sub">
                      {l.contact} · {l.note}
                    </div>
                  </td>
                  <td>
                    <CoTag co={l.co} />
                  </td>
                  <td>{l.source}</td>
                  <td>
                    <select
                      className="fxw-select"
                      value={l.owner ?? ""}
                      onChange={(e) => {
                        const v = e.target.value || null;
                        setLeads((x) => x.map((y) => (y.id === l.id ? { ...y, owner: v } : y)));
                        log({ actor: me, action: `Assigned ${l.org} to ${firstName(v)}`, accessed: "CRM · leads", changed: "Lead owner", approval: "User action" });
                      }}
                      aria-label={`Owner for ${l.org}`}
                    >
                      <option value="">Unassigned</option>
                      {D.people.filter((f) => f.kind === "founder" || f.id === l.owner).map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{l.created}</td>
                  <td className="num">
                    <button
                      type="button"
                      className="fxw-btn fxw-btn--xs"
                      onClick={() => {
                        setDeals((x) => [...x, { id: `d-${l.id}`, company: l.org, contact: l.contact, value: 0, service: l.co === "flexilab" ? "Test infrastructure" : "Robot health monitoring", owner: l.owner ?? D.people[0]?.id ?? "", stage: "Discovery", next: "Discovery call", co: l.co, idle: 0, close: "Apr" }]);
                        setLeads((x) => x.filter((y) => y.id !== l.id));
                        log({ actor: me, action: `Converted ${l.org} to opportunity`, accessed: "CRM", changed: "Lead → opportunity", approval: "User action" });
                        notify(`${l.org} moved to Discovery`);
                      }}
                    >
                      Convert
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sl.length === 0 && <Empty>No open leads.</Empty>}
        </Card>
      )}

      {tab === "Organizations" && (
        <Card>
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Type</th>
                <th>Owned by</th>
                <th>Contacts</th>
                <th>Last touch</th>
              </tr>
            </thead>
            <tbody>
              {orgs
                .filter((o) => D.inScope(scope, o.co))
                .map((o) => (
                  <tr key={o.name}>
                    <td className="fxw-strong">{o.name}</td>
                    <td>
                      <Pill s={o.type} />
                    </td>
                    <td>
                      <CoTag co={o.co} />
                    </td>
                    <td>{o.contacts.join(", ")}</td>
                    <td>{o.lastTouch}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "Proposals & pilots" && (
        <div className="fxw-cards2">
          <Card title="Proposals & quotations">
            <table className="fxw-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Opportunity</th>
                  <th>Expires</th>
                  <th>Status</th>
                  <th className="num">Value</th>
                </tr>
              </thead>
              <tbody>
                {D.proposals.map((p) => (
                  <tr key={p.id}>
                    <td className="mono">{p.id}</td>
                    <td>{p.deal}</td>
                    <td className="">{p.expires}</td>
                    <td>
                      <Pill s={p.status} />
                    </td>
                    <td className="num">{D.eur(p.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card title="Pilots & proofs of concept">
            <div className="fxw-stack fxw-stack--sm">
              {D.pilots.map((p) => (
                <div key={p.deal} className="fxw-pilot">
                  <b>{p.deal}</b>
                  <span className="fxw-sub">
                    {p.scope} · {p.start} → {p.end}
                  </span>
                  <ul>
                    {p.criteria.map((c) => (
                      <li key={c.c} data-ok={c.ok}>
                        <Ico name={c.ok ? "check" : "clock"} size={13} /> {c.c}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "Forecast" && (
        <Card title="Revenue forecast · weighted by stage">
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Opportunity</th>
                <th>Company</th>
                <th>Stage</th>
                <th>Close</th>
                <th className="num">Value</th>
                <th className="num">Probability</th>
                <th className="num">Weighted</th>
              </tr>
            </thead>
            <tbody>
              {sd.map((d) => (
                <tr key={d.id}>
                  <td>{d.company}</td>
                  <td>
                    <CoTag co={d.co} />
                  </td>
                  <td>{d.stage}</td>
                  <td>{d.close}</td>
                  <td className="num">{D.eur(d.value)}</td>
                  <td className="num">{Math.round(D.stageProb[d.stage] * 100)}%</td>
                  <td className="num fxw-strong">{D.eur(d.value * D.stageProb[d.stage])}</td>
                </tr>
              ))}
              <tr className="fxw-total">
                <td colSpan={6}>Total weighted</td>
                <td className="num">{D.eur(sd.reduce((n, d) => n + d.value * D.stageProb[d.stage], 0))}</td>
              </tr>
            </tbody>
          </table>
        </Card>
      )}

      {deal && (
        <div className="fxw-drawer" role="dialog" aria-label={deal.company}>
          <button type="button" className="fxw-drawer__scrim" aria-label="Close" onClick={() => setSel(null)} />
          <aside className="fxw-drawer__panel">
            <header>
              <div>
                <CoTag co={deal.co} />
                <h2>{deal.company}</h2>
                <span className="fxw-sub">
                  {deal.contact} · owner {firstName(deal.owner)} · {deal.stage}
                </span>
              </div>
              <button type="button" className="fxw-icon" aria-label="Close" onClick={() => setSel(null)}>
                <Ico name="x" />
              </button>
            </header>
            <div className="fxw-health-grid">
              <div>
                <span>Value</span>
                <b>{D.eur(deal.value)}</b>
              </div>
              <div>
                <span>Weighted</span>
                <b>{D.eur(deal.value * D.stageProb[deal.stage])}</b>
              </div>
              <div>
                <span>Service</span>
                <b className="fxw-sm">{deal.service}</b>
              </div>
              <div>
                <span>Next step</span>
                <b className="fxw-sm">{deal.next}</b>
              </div>
            </div>
            {(deal.stage === "Won" || deal.stage === "Pilot") && (
              <button
                type="button"
                className="fx-btn fx-btn--cream fx-btn--small"
                onClick={() => {
                  setSel(null);
                  openCreate("project", { deal: deal.id });
                }}
              >
                <Ico name="spark" size={14} /> Onboard as project
              </button>
            )}
            <Label>Meeting & communication history</Label>
            <ul className="fxw-list">
              {D.mails
                .filter((m) => m.deal === deal.company)
                .map((m) => (
                  <li key={m.id} className="fxw-hist">
                    <AppBadge app="outlook" size={18} />
                    <div>
                      <b>{m.subject}</b>
                      <span>
                        {m.from} · {m.time}
                      </span>
                    </div>
                  </li>
                ))}
              {D.events
                .filter((e) => e.who === deal.company)
                .map((e) => (
                  <li key={e.id} className="fxw-hist">
                    <AppBadge app="calendar" size={18} />
                    <div>
                      <b>{e.title}</b>
                      <span>
                        {D.weekDays[e.day]} · {e.past ? "notes available" : "upcoming"}
                      </span>
                    </div>
                  </li>
                ))}
              {docs
                .filter((f) => f.linked === deal.company || f.linked?.startsWith(deal.company.split(" ")[0]))
                .map((f) => (
                  <li key={f.name} className="fxw-hist">
                    <AppBadge app="onedrive" size={18} />
                    <div>
                      <b>{f.name}</b>
                      <span>{f.summary}</span>
                    </div>
                  </li>
                ))}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}
