/* eslint-disable @next/next/no-img-element */
import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/company.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { A, jobs } from "@/components/sites/flexilab/content";
import { CAREERS_MAIL, DotLink } from "@/components/sites/flexilab/pages/company";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = jobs.find((j) => j.slug === slug);
  return { title: job ? `${job.title} | Afterwave` : "Careers | Afterwave" };
}

export default async function CareerPage({ params }: Props) {
  const { slug } = await params;
  const job = jobs.find((j) => j.slug === slug);
  if (!job) notFound();

  const info = [
    ["Department:", job.department],
    ["Team size:", job.teamSize],
    ["Working hours:", job.hours],
    ["Collaboration with:", job.collaboration],
  ];
  const lists = [
    ["Responsibilities", job.responsibilities],
    ["Requirements", job.requirements],
    ["Benefits", job.benefits],
  ] as const;

  return (
    <SiteShell>
      <section className="fxc-jobhero">
        <div className="fxc-jobhero__left">
          <div className="fxc-crumb">
            <Link href="/careers" className="fx-label">
              Careers
            </Link>
            <span className="fxc-mono">·</span>
            <span className="fxc-mono">{job.title}</span>
          </div>
          <h1 className="fx-h1">{job.title}</h1>
          <div className="fxc-facts">
            {[
              ["Type", job.type],
              ["Mode", job.mode],
              ["Location", job.location],
            ].map(([k, v]) => (
              <div className="fxc-fact" key={k}>
                <span className="fxc-mono">{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="fxc-jobhero__img">
          <img src={`${A}/img/Careers-p-1080.png`} alt="" />
        </div>
      </section>

      <section className="fxc-jobbody">
        <div className="fxc-jobbody__main">
          <p className="fxc-h5">{job.summary}</p>
          <dl className="fxc-jobinfo">
            {info.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            {lists.map(([title, items]) => (
              <div className="fxc-jobsec" key={title}>
                <h2>{title}</h2>
                <ul>
                  {items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <aside className="fxc-apply">
          <div>
            <p className="fxc-bold">Ready to build better testing?</p>
            <p className="fxc-small">Apply now and help engineers trust the hardware and intelligent machines they work on.</p>
          </div>
          <DotLink href={`${CAREERS_MAIL}?subject=${encodeURIComponent(job.title)}`}>Apply now</DotLink>
        </aside>
      </section>

      <CtaSection />
    </SiteShell>
  );
}
