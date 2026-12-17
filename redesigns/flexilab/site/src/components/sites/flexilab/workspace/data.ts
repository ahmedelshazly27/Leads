// Company OS demo data. Everything here is fictional sample content.
export const IMG = "/sites/flexilab/img";
export const TODAY = new Date("2026-12-17T14:20:00");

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
export const people: Person[] = [
  { id: "ahmed", name: "Ahmed El Shazly", role: "Co-founder · GTM & partnerships", img: `${IMG}/Team-Ahmed.webp`, co: "shared", kind: "founder", status: "available", load: 72, owns: ["Sales pipeline", "Proposals & pricing", "Brand & marketing"], authority: "Commercial commitments up to €250k" },
  { id: "ismail", name: "Ismail Elmasry", role: "Co-founder · Engineering", img: `${IMG}/Team-Ismail.webp`, co: "shared", kind: "founder", status: "meeting", load: 88, owns: ["Engineering delivery", "Technical architecture", "Hiring (engineering)"], authority: "Engineering spend up to €40k" },
  { id: "yusuf", name: "Yusuf Keklik", role: "Co-founder · Operations & finance", img: `${IMG}/Team-Image.webp`, co: "shared", kind: "founder", status: "focus", load: 64, owns: ["Finance & accounting", "Legal & contracts", "Procurement"], authority: "Payments up to €25k · contract signature", leave: "Dec 28 – Jan 2" },
  { id: "lena", name: "Lena Vos", role: "Robotics test engineer", img: `${IMG}/people/person-2.webp`, co: "afterwave", kind: "employee", status: "available", load: 55, leave: "Dec 23 – Jan 3" },
  { id: "omar", name: "Omar Haddad", role: "Embedded engineer (contract)", img: `${IMG}/people/person-1.webp`, co: "flexilab", kind: "contractor", status: "away", load: 40 },
  { id: "mei", name: "Mei Tanaka", role: "Applied ML engineer", img: `${IMG}/people/person-3.webp`, co: "afterwave", kind: "employee", status: "available", load: 80 },
];
export const byId = (id: string) => people.find((p) => p.id === id) ?? people[0];
export const founders = people.filter((p) => p.kind === "founder");

/* ---------- CRM ---------- */
export const stages = ["Lead", "Discovery", "Pilot", "Proposal", "Won"] as const;
export type Stage = (typeof stages)[number];
export const stageProb: Record<Stage, number> = { Lead: 0.1, Discovery: 0.25, Pilot: 0.5, Proposal: 0.7, Won: 1 };
export type Deal = { id: string; company: string; contact: string; value: number; service: string; owner: string; stage: Stage; next: string; co: Co; idle: number; close: string };
export const deals: Deal[] = [
  { id: "d1", company: "Nordwerk Automotive", contact: "Sanne de Graaf", value: 420000, service: "Robot health monitoring", owner: "ahmed", stage: "Pilot", next: "Pilot review · today 11:00", co: "afterwave", idle: 0, close: "Feb" },
  { id: "d2", company: "Halden Robotics", contact: "Jonas Berg", value: 260000, service: "AI behaviour testing", owner: "ismail", stage: "Proposal", next: "Return SOW redlines", co: "afterwave", idle: 1, close: "Dec" },
  { id: "d3", company: "Meridian Battery Systems", contact: "Priya Nair", value: 310000, service: "Test infrastructure", owner: "yusuf", stage: "Discovery", next: "Rig audit · Tue", co: "flexilab", idle: 2, close: "Mar" },
  { id: "d4", company: "Corvane Logistics", contact: "Elif Demir", value: 180000, service: "Robot health monitoring", owner: "ahmed", stage: "Lead", next: "Intro call", co: "afterwave", idle: 16, close: "Apr" },
  { id: "d5", company: "Vantor Motion", contact: "Marco Rossi", value: 95000, service: "AI behaviour testing", owner: "mei", stage: "Discovery", next: "Scenario workshop", co: "afterwave", idle: 4, close: "Mar" },
  { id: "d6", company: "Atlas Integrators", contact: "Tom Lindqvist", value: 540000, service: "Test infrastructure", owner: "yusuf", stage: "Won", next: "Kick-off done", co: "flexilab", idle: 3, close: "Nov" },
  { id: "d7", company: "Kestrel Research Lab", contact: "Dr. Hana Ito", value: 70000, service: "AI behaviour testing", owner: "ismail", stage: "Lead", next: "Share deck", co: "afterwave", idle: 22, close: "May" },
  { id: "d8", company: "Brightline Foods", contact: "Owen Price", value: 150000, service: "Robot health monitoring", owner: "ahmed", stage: "Proposal", next: "Proposal expires Dec 21", co: "afterwave", idle: 9, close: "Jan" },
];

export type Lead = { id: string; org: string; contact: string; source: string; owner: string | null; created: string; note: string; co: Co };
export const leads: Lead[] = [
  { id: "l1", org: "Sora Warehouse Systems", contact: "Kenji Mori", source: "Website form", owner: null, created: "Dec 15", note: "AMR fleet of 60, wants uptime analytics", co: "afterwave" },
  { id: "l2", org: "Velde Agritech", contact: "Ruth Velde", source: "Hannover Messe", owner: "ahmed", created: "Dec 11", note: "Harvesting robot validation", co: "afterwave" },
  { id: "l3", org: "Ostrava Drives", contact: "Petr Novák", source: "Referral · Atlas", owner: null, created: "Dec 09", note: "Needs HIL bench for motor controllers", co: "flexilab" },
];

