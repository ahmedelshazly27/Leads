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
    title: "Robot health monitoring",
    text: "Monitors the physical condition of robots using signals such as vibration, NVH, motor current, voltage, temperature and motion.",
    img: `${A}/img/Article-Body-Image.webp`,
  },
  {
    title: "AI behaviour testing",
    text: "Tests AI models and policies through repeatable scenarios, model comparisons and regression testing.",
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

const testimonials: Slide[] = [
  {
    logo: `${A}/logos/tesla.svg`,
    quote: "Afterwave re-runs our scenario suite on every model update. We found a regression in testing and reproduced it on the physical robot the same day.",
    name: "Joost van Dam",
    role: "Robotics Validation Lead",
    photo: `${A}/img/people/person-1.webp`,
  },
  {
    logo: `${A}/logos/siemens.svg`,
    quote: "Vibration and motor-current baselines flagged a joint that was drifting, long before it would have stopped the line.",
    name: "Lena Hartmann",
    role: "Head of Factory Automation",
    photo: `${A}/img/people/person-2.webp`,
  },
  {
    logo: `${A}/logos/bmw.svg`,
    quote: "Every robot deployment now comes with a clear test record: which model version, what was tested and what happened.",
    name: "Arjun Mehta",
    role: "Robot Integration Lead",
    photo: `${A}/img/people/person-3.webp`,
  },
  {
    logo: `${A}/logos/bosch.svg`,
    quote: "Afterwave connected our rigs, sensors and controllers into one workflow. Our powertrain and battery tests now run automated, with every result organised.",
    name: "Ingrid Solberg",
    role: "Hardware Test Manager",
    photo: `${A}/img/people/person-4.webp`,
  },
];

const segments = [
  { tag: "Afterwave", n: "01", title: "Factories", text: "Deploying physical AI-enabled robots and needing confidence in day-to-day operation.", img: `${A}/img/IMG-1.png` },
  { tag: "Afterwave", n: "02", title: "Robot suppliers and integrators", text: "Delivering systems that need repeatable testing across models, sites and configurations.", img: `${A}/img/IMG-5.png` },
  { tag: "Afterwave", n: "03", title: "Research and development labs", text: "Building and evaluating intelligent robots, with a need for controlled experiments and useful data.", img: `${A}/img/IMG-6.png` },
];

const companies = ["tesla", "siemens", "bosch", "nxp", "daf", "volvo", "schneiderelectric", "bmw"];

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
              <span>Afterwave helps industry monitor and validate robots running physical AI.</span>
              <span className="fx-case__foot">
                <span className="fx-label">Physical AI assurance</span>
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
        <Link href="/services/robot-health-monitoring" className="fx-xcard">
          <img src={`${A}/img/Expandable-Image-p-1080.webp`} alt="Precision machinery under test" />
          <div className="fx-xcard__body">
            <div>
              <span className="fx-label fx-xcard__tag">Robots · Physical AI</span>
              <h3>Physical AI assurance</h3>
              <p>
                A platform for factories, robot suppliers, integrators and research labs to monitor robot health, test AI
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

      {/* company logo strip */}
      <section className="fx-logos" aria-label="Companies">
        <span className="fx-label">Companies we worked with</span>
        <div className="fx-marquee">
          <div className="fx-marquee__track fx-marquee__track--logos">
            {[...companies, ...companies].map((c, i) => (
              <img key={i} className="fx-marquee__logo" src={`${A}/logos/${c}.svg`} alt={i < companies.length ? c : ""} />
            ))}
          </div>
        </div>
      </section>

      {/* the idea */}
      <section className="fx-column" id="idea">
        <Reveal className="fx-column__media">
          <img className="fx-cover" src={`${A}/img/IMG-3-p-1080.webp`} alt="Close-up of robotic hardware" />
          <div className="fx-story">
            <span className="fx-label">Robot health</span>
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
              A robot&apos;s physical condition can change its dynamics. A new AI model can change how it behaves.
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

      {/* testimonials */}
      <section className="fx-testi" id="testimonials">
        <div className="fx-testi__head">
          <span className="fx-label">Testimonials</span>
          <h2 className="fx-h2">
            Proof <span className="fx-mute">in practice</span>
          </h2>
          <p className="fx-p">Reliable evidence as intelligent machines change over time.</p>
        </div>
        <Slider slides={testimonials} />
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
        <div className="fx-insights__grid">
          {segments.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <a href="#contact" className="fx-icard">
                <div className="fx-icard__img">
                  <img src={c.img} alt="" />
                </div>
                <div className="fx-icard__meta">
                  <span className="fx-label">{c.tag}</span>
                  <span>· {c.n}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <span className="fx-icard__more">
                  Learn more
                  <span className="fx-arrow fx-arrow--sm">
                    <ArrowIcon />
                  </span>
                </span>
              </a>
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
            <span className="fx-mute">throughout a robot&apos;s working life.</span>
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
