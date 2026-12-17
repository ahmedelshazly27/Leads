// Per-service page copy for /services/[slug]. Section structure follows the Modulabs
// Service A / B / C templates; wording follows the Afterwave company overview.
import { A } from "../content";

export type Step = { label: string; title: string; text: string };
export type Story = { quote: string; name: string; role: string; photo: string };
export type Feature = { title: string; text: string };
export type CaseSlide = {
  logo: string;
  logoAlt: string;
  img: string;
  stat: string;
  statText: string;
  quote: string;
  name: string;
  role: string;
  photo: string;
};

// The four home-page testimonials (src/app/page.tsx), reused on the AI behaviour testing page.
const people = {
  tesla: {
    logo: `${A}/logos/tesla.svg`,
    logoAlt: "Tesla",
    quote:
      "Afterwave re-runs our scenario suite on every model update. We found a regression in testing and reproduced it on the physical robot the same day.",
    name: "Joost van Dam",
    role: "Robotics Validation Lead",
    photo: `${A}/img/people/person-1.webp`,
  },
  siemens: {
    logo: `${A}/logos/siemens.svg`,
    logoAlt: "Siemens",
    quote:
      "Vibration and motor-current baselines flagged a joint that was drifting, long before it would have stopped the line.",
    name: "Lena Hartmann",
    role: "Head of Factory Automation",
    photo: `${A}/img/people/person-2.webp`,
  },
  bmw: {
    logo: `${A}/logos/bmw.svg`,
    logoAlt: "BMW",
    quote:
      "Every robot deployment now comes with a clear test record: which model version, what was tested and what happened.",
    name: "Arjun Mehta",
    role: "Robot Integration Lead",
    photo: `${A}/img/people/person-3.webp`,
  },
  bosch: {
    logo: `${A}/logos/bosch.svg`,
    logoAlt: "Bosch",
    quote:
      "Afterwave connected our rigs, sensors and controllers into one workflow. Our powertrain and battery tests now run automated, with every result organised.",
    name: "Ingrid Solberg",
    role: "Hardware Test Manager",
    photo: `${A}/img/people/person-4.webp`,
  },
};

export const companies = ["tesla", "siemens", "bosch", "nxp", "daf", "volvo", "schneiderelectric", "bmw"];

/* ---------- Service A: robot health monitoring ---------- */
export const healthPage = {
  heroCase: {
    title: "From vibration to verdict: monitoring robot health",
    href: "/insights/from-vibration-to-verdict",
  },
  heroStory: {
    quote: "Baselines flagged a drifting joint long before it would have stopped the line.",
    name: people.siemens.name,
    role: people.siemens.role,
    photo: people.siemens.photo,
  } satisfies Story,
  approach: {
    label: "Our approach",
    title: "We monitor vibration, NVH, motor current, voltage, temperature and motion.",
    muted: "That means changes are caught before they become failures.",
  },
  tabsTitle: "We turn robot signals",
  tabsMuted: "into early warnings",
  tabs: [
    {
      tab: "Baselines per robot",
      title: "Learn what normal looks like",
      text: "We record each robot's vibration signature, motor current under load and temperature over a shift, so every later measurement has a reference.",
      img: `${A}/img/End-to-End.webp`,
    },
    {
      tab: "Anomaly detection",
      title: "Spot what has changed",
      text: "Anomaly detection compares live signals with the baseline and highlights changes worth a closer look, from a worn bearing to a loose fixture.",
      img: `${A}/img/Feature-Image3.webp`,
    },
    {
      tab: "Early detection",
      title: "Act before it fails",
      text: "A robot's physical condition changes its dynamics. Those changes show up in the signals long before they show up as failures or a stopped line.",
      img: `${A}/img/Feature-Image.webp`,
    },
    {
      tab: "Re-run the tests that matter",
      title: "Connect condition to behaviour",
      text: "When the hardware changes, we re-run the tests that matter, so you know whether the robot still behaves as expected.",
      img: `${A}/img/IMG-3.webp`,
    },
  ],
  widget: {
    head: "Signal",
    items: ["Vibration and NVH", "Motor current", "Temperature", "Motion"],
  },
  timelineTitle: "Every engagement starts with one workflow on one robot.",
  timelineMuted: "Testing happens at your factory, R&D site or partner lab.",
  steps: [
    {
      label: "Step 01",
      title: "One workflow",
      text: "We start with one valuable workflow on one robot platform. Outcome: a clear scope for what to monitor.",
    },
    {
      label: "Step 02",
      title: "Establish baselines",
      text: "We connect to the robot's signals and run repeatable scenarios. Outcome: a reference for normal condition.",
    },
    {
      label: "Step 03",
      title: "Compare and detect",
      text: "Live signals are compared with the baseline and anomalies are flagged. Outcome: changes found early.",
    },
    {
      label: "Step 04",
      title: "Reproduce and record",
      text: "When the hardware changes, the tests that matter are re-run. Outcome: a clear record of what happened.",
    },
  ] satisfies Step[],
};

