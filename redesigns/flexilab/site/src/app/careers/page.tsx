import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/company.css";
import type { Metadata } from "next";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { jobs } from "@/components/sites/flexilab/content";
import { Reveal } from "@/components/sites/flexilab/interactive";
import { DotLink, JobCard, OpenApplication, WhyIcon } from "@/components/sites/flexilab/pages/company";

export const metadata: Metadata = { title: "Careers | Afterwave" };

const why = [
  { title: "Connected testing", text: "Instruments, sensors, controllers and test rigs in one workflow." },
  { title: "Repeatable results", text: "The same scenarios, run against every model version and robot." },
  { title: "Evidence over time", text: "A clear record of what was tested, which model was used and what happened." },
];

export default function CareersPage() {
  return (
    <SiteShell>
      <section className="fxc-hero fxc-hero--careers">
        <div className="fxc-hero__body">
          <div className="fxc-hero__lead">
            <h1 className="fx-h1">Careers at Afterwave</h1>
            <p className="fx-p">Join Afterwave and help industry trust the intelligent machines it runs.</p>
          </div>
          <DotLink href="#positions">View open positions</DotLink>
        </div>
      </section>

      <section className="fxc-working">
        <Reveal className="fxc-head">
          <span className="fx-label">Working at Afterwave</span>
          <p className="fxc-h3">
            Afterwave isn&apos;t a test lab.
            <br />
            <span className="fx-mute">
              Our people build testing that is connected, repeatable and data-driven, and take it to the factories and labs
              where robots work.
            </span>
          </p>
        </Reveal>
      </section>

      <section className="fxc-sec fxc-sec--alt" id="positions">
        <h2 className="fx-h2">Open positions</h2>
        <div className="fxc-jobs">
          {jobs.map((j) => (
            <JobCard job={j} key={j.slug} />
          ))}
        </div>
        <OpenApplication />
      </section>

      <section className="fxc-sec fxc-why">
        <Reveal className="fxc-head fxc-head--center">
          <span className="fx-label">Contact</span>
          <div className="fxc-head fxc-head--center fxc-head--tight">
            <h2 className="fx-h2">
              Why work with
              <br />
              Afterwave.
            </h2>
            <p className="fx-p">We don&apos;t just run tests, we keep reliable evidence as machines change.</p>
          </div>
        </Reveal>
        <div className="fxc-why__grid">
          {why.map((w, i) => (
            <div className="fxc-why__card" key={w.title}>
              <span className="fxc-why__icon">
                <WhyIcon i={i} />
              </span>
              <div>
                <h3>{w.title}</h3>
                <p className="fx-p">{w.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CtaSection />
    </SiteShell>
  );
}
