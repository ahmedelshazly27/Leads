/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import Link from "next/link";
import { BookCallButton, SiteShell } from "@/components/sites/flexilab/chrome";
import { ArrowIcon, CapIcon } from "@/components/sites/flexilab/icons";
import { Capabilities, Reveal, Slider, type Slide } from "@/components/sites/flexilab/interactive";

const A = "/sites/flexilab";

// Copy follows the Afterwave company overview (FA-OV-001, December 2026).
const capabilities = [
  {
    title: "Machine health monitoring",
    text: "Monitors the physical condition of robots, motors, inverters and other equipment using signals such as vibration, NVH, current, voltage, temperature and motion.",
    img: `${A}/img/Article-Body-Image.webp`,
  },
  {
    title: "AI behaviour testing",
    text: "Tests AI models and policies through repeatable scenarios, scenario search, model comparisons and regression testing.",
    img: `${A}/img/Feature-Image.webp`,
  },
  {
    title: "Continuous assurance",
    text: "Monitor the machine, detect meaningful changes, re-run the tests that matter and keep a record of what was tested and what happened.",
    img: `${A}/img/IMG-4-p-1080.webp`,
  },
  {
    title: "Test infrastructure",
    text: "Connects instruments, sensors, controllers and test rigs; automates test procedures; collects and organises data; monitors limits and failure criteria; and produces clear test results.",
    img: `${A}/img/IMG-5-p-1080.webp`,
  },
];

// What a customer gets back. Example values, labelled as examples on the page.
const evidence: Slide[] = [
  {
    kind: "Test run record",
    title: "What was tested, on which setup, and how it ended.",
    rows: [
      ["Test", "Battery pack, thermal cycling"],
      ["Configuration", "Saved with the run"],
      ["Limits", "Checked throughout"],
      ["Result", "Passed"],
    ],
    href: "/services/test-infrastructure",
    link: "Engineering test infrastructure",
  },
  {
    kind: "Model comparison",
    title: "What changed between two versions of a model.",
    rows: [
      ["Compared", "Version A and version B"],
      ["Scenarios", "Identical for both"],
      ["Regression", "Low light, partial occlusion"],
      ["Reproduced", "On the physical robot"],
    ],
    href: "/services/ai-behaviour-testing",
    link: "AI behaviour testing",
  },
  {
    kind: "Condition report",
    title: "How a machine has moved away from its baseline.",
    rows: [
      ["Machine", "Drive unit"],
      ["Vibration", "Above baseline"],
      ["Motor current", "Within baseline"],
      ["Next step", "Inspect bearing"],
    ],
    href: "/services/machine-health-monitoring",
    link: "Machine health monitoring",
  },
  {
    kind: "Saved scenario",
    title: "Everything needed to run a failure again.",
    rows: [
      ["Task", "Pick and place"],
      ["Conditions", "Lighting, position, payload"],
      ["Model version", "Recorded"],
      ["Robot condition", "Recorded"],
    ],
    href: "/services/ai-behaviour-testing",
    link: "AI behaviour testing",
  },
];

const segments = [
  { title: "Hardware test teams", text: "Running powertrain, battery, inverter and electronics tests on their own rigs and instruments.", img: `${A}/img/IMG-3.webp`, href: "/services/test-infrastructure" },
  { title: "Factories", text: "Deploying physical AI-enabled robots and needing confidence in day-to-day operation.", img: `${A}/img/IMG-1.png`, href: "/services/machine-health-monitoring" },
  { title: "Robot suppliers and integrators", text: "Delivering systems that need repeatable testing across models, sites and configurations.", img: `${A}/img/IMG-5.png`, href: "/services/ai-behaviour-testing" },
  { title: "Research and development labs", text: "Building and evaluating hardware and intelligent robots, with a need for controlled experiments.", img: `${A}/img/IMG-6.png`, href: "/services/test-infrastructure" },
];

// Interfaces, equipment and tools the platform is designed to work with.
const connects = ["Python", "CAN", "Power supplies", "Ethernet", "Oscilloscopes", "Modbus", "Climate chambers", "VISA", "Data loggers", "Serial", "Robot controllers", "GPIB"];

