"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import * as D from "./data";
import { useOS, type Creatable } from "./store";
import { AppBadge, CoTag, Ico, Label } from "./ui";

const titles: Record<Creatable, string> = {
  project: "New project",
  deal: "New opportunity",
  lead: "New lead",
  org: "New organization",
  asset: "Add asset",
  task: "New task",
};

/* ---------- small form primitives ---------- */
function F({ label, children, wide, hint }: { label: string; children: ReactNode; wide?: boolean; hint?: ReactNode }) {
  return (
    <label className="fxw-field" data-wide={wide}>
      <span>{label}</span>
      {children}
      {hint && <em>{hint}</em>}
    </label>
  );
}
function CoPicker({ value, onChange, allowShared = true }: { value: D.Co; onChange: (c: D.Co) => void; allowShared?: boolean }) {
  return (
    <div className="fxw-copick" role="radiogroup" aria-label="Owning company">
      {(["afterwave", "flexilab", "shared"] as const)
        .filter((c) => allowShared || c !== "shared")
        .map((c) => (
          <button key={c} type="button" role="radio" aria-checked={value === c} data-active={value === c} onClick={() => onChange(c)}>
            <CoTag co={c} />
            <span>{D.companies[c].tag}</span>
          </button>
        ))}
    </div>
  );
}
function PersonSelect({ value, onChange, allowNone }: { value: string; onChange: (v: string) => void; allowNone?: boolean }) {
  return (
    <select className="fxw-select" value={value} onChange={(e) => onChange(e.target.value)}>
      {allowNone && <option value="">Unassigned</option>}
      {D.people.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}

export function CreateModal() {
  const { create, closeCreate } = useOS();
  if (!create) return null;
  return (
    <div className="fxw-modal" role="dialog" aria-label={titles[create.kind]}>
      <button type="button" className="fxw-ask__scrim" aria-label="Close" onClick={closeCreate} />
      <div className="fxw-modal__panel" data-wide={create.kind === "project"}>
        <header className="fxw-modal__head">
          <div>
            <Label>Company OS</Label>
            <h2>{titles[create.kind]}</h2>
          </div>
          <button type="button" className="fxw-icon" aria-label="Close" onClick={closeCreate}>
            <Ico name="x" />
          </button>
        </header>
        {create.kind === "project" && <ProjectWizard preset={create.preset} />}
        {create.kind === "deal" && <DealForm preset={create.preset} />}
        {create.kind === "lead" && <LeadForm />}
        {create.kind === "org" && <OrgForm />}
        {create.kind === "asset" && <AssetForm preset={create.preset} />}
        {create.kind === "task" && <TaskForm preset={create.preset} />}
      </div>
    </div>
  );
}

/* ================= Project onboarding ================= */
type Prov = { label: string; call: string; state: "wait" | "run" | "done" };

function ProjectWizard({ preset }: { preset?: Record<string, string> }) {
  const { orgs, deals, projects, setProjects, setChans, setDocs, setTasks, setOrgs, setDeals, log, go, closeCreate, scope } = useOS();
  const fromDeal = deals.find((d) => d.id === preset?.deal);
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    name: fromDeal ? `${fromDeal.company.split(" ")[0]} ${fromDeal.service.toLowerCase()}` : "",
    co: (fromDeal?.co ?? (scope === "all" ? "afterwave" : scope)) as D.Co,
    customer: fromDeal?.company ?? "",
    newCustomer: "",
    service: (fromDeal?.service ?? "Robot health monitoring") as string,
    pm: fromDeal?.owner ?? "lena",
    start: "2027-01-11",
    end: "2027-03-26",
    budget: fromDeal ? String(Math.round(fromDeal.value * 0.6)) : "40000",
    revenue: fromDeal ? String(fromDeal.value) : "",
    deal: fromDeal?.id ?? "",
  });
  const [team, setTeam] = useState<string[]>(fromDeal ? [fromDeal.owner, "ismail"] : ["ismail"]);
  const [miles, setMiles] = useState<string[]>(D.milestoneTemplates[f.service]);
  const [conn, setConn] = useState({
    teamsMode: "new" as "new" | "link" | "none",
    channel: "",
    linkChannel: "eng",
    driveMode: "new" as "new" | "link" | "none",
    subfolders: true,
    share: true,
    pinTab: true,
    welcome: true,
    brief: true,
    kickoff: true,
  });
  const [prov, setProv] = useState<Prov[] | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  const customer = f.customer === "__new" ? f.newCustomer.trim() : f.customer;
  const channelName = conn.channel || (customer ? `${customer.split(" ")[0]} · ${f.service === "Internal" ? f.name : f.service.split(" ")[0].toLowerCase()}` : "");
  const folderPath = `${D.companies[f.co].name} › ${f.service === "Internal" ? "Internal" : "Customers"} › ${customer || "…"} › ${f.name || "…"}`;
  const team3 = Array.from(new Set([f.pm, ...team]));
  const set = (k: keyof typeof f, v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    if (k === "service") setMiles(D.milestoneTemplates[v]);
  };
  const valid0 = f.name.trim() && customer && f.pm;

  const plan: Prov[] = useMemo(() => {
    const p: Prov[] = [{ label: "Create project record", call: `POST /api/projects · owner=${f.co}`, state: "wait" }];
    if (f.customer === "__new") p.push({ label: `Create organization “${customer}” in CRM`, call: "POST /api/crm/organizations", state: "wait" });
    if (conn.teamsMode === "new") {
      p.push({ label: `Create Teams channel # ${channelName}`, call: `POST /teams/{${D.teamsTeams[f.co]}}/channels`, state: "wait" });
      p.push({ label: `Add ${team3.length} members to the channel`, call: "POST /teams/{id}/channels/{id}/members", state: "wait" });
    } else if (conn.teamsMode === "link") p.push({ label: "Link existing Teams channel", call: "GET /teams/{id}/channels/{id}", state: "wait" });
    if (conn.driveMode === "new") {
      p.push({ label: `Create OneDrive folder ${folderPath}`, call: "POST /drives/{id}/items/{parent}/children", state: "wait" });
      if (conn.subfolders) p.push({ label: `Create ${D.folderTemplate.length} subfolders from template`, call: "POST /drives/{id}/items/{folder}/children ×5", state: "wait" });
      if (conn.share) p.push({ label: "Share folder with project members", call: "POST /drives/{id}/items/{folder}/invite", state: "wait" });
    } else if (conn.driveMode === "link") p.push({ label: "Link existing OneDrive folder", call: "GET /drives/{id}/items/{folder}", state: "wait" });
    if (conn.pinTab && conn.teamsMode !== "none" && conn.driveMode !== "none") p.push({ label: "Pin the folder as a tab in the channel", call: "POST /teams/{id}/channels/{id}/tabs", state: "wait" });
    if (conn.brief) p.push({ label: "Generate project brief from template", call: "PUT /drives/{id}/items/{folder}:/Project brief.docx:/content", state: "wait" });
    if (conn.welcome && conn.teamsMode === "new") p.push({ label: "Post welcome message with links", call: "POST /teams/{id}/channels/{id}/messages", state: "wait" });
    if (conn.kickoff) p.push({ label: "Draft kick-off meeting with Teams link", call: "POST /me/events (draft, not sent)", state: "wait" });
    p.push({ label: `Create ${miles.length} milestones and set up tasks`, call: "POST /api/projects/{id}/milestones", state: "wait" });
    p.push({ label: "Write audit entry", call: "POST /api/audit", state: "wait" });
    return p;
  }, [f, customer, conn, channelName, folderPath, team3.length, miles.length]);

  // Simulated provisioning run: each step completes in sequence.
  useEffect(() => {
    if (!prov) return;
    const i = prov.findIndex((s) => s.state !== "done");
    if (i === -1) return;
    const t = window.setTimeout(
      () => setProv((l) => l && l.map((s, j) => (j === i ? { ...s, state: s.state === "wait" ? "run" : "done" } : s))),
      prov[i].state === "wait" ? 60 : 380,
    );
    return () => window.clearTimeout(t);
  }, [prov]);
  const finished = prov !== null && prov.every((s) => s.state === "done");

  const commit = () => {
    const id = `p${Date.now()}`;
    const chanId = conn.teamsMode === "new" ? `c${id}` : conn.linkChannel;
    const chanName = conn.teamsMode === "new" ? channelName : conn.teamsMode === "link" ? (D.channels.find((c) => c.id === conn.linkChannel)?.name ?? "General") : "—";
    const fmt = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    setProjects((l) => [
      {
        id,
        name: f.name.trim(),
        co: f.co,
        customer,
        pm: f.pm,
        service: f.service,
        budget: Number(f.budget) || 0,
        spent: 0,
        revenue: Number(f.revenue) || 0,
        progress: 0,
        health: "On track",
        milestones: miles.map((m, i) => ({ name: m, due: i === 0 ? fmt(f.start) : i === miles.length - 1 ? fmt(f.end) : "TBC", done: false })),
        deliverables: [],
        risks: f.revenue ? [] : [{ text: "No signed contract value yet", level: "mid" }],
        channel: chanName,
        folder: conn.driveMode === "none" ? "—" : folderPath,
        team: team3,
        start: fmt(f.start),
        end: fmt(f.end),
        connections: { teams: conn.teamsMode !== "none", onedrive: conn.driveMode !== "none" },
      },
      ...l,
    ]);
    if (f.customer === "__new") setOrgs((l) => [{ name: customer, type: "Customer", co: f.co, contacts: [], lastTouch: "Today" }, ...l]);
    if (f.deal) setDeals((l) => l.map((d) => (d.id === f.deal ? { ...d, stage: "Won", next: "Project onboarded" } : d)));
    if (conn.teamsMode === "new")
      setChans((l) => [
        ...l,
        {
          id: chanId,
          name: channelName,
          unread: 0,
          co: f.co,
          msgs: conn.welcome
            ? [{ who: f.pm, text: `Welcome to # ${channelName}. Project files: ${folderPath}. Kick-off is being scheduled. Milestones and tasks live in Company OS → Projects.`, time: "Now" }]
            : [],
        },
      ]);
    if (conn.brief && conn.driveMode !== "none")
      setDocs((l) => [{ name: `Project brief — ${f.name.trim()}.docx`, type: "docx", modified: "Just now", by: f.pm, size: "42 KB", co: f.co, cat: f.service === "Internal" ? "Corporate" : "Customers", version: "v0.1", linked: f.name.trim(), summary: `Generated from template: scope, team (${team3.length}), ${miles.length} milestones, budget ${D.eur(Number(f.budget) || 0)}.`, ai: true }, ...l]);
    setTasks((l) => [
      ...(conn.kickoff ? [{ id: `t${id}k`, title: `Send kick-off invite for ${f.name.trim()}`, owner: f.pm, due: fmt(f.start), co: f.co, project: id, source: "Onboarding" }] : []),
      { id: `t${id}s`, title: "Confirm scope and success criteria with customer", owner: f.pm, due: fmt(f.start), co: f.co, project: id, source: "Onboarding" },
      ...l,
    ]);
    log({ actor: "Ahmed El Shazly", action: `Onboarded project ${f.name.trim()}`, accessed: "CRM, Teams, OneDrive (delegated)", changed: `Project, ${conn.teamsMode === "new" ? "Teams channel, " : ""}${conn.driveMode === "new" ? "OneDrive folder, " : ""}tasks`, approval: "User action" });
    setDoneId(id);
  };

  const steps = ["Basics", "Team & plan", "Connections", "Review"];

  if (prov)
    return (
      <div className="fxw-modal__body">
        <Label>{finished ? "Project ready" : "Setting up…"}</Label>
        <ol className="fxw-prov">
          {prov.map((s, i) => (
            <li key={i} data-state={s.state}>
              <i>{s.state === "done" ? <Ico name="check" size={12} /> : null}</i>
              <div>
                <b>{s.label}</b>
                <span className="mono">{s.call}</span>
              </div>
            </li>
          ))}
        </ol>
        {finished && doneId && (
          <div className="fxw-modal__foot">
            <span className="fxw-sub">Everything is linked. You can change the connections later from the project.</span>
            <button
              type="button"
              className="fx-btn fx-btn--cream fx-btn--small"
              onClick={() => {
                closeCreate();
                go("projects", doneId);
              }}
            >
              Open project
            </button>
          </div>
        )}
      </div>
    );

  return (
    <>
      <ol className="fxw-wsteps">
        {steps.map((s, i) => (
          <li key={s} data-state={i < step ? "done" : i === step ? "now" : "next"}>
            <span>{i < step ? <Ico name="check" size={11} /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <div className="fxw-modal__body">
        {step === 0 && (
          <div className="fxw-fields">
            <F label="Project name" wide>
              <input className="fxw-input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rhein cobot validation" autoFocus />
            </F>
            <F label="Owned by" wide>
              <CoPicker value={f.co} onChange={(c) => set("co", c)} />
            </F>
            <F label="Customer">
              <select className="fxw-select" value={f.customer} onChange={(e) => set("customer", e.target.value)}>
                <option value="">Select…</option>
                <option value="Internal">Internal (no customer)</option>
                {orgs
                  .filter((o) => o.type !== "Supplier")
                  .map((o) => (
                    <option key={o.name}>{o.name}</option>
                  ))}
                <option value="__new">+ New customer…</option>
              </select>
            </F>
            {f.customer === "__new" ? (
              <F label="New customer name">
                <input className="fxw-input" value={f.newCustomer} onChange={(e) => set("newCustomer", e.target.value)} />
              </F>
            ) : (
              <F label="From opportunity" hint="Marks it Won and copies value">
                <select
                  className="fxw-select"
                  value={f.deal}
                  onChange={(e) => {
                    const d = deals.find((x) => x.id === e.target.value);
                    setF((x) => ({ ...x, deal: e.target.value, ...(d ? { customer: d.company, co: d.co, service: d.service, revenue: String(d.value) } : {}) }));
                    if (d) setMiles(D.milestoneTemplates[d.service]);
                  }}
                >
                  <option value="">None</option>
                  {deals
                    .filter((d) => d.stage !== "Lead")
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.company} · {d.stage}
                      </option>
                    ))}
                </select>
              </F>
            )}
            <F label="Service">
              <select className="fxw-select" value={f.service} onChange={(e) => set("service", e.target.value)}>
                {D.services.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </F>
            <F label="Project manager">
              <PersonSelect value={f.pm} onChange={(v) => set("pm", v)} />
            </F>
            <F label="Start">
              <input className="fxw-input" type="date" value={f.start} onChange={(e) => set("start", e.target.value)} />
            </F>
            <F label="Target end">
              <input className="fxw-input" type="date" value={f.end} onChange={(e) => set("end", e.target.value)} />
            </F>
            <F label="Budget (€)">
              <input className="fxw-input" inputMode="numeric" value={f.budget} onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))} />
            </F>
            <F label="Contract revenue (€)" hint="Leave empty if not signed">
              <input className="fxw-input" inputMode="numeric" value={f.revenue} onChange={(e) => set("revenue", e.target.value.replace(/\D/g, ""))} />
            </F>
            {projects.some((p) => p.name.toLowerCase() === f.name.trim().toLowerCase()) && <p className="fxw-warn">A project with this name already exists.</p>}
          </div>
        )}

        {step === 1 && (
          <div className="fxw-cols2">
            <div>
              <Label>Project team</Label>
              <div className="fxw-people">
                {D.people.map((p) => (
                  <label key={p.id} className="fxw-pick" data-on={team3.includes(p.id)}>
                    <input
                      type="checkbox"
                      checked={team3.includes(p.id)}
                      disabled={p.id === f.pm}
                      onChange={(e) => setTeam((t) => (e.target.checked ? [...t, p.id] : t.filter((x) => x !== p.id)))}
                    />
                    <span>
                      <b>{p.name}</b>
                      <em>
                        {p.id === f.pm ? "Project manager" : p.role}
                        {p.co !== f.co && p.co !== "shared" ? ` · ${D.companies[p.co].name}` : ""}
                      </em>
                    </span>
                  </label>
                ))}
              </div>
              {team3.some((id) => D.byId(id).co !== f.co && D.byId(id).co !== "shared") && (
                <p className="fxw-note">
                  <Label>Intercompany</Label> Hours from the other company will be invoiced through the intercompany ledger.
                </p>
              )}
            </div>
            <div>
              <Label>Milestones · {f.service} template</Label>
              <ol className="fxw-miles">
                {miles.map((m, i) => (
                  <li key={i}>
                    <input className="fxw-input" value={m} onChange={(e) => setMiles((l) => l.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Milestone ${i + 1}`} />
                    <button type="button" className="fxw-icon" aria-label="Remove" onClick={() => setMiles((l) => l.filter((_, j) => j !== i))}>
                      <Ico name="x" size={14} />
                    </button>
                  </li>
                ))}
              </ol>
              <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => setMiles((l) => [...l, "New milestone"])}>
                <Ico name="plus" size={12} /> Add milestone
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fxw-stack">
            <section className="fxw-conn">
              <header>
                <AppBadge app="teams" size={28} />
                <div>
                  <b>Teams channel</b>
                  <span>Discussions and meetings stay linked to the project</span>
                </div>
              </header>
              <div className="fxw-radio fxw-radio--sm">
                {(
                  [
                    ["new", "Create automatically", `New channel in the “${D.teamsTeams[f.co]}” team, members added`],
                    ["link", "Link existing channel", "Use a channel you already have"],
                    ["none", "No channel", "Can be connected later"],
                  ] as const
                ).map(([k, t, d]) => (
                  <button key={k} type="button" data-active={conn.teamsMode === k} onClick={() => setConn((c) => ({ ...c, teamsMode: k }))}>
                    <i />
                    <b>{t}</b>
                    <span>{d}</span>
                  </button>
                ))}
              </div>
              {conn.teamsMode === "new" && (
                <F label="Channel name">
                  <input className="fxw-input" value={channelName} onChange={(e) => setConn((c) => ({ ...c, channel: e.target.value }))} />
                </F>
              )}
              {conn.teamsMode === "link" && (
                <F label="Channel">
                  <select className="fxw-select" value={conn.linkChannel} onChange={(e) => setConn((c) => ({ ...c, linkChannel: e.target.value }))}>
                    {D.channels.map((c) => (
                      <option key={c.id} value={c.id}>
                        # {c.name}
                      </option>
                    ))}
                  </select>
                </F>
              )}
            </section>

            <section className="fxw-conn">
              <header>
                <AppBadge app="onedrive" size={28} />
                <div>
                  <b>OneDrive folder</b>
                  <span>Technical files and deliverables in the company&apos;s folder structure</span>
                </div>
              </header>
              <div className="fxw-radio fxw-radio--sm">
                {(
                  [
                    ["new", "Create automatically", folderPath],
                    ["link", "Link existing folder", "Pick a folder in OneDrive"],
                    ["none", "No folder", "Can be connected later"],
                  ] as const
                ).map(([k, t, d]) => (
                  <button key={k} type="button" data-active={conn.driveMode === k} onClick={() => setConn((c) => ({ ...c, driveMode: k }))}>
                    <i />
                    <b>{t}</b>
                    <span>{d}</span>
                  </button>
                ))}
              </div>
              {conn.driveMode === "new" && (
                <div className="fxw-checks">
                  <label>
                    <input type="checkbox" checked={conn.subfolders} onChange={(e) => setConn((c) => ({ ...c, subfolders: e.target.checked }))} /> Add standard subfolders <em>{D.folderTemplate.join(" · ")}</em>
                  </label>
                  <label>
                    <input type="checkbox" checked={conn.share} onChange={(e) => setConn((c) => ({ ...c, share: e.target.checked }))} /> Share with the {team3.length} project members
                  </label>
                </div>
              )}
            </section>

            <section className="fxw-conn">
              <header>
                <span className="fxw-agent__ico">
                  <Ico name="spark" size={16} />
                </span>
                <div>
                  <b>Automations</b>
                  <span>Run once during setup</span>
                </div>
              </header>
              <div className="fxw-checks">
                <label>
                  <input type="checkbox" checked={conn.pinTab} onChange={(e) => setConn((c) => ({ ...c, pinTab: e.target.checked }))} disabled={conn.teamsMode === "none" || conn.driveMode === "none"} /> Pin the folder as a Files tab in the channel
                </label>
                <label>
                  <input type="checkbox" checked={conn.brief} onChange={(e) => setConn((c) => ({ ...c, brief: e.target.checked }))} disabled={conn.driveMode === "none"} /> Generate a project brief from the template
                </label>
                <label>
                  <input type="checkbox" checked={conn.welcome} onChange={(e) => setConn((c) => ({ ...c, welcome: e.target.checked }))} disabled={conn.teamsMode !== "new"} /> Post a welcome message with the links
                </label>
                <label>
                  <input type="checkbox" checked={conn.kickoff} onChange={(e) => setConn((c) => ({ ...c, kickoff: e.target.checked }))} /> Draft a kick-off meeting (you send the invite)
                </label>
              </div>
            </section>
          </div>
        )}

        {step === 3 && (
          <div className="fxw-cols2">
            <dl className="fxw-meta">
              <dt>Project</dt>
              <dd>{f.name}</dd>
              <dt>Owner</dt>
              <dd>
                <CoTag co={f.co} />
              </dd>
              <dt>Customer</dt>
              <dd>
                {customer}
                {f.customer === "__new" && " (new)"}
              </dd>
              <dt>Service</dt>
              <dd>{f.service}</dd>
              <dt>PM</dt>
              <dd>{D.byId(f.pm).name}</dd>
              <dt>Team</dt>
              <dd>{team3.map((id) => D.byId(id).name.split(" ")[0]).join(", ")}</dd>
              <dt>Dates</dt>
              <dd>
                {f.start} → {f.end}
              </dd>
              <dt>Budget</dt>
              <dd>
                {D.eurFull(Number(f.budget) || 0)}
                {f.revenue ? ` · revenue ${D.eurFull(Number(f.revenue))}` : ""}
              </dd>
              <dt>Milestones</dt>
              <dd>{miles.length}</dd>
            </dl>
            <div>
              <Label>What happens when you click Create</Label>
              <ol className="fxw-prov fxw-prov--plan">
                {plan.map((s, i) => (
                  <li key={i} data-state="wait">
                    <i />
                    <div>
                      <b>{s.label}</b>
                      <span className="mono">{s.call}</span>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="fxw-sub">Runs with your delegated Microsoft permissions. Nothing is sent outside the company.</p>
            </div>
          </div>
        )}
      </div>
      <div className="fxw-modal__foot">
        <button type="button" className="fxw-btn" onClick={() => (step ? setStep(step - 1) : closeCreate())}>
          {step ? "Back" : "Cancel"}
        </button>
        {step < 3 ? (
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" disabled={step === 0 && !valid0} onClick={() => setStep(step + 1)}>
            Continue
          </button>
        ) : (
          <button type="button" className="fx-btn fx-btn--cream fx-btn--small" onClick={() => {
            commit();
            setProv(plan.map((s) => ({ ...s })));
          }}>
            <Ico name="spark" size={14} /> Create & connect
          </button>
        )}
      </div>
    </>
  );
}

/* ================= CRM ================= */
function Foot({ ok, label, onCancel }: { ok: boolean; label: string; onCancel: () => void }) {
  return (
    <div className="fxw-modal__foot">
      <button type="button" className="fxw-btn" onClick={onCancel}>
        Cancel
      </button>
      <button type="submit" className="fx-btn fx-btn--cream fx-btn--small" disabled={!ok}>
        {label}
      </button>
    </div>
  );
}

function useDupes(name: string) {
  const { orgs, deals, leads } = useOS();
  const n = name.trim().toLowerCase();
  if (n.length < 3) return [];
  const hit = (s: string) => s.toLowerCase().includes(n) || n.includes(s.toLowerCase().split(" ")[0]);
  return [
    ...orgs.filter((o) => hit(o.name)).map((o) => `Organization · ${o.name}`),
    ...deals.filter((d) => hit(d.company)).map((d) => `Opportunity · ${d.company} (${d.stage})`),
    ...leads.filter((l) => hit(l.org)).map((l) => `Lead · ${l.org}`),
  ];
}

function DealForm({ preset }: { preset?: Record<string, string> }) {
  const { orgs, setOrgs, setDeals, closeCreate, log, notify, go } = useOS();
  const [f, setF] = useState({ company: preset?.company ?? "", contact: preset?.contact ?? "", value: "", service: "Robot health monitoring", stage: preset?.stage ?? "Discovery", owner: "ahmed", co: "afterwave" as D.Co, close: "Mar", next: "" });
  const isNew = f.company.trim() !== "" && !orgs.some((o) => o.name === f.company.trim());
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const company = f.company.trim();
        setDeals((l) => [...l, { id: `d${Date.now()}`, company, contact: f.contact, value: Number(f.value) || 0, service: f.service, owner: f.owner, stage: f.stage as D.Stage, next: f.next || "Define next step", co: f.co, idle: 0, close: f.close }]);
        if (isNew) setOrgs((l) => [{ name: company, type: "Prospect", co: f.co, contacts: f.contact ? [f.contact] : [], lastTouch: "Today" }, ...l]);
        log({ actor: "Ahmed El Shazly", action: `Created opportunity ${company}`, accessed: "CRM", changed: `Opportunity${isNew ? ", organization" : ""}`, approval: "User action" });
        notify(`${company} added to the pipeline`);
        closeCreate();
        go("crm");
      }}
    >
      <div className="fxw-modal__body fxw-fields">
        <F label="Organization" hint={isNew ? "New organization will be created" : undefined}>
          <input className="fxw-input" list="fxw-orgs" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} autoFocus />
          <datalist id="fxw-orgs">
            {orgs.map((o) => (
              <option key={o.name} value={o.name} />
            ))}
          </datalist>
        </F>
        <F label="Main contact">
          <input className="fxw-input" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />
        </F>
        <F label="Owned by" wide>
          <CoPicker value={f.co} onChange={(c) => setF({ ...f, co: c })} allowShared={false} />
        </F>
        <F label="Service">
          <select className="fxw-select" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>
            {D.services.slice(0, 3).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </F>
        <F label="Stage">
          <select className="fxw-select" value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value })}>
            {D.stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </F>
        <F label="Estimated value (€)">
          <input className="fxw-input" inputMode="numeric" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value.replace(/\D/g, "") })} />
        </F>
        <F label="Expected close">
          <select className="fxw-select" value={f.close} onChange={(e) => setF({ ...f, close: e.target.value })}>
            {["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </F>
        <F label="Owner">
          <PersonSelect value={f.owner} onChange={(v) => setF({ ...f, owner: v })} />
        </F>
        <F label="Next step">
          <input className="fxw-input" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} placeholder="e.g. Discovery call Tue" />
        </F>
      </div>
      <Foot ok={!!f.company.trim() && !!f.value} label="Add opportunity" onCancel={closeCreate} />
    </form>
  );
}

function LeadForm() {
  const { setLeads, closeCreate, log, notify, go } = useOS();
  const [f, setF] = useState({ org: "", contact: "", email: "", source: "Website form", owner: "", co: "afterwave" as D.Co, note: "" });
  const dupes = useDupes(f.org);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setLeads((l) => [{ id: `l${Date.now()}`, org: f.org.trim(), contact: f.contact, source: f.source, owner: f.owner || null, created: "Dec 17", note: f.note || f.email, co: f.co }, ...l]);
        log({ actor: "Ahmed El Shazly", action: `Created lead ${f.org.trim()}`, accessed: "CRM", changed: "Lead", approval: "User action" });
        notify("Lead added");
        closeCreate();
        go("crm", "Leads");
      }}
    >
      <div className="fxw-modal__body fxw-fields">
        <F label="Organization">
          <input className="fxw-input" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} autoFocus />
        </F>
        <F label="Contact">
          <input className="fxw-input" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />
        </F>
        <F label="Email">
          <input className="fxw-input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </F>
        <F label="Source">
          <select className="fxw-select" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })}>
            {["Website form", "Inbound email", "Referral", "Event", "LinkedIn", "Outbound"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </F>
        <F label="Owned by" wide>
          <CoPicker value={f.co} onChange={(c) => setF({ ...f, co: c })} allowShared={false} />
        </F>
        <F label="Owner">
          <PersonSelect value={f.owner} onChange={(v) => setF({ ...f, owner: v })} allowNone />
        </F>
        <F label="Notes">
          <input className="fxw-input" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="What do they need?" />
        </F>
        {dupes.length > 0 && (
          <div className="fxw-warn" data-wide>
            <b>Possible duplicates already in the CRM</b>
            {dupes.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        )}
      </div>
      <Foot ok={!!f.org.trim()} label="Add lead" onCancel={closeCreate} />
    </form>
  );
}

function OrgForm() {
  const { setOrgs, closeCreate, log, notify, go } = useOS();
  const [f, setF] = useState({ name: "", type: "Prospect" as D.Org["type"], co: "afterwave" as D.Co, domain: "", industry: "", contacts: [{ name: "", email: "", role: "" }] });
  const dupes = useDupes(f.name);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const contacts = f.contacts.filter((c) => c.name.trim()).map((c) => c.name.trim());
        setOrgs((l) => [{ name: f.name.trim(), type: f.type, co: f.co, contacts, lastTouch: "Today", domain: f.domain, industry: f.industry }, ...l]);
        log({ actor: "Ahmed El Shazly", action: `Created organization ${f.name.trim()} with ${contacts.length} contact(s)`, accessed: "CRM", changed: "Organization, contacts", approval: "User action" });
        notify("Organization added · Outlook history will match by domain");
        closeCreate();
        go("crm", "Organizations");
      }}
    >
      <div className="fxw-modal__body fxw-fields">
        <F label="Name">
          <input className="fxw-input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus />
        </F>
        <F label="Type">
          <select className="fxw-select" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as D.Org["type"] })}>
            {["Prospect", "Customer", "Supplier", "Partner"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </F>
        <F label="Email domain" hint="Used to link Outlook emails and meetings automatically">
          <input className="fxw-input" value={f.domain} onChange={(e) => setF({ ...f, domain: e.target.value })} placeholder="company.com" />
        </F>
        <F label="Industry">
          <input className="fxw-input" value={f.industry} onChange={(e) => setF({ ...f, industry: e.target.value })} placeholder="e.g. Automotive" />
        </F>
        <F label="Relationship owned by" wide>
          <CoPicker value={f.co} onChange={(c) => setF({ ...f, co: c })} />
        </F>
        <div className="fxw-field" data-wide>
          <span>Contacts</span>
          {f.contacts.map((c, i) => (
            <div key={i} className="fxw-form__row">
              {(["name", "email", "role"] as const).map((k) => (
                <input
                  key={k}
                  className="fxw-input"
                  placeholder={k[0].toUpperCase() + k.slice(1)}
                  value={c[k]}
                  onChange={(e) => setF({ ...f, contacts: f.contacts.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)) })}
                  aria-label={`Contact ${i + 1} ${k}`}
                />
              ))}
            </div>
          ))}
          <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => setF({ ...f, contacts: [...f.contacts, { name: "", email: "", role: "" }] })}>
            <Ico name="plus" size={12} /> Add contact
          </button>
        </div>
        {dupes.length > 0 && (
          <div className="fxw-warn" data-wide>
            <b>Possible duplicates</b>
            {dupes.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        )}
      </div>
      <Foot ok={!!f.name.trim()} label="Add organization" onCancel={closeCreate} />
    </form>
  );
}

/* ================= Assets ================= */
function AssetForm({ preset }: { preset?: Record<string, string> }) {
  const { setAssets, setPos, projects, closeCreate, log, notify, go } = useOS();
  const [f, setF] = useState({
    name: preset?.name ?? "",
    kind: (preset?.kind ?? "Hardware") as D.AssetItem["kind"],
    co: (preset?.co ?? "afterwave") as D.Co,
    cost: preset?.cost ?? "",
    renews: "—",
    holder: "",
    location: "Lab Unit 4B",
    serial: "",
    project: "",
  });
  const recurring = f.kind === "Software" || f.kind === "Cloud";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const id = `AS-${String(Date.now()).slice(-3)}`;
        setAssets((l) => [...l, { id, name: f.name.trim(), kind: f.kind, co: f.co, cost: Number(f.cost) || 0, renews: f.renews, holder: f.holder || undefined, location: f.location || undefined, serial: f.serial || undefined, project: f.project || undefined, source: preset?.po }]);
        if (preset?.po) setPos((l) => l.map((p) => (p.po === preset.po ? { ...p, status: "Registered as asset" } : p)));
        log({ actor: "Ahmed El Shazly", action: `Registered asset ${f.name.trim()}${preset?.po ? ` from ${preset.po}` : ""}`, accessed: "ERP", changed: "Asset register", approval: "User action" });
        notify(`${id} added to the asset register`);
        closeCreate();
        go("erp", "Assets");
      }}
    >
      <div className="fxw-modal__body fxw-fields">
        {preset?.po && (
          <p className="fxw-note" data-wide>
            <Label>From purchase order</Label> {preset.po} · details copied from the PO
          </p>
        )}
        <F label="Asset name" wide>
          <input className="fxw-input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus placeholder="e.g. Force/torque sensor kit" />
        </F>
        <F label="Type">
          <select className="fxw-select" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as D.AssetItem["kind"], renews: ["Software", "Cloud"].includes(e.target.value) ? "Monthly" : "—" })}>
            {D.assetKinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </F>
        <F label={recurring ? "Cost per period (€)" : "Purchase cost (€)"}>
          <input className="fxw-input" inputMode="numeric" value={f.cost} onChange={(e) => setF({ ...f, cost: e.target.value.replace(/\D/g, "") })} />
        </F>
        <F label="Owned by" wide hint={f.co === "shared" ? "Shared assets are split through the intercompany ledger" : undefined}>
          <CoPicker value={f.co} onChange={(c) => setF({ ...f, co: c })} />
        </F>
        {recurring ? (
          <F label="Renews">
            <select className="fxw-select" value={f.renews} onChange={(e) => setF({ ...f, renews: e.target.value })}>
              {["Monthly", "Yearly", "Mar 2027", "Jun 2027", "Dec 2027"].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </F>
        ) : (
          <F label="Serial number">
            <input className="fxw-input" value={f.serial} onChange={(e) => setF({ ...f, serial: e.target.value })} />
          </F>
        )}
        <F label="Assigned to">
          <PersonSelect value={f.holder} onChange={(v) => setF({ ...f, holder: v })} allowNone />
        </F>
        {!recurring && (
          <F label="Location">
            <select className="fxw-select" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })}>
              {["Lab Unit 4B", "Eindhoven office", "At customer site", "In transit"].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </F>
        )}
        <F label="Used on project">
          <select className="fxw-select" value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}>
            <option value="">None</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </F>
      </div>
      <Foot ok={!!f.name.trim()} label="Add to assets" onCancel={closeCreate} />
    </form>
  );
}

/* ================= Tasks ================= */
function TaskForm({ preset }: { preset?: Record<string, string> }) {
  const { projects, setTasks, closeCreate, log, notify } = useOS();
  const [f, setF] = useState({ title: "", owner: "ahmed", due: "2026-12-23", project: preset?.project ?? "", co: "afterwave" as D.Co });
  const proj = projects.find((p) => p.id === f.project);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const due = new Date(f.due).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
        setTasks((l) => [{ id: `t${Date.now()}`, title: f.title.trim(), owner: f.owner || null, due, co: proj?.co ?? f.co, project: f.project || undefined }, ...l]);
        log({ actor: "Ahmed El Shazly", action: `Created task “${f.title.trim()}”`, accessed: "Tasks", changed: "Task", approval: "User action" });
        notify("Task added");
        closeCreate();
      }}
    >
      <div className="fxw-modal__body fxw-fields">
        <F label="Task" wide>
          <input className="fxw-input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus />
        </F>
        <F label="Owner">
          <PersonSelect value={f.owner} onChange={(v) => setF({ ...f, owner: v })} allowNone />
        </F>
        <F label="Due">
          <input className="fxw-input" type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} />
        </F>
        <F label="Project">
          <select className="fxw-select" value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}>
            <option value="">No project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </F>
        {!proj && (
          <F label="Owned by" wide>
            <CoPicker value={f.co} onChange={(c) => setF({ ...f, co: c })} />
          </F>
        )}
      </div>
      <Foot ok={!!f.title.trim()} label="Add task" onCancel={closeCreate} />
    </form>
  );
}
