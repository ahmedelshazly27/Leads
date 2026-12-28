/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { BookCallButton } from "../chrome";
import { A, type Service } from "../content";
import { ArrowIcon } from "../icons";
import { Reveal } from "../interactive";
import {
  behaviourPage,
  healthPage,
  infraPage,
  workWithUs,
  type Application,
  type Feature,
  type Readout,
  type Step,
} from "./service-content";
import { BookCallCard, ContactForm, LoopDiagram, ServiceTabs } from "./service-interactive";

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

/** Small example readout laid over an image. Always carries an "Example" label. */
function ReadoutCard({ readout }: { readout: Readout }) {
  return (
    <div className="fxs-story fxs-readout">
      <Label>{readout.label}</Label>
      <p className="fxs-readout__title">{readout.title}</p>
      <dl>
        {readout.rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Applications({
  id,
  label,
  title,
  muted,
  text,
  items,
  columns,
}: {
  id?: string;
  label: string;
  title: string;
  muted: string;
  text: string;
  items: Application[];
  columns: 2 | 3;
}) {
  return (
    <section className="fxs-apps" id={id}>
      <Reveal className="fxs-apps__head">
        <div>
          <Label>{label}</Label>
          <h2 className="fx-h2">
            {title} <span className="fx-mute">{muted}</span>
          </h2>
        </div>
        <p className="fx-p">{text}</p>
      </Reveal>
      <div className="fxs-cells" data-cols={columns}>
        {items.map((a) => (
          <div key={a.title} className="fxs-cell">
            <div>
              {a.tag && <span className="fxs-mono fxs-accent fxs-cell__tag">{a.tag}</span>}
              <h3 className="fxs-h6">{a.title}</h3>
              <p className="fx-p">{a.text}</p>
            </div>
            <ul className="fxs-tags">
              {a.tests.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeatureCells({ items }: { items: Feature[] }) {
  return (
    <div className="fxs-cells fxs-cells--plain" data-cols={3}>
      {items.map((f) => (
        <div key={f.title} className="fxs-cell">
          <h3 className="fxs-large fxs-medium">{f.title}</h3>
          <p className="fx-p">{f.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Condition grid: a fixed suite's few points next to the failing region a search would find. */
const COLS = 14;
const ROWS = 9;
const FIXED = new Set(["2-1", "6-1", "2-4", "6-4", "2-7", "6-7"]);
const fails = (x: number, y: number) => ((x - 11.4) / 3.3) ** 2 + ((y - 6.2) / 2.7) ** 2 < 1;
function ScenarioMap({ x, y, note }: { x: string; y: string; note: string }) {
  return (
    <figure className="fxs-map">
      <span className="fxs-mono fxs-map__y">{y} →</span>
      <div
        className="fxs-map__grid"
        role="img"
        aria-label="Grid of test conditions. Six fixed test points all pass, while a cluster of failures sits in a corner they do not cover."
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const cx = i % COLS;
          const cy = Math.floor(i / COLS);
          const kind = FIXED.has(`${cx}-${cy}`) ? "fixed" : fails(cx, cy) ? "fail" : "pass";
          return <i key={i} data-kind={kind} />;
        })}
      </div>
      <span className="fxs-mono fxs-map__x">{x} →</span>
      <figcaption>
        <span data-kind="fixed">Fixed test suite</span>
        <span data-kind="pass">Found by search: passes</span>
        <span data-kind="fail">Found by search: fails</span>
        <em>{note}</em>
      </figcaption>
    </figure>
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

/* ---------- Layout A: machine health monitoring ---------- */
export function ServiceA({ service }: { service: Service }) {
  const c = healthPage;
  return (
    <>
      <section className="fxs-heroA">
        <Reveal>
          <span className="fx-label fxs-eyebrow">{c.eyebrow}</span>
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
            <ReadoutCard readout={c.readout} />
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
        <div className="fxs-signals">
          {c.signals.map((g) => (
            <div key={g.title}>
              <h3 className="fxs-bold">{g.title}</h3>
              <p className="fxs-small fx-mute">{g.text}</p>
            </div>
          ))}
        </div>
        <p className="fxs-small fx-mute">{c.signalsNote}</p>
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

      <Applications {...c.applications} columns={3} />

      <section className="fxs-bridge">
        <Reveal className="fxs-bridge__copy">
          <Label>{c.bridge.label}</Label>
          <h2 className="fx-h2">{c.bridge.title}</h2>
          <p className="fx-p">{c.bridge.text}</p>
          <Link href="/services/ai-behaviour-testing#loop" className="fx-btn fx-btn--cream">
            {c.bridge.link}
          </Link>
        </Reveal>
        <div className="fxs-bridge__pair">
          {[c.bridge.from, c.bridge.to].map((m, i) => (
            <div key={m.label} data-real={i === 1}>
              <span className="fxs-mono">{m.label}</span>
              <ul>
                {m.rows.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          ))}
          <span className="fxs-bridge__arrow">
            <ArrowIcon />
          </span>
        </div>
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
            <Label>Conditions we can vary</Label>
            <ul className="fxs-tags fxs-tags--big">
              {c.conditions.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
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

      <section className="fxs-search">
        <Reveal className="fxs-search__copy">
          <Label>{c.search.label}</Label>
          <h2 className="fx-h2">
            {c.search.title} <span className="fx-mute">{c.search.muted}</span>
          </h2>
          <p className="fx-p">{c.search.text}</p>
        </Reveal>
        <ScenarioMap x={c.search.x} y={c.search.y} note={c.search.note} />
      </section>

      <section className="fxs-features">
        <FeatureHead title={c.features.title} text={c.features.text} />
        <FeatureCells items={c.features.items} />
      </section>

      <section className="fxs-loop" id="loop">
        <Reveal className="fxs-loop__head">
          <span className="fxs-loop__badge">{c.loop.badge}</span>
          <h2 className="fx-h2">
            {c.loop.title} <span className="fx-mute">{c.loop.muted}</span>
          </h2>
          <p className="fx-p">{c.loop.text}</p>
        </Reveal>
        <LoopDiagram steps={c.loop.steps} />
        <p className="fxs-loop__message">{c.loop.message}</p>
        <p className="fxs-small fx-mute">{c.loop.note}</p>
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
              <span className="fxs-small fx-mute">Read more about Afterwave before our call.</span>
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

/* ---------- Layout C: engineering test infrastructure ---------- */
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
          <ReadoutCard readout={c.readout} />
        </div>
        <Reveal className="fxs-colC__copy">
          <Label>{c.column.label}</Label>
          <h2 className="fx-h2">{c.column.title}</h2>
          <p className="fx-p">{c.column.text}</p>
          <ul className="fxs-list">
            {c.column.list.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <TalkButton />
        </Reveal>
      </section>

      <Applications id="applications" {...c.applications} columns={2} />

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
                <ReadoutCard readout={c.rigs} />
              </div>
            </div>
          </div>
        </div>
        <FeatureCells items={c.features.more} />
      </section>

      <section className="fxs-python" id="python">
        <Reveal className="fxs-python__copy">
          <Label>{c.python.label}</Label>
          <h2 className="fx-h2">
            {c.python.title} <span className="fx-mute">{c.python.muted}</span>
          </h2>
          <p className="fx-p">{c.python.text}</p>
          <dl>
            {c.python.points.map((p) => (
              <div key={p.title}>
                <dt className="fxs-bold">{p.title}</dt>
                <dd className="fxs-small fx-mute">{p.text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <figure className="fxs-code">
          <div className="fxs-code__bar fxs-mono">{c.python.file}</div>
          <pre tabIndex={0}>
            <code>{c.python.code}</code>
          </pre>
          <figcaption className="fxs-small fx-mute">{c.python.note}</figcaption>
        </figure>
      </section>

      <WorkWithUs service={service} />
    </>
  );
}