export default function Home() {
  return (
    <SiteShell>
      {/* hero */}
      <section className="fx-hero">
        <video className="fx-hero__video" autoPlay muted loop playsInline poster={`${A}/img/hero-poster.jpg`}>
          <source src={`${A}/video/hero.mp4`} type="video/mp4" />
        </video>
        <div className="fx-hero__content">
          <div>
            <h1 className="fx-h1">
              The test infrastructure
              <br />
              <span className="fx-mute">behind intelligent machines.</span>
            </h1>
            <div className="fx-hero__ctas">
              <BookCallButton className="fx-btn fx-btn--cream" />
              <a href="#platform" className="fx-btn fx-btn--glass">
                <img src={`${A}/img/Button-Icon.webp`} alt="" />
                Learn more
              </a>
            </div>
          </div>
          <a href="#platform" className="fx-case">
            <img src={`${A}/img/Graph-Image.webp`} alt="" />
            <div className="fx-case__body">
              <span>Afterwave helps engineering teams test, monitor and validate hardware and physical AI.</span>
              <span className="fx-case__foot">
                <span className="fx-label">Hardware · Physical AI</span>
                <span className="fx-arrow fx-arrow--sm">
                  <ArrowIcon />
                </span>
              </span>
            </div>
          </a>
        </div>
      </section>

      {/* two connected businesses */}
      <section className="fx-expand" id="platform" aria-label="Two connected businesses">
        <Link href="/services/machine-health-monitoring" className="fx-xcard">
          <img src={`${A}/img/Expandable-Image-p-1080.webp`} alt="Precision machinery under test" />
          <div className="fx-xcard__body">
            <div>
              <span className="fx-label fx-xcard__tag">Robots · Physical AI</span>
              <h3>Physical AI and robotics</h3>
              <p>
                A platform for factories, robot suppliers, integrators and research labs to monitor machine health, test AI
                behaviour and create consistent evidence for deployment and operation.
              </p>
            </div>
            <span className="fx-arrow">
              <ArrowIcon />
            </span>
          </div>
        </Link>
        <Link href="/services/test-infrastructure" className="fx-xcard">
          <img src={`${A}/img/Expandable-Image-1-p-1080.webp`} alt="A row of instrumented modules in a test rig" />
          <div className="fx-xcard__body">
            <div>
              <span className="fx-label fx-xcard__tag">Hardware · Test rigs</span>
              <h3>Engineering test infrastructure</h3>
              <p>
                A product platform for automating tests, integrating laboratory equipment, handling data and monitoring
                results across powertrains, batteries, inverters, robotics and other complex hardware.
              </p>
            </div>
            <span className="fx-arrow">
              <ArrowIcon />
            </span>
          </div>
        </Link>
      </section>

      {/* what the platform connects to */}
      <section className="fx-logos" aria-label="Designed to connect with">
        <span className="fx-label">Designed to connect what you already use</span>
        <div className="fx-marquee">
          <div className="fx-marquee__track">
            {[...connects, ...connects].map((c, i) => (
              <span key={i} className="fx-marquee__item" aria-hidden={i >= connects.length}>
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* the idea */}
      <section className="fx-column" id="idea">
        <Reveal className="fx-column__media">
          <img className="fx-cover" src={`${A}/img/IMG-3-p-1080.webp`} alt="Close-up of robotic hardware" />
          <div className="fx-story">
            <span className="fx-label">Machine health</span>
            <div className="fx-story__row">
              <span>Vibration · NVH</span>
              <b className="fx-pass">Monitored</b>
            </div>
            <div className="fx-story__row">
              <span>Motor current · voltage</span>
              <b className="fx-pass">Monitored</b>
            </div>
            <div className="fx-story__row">
              <span>Temperature · motion</span>
              <b className="fx-pass">Monitored</b>
            </div>
          </div>
        </Reveal>
        <div className="fx-column__text">
          <span className="fx-label">The idea</span>
          <h2 className="fx-h2">
            Testing has to keep up <span className="fx-mute">with the machines it tests.</span>
          </h2>
          <p className="fx-p">
            As machines become more complex and more intelligent, testing needs to become more connected, repeatable and
            data-driven. We are building the tools to make that happen: a broad test-infrastructure platform, alongside a
            focused application for physical AI and robotics.
          </p>
          <div>
            <a href="#capabilities" className="fx-btn fx-btn--cream fx-btn--small">
              What Afterwave does
            </a>
          </div>
        </div>
      </section>

      {/* capabilities */}
      <Capabilities
        items={capabilities.map((c) => c.title)}
        head={
          <>
            <span className="fx-label">What Afterwave does</span>
            <h2 className="fx-h2">
              Detect changes early <span className="fx-mute">and make results reproducible.</span>
            </h2>
            <p className="fx-p">
              A machine&apos;s physical condition can change its dynamics. A new AI model can change how it behaves.
              Afterwave connects these two sides.
            </p>
          </>
        }
      >
        {capabilities.map((s, i) => (
          <article key={s.title} className={`fx-fcard ${i === 0 ? "fx-fcard--tall" : ""}`}>
            <img src={s.img} alt="" />
            <span className="fx-fcard__icon">
              <CapIcon i={i} />
            </span>
            <div className="fx-fcard__body">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </article>
        ))}
      </Capabilities>

      {/* what you get back */}
      <section className="fx-testi" id="evidence">
        <div className="fx-testi__head">
          <span className="fx-label">What you get back</span>
          <h2 className="fx-h2">
            Evidence <span className="fx-mute">you can work with</span>
          </h2>
          <p className="fx-p">Every test leaves a record your team can check, share and run again.</p>
        </div>
        <Slider slides={evidence} />
      </section>

      {/* who we work with */}
      <section className="fx-insights" id="who">
        <div className="fx-insights__head">
          <div>
            <span className="fx-label">Who we work with</span>
            <h2 className="fx-h2" style={{ marginTop: 16, maxWidth: 620 }}>
              From the factory floor <span className="fx-mute">to the research lab.</span>
            </h2>
          </div>
          <BookCallButton />
        </div>
        <div className="fx-insights__grid fx-insights__grid--4">
          {segments.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <Link href={c.href} className="fx-icard">
                <div className="fx-icard__img">
                  <img src={c.img} alt="" />
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <span className="fx-icard__more">
                  Learn more
                  <span className="fx-arrow fx-arrow--sm">
                    <ArrowIcon />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="fx-cta" id="contact">
        <video autoPlay muted loop playsInline poster={`${A}/img/CTA-poster-00001.jpg`}>
          <source src={`${A}/video/cta.mp4`} type="video/mp4" />
        </video>
        <div className="fx-cta__body">
          <h2 className="fx-h2">
            Continuous assurance
            <br />
            <span className="fx-mute">throughout a machine&apos;s working life.</span>
          </h2>
          <p className="fx-p" style={{ maxWidth: 560 }}>
            From the condition of its hardware to the behaviour of the intelligence controlling it.
          </p>
          <div className="fx-hero__ctas" style={{ marginTop: 0 }}>
            <a href="https://afterwave.org" className="fx-btn fx-btn--cream">
              afterwave.org
            </a>
            <BookCallButton />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