export type Org = { name: string; type: "Customer" | "Prospect" | "Supplier" | "Partner"; co: Co; contacts: string[]; lastTouch: string; domain?: string; industry?: string };
export const orgs: Org[] = [
  { name: "Atlas Integrators", type: "Customer", co: "flexilab", contacts: ["Tom Lindqvist", "Ana Ruiz"], lastTouch: "Dec 14" },
  { name: "Nordwerk Automotive", type: "Customer", co: "afterwave", contacts: ["Sanne de Graaf", "Felix Brandt"], lastTouch: "Today" },
  { name: "Brightline Foods", type: "Prospect", co: "afterwave", contacts: ["Owen Price"], lastTouch: "Dec 08" },
  { name: "Halden Robotics", type: "Prospect", co: "afterwave", contacts: ["Jonas Berg", "Liv Halden"], lastTouch: "Today" },
  { name: "Meridian Battery Systems", type: "Prospect", co: "flexilab", contacts: ["Priya Nair"], lastTouch: "Yesterday" },
  { name: "Vantor Motion", type: "Prospect", co: "afterwave", contacts: ["Marco Rossi"], lastTouch: "Dec 14" },
  { name: "Kistler Components", type: "Supplier", co: "flexilab", contacts: ["Order desk"], lastTouch: "Dec 10" },
  { name: "NVIDIA Inception", type: "Partner", co: "afterwave", contacts: ["Startup team"], lastTouch: "Nov 28" },
];

export const proposals = [
  { id: "P-0192", deal: "Halden Robotics", value: 260000, sent: "Dec 02", expires: "Jan 02", status: "Redlines" },
  { id: "P-0190", deal: "Brightline Foods", value: 150000, sent: "Nov 21", expires: "Dec 21", status: "Awaiting reply" },
  { id: "P-0188", deal: "Meridian Battery Systems", value: 48000, sent: "Nov 30", expires: "Jan 15", status: "Draft" },
];
export const pilots = [
  { deal: "Nordwerk Automotive", scope: "12 arms · weld cells 3–4", start: "Nov 03", end: "Jan 30", criteria: [{ c: "Anomaly detected ≥ 7 days before failure", ok: true }, { c: "False-positive rate < 5%", ok: true }, { c: "Integrated with CMMS", ok: false }] },
  { deal: "Brightline Foods", scope: "6 palletisers · DC North", start: "Oct 20", end: "Dec 19", criteria: [{ c: "Baseline captured", ok: true }, { c: "Uptime report signed off", ok: false }] },
];

/* ---------- contracts ---------- */
export type Contract = { name: string; party: string; co: Co; type: string; renewal: string; value: number; obligation: string; daysLeft: number };
export const contracts: Contract[] = [
  { name: "Master services agreement", party: "Atlas Integrators", co: "flexilab", type: "Customer", renewal: "Nov 2027", value: 540000, obligation: "Monthly delivery report", daysLeft: 330 },
  { name: "Pilot agreement", party: "Nordwerk Automotive", co: "afterwave", type: "Customer", renewal: "Jan 30, 2027", value: 42000, obligation: "Final pilot report", daysLeft: 44 },
  { name: "Intercompany services agreement", party: "Flexilab ↔ Afterwave", co: "shared", type: "Intercompany", renewal: "Jun 2027", value: 0, obligation: "Monthly cost-plus invoice", daysLeft: 196 },
  { name: "Founders' agreement", party: "Three founders", co: "shared", type: "Corporate", renewal: "—", value: 0, obligation: "Vesting & IP assignment", daysLeft: 0 },
  { name: "Lab lease · Unit 4B", party: "Eindhoven Tech Park", co: "flexilab", type: "Lease", renewal: "Mar 31, 2027", value: 54000, obligation: "3-month notice by Dec 31", daysLeft: 14 },
  { name: "Cloud credits programme", party: "Microsoft for Startups", co: "afterwave", type: "Supplier", renewal: "Aug 2027", value: 0, obligation: "Usage reporting", daysLeft: 240 },
];

