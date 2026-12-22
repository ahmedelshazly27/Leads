import { auth } from "@/auth";
import { apply, dbConfigured, isCollection, loadAll, type Op } from "@/lib/db";

export const dynamic = "force-dynamic";

// All Company OS records. Signed-in users only (also enforced by the proxy).
export async function GET() {
  const s = await auth();
  if (!s?.user) return Response.json({ error: "unauthenticated" }, { status: 401 });
  if (!dbConfigured()) return Response.json({ error: "Database not configured" }, { status: 503 });
  try {
    return Response.json(await loadAll());
  } catch {
    return Response.json({ error: "Database unavailable" }, { status: 502 });
  }
}

export async function POST(req: Request) {
  const s = await auth();
  if (!s?.user) return Response.json({ error: "unauthenticated" }, { status: 401 });
  if (!dbConfigured()) return Response.json({ error: "Database not configured" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { ops?: Op[] } | null;
  const ops = (body?.ops ?? []).filter((o) => o && isCollection(o.c) && typeof o.id === "string" && o.id.length > 0 && o.id.length < 200);
  if (!ops.length || ops.length > 500) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    await apply(ops, s.user.email ?? s.user.name ?? "unknown");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Database unavailable" }, { status: 502 });
  }
}
