"use client";

import { useState } from "react";
import * as D from "./data";
import { useOS } from "./store";
import { AppBadge, Avatar, Card, CoTag, Empty, firstName, fmtH, Ico, Label, Pill } from "./ui";

/* ================= Outlook ================= */
const drafts: Record<string, string> = {
  m0: "Hi Katrin,\n\nThank you for reaching out. Independent behaviour testing ahead of CE marking is exactly what we do. 400 scenarios across 3 gripper variants is a good fit for our regression approach.\n\nWe'll send an indicative proposal well before January 15. Could we schedule a 30-minute scoping call next week?\n\nBest regards,\nAhmed El Shazly\nAfterwave",
  m1: "Hi Sanne,\n\nGood to hear it matches your maintenance logs. Thursday works. I'll also bring a first scope for extending monitoring to Line C.\n\nBest,\nAhmed",
  m2: "Hi Jonas,\n\nWe can align with a 24-month retention period for test data, deleted on request. I'll send the updated §4 today.\n\nIsmail",
  m4: "Hi Owen,\n\nOf course, I'll send a revised version with the price split per site by Monday, ahead of the expiry.\n\nBest,\nAhmed",
};

export function Inbox() {
  const { scope, focus, deals, leads, setLeads, setTasks, request, log, notify, go } = useOS();
  const [filter, setFilter] = useState<"All" | D.Mail["ai"]>("All");
  const list = D.mails.filter((m) => D.inScope(scope, m.co) && (filter === "All" || m.ai === filter));
  const [sel, setSel] = useState(focus && D.mails.some((m) => m.id === focus) ? focus : D.mails[0].id);
  const [read, setRead] = useState<string[]>([]);
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState<Record<string, string[]>>({});
  const m = D.mails.find((x) => x.id === sel) ?? D.mails[0];
  const leadMade = leads.some((l) => l.org === "Rhein Robotics GmbH") || deals.some((d) => d.company === "Rhein Robotics GmbH");

  return (
    <div className="fxw-stack">
      <div className="fxw-chips">
        {(["All", "New lead", "Opportunity", "Needs reply", "FYI"] as const).map((f) => (
          <button key={f} type="button" className="fxw-chip" data-active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
        <span className="fxw-sub fxw-ml">Read, categorised and drafted through Microsoft Graph · delegated to your mailbox only</span>
      </div>
      <div className="fxw-split fxw-split--3">
        <div className="fxw-split__list">
          {list.map((x) => (
            <button
              key={x.id}
              type="button"
              className="fxw-mail"
              data-active={x.id === sel}
              data-unread={x.unread && !read.includes(x.id)}
              onClick={() => {
                setSel(x.id);
                setReply("");
                setRead((r) => [...r, x.id]);
              }}
            >
              <div className="fxw-mail__top">
                <b>{x.from}</b>
                <time>{x.time}</time>
              </div>
              <span className="fxw-mail__subj">{x.subject}</span>
              <span className="fxw-mail__prev">{x.preview}</span>
              <span className="fxw-mail__tags">
                <Pill s={x.ai} />
                <CoTag co={x.co} />
              </span>
            </button>
          ))}
          {list.length === 0 && <Empty>No emails.</Empty>}
        </div>

        <article className="fxw-split__pane">
          <header className="fxw-read__head">
            <h2>{m.subject}</h2>
            <div className="fxw-read__from">
              <span className="fxw-initial">{m.from[0]}</span>
              <div>
                <b>{m.from}</b>
                <span>{m.email}</span>
              </div>
              <time>{m.time}</time>
            </div>
            {m.deal && (
              <div className="fxw-linked">
                <Label>Linked opportunity</Label> {m.deal}
              </div>
            )}
          </header>
          <div className="fxw-read__body">{m.body}</div>
          {(sent[m.id] ?? []).map((t, i) => (
            <div key={i} className="fxw-sentbox">
              <Label>Sent from Outlook</Label>
              <p>{t}</p>
            </div>
          ))}
          <form
            className="fxw-compose"
            onSubmit={(e) => {
              e.preventDefault();
              if (!reply.trim()) return;
              setSent((s) => ({ ...s, [m.id]: [...(s[m.id] ?? []), reply.trim()] }));
              log({ actor: "Ahmed El Shazly", action: `Replied to ${m.from}`, accessed: "Outlook", changed: `Email sent · logged to ${m.deal ?? "contact"}`, approval: "User action" });
              setReply("");
            }}
          >
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Reply to ${m.from}…`} aria-label="Reply" />
            <div>
              <button type="button" className="fxw-link" onClick={() => setReply(drafts[m.id] ?? "")} disabled={!drafts[m.id]}>
                <Ico name="spark" size={14} /> Draft with AI
              </button>
              <button type="submit" className="fx-btn fx-btn--cream fx-btn--small">
                Send
              </button>
            </div>
          </form>
        </article>

        <aside className="fxw-agentpane">
          <Label>Communications agent</Label>
          {m.id === "m0" ? (
            <>
              <ol className="fxw-steps">
                <li data-ok>
                  <b>Identified sender</b>
                  <span>Katrin Weiss · Head of Product · Rhein Robotics GmbH</span>
                </li>
                <li data-ok>
                  <b>Checked CRM</b>
                  <span>{leadMade ? "Lead exists · email linked" : "No existing organization or contact"}</span>
                </li>
                <li data-ok>
                  <b>Likely opportunity</b>
                  <span>AI behaviour testing · ~400 scenarios · est. €120–160k</span>
                </li>
                <li data-ok>
                  <b>Requirements & deadlines</b>
                  <span>Proposal by Jan 15 · budget decision early Feb · CE marking before Q2 launch</span>
                </li>
              </ol>
              {leadMade ? (
                <p className="fxw-okline">
                  <Ico name="check" size={14} /> Lead created, email linked and follow-up task added.
                </p>
              ) : (
                <button
                  type="button"
                  className="fx-btn fx-btn--cream fx-btn--small"
                  onClick={() => {
                    setLeads((l) => [{ id: `l${Date.now()}`, org: "Rhein Robotics GmbH", contact: "Katrin Weiss", source: "Inbound email", owner: "ahmed", created: "Dec 17", note: "Cobot behaviour testing before CE marking · ~400 scenarios", co: "afterwave" }, ...l]);
                    setTasks((l) => [{ id: `t${Date.now()}`, title: "Send Rhein Robotics indicative proposal", owner: "ahmed", due: "Jan 15", co: "afterwave", source: "Agent" }, ...l]);
                    log({ actor: "GTM agent", action: "Created lead Rhein Robotics GmbH and follow-up task", accessed: "Outlook message, CRM", changed: "Lead, contact, task, email link", approval: "Approved by Ahmed El Shazly" });
                    notify("Lead created in CRM · email linked");
                  }}
                >
                  <Ico name="check" size={14} /> Approve: create lead
                </button>
              )}
              <Label>Drafted response</Label>
              <pre className="fxw-draft">{drafts.m0}</pre>
              <button
                type="button"
                className="fxw-btn"
                onClick={() => request({ title: "Send reply to Katrin Weiss (Rhein Robotics)", kind: "External email", by: "Communications agent", co: "afterwave", level: 4, detail: "First response to an inbound lead.", evidence: ["Inbound email 13:51"], preview: drafts.m0 })}
              >
                Request approval to send
              </button>
              {leadMade && (
                <button type="button" className="fxw-link" onClick={() => go("crm", "Leads")}>
                  Open in CRM <Ico name="arrow" size={12} />
                </button>
              )}
            </>
          ) : (
            <>
              <p className="fxw-muted">
                {m.ai === "Opportunity" && "Expansion signal: customer asks to extend monitoring to Line C (~14 arms)."}
                {m.ai === "Needs reply" && `Waiting for an answer for ${m.waiting}. A blocking question is holding up the ${m.deal} deal.`}
                {m.ai === "FYI" && "Logistics only. No reply needed; added to the Meridian timeline."}
              </p>
              <ul className="fxw-bullets">
                {m.deal && <li>Linked to {m.deal}</li>}
                <li>Owner: {firstName(D.deals.find((d) => d.company === m.deal)?.owner ?? "ahmed")}</li>
              </ul>
              {drafts[m.id] && (
                <button type="button" className="fxw-btn" onClick={() => setReply(drafts[m.id])}>
                  <Ico name="spark" size={14} /> Use drafted reply
                </button>
              )}
              {m.ai === "Opportunity" && (
                <button
                  type="button"
                  className="fxw-btn"
                  onClick={() => {
                    setTasks((l) => [{ id: `t${Date.now()}`, title: "Quote Line C extension for Nordwerk", owner: "ahmed", due: "Dec 22", co: "afterwave", source: "Email" }, ...l]);
                    log({ actor: "GTM agent", action: "Created task: Quote Line C extension", accessed: "Outlook message", changed: "Task", approval: "Level 3 · automatic" });
                    notify("Task added");
                  }}
                >
                  <Ico name="plus" size={14} /> Create follow-up task
                </button>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ================= Calendar ================= */
export function Calendar() {
  const { scope, focus, setTasks, request, log, notify } = useOS();
  const [events, setEvents] = useState(D.events);
  const [sel, setSel] = useState<string>(focus && D.events.some((e) => e.id === focus) ? focus : "e7");
  const [made, setMade] = useState(false);
  const [nf, setNf] = useState({ title: "", day: 4, start: 15 });
  const hours = Array.from({ length: 10 }, (_, i) => 8 + i);
  const ev = events.find((e) => e.id === sel);
  const intel = sel === "e7" ? D.meetingIntel.e7 : null;

  return (
    <div className="fxw-cal-wrap">
      <Card className="fxw-cal-card">
        <div className="fxw-cal">
          <div className="fxw-cal__hours">
            <span />
            {hours.map((h) => (
              <span key={h}>{fmtH(h)}</span>
            ))}
          </div>
          {D.weekDays.map((d, di) => (
            <div key={d} className="fxw-cal__day" data-today={di === D.TODAY_IDX}>
              <header>{d}</header>
              <div className="fxw-cal__slots">
                {hours.map((h) => (
                  <i key={h} />
                ))}
                {di === D.TODAY_IDX && <span className="fxw-now" style={{ top: `${(14.33 - 8) * 10}%` }} />}
                {events
                  .filter((e) => e.day === di)
                  .map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      className="fxw-ev"
                      data-kind={e.kind}
                      data-active={sel === e.id}
                      data-dim={!D.inScope(scope, e.co)}
                      style={{ top: `${(e.start - 8) * 10}%`, height: `${(e.end - e.start) * 10}%` }}
                      onClick={() => {
                        setSel(e.id);
                        setMade(false);
                      }}
                    >
                      <b>{e.title}</b>
                      <span>
                        {fmtH(e.start)}–{fmtH(e.end)}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
        <div className="fxw-legend">
          <span data-kind="client">Client</span>
          <span data-kind="internal">Internal</span>
          <span data-kind="focus">Focus</span>
        </div>
      </Card>

      <div className="fxw-stack">
        {ev && (
          <Card title={ev.past ? "Meeting intelligence" : "Upcoming meeting"} action={<CoTag co={ev.co} />}>
            <div className="fxw-evd">
              <h3 className="fxw-h3">{ev.title}</h3>
              <p>
                {D.weekDays[ev.day]} · {fmtH(ev.start)}–{fmtH(ev.end)} · {ev.who}
              </p>
              {!ev.past && ev.teams && (
                <button type="button" className="fx-btn fx-btn--cream fx-btn--small">
                  <Ico name="video" size={14} /> Join Teams meeting
                </button>
              )}
              {ev.past && !intel && <p className="fxw-muted">No transcript was recorded for this meeting.</p>}
              {intel && (
                <div className="fxw-intel-block">
                  <span className="fxw-sub">Summarised from the Teams transcript by the Communications agent · 12:05</span>
                  <Label>Summary</Label>
                  <p>{intel.summary}</p>
                  <Label>Decisions</Label>
                  <ul className="fxw-bullets">
                    {intel.decisions.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <Label>Action items</Label>
                  <ul className="fxw-list fxw-list--tight">
                    {intel.actions.map((a) => (
                      <li key={a.title} className="fxw-owner">
                        <Avatar id={a.owner} size={20} /> {a.title} · {a.due}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="fxw-btn"
                    disabled={made}
                    onClick={() => {
                      setTasks((l) => [...intel.actions.map((a, i) => ({ id: `tm${i}${Date.now()}`, title: a.title, owner: a.owner, due: a.due, co: "afterwave" as D.Co, project: "p1", source: "Meeting" })), ...l]);
                      log({ actor: "Communications agent", action: "Created 3 tasks from Nordwerk pilot review", accessed: "Teams transcript", changed: "Tasks on Nordwerk weld-cell pilot", approval: "Level 3 · automatic" });
                      setMade(true);
                      notify("3 tasks added to Nordwerk weld-cell pilot");
                    }}
                  >
                    {made ? (
                      <>
                        <Ico name="check" size={14} /> Tasks created
                      </>
                    ) : (
                      "Create tasks on the project"
                    )}
                  </button>
                  <Label>Follow-up email</Label>
                  <pre className="fxw-draft">{intel.followUp}</pre>
                  <button
                    type="button"
                    className="fx-btn fx-btn--cream fx-btn--small"
                    onClick={() => request({ title: "Send Nordwerk meeting follow-up to Sanne de Graaf", kind: "External email", by: "Communications agent", co: "afterwave", level: 4, detail: "Recap of decisions and next steps from the pilot review.", evidence: ["Teams transcript · Dec 17 11:00"], preview: intel.followUp })}
                  >
                    Request approval to send
                  </button>
                </div>
              )}
              {!ev.past && ev.kind === "client" && (
                <div className="fxw-intel-block">
                  <Label>Brief</Label>
                  <ul className="fxw-bullets">
                    {D.mails
                      .filter((m) => ev.who.startsWith(m.deal?.split(" ")[0] ?? "—"))
                      .map((m) => (
                        <li key={m.id}>
                          Latest email: “{m.subject}” ({m.time})
                        </li>
                      ))}
                    <li>Open task: Return Halden SOW redlines (overdue)</li>
                  </ul>
                </div>
              )}
            </div>
          </Card>
        )}
        <Card title="New meeting">
          <form
            className="fxw-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!nf.title.trim()) return;
              const id = `n${Date.now()}`;
              setEvents((l) => [...l, { id, day: nf.day, start: nf.start, end: nf.start + 1, title: nf.title.trim(), who: "Co-founders", teams: true, kind: "internal", co: "shared" }]);
              log({ actor: "Ahmed El Shazly", action: `Created meeting “${nf.title.trim()}”`, accessed: "Calendar", changed: "Event + Teams link", approval: "User action" });
              setSel(id);
              setNf({ ...nf, title: "" });
            }}
          >
            <input className="fxw-input" placeholder="Title" value={nf.title} onChange={(e) => setNf({ ...nf, title: e.target.value })} aria-label="Meeting title" />
            <div className="fxw-form__row">
              <select className="fxw-select" value={nf.day} onChange={(e) => setNf({ ...nf, day: Number(e.target.value) })} aria-label="Day">
                {D.weekDays.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
              <select className="fxw-select" value={nf.start} onChange={(e) => setNf({ ...nf, start: Number(e.target.value) })} aria-label="Start">
                {hours.slice(0, 9).map((h) => (
                  <option key={h} value={h}>
                    {fmtH(h)}
                  </option>
                ))}
              </select>
            </div>
            <span className="fxw-sub">All three founders are free {D.weekDays[nf.day]} at {fmtH(nf.start)}</span>
            <button type="submit" className="fxw-btn">
              <AppBadge app="teams" size={16} /> Create with Teams link
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}

/* ================= Teams ================= */
const catchUp: Record<string, string> = {
  nordwerk: "RB-1047 drift starts right after Friday's controller firmware update. The team will compare against the pre-update baseline before telling Nordwerk.",
  gtm: "Halden expects to sign before the holidays. Meridian audit is confirmed for Tuesday.",
  eng: "Policy v3.2 failed 2 of 40 scenarios (reflective packaging). These become permanent regression scenarios.",
  general: "Offsite planning doc lives in Shared › Founders.",
};
export function Teams() {
  const { scope, focus, chans, setChans } = useOS();
  const vis = chans.filter((c) => D.inScope(scope, c.co) || scope === "all");
  const [cur, setCur] = useState(focus && chans.some((c) => c.id === focus) ? focus : "nordwerk");
  const [text, setText] = useState("");
  const [summary, setSummary] = useState(false);
  const c = chans.find((x) => x.id === cur) ?? chans[0];
  const open = (id: string) => {
    setCur(id);
    setSummary(false);
    setChans((l) => l.map((x) => (x.id === id ? { ...x, unread: 0 } : x)));
  };
  return (
    <div className="fxw-split fxw-split--chat">
      <div className="fxw-split__list">
        <Label>Channels</Label>
        {vis.map((x) => (
          <button key={x.id} type="button" className="fxw-chan" data-active={x.id === cur} onClick={() => open(x.id)}>
            <span># {x.name}</span>
            {x.unread > 0 && <b className="fxw-count">{x.unread}</b>}
          </button>
        ))}
        <Label>Direct</Label>
        {D.people.slice(1, 5).map((p) => (
          <div key={p.id} className="fxw-chan fxw-chan--dm">
            <Avatar id={p.id} size={22} />
            <span>{p.name}</span>
          </div>
        ))}
      </div>
      <section className="fxw-split__pane fxw-thread">
        <header className="fxw-thread__head">
          <h2># {c.name}</h2>
          <div className="fxw-thread__tools">
            <CoTag co={c.co} />
            <button type="button" className="fxw-btn" onClick={() => setSummary((s) => !s)}>
              <Ico name="spark" size={14} /> Catch me up
            </button>
            <button type="button" className="fxw-btn">
              <Ico name="video" size={14} /> Meet now
            </button>
          </div>
        </header>
        {summary && (
          <div className="fxw-summary">
            <Label>Communications agent</Label>
            <p>{catchUp[c.id]}</p>
          </div>
        )}
        <div className="fxw-thread__msgs">
          {c.msgs.map((m, i) => (
            <div key={i} className="fxw-msg" data-me={m.who === "ahmed"}>
              <Avatar id={m.who} size={32} />
              <div>
                <b>
                  {D.byId(m.who).name} <time>{m.time}</time>
                </b>
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </div>
        <form
          className="fxw-chatbox"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            setChans((l) => l.map((x) => (x.id === cur ? { ...x, msgs: [...x.msgs, { who: "ahmed", text: text.trim(), time: "Now" }] } : x)));
            setText("");
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message # ${c.name}`} aria-label="Message" />
          <button type="submit" aria-label="Send">
            <Ico name="send" />
          </button>
        </form>
      </section>
    </div>
  );
}
