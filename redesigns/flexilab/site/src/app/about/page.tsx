/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/company.css";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { A, jobs, posts } from "@/components/sites/flexilab/content";
import { Reveal } from "@/components/sites/flexilab/interactive";
import { DotLink, ImageMarquee, LogoMarquee, OpenApplication } from "@/components/sites/flexilab/pages/company";

export const metadata: Metadata = { title: "About | Afterwave" };

const numbers = [
  { label: "Robot condition signals monitored", value: "6+" },
  { label: "Customer groups we test for", value: "4" },
  { label: "Capabilities in one connected workflow", value: "3" },
  { label: "Test laboratories we own or operate", value: "0" },
];

// Slots follow the template grid: the third card in the row is an empty frame.
const team = [
  { name: "Yusuf Keklik", role: "Co-founder", img: "Team-Image.webp" },
  { name: "Ismail Elmasry", role: "Co-founder", img: "Team-Image-5.webp" },
  null,
  { name: "Ahmed El Shazly", role: "Co-founder", img: "Team-Image-2.webp" },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <section className="fxc-hero fxc-hero--about">
        <div className="fxc-hero__body">
          <h1 className="fx-h1">
            Testing that keeps up <span className="fx-mute">with intelligent machines</span>
          </h1>
        </div>
      </section>

      <section className="fxc-mission">
        <Reveal className="fxc-mission__box">
          <div className="fxc-mission__col">
            <span className="fx-label">Our mission</span>
            <p className="fxc-mission__text">
              We help industry monitor robot health,{" "}
              <span className="fx-mute">test model behaviour and keep evidence as machines change</span>
            </p>
          </div>
          <div className="fxc-mission__col">
            <span className="fx-label">Companies we worked with</span>
            <LogoMarquee />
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
            As machines become more complex and more intelligent, testing needs to become more connected, repeatable and
            data-driven. Our team builds the software, integrations, automation and data handling that make that possible.
          </p>
          <p>
            We do not plan to own or operate test laboratories. Testing happens at customer factories, R&amp;D sites and partner
            labs, for robot suppliers, integrators and hardware test teams.
          </p>
        </div>
      </section>

      <section className="fxc-numbers" aria-label="Afterwave in numbers">
        {numbers.map((n) => (
          <div className="fxc-num" key={n.label}>
            <span className="fx-label">{n.label}</span>
            <div className="fxc-num__value">{n.value}</div>
          </div>
        ))}
      </section>

      <section className="fxc-sec fxc-team">
        <Reveal className="fxc-head">
          <span className="fx-label">Leadership</span>
          <h2 className="fx-h2">
            Our founders bring robotics, hardware testing{" "}
            <span className="fx-mute">and data together to make intelligent machines verifiable.</span>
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
            Join our team to shape <span className="fx-mute">the future of robot testing</span>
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
            <h2 className="fx-h2">Ideas, research, and perspectives</h2>
          </Reveal>
          <DotLink href="/insights">View all insights</DotLink>
        </div>
        <div className="fxc-news__grid">
          {posts.slice(0, 2).map((p) => (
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
