import { addDrafts, changeDraft, domainOf, formSettings, handleLeads, LeadError, listDrafts, requireKey } from "@/lib/lead-drafts";
import { needsConsentCheck } from "@/lib/lead-types";

export const dynamic = "force-dynamic";

// The scheduled tasks' entrance. The key can add drafts and report on contact forms the team
// approved. It cannot approve, edit or delete anything, or read messages that are not approved.

const day = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Amsterdam" });

// Known domains, and the approved contact forms still allowed today when form sending is on.
export async function GET(req: Request) {
  return handleLeads(async () => {
    await requireKey(req);
    const [drafts, settings] = await Promise.all([listDrafts(), formSettings()]);
    const today = day(new Date().toISOString());
    const used = drafts.filter((d) => d.sentVia === "form" && d.sentAt && day(d.sentAt) === today).length;
    const forms = settings.on
      ? drafts
          .filter((d) => d.status === "Approved" && d.channel === "form" && !needsConsentCheck(d.country))
          .sort((a, b) => b.score - a.score)
          .slice(0, Math.max(0, settings.perDay - used))
          .map(({ id, company, formUrl, subject, message }) => ({ id, company, formUrl, subject, message }))
      : [];
    return {
      domains: drafts.map((d) => domainOf(d.website)),
      sending: settings.on ? { firstName: settings.firstName, lastName: settings.lastName, email: settings.email } : null,
      forms,
      stuck: drafts.filter((d) => d.status === "Sending" && d.sentVia === "form").map((d) => d.id),
    };
  });
}

export async function POST(req: Request) {
  return handleLeads(async () => {
    await requireKey(req);
    const b = (await req.json().catch(() => null)) as { leads?: unknown } | null;
    if (!Array.isArray(b?.leads) || !b.leads.length || b.leads.length > 100) throw new LeadError(400, "Send 1 to 100 leads.");
    return addDrafts(b.leads);
  });
}

// Claim a form before submitting it, then report what happened.
export async function PATCH(req: Request) {
  return handleLeads(async () => {
    await requireKey(req);
    const b = (await req.json().catch(() => ({}))) as { id?: unknown; status?: unknown; note?: unknown };
    if (typeof b.id !== "string") throw new LeadError(400, "id is required");
    const sendNote = typeof b.note === "string" ? b.note.slice(0, 300) : "";
    const now = new Date().toISOString();
    if (b.status === "Sending") {
      const [settings, d] = await Promise.all([formSettings(), listDrafts().then((l) => l.find((x) => x.id === b.id))]);
      if (!settings.on) throw new LeadError(409, "Form sending is off.");
      if (d?.channel !== "form" || needsConsentCheck(d.country)) throw new LeadError(409, "This one is not for the form sender.");
      await changeDraft(b.id, ["Approved"], { status: "Sending", sentVia: "form", sentAt: now, sentBy: "Form sender", sendNote: "" }, "Form sender");
    } else if (b.status === "Sent" || b.status === "Could not send") {
      await changeDraft(b.id, ["Sending"], { status: b.status, sentAt: now, sendNote }, "Form sender");
    } else throw new LeadError(400, "Unknown status");
    return { ok: true };
  });
}
