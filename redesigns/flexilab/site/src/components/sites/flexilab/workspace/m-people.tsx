"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import * as D from "./data";
import { useOS } from "./store";
import { AppBadge, Card, Empty, CoTag, Ico, Label, Pill, Tabs } from "./ui";

const TABS = ["Founders", "Equity & vesting", "Team & contractors"] as const;
const status = { available: "Available", meeting: "In a Teams meeting", away: "Away", focus: "Focusing" };

export function People() {
  const { me, scope, request, approvals } = useOS();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Founders");
  const [who, setWho] = useState("");
  const [pct, setPct] = useState("0.25");
  const cos = (["flexilab", "afterwave"] as const).filter((c) => scope === "all" || scope === c || scope === "shared");
  const equityPending = approvals.filter((a) => a.kind === "Equity" && a.status === "pending");

  return (
    <div className="fxw-stack">
      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === "Founders" && !D.founders.length && (
        <Card>
          <Empty>No founders recorded yet. People come from your Microsoft 365 directory; mark founders and their equity in the database.</Empty>
        </Card>
      )}
      {tab === "Founders" && (
        <div className="fxw-cards3">
          {D.founders.map((p) => (
            <Card key={p.id}>
              <div className="fxw-person__top">
                <img src={p.img} alt={p.name} />
                <div>
                  <b>{p.name}</b>
                  <span>{p.role}</span>
                  <em data-s={p.status}>
                    <i /> {status[p.status]}
                  </em>
                </div>
              </div>
              <Label>Responsibilities</Label>
              <ul className="fxw-bullets">
                {p.owns?.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <Label>Decision authority</Label>
              <p className="fxw-muted">{p.authority}</p>
              <div className="fxw-row">
                <span>Workload this week</span>
                <span>{p.load}%</span>
              </div>
              <div className="fxw-progress">
                <div style={{ width: `${p.load}%` }} data-high={p.load > 85} />
              </div>
              <div className="fxw-row fxw-row--foot">
                <span>{p.leave ? `Leave ${p.leave}` : "No leave booked"}</span>
                <span className="fxw-person__actions">
                  <AppBadge app="teams" size={18} />
                  <AppBadge app="outlook" size={18} />
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "Equity & vesting" && (
        <div className="fxw-stack">
          <div className="fxw-cards2">
            {cos.map((c) => {
              const t = D.capTables[c];
              const total = t.reduce((n, x) => n + x.shares, 0);
              return (
                <Card key={c} title={`${D.companies[c].name} · cap table`} action={<CoTag co={c} />}>
                  <div className="fxw-capbar">
                    {t.map((x, i) => (
                      <i key={x.holder} style={{ width: `${(x.shares / total) * 100}%`, opacity: 1 - i * 0.2 }} title={x.holder} />
                    ))}
                  </div>
                  <table className="fxw-table">
                    <thead>
                      <tr>
                        <th>Holder</th>
                        <th>Class</th>
                        <th className="num">Shares</th>
                        <th className="num">Fully diluted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.map((x) => (
                        <tr key={x.holder}>
                          <td>{x.holder}</td>
                          <td>{x.kind}</td>
                          <td className="num">{x.shares.toLocaleString("en-US")}</td>
                          <td className="num">{((x.shares / total) * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              );
            })}
          </div>

          <Card title="Vesting schedules · 4 years, 1-year cliff" action={<span className="fxw-sub">Calculated as of {D.TODAY.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>}>
            <table className="fxw-table">
              <thead>
                <tr>
                  <th>Founder</th>
                  <th>Company</th>
                  <th>Start</th>
                  <th>Cliff</th>
                  <th>Vested</th>
                  <th className="num">Shares vested</th>
                </tr>
              </thead>
              <tbody>
                {D.grants
                  .filter((g) => cos.includes(g.co as "flexilab" | "afterwave"))
                  .map((g) => {
                    const v = D.vestStatus(g.start, g.shares);
                    return (
                      <tr key={g.who + g.co}>
                        <td>{D.byId(g.who).name}</td>
                        <td>
                          <CoTag co={g.co} />
                        </td>
                        <td>{g.start}</td>
                        <td>{v.cliffIn ? <span className="fxw-bad">in {v.cliffIn} mo</span> : <Pill s="Paid">Passed</Pill>}</td>
                        <td>
                          <span className="fxw-health">
                            <i style={{ width: `${(v.vested / g.shares) * 100}%` }} />
                          </span>
                          {Math.round((v.vested / g.shares) * 100)}%
                        </td>
                        <td className="num">
                          {v.vested.toLocaleString("en-US")} / {g.shares.toLocaleString("en-US")}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </Card>

          <div className="fxw-cards2">
            <Card title="Propose an equity change">
              <p className="fxw-muted">Equity changes need formal approval from all three founders and are kept in an audit history that can&apos;t be edited.</p>
              <form
                className="fxw-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  request({ title: `Grant ${who} ${pct}% Afterwave options`, kind: "Equity", by: me, co: "afterwave", level: 4, detail: "4-year vesting, 1-year cliff. Requires all three founders.", evidence: ["Option pool: 10%", "Founders' agreement §7"] });
                }}
              >
                <label>
                  <span>Recipient</span>
                  <select className="fxw-select" value={who} onChange={(e) => setWho(e.target.value)}>
                    {D.people
                      .filter((p) => p.kind !== "founder")
                      .map((p) => (
                        <option key={p.id}>{p.name}</option>
                      ))}
                  </select>
                </label>
                <label>
                  <span>Options (% fully diluted)</span>
                  <input className="fxw-input" value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" />
                </label>
                <button type="submit" className="fx-btn fx-btn--cream fx-btn--small">
                  Send for founder approval
                </button>
              </form>
              {equityPending.length > 0 && <p className="fxw-sub">{equityPending.length} equity change(s) awaiting approval in Decisions.</p>}
            </Card>
            <Card title="Equity history" action={<span className="fxw-sub"><Ico name="lock" size={12} /> Immutable</span>}>
              <ol className="fxw-timeline">
                {approvals.filter((a) => a.kind === "Equity" && a.status !== "pending").map((a) => ({ d: "", e: `${a.title} · ${a.status}`, by: a.by })).map((h) => (
                  <li key={h.d} data-done>
                    <i />
                    <b>{h.e}</b>
                    <span>
                      {h.d} · approved by {h.by}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      )}

      {tab === "Team & contractors" && (
        <Card>
          <table className="fxw-table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Role</th>
                <th>Company</th>
                <th>Type</th>
                <th>Compensation</th>
                <th>Leave</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {D.people
                .filter((p) => D.inScope(scope, p.co))
                .map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="fxw-owner">
                        <img className="fxw-av" src={p.img} alt="" width={24} height={24} /> {p.name}
                      </span>
                    </td>
                    <td>{p.role}</td>
                    <td>
                      <CoTag co={p.co} />
                    </td>
                    <td>
                      <Pill s={p.kind} />
                    </td>
                    <td className="fxw-sub">
                      <Ico name="lock" size={12} /> Founders only
                    </td>
                    <td>{p.leave ?? "—"}</td>
                    <td>{status[p.status]}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
