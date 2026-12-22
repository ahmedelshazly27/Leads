import type { NextRequest } from "next/server";
import { accessToken, graph, handle, GraphError } from "@/lib/graph";

type List<T> = { value: T[] };
type Team = { id: string; displayName: string };
type Channel = { id: string; displayName: string; webUrl?: string };

// Without team/channel: the user's teams and their channels.
// With team and channel: that channel's latest messages.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const team = req.nextUrl.searchParams.get("team");
    const channel = req.nextUrl.searchParams.get("channel");
    if (team && channel) {
      return graph(t, `/teams/${encodeURIComponent(team)}/channels/${encodeURIComponent(channel)}/messages?$top=40`);
    }
    const teams = await graph<List<Team>>(t, "/me/joinedTeams?$select=id,displayName");
    const out = await Promise.all(
      teams.value.slice(0, 10).map(async (tm) => {
        const ch = await graph<List<Channel>>(t, `/teams/${tm.id}/channels?$select=id,displayName,webUrl`).catch(() => ({ value: [] as Channel[] }));
        return { id: tm.id, name: tm.displayName, channels: ch.value };
      }),
    );
    return { teams: out };
  });
}

// Post a message to a channel.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const b = (await req.json()) as { team: string; channel: string; text: string };
    if (!b.team || !b.channel || !b.text?.trim()) throw new GraphError(400, "bad_request", "team, channel and text are required");
    return graph(t, `/teams/${encodeURIComponent(b.team)}/channels/${encodeURIComponent(b.channel)}/messages`, {
      method: "POST",
      body: JSON.stringify({ body: { contentType: "text", content: b.text.trim() } }),
    });
  });
}
