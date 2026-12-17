// Demo data for the Afterwave workspace sketch. Everything here is fictional sample content.
export const IMG = "/sites/flexilab/img";

export type Person = { id: string; name: string; role: string; img: string; status: "available" | "meeting" | "away" | "focus"; load: number };
export const people: Person[] = [
  { id: "ahmed", name: "Ahmed El Shazly", role: "Co-founder · GTM", img: `${IMG}/Team-Ahmed.webp`, status: "available", load: 72 },
  { id: "ismail", name: "Ismail Elmasry", role: "Co-founder · Engineering", img: `${IMG}/Team-Ismail.webp`, status: "meeting", load: 88 },
  { id: "yusuf", name: "Yusuf Keklik", role: "Co-founder · Operations", img: `${IMG}/Team-Image.webp`, status: "focus", load: 64 },
  { id: "lena", name: "Lena Vos", role: "Robotics test engineer", img: `${IMG}/people/person-2.webp`, status: "available", load: 55 },
  { id: "omar", name: "Omar Haddad", role: "Embedded software engineer", img: `${IMG}/people/person-1.webp`, status: "away", load: 40 },
  { id: "mei", name: "Mei Tanaka", role: "Applied ML engineer", img: `${IMG}/people/person-3.webp`, status: "available", load: 80 },
];
export const byId = (id: string) => people.find((p) => p.id === id) ?? people[0];

export const stages = ["Lead", "Discovery", "Pilot", "Proposal", "Won"] as const;
export type Stage = (typeof stages)[number];
export type Deal = { id: string; company: string; value: number; service: string; owner: string; stage: Stage; next: string };
export const deals: Deal[] = [
  { id: "d1", company: "Nordwerk Automotive", value: 420000, service: "Robot health monitoring", owner: "ahmed", stage: "Pilot", next: "Pilot review · Thu" },
  { id: "d2", company: "Halden Robotics", value: 260000, service: "AI behaviour testing", owner: "ismail", stage: "Proposal", next: "Send SOW" },
  { id: "d3", company: "Meridian Battery Systems", value: 310000, service: "Test infrastructure", owner: "yusuf", stage: "Discovery", next: "Rig audit · Tue" },
  { id: "d4", company: "Corvane Logistics", value: 180000, service: "Robot health monitoring", owner: "ahmed", stage: "Lead", next: "Intro call" },
  { id: "d5", company: "Vantor Motion", value: 95000, service: "AI behaviour testing", owner: "mei", stage: "Discovery", next: "Scenario workshop" },
  { id: "d6", company: "Atlas Integrators", value: 540000, service: "Test infrastructure", owner: "yusuf", stage: "Won", next: "Kick-off · Mon" },
  { id: "d7", company: "Kestrel Research Lab", value: 70000, service: "AI behaviour testing", owner: "ismail", stage: "Lead", next: "Share deck" },
  { id: "d8", company: "Brightline Foods", value: 150000, service: "Robot health monitoring", owner: "ahmed", stage: "Pilot", next: "Baseline report" },
];

export const projects = [
  { name: "Nordwerk · weld cell pilot", service: "Robot health monitoring", progress: 64, robots: 12, owner: "lena", due: "Jan 30" },
  { name: "Atlas · rig integration", service: "Test infrastructure", progress: 22, robots: 4, owner: "omar", due: "Mar 14" },
  { name: "Brightline · palletiser baseline", service: "Robot health monitoring", progress: 81, robots: 6, owner: "lena", due: "Jan 09" },
  { name: "Halden · policy regression suite", service: "AI behaviour testing", progress: 47, robots: 3, owner: "mei", due: "Feb 20" },
];

export const invoices = [
  { no: "AW-2026-041", client: "Atlas Integrators", amount: 135000, status: "Paid", due: "Dec 02" },
  { no: "AW-2026-042", client: "Nordwerk Automotive", amount: 84000, status: "Sent", due: "Dec 28" },
  { no: "AW-2026-043", client: "Brightline Foods", amount: 37500, status: "Overdue", due: "Dec 10" },
  { no: "AW-2026-044", client: "Halden Robotics", amount: 52000, status: "Draft", due: "Jan 15" },
  { no: "AW-2026-045", client: "Meridian Battery Systems", amount: 24000, status: "Sent", due: "Jan 05" },
];

