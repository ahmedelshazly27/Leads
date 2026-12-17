/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { BookCallButton } from "../chrome";
import { A, type Service } from "../content";
import { ArrowIcon } from "../icons";
import { Reveal } from "../interactive";
import {
  behaviourPage,
  companies,
  healthPage,
  infraPage,
  workWithUs,
  type Feature,
  type Step,
  type Story,
} from "./service-content";
import { BookCallCard, CaseCarousel, ContactForm, ServiceTabs } from "./service-interactive";

/* ---------- shared bits ---------- */

function Label({ children }: { children: string }) {
  return <span className="fx-label">{children}</span>;
}

function HeroCtas() {
  return (
    <div className="fx-hero__ctas fxs-ctas">
      <BookCallButton className="fx-btn fx-btn--cream" />
      <Link href="/about" className="fx-btn fx-btn--glass">
        About Afterwave
      </Link>
    </div>
  );
}

function TalkButton() {
  return <BookCallButton className="fx-btn fx-btn--cream" label="Talk to an expert" />;
}

function StoryCard({ story, pill = false }: { story: Story; pill?: boolean }) {
  return (
    <div className="fxs-story">
      <Label>Client story</Label>
      <p className="fxs-story__quote">{story.quote}</p>
      <div className="fxs-story__foot">
        <div className="fxs-small">
          {story.name}
          <br />
          <span className="fx-mute">{story.role}</span>
        </div>
        <img className={pill ? "fxs-story__pill" : "fxs-story__avatar"} src={story.photo} alt="" />
      </div>
    </div>
  );
}

const WIDGET_ICONS = [
  "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1",
  "M3 12h3l3-7 4 14 3-7h5",
  "M12 4v10M8 18a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM12 4a2 2 0 0 1 2 2v8.5",
  "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3ZM9 12l2 2 4-4",
];

