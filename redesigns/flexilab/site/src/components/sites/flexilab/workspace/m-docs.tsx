"use client";

import { useMemo, useState } from "react";
import * as D from "./data";
import { useOS } from "./store";
import { AppBadge, Card, CoTag, Empty, FileIcon, firstName, Ico, Label } from "./ui";

export function Docs() {
  const { scope, docs } = useOS();
  const cos = (Object.keys(D.taxonomy) as D.Co[]).filter((c) => D.inScope(scope, c));
  const [path, setPath] = useState<{ co: D.Co | null; cat: string | null }>({ co: null, cat: null });
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(docs[0].name);
  const list = useMemo(
    () =>
      docs.filter(
        (f) =>
          D.inScope(scope, f.co) &&
          (!path.co || f.co === path.co) &&
          (!path.cat || f.cat === path.cat) &&
          (q === "" || `${f.name} ${f.summary} ${f.linked ?? ""}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [docs, scope, path, q],
  );
  const doc = docs.find((f) => f.name === sel && list.includes(f)) ?? list[0];

  return (
    <div className="fxw-docs">
      <Card className="fxw-tree" title="Company documents" action={<AppBadge app="onedrive" size={20} />}>
        <button type="button" className="fxw-tree__item" data-active={!path.co} onClick={() => setPath({ co: null, cat: null })}>
          All documents
        </button>
        {cos.map((c) => (
          <div key={c}>
            <button type="button" className="fxw-tree__item fxw-tree__co" data-active={path.co === c && !path.cat} onClick={() => setPath({ co: c, cat: null })}>
              <FileIcon t="folder" /> {D.companies[c].name}
            </button>
            {D.taxonomy[c].map((cat) => (
              <button key={cat} type="button" className="fxw-tree__item fxw-tree__cat" data-active={path.co === c && path.cat === cat} onClick={() => setPath({ co: c, cat })}>
                {cat}
                <span>{docs.filter((f) => f.co === c && f.cat === cat).length || ""}</span>
              </button>
            ))}
          </div>
        ))}
      </Card>

      <div className="fxw-stack">
        <div className="fxw-crumbs">
          <AppBadge app="onedrive" size={20} /> OneDrive <span>›</span> {path.co ? D.companies[path.co].name : "All"}
          {path.cat && (
            <>
              <span>›</span> <b>{path.cat}</b>
            </>
          )}
          <label className="fxw-search fxw-search--sm">
            <Ico name="search" size={14} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search names and contents" aria-label="Search documents" />
          </label>
        </div>
        <Card>
          <table className="fxw-table fxw-table--click">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Linked record</th>
                <th>Modified</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              {list.map((f) => (
                <tr key={f.name} data-active={doc?.name === f.name} onClick={() => setSel(f.name)}>
                  <td>
                    <button type="button" className="fxw-fname" onClick={() => setSel(f.name)}>
                      <FileIcon t={f.type} /> {f.name}
                    </button>
                  </td>
                  <td>
                    <CoTag co={f.co} />
                  </td>
                  <td className="fxw-sub">{f.linked ?? "—"}</td>
                  <td>{f.modified}</td>
                  <td className="mono">{f.version}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty>No documents here.</Empty>}
        </Card>
      </div>

      <Card className="fxw-docpane" title="Document intelligence">
        {doc ? (
          <div className="fxw-stack fxw-stack--sm">
            <div className="fxw-fname">
              <FileIcon t={doc.type} /> <b>{doc.name}</b>
            </div>
            <div className="fxw-summary">
              <Label>{doc.ai ? "AI summary · unverified" : "Summary · verified"}</Label>
              <p>{doc.summary}</p>
            </div>
            <dl className="fxw-meta">
              <dt>Owner</dt>
              <dd>
                <CoTag co={doc.co} /> {D.companies[doc.co].name} › {doc.cat}
              </dd>
              <dt>Author</dt>
              <dd>{D.byId(doc.by).name}</dd>
              <dt>Version</dt>
              <dd>
                {doc.version} · {doc.modified}
              </dd>
              <dt>Expires</dt>
              <dd className={doc.expires ? "fxw-strong" : ""}>{doc.expires ?? "No expiry"}</dd>
              <dt>Linked to</dt>
              <dd>{doc.linked ?? "—"}</dd>
              <dt>Access</dt>
              <dd>
                <Ico name="lock" size={12} /> {doc.co === "shared" ? "Founders" : doc.cat === "Finance" || doc.cat === "IP" ? "Founders only" : `${D.companies[doc.co].name} members`} · OneDrive permissions kept
              </dd>
            </dl>
            <Label>Version history</Label>
            <ul className="fxw-list fxw-list--tight">
              <li className="fxw-rowline">
                <span>{doc.version} · current</span>
                <span className="fxw-sub">{firstName(doc.by)}</span>
              </li>
              <li className="fxw-rowline">
                <span>Previous version</span>
                <span className="fxw-sub">Restorable in OneDrive</span>
              </li>
            </ul>
          </div>
        ) : (
          <Empty>Select a document.</Empty>
        )}
      </Card>
    </div>
  );
}