export const assets = [
  { id: "RB-1042", name: "6-axis arm · weld cell 3", site: "Nordwerk, Line B", health: 92, signal: "Vibration", trend: "stable" },
  { id: "RB-1047", name: "6-axis arm · weld cell 4", site: "Nordwerk, Line B", health: 61, signal: "Motor current", trend: "drift" },
  { id: "AMR-208", name: "Mobile robot · aisle 7", site: "Brightline, DC North", health: 78, signal: "Temperature", trend: "watch" },
  { id: "RIG-03", name: "Battery cycler rig", site: "Meridian, Lab 2", health: 97, signal: "Voltage", trend: "stable" },
  { id: "RIG-07", name: "Inverter HIL rig", site: "Atlas, Test hall", health: 88, signal: "NVH", trend: "stable" },
];

export const alerts = [
  { level: "high", text: "RB-1047 motor current 18% above baseline", where: "Nordwerk · Line B", time: "12 min" },
  { level: "mid", text: "Policy v3.2 failed 2 of 40 pick scenarios", where: "Halden · regression suite", time: "1 h" },
  { level: "low", text: "AMR-208 temperature trending up", where: "Brightline · DC North", time: "3 h" },
];

export type Mail = { id: string; from: string; email: string; subject: string; preview: string; body: string; time: string; unread: boolean; deal?: string; flag?: boolean };
export const mails: Mail[] = [
  {
    id: "m1", from: "Sanne de Graaf", email: "s.degraaf@nordwerk.example", subject: "Pilot results for weld cell 4", time: "09:42", unread: true, deal: "Nordwerk Automotive", flag: true,
    preview: "Thanks for the baseline report. The drift on RB-1047 lines up with what our maintenance team saw…",
    body: "Hi Ahmed,\n\nThanks for the baseline report. The drift on RB-1047 lines up with what our maintenance team saw last week, which is a good sign for the pilot.\n\nCould we walk through the anomaly thresholds on Thursday and discuss extending monitoring to Line C?\n\nBest,\nSanne",
  },
  {
    id: "m2", from: "Jonas Berg", email: "jonas@halden.example", subject: "Re: Statement of work", time: "08:15", unread: true, deal: "Halden Robotics",
    preview: "Legal has two small comments on section 4. Otherwise we're aligned on scope and the regression suite…",
    body: "Hi Ismail,\n\nLegal has two small comments on section 4 (data retention). Otherwise we're aligned on scope and the regression suite timeline.\n\nI'll send the redlines this afternoon.\n\nJonas",
  },
  {
    id: "m3", from: "Priya Nair", email: "priya@meridian.example", subject: "Lab 2 access for rig audit", time: "Yesterday", unread: false, deal: "Meridian Battery Systems",
    preview: "Badges are booked for Tuesday 10:00. Please bring the equipment list so security can sign it off…",
    body: "Hi Yusuf,\n\nBadges are booked for Tuesday 10:00. Please bring the equipment list so security can sign it off at reception.\n\nPriya",
  },
  {
    id: "m4", from: "OneDrive", email: "no-reply@onedrive.example", subject: "Lena shared “Nordwerk baseline v3.xlsx”", time: "Yesterday", unread: false,
    preview: "Lena Vos shared a file with you. Open it in OneDrive to view or edit.",
    body: "Lena Vos shared “Nordwerk baseline v3.xlsx” with you.\n\nOpen it in OneDrive to view or edit.",
  },
  {
    id: "m5", from: "Marco Rossi", email: "marco@vantor.example", subject: "Scenario workshop agenda", time: "Mon", unread: false, deal: "Vantor Motion",
    preview: "Attached is the draft agenda. We'd like to focus on the pick-and-place policy and edge cases…",
    body: "Hi Mei,\n\nAttached is the draft agenda. We'd like to focus on the pick-and-place policy and edge cases around reflective packaging.\n\nMarco",
  },
];

// Calendar: day 0-4 (Mon-Fri), start/end in hours
export type Ev = { id: string; day: number; start: number; end: number; title: string; who: string; teams?: boolean; kind: "client" | "internal" | "focus" };
export const events: Ev[] = [
  { id: "e1", day: 0, start: 9, end: 10, title: "Atlas kick-off", who: "Atlas Integrators", teams: true, kind: "client" },
  { id: "e2", day: 0, start: 13, end: 14, title: "Pipeline review", who: "Co-founders", teams: true, kind: "internal" },
  { id: "e3", day: 1, start: 10, end: 12, title: "Meridian rig audit", who: "Meridian · Lab 2", kind: "client" },
  { id: "e4", day: 1, start: 14, end: 16, title: "Focus: anomaly model", who: "Mei Tanaka", kind: "focus" },
  { id: "e5", day: 2, start: 9.5, end: 10.5, title: "Engineering stand-up", who: "Team", teams: true, kind: "internal" },
  { id: "e6", day: 2, start: 15, end: 16, title: "Vantor scenario workshop", who: "Vantor Motion", teams: true, kind: "client" },
  { id: "e7", day: 3, start: 11, end: 12, title: "Nordwerk pilot review", who: "Nordwerk Automotive", teams: true, kind: "client" },
  { id: "e8", day: 3, start: 16, end: 17, title: "Hiring sync", who: "Co-founders", teams: true, kind: "internal" },
  { id: "e9", day: 4, start: 10, end: 11, title: "Halden SOW redlines", who: "Halden Robotics", teams: true, kind: "client" },
  { id: "e10", day: 4, start: 13, end: 15, title: "Focus: proposal writing", who: "Ahmed El Shazly", kind: "focus" },
];

