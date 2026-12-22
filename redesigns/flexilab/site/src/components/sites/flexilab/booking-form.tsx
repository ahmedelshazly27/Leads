"use client";

import { useEffect, useMemo, useState } from "react";

type Slots = { slots: number[]; tz: string; open: number; close: number; minutes: number };
const localTz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const dayKey = (t: number) => new Date(t).toLocaleDateString("en-CA");

/** Book-a-call form: real availability from the team's Microsoft 365 calendars. */
export function BookingForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [data, setData] = useState<Slots | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ start: number } | null>(null);
  const [formErr, setFormErr] = useState<string | null>(null);

  const load = async () => {
    setErr(null);
    try {
      const r = await fetch("/api/booking", { cache: "no-store" });
      const j = (await r.json()) as Slots & { error?: string };
      if (!r.ok) throw new Error(j.error ?? "unavailable");
      setData(j);
    } catch {
      setErr("Live availability couldn't load. Please try again in a moment.");
    }
  };
  useEffect(() => {
    if (!open || data) return;
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const days = useMemo(() => {
    const m = new Map<string, number[]>();
    (data?.slots ?? []).forEach((s) => m.set(dayKey(s), [...(m.get(dayKey(s)) ?? []), s]));
    return [...m.entries()];
  }, [data]);
  const curDay = day ?? days[0]?.[0] ?? null;
  const daySlots = days.find(([k]) => k === curDay)?.[1] ?? [];
  const tz = localTz();
  const time = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const cet = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

  if (done) {
    return (
      <div className="fx-book__form fx-book__done">
        <h4>You&apos;re booked.</h4>
        <p>
          {new Date(done.start).toLocaleString([], { weekday: "long", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })} ({tz})
        </p>
        <p>A calendar invite with the Teams link is on its way to your inbox. You can accept, decline or propose a new time from there.</p>
        <button type="button" className="fx-btn fx-btn--cream" onClick={onClose}>
          Close
        </button>
      </div>
    );
  }

  return (
    <form
      className="fx-book__form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (slot == null) return setFormErr("Pick a time first.");
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setFormErr(null);
        try {
          const r = await fetch("/api/booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              start: slot,
              name: f.get("name"),
              email: f.get("email"),
              phone: f.get("phone"),
              company: f.get("company"),
              note: f.get("note"),
              website: f.get("website"),
              consent: f.get("consent") === "on",
            }),
          });
          const j = (await r.json()) as { error?: string; start?: number };
          if (!r.ok) {
            if (r.status === 409) {
              setSlot(null);
              void load();
            }
            throw new Error(j.error ?? "Booking failed");
          }
          setDone({ start: j.start ?? slot });
        } catch (x) {
          setFormErr((x as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="fx-field fx-field--full">
        <label>Pick a day</label>
        {!data && !err && <p className="fx-slot__note">Loading live availability…</p>}
        {err && (
          <p className="fx-slot__note">
            {err}{" "}
            <button type="button" className="fx-slot__retry" onClick={() => void load()}>
              Retry
            </button>
          </p>
        )}
        {data && days.length === 0 && <p className="fx-slot__note">No open times in the next three weeks. Email us and we&apos;ll find one.</p>}
        {days.length > 0 && (
          <div className="fx-days" role="radiogroup" aria-label="Day">
            {days.map(([k, s]) => {
              const d = new Date(s[0]);
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={k === curDay}
                  className="fx-day"
                  data-active={k === curDay}
                  onClick={() => {
                    setDay(k);
                    setSlot(null);
                  }}
                >
                  <span>{d.toLocaleDateString([], { weekday: "short" })}</span>
                  <b>{d.getDate()}</b>
                  <span>{d.toLocaleDateString([], { month: "short" })}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {daySlots.length > 0 && (
        <div className="fx-field fx-field--full">
          <label>Pick a time · shown in your time zone ({tz})</label>
          <div className="fx-slots" role="radiogroup" aria-label="Time">
            {daySlots.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={slot === t} className="fx-slot" data-active={slot === t} onClick={() => setSlot(t)} title={`${cet(t)} Central European Time`}>
                {time(t)}
              </button>
            ))}
          </div>
          <p className="fx-slot__note">We take calls 13:00–22:00 Central European Time, Monday to Friday.</p>
        </div>
      )}
      <div className="fx-field">
        <label htmlFor="bk-name">Full name</label>
        <input id="bk-name" name="name" placeholder="Your name" required maxLength={120} />
      </div>
      <div className="fx-field">
        <label htmlFor="bk-email">Email</label>
        <input id="bk-email" name="email" type="email" placeholder="Work email" required maxLength={200} />
      </div>
      <div className="fx-field">
        <label htmlFor="bk-company">Company</label>
        <input id="bk-company" name="company" placeholder="Company" maxLength={120} />
      </div>
      <div className="fx-field">
        <label htmlFor="bk-phone">Phone</label>
        <input id="bk-phone" name="phone" type="tel" placeholder="Phone number" maxLength={40} />
      </div>
      <div className="fx-field fx-field--full">
        <label htmlFor="bk-note">Optional note</label>
        <textarea id="bk-note" name="note" placeholder="Tell us about your robots and what you need to test." maxLength={2000} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="fx-hp" />
      <label className="fx-consent">
        <input type="checkbox" name="consent" required /> I allow Afterwave to store my details for communication.
      </label>
      <div className="fx-book__foot">
        <p>{slot != null ? `${new Date(slot).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} · 30 min · Teams` : "Calls are free and non-binding."}</p>
        <button type="submit" className="fx-btn fx-btn--cream" disabled={busy || slot == null}>
          {busy ? "Booking…" : "Book now"}
        </button>
      </div>
      {formErr && <p className="fx-slot__err" role="alert">{formErr}</p>}
    </form>
  );
}
