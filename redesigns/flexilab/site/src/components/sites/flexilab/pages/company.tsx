/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import { A, type Job } from "../content";
import { ArrowIcon } from "../icons";

export const CAREERS_MAIL = "mailto:careers@afterwave.org";

export const companies = ["tesla", "siemens", "bosch", "nxp", "daf", "volvo", "schneiderelectric", "bmw"];

/** Secondary template button (red dot, glass background). */
export function DotLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("mailto:") || href.startsWith("http");
  return external ? (
    <a href={href} className="fxc-btn">
      {children}
    </a>
  ) : (
    <Link href={href} className="fxc-btn">
      {children}
    </Link>
  );
}

export function LogoMarquee() {
  return (
    <div className="fxc-logos">
      <div className="fxc-logos__track">
        {[...companies, ...companies].map((c, i) => (
          <img key={i} src={`${A}/logos/${c}.svg`} alt={i < companies.length ? c : ""} />
        ))}
      </div>
    </div>
  );
}

const gallery = ["Gallery-team-1.webp", "Gallery-team-2.webp", "Gallery-team-3.webp", "Gallery-team-4.webp"];

export function ImageMarquee() {
  return (
    <div className="fxc-gallery">
      <div className="fxc-gallery__track">
        {[...gallery, ...gallery].map((g, i) => (
          <img key={i} src={`${A}/img/${g}`} alt="" />
        ))}
      </div>
    </div>
  );
}

/** Careers listing card; flips to the job summary on hover like the template. */
export function JobCard({ job }: { job: Job }) {
  return (
    <Link href={`/careers/${job.slug}`} className="fxc-job" aria-label={job.title}>
      <div className="fxc-job__face fxc-job__front">
        <div className="fxc-job__top">
          <span>{job.department}</span>
          <span className="fxc-mono">{job.posted}</span>
        </div>
        <div className="fxc-job__bottom">
          <div className="fxc-job__info">
            <div className="fxc-tags">
              <span className="fxc-tag fxc-mono">{job.type}</span>
              <span className="fxc-tag fxc-mono">
                {job.mode}/{job.location}
              </span>
            </div>
            <h3 className="fxc-h5">{job.title}</h3>
          </div>
          <span className="fxc-arrowbtn">
            <ArrowIcon />
          </span>
        </div>
      </div>
      <div className="fxc-job__face fxc-job__back" aria-hidden="true">
        <span className="fxc-mono fx-mute">Job description</span>
        <p>{job.summary}</p>
      </div>
    </Link>
  );
}

/** "Didn't find the one that suits you?" block shared by about + careers. */
export function OpenApplication() {
  return (
    <div className="fxc-more">
      <div>
        <p className="fxc-bold">Didn&apos;t find the one that suits you?</p>
        <p className="fxc-small">Send us your CV - maybe we&apos;ll be looking for someone like you!</p>
      </div>
      <DotLink href={`${CAREERS_MAIL}?subject=Open%20application`}>Send message</DotLink>
    </div>
  );
}

// Template "Why partner" icons (target, signal bars, ticket).
export const whyIcons = [
  "M12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8ZM12 8H21.17M3.94995 6.06006L8.53995 14.0001M10.8799 21.94L15.4599 14M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z",
  "M2.66406 20H2.67406M7.66406 20V16M12.6641 20V12M17.6641 20V8M22.6641 4V20",
  "M13.3359 5V7M13.3359 17V19M13.3359 11V13M2.33594 9C3.13159 9 3.89465 9.31607 4.45726 9.87868C5.01987 10.4413 5.33594 11.2044 5.33594 12C5.33594 12.7956 5.01987 13.5587 4.45726 14.1213C3.89465 14.6839 3.13159 15 2.33594 15V17C2.33594 17.5304 2.54665 18.0391 2.92172 18.4142C3.2968 18.7893 3.8055 19 4.33594 19H20.3359C20.8664 19 21.3751 18.7893 21.7502 18.4142C22.1252 18.0391 22.3359 17.5304 22.3359 17V15C21.5403 15 20.7772 14.6839 20.2146 14.1213C19.652 13.5587 19.3359 12.7956 19.3359 12C19.3359 11.2044 19.652 10.4413 20.2146 9.87868C20.7772 9.31607 21.5403 9 22.3359 9V7C22.3359 6.46957 22.1252 5.96086 21.7502 5.58579C21.3751 5.21071 20.8664 5 20.3359 5H4.33594C3.8055 5 3.2968 5.21071 2.92172 5.58579C2.54665 5.96086 2.33594 6.46957 2.33594 7V9Z",
];

export function WhyIcon({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 25 24" fill="none" aria-hidden="true">
      <path d={whyIcons[i]} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
