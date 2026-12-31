export const DRAFT_STATUSES = ["Draft", "Approved", "Sending", "Sent", "Replied", "Could not send", "Not a fit"] as const;
export type DraftStatus = (typeof DRAFT_STATUSES)[number];
export const SEGMENTS = ["Startup", "Test lab", "Robot supplier or integrator", "Factory"] as const;
export type Segment = (typeof SEGMENTS)[number];
export type Channel = "email" | "form" | "manual";

/** A company found by the lead finder. It stays a draft until someone on the team approves it. */
export type LeadDraft = {
  id: string;
  company: string;
  website: string;
  country: string;
  segment: Segment;
  score: number;
  why: string;
  signal: string;
  name: string;
  title: string;
  linkedin: string;
  email: string;
  emailSource: string;
  formUrl: string;
  channel: Channel;
  subject: string;
  message: string;
  sources: string[];
  notes: string;
  added: string;
  status: DraftStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  sentBy?: string;
  sentAt?: string;
  sentVia?: "email" | "form" | "hand";
  sendNote?: string;
};
export type LeadDraftRow = Omit<LeadDraft, "message" | "sources">;
/** The list leaves out the long texts; the drawer loads them one draft at a time. */
export function toRow(d: LeadDraft): LeadDraftRow {
  const r: Partial<LeadDraft> = { ...d };
  delete r.message;
  delete r.sources;
  return r as LeadDraftRow;
}

/** Settings for the scheduled contact-form sender. Off until someone switches it on. */
export type FormSettings = { on: boolean; firstName: string; lastName: string; email: string; perDay: number };
export const FORM_DEFAULTS: FormSettings = { on: false, firstName: "", lastName: "", email: "", perDay: 10 };

/** Rules on unasked business messages look stricter here, or the country is unknown: ask before sending. */
const STRICT = ["Germany", "Austria", "Denmark", "Italy", "Spain", "Poland"];
export const needsConsentCheck = (country: string) => !country || STRICT.includes(country);

export const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;
