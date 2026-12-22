// Company OS records. Starts empty; nothing here is sample content.
export const IMG = "/sites/flexilab/img";
export const TODAY = new Date();

/* ---------- companies & ownership ---------- */
export type Co = "flexilab" | "afterwave" | "shared";
export type Scope = "all" | Co;
export const companies: Record<Co, { name: string; tag: string }> = {
  flexilab: { name: "Flexilab", tag: "Engineering infrastructure" },
  afterwave: { name: "Afterwave", tag: "Physical AI assurance" },
  shared: { name: "Shared", tag: "Founders & intercompany" },
};
export const inScope = (s: Scope, co: Co) => s === "all" || s === co;

/* ---------- people ---------- */
export type Person = {
  id: string;
  name: string;
  role: string;
  img: string;
  co: Co;
  kind: "founder" | "employee" | "contractor";
  status: "available" | "meeting" | "away" | "focus";
  load: number;
  owns?: string[];
  authority?: string;
  leave?: string;
};
export const people: Person[] = [];
export const byId = (id: string): Person => people.find((p) => p.id === id) ?? { id, name: id, role: "", img: "", co: "shared", kind: "employee", status: "available", load: 0 };
export const founders = people.filter((p) => p.kind === "founder");

/* ---------- CRM ---------- */
export const stages = ["Lead", "Discovery", "Pilot", "Proposal", "Won"] as const;
export type Stage = (typeof stages)[number];
export const stageProb: Record<Stage, number> = { Lead: 0.1, Discovery: 0.25, Pilot: 0.5, Proposal: 0.7, Won: 1 };
export type Deal = { id: string; company: string; contact: string; value: number; service: string; owner: string; stage: Stage; next: string; co: Co; idle: number; close: string };
export const deals: Deal[] = [];

export type Lead = { id: string; org: string; contact: string; source: string; owner: string | null; created: string; note: string; co: Co };
export const leads: Lead[] = [];

export type Org = { name: string; type: "Customer" | "Prospect" | "Supplier" | "Partner"; co: Co; contacts: string[]; lastTouch: string; domain?: string; industry?: string };
export const orgs: Org[] = [];

export const proposals = [] as { id: string; deal: string; value: number; sent: string; expires: string; status: string }[];
export const pilots = [] as { deal: string; scope: string; start: string; end: string; criteria: { c: string; ok: boolean }[] }[];

/* ---------- contracts ---------- */
export type Contract = { name: string; party: string; co: Co; type: string; renewal: string; value: number; obligation: string; daysLeft: number };
export const contracts: Contract[] = [];

/* ---------- finance ---------- */
export const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const finance: Record<"flexilab" | "afterwave", { cash: number; burn: number; rev: number[]; cost: number[] }> = {
  flexilab: { cash: 0, burn: 0, rev: [0, 0, 0, 0, 0, 0], cost: [0, 0, 0, 0, 0, 0] },
  afterwave: { cash: 0, burn: 0, rev: [0, 0, 0, 0, 0, 0], cost: [0, 0, 0, 0, 0, 0] },
};
export type Invoice = { no: string; client: string; amount: number; status: "Paid" | "Sent" | "Overdue" | "Draft"; due: string; co: Co };
export const invoices: Invoice[] = [];
export type Bill = { id: string; vendor: string; amount: number; due: string; co: Co; category: string | null; recurring?: boolean; flag?: string };
export const bills: Bill[] = [];
export const purchaseOrders = [] as { po: string; vendor: string; item: string; amount: number; status: string; co: Co }[];
export const assetKinds = ["Hardware", "Test equipment", "Robot", "Software", "Cloud", "Vehicle"] as const;
export type AssetItem = { id: string; name: string; kind: (typeof assetKinds)[number]; co: Co; cost: number; renews: string; holder?: string; location?: string; serial?: string; project?: string; source?: string };
export const companyAssets: AssetItem[] = [];
export type Ico = { id: string; from: "flexilab" | "afterwave"; to: "flexilab" | "afterwave"; desc: string; amount: number; month: string; status: "Pending approval" | "Approved" | "Invoiced" };
export const intercompany: Ico[] = [];

/* ---------- projects ---------- */
export type Task = { id: string; title: string; owner: string | null; due: string; overdue?: boolean; done?: boolean; co: Co; project?: string; source?: string; dependsOn?: string };
export type Project = {
  id: string;
  name: string;
  co: Co;
  customer: string;
  pm: string;
  service: string;
  budget: number;
  spent: number;
  revenue: number;
  progress: number;
  health: "On track" | "At risk" | "Blocked";
  milestones: { name: string; due: string; done: boolean }[];
  deliverables: string[];
  risks: { text: string; level: "high" | "mid" | "low" }[];
  channel: string;
  folder: string;
  team?: string[];
  start?: string;
  end?: string;
  connections?: { teams: boolean; onedrive: boolean; planner?: boolean };
};
export const services = ["Robot health monitoring", "AI behaviour testing", "Test infrastructure", "Internal"] as const;
export const milestoneTemplates: Record<string, string[]> = {
  "Robot health monitoring": ["Kick-off & site survey", "Sensors installed", "Baseline captured", "Thresholds agreed", "Pilot report"],
  "AI behaviour testing": ["Kick-off & scope", "Scenario library v1", "First regression run", "Nightly regression live", "Handover"],
  "Test infrastructure": ["Kick-off", "Rig design review", "Build & integration", "Factory acceptance test", "Site acceptance test"],
  Internal: ["Kick-off", "First release", "Rollout"],
};
export const folderTemplate = ["01 Contracts & SOW", "02 Technical", "03 Data", "04 Deliverables", "05 Meetings"];
export const teamsTeams: Record<Co, string> = { afterwave: "Afterwave", flexilab: "Flexilab Engineering", shared: "Founders" };
export const projects: Project[] = [];
export const tasks: Task[] = [];