/* ---------- Service B: AI behaviour testing ---------- */
export const behaviourPage = {
  mission: {
    title: "We test what the intelligence does,",
    muted: "so every model update comes with evidence instead of impressions",
  },
  system: {
    label: "How we test",
    title: "Afterwave tests AI models and policies through repeatable scenarios and model comparisons",
    text: "A new model can change how a robot behaves. We run the same scenarios against every version, compare the results and flag the differences that matter, so results stay understandable and reproducible.",
    tiles: [
      { title: "Regression testing", text: "Find what got worse after a model update." },
      { title: "Model comparisons", text: "Compare versions on the same scenarios." },
    ] satisfies Feature[],
  },
  features: {
    title: "What every test run delivers",
    text: "Testing runs on your robots, at your factory, R&D site or partner lab, using equipment already available there.",
    items: [
      { title: "Repeatable scenarios", text: "The same scenario, run the same way, on every model version." },
      { title: "Model comparisons", text: "See how a new model or policy differs from the last one." },
      { title: "Physical reproduction", text: "Regressions are reproduced on the physical robot, not just in a report." },
      { title: "Clear test records", text: "What was tested, which model was used and what happened." },
    ] satisfies Feature[],
  },
  slides: [
    { ...people.tesla, img: `${A}/img/Case-Author-2.png`, stat: "Same day", statText: "Regression reproduced on the robot" },
    { ...people.siemens, img: `${A}/img/Case-Author.png`, stat: "Early", statText: "Drift detected before a line stop" },
    { ...people.bmw, img: `${A}/img/Case-Author-1.png`, stat: "Every", statText: "Deployment with a clear test record" },
    { ...people.bosch, img: `${A}/img/Case-Author-2.png`, stat: "Automated", statText: "Powertrain and battery tests" },
  ] satisfies CaseSlide[],
  contact: {
    title: "Let's test your robots together",
    text: "Tell us about your robots, your models and what you need to test.",
  },
};

/* ---------- Service C: test infrastructure ---------- */
export const infraPage = {
  mission: {
    title: "With Afterwave, every rig is connected,",
    muted: "every procedure automated, every result recorded",
  },
  column: {
    label: "How it works",
    title: "Your labs and equipment, our software and data infrastructure",
    text: "Customers use their own labs and equipment. Afterwave supplies the software, integrations and data infrastructure across powertrains, batteries, inverters, robotics and other complex hardware.",
  },
  columnStory: {
    quote: "Our powertrain and battery tests now run automated, with every result organised.",
    name: people.bosch.name,
    role: people.bosch.role,
    photo: people.bosch.photo,
  } satisfies Story,
  timelineTitle: "Every engagement starts with one workflow on one rig.",
  timelineMuted: "We build on the equipment already in your lab.",
  steps: [
    {
      label: "Step 01",
      title: "One workflow",
      text: "We start with one valuable test workflow on one rig or robot platform. Outcome: a clear scope and success criteria.",
    },
    {
      label: "Step 02",
      title: "Connect and baseline",
      text: "We connect instruments, sensors, controllers and test rigs, then run repeatable procedures. Outcome: reliable baselines.",
    },
    {
      label: "Step 03",
      title: "Automate and monitor",
      text: "Test procedures run automated while limits and failure criteria are monitored. Outcome: problems caught as they happen.",
    },
    {
      label: "Step 04",
      title: "Record and scale",
      text: "Every result is collected, organised and recorded, ready to coordinate multiple rigs. Outcome: clear test results.",
    },
  ] satisfies Step[],
  features: {
    title: "What the infrastructure does",
    text: "Reusable connection, automation and data foundations, so the second test workflow is faster than the first.",
    items: [
      {
        title: "Automated procedures",
        text: "Test procedures run the same way every time, with limits and failure criteria monitored throughout.",
      },
      {
        title: "Organised test data",
        text: "Data from instruments, sensors and controllers is collected, organised and turned into clear test results.",
      },
      {
        title: "Multi-rig operation",
        text: "Coordinate multiple test rigs and optimise test operation, including power use, across your lab.",
      },
    ] satisfies Feature[],
  },
  widget: {
    head: "Test procedure",
    items: ["Connect rig", "Run sequence", "Check limits", "Record result"],
  },
  chips: [
    ["Powertrains", "Batteries", "Inverters", "Robotics", "Test rigs"],
    ["Vibration", "Motor current", "Limits", "Temperature", "Voltage"],
    ["Test records", "Failure criteria", "Power use", "Sensors", "Controllers"],
  ],
  featureStory: {
    quote: "Every robot deployment now comes with a clear test record.",
    name: people.bmw.name,
    role: people.bmw.role,
    photo: people.bmw.photo,
  } satisfies Story,
};

export const workWithUs = (service: string) => ({
  label: "Work with us",
  title: "Talk to our experts",
  text: `Ready to explore ${service.toLowerCase()} in detail?`,
  text2: "Connect with Afterwave and define your first workflow.",
  cards: [
    { title: "Request a consultation", text: "Define your first workflow and robot platform with an engineer." },
    { title: "Explore the platform", text: "See how monitoring, testing and evidence fit together.", href: "/#platform" },
  ],
});
