import type { NextRequest } from "next/server";
import { accessToken, graph, handle, GraphError } from "@/lib/graph";

// Without id: the user's recent 1:1 and group chats. With id: that chat's messages.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const id = req.nextUrl.searchParams.get("id");
    if (id) return graph(t, `/me/chats/${encodeURIComponent(id)}/messages?$top=40`);
    return graph(t, "/me/chats?$top=25&$expand=members,lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc");
  });
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const b = (await req.json()) as { id: string; text: string };
    if (!b.id || !b.text?.trim()) throw new GraphError(400, "bad_request", "id and text are required");
    return graph(t, `/chats/${encodeURIComponent(b.id)}/messages`, { method: "POST", body: JSON.stringify({ body: { contentType: "text", content: b.text.trim() } }) });
  });
}
