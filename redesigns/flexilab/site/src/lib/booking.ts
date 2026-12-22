import "server-only";

// Public booking: availability comes from the team's Microsoft 365 calendars.
// Bookable hours are 13:00–22:00 Europe/Amsterdam (CET/CEST), weekdays, 30-minute calls.
export const TZ = "Europe/Amsterdam";
export const OPEN_HOUR = 13;
export const CLOSE_HOUR = 22;
export const SLOT_MIN = 30;
export const MIN_NOTICE_H = 12;
export const HORIZON_DAYS = 21;

const mailboxes = () =>
  (process.env.BOOKING_MAILBOXES ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
export const bookingConfigured = () => Boolean(process.env.AUTH_MICROSOFT_ENTRA_ID_ID && process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET && process.env.AUTH_MICROSOFT_ENTRA_ID_TENANT_ID && mailboxes().length);

/** Minutes that TZ is ahead of UTC at instant t. */
function tzOffsetMin(t: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date(t))
      .map((x) => [x.type, x.value]),
  );
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((asUtc - t) / 60000);
}
/** UTC instant for a wall-clock time in TZ. */
export function zoned(y: number, m: number, d: number, h: number, min = 0) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const off = tzOffsetMin(guess - tzOffsetMin(guess) * 60000);
  return guess - off * 60000;
}
/** Calendar date (y, m, d, weekday) in TZ for instant t. */
function zDate(t: number) {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

let cached: { token: string; exp: number } | null = null;
export async function appToken() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const res = await fetch(`https://login.microsoftonline.com/${process.env.AUTH_MICROSOFT_ENTRA_ID_TENANT_ID}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.AUTH_MICROSOFT_ENTRA_ID_ID ?? "",
      client_secret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET ?? "",
      grant_type: "client_credentials",
      scope: "https://graph.microsoft.com/.default",
    }),
    cache: "no-store",
  });
  const j = (await res.json()) as { access_token?: string; expires_in?: number; error_description?: string };
  if (!j.access_token) throw new Error(j.error_description?.split("\r")[0] ?? "Microsoft token request failed");
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return cached.token;
}

async function graph<T>(path: string, init: RequestInit = {}): Promise<T> {
  const t = await appToken();
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json", Prefer: 'outlook.timezone="UTC"', ...init.headers },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((body as { error?: { message?: string } }).error?.message ?? `Graph ${res.status}`);
  return body as T;
}

type Busy = { start: number; end: number }[];
async function busyTimes(from: number, to: number): Promise<Busy> {
  const [organizer] = mailboxes();
  const r = await graph<{ value: { scheduleItems?: { status: string; start: { dateTime: string }; end: { dateTime: string } }[] }[] }>(
    `/users/${encodeURIComponent(organizer)}/calendar/getSchedule`,
    {
      method: "POST",
      body: JSON.stringify({
        schedules: mailboxes(),
        startTime: { dateTime: new Date(from).toISOString().slice(0, 19), timeZone: "UTC" },
        endTime: { dateTime: new Date(to).toISOString().slice(0, 19), timeZone: "UTC" },
        availabilityViewInterval: 30,
      }),
    },
  );
  return r.value.flatMap((s) =>
    (s.scheduleItems ?? []).filter((i) => i.status !== "free").map((i) => ({ start: Date.parse(`${i.start.dateTime}Z`), end: Date.parse(`${i.end.dateTime}Z`) })),
  );
}

/** Candidate slots (UTC ms) inside opening hours, weekdays only, from now + notice to the horizon. */
function candidates(now: number) {
  const out: number[] = [];
  const earliest = now + MIN_NOTICE_H * 3600_000;
  for (let i = 0; i <= HORIZON_DAYS; i++) {
    const { y, m, d, wd } = zDate(now + i * 86400_000);
    if (wd === 0 || wd === 6) continue;
    for (let mins = OPEN_HOUR * 60; mins + SLOT_MIN <= CLOSE_HOUR * 60; mins += SLOT_MIN) {
      const t = zoned(y, m, d, Math.floor(mins / 60), mins % 60);
      if (t >= earliest) out.push(t);
    }
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

/** Slots where every team calendar is free. */
export async function freeSlots(now = Date.now()) {
  const c = candidates(now);
  if (!c.length) return [];
  const busy = await busyTimes(c[0], c[c.length - 1] + SLOT_MIN * 60_000);
  return c.filter((s) => {
    const e = s + SLOT_MIN * 60_000;
    return !busy.some((b) => b.start < e && b.end > s);
  });
}

export async function book(input: { start: number; name: string; email: string; company?: string; phone?: string; note?: string }) {
  const free = await freeSlots();
  if (!free.includes(input.start)) throw new Error("That time was just taken. Please pick another.");
  const [organizer, ...team] = mailboxes();
  const end = input.start + SLOT_MIN * 60_000;
  const lines = [
    `Booked from afterwave.org`,
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    input.company ? `Company: ${input.company}` : "",
    input.phone ? `Phone: ${input.phone}` : "",
    input.note ? `\nNote:\n${input.note}` : "",
  ].filter(Boolean);
  const ev = await graph<{ id: string; onlineMeeting?: { joinUrl?: string } }>(`/users/${encodeURIComponent(organizer)}/events`, {
    method: "POST",
    body: JSON.stringify({
      subject: `Afterwave call · ${input.name}${input.company ? ` (${input.company})` : ""}`,
      body: { contentType: "text", content: lines.join("\n") },
      start: { dateTime: new Date(input.start).toISOString().slice(0, 19), timeZone: "UTC" },
      end: { dateTime: new Date(end).toISOString().slice(0, 19), timeZone: "UTC" },
      attendees: [
        { emailAddress: { address: input.email, name: input.name }, type: "required" },
        ...team.map((address) => ({ emailAddress: { address }, type: "required" })),
      ],
      isOnlineMeeting: true,
      onlineMeetingProvider: "teamsForBusiness",
      allowNewTimeProposals: true,
      responseRequested: true,
    }),
  });
  return { id: ev.id, start: input.start, end };
}