/* ---------- finance ---------- */
export const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const finance: Record<"flexilab" | "afterwave", { cash: number; burn: number; rev: number[]; cost: number[] }> = {
  flexilab: { cash: 412000, burn: 38000, rev: [62, 71, 58, 84, 96, 112], cost: [74, 76, 80, 83, 88, 91] },
  afterwave: { cash: 685000, burn: 61000, rev: [18, 24, 31, 42, 55, 71], cost: [82, 88, 95, 101, 109, 118] },
};
export type Invoice = { no: string; client: string; amount: number; status: "Paid" | "Sent" | "Overdue" | "Draft"; due: string; co: Co };
export const invoices: Invoice[] = [
  { no: "FL-2026-118", client: "Atlas Integrators", amount: 135000, status: "Paid", due: "Dec 02", co: "flexilab" },
  { no: "AW-2026-042", client: "Nordwerk Automotive", amount: 42000, status: "Sent", due: "Dec 28", co: "afterwave" },
  { no: "AW-2026-043", client: "Brightline Foods", amount: 37500, status: "Overdue", due: "Dec 03", co: "afterwave" },
  { no: "FL-2026-121", client: "Meridian Battery Systems", amount: 24000, status: "Sent", due: "Jan 05", co: "flexilab" },
  { no: "AW-2026-044", client: "Halden Robotics", amount: 52000, status: "Draft", due: "Jan 15", co: "afterwave" },
];
export type Bill = { id: string; vendor: string; amount: number; due: string; co: Co; category: string | null; recurring?: boolean; flag?: string };
export const bills: Bill[] = [
  { id: "B-771", vendor: "Microsoft 365 Business", amount: 264, due: "Dec 20", co: "shared", category: "Software", recurring: true },
  { id: "B-772", vendor: "Eindhoven Tech Park", amount: 4500, due: "Jan 01", co: "flexilab", category: "Rent", recurring: true },
  { id: "B-773", vendor: "Azure", amount: 3870, due: "Jan 03", co: "afterwave", category: "Cloud", recurring: true, flag: "+42% vs 3-month average" },
  { id: "B-774", vendor: "Kistler Components", amount: 18400, due: "Dec 30", co: "flexilab", category: "Hardware" },
  { id: "B-775", vendor: "Card · Amazon Business", amount: 612, due: "—", co: "afterwave", category: null, flag: "Needs classification" },
  { id: "B-776", vendor: "Card · Lufthansa", amount: 1240, due: "—", co: "shared", category: null, flag: "Needs classification" },
];
export const purchaseOrders = [
  { po: "PO-0311", vendor: "Kistler Components", item: "Force sensors ×8 for Atlas rig", amount: 18400, status: "Received", co: "flexilab" as Co },
  { po: "PO-0312", vendor: "Universal Robots", item: "UR10e test arm (lab)", amount: 41500, status: "Quote received", co: "afterwave" as Co },
  { po: "PO-0313", vendor: "dSPACE", item: "HIL licence renewal", amount: 9800, status: "Awaiting approval", co: "flexilab" as Co },
];
export const assetKinds = ["Hardware", "Test equipment", "Robot", "Software", "Cloud", "Vehicle"] as const;
export type AssetItem = { id: string; name: string; kind: (typeof assetKinds)[number]; co: Co; cost: number; renews: string; holder?: string; location?: string; serial?: string; project?: string; source?: string };
export const companyAssets: AssetItem[] = [
  { id: "AS-001", name: "GPU workstation ×2", kind: "Hardware", co: "afterwave", cost: 14800, renews: "—", holder: "mei", location: "Eindhoven office" },
  { id: "AS-002", name: "Inverter HIL rig", kind: "Test equipment", co: "flexilab", cost: 62000, renews: "—", location: "Lab Unit 4B", serial: "HIL-07", project: "p2" },
  { id: "AS-003", name: "UR5e demo arm", kind: "Robot", co: "afterwave", cost: 28500, renews: "—", holder: "lena", location: "Lab Unit 4B", serial: "UR5E-20231884" },
  { id: "AS-004", name: "Azure subscription", kind: "Cloud", co: "afterwave", cost: 3870, renews: "Monthly" },
  { id: "AS-005", name: "SolidWorks ×2", kind: "Software", co: "flexilab", cost: 9200, renews: "Mar 2027", holder: "omar" },
  { id: "AS-006", name: "Microsoft 365 ×6", kind: "Software", co: "shared", cost: 264, renews: "Monthly" },
];
export type Ico = { id: string; from: "flexilab" | "afterwave"; to: "flexilab" | "afterwave"; desc: string; amount: number; month: string; status: "Pending approval" | "Approved" | "Invoiced" };
export const intercompany: Ico[] = [
  { id: "IC-024", from: "flexilab", to: "afterwave", desc: "Engineering services · Nordwerk sensor integration (112 h)", amount: 16800, month: "Dec", status: "Pending approval" },
  { id: "IC-023", from: "flexilab", to: "afterwave", desc: "Test rig time · Halden regression suite", amount: 6400, month: "Dec", status: "Pending approval" },
  { id: "IC-022", from: "afterwave", to: "flexilab", desc: "Shared Azure & Microsoft 365 allocation", amount: 2100, month: "Nov", status: "Invoiced" },
  { id: "IC-021", from: "flexilab", to: "afterwave", desc: "Engineering services · November", amount: 21300, month: "Nov", status: "Invoiced" },
];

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
export const projects: Project[] = [
  {
    id: "p1", name: "Nordwerk weld-cell pilot", co: "afterwave", customer: "Nordwerk Automotive", pm: "lena", service: "Robot health monitoring", budget: 31000, spent: 27400, revenue: 42000, progress: 64, health: "At risk",
    milestones: [{ name: "Sensors installed", due: "Nov 10", done: true }, { name: "Baseline captured", due: "Nov 28", done: true }, { name: "Anomaly thresholds agreed", due: "Dec 19", done: false }, { name: "Final pilot report", due: "Jan 30", done: false }],
    deliverables: ["Baseline report v3", "Threshold spec", "Pilot report"],
    risks: [{ text: "RB-1047 drift may be firmware, not wear — could undermine detection claim", level: "high" }, { text: "CMMS integration depends on Nordwerk IT", level: "mid" }],
    channel: "Nordwerk pilot", folder: "Afterwave › Customers › Nordwerk", team: ["lena", "ismail", "ahmed", "omar"], start: "Nov 03", end: "Jan 30", connections: { teams: true, onedrive: true },
  },
  {
    id: "p2", name: "Atlas HIL rig integration", co: "flexilab", customer: "Atlas Integrators", pm: "omar", service: "Test infrastructure", budget: 180000, spent: 41000, revenue: 540000, progress: 22, health: "On track",
    milestones: [{ name: "Kick-off", due: "Dec 07", done: true }, { name: "Rig design review", due: "Jan 12", done: false }, { name: "Factory acceptance test", due: "Mar 14", done: false }],
    deliverables: ["Rig design pack", "FAT protocol"],
    risks: [{ text: "Force-sensor lead time 6 weeks", level: "mid" }],
    channel: "Engineering", folder: "Flexilab › Customers › Atlas", team: ["omar", "ismail", "yusuf"], start: "Dec 07", end: "Mar 14", connections: { teams: true, onedrive: true },
  },
  {
    id: "p3", name: "Halden policy regression suite", co: "afterwave", customer: "Halden Robotics", pm: "mei", service: "AI behaviour testing", budget: 60000, spent: 18200, revenue: 0, progress: 47, health: "Blocked",
    milestones: [{ name: "Scenario library v1", due: "Dec 05", done: true }, { name: "SOW signed", due: "Dec 20", done: false }, { name: "Nightly regression live", due: "Feb 20", done: false }],
    deliverables: ["Scenario library", "Regression dashboard"],
    risks: [{ text: "Work started before SOW signature", level: "high" }],
    channel: "Engineering", folder: "Afterwave › Customers › Halden", team: ["mei", "ismail"], start: "Nov 17", end: "Feb 20", connections: { teams: true, onedrive: false },
  },
  {
    id: "p4", name: "Company OS rollout", co: "shared", customer: "Internal", pm: "yusuf", service: "Internal", budget: 15000, spent: 3100, revenue: 0, progress: 30, health: "On track",
    milestones: [{ name: "Entra app registered", due: "Dec 10", done: true }, { name: "Microsoft 365 sync", due: "Dec 31", done: false }, { name: "Agents with approvals", due: "Feb 28", done: false }],
    deliverables: ["Working authenticated app", "Unified comms workspace"],
    risks: [{ text: "Tenant setup undecided (one vs two tenants)", level: "mid" }],
    channel: "General", folder: "Shared › Founders", team: ["yusuf", "ahmed", "ismail"], start: "Dec 01", end: "Feb 28", connections: { teams: true, onedrive: true },
  },
];
export const tasks: Task[] = [
  { id: "t1", title: "Agree anomaly thresholds with Nordwerk", owner: "ismail", due: "Dec 19", co: "afterwave", project: "p1", source: "Meeting" },
  { id: "t2", title: "Compare RB-1047 against pre-firmware baseline", owner: "lena", due: "Dec 18", co: "afterwave", project: "p1", source: "Teams", dependsOn: "t1" },
  { id: "t3", title: "Return Halden SOW redlines", owner: "ahmed", due: "Dec 16", overdue: true, co: "afterwave", project: "p3", source: "Email" },
  { id: "t4", title: "Give notice decision on lab lease", owner: "yusuf", due: "Dec 31", co: "flexilab", source: "Agent" },
  { id: "t5", title: "Chase Brightline overdue invoice", owner: null, due: "Dec 18", co: "afterwave", source: "Agent" },
  { id: "t6", title: "Rig design review prep", owner: "omar", due: "Jan 08", co: "flexilab", project: "p2" },
  { id: "t7", title: "Decide Microsoft 365 tenant structure", owner: null, due: "Dec 22", co: "shared", project: "p4", source: "Agent" },
  { id: "t8", title: "Send Q1 board update", owner: "ahmed", due: "Dec 12", overdue: true, co: "shared" },
];

