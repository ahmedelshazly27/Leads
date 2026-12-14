/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import { ArrowIcon, CapIcon, LinkedInIcon } from "@/components/sites/flexilab/icons";
import { Capabilities, ContactForm, Reveal, Slider, type Slide } from "@/components/sites/flexilab/interactive";

const A = "/sites/flexilab";

const solutions = [
  {
    title: "Test Automation",
    text: "Automate repetitive laboratory tests and create reliable, repeatable testing using modern software and Python-based automation.",
    img: `${A}/img/Article-Body-Image.webp`,
  },
  {
    title: "Equipment Integration",
    text: "Connect power supplies, oscilloscopes, power analyzers, environmental chambers, measurement equipment, CAN systems, and other laboratory instruments.",
    img: `${A}/img/Feature-Image.webp`,
  },
  {
    title: "Validation & Reliability Testing",
    text: "Build automated solutions for endurance testing, environmental testing, hardware validation, power electronics testing, and engineering verification.",
    img: `${A}/img/IMG-4-p-1080.webp`,
  },
  {
    title: "Custom Engineering Solutions",
    text: "From a single automated test bench to a complete laboratory automation architecture, FlexiLab develops solutions around your engineering requirements.",
    img: `${A}/img/IMG-5-p-1080.webp`,
  },
];

const industries: Slide[] = [
  { brand: "Power Electronics", text: "Converters, inverters, and power stages, validated with repeatable, traceable test runs.", who: "Built for", role: "Power electronics teams" },
  { brand: "Automotive", text: "Components, control units, and test rigs connected through one reusable automation layer.", who: "Built for", role: "Automotive test engineers" },
  { brand: "Energy Systems", text: "Storage, charging, and generation, from bench characterization to long-duration cycling.", who: "Built for", role: "Energy system developers" },
  { brand: "Electronics & Hardware", text: "Boards, devices, and subsystems exercised against electrical and functional requirements.", who: "Built for", role: "Hardware teams" },
  { brand: "Industrial R&D", text: "Repeatable experimental workflows instead of one-off scripts and manual procedures.", who: "Built for", role: "R&D laboratories" },
  { brand: "Product Validation", text: "Requirements, evidence, and reporting, captured as structured engineering records.", who: "Built for", role: "Validation engineers" },
  { brand: "Reliability Engineering", text: "Endurance, limits, and fault response, with Guard monitoring around every run.", who: "Built for", role: "Reliability engineers" },
  { brand: "Test & Measurement", text: "Instruments, signals, and data quality, exposed through common engineering interfaces.", who: "Built for", role: "T&M specialists" },
];

const interfaces = ["Ethernet", "Serial", "USB", "VISA", "GPIB", "CAN", "Modbus", "Socket"];

