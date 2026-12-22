"use client";

import { useState } from "react";
import * as D from "./data";
import { TaskRow } from "./shared";
import { useOS } from "./store";
import { AppBadge, Avatar, Card, CoTag, Empty, FileIcon, firstName, Ico, Label, Pill } from "./ui";

export function Projects() {
  const { me, scope, focus, tasks, setTasks, chans, setChans, log, go, notify, projects, setProjects, docs, setDocs, openCreate } = useOS();
  const list = projects.filter((p) => D.inScope(scope, p.co));
  const [sel, setSel] = useState<string>(focus && projects.some((p) => p.id === focus) ? focus : list[0]?.id ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState(D.people[0]?.id ?? "");
  const p = projects.find((x) => x.id === sel) ?? projects[0];
  if (!p)
    return (
      <Card>
        <Empty>No projects yet.</Empty>
        <button type="button" className="fx-btn fx-btn--cream fx-btn--small" onClick={() => openCreate("project")}>
          <Ico name="plus" size={14} /> New project
        </button>
      </Card>
    );
  const pt = tasks.filter((t) => t.project === p.id);
  const chan = chans.find((c) => c.name === p.channel);
  const files = docs.filter((f) => f.linked === p.name || f.linked === p.customer);
  const meetings = D.events.filter((e) => e.who === p.customer);
  const conn = p.connections ?? { teams: true, onedrive: true };
  const folderPath = `${D.companies[p.co].name} › Customers › ${p.customer} › ${p.name}`;
  const connect = (what: "teams" | "onedrive") => {
    setBusy(what);
    window.setTimeout(() => {
      if (what === "teams") {
        const name = `${p.customer.split(" ")[0]} · ${p.service.split(" ")[0].toLowerCase()}`;
        setChans((l) => [...l, { id: `c${p.id}`, name, unread: 0, co: p.co, msgs: [{ who: p.pm, text: `Channel connected to ${p.name}. Files: ${p.folder}`, time: "Now" }] }]);
        setProjects((l) => l.map((x) => (x.id === p.id ? { ...x, channel: name, connections: { ...conn, teams: true } } : x)));
      } else {
        setProjects((l) => l.map((x) => (x.id === p.id ? { ...x, folder: folderPath, connections: { ...conn, onedrive: true } } : x)));
        setDocs((l) => [{ name: `Project brief — ${p.name}.docx`, type: "docx", modified: "Just now", by: p.pm, size: "42 KB", co: p.co, cat: "Customers", version: "v0.1", linked: p.name, summary: "Generated from template when the folder was created.", ai: true }, ...l]);
      }
      log({ actor: me, action: what === "teams" ? `Created Teams channel for ${p.name}` : `Created OneDrive folder for ${p.name}`, accessed: what === "teams" ? `Teams · ${D.teamsTeams[p.co]} (delegated)` : "OneDrive (delegated)", changed: what === "teams" ? "Channel, members" : "Folder, 5 subfolders, sharing", approval: "User action" });
      notify(what === "teams" ? "Teams channel created and members added" : "OneDrive folder created and shared");
      setBusy(null);
    }, 900);
  };
  const margin = p.revenue ? Math.round(((p.revenue - p.budget) / p.revenue) * 100) : null;

  return (
    <div className="fxw-projects">
      <div className="fxw-plist">
        <button type="button" className="fxw-pnew" onClick={() => openCreate("project")}>
          <Ico name="plus" size={14} /> New project
          <span>Onboarding, Teams channel & OneDrive folder</span>
        </button>
        {list.map((x) => (
          <button key={x.id} type="button" className="fxw-pcard" data-active={x.id === sel} onClick={() => setSel(x.id)}>
            <div className="fxw-pcard__top">
              <CoTag co={x.co} />
              <Pill s={x.health} />
            </div>
            <b>{x.name}</b>
            <span>
              {x.customer} · PM {firstName(x.pm)}
            </span>
            <div className="fxw-progress">
              <div style={{ width: `${x.progress}%` }} />
            </div>
          </button>
        ))}
        {list.length === 0 && <Empty>No projects for this company.</Empty>}
      </div>

      <div className="fxw-stack">
        <Card>
          <div className="fxw-phead">
            <div>
              <Label>{p.service}</Label>
              <h2 className="fxw-h2">{p.name}</h2>
              <span className="fxw-sub">
                <CoTag co={p.co} /> Customer {p.customer} · Project manager {D.byId(p.pm).name}
              </span>
            </div>
            <Pill s={p.health} />
          </div>
          <div className="fxw-health-grid fxw-health-grid--5">
            <div>
              <span>Progress</span>
              <b>{p.progress}%</b>
            </div>
            <div>
              <span>Budget</span>
              <b>{D.eur(p.budget)}</b>
            </div>
            <div data-tone={p.spent / p.budget > p.progress / 100 ? "bad" : undefined}>
              <span>Spent</span>
              <b>{D.eur(p.spent)}</b>
            </div>
            <div>
              <span>Contract revenue</span>
              <b>{p.revenue ? D.eur(p.revenue) : "Not signed"}</b>
            </div>
            <div data-tone={margin !== null && margin < 20 ? "bad" : undefined}>
              <span>Planned margin</span>
              <b>{margin === null ? "—" : `${margin}%`}</b>
            </div>
          </div>
        </Card>

        <Card title="Connections" action={<span className="fxw-sub">Microsoft 365 · delegated</span>}>
          <ul className="fxw-conns">
            <li data-ok={conn.teams}>
              <AppBadge app="teams" size={26} />
              <div>
                <b>Teams channel</b>
                <span>{conn.teams ? `# ${p.channel} · ${D.teamsTeams[p.co]}` : "Not connected"}</span>
              </div>
              {conn.teams ? (
                <Pill s="Connected" />
              ) : (
                <button type="button" className="fxw-btn fxw-btn--xs" disabled={busy !== null} onClick={() => connect("teams")}>
                  {busy === "teams" ? "Creating…" : "Create channel"}
                </button>
              )}
            </li>
            <li data-ok={conn.onedrive}>
              <AppBadge app="onedrive" size={26} />
              <div>
                <b>OneDrive folder</b>
                <span className="mono">{conn.onedrive ? p.folder : "Not connected · files are not being collected"}</span>
              </div>
              {conn.onedrive ? (
                <Pill s="Connected" />
              ) : (
                <button type="button" className="fxw-btn fxw-btn--xs" disabled={busy !== null} onClick={() => connect("onedrive")}>
                  {busy === "onedrive" ? "Creating…" : "Create folder"}
                </button>
              )}
            </li>
            <li data-ok>
              <AppBadge app="calendar" size={26} />
              <div>
                <b>Meetings</b>
                <span>Matched by customer · {meetings.length} linked</span>
              </div>
              <Pill s="Connected" />
            </li>
            <li data-ok>
              <AppBadge app="crm" size={26} />
              <div>
                <b>Team</b>
                <span>{(p.team ?? [p.pm]).map((id) => firstName(id)).join(", ")}</span>
              </div>
              <button type="button" className="fxw-btn fxw-btn--xs" onClick={() => openCreate("task", { project: p.id })}>
                <Ico name="plus" size={12} /> Task
              </button>
            </li>
          </ul>
        </Card>

        <div className="fxw-cards2">
          <Card title="Milestones">
            <ol className="fxw-timeline">
              {p.milestones.map((m) => (
                <li key={m.name} data-done={m.done}>
                  <i />
                  <b>{m.name}</b>
                  <span>{m.due}</span>
                </li>
              ))}
            </ol>
          </Card>
          <Card title="Risks & blockers" action={<span className="fxw-sub">Updated 13:30</span>}>
            <ul className="fxw-list">
              {p.risks.map((r) => (
                <li key={r.text} className="fxw-alert">
                  <i data-level={r.level} />
                  <div>
                    <b>{r.text}</b>
                    <span>{r.level === "high" ? "High" : r.level === "mid" ? "Medium" : "Low"} impact</span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card title="Tasks & dependencies">
          <ul className="fxw-list">
            {pt.map((t) => (
              <div key={t.id}>
                <TaskRow t={t} />
                {t.dependsOn && <span className="fxw-dep">↳ waits on “{tasks.find((x) => x.id === t.dependsOn)?.title}”</span>}
              </div>
            ))}
            {pt.length === 0 && <Empty>No tasks yet.</Empty>}
          </ul>
          <form
            className="fxw-addtask"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              setTasks((l) => [...l, { id: `t${Date.now()}`, title: title.trim(), owner, due: new Date(Date.now() + 7 * 86400000).toLocaleDateString("en-US", { month: "short", day: "2-digit" }), co: p.co, project: p.id }]);
              log({ actor: me, action: `Added task “${title.trim()}” to ${p.name}`, accessed: "Projects", changed: "Task", approval: "User action" });
              setTitle("");
            }}
          >
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task…" aria-label="New task" />
            <select className="fxw-select" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Owner">
              {D.people.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <button type="submit" className="fxw-btn">
              <Ico name="plus" size={14} /> Add
            </button>
          </form>
        </Card>

        <div className="fxw-grid">
          <Card title="Teams channel" action={<AppBadge app="teams" size={20} />}>
            <b className="fxw-strong"># {p.channel}</b>
            <ul className="fxw-list fxw-list--tight">
              {chan?.msgs.slice(-2).map((m, i) => (
                <li key={i} className="fxw-msgmini">
                  <Avatar id={m.who} size={22} />
                  <p>{m.text}</p>
                </li>
              ))}
            </ul>
            <button type="button" className="fxw-link" onClick={() => go("teams", chan?.id)}>
              Open in Teams view <Ico name="arrow" size={12} />
            </button>
          </Card>
          <Card title="Documents & deliverables" action={<AppBadge app="onedrive" size={20} />}>
            <span className="fxw-sub mono">{p.folder}</span>
            <ul className="fxw-list fxw-list--tight">
              {files.map((f) => (
                <li key={f.name} className="fxw-filemini">
                  <FileIcon t={f.type} />
                  <span>{f.name}</span>
                </li>
              ))}
              {p.deliverables.map((d) => (
                <li key={d} className="fxw-filemini">
                  <span className="fxw-tag">Deliverable</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Meeting history" action={<AppBadge app="calendar" size={20} />}>
            <ul className="fxw-list fxw-list--tight">
              {meetings.map((e) => (
                <li key={e.id} className="fxw-rowline">
                  <button type="button" className="fxw-textbtn" onClick={() => go("calendar", e.id)}>
                    {e.title}
                  </button>
                  <span className="fxw-sub">{D.weekDays[e.day]}</span>
                </li>
              ))}
              {meetings.length === 0 && <Empty>No meetings linked.</Empty>}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
