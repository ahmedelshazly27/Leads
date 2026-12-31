import type { NextRequest } from "next/server";
import { auth } from "@/auth";
import { accessToken, graph, GraphError } from "@/lib/graph";
import { changeDraft, formSettings, getDraft, handleLeads, keyInfo, LeadError, listDrafts, saveFormSettings } from "@/lib/lead-drafts";
import { EMAIL_RE, needsConsentCheck, toRow, type DraftStatus, type LeadDraft } from "@/lib/lead-types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function who() {
  const s = await auth();
  if (!s?.user) throw new LeadError(401, "unauthenticated");
  return { id: s.user.email ?? s.user.name ?? "unknown", name: s.user.name ?? s.user.email ?? "" };
}

// Without id: every draft, without message texts, plus the settings. With id: one full draft.
export async function GET(req: NextRequest) {
  return handleLeads(async () => {
    await who();
    const id = req.nextUrl.searchParams.get("id");
    if (id) return getDraft(id);
    const [drafts, forms, key] = await Promise.all([listDrafts(), formSettings(), keyInfo()]);
    return { drafts: drafts.map(toRow), forms, key };
  });
}

/** What a person can set by hand, and from which status. "Sending" is only ever set by a send. */
const MOVES: Partial<Record<DraftStatus, readonly DraftStatus[]>> = {
  Draft: ["Approved", "Not a fit"],
  Approved: ["Draft", "Could not send"],
  "Not a fit": ["Draft", "Approved", "Sent", "Replied", "Could not send"],
  Sent: ["Approved", "Could not send", "Sending"],
  Replied: ["Sent"],
  "Could not send": ["Sending"],
};
const OPEN: readonly DraftStatus[] = ["Draft", "Approved", "Could not send"];

type Body = { action?: string; ids?: unknown; id?: unknown; status?: DraftStatus; subject?: unknown; message?: unknown; email?: unknown; consent?: unknown; settings?: Record<string, unknown> };

export async function POST(req: NextRequest) {
  return handleLeads(async () => {
    const me = await who();
    const b = (await req.json().catch(() => ({}))) as Body;

    if (b.action === "settings") return { forms: await saveFormSettings(b.settings ?? {}, me.id) };

    if (b.action === "status") {
      const ids = Array.isArray(b.ids) ? b.ids.filter((x): x is string => typeof x === "string") : [];
      const from = b.status && MOVES[b.status];
      if (!from || !ids.length || ids.length > 50) throw new LeadError(400, "Choose 1 to 50 drafts.");
      const now = new Date().toISOString();
      const patch: Partial<LeadDraft> =
        b.status === "Sent" ? { status: "Sent", sentAt: now, sentBy: me.id, sentVia: "hand", sendNote: "" } : { status: b.status, reviewedBy: me.id, reviewedAt: now, sendNote: "" };
      if (b.status === "Could not send") patch.sendNote = "Check whether this went out before trying again.";
      const done: string[] = [];
      const errors: string[] = [];
      for (let i = 0; i < ids.length; i += 10) {
        await Promise.all(
          ids.slice(i, i + 10).map((id) =>
            changeDraft(id, from, patch, me.id).then(
              () => done.push(id),
              (e: unknown) => errors.push(e instanceof LeadError ? e.message : "Database unavailable"),
            ),
          ),
        );
      }
      if (!done.length) throw new LeadError(409, errors[0] ?? "Nothing changed.");
      return { done, errors };
    }

    if (typeof b.id !== "string") throw new LeadError(400, "id is required");

    if (b.action === "edit") {
      const message = typeof b.message === "string" ? b.message.trim() : "";
      const subject = typeof b.subject === "string" ? b.subject.trim() : "";
      const email = typeof b.email === "string" ? b.email.trim() : "";
      if (!message || !subject || message.length > 5000 || subject.length > 200) throw new LeadError(400, "Add a subject and a message.");
      if (email && !EMAIL_RE.test(email)) throw new LeadError(400, "That email address isn't valid.");
      const cur = await getDraft(b.id);
      const channel = email && (cur.channel === "email" || email !== cur.email) ? "email" : cur.channel === "email" ? (cur.formUrl ? "form" : "manual") : cur.channel;
      return changeDraft(b.id, OPEN, { message, subject, email, channel, ...(email !== cur.email ? { emailSource: "" } : {}) }, me.id);
    }

    if (b.action === "send") {
      const token = await accessToken(req).catch(() => {
        throw new LeadError(401, "Your Microsoft session ended. Sign in again.");
      });
      const d = await getDraft(b.id);
      if (d.channel !== "email" || !EMAIL_RE.test(d.email)) throw new LeadError(400, "This draft has no email address.");
      if (!d.subject || !d.message) throw new LeadError(400, "Add a subject and a message.");
      if (needsConsentCheck(d.country) && b.consent !== true) throw new LeadError(409, "Check the rules for this country first.");
      const text = signed(d.message, me.name);
      const claimed = await changeDraft(d.id, ["Approved"], { status: "Sending", sentVia: "email", sentBy: me.id, sentAt: new Date().toISOString(), sendNote: "" }, me.id);
      if (claimed.email !== d.email || claimed.message !== d.message || claimed.subject !== d.subject) {
        await changeDraft(d.id, ["Sending"], { status: "Approved" }, me.id);
        throw new LeadError(409, "The message was just edited. Read it again before sending.");
      }
      try {
        await graph(token, "/me/sendMail", {
          method: "POST",
          body: JSON.stringify({ message: { subject: d.subject, body: { contentType: "Text", content: text }, toRecipients: [{ emailAddress: { address: d.email } }] }, saveToSentItems: true }),
        });
      } catch (e) {
        // Outlook refused it, so nothing went out. Anything else is unclear and must not be retried blindly.
        const refused = e instanceof GraphError && e.status < 500;
        await changeDraft(
          d.id,
          ["Sending"],
          refused ? { status: "Approved", sendNote: "Outlook refused the last try." } : { status: "Could not send", sendNote: "No clear answer from Outlook. Check Sent Items before trying again." },
          me.id,
        );
        throw new LeadError(502, refused ? `Outlook didn't accept it: ${e.message}` : "No clear answer from Outlook. Check Sent Items before trying again.");
      }
      return changeDraft(d.id, ["Sending"], { status: "Sent", sentAt: new Date().toISOString() }, me.id);
    }
    throw new LeadError(400, "Unknown action");
  });
}

/** Drafts end with a name after a dash. Whoever sends signs. */
const signed = (message: string, name: string) => message.replace(/\n— [^\n]{1,40}\s*$/, `\n— ${name.split(" ")[0]}`);