/* ---------- approvals & decisions ---------- */
export type Approval = { id: string; title: string; kind: "Equity" | "External email" | "Intercompany" | "Contract" | "Spend" | "CRM" | "Tasks"; by: string; co: Co; level: 1 | 2 | 3 | 4; detail: string; evidence: string[]; status: "pending" | "approved" | "rejected"; preview?: string };
export const approvals: Approval[] = [];

/* ---------- AI agents ---------- */
export const agents = [] as { id: string; name: string; does: string; level: number; runs: number; last: string; tools: string[] }[];
export const permLevels = [
  { level: 1, cap: "Read and analyze", policy: "Automatic" },
  { level: 2, cap: "Draft and recommend", policy: "Automatic" },
  { level: 3, cap: "Create internal records and tasks", policy: "Automatic within approved rules" },
  { level: 4, cap: "External communications and sensitive changes", policy: "Explicit approval" },
];

export type Insight = { id: string; agent: string; kind: "Risk" | "Opportunity" | "Recommendation"; text: string; co: Co; go?: string };
export const insights: Insight[] = [];

export type Audit = { id?: string; t: string; actor: string; action: string; accessed: string; changed: string; approval: string };
export const audit: Audit[] = [];

export const activity = [] as { t: string; who: string; text: string; co: Co; src: string }[];

/* ---------- equity ---------- */
export const capTables: Record<"flexilab" | "afterwave", { holder: string; shares: number; kind: string }[]> = { flexilab: [], afterwave: [] };
export const grants = [] as { who: string; co: Co; shares: number; start: string }[];
export const vestStatus = (start: string, total: number) => {
  const s = new Date(start);
  const m = (TODAY.getFullYear() - s.getFullYear()) * 12 + (TODAY.getMonth() - s.getMonth());
  const vested = m < 12 ? 0 : Math.min(total, Math.round((total * m) / 48));
  return { months: m, vested, cliffIn: Math.max(0, 12 - m) };
};

/* ---------- Microsoft 365 ---------- */
export type Mail = { id: string; from: string; email: string; subject: string; preview: string; body: string; time: string; unread: boolean; deal?: string; co: Co; ai: "Opportunity" | "Needs reply" | "FYI" | "New lead"; waiting?: string };
export const mails: Mail[] = [];

export type Ev = { id: string; day: number; start: number; end: number; title: string; who: string; teams?: boolean; kind: "client" | "internal" | "focus"; co: Co; past?: boolean };
export const weekDays = ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"];
export const TODAY_IDX = 3;
export const events: Ev[] = [];
export const eventNotes: Record<string, string> = {};
export const meetingIntel = {} as Record<string, { summary: string; decisions: string[]; actions: { title: string; owner: string; due: string }[]; followUp: string }>;

export type FileItem = { name: string; type: "xlsx" | "docx" | "pptx" | "pdf" | "csv"; modified: string; by: string; size: string; co: Co; cat: string; version: string; expires?: string; linked?: string; summary: string; ai?: boolean };
export const taxonomy: Record<Co, string[]> = {
  flexilab: ["Corporate", "Finance", "Customers", "Engineering", "IP"],
  afterwave: ["Corporate", "Finance", "Customers", "Robotics", "AI", "IP"],
  shared: ["Founders", "Shared policies", "Intercompany agreements"],
};
export const docs: FileItem[] = [];

export type Msg = { who: string; text: string; time: string };
export const channels: { id: string; name: string; unread: number; co: Co; msgs: Msg[] }[] = [];

/* ---------- governance ---------- */
export const roles = [] as { who: string; role: string; access: string }[];
export const policies = [] as { name: string; rule: string }[];
export const subscriptions = [] as { resource: string; expires: string; status: string; delta: string }[];
export const integrations = [
  { id: "outlook", name: "Outlook", desc: "Read, search, categorise, draft and send email.", scope: "Mail.ReadWrite · Mail.Send (delegated)" },
  { id: "calendar", name: "Calendar", desc: "Availability, meetings and transcripts.", scope: "Calendars.ReadWrite · OnlineMeetingTranscript.Read" },
  { id: "teams", name: "Teams", desc: "Search chats, channels and conversations.", scope: "Chat.Read · ChannelMessage.Read.All" },
  { id: "onedrive", name: "OneDrive", desc: "Search, preview, organise and link documents.", scope: "Files.ReadWrite.All · Sites.Read.All" },
];

export const eur = (n: number) => (Math.abs(n) >= 1e6 ? `€${(n / 1e6).toFixed(2)}M` : Math.abs(n) >= 1000 ? `€${Math.round(n / 1000)}k` : `€${n}`);
export const eurFull = (n: number) => `€${n.toLocaleString("en-US")}`;
