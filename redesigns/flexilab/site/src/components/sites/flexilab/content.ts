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
    slug: "robot-health-monitoring",
    layout: "a",
    name: "Robot health monitoring",
    short: "Monitor the physical condition of every robot in operation.",
    headline: "Detect changes in a robot's condition",
    headlineMuted: "before they change its behaviour",
    intro:
      "Afterwave monitors the physical condition of robots using signals such as vibration, NVH, motor current, voltage, temperature and motion, starting with baselines and anomaly detection.",
  },
  {
    slug: "ai-behaviour-testing",
    layout: "b",
    name: "AI behaviour testing",
    short: "Test AI models and policies through repeatable scenarios.",
    headline: "Test what the intelligence does",
    headlineMuted: "every time the model changes",
    intro:
      "Afterwave tests AI models and policies through repeatable scenarios, model comparisons and regression testing, so results stay understandable and reproducible.",
  },
  {
    slug: "test-infrastructure",
    layout: "c",
    name: "Test infrastructure",
    short: "Connect rigs, automate procedures and keep every result.",
    headline: "Connect, automate and record",
    headlineMuted: "complex hardware tests",
    intro:
      "Afterwave connects instruments, sensors, controllers and test rigs; automates test procedures; collects and organises data; monitors limits and failure criteria; and produces clear test results.",
  },
];

export type Post = {
  slug: string;
  type: "Article" | "Case study";
  date: string;
  title: string;
  excerpt: string;
  img: string;
  author: string;
  role: string;
  body: { heading?: string; text: string }[];
};

export const posts: Post[] = [
  {
    slug: "why-physical-ai-needs-regression-testing",
    type: "Article",
    date: "December 10, 2026",
    title: "Why physical AI needs regression testing",
    excerpt: "A new AI model can change how a robot behaves. Regression testing is how you find out before the line does.",
    img: `${A}/img/IMG-1-p-1080.png`,
    author: "Afterwave",
    role: "Engineering",
    body: [
      { text: "Software teams learned long ago that every change can break something that used to work. Robots running physical AI face the same problem, with higher stakes: a policy update that improves one task can quietly degrade another, and the first sign is often a stopped line or a damaged part." },
      { heading: "Same scenario, every model", text: "The answer is to run the same repeatable scenarios against every model version, compare the results and flag the differences that matter. When a regression appears, it can be reproduced on the physical robot and recorded, instead of being argued about." },
      { heading: "Evidence, not impressions", text: "Each run leaves a record of what was tested, which model was used and what happened. Over time that record becomes the evidence factories and integrators need to deploy and operate intelligent robots with confidence." },
    ],
  },
  {
    slug: "from-vibration-to-verdict",
    type: "Article",
    date: "December 4, 2026",
    title: "From vibration to verdict: monitoring robot health",
    excerpt: "Vibration, NVH, motor current and temperature tell you how a robot is ageing. Baselines turn those signals into decisions.",
    img: `${A}/img/IMG-5-p-1080.png`,
    author: "Afterwave",
    role: "Engineering",
    body: [
      { text: "A robot's physical condition changes its dynamics. Worn bearings, loose fixtures and heating motors all show up in the signals long before they show up as failures." },
      { heading: "Start with a baseline", text: "Monitoring begins by learning what normal looks like for each robot: its vibration signature, motor current under load and temperature over a shift. Anomaly detection then highlights changes worth a closer look." },
      { heading: "Connect condition to behaviour", text: "When the hardware changes, the tests that matter can be re-run, so teams know whether the robot still behaves as expected." },
    ],
  },
  {
    slug: "one-workflow-one-robot",
    type: "Case study",
    date: "November 26, 2026",
    title: "One workflow, one robot: where assurance starts",
    excerpt: "Proving one valuable workflow on one robot platform is the fastest way to show what continuous assurance can do.",
    img: `${A}/img/IMG-2-p-1080.png`,
    author: "Afterwave",
    role: "Product",
    body: [
      { text: "The first step is deliberately narrow: run repeatable scenarios, compare model versions, find a regression, reproduce it on the physical robot and produce a clear test record." },
      { heading: "Reusable foundations", text: "Underneath sit reusable connection, automation and data foundations, so the second workflow is faster than the first." },
    ],
  },
  {
    slug: "reproducing-a-regression-on-the-robot",
    type: "Case study",
    date: "November 18, 2026",
    title: "Reproducing a model regression on the physical robot",
    excerpt: "Finding a regression in testing is half the job. Reproducing it on real hardware is what makes it actionable.",
    img: `${A}/img/IMG-3-p-1080.png`,
    author: "Afterwave",
    role: "Engineering",
    body: [
      { text: "A regression that only exists in a report is easy to dismiss. Re-running the scenario on the physical robot, with the same conditions and the same data capture, turns it into something an engineering team can fix." },
      { heading: "Keep the record", text: "Every reproduction is logged alongside the model version and the robot's condition at the time, so the fix can be verified the same way." },
    ],
  },
  {
    slug: "evidence-that-survives-a-model-update",
    type: "Article",
    date: "November 7, 2026",
    title: "Evidence that survives a model update",
    excerpt: "Intelligent machines change over time. Reliable evidence has to keep up with them.",
    img: `${A}/img/IMG-4-p-1080.png`,
    author: "Afterwave",
    role: "Product",
    body: [
      { text: "Deployment approval is usually a snapshot. Physical AI keeps changing after that snapshot, through new models, new tasks and ageing hardware." },
      { heading: "Continuous assurance", text: "The longer-term ambition is continuous assurance throughout a robot's working life, from the condition of its hardware to the behaviour of the intelligence controlling it." },
    ],
  },
  {
    slug: "testing-where-the-robots-are",
    type: "Article",
    date: "October 29, 2026",
    title: "Testing where the robots are",
    excerpt: "We do not own test laboratories. Hardware-in-the-loop and real-world testing happen at customer sites and partner labs.",
    img: `${A}/img/IMG-6-p-1080.png`,
    author: "Afterwave",
    role: "Company",
    body: [
      { text: "Afterwave develops the software, test infrastructure, integrations, automation and data-handling capabilities. Testing takes place at customer factories, R&D sites and partner labs, using equipment already available there." },
      { heading: "Why it matters", text: "This keeps the work focused on reusable products while working with the systems customers actually use." },
    ],
  },
];