export type FileItem = { name: string; type: "folder" | "xlsx" | "docx" | "pptx" | "pdf" | "csv"; modified: string; by: string; size: string; shared?: number };
export const folders: FileItem[] = [
  { name: "Clients", type: "folder", modified: "Today", by: "yusuf", size: "48 items" },
  { name: "Pilots", type: "folder", modified: "Today", by: "lena", size: "23 items" },
  { name: "Sales & proposals", type: "folder", modified: "Yesterday", by: "ahmed", size: "31 items" },
  { name: "Engineering", type: "folder", modified: "Mon", by: "ismail", size: "112 items" },
];
export const files: FileItem[] = [
  { name: "Nordwerk baseline v3.xlsx", type: "xlsx", modified: "Today 08:10", by: "lena", size: "2.4 MB", shared: 4 },
  { name: "Halden SOW v2.docx", type: "docx", modified: "Yesterday", by: "ismail", size: "180 KB", shared: 3 },
  { name: "Afterwave pitch Q1.pptx", type: "pptx", modified: "Yesterday", by: "ahmed", size: "14 MB", shared: 6 },
  { name: "RB-1047 motor current.csv", type: "csv", modified: "Mon", by: "omar", size: "36 MB" },
  { name: "Meridian rig equipment list.pdf", type: "pdf", modified: "Mon", by: "yusuf", size: "640 KB", shared: 2 },
  { name: "Policy v3.2 regression report.pdf", type: "pdf", modified: "Fri", by: "mei", size: "1.1 MB", shared: 5 },
];

export type Msg = { who: string; text: string; time: string };
export const channels: { id: string; name: string; unread: number; msgs: Msg[] }[] = [
  {
    id: "general", name: "General", unread: 0,
    msgs: [
      { who: "yusuf", text: "Reminder: offsite planning doc is in OneDrive › Company.", time: "Mon" },
      { who: "ahmed", text: "Thanks, added the GTM section.", time: "Mon" },
    ],
  },
  {
    id: "nordwerk", name: "Nordwerk pilot", unread: 3,
    msgs: [
      { who: "lena", text: "RB-1047 just crossed the motor-current threshold again. Pulling the last 24h now.", time: "09:31" },
      { who: "omar", text: "Firmware on that controller was updated Friday. Could be related.", time: "09:34" },
      { who: "ismail", text: "Let's compare against the pre-update baseline before we flag it to Sanne.", time: "09:40" },
      { who: "lena", text: "Uploaded the CSV to Pilots › Nordwerk. Drift starts right after the update.", time: "09:52" },
    ],
  },
  {
    id: "gtm", name: "GTM", unread: 1,
    msgs: [
      { who: "ahmed", text: "Halden legal comments coming today, we should be able to sign before the holidays.", time: "08:20" },
      { who: "yusuf", text: "Meridian audit confirmed for Tuesday. I'll take the equipment list.", time: "08:47" },
    ],
  },
  {
    id: "eng", name: "Engineering", unread: 0,
    msgs: [
      { who: "mei", text: "Policy v3.2 regression report is up. Two failures, both reflective packaging.", time: "Fri" },
      { who: "ismail", text: "Nice catch. Let's add those as permanent scenarios.", time: "Fri" },
    ],
  },
];

export const integrations = [
  { id: "outlook", name: "Outlook", desc: "Mail threads are matched to deals and clients automatically.", synced: "2 min ago", scope: "Mail.Read · Mail.Send" },
  { id: "calendar", name: "Outlook Calendar", desc: "Meetings, rig bookings and site visits in one schedule.", synced: "2 min ago", scope: "Calendars.ReadWrite" },
  { id: "onedrive", name: "OneDrive", desc: "Test records, reports and proposals linked to each project.", synced: "5 min ago", scope: "Files.ReadWrite.All" },
  { id: "teams", name: "Teams", desc: "Project channels, alerts and one-click meeting links.", synced: "1 min ago", scope: "ChannelMessage.Send · OnlineMeetings" },
];

export const eur = (n: number) => (n >= 1e6 ? `€${(n / 1e6).toFixed(2)}M` : `€${Math.round(n / 1000)}k`);