/* ---------- approvals & decisions ---------- */
export type Approval = { id: string; title: string; kind: "Equity" | "External email" | "Intercompany" | "Contract" | "Spend" | "CRM" | "Tasks"; by: string; co: Co; level: 1 | 2 | 3 | 4; detail: string; evidence: string[]; status: "pending" | "approved" | "rejected"; preview?: string };
export const approvals: Approval[] = [
  { id: "a1", title: "Approve intercompany invoice IC-024 (€16,800)", kind: "Intercompany", by: "Finance agent", co: "shared", level: 4, detail: "Flexilab → Afterwave · 112 engineering hours on Nordwerk sensor integration at agreed cost-plus rate.", evidence: ["Timesheets · Dec 1–15", "Intercompany services agreement §3"], status: "pending" },
  { id: "a2", title: "Send follow-up to Brightline about overdue invoice", kind: "External email", by: "Finance agent", co: "afterwave", level: 4, detail: "AW-2026-043 is 14 days overdue (€37,500).", evidence: ["Invoice AW-2026-043", "Last contact Dec 08"], status: "pending", preview: "Hi Owen,\n\nA quick reminder that invoice AW-2026-043 (€37,500) was due on December 3. Could you let us know when we can expect payment, or if anything is holding it up?\n\nThanks,\nYusuf" },
  { id: "a3", title: "Approve PO-0313 · dSPACE HIL licence (€9,800)", kind: "Spend", by: "Omar Haddad", co: "flexilab", level: 4, detail: "Licence renewal needed for Atlas rig design review.", evidence: ["Quote Q-88412", "Atlas project budget"], status: "pending" },
  { id: "a4", title: "Grant Lena Vos 0.25% Afterwave options", kind: "Equity", by: "Ismail Elmasry", co: "afterwave", level: 4, detail: "4-year vesting, 1-year cliff, from Jan 1 2027. Requires all three founders.", evidence: ["Option pool: 10% · 2.1% allocated", "Board minute draft"], status: "pending" },
];

