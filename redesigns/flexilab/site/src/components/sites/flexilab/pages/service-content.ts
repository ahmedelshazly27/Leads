// Per-service page copy for /services/[slug]. Layouts A / B / C live in services.tsx.
import { A } from "../content";

export type Step = { label: string; title: string; text: string };
export type Feature = { title: string; text: string };
export type Note = { label: string; text: string };

/* ---------- Service A: machine health monitoring ---------- */
export const healthPage = {
  heroCase: {
    title: "From vibration to verdict: monitoring machine health",
    href: "/insights/from-vibration-to-verdict",
  },
  note: {
    label: "Example",
    text: "Vibration is above baseline on one joint. Current and temperature haven't changed.",
  } satisfies Note,
  approach: {
    label: "Our approach",
    title: "We measure signals such as vibration, current, temperature, motion and force.",
    muted: "The right mix depends on the hardware: a robot, a motor, an inverter or a complete powertrain.",
  },
  tabsTitle: "We turn hardware signals",
  tabsMuted: "into early insight",
  tabs: [
    {
      tab: "Baselines per machine",
      title: "Learn what normal looks like",
      text: "We record each machine's vibration signature, electrical behaviour under load and temperature over time, so every later measurement has a reference.",
      img: `${A}/img/End-to-End.webp`,
    },
    {
      tab: "Anomaly detection",
      title: "Spot what has changed",
      text: "Anomaly detection compares new signals with the baseline and highlights changes worth a closer look, from a worn bearing to a loose fixture.",
      img: `${A}/img/Feature-Image3.webp`,
    },
    {
      tab: "Early investigation",
      title: "Investigate changes early",
      text: "A change in the signals is a reason to look, not a verdict. We bring the relevant data together so engineers can find the cause and decide what to do.",
      img: `${A}/img/Feature-Image.webp`,
    },
    {
      tab: "Re-run the tests that matter",
      title: "Connect condition to behaviour",
      text: "When the hardware changes, we re-run the tests that matter. Longer term, we want validated measurements to keep the machine's simulation model up to date too.",
      img: `${A}/img/IMG-3.webp`,
    },
  ],
  widget: {
    head: "Signal",
    items: ["Vibration and NVH", "Current and voltage", "Temperature", "Motion and force"],
  },
  timelineTitle: "Every engagement starts with one workflow on one machine.",
  timelineMuted: "Monitoring runs at your factory, R&D site or partner lab.",
  steps: [
    {
      label: "Step 01",
      title: "One workflow",
      text: "We start with one valuable workflow on one machine or rig. Outcome: a clear scope for what to monitor.",
    },
    {
      label: "Step 02",
      title: "Establish baselines",
      text: "We connect to the available signals and record repeatable runs. Outcome: a reference for normal condition.",
    },
    {
      label: "Step 03",
      title: "Compare and detect",
      text: "New signals are compared with the baseline and anomalies are flagged. Outcome: changes worth investigating.",
    },
    {
      label: "Step 04",
      title: "Investigate and record",
      text: "Engineers review the change and re-run the tests that matter. Outcome: a clear record of what happened.",
    },
  ] satisfies Step[],
};

/* ---------- Service B: AI behaviour testing ---------- */
export const behaviourPage = {
  mission: {
    title: "We look for the conditions where a model fails,",
    muted: "so every update comes with evidence instead of impressions",
  },
  conditions: ["Lighting", "Object position", "Occlusion", "Speed", "Payload", "Surface", "Camera angle", "Temperature"],
  system: {
    label: "How we test",
    title: "Repeatable scenarios for what you know, scenario search for what you don't",
    text: "A fixed test suite only finds the failures someone thought of. We run the same scenarios against every model version, then vary the conditions around them to search for the ones that make the model struggle.",
    tiles: [
      { title: "Regression testing", text: "Find what got worse after a model update." },
      { title: "Scenario search", text: "Find hard conditions a fixed suite might miss." },
    ] satisfies Feature[],
  },
  features: {
    title: "From a scenario to a reproducible result",
    text: "Testing starts in simulation and moves to selected physical hardware at your factory, R&D site or partner lab.",
    items: [
      { title: "Scenario generation and search", text: "Create variations of a task automatically and look for the conditions that push a model towards failure." },
      { title: "Changing conditions", text: "Vary lighting, object positions, occlusion, speed, payload and other operating conditions." },
      { title: "Version comparison", text: "Run different models and policies on the same scenarios and see what changed." },
      { title: "Reproducible failures", text: "Save the scenario and configuration behind each failure, in simulation first and then on selected hardware." },
    ] satisfies Feature[],
  },
  loop: {
    badge: "Longer-term vision",
    title: "Connecting robot health",
    muted: "with AI development",
    text: "A robot changes as it works. Wear, friction, backlash and motor degradation move it away from the simulated robot its AI was trained on. We want to use monitoring data to close that gap.",
    message: "The physical robot informs the simulation. The improved simulation informs the next generation of AI.",
    note: "This is where we are heading. The full loop is not automated or available as a product today.",
    steps: [
      { side: "sim", title: "Train", text: "AI is trained using a simulated robot." },
      { side: "real", title: "Deploy", text: "The AI is deployed on the real robot." },
      { side: "real", title: "Change", text: "The robot's physical characteristics change over time." },
      { side: "real", title: "Measure", text: "Monitoring detects and measures these changes." },
      { side: "sim", title: "Update", text: "Validated measurements are used to update the physical model." },
      { side: "sim", title: "Improve", text: "The updated model improves simulation, AI training and validation." },
      { side: "sim", title: "Test again", text: "The updated AI is tested again before it goes back to the robot." },
    ],
  },
  contact: {
    title: "Let's test your robots together",
    text: "Tell us about your robots, your models and what you need to test.",
  },
};
export type LoopStep = { side: string; title: string; text: string };