/** HTML version of the template's "Project phase" dropdown widget, with Afterwave labels. */
function PhaseWidget({ head, items }: { head: string; items: string[] }) {
  return (
    <div className="fxs-widget" aria-hidden="true">
      <div className="fxs-widget__head">
        {head}
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M6 15l6-6 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      <ul className="fxs-widget__list">
        {items.map((t, i) => (
          <li key={t} data-on={i === 0}>
            <svg viewBox="0 0 24 24" fill="none">
              <path d={WIDGET_ICONS[i % 4]} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** HTML version of the template's moving pill-chip widget. */
function ChipWidget({ rows }: { rows: string[][] }) {
  return (
    <div className="fxs-chips" aria-hidden="true">
      {rows.map((row, r) => (
        <div key={r} className="fxs-chips__row" data-dir={r % 2 ? "rev" : "fwd"}>
          {[...row, ...row].map((c, i) => (
            <span key={i} data-on={r === 1 && i % row.length === 0}>
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function WorkWithUs({ service }: { service: Service }) {
  const w = workWithUs(service.name);
  return (
    <section className="fxs-work">
      <div className="fxs-work__glow" />
      <Reveal className="fxs-work__head">
        <Label>{w.label}</Label>
        <h2 className="fx-h2">{w.title}</h2>
        <p className="fx-p">
          {w.text}
          <br />
          {w.text2}
        </p>
      </Reveal>
      <div className="fxs-work__cards">
        <BookCallCard className="fxs-work__card">
          <span className="fxs-large">{w.cards[0].title}</span>
          <span className="fxs-work__foot">
            <span className="fxs-small fx-mute">{w.cards[0].text}</span>
            <span className="fxs-arrow-btn">
              <ArrowIcon />
            </span>
          </span>
        </BookCallCard>
        <Link href={w.cards[1].href ?? "/"} className="fxs-work__card">
          <span className="fxs-large">{w.cards[1].title}</span>
          <span className="fxs-work__foot">
            <span className="fxs-small fx-mute">{w.cards[1].text}</span>
            <span className="fxs-arrow-btn">
              <ArrowIcon />
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}

function FeatureHead({ title, text }: { title: string; text: string }) {
  return (
    <Reveal className="fxs-fhead">
      <div>
        <Label>Features</Label>
        <h2 className="fx-h2">{title}</h2>
      </div>
      <div className="fxs-fhead__right">
        <p className="fx-p">{text}</p>
        <TalkButton />
      </div>
    </Reveal>
  );
}

function TimelineRows({ steps, big = false }: { steps: Step[]; big?: boolean }) {
  return (
    <div className={big ? "fxs-tl fxs-tl--wide" : "fxs-tl"}>
      {steps.map((s) => (
        <div className="fxs-tl__row" key={s.title}>
          <div className="fxs-tl__left">
            <span className="fxs-mono">{s.label}</span>
            <span className={big ? "fxs-h5" : "fxs-bold"}>{s.title}</span>
          </div>
          <p className="fx-p">{s.text}</p>
        </div>
      ))}
    </div>
  );
}

/* icons for Service B tiles/features and the contact info column */
const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const FEATURE_ICONS = [
  "M4 4v16M8 6h12l-3 4 3 4H8",
  "M4 20V10M10 20V4M16 20v-7M22 20H2",
  "M7 7h10v10H7zM3 12h4M17 12h4M12 3v4M12 17v4",
  "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
];
function LineIcon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} {...LINE} />
    </svg>
  );
}

/* ---------- Layout A: robot health monitoring ---------- */
export function ServiceA({ service }: { service: Service }) {
  const c = healthPage;
  return (
    <>
      <section className="fxs-heroA">
        <Reveal>
          <h1 className="fx-h1 fxs-heroA__title">
            {service.headline} <span className="fx-mute">{service.headlineMuted}</span>
          </h1>
          <HeroCtas />
        </Reveal>
        <div className="fxs-heroA__grid">
          <Link href={c.heroCase.href} className="fxs-heroA__video">
            <video autoPlay muted loop playsInline poster={`${A}/img/ServiceC-poster-00001.jpg`}>
              <source src={`${A}/video/service.mp4`} type="video/mp4" />
            </video>
            <span className="fxs-heroA__caption">
              <span className="fxs-h6 fxs-white">{c.heroCase.title}</span>
              <span className="fxs-case__link">
                Read the article
                <span className="fxs-mini-btn">
                  <ArrowIcon />
                </span>
              </span>
            </span>
          </Link>
          <div className="fxs-heroA__side">
            <img src={`${A}/img/Graph-Image.webp`} alt="" />
            <StoryCard story={c.heroStory} />
          </div>
        </div>
      </section>

      <section className="fxs-approach">
        <Reveal>
          <Label>{c.approach.label}</Label>
          <h2 className="fx-h2">
            {c.approach.title} <span className="fx-mute">{c.approach.muted}</span>
          </h2>
        </Reveal>
      </section>

      <section className="fxs-tabsec">
        <ServiceTabs
          tabs={c.tabs}
          head={
            <h2 className="fx-h2">
              {c.tabsTitle} <span className="fx-mute">{c.tabsMuted}</span>
            </h2>
          }
          widget={<PhaseWidget {...c.widget} />}
        />
      </section>

      <section className="fxs-timeline">
        <Reveal>
          <h2 className="fxs-h3">
            {c.timelineTitle} <span className="fx-mute">{c.timelineMuted}</span>
          </h2>
        </Reveal>
        <div className="fxs-timeline__halves">
          <div className="fxs-timeline__img">
            <img src={`${A}/img/Feature-Image-p-1080.webp`} alt="" />
          </div>
          <TimelineRows steps={c.steps} />
        </div>
      </section>

      <div className="fxs-spacer" />
      <WorkWithUs service={service} />
    </>
  );
}

/* ---------- Layout B: AI behaviour testing ---------- */
export function ServiceB({ service }: { service: Service }) {
  const c = behaviourPage;
  return (
    <>
      <section className="fxs-heroB">
        <img className="fxs-heroB__img" src={`${A}/img/Service-B.webp`} alt="" />
        <div className="fxs-heroB__fadeL" />
        <div className="fxs-heroB__fadeB" />
        <Reveal className="fxs-heroB__body">
          <h1 className="fx-h1">
            {service.headline} <span className="fx-mute">{service.headlineMuted}</span>
          </h1>
          <p className="fx-p fxs-heroB__intro">{service.intro}</p>
          <HeroCtas />
        </Reveal>
      </section>

      <section className="fxs-logobox-sec">
        <div className="fxs-logobox">
          <div className="fxs-logobox__cell">
            <Label>Our mission</Label>
            <h2 className="fxs-h4">
              {c.mission.title} <span className="fx-mute">{c.mission.muted}</span>
            </h2>
          </div>
          <div className="fxs-logobox__cell">
            <Label>Companies we worked with</Label>
            <div className="fxs-logobox__marquee">
              <div className="fxs-logobox__track">
                {[...companies, ...companies].map((co, i) => (
                  <img key={i} src={`${A}/logos/${co}.svg`} alt={i < companies.length ? co : ""} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="fxs-system-sec">
        <div className="fxs-system">
          <div className="fxs-system__img">
            <img src={`${A}/img/Feature-Image3.webp`} alt="" />
          </div>
          <div className="fxs-system__right">
            <Reveal className="fxs-system__copy">
              <Label>{c.system.label}</Label>
              <h2 className="fxs-h3">{c.system.title}</h2>
              <p className="fx-p">{c.system.text}</p>
              <TalkButton />
            </Reveal>
            <div className="fxs-system__tiles">
              {c.system.tiles.map((t: Feature, i) => (
                <div key={t.title} className="fxs-system__tile">
                  <span className="fxs-icon">
                    <LineIcon d={FEATURE_ICONS[i]} />
                  </span>
                  <span className="fxs-bold">{t.title}</span>
                  <span className="fxs-small fx-mute">{t.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="fxs-features">
        <FeatureHead title={c.features.title} text={c.features.text} />
        <div className="fxs-fgrid4">
          {c.features.items.map((f, i) => (
            <div key={f.title} className="fxs-fgrid4__item">
              <span className="fxs-icon">
                <LineIcon d={FEATURE_ICONS[i]} />
              </span>
              <div>
                <h3 className="fxs-large fxs-medium">{f.title}</h3>
                <p className="fx-p">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="fxs-testi">
        <div className="fxs-testi__glow" />
        <Reveal className="fxs-testi__head">
          <Label>Testimonials</Label>
          <h2 className="fx-h2">
            Proof <span className="fx-mute">in practice</span>
          </h2>
          <p className="fx-p">Reliable evidence as intelligent machines change over time.</p>
        </Reveal>
        <CaseCarousel slides={c.slides} />
      </section>

      <section className="fxs-contactB">
        <Reveal className="fxs-contactB__head">
          <h2 className="fx-h1">{c.contact.title}</h2>
          <p className="fx-p">{c.contact.text}</p>
        </Reveal>
        <div className="fxs-contactB__box">
          <ContactForm />
          <div className="fxs-contactB__info">
            <a href="https://afterwave.org" className="fxs-contactB__cell">
              <LineIcon d="M3 6h18v12H3zM3 6l9 7 9-7" />
              <b>afterwave.org</b>
              <span className="fxs-small fx-mute">Read more about Afterwave and physical AI assurance before our call.</span>
            </a>
            <BookCallCard className="fxs-contactB__cell">
              <LineIcon d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              <b>Book a call</b>
              <span className="fxs-small fx-mute">Prefer to talk? Pick a time and we&apos;ll confirm it by email.</span>
            </BookCallCard>
            <div className="fxs-contactB__cell">
              <LineIcon d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
              <b>At your site</b>
              <span className="fxs-small fx-mute">Testing happens at customer factories, R&amp;D sites and partner labs.</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- Layout C: test infrastructure ---------- */
export function ServiceC({ service }: { service: Service }) {
  const c = infraPage;
  const f = c.features.items;
  return (
    <>
      <section className="fxs-heroC">
        <video autoPlay muted loop playsInline poster={`${A}/img/ServiceC-poster-00001.jpg`}>
          <source src={`${A}/video/service.mp4`} type="video/mp4" />
        </video>
        <div className="fxs-heroC__fadeL" />
        <div className="fxs-heroC__fadeB" />
        <Reveal className="fxs-heroC__body">
          <h1 className="fx-h1">
            {service.headline} <span className="fx-mute">{service.headlineMuted}</span>
          </h1>
          <p className="fx-p fxs-heroC__intro">{service.intro}</p>
          <HeroCtas />
        </Reveal>
      </section>

      <section className="fxs-mission">
        <Label>Our mission</Label>
        <Reveal>
          <h2 className="fxs-h3">
            {c.mission.title} <span className="fx-mute">{c.mission.muted}</span>
          </h2>
        </Reveal>
      </section>

      <section className="fxs-colC">
        <div className="fxs-colC__img">
          <img src={`${A}/img/IMG-3.webp`} alt="" />
          <StoryCard story={c.columnStory} pill />
        </div>
        <Reveal className="fxs-colC__copy">
          <Label>{c.column.label}</Label>
          <h2 className="fx-h2">{c.column.title}</h2>
          <p className="fx-p">{c.column.text}</p>
          <TalkButton />
        </Reveal>
      </section>

      <section className="fxs-timelineC">
        <Reveal>
          <h2 className="fxs-h3">
            {c.timelineTitle} <span className="fx-mute">{c.timelineMuted}</span>
          </h2>
        </Reveal>
        <TimelineRows steps={c.steps} big />
      </section>

      <section className="fxs-features fxs-features--c">
        <FeatureHead title={c.features.title} text={c.features.text} />
        <div className="fxs-fgrid3">
          <div className="fxs-fgrid3__item">
            <h3 className="fxs-h6">{f[0].title}</h3>
            <p className="fxs-small fx-mute">{f[0].text}</p>
            <div className="fxs-fgrid3__media">
              <img src={`${A}/img/Graph-Image.webp`} alt="" />
              <div className="fxs-fgrid3__over">
                <PhaseWidget {...c.widget} />
              </div>
            </div>
          </div>
          <div className="fxs-fgrid3__item">
            <h3 className="fxs-h6">{f[1].title}</h3>
            <p className="fxs-small fx-mute">{f[1].text}</p>
            <div className="fxs-fgrid3__media">
              <img src={`${A}/img/Graph-Image-1-p-500.webp`} alt="" />
              <ChipWidget rows={c.chips} />
            </div>
          </div>
          <div className="fxs-fgrid3__item">
            <h3 className="fxs-h6">{f[2].title}</h3>
            <p className="fxs-small fx-mute">{f[2].text}</p>
            <div className="fxs-fgrid3__media">
              <img src={`${A}/img/Graph-Image-2-p-500.webp`} alt="" />
              <div className="fxs-fgrid3__over">
                <StoryCard story={c.featureStory} pill />
              </div>
            </div>
          </div>
        </div>
      </section>

      <WorkWithUs service={service} />
    </>
  );
}