/* ---------- AI agents ---------- */
export const agents = [
  { id: "exec", name: "Executive agent", does: "Company-wide reporting and priorities", level: 2, runs: 3, last: "07:00", tools: ["CRM", "ERP", "Projects", "Calendar"] },
  { id: "gtm", name: "GTM agent", does: "Leads, prospects and sales follow-ups", level: 3, runs: 14, last: "13:58", tools: ["CRM", "Outlook", "Calendar"] },
  { id: "comms", name: "Communications agent", does: "Email and Teams intelligence", level: 3, runs: 41, last: "14:12", tools: ["Outlook", "Teams"] },
  { id: "project", name: "Project agent", does: "Milestones, blockers and delivery", level: 3, runs: 9, last: "13:30", tools: ["Projects", "Teams", "OneDrive"] },
  { id: "finance", name: "Finance agent", does: "Cash flow, invoices and spending", level: 2, runs: 6, last: "08:00", tools: ["ERP", "Accounting API"] },
  { id: "knowledge", name: "Knowledge agent", does: "Document discovery and research", level: 1, runs: 27, last: "14:05", tools: ["OneDrive", "Search"] },
  { id: "gov", name: "Governance agent", does: "Contracts, approvals and obligations", level: 2, runs: 2, last: "07:05", tools: ["Contracts", "Approvals"] },
];
export const permLevels = [
  { level: 1, cap: "Read and analyze", policy: "Automatic" },
  { level: 2, cap: "Draft and recommend", policy: "Automatic" },
  { level: 3, cap: "Create internal records and tasks", policy: "Automatic within approved rules" },
  { level: 4, cap: "External communications and sensitive changes", policy: "Explicit approval" },
];

export type Insight = { id: string; agent: string; kind: "Risk" | "Opportunity" | "Recommendation"; text: string; co: Co; go?: string };
export const insights: Insight[] = [
  { id: "i1", agent: "Project agent", kind: "Risk", text: "Halden work is 47% done but the SOW isn't signed. €18.2k spent at risk.", co: "afterwave", go: "projects" },
  { id: "i2", agent: "Finance agent", kind: "Risk", text: "Afterwave runway fell from 13.1 to 11.2 months after December hires.", co: "afterwave", go: "erp" },
  { id: "i3", agent: "GTM agent", kind: "Opportunity", text: "Nordwerk asked about extending monitoring to Line C, worth about €180k in expansion.", co: "afterwave", go: "inbox" },
  { id: "i4", agent: "Governance agent", kind: "Recommendation", text: "Lab lease notice deadline is Dec 31. Decide whether to renew Unit 4B.", co: "flexilab", go: "erp" },
  { id: "i5", agent: "GTM agent", kind: "Recommendation", text: "2 leads have no owner. Sora Warehouse fits the robot health monitoring profile.", co: "afterwave", go: "crm" },
];

export type Audit = { t: string; actor: string; action: string; accessed: string; changed: string; approval: string };
export const audit: Audit[] = [
  { t: "14:12", actor: "Communications agent", action: "Classified 6 new emails", accessed: "Outlook · Ahmed's inbox (delegated)", changed: "Tags only", approval: "Level 1 · automatic" },
  { t: "13:58", actor: "GTM agent", action: "Flagged 2 unassigned leads", accessed: "CRM · leads", changed: "—", approval: "Level 1 · automatic" },
  { t: "12:05", actor: "Communications agent", action: "Summarised Nordwerk pilot review", accessed: "Teams · meeting transcript", changed: "Meeting notes draft", approval: "Level 2 · automatic" },
  { t: "11:40", actor: "Ismail Elmasry", action: "Moved Halden to Proposal", accessed: "CRM", changed: "Deal stage", approval: "User action" },
  { t: "08:00", actor: "Finance agent", action: "Drafted Brightline reminder", accessed: "ERP · invoices", changed: "Approval request a2", approval: "Level 4 · pending" },
  { t: "07:00", actor: "Executive agent", action: "Compiled daily priorities", accessed: "CRM, ERP, Projects, Calendar", changed: "—", approval: "Level 1 · automatic" },
];

export const activity = [
  { t: "14:05", who: "lena", text: "uploaded RB-1047 motor current.csv to Nordwerk", co: "afterwave" as Co, src: "onedrive" },
  { t: "13:40", who: "omar", text: "requested approval for PO-0313", co: "flexilab" as Co, src: "erp" },
  { t: "12:00", who: "ismail", text: "finished Nordwerk pilot review", co: "afterwave" as Co, src: "calendar" },
  { t: "11:40", who: "ismail", text: "moved Halden Robotics to Proposal", co: "afterwave" as Co, src: "crm" },
  { t: "09:52", who: "lena", text: "posted in # Nordwerk pilot", co: "afterwave" as Co, src: "teams" },
  { t: "08:47", who: "yusuf", text: "confirmed Meridian rig audit", co: "flexilab" as Co, src: "outlook" },
];