export type Job = {
  slug: string;
  title: string;
  department: string;
  type: string;
  mode: string;
  location: string;
  posted: string;
  summary: string;
  teamSize: string;
  hours: string;
  collaboration: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
};

export const jobs: Job[] = [
  {
    slug: "robotics-test-engineer",
    title: "Robotics Test Engineer",
    department: "Engineering",
    type: "Full-time",
    mode: "Hybrid",
    location: "The Netherlands",
    posted: "Posted 3 days ago",
    summary: "Design and run repeatable test scenarios for robots running physical AI, and reproduce regressions on real hardware at customer and partner sites.",
    teamSize: "6",
    hours: "Flexible",
    collaboration: "Product & ML Team",
    responsibilities: [
      "Build repeatable scenarios that compare AI model versions on robot platforms.",
      "Reproduce regressions on physical robots and produce clear test records.",
      "Work on site with factories, integrators and research labs.",
      "Turn field feedback into requirements for the test infrastructure.",
    ],
    requirements: [
      "Experience testing robots, automation systems or complex hardware.",
      "Comfortable with Python and test automation.",
      "Hands-on with sensors, controllers and lab equipment.",
      "Clear written communication of test results.",
    ],
    benefits: ["Hybrid working", "Equipment budget", "Learning budget", "Early-team equity"],
  },
  {
    slug: "embedded-software-engineer",
    title: "Embedded Software Engineer",
    department: "Infrastructure",
    type: "Full-time",
    mode: "Remote",
    location: "EU",
    posted: "Posted 5 days ago",
    summary: "Build the integrations that connect instruments, sensors, controllers and test rigs to the Afterwave platform.",
    teamSize: "5",
    hours: "Flexible",
    collaboration: "Infrastructure Team",
    responsibilities: [
      "Develop drivers and integrations for lab equipment and robot controllers.",
      "Automate test procedures and data capture across multiple rigs.",
      "Implement limit monitoring and failure criteria.",
      "Keep integrations reusable across customers and sites.",
    ],
    requirements: [
      "Strong C/C++ or Rust, plus Python.",
      "Experience with serial, CAN, Ethernet or fieldbus protocols.",
      "Understanding of real-time and safety constraints.",
      "Pragmatic approach to production code.",
    ],
    benefits: ["Remote within the EU", "Hardware at home", "Learning budget", "Early-team equity"],
  },
  {
    slug: "applied-ml-engineer",
    title: "Applied ML Engineer, Physical AI",
    department: "Machine Learning",
    type: "Full-time",
    mode: "Hybrid",
    location: "The Netherlands",
    posted: "Posted 1 week ago",
    summary: "Develop anomaly detection for robot health signals and the evaluation methods that compare AI models and policies.",
    teamSize: "4",
    hours: "Flexible",
    collaboration: "Engineering & Product",
    responsibilities: [
      "Build baselines and anomaly detection on vibration, current and temperature data.",
      "Design model comparison and regression metrics for robot policies.",
      "Make results understandable for engineers and operators.",
      "Work with real data from customer robots.",
    ],
    requirements: [
      "Experience with time-series ML or robot learning.",
      "Strong Python and data engineering skills.",
      "Interest in how models behave on physical systems.",
      "Ability to explain results simply.",
    ],
    benefits: ["Hybrid working", "Compute budget", "Learning budget", "Early-team equity"],
  },
];
