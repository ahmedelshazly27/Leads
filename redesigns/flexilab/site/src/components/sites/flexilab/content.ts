// Shared Afterwave site content. Services follow the company overview brief (FA-OV-001);
// articles and roles are placeholder copy for the design preview.
export const A = "/sites/flexilab";

export type Service = {
  slug: string;
  layout: "a" | "b" | "c";
  name: string;
  short: string;
  headline: string;
  headlineMuted: string;
  intro: string;
};

export const services: Service[] = [
  {
    slug: "machine-health-monitoring",
    layout: "a",
    name: "Machine health monitoring",
    short: "Hardware monitoring and analytics for robots, motors, inverters and more.",
    headline: "Detect changes in a machine's condition",
    headlineMuted: "before they change its behaviour",
    intro:
      "Hardware monitoring and analytics for robots, motors, inverters, powertrains and other equipment.",
  },
  {
    slug: "ai-behaviour-testing",
    layout: "b",
    name: "AI behaviour testing",
    short: "Find the conditions where a model fails, and compare every version.",
    headline: "Test what the intelligence does",
    headlineMuted: "every time the model changes",
    intro:
      "Afterwave tests AI models and policies through repeatable scenarios, scenario search, version comparisons and regression testing, so failures are found, understood and reproduced.",
  },
  {
    slug: "test-infrastructure",
    layout: "c",
    name: "Engineering test infrastructure",
    short: "Connect, automate and record powertrain, battery, inverter and robotics tests.",
    headline: "Connect, automate and record",
    headlineMuted: "complex hardware tests",
    intro:
      "Test automation and data infrastructure for powertrains, batteries, inverters, electronics and robotics. Connect the equipment you already have, automate the procedure and keep every result.",
  },
];

/** The two service areas used in the navigation and footer. */
const bySlug = (slug: string) => services.find((s) => s.slug === slug)!;
export const serviceGroups = [
  { name: "Physical AI and robotics", items: [bySlug("machine-health-monitoring"), bySlug("ai-behaviour-testing")] },
  { name: "Engineering test infrastructure", items: [bySlug("test-infrastructure")] },
];
