"use client";

import { useState } from "react";
import * as D from "./data";
import { runway } from "./m-home";
import { useOS } from "./store";
import { Card, CoTag, Empty, Ico, Kpi, Label, Pill, Tabs } from "./ui";

const TABS = ["Finance", "Accounting", "Procurement", "Contracts", "Assets", "Intercompany", "Reporting"] as const;
type Tab = (typeof TABS)[number];

export function Erp() {
  const { scope, focus, ic, pos, assets, approvals, request, log, notify, openCreate, projects } = useOS();
  const [tab, setTab] = useState<Tab>(TABS.includes(focus as Tab) ? (focus as Tab) : "Finance");
  const [cats, setCats] = useState<Record<string, string>>({});
  const cos = (["flexilab", "afterwave"] as const).filter((c) => scope === "all" || scope === c);
  const sc = (co: D.Co) => D.inScope(scope, co);
  const cash = cos.reduce((n, c) => n + D.finance[c].cash, 0);
  const ar = D.invoices.filter((i) => sc(i.co) && (i.status === "Sent" || i.status === "Overdue"));
  const icPending = ic.filter((x) => x.status === "Pending approval");
  const hasPending = (needle: string) => approvals.some((a) => a.status === "pending" && a.title.includes(needle));

  const financeFlags = [
    ...D.invoices.filter((i) => sc(i.co) && i.status === "Overdue").map((i) => ({ k: "Unpaid invoice", t: `${i.no} · ${i.client} · ${D.eurFull(i.amount)} (due ${i.due})`, co: i.co })),
    ...D.bills.filter((b) => sc(b.co) && b.recurring).map((b) => ({ k: "Recurring payment", t: `${b.vendor} · ${D.eurFull(b.amount)} on ${b.due}`, co: b.co })),
    ...D.bills.filter((b) => sc(b.co) && b.flag && b.category).map((b) => ({ k: "Unexpected spend", t: `${b.vendor} ${b.flag}`, co: b.co })),
    ...(sc("afterwave") ? [{ k: "Runway change", t: "Afterwave runway 13.1 → 11.2 months after December hires", co: "afterwave" as D.Co }] : []),
    ...D.bills.filter((b) => sc(b.co) && !b.category && !cats[b.id]).map((b) => ({ k: "Needs classification", t: `${b.vendor} · ${D.eurFull(b.amount)}`, co: b.co })),
    ...(scope === "all" || scope === "shared" ? icPending.map((x) => ({ k: "Intercompany approval", t: `${x.id} · ${D.eurFull(x.amount)}`, co: "shared" as D.Co })) : []),
  ];

  return (
    <div className="fxw-stack">
      <div className="fxw-kpis">
        <Kpi k={scope === "all" ? "Cash · both companies" : "Cash"} v={D.eur(cash)} d={cos.map((c) => `${D.companies[c].name} ${D.eur(D.finance[c].cash)}`).join(" · ") || "Shared has no bank account"} />
        <Kpi k="Monthly burn" v={D.eur(cos.reduce((n, c) => n + D.finance[c].burn, 0))} d="Net of revenue, 3-month average" />
        <Kpi k="Receivables" v={D.eur(ar.reduce((n, i) => n + i.amount, 0))} d={`${ar.filter((i) => i.status === "Overdue").length} overdue`} tone={ar.some((i) => i.status === "Overdue") ? "bad" : undefined} />
        <Kpi k="Shortest runway" v={cos.length ? `${Math.min(...cos.map(runway)).toFixed(1)} mo` : "—"} d={cos.length ? cos.map((c) => `${D.companies[c].name} ${runway(c).toFixed(1)}`).join(" · ") : ""} />
      </div>

      <Card title="Finance agent · items needing attention" action={<span className="fxw-sub">Ran 08:00 · drafts only, never moves money</span>}>
        <ul className="fxw-flags">
          {financeFlags.map((f, i) => (
            <li key={i}>
              <span className="mono">{f.k}</span>
              <p>{f.t}</p>
              <CoTag co={f.co} />
            </li>
          ))}
          {financeFlags.length === 0 && <Empty>Nothing needs attention.</Empty>}
        </ul>
      </Card>

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "Finance" && (
        <div className="fxw-cards2">
          {cos.map((c) => {
            const f = D.finance[c];
            const max = Math.max(...f.rev, ...f.cost);
            return (
              <Card key={c} title={`${D.companies[c].name} · revenue vs costs (€k)`} action={<CoTag co={c} />}>
                <div className="fxw-dual">
                  {D.months.map((m, i) => (
                    <div key={m} className="fxw-dual__col">
                      <div className="fxw-dual__bars">
                        <i style={{ height: `${(f.rev[i] / max) * 100}%` }} title={`Revenue €${f.rev[i]}k`} />
                        <i data-cost style={{ height: `${(f.cost[i] / max) * 100}%` }} title={`Costs €${f.cost[i]}k`} />
                      </div>
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
                <div className="fxw-legend">
                  <span data-kind="internal">Revenue</span>
                  <span data-kind="client">Costs</span>
                </div>
                <div className="fxw-health-grid">
                  <div>
                    <span>Cash</span>
                    <b>{D.eur(f.cash)}</b>
                  </div>
                  <div>
                    <span>Burn</span>
                    <b>{D.eur(f.burn)}/mo</b>
                  </div>
                  <div data-tone={runway(c) < 12 ? "bad" : undefined}>
                    <span>Runway</span>
                    <b>{runway(c).toFixed(1)} mo</b>
                  </div>
                  <div>
                    <span>Dec margin</span>
                    <b>{Math.round(((f.rev[5] - f.cost[5]) / f.rev[5]) * 100)}%</b>
                  </div>
                </div>
              </Card>
            );
          })}
          {cos.length === 0 && (
            <Card>
              <Empty>Shared records carry no cash. Switch to a company or open Intercompany.</Empty>
            </Card>
          )}
        </div>
      )}

      {tab === "Accounting" && (
        <div className="fxw-stack">
          <Card title="Invoices · receivable">
            <table className="fxw-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Client</th>
                  <th>Company</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {D.invoices
                  .filter((i) => sc(i.co))
                  .map((i) => (
                    <tr key={i.no}>
                      <td className="mono">{i.no}</td>
                      <td>{i.client}</td>
                      <td>
                        <CoTag co={i.co} />
                      </td>
                      <td>{i.due}</td>
                      <td>
                        <Pill s={i.status} />
                      </td>
                      <td className="num">{D.eurFull(i.amount)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </Card>
          <Card title="Bills & card spend · payable" action={<span className="fxw-sub">Exports to the accounting system nightly</span>}>
            <table className="fxw-table">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Company</th>
                  <th>Category</th>
                  <th>Due</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {D.bills
                  .filter((b) => sc(b.co))
                  .map((b) => (
                    <tr key={b.id}>
                      <td>
                        {b.vendor}
                        {b.flag && <div className="fxw-sub fxw-bad">{b.flag}</div>}
                      </td>
                      <td>
                        <CoTag co={b.co} />
                      </td>
                      <td>
                        {b.category ?? (
                          <select
                            className="fxw-select"
                            value={cats[b.id] ?? ""}
                            aria-label={`Category for ${b.vendor}`}
                            onChange={(e) => {
                              setCats((c) => ({ ...c, [b.id]: e.target.value }));
                              log({ actor: "Ahmed El Shazly", action: `Classified ${b.vendor} as ${e.target.value}`, accessed: "ERP · bills", changed: "Expense category", approval: "User action" });
                            }}
                          >
                            <option value="">Suggested: {b.vendor.includes("Lufthansa") ? "Travel" : "Lab supplies"}</option>
                            {["Travel", "Lab supplies", "Software", "Hardware", "Marketing"].map((o) => (
                              <option key={o}>{o}</option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td>{b.due}</td>
                      <td className="num">{D.eurFull(b.amount)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === "Procurement" && (
        <Card title="Purchase orders">
          <table className="fxw-table">
            <thead>
              <tr>
                <th>PO</th>
                <th>Vendor</th>
                <th>Item</th>
                <th>Company</th>
                <th>Status</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {pos
                .filter((p) => sc(p.co))
                .map((p) => (
                  <tr key={p.po}>
                    <td className="mono">{p.po}</td>
                    <td>{p.vendor}</td>
                    <td>{p.item}</td>
                    <td>
                      <CoTag co={p.co} />
                    </td>
                    <td>
                      {p.status === "Quote received" && !hasPending(p.po) ? (
                        <button
                          type="button"
                          className="fxw-btn fxw-btn--xs"
                          onClick={() => request({ title: `Approve ${p.po} · ${p.vendor} (${D.eurFull(p.amount)})`, kind: "Spend", by: "Ahmed El Shazly", co: p.co, level: 4, detail: p.item, evidence: ["Vendor quote"] })}
                        >
                          Request approval
                        </button>
                      ) : p.status === "Received" ? (
                        <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => openCreate("asset", { po: p.po, name: p.item, co: p.co, cost: String(p.amount), kind: "Test equipment" })}>
                          <Ico name="plus" size={12} /> Add to assets
                        </button>
                      ) : (
                        <Pill s={hasPending(p.po) ? "Awaiting approval" : p.status} />
                      )}
                    </td>
                    <td className="num">{D.eurFull(p.amount)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "Contracts" && (
        <Card title="Agreements, renewals & obligations">
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Agreement</th>
                <th>Counterparty</th>
                <th>Company</th>
                <th>Renewal</th>
                <th>Obligation</th>
                <th className="num">Value</th>
              </tr>
            </thead>
            <tbody>
              {D.contracts
                .filter((c) => sc(c.co))
                .map((c) => (
                  <tr key={c.name}>
                    <td className="fxw-strong">{c.name}</td>
                    <td>{c.party}</td>
                    <td>
                      <CoTag co={c.co} />
                    </td>
                    <td className={c.daysLeft > 0 && c.daysLeft < 60 ? "fxw-bad" : ""}>
                      {c.renewal}
                      {c.daysLeft > 0 && c.daysLeft < 60 && <div className="fxw-sub">{c.daysLeft} days</div>}
                    </td>
                    <td>{c.obligation}</td>
                    <td className="num">{c.value ? D.eur(c.value) : "—"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "Assets" && (
        <Card
          title="Asset register · hardware, equipment, software & cloud"
          action={
            <button type="button" className="fx-btn fx-btn--cream fx-btn--small" onClick={() => openCreate("asset")}>
              <Ico name="plus" size={12} /> Add asset
            </button>
          }
        >
          <table className="fxw-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Asset</th>
                <th>Type</th>
                <th>Company</th>
                <th>Assigned / location</th>
                <th>Renews</th>
                <th className="num">Cost</th>
              </tr>
            </thead>
            <tbody>
              {assets
                .filter((a) => sc(a.co))
                .map((a) => (
                  <tr key={a.id}>
                    <td className="mono">{a.id}</td>
                    <td>
                      <span className="fxw-strong">{a.name}</span>
                      {(a.serial || a.source || a.project) && (
                        <div className="fxw-sub">
                          {[a.serial && `S/N ${a.serial}`, a.source && `from ${a.source}`, a.project && projects.find((x) => x.id === a.project)?.name].filter(Boolean).join(" · ")}
                        </div>
                      )}
                    </td>
                    <td>
                      <Pill s={a.kind} />
                    </td>
                    <td>
                      <CoTag co={a.co} />
                    </td>
                    <td>{[a.holder && D.byId(a.holder).name, a.location].filter(Boolean).join(" · ") || "—"}</td>
                    <td>{a.renews}</td>
                    <td className="num">{D.eurFull(a.cost)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "Intercompany" && (
        <div className="fxw-stack">
          <Card>
            <div className="fxw-icflow">
              <div>
                <CoTag co="flexilab" />
                <b>Flexilab</b>
                <span>Provides engineering services</span>
              </div>
              <div className="fxw-icflow__arrow">
                <span className="mono">Cost + 12% · monthly</span>
                <Ico name="arrow" size={20} />
                <span className="mono">Dec pending {D.eur(icPending.filter((x) => x.from === "flexilab").reduce((n, x) => n + x.amount, 0))}</span>
              </div>
              <div>
                <CoTag co="afterwave" />
                <b>Afterwave</b>
                <span>Customer-facing assurance</span>
              </div>
            </div>
          </Card>
          <Card title="Intercompany ledger" action={<span className="fxw-sub">Eliminated in consolidated reporting</span>}>
            <table className="fxw-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Direction</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {ic.map((x) => (
                  <tr key={x.id}>
                    <td className="mono">{x.id}</td>
                    <td>
                      {D.companies[x.from].name} → {D.companies[x.to].name}
                    </td>
                    <td>{x.desc}</td>
                    <td>
                      {x.status === "Pending approval" && !hasPending(x.id) ? (
                        <button
                          type="button"
                          className="fxw-btn fxw-btn--xs"
                          onClick={() => {
                            request({ title: `Approve intercompany invoice ${x.id} (${D.eurFull(x.amount)})`, kind: "Intercompany", by: "Ahmed El Shazly", co: "shared", level: 4, detail: x.desc, evidence: ["Intercompany services agreement §3"] });
                            notify("Sent for approval");
                          }}
                        >
                          Send for approval
                        </button>
                      ) : (
                        <Pill s={x.status} />
                      )}
                    </td>
                    <td className="num">{D.eurFull(x.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === "Reporting" && <Reporting />}
    </div>
  );
}

function Reporting() {
  const fl = D.finance.flexilab;
  const aw = D.finance.afterwave;
  const sum = (a: number[]) => a.reduce((n, x) => n + x, 0);
  const elim = 21.3 + 2.1 + 23.2;
  const rows = [
    { k: "Revenue (6 mo)", f: sum(fl.rev), a: sum(aw.rev), e: -elim },
    { k: "Costs (6 mo)", f: sum(fl.cost), a: sum(aw.cost), e: -elim },
  ];
  return (
    <Card title="Profitability · Jul–Dec (€k)">
      <table className="fxw-table">
        <thead>
          <tr>
            <th />
            <th className="num">Flexilab</th>
            <th className="num">Afterwave</th>
            <th className="num">Intercompany elimination</th>
            <th className="num">Consolidated</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k}>
              <td>{r.k}</td>
              <td className="num">{r.f.toFixed(0)}</td>
              <td className="num">{r.a.toFixed(0)}</td>
              <td className="num fxw-sub">{r.e.toFixed(1)}</td>
              <td className="num fxw-strong">{(r.f + r.a + r.e).toFixed(0)}</td>
            </tr>
          ))}
          <tr className="fxw-total">
            <td>Operating result</td>
            <td className="num">{(sum(fl.rev) - sum(fl.cost)).toFixed(0)}</td>
            <td className="num">{(sum(aw.rev) - sum(aw.cost)).toFixed(0)}</td>
            <td className="num">0</td>
            <td className="num">{(sum(fl.rev) + sum(aw.rev) - sum(fl.cost) - sum(aw.cost)).toFixed(0)}</td>
          </tr>
        </tbody>
      </table>
      <p className="fxw-note">
        <Label>Note</Label> Posted entries are immutable. Corrections appear as adjustments. Figures sync from the accounting system; the ledger is not rebuilt here.
      </p>
    </Card>
  );
}