export default function Home() {
  return (
    <div className="fx" id="top">
      {/* nav */}
      <header className="fx-nav">
        <div className="fx-nav__box">
          <a href="#top" className="fx-brand" aria-label="FlexiLab home">
            <img src={`${A}/img/flexilab-mark.png`} alt="" />
            FlexiLab
          </a>
          <span className="fx-nav__div" />
          <nav className="fx-nav__links" aria-label="Main">
            <a href="#solutions">Solutions</a>
            <a href="#technology">Technology</a>
            <a href="#industries">Industries</a>
            <a href="#about">About</a>
          </nav>
        </div>
        <a href="#contact" className="fx-btn fx-btn--cream fx-btn--small">
          Contact Us
        </a>
      </header>

      {/* hero */}
      <section className="fx-hero">
        <video className="fx-hero__video" autoPlay muted loop playsInline poster={`${A}/img/hero-poster.jpg`}>
          <source src={`${A}/video/hero.mp4`} type="video/mp4" />
        </video>
        <div className="fx-hero__content">
          <div>
            <h1 className="fx-h1">
              Where Innovation
              <br />
              <span className="fx-mute">Meets Validation</span>
            </h1>
            <div className="fx-hero__ctas">
              <a href="#contact" className="fx-btn fx-btn--cream">
                Contact Us
              </a>
              <a href="#challenge" className="fx-btn fx-btn--glass">
                <img src={`${A}/img/Button-Icon.webp`} alt="" />
                Learn More
              </a>
            </div>
          </div>
          <a href="#technology" className="fx-case">
            <img src={`${A}/img/Graph-Image.webp`} alt="" />
            <div className="fx-case__body">
              <span>Smarter test automation for modern engineering teams.</span>
              <span className="fx-case__foot">
                <span className="fx-label">FlexiLab Core</span>
                <span className="fx-arrow fx-arrow--sm">
                  <ArrowIcon />
                </span>
              </span>
            </div>
          </a>
        </div>
      </section>

      {/* expandable: the challenge */}
      <section className="fx-expand" id="challenge" aria-label="The challenge">
        <a href="#solutions" className="fx-xcard">
          <img src={`${A}/img/Expandable-Image-p-1080.webp`} alt="Precision tooling on a laboratory bench" />
          <div className="fx-xcard__body">
            <div>
              <h3>Disconnected by default</h3>
              <p>
                Laboratory equipment often operates in isolation. Manual procedures, one-off scripts, and fragmented
                records make repeatable validation difficult.
              </p>
            </div>
            <span className="fx-arrow">
              <ArrowIcon />
            </span>
          </div>
        </a>
        <a href="#solutions" className="fx-xcard">
          <img src={`${A}/img/Expandable-Image-1-p-1080.webp`} alt="A row of laser modules wired into a test rig" />
          <div className="fx-xcard__body">
            <div>
              <h3>Connected by FlexiLab</h3>
              <p>
                FlexiLab unifies equipment control, automated procedures, verification, and structured data so
                engineering teams can test faster and work with confidence.
              </p>
            </div>
            <span className="fx-arrow">
              <ArrowIcon />
            </span>
          </div>
        </a>
      </section>

      {/* interfaces strip */}
      <section className="fx-logos" aria-label="Interfaces">
        <span className="fx-label">Connects your lab over</span>
        <div className="fx-marquee">
          <div className="fx-marquee__track">
            {[...interfaces, ...interfaces].map((t, i) => (
              <span key={i} className="fx-marquee__item" aria-hidden={i >= interfaces.length}>
                {t}
                <sup>™</sup>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* about / operating system column */}
      <section className="fx-column" id="about">
        <Reveal className="fx-column__media">
          <img className="fx-cover" src={`${A}/img/IMG-3-p-1080.webp`} alt="Close-up of laboratory hardware under test" />
          <div className="fx-story">
            <span className="fx-label">FlexiLab Core · Live</span>
            <div className="fx-story__row">
              <span>supply.voltage</span>
              <b>48.02 V</b>
            </div>
            <div className="fx-story__row">
              <span>verify 48 V ± 0.2 V</span>
              <b className="fx-pass">PASS</b>
            </div>
            <div className="fx-story__row">
              <span>guard current &lt; 20 A</span>
              <b>12.41 A</b>
            </div>
          </div>
        </Reveal>
        <div className="fx-column__text">
          <span className="fx-label">Built by engineers, for engineers</span>
          <h2 className="fx-h2">
            A reusable foundation for <span className="fx-mute">serious laboratory automation</span>
          </h2>
          <p className="fx-p">
            Modern laboratories contain powerful equipment, but connecting those systems into reusable and maintainable
            automation can still require a large amount of custom engineering. FlexiLab is being built around a simple
            idea: engineering teams should be able to connect equipment, automate testing, validate results, and collect
            structured data without rebuilding the foundation for every project.
          </p>
          <div>
            <a href="#technology" className="fx-btn fx-btn--cream fx-btn--small">
              Explore FlexiLab Core
            </a>
          </div>
        </div>
      </section>

      {/* capabilities: solutions */}
      <Capabilities
        items={["Test automation", "Equipment integration", "Validation & reliability", "Custom engineering"]}
        head={
          <>
            <span className="fx-label">Solutions</span>
            <h2 className="fx-h2">
              Engineering automation around <span className="fx-mute">the way your lab actually works</span>
            </h2>
            <p className="fx-p">
              From one instrument to a reusable laboratory architecture, every solution begins with the equipment,
              measurements, and validation requirements already on your bench.
            </p>
          </>
        }
      >
        {solutions.map((s, i) => (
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

      {/* industries carousel */}
      <section className="fx-testi" id="industries">
        <div className="fx-testi__head">
          <span className="fx-label">Built for engineering teams</span>
          <h2 className="fx-h2">
            Built for <span className="fx-mute">your bench</span>
          </h2>
          <p className="fx-p">For teams working with hardware and laboratory validation.</p>
        </div>
        <Slider slides={industries} />
      </section>

      {/* FlexiLab Core cards */}
      <section className="fx-insights" id="technology">
        <div className="fx-insights__head">
          <div>
            <span className="fx-label">FlexiLab Core</span>
            <h2 className="fx-h2" style={{ marginTop: 16, maxWidth: 560 }}>
              More than a collection of <span className="fx-mute">device-control scripts</span>
            </h2>
          </div>
          <a href="#contact" className="fx-btn fx-btn--glass" style={{ paddingLeft: 16 }}>
            Talk to an engineer
          </a>
        </div>
        <div className="fx-insights__grid">
          {[
            { tag: "Channel", state: "Connected", title: "A common interface for engineering values.", text: "Standardized access to engineering values and equipment capabilities, independent of vendor-specific commands.", read: "supply.voltage  48.02 V", img: `${A}/img/IMG-1.png` },
            { tag: "Verify", state: "Verify", title: "Validate measurements against requirements.", text: "Define expected engineering behavior and evaluate measured values against tolerances and limits.", read: "48 V ± 0.2 V  PASS", img: `${A}/img/IMG-5.png` },
            { tag: "Guard", state: "Active", title: "Monitor critical conditions continuously.", text: "Support protection logic around automated test environments and respond when operating limits are exceeded.", read: "current < 20 A  12.41 A", img: `${A}/img/IMG-6.png` },
          ].map((c, i) => (
            <Reveal key={c.tag} delay={i * 0.1}>
              <a href="#contact" className="fx-icard">
                <div className="fx-icard__img">
                  <img src={c.img} alt="" />
                  <span className="fx-icard__readout">{c.read}</span>
                </div>
                <div className="fx-icard__meta">
                  <span className="fx-label">{c.tag}</span>
                  <span>· {c.state.toUpperCase()}</span>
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
      <section className="fx-cta">
        <video autoPlay muted loop playsInline poster={`${A}/img/CTA-poster-00001.jpg`}>
          <source src={`${A}/video/cta.mp4`} type="video/mp4" />
        </video>
        <div className="fx-cta__body">
          <h2 className="fx-h2">
            Innovate. Test. Automate.
            <br />
            <span className="fx-mute">Spend less time managing tests</span>
          </h2>
          <div className="fx-hero__ctas" style={{ marginTop: 0 }}>
            <a href="#contact" className="fx-btn fx-btn--cream">
              Send Project Inquiry
            </a>
            <a href="mailto:info@flexilab.tech" className="fx-btn fx-btn--glass">
              <img src={`${A}/img/Button-Icon.webp`} alt="" />
              Email us
            </a>
          </div>
        </div>
      </section>

      {/* contact */}
      <section className="fx-contact" id="contact">
        <video autoPlay muted loop playsInline poster={`${A}/img/ContactA-poster.jpg`}>
          <source src={`${A}/video/contact.mp4`} type="video/mp4" />
        </video>
        <div className="fx-contact__left">
          <div>
            <h2 className="fx-h1">
              Tell us what you are testing.
              <br />
              <span className="fx-mute">We will help you automate it.</span>
            </h2>
            <p className="fx-p" style={{ marginTop: 20, maxWidth: 440 }}>
              Whether you are starting with one test bench or building a complete validation laboratory, we would like
              to hear about your project.
            </p>
          </div>
          <div className="fx-contact__info">
            <div>
              <div className="fx-label">Email</div>
              <a href="mailto:info@flexilab.tech">info@flexilab.tech</a>
            </div>
            <div>
              <div className="fx-label">Service region</div>
              The Netherlands and Europe
            </div>
          </div>
        </div>
        <ContactForm />
      </section>

      {/* footer */}
      <footer className="fx-footer">
        <div className="fx-footer__top">
          <div className="fx-footer__col">
            <h4 className="fx-label">Solutions</h4>
            <a href="#solutions">Test Automation</a>
            <a href="#solutions">Equipment Integration</a>
            <a href="#solutions">Validation &amp; Reliability</a>
            <a href="#solutions">Custom Engineering</a>
          </div>
          <div className="fx-footer__col">
            <h4 className="fx-label">Technology</h4>
            <a href="#technology">FlexiLab Core</a>
            <a href="#about">Architecture</a>
            <a href="#industries">Industries</a>
          </div>
          <div className="fx-footer__col">
            <h4 className="fx-label">Company</h4>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#top">Back to top</a>
          </div>
          <div />
          <div className="fx-footer__about">
            <p>
              FlexiLab helps engineering teams connect laboratory equipment, automate testing, validate measurements,
              and build reusable test systems.
            </p>
            <div className="fx-footer__contact">
              <div>
                <div className="fx-label">Contact us</div>
                <a className="under" href="mailto:info@flexilab.tech">
                  info@flexilab.tech
                </a>
                <div>Den Bosch, The Netherlands</div>
              </div>
              <div>
                <div className="fx-label">Follow us</div>
                <div className="fx-footer__social">
                  <a href="#top" aria-label="LinkedIn (coming soon)">
                    <LinkedInIcon />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="fx-footer__bottom">
          <img className="fx-footer__mark" src={`${A}/img/flexilab-mark.png`} alt="FlexiLab" />
          <div className="fx-footer__legal">
            © 2026 FlexiLab
            <br />
            Where Innovation Meets Validation
            <br />
            All rights reserved
          </div>
        </div>
      </footer>
    </div>
  );
}
