"use client";

/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import { byId, companies, people, type Co } from "./data";

const paths: Record<string, ReactNode> = {
  home: <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />,
  ai: <path d="M8 4h8v4H8zM5 8h14v11H5zM9 13h.01M15 13h.01M9 16h6M12 2v2" />,
  crm: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01" />,
  erp: <path d="M4 6h16v13H4zM4 10h16M15 14h2" />,
  projects: <path d="M5 4h5v5H5zM14 15h5v5h-5zM7.5 9v5a3 3 0 0 0 3 3H14" />,
  people: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M17 15c2.5.4 4 2.2 4 5" />,
  gov: <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM9 12l2 2 4-4" />,
  docs: <path d="M3 7h7l2 2h9v10H3z" />,
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.5-4.5" />,
  send: <path d="M4 12l16-8-6 16-2-7z" />,
  video: <path d="M3 7h12v10H3zM15 10l6-3v10l-6-3z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12l5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  lock: <path d="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
};
export function Ico({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/* Brand-neutral glyphs for the Microsoft 365 sources and internal modules. */
const apps: Record<string, { bg: string; letter: string; name: string }> = {
  outlook: { bg: "#0f6cbd", letter: "O", name: "Outlook" },
  calendar: { bg: "#0f6cbd", letter: "C", name: "Calendar" },
  onedrive: { bg: "#0364b8", letter: "D", name: "OneDrive" },
  teams: { bg: "#5b5fc7", letter: "T", name: "Teams" },
  crm: { bg: "#3a3a3d", letter: "R", name: "CRM" },
  erp: { bg: "#3a3a3d", letter: "E", name: "ERP" },
  projects: { bg: "#3a3a3d", letter: "P", name: "Projects" },
};
export const appName = (a: string) => apps[a]?.name ?? a;
const LOGOS: Record<string, ReactNode> = {
  outlook: (
    <>
      <rect x="8.5" y="4" width="14" height="16" rx="1.6" fill="#0078D4" />
      <path d="M8.5 8.6 15.5 13l7-4.4v9.8a1.6 1.6 0 0 1-1.6 1.6H10.1a1.6 1.6 0 0 1-1.6-1.6z" fill="#28A8EA" />
      <rect x="1.5" y="6.5" width="11" height="11" rx="1.6" fill="#0A5BA8" />
      <ellipse cx="7" cy="12" rx="2.5" ry="2.9" fill="none" stroke="#fff" strokeWidth="1.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="2.5" y="4" width="19" height="17.5" rx="2" fill="#28A8EA" />
      <path d="M2.5 6a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v3.2h-19z" fill="#0A5BA8" />
      <rect x="6.6" y="2" width="2" height="4.4" rx="1" fill="#0A5BA8" />
      <rect x="15.4" y="2" width="2" height="4.4" rx="1" fill="#0A5BA8" />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={5.6 + c * 4.6} y={11.2 + r * 3.3} width="3.4" height="2.3" rx=".4" fill="#fff" opacity={r === 1 && c === 1 ? 1 : 0.78} />),
      )}
    </>
  ),
  onedrive: (
    <>
      <path d="M9.6 9.4a6.3 6.3 0 0 1 11.6 1.9L9.4 17z" fill="#0364B8" />
      <path d="M9.4 17 20 11.8a4.2 4.2 0 0 1 2.5 7.2H11z" fill="#1490DF" />
      <path d="M9.6 9.4A5.2 5.2 0 0 0 2 14.3 4.6 4.6 0 0 0 6.4 19H11l-1.6-2z" fill="#0078D4" />
      <path d="M6.4 19H22.5a4.2 4.2 0 0 0-2.5-7.2L9.4 17l-3 2z" fill="#28A8EA" />
    </>
  ),
  teams: (
    <>
      <circle cx="18.6" cy="6.4" r="2.3" fill="#7B83EB" />
      <path d="M14.5 9.8h7.2a.8.8 0 0 1 .8.8v5a3.8 3.8 0 0 1-7.6.2z" fill="#7B83EB" />
      <circle cx="12.6" cy="5.4" r="3" fill="#5059C9" />
      <rect x="8" y="9.6" width="10" height="11" rx="3" fill="#5059C9" />
      <rect x="1.5" y="7" width="11" height="11" rx="1.6" fill="#4B53BC" />
      <path d="M4.3 9.9h6v1.7H8.1v4.3H6.5v-4.3H4.3z" fill="#fff" />
    </>
  ),
};
export function AppBadge({ app, size = 28 }: { app: string; size?: number }) {
  const m = apps[app] ?? apps.crm;
  const logo = LOGOS[app];
  if (logo)
    return (
      <svg className="fxw-applogo" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={m.name}>
        <title>{m.name}</title>
        {logo}
      </svg>
    );
  return (
    <span className="fxw-app" style={{ width: size, height: size, background: m.bg, fontSize: size * 0.45 }} title={m.name}>
      {m.letter}
    </span>
  );
}

export function Avatar({ id, size = 28 }: { id: string; size?: number }) {
  const p = people.find((x) => x.id === id);
  if (!p)
    return (
      <span className="fxw-initial" style={{ width: size, height: size, fontSize: size * 0.4 }}>
        {id[0]?.toUpperCase()}
      </span>
    );
  return <img className="fxw-av" src={p.img} alt={p.name} width={size} height={size} style={{ width: size, height: size }} />;
}
export const firstName = (id: string | null) => (id ? byId(id).name.split(" ")[0] : "Unassigned");

export function Label({ children }: { children: ReactNode }) {
  return <span className="fx-label">{children}</span>;
}

export function Card({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`fxw-card ${className}`}>
      {(title || action) && (
        <header className="fxw-card__head">
          {title && <Label>{title}</Label>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function CoTag({ co }: { co: Co }) {
  return (
    <span className="fxw-co" data-co={co}>
      {companies[co].name}
    </span>
  );
}

export function Pill({ s, children }: { s: string; children?: ReactNode }) {
  return (
    <span className="fxw-pill" data-s={s}>
      {children ?? s}
    </span>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly T[] | T[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="fxw-tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t} type="button" role="tab" aria-selected={value === t} className="fxw-tab" data-active={value === t} onClick={() => onChange(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function Kpi({ k, v, d, tone }: { k: string; v: string; d?: string; tone?: "bad" | "good" }) {
  return (
    <div className="fxw-kpi" data-tone={tone}>
      <Label>{k}</Label>
      <strong>{v}</strong>
      {d && <span>{d}</span>}
    </div>
  );
}

export function FileIcon({ t }: { t: string }) {
  const c: Record<string, string> = { folder: "#c8a45a", xlsx: "#1f7a4d", docx: "#2b5fb8", pptx: "#c4532c", pdf: "#b23b3b", csv: "#4e7a6a" };
  return (
    <span className="fxw-ficon" style={{ background: c[t] ?? "#555" }}>
      {t === "folder" ? "" : t.toUpperCase()}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="fxw-empty">{children}</p>;
}

export const fmtH = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
