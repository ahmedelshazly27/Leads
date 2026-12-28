// Per-service page copy for /services/[slug]. Layouts A / B / C live in services.tsx.
// Readouts, code and diagrams are examples and are labelled as such on the page.
import { A } from "../content";

export type Step = { label: string; title: string; text: string };
export type Feature = { title: string; text: string };
export type Readout = { label: string; title: string; rows: [string, string][] };
export type Application = { title: string; text: string; tests: string[]; tag?: string };

/* ---------- Service A: machine health monitoring ---------- */
export const healthPage = {
  eyebrow: "Hardware monitoring & analytics",
  heroCase: {
    title: "From vibration to verdict: monitoring machine health",
    href: "/insights/from-vibration-to-verdict",
  },
  readout: {
    label: "Example readout",
    title: "Robot joint 3, drive unit",
    rows: [
      ["Vibration", "Above baseline"],
      ["Motor current", "Within baseline"],
      ["Temperature", "Within baseline"],
      ["Next step", "Inspect bearing"],
    ],
  } satisfies Readout,
  approach: {
    label: "Our approach",
    title: "We learn how a machine normally runs, then track what changes.",
    muted: "The same monitoring works for robots, motors, inverters, powertrains and other equipment.",
  },
  signalsNote: "Examples of what we can measure. The right set depends on the hardware and the sensors available.",
  signals: [
    { title: "Vibration and NVH", text: "Bearings, gears, fixtures and rotating parts." },
    { title: "Current, voltage and power", text: "Motors, drives, inverters and supplies under load." },
    { title: "Temperature", text: "Sensor and thermal measurements over a shift or a test cycle." },
    { title: "Motion and force", text: "Position, speed, torque and contact force, where available." },
  ] satisfies Feature[],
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
      text: "When the hardware changes, we re-run the tests that matter, so you know whether the machine still behaves as expected.",
      img: `${A}/img/IMG-3.webp`,
    },
  ],
  widget: {
    head: "Signal",
    items: ["Vibration and NVH", "Current and voltage", "Temperature", "Motion and force"],
  },
  applications: {
    label: "Applications",
    title: "One monitoring approach,",
    muted: "many physical systems",
    text: "Robot health monitoring is one application. The same baselines, anomaly detection and analytics carry over to other hardware.",
    items: [
      { title: "Robots", tag: "Robot health monitoring", text: "Follow joints, drives and end effectors as they wear.", tests: ["Joint vibration", "Motor current", "Repeatability"] },
      { title: "Motors and drive units", text: "Track mechanical and electrical condition across load and speed.", tests: ["NVH", "Phase current", "Winding temperature"] },
      { title: "Inverters", text: "See how power electronics respond to load and heat over time.", tests: ["Efficiency", "Voltage ripple", "Heatsink temperature"] },
      { title: "Powertrains", text: "Relate torque, speed and vibration over long test runs.", tests: ["Torque", "Speed", "Gear vibration"] },
      { title: "Batteries", text: "Watch cells and packs drift through charge and thermal cycles.", tests: ["Cell voltage", "Capacity", "Temperature spread"] },
      { title: "Test rigs", text: "Monitor the equipment that produces your results as well.", tests: ["Actuators", "Cooling", "Sensor drift"] },
    ] satisfies Application[],
  },
  bridge: {
    label: "Monitoring and physical models",
    title: "Measurements that describe the machine as it is today",
    text: "Wear, friction, backlash and motor degradation slowly move a machine away from the model it was designed or trained with. Monitoring data can show how far. Our longer-term aim is to use validated measurements to keep physical models and digital twins up to date.",
    link: "See how this connects to AI development",
    from: { label: "As modelled", rows: ["Nominal friction", "No backlash", "New motor"] },
    to: { label: "As measured", rows: ["Friction has changed", "Backlash present", "Motor has aged"] },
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
  search: {
    label: "Scenario search",
    title: "Find where the model breaks,",
    muted: "not only where you looked",
    text: "Each square is one test of the same task under different conditions. A fixed suite checks a few points. Searching the space around them can reveal a whole region where the model fails.",
    x: "Occlusion",
    y: "Lighting",
    note: "Illustration, not measured data",
  },
  features: {
    title: "From a scenario to a reproducible result",
    text: "Testing starts in simulation and moves to selected physical hardware at your factory, R&D site or partner lab.",
    items: [
      { title: "Scenario generation", text: "Create variations of a task automatically instead of writing every test case by hand." },
      { title: "Challenging conditions", text: "Search for the combinations that push a model or policy towards failure." },
      { title: "Operating conditions", text: "Vary lighting, object positions, occlusion, speed, payload and more." },
      { title: "Version comparison", text: "Run different models and policies on the same scenarios and see what changed." },
      { title: "Reproducible failures", text: "Save the scenario and configuration behind each failure, so it can be run again." },
      { title: "Simulation, then hardware", text: "Cover many conditions in simulation, then confirm the ones that matter on a physical robot." },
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
    text: "You keep your own labs, instruments and rigs. Afterwave supplies the software, integrations and data infrastructure that make them work as one system.",
    list: [
      "Powertrains and drive units",
      "Batteries and battery packs",
      "Inverters and power electronics",
      "Electrical and electronic systems",
      "Prototype and endurance testing",
      "Robotics and other complex hardware",
    ],
  },
  readout: {
    label: "Example test run",
    title: "Battery pack, thermal cycling",
    rows: [
      ["Phase", "Warm soak"],
      ["Pack voltage", "49.82 V"],
      ["Chamber", "44.6 °C"],
      ["Limits", "Within range"],
    ],
  } satisfies Readout,
  applications: {
    label: "Applications",
    title: "Built for the test",
    muted: "you need to run",
    text: "The foundation stays the same. The instruments, sequences and limits change with the hardware.",
    items: [
      {
        title: "Powertrain testing",
        text: "Coordinate dynos, drives, coolant and data acquisition across load points and long endurance runs.",
        tests: ["Efficiency maps", "Load and speed profiles", "NVH", "Endurance"],
      },
      {
        title: "Battery testing",
        text: "Run cyclers and climate chambers together, with voltage, current and temperature limits watched throughout.",
        tests: ["Charge and discharge cycling", "Thermal cycling", "Capacity and resistance", "Limit monitoring"],
      },
      {
        title: "Inverter testing",
        text: "Sequence supplies, loads, scopes and power analysers, and keep every waveform with the settings behind it.",
        tests: ["Efficiency", "Switching behaviour", "Thermal performance", "Protection functions"],
      },
      {
        title: "Robotics testing",
        text: "Combine robot controllers, sensors and cameras in repeatable scenarios on the physical machine.",
        tests: ["Repeatability", "Payload and speed", "Joint health", "AI behaviour"],
      },
    ] satisfies Application[],
  },
  timelineTitle: "Every engagement starts with one workflow on one rig.",
  timelineMuted: "We build on the equipment already in your lab.",
  steps: [
    {
      label: "Step 01",
      title: "One workflow",
      text: "We pick one valuable test on one rig and agree what it has to prove: the procedure, the measurements, the limits and the report you need. Outcome: a clear scope and success criteria.",
    },
    {
      label: "Step 02",
      title: "Connect and baseline",
      text: "We connect power supplies, loads, chambers, sensors, controllers and data acquisition through reusable interfaces, then check the measurements against a known run. Outcome: signals you can trust.",
    },
    {
      label: "Step 03",
      title: "Automate and monitor",
      text: "The procedure becomes an automated sequence. Data is synchronised while limits, failure criteria and operating conditions are monitored, and the test responds when one is crossed. Outcome: repeatable runs that need less supervision.",
    },
    {
      label: "Step 04",
      title: "Record and scale",
      text: "Each run is stored with its settings, measurements, events and result. The same building blocks are then reused for the next test and the next rig. Outcome: traceable reports and a second workflow that starts further ahead.",
    },
  ] satisfies Step[],
  features: {
    title: "What the infrastructure does",
    text: "Reusable connection, automation and data foundations, so the second test workflow is faster than the first.",
    items: [
      {
        title: "Automate procedures",
        text: "Turn test procedures into sequences that run the same way every time, from setup to safe shutdown.",
      },
      {
        title: "Connect equipment",
        text: "Bring instruments, sensors, controllers and test equipment from different vendors into one workflow.",
      },
      {
        title: "Coordinate rigs",
        text: "Schedule and follow several test rigs from one place instead of one laptop per bench.",
      },
    ] satisfies Feature[],
    more: [
      { title: "Reusable interfaces", text: "Test logic stays independent of the instrument, so equipment can be swapped without rewriting the test." },
      { title: "Synchronised data", text: "Measurements from different sources are acquired, aligned in time and organised per run." },
      { title: "Limits and failure criteria", text: "Operating conditions are checked during the test, with defined responses when a limit is crossed." },
      { title: "Reporting and traceability", text: "Results stay linked to the procedure, configuration, equipment and hardware under test." },
      { title: "Test and power optimisation", text: "Where relevant, plan rig use and test operation to reduce idle time and power consumption." },
      { title: "AI workflows", text: "Structured test data gives AI tools something reliable to work with, from drafting sequences to reviewing results, with engineers in control." },
    ] satisfies Feature[],
  },
  widget: {
    head: "Test procedure",
    items: ["Connect rig", "Run sequence", "Check limits", "Record result"],
  },
  chips: [
    ["CAN", "Ethernet", "Serial", "USB", "Modbus"],
    ["Power supplies", "Oscilloscopes", "Climate chambers", "Electronic loads"],
    ["VISA", "GPIB", "Data loggers", "Power analysers", "Controllers"],
  ],
  rigs: {
    label: "Example overview",
    title: "Test rigs",
    rows: [
      ["Rig 01 · Battery", "Running"],
      ["Rig 02 · Inverter", "Running"],
      ["Rig 03 · Drive unit", "Setup"],
      ["Rig 04 · Robot", "Queued"],
    ],
  } satisfies Readout,
  python: {
    label: "Open by design",
    title: "Python-based,",
    muted: "and built to fit the tools you already use",
    text: "Your engineers write and read tests in Python, with the full ecosystem available. Afterwave adds the connections, sequencing, monitoring and records around it. You don't have to replace working tools or move into a closed environment.",
    points: [
      { title: "Keep your libraries", text: "Use NumPy, pandas, SciPy or your own packages directly in a test." },
      { title: "Keep your scripts", text: "Bring existing Python test code in step by step instead of starting over." },
      { title: "Keep your data", text: "Take results into the analysis and reporting tools your team prefers." },
    ] satisfies Feature[],
    file: "inverter_efficiency.py",
    code: `import pandas as pd
from afterwave import Bench

bench = Bench.connect("inverter-rig")
supply = bench.equipment("dc_supply")
load = bench.equipment("electronic_load")
meter = bench.equipment("power_analyser")

bench.guard("heatsink.temperature", below=85, unit="degC")

results = []
for current in [10, 20, 40, 80]:
    load.current.set(current, unit="A")
    bench.wait_until_stable("heatsink.temperature")
    results.append(meter.read("p_in", "p_out"))

df = pd.DataFrame(results)
df["efficiency"] = df.p_out / df.p_in
bench.report(df, title="Efficiency by load")`,
    note: "Conceptual example. Exact interfaces may change.",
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
