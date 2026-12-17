"use client";

import { useState } from "react";
import * as D from "./data";
import { TaskRow } from "./m-home";
import { useOS } from "./store";
import { AppBadge, Avatar, Card, CoTag, Empty, FileIcon, firstName, Ico, Label, Pill } from "./ui";

export function Projects() {
  const { scope, focus, tasks, setTasks, chans, log, go } = useOS();
  const list = D.projects.filter((p) => D.inScope(scope, p.co));
  const [sel, setSel] = useState<string>(focus && D.projects.some((p) => p.id === focus) ? focus : list[0]?.id ?? "p1");
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("ismail");
  const p = D.projects.find((x) => x.id === sel) ?? D.projects[0];
  const pt = tasks.filter((t) => t.project === p.id);
  const chan = chans.find((c) => c.name === p.channel);
  const files = D.docs.filter((f) => f.linked === p.name || f.linked === p.customer);
  const meetings = D.events.filter((e) => e.who === p.customer);
  const margin = p.revenue ? Math.round(((p.revenue - p.budget) / p.revenue) * 100) : null;

  return (
    <div className="fxw-projects">
      <div className="fxw-plist">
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
          <Card title="Risks & blockers" action={<span className="fxw-sub">Project agent · 13:30</span>}>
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
              setTasks((l) => [...l, { id: `t${Date.now()}`, title: title.trim(), owner, due: "Dec 23", co: p.co, project: p.id }]);
              log({ actor: "Ahmed El Shazly", action: `Added task “${title.trim()}” to ${p.name}`, accessed: "Projects", changed: "Task", approval: "User action" });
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
