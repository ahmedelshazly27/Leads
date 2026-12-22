import { bookingConfigured } from "@/lib/booking";
import { dbConfigured, loadAll } from "@/lib/db";

export const dynamic = "force-dynamic";

// Public, values-free status check: is each backend configured and reachable.
export async function GET() {
  let db = false;
  if (dbConfigured()) db = await loadAll().then(() => true, () => false);
  return Response.json({ db, booking: bookingConfigured() }, { headers: { "Cache-Control": "no-store" } });
}