/* ---------- equity ---------- */
export const capTables: Record<"flexilab" | "afterwave", { holder: string; shares: number; kind: string }[]> = {
  flexilab: [
    { holder: "Ismail Elmasry", shares: 4000, kind: "Founder" },
    { holder: "Yusuf Keklik", shares: 3500, kind: "Founder" },
    { holder: "Ahmed El Shazly", shares: 2500, kind: "Founder" },
  ],
  afterwave: [
    { holder: "Ahmed El Shazly", shares: 3000, kind: "Founder" },
    { holder: "Ismail Elmasry", shares: 3000, kind: "Founder" },
    { holder: "Yusuf Keklik", shares: 3000, kind: "Founder" },
    { holder: "Option pool", shares: 1000, kind: "Pool" },
  ],
};
export const grants = [
  { who: "ahmed", co: "afterwave" as Co, shares: 3000, start: "2026-02-01" },
  { who: "ismail", co: "afterwave" as Co, shares: 3000, start: "2026-02-01" },
  { who: "yusuf", co: "afterwave" as Co, shares: 3000, start: "2026-02-01" },
  { who: "ismail", co: "flexilab" as Co, shares: 4000, start: "2025-06-01" },
  { who: "yusuf", co: "flexilab" as Co, shares: 3500, start: "2025-06-01" },
  { who: "ahmed", co: "flexilab" as Co, shares: 2500, start: "2025-09-01" },
];
export const vestStatus = (start: string, total: number) => {
  const s = new Date(start);
  const m = (TODAY.getFullYear() - s.getFullYear()) * 12 + (TODAY.getMonth() - s.getMonth());
  const vested = m < 12 ? 0 : Math.min(total, Math.round((total * m) / 48));
  return { months: m, vested, cliffIn: Math.max(0, 12 - m) };
};

/* ---------- Microsoft 365 ---------- */
export type Mail = { id: string; from: string; email: string; subject: string; preview: string; body: string; time: string; unread: boolean; deal?: string; co: Co; ai: "Opportunity" | "Needs reply" | "FYI" | "New lead"; waiting?: string };
export const mails: Mail[] = [
  {
    id: "m0", from: "Katrin Weiss", email: "k.weiss@rhein-robotics.example", subject: "Validation support for our new palletising cobot", time: "13:51", unread: true, co: "afterwave", ai: "New lead",
    preview: "We're launching a palletising cobot in Q2 and need independent behaviour testing before CE marking…",
    body: "Hello Afterwave team,\n\nRhein Robotics is launching a palletising cobot in Q2 and we need independent behaviour testing before CE marking. We expect around 400 scenarios across 3 gripper variants.\n\nCould you send an indicative proposal by January 15? Our budget decision is in early February.\n\nKind regards,\nKatrin Weiss\nHead of Product, Rhein Robotics GmbH",
  },
  {
    id: "m1", from: "Sanne de Graaf", email: "s.degraaf@nordwerk.example", subject: "Pilot results for weld cell 4", time: "09:42", unread: true, deal: "Nordwerk Automotive", co: "afterwave", ai: "Opportunity",
    preview: "Thanks for the baseline report. The drift on RB-1047 lines up with what our maintenance team saw…",
    body: "Hi Ahmed,\n\nThanks for the baseline report. The drift on RB-1047 lines up with what our maintenance team saw last week, which is a good sign for the pilot.\n\nCould we walk through the anomaly thresholds on Thursday and discuss extending monitoring to Line C?\n\nBest,\nSanne",
  },
  {
    id: "m2", from: "Jonas Berg", email: "jonas@halden.example", subject: "Re: Statement of work — regression testing", time: "08:15", unread: true, deal: "Halden Robotics", co: "afterwave", ai: "Needs reply", waiting: "2 days",
    preview: "Legal has two small comments on section 4. Otherwise we're aligned on the robot regression testing scope…",
    body: "Hi Ismail,\n\nLegal has two small comments on section 4 (data retention). Otherwise we're aligned on the robot regression testing scope and timeline.\n\nCan you confirm the retention period so we can sign before the holidays?\n\nJonas",
  },
  {
    id: "m3", from: "Priya Nair", email: "priya@meridian.example", subject: "Lab 2 access for rig audit", time: "Yesterday", unread: false, deal: "Meridian Battery Systems", co: "flexilab", ai: "FYI",
    preview: "Badges are booked for Tuesday 10:00. Please bring the equipment list so security can sign it off…",
    body: "Hi Yusuf,\n\nBadges are booked for Tuesday 10:00. Please bring the equipment list so security can sign it off at reception.\n\nPriya",
  },
  {
    id: "m4", from: "Owen Price", email: "owen@brightline.example", subject: "Re: Proposal P-0190", time: "Dec 14", unread: false, deal: "Brightline Foods", co: "afterwave", ai: "Needs reply", waiting: "3 days",
    preview: "We'd like to proceed but need the price split per site. Can you send a revised version?",
    body: "Hi Ahmed,\n\nWe'd like to proceed but need the price split per site for our CFO. Can you send a revised version before the proposal expires?\n\nOwen",
  },
];

