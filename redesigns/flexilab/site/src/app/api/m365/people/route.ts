import type { NextRequest } from "next/server";
import { accessToken, graph, handle, settle } from "@/lib/graph";

type User = { id: string; displayName: string; jobTitle: string | null; mail: string | null };

// The organisation directory with Teams presence.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const users = await graph<{ value: User[] }>(t, "/users?$top=100&$select=id,displayName,jobTitle,mail&$filter=accountEnabled eq true", {
      headers: { ConsistencyLevel: "eventual" },
    }).catch(() => graph<{ value: User[] }>(t, "/users?$top=100&$select=id,displayName,jobTitle,mail"));
    const ids = users.value.filter((u) => u.mail).map((u) => u.id).slice(0, 100);
    const presence = ids.length
      ? await settle(graph<{ value: { id: string; availability: string; activity: string }[] }>(t, "/communications/getPresencesByUserId", { method: "POST", body: JSON.stringify({ ids }) }))
      : { ok: true as const, data: { value: [] } };
    const p = presence.ok ? Object.fromEntries(presence.data.value.map((x) => [x.id, x.availability])) : {};
    return { users: users.value.filter((u) => u.mail).map((u) => ({ ...u, availability: p[u.id] ?? null })) };
  });
}
