import type { NextRequest } from "next/server";
import { accessToken, graph, handle, GraphError } from "@/lib/graph";

const SELECT = "id,subject,bodyPreview,body,from,receivedDateTime,isRead,inferenceClassification,flag,conversationId,webLink,categories";

// Inbox list. Bodies come back as plain text so nothing from a sender's HTML is rendered.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const folder = req.nextUrl.searchParams.get("folder") === "sent" ? "sentitems" : "inbox";
    const q = req.nextUrl.searchParams.get("q");
    const query = q
      ? `$search="${q.replace(/"/g, "")}"&$top=30&$select=${SELECT}`
      : `$top=30&$orderby=receivedDateTime desc&$select=${SELECT}`;
    return graph(t, `/me/mailFolders/${folder}/messages?${query}`, { prefer: ['outlook.body-content-type="text"'] });
  });
}

// Mark read / unread, flag.
export async function PATCH(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const { id, isRead, flagged } = (await req.json()) as { id: string; isRead?: boolean; flagged?: boolean };
    if (!id) throw new GraphError(400, "bad_request", "id is required");
    const body: Record<string, unknown> = {};
    if (typeof isRead === "boolean") body.isRead = isRead;
    if (typeof flagged === "boolean") body.flag = { flagStatus: flagged ? "flagged" : "notFlagged" };
    return graph(t, `/me/messages/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });
  });
}

// Reply to a message, or send a new one.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const b = (await req.json()) as { replyTo?: string; text: string; to?: string[]; subject?: string };
    if (!b.text?.trim()) throw new GraphError(400, "bad_request", "text is required");
    if (b.replyTo) {
      await graph(t, `/me/messages/${encodeURIComponent(b.replyTo)}/reply`, { method: "POST", body: JSON.stringify({ comment: b.text }) });
      return { ok: true };
    }
    if (!b.to?.length || !b.subject) throw new GraphError(400, "bad_request", "to and subject are required");
    await graph(t, "/me/sendMail", {
      method: "POST",
      body: JSON.stringify({
        message: { subject: b.subject, body: { contentType: "Text", content: b.text }, toRecipients: b.to.map((address) => ({ emailAddress: { address } })) },
        saveToSentItems: true,
      }),
    });
    return { ok: true };
  });
}