export type Ev = { id: string; day: number; start: number; end: number; title: string; who: string; teams?: boolean; kind: "client" | "internal" | "focus"; co: Co; past?: boolean };
export const weekDays = ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"];
export const TODAY_IDX = 3;
export const events: Ev[] = [
  { id: "e1", day: 0, start: 9, end: 10, title: "Atlas design sync", who: "Atlas Integrators", teams: true, kind: "client", co: "flexilab", past: true },
  { id: "e2", day: 0, start: 13, end: 14, title: "Founders' pipeline review", who: "Co-founders", teams: true, kind: "internal", co: "shared", past: true },
  { id: "e3", day: 1, start: 10, end: 12, title: "Meridian rig audit", who: "Meridian · Lab 2", kind: "client", co: "flexilab", past: true },
  { id: "e4", day: 1, start: 14, end: 16, title: "Focus: anomaly model", who: "Mei Tanaka", kind: "focus", co: "afterwave", past: true },
  { id: "e5", day: 2, start: 9.5, end: 10.5, title: "Engineering stand-up", who: "Team", teams: true, kind: "internal", co: "shared", past: true },
  { id: "e6", day: 2, start: 15, end: 16, title: "Vantor scenario workshop", who: "Vantor Motion", teams: true, kind: "client", co: "afterwave", past: true },
  { id: "e7", day: 3, start: 11, end: 12, title: "Nordwerk pilot review", who: "Nordwerk Automotive", teams: true, kind: "client", co: "afterwave", past: true },
  { id: "e8", day: 3, start: 16, end: 17, title: "Hiring sync", who: "Co-founders", teams: true, kind: "internal", co: "shared" },
  { id: "e11", day: 3, start: 17, end: 17.5, title: "Halden SOW call", who: "Halden Robotics", teams: true, kind: "client", co: "afterwave" },
  { id: "e9", day: 4, start: 10, end: 11, title: "Halden SOW redlines", who: "Halden Robotics", teams: true, kind: "client", co: "afterwave" },
  { id: "e10", day: 4, start: 13, end: 15, title: "Focus: proposal writing", who: "Ahmed El Shazly", kind: "focus", co: "afterwave" },
];
export const eventNotes: Record<string, string> = {
  e6: "Notes: Vantor wants robot regression testing on every policy release; reflective packaging is their main edge case.",
  e9: "Agenda: §4 data retention for the regression testing SOW, nightly scenario runs, sign-off before the holidays.",
  e3: "Notes: Lab 2 has two battery cyclers; HIL bench needed for inverter regression testing.",
};
export const meetingIntel = {
  e7: {
    summary: "Nordwerk confirmed the RB-1047 drift matches their maintenance logs. They want thresholds agreed before the holidays and asked for a quote to extend monitoring to Line C (≈ 14 arms).",
    decisions: ["Use the pre-firmware baseline for RB-1047", "Thresholds: warn at +12%, alert at +18% motor current"],
    actions: [
      { title: "Send threshold spec to Sanne", owner: "ismail", due: "Dec 19" },
      { title: "Quote Line C extension", owner: "ahmed", due: "Dec 22" },
      { title: "Check controller firmware changelog", owner: "lena", due: "Dec 18" },
    ],
    followUp: "Hi Sanne,\n\nThanks for today. To confirm what we agreed:\n• RB-1047 is judged against the pre-firmware baseline.\n• Thresholds: warn at +12%, alert at +18% motor current.\n• We'll send the threshold spec by Friday and a quote for Line C by Tuesday.\n\nBest,\nAhmed",
  },
} as const;

export type FileItem = { name: string; type: "xlsx" | "docx" | "pptx" | "pdf" | "csv"; modified: string; by: string; size: string; co: Co; cat: string; version: string; expires?: string; linked?: string; summary: string; ai?: boolean };
export const taxonomy: Record<Co, string[]> = {
  flexilab: ["Corporate", "Finance", "Customers", "Engineering", "IP"],
  afterwave: ["Corporate", "Finance", "Customers", "Robotics", "AI", "IP"],
  shared: ["Founders", "Shared policies", "Intercompany agreements"],
};
export const docs: FileItem[] = [
  { name: "Nordwerk baseline v3.xlsx", type: "xlsx", modified: "Today 08:10", by: "lena", size: "2.4 MB", co: "afterwave", cat: "Customers", version: "v3", linked: "Nordwerk weld-cell pilot", summary: "Baseline vibration and motor-current data for 12 arms; RB-1047 drifts from Dec 6." },
  { name: "RB-1047 motor current.csv", type: "csv", modified: "Today 14:05", by: "lena", size: "36 MB", co: "afterwave", cat: "Robotics", version: "v1", linked: "Nordwerk weld-cell pilot", summary: "24 h raw export; step change after the firmware update on Friday.", ai: true },
  { name: "Halden SOW v2.docx", type: "docx", modified: "Yesterday", by: "ismail", size: "180 KB", co: "afterwave", cat: "Customers", version: "v2", linked: "Halden Robotics", summary: "Robot regression testing scope, 40 scenarios nightly; §4 data retention under review." },
  { name: "Policy v3.2 regression report.pdf", type: "pdf", modified: "Fri", by: "mei", size: "1.1 MB", co: "afterwave", cat: "AI", version: "v1", linked: "Halden policy regression suite", summary: "2 of 40 pick scenarios failed, both with reflective packaging." },
  { name: "Atlas MSA signed.pdf", type: "pdf", modified: "Nov 14", by: "yusuf", size: "820 KB", co: "flexilab", cat: "Corporate", version: "final", expires: "Nov 2027", linked: "Atlas Integrators", summary: "3-year MSA, €540k, monthly delivery report obligation." },
  { name: "HIL rig design pack.pdf", type: "pdf", modified: "Dec 12", by: "omar", size: "8.6 MB", co: "flexilab", cat: "Engineering", version: "v0.4", linked: "Atlas HIL rig integration", summary: "Draft rig layout, sensor list and FAT outline." },
  { name: "Flexilab management accounts Nov.xlsx", type: "xlsx", modified: "Dec 05", by: "yusuf", size: "640 KB", co: "flexilab", cat: "Finance", version: "v1", summary: "Revenue €96k, costs €88k, cash €412k." },
  { name: "Intercompany services agreement.pdf", type: "pdf", modified: "Jun 02", by: "yusuf", size: "410 KB", co: "shared", cat: "Intercompany agreements", version: "signed", expires: "Jun 2027", summary: "Flexilab provides engineering to Afterwave at cost +12%, invoiced monthly." },
  { name: "Founders' agreement.pdf", type: "pdf", modified: "Feb 01", by: "yusuf", size: "520 KB", co: "shared", cat: "Founders", version: "signed", summary: "Equity split, 4-year vesting with 1-year cliff, IP assignment to each company." },
  { name: "Afterwave pitch Q1.pptx", type: "pptx", modified: "Yesterday", by: "ahmed", size: "14 MB", co: "afterwave", cat: "Corporate", version: "v7", summary: "Seed deck: physical AI assurance, 3 pilots, €1.5M ask." },
  { name: "Anomaly detection patent draft.docx", type: "docx", modified: "Dec 01", by: "mei", size: "96 KB", co: "afterwave", cat: "IP", version: "v2", summary: "Claims for drift-aware baselining of industrial robot signals." },
];