/* ---------- Service C: engineering test infrastructure ---------- */
export const infraPage = {
  mission: {
    title: "With Afterwave, every rig is connected,",
    muted: "every procedure automated, every result recorded",
  },
  column: {
    label: "How it works",
    title: "Your labs and equipment, our software and data infrastructure",
    text: "You keep your own labs, instruments and rigs. We supply the software, integrations and data infrastructure for testing powertrains and drive units, batteries, inverters and power electronics, electronic systems, prototypes, robotics and other complex hardware.",
  },
  note: {
    label: "Example",
    text: "Battery pack, thermal cycling. Supply, load and climate chamber run as one test.",
  } satisfies Note,
  timelineTitle: "Every engagement starts with one workflow on one rig.",
  timelineMuted: "We build on the equipment already in your lab.",
  steps: [
    {
      label: "Step 01",
      title: "One workflow",
      text: "We pick one valuable test on one rig and agree its procedure, limits and report. Outcome: a clear scope and success criteria.",
    },
    {
      label: "Step 02",
      title: "Connect and baseline",
      text: "We connect instruments, sensors, controllers and rigs, then check them against a known run. Outcome: signals you can trust.",
    },
    {
      label: "Step 03",
      title: "Automate and monitor",
      text: "The procedure runs automatically while data, limits and failure criteria are monitored. Outcome: repeatable runs that need less supervision.",
    },
    {
      label: "Step 04",
      title: "Record and scale",
      text: "Every run is stored with its settings and result, then reused across more rigs, with idle time and power use planned where relevant. Outcome: traceable reports.",
    },
  ] satisfies Step[],
  features: {
    title: "What the infrastructure does",
    text: "Reusable connection, automation and data foundations, so the second test workflow is faster than the first.",
    items: [
      {
        title: "Automated procedures",
        text: "Test sequences run the same way every time and respond when a limit or failure criterion is reached.",
      },
      {
        title: "Connected equipment",
        text: "Instruments, sensors, controllers and rigs share reusable interfaces, with their data synchronised and traceable.",
      },
      {
        title: "Python-based and open",
        text: "Keep your scripts, libraries and analysis tools. The platform works with them instead of replacing them.",
      },
    ] satisfies Feature[],
  },
  widget: {
    head: "Test procedure",
    items: ["Connect rig", "Run sequence", "Check limits", "Record result"],
  },
  chips: [
    ["Powertrains", "Batteries", "Inverters", "Robotics", "Electronics"],
    ["Power supplies", "Oscilloscopes", "Climate chambers", "Electronic loads"],
    ["CAN", "Ethernet", "Modbus", "VISA", "Data loggers", "Controllers"],
  ],
  python: {
    head: "Python",
    items: ["Your scripts", "Your libraries", "Your instruments", "Your analysis tools"],
  },
  cta: {
    title: "Your lab and equipment,",
    muted: "connected, automated and recorded.",
    text: "Tell us about one test you run today, and we'll show you where we would start.",
  },
};

export const workWithUs = (service: string) => ({
  label: "Work with us",
  title: "Talk to our experts",
  text: `Ready to explore ${service.toLowerCase()} in detail?`,
  text2: "Connect with Afterwave and define your first workflow.",
  cards: [
    { title: "Request a consultation", text: "Define your first workflow with an engineer." },
    { title: "Explore the platform", text: "See how monitoring, testing and evidence fit together.", href: "/#platform" },
  ],
});
