import { saveBooking } from "@/lib/db";
import { book, bookingConfigured, CLOSE_HOUR, freeSlots, OPEN_HOUR, SLOT_MIN, TZ } from "@/lib/booking";

export const dynamic = "force-dynamic";

// GET: open slots. POST: book one. Public; no sign-in.
export async function GET() {
  if (!bookingConfigured()) return Response.json({ error: "Booking is not configured" }, { status: 503 });
  try {
    const slots = await freeSlots();
    return Response.json({ slots, tz: TZ, open: OPEN_HOUR, close: CLOSE_HOUR, minutes: SLOT_MIN }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Calendar unavailable" }, { status: 502 });
  }
}

const recent = new Map<string, number[]>();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export async function POST(req: Request) {
  if (!bookingConfigured()) return Response.json({ error: "Booking is not configured" }, { status: 503 });
  // Simple per-IP limit: 5 bookings per hour per server instance.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (hits.length >= 5) return Response.json({ error: "Too many requests. Try again later." }, { status: 429 });

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (clip(b.website, 200)) return Response.json({ ok: true }); // honeypot
  const name = clip(b.name, 120);
  const email = clip(b.email, 200);
  const start = Number(b.start);
  if (!name || !EMAIL.test(email) || !Number.isFinite(start)) return Response.json({ error: "Add your name, a valid email and a time." }, { status: 400 });
  if (b.consent !== true) return Response.json({ error: "Please accept the storage consent." }, { status: 400 });
  try {
    const r = await book({ start, name, email, company: clip(b.company, 120), phone: clip(b.phone, 40), note: clip(b.note, 2000) });
    recent.set(ip, [...hits, now]);
    await saveBooking({ start: new Date(r.start).toISOString(), end: new Date(r.end).toISOString(), name, email, company: clip(b.company, 120), phone: clip(b.phone, 40), note: clip(b.note, 2000), event_id: r.id }).catch(() => undefined);
    return Response.json({ ok: true, start: r.start, end: r.end });
  } catch (e) {
    const msg = (e as Error).message;
    return Response.json({ error: msg.startsWith("That time") ? msg : "We couldn't book that time. Please try again." }, { status: msg.startsWith("That time") ? 409 : 502 });
  }
}