export type Msg = { who: string; text: string; time: string };
export const channels: { id: string; name: string; unread: number; co: Co; msgs: Msg[] }[] = [
  { id: "general", name: "General", unread: 0, co: "shared", msgs: [{ who: "yusuf", text: "Reminder: offsite planning doc is in OneDrive › Shared › Founders.", time: "Mon" }, { who: "ahmed", text: "Thanks, added the GTM section.", time: "Mon" }] },
  {
    id: "nordwerk", name: "Nordwerk pilot", unread: 3, co: "afterwave",
    msgs: [
      { who: "lena", text: "RB-1047 just crossed the motor-current threshold again. Pulling the last 24h now.", time: "09:31" },
      { who: "omar", text: "Firmware on that controller was updated Friday. Could be related.", time: "09:34" },
      { who: "ismail", text: "Let's compare against the pre-update baseline before we flag it to Sanne.", time: "09:40" },
      { who: "lena", text: "Uploaded the CSV to Customers › Nordwerk. Drift starts right after the update.", time: "09:52" },
    ],
  },
  { id: "gtm", name: "GTM", unread: 1, co: "shared", msgs: [{ who: "ahmed", text: "Halden legal comments came in, should be able to sign before the holidays.", time: "08:20" }, { who: "yusuf", text: "Meridian audit confirmed for Tuesday. I'll take the equipment list.", time: "08:47" }] },
  { id: "eng", name: "Engineering", unread: 0, co: "flexilab", msgs: [{ who: "mei", text: "Policy v3.2 regression report is up. Two failures in robot regression testing, both reflective packaging.", time: "Fri" }, { who: "ismail", text: "Nice catch. Let's add those as permanent regression scenarios.", time: "Fri" }] },
];

/* ---------- governance ---------- */
export const roles = [
  { who: "ahmed", role: "Founder · Admin", access: "All companies" },
  { who: "ismail", role: "Founder · Admin", access: "All companies" },
  { who: "yusuf", role: "Founder · Admin · Finance owner", access: "All companies" },
  { who: "lena", role: "Member", access: "Afterwave · no finance" },
  { who: "mei", role: "Member", access: "Afterwave · no finance" },
  { who: "omar", role: "Contractor", access: "Flexilab projects only" },
];
export const policies = [
  { name: "Financial records", rule: "Founders only, per company. Posted entries are immutable; corrections are adjustments." },
  { name: "Legal & IP documents", rule: "Visible to founders; owning company boundary enforced." },
  { name: "Mailboxes & chats", rule: "Delegated per user. A founder's mailbox is never shared through the workspace." },
  { name: "Intercompany transactions", rule: "Flagged automatically; approval by a founder from each side." },
  { name: "Equity changes", rule: "All three founders approve; immutable audit history." },
];
export const subscriptions = [
  { resource: "Outlook · /me/messages", expires: "2 d 4 h", status: "Healthy", delta: "14:12" },
  { resource: "Calendar · /me/events", expires: "2 d 4 h", status: "Healthy", delta: "14:10" },
  { resource: "Teams · /chats/getAllMessages", expires: "41 min", status: "Renewing", delta: "14:05" },
  { resource: "OneDrive · /drive/root", expires: "26 d", status: "Healthy", delta: "14:00" },
];
export const integrations = [
  { id: "outlook", name: "Outlook", desc: "Read, search, categorise, draft and send email.", scope: "Mail.ReadWrite · Mail.Send (delegated)" },
  { id: "calendar", name: "Calendar", desc: "Availability, meetings and transcripts.", scope: "Calendars.ReadWrite · OnlineMeetingTranscript.Read" },
  { id: "teams", name: "Teams", desc: "Search chats, channels and conversations.", scope: "Chat.Read · ChannelMessage.Read.All" },
  { id: "onedrive", name: "OneDrive", desc: "Search, preview, organise and link documents.", scope: "Files.ReadWrite.All · Sites.Read.All" },
];

export const eur = (n: number) => (Math.abs(n) >= 1e6 ? `€${(n / 1e6).toFixed(2)}M` : Math.abs(n) >= 1000 ? `€${Math.round(n / 1000)}k` : `€${n}`);
export const eurFull = (n: number) => `€${n.toLocaleString("en-US")}`;
