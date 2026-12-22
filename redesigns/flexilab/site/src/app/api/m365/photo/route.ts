import type { NextRequest } from "next/server";
import { accessToken, GRAPH } from "@/lib/graph";

// Profile photo for the signed-in user (no id) or a colleague. 404 when none is set.
export async function GET(req: NextRequest) {
  try {
    const t = await accessToken(req);
    const id = req.nextUrl.searchParams.get("id");
    const path = id ? `/users/${encodeURIComponent(id)}/photos/96x96/$value` : "/me/photos/96x96/$value";
    const res = await fetch(`${GRAPH}${path}`, { headers: { Authorization: `Bearer ${t}` }, cache: "no-store" });
    if (!res.ok) return new Response(null, { status: 404 });
    return new Response(res.body, { headers: { "Content-Type": res.headers.get("Content-Type") ?? "image/jpeg", "Cache-Control": "private, max-age=3600" } });
  } catch {
    return new Response(null, { status: 401 });
  }
}
