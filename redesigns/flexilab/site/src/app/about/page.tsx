/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/company.css";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { A, jobs, posts } from "@/components/sites/flexilab/content";
import { Reveal } from "@/components/sites/flexilab/interactive";
import { DotLink, ImageMarquee, OpenApplication } from "@/components/sites/flexilab/pages/company";

export const metadata: Metadata = { title: "About | Afterwave" };

const builds = [
  { label: "Software", text: "Python-based tools for writing, running and following tests." },
  { label: "Integrations", text: "Reusable interfaces to instruments, sensors, controllers and robots." },
  { label: "Automation", text: "Test sequences with limits, failure criteria and multi-rig coordination." },
  { label: "Data infrastructure", text: "Synchronised measurements, monitoring, analytics and traceable reports." },
];

const systems = ["Powertrains", "Batteries", "Inverters", "Power electronics", "Motors and drives", "Test rigs", "Robots", "Physical AI"];

// Slots follow the template grid: the third card in the row is an empty frame.
const team = [
  { name: "Yusuf Keklik", role: "Co-founder", img: "Team-Image.webp" },
  { name: "Ismail Elmasry", role: "Co-founder", img: "Team-Ismail.webp" },
  null,
  { name: "Ahmed El Shazly", role: "Co-founder", img: "Team-Ahmed.webp" },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <section className="fxc-hero fxc-hero--about">
        <div className="fxc-hero__body">
          <h1 className="fx-h1">
            Testing that keeps up <span className="fx-mute">with complex hardware and intelligent machines</span>
          </h1>
        </div>
      </section>

      <section className="fxc-mission">
        <Reveal className="fxc-mission__box">
          <div className="fxc-mission__col">
            <span className="fx-label">Our mission</span>
            <p className="fxc-mission__text">
              We help engineering teams connect, automate, monitor and validate complex physical systems,{" "}
              <span className="fx-mute">from traditional hardware testing to physical AI</span>
            </p>
          </div>
          <div className="fxc-mission__col">
            <span className="fx-label">What we work on</span>
            <ul className="fxc-systems">
              {systems.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="fxc-who">
        <Reveal className="fxc-head fxc-head--center">
          <span className="fx-label">Who we are</span>
          <h2 className="fx-h2">
            Afterwave isn&apos;t a test lab
            <br />
            <span className="fx-mute">It&apos;s test infrastructure</span>
          </h2>
        </Reveal>
        <ImageMarquee />
        <div className="fxc-who__text">
          <p>
            We develop the software, integrations, automation and data infrastructure that engineering teams use to test
            complex hardware. That covers a battery pack in a climate chamber as much as a robot running a new AI model.
          </p>
          <p>
            We don&apos;t operate our own test labs. Testing runs on customer-owned equipment, in factories, R&amp;D facilities
            and partner laboratories, so teams keep their hardware, their setup and their expertise.
          </p>
        </div>
      </section>

      <section className="fxc-numbers" aria-label="What we build">
        {builds.map((b) => (
          <div className="fxc-num" key={b.label}>
            <h3 className="fxc-num__name">{b.label}</h3>
            <p className="fxc-num__text">{b.text}</p>
          </div>
        ))}
      </section>

      <section className="fxc-sec fxc-team">
        <Reveal className="fxc-head">
          <span className="fx-label">Leadership</span>
          <h2 className="fx-h2">
            Our founders bring robotics, hardware testing{" "}
            <span className="fx-mute">and data together to make complex machines verifiable.</span>
          </h2>
        </Reveal>
        <div className="fxc-team__grid">
          {team.map((m, i) =>
            m ? (
              <div className="fxc-member" key={m.name}>
                <div className="fxc-member__img">
                  <img src={`${A}/img/${m.img}`} alt={m.name} />
                </div>
                <div className="fxc-member__name">
                  {m.name}
                  <span>{m.role}</span>
                </div>
              </div>
            ) : (
              <div className="fxc-member fxc-member--empty" key={i} aria-hidden="true">
                <div className="fxc-member__img" />
              </div>
            ),
          )}
        </div>
      </section>

      <section className="fxc-sec fxc-sec--alt fxc-teaser">
        <Reveal className="fxc-head">
          <span className="fx-label">Careers</span>
          <h2 className="fx-h2">
            Join our team to shape <span className="fx-mute">how complex hardware is tested</span>
          </h2>
        </Reveal>
        <div className="fxc-teaser__body">
          <div className="fxc-teaser__top">
            <span>Open positions</span>
            <span>[{jobs.length}]</span>
          </div>
          <ul className="fxc-roles">
            {jobs.map((j) => (
              <li key={j.slug}>
                <Link href={`/careers/${j.slug}`} className="fxc-role">
                  {j.title}
                  <span className="fxc-mono">Location: {j.location}</span>
                </Link>
              </li>
            ))}
          </ul>
          <OpenApplication />
        </div>
      </section>

      <section className="fxc-sec">
        <div className="fxc-news__head">
          <Reveal className="fxc-head">
            <span className="fx-label">Insights</span>
            <h2 className="fx-h2">
              Notes on testing, <span className="fx-mute">data and intelligent hardware</span>
            </h2>
          </Reveal>
          <DotLink href="/insights">View all insights</DotLink>
        </div>
        <div className="fxc-news__grid">
          {[posts[2], posts[0]].map((p) => (
            <Link href={`/insights/${p.slug}`} className="fxc-post" key={p.slug}>
              <div className="fxc-post__img">
                <img src={p.img} alt="" />
              </div>
              <div className="fxc-post__meta">
                <span className="fx-label">{p.type}</span>
                <span className="fx-label fx-mute">·</span>
                <span className="fx-label">{p.date}</span>
              </div>
              <h3>{p.title}</h3>
              <p className="fx-p">{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>

      <CtaSection />
    </SiteShell>
  );
}
