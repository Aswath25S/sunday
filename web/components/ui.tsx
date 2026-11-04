"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Code2,
  Copy,
  Check,
  X,
  Info,
  ExternalLink,
  SearchX,
} from "lucide-react";
import { data, Group, money, label } from "@/lib/data";
export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return <span className={"chip " + tone}>{children}</span>;
}
export function Button({
  children,
  href,
  outline = false,
}: {
  children: React.ReactNode;
  href: string;
  outline?: boolean;
}) {
  return (
    <Link className={"button " + (outline ? "outline" : "")} href={href}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {description && <p className="muted">{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-heading">
      <div className="eyebrow">
        <span className="pink-dot" />
        {eyebrow}
      </div>
      <div className="page-heading-row">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </div>
    </section>
  );
}
export function Empty({
  title = "Nothing here yet",
  children,
}: {
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <SearchX size={30} />
      <h3>{title}</h3>
      <p>
        {children ||
          "Collect and review source-backed data, then export a new snapshot."}
      </p>
    </div>
  );
}
export function SQL({
  id,
  children = "Show SQL",
}: {
  id: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const q = data.queries[id];
  return (
    <>
      <button className="text-button sql-link" onClick={() => setOpen(true)}>
        <Code2 size={14} />
        {children}
      </button>
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Source and SQL"
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              aria-label="Close SQL"
              onClick={() => setOpen(false)}
            >
              <X size={20} />
            </button>
            <div className="eyebrow">Behind the number</div>
            <h2>Evidence, all the way down.</h2>
            <p className="muted">
              {data._mock
                ? "Illustrative fixture, not collected market data."
                : "Pipeline snapshot."}{" "}
              Exported {data.as_of}. This is the exact query used by the Python
              exporter.
            </p>
            <pre>{q?.sql || "-- Query not available"}</pre>
            <Link
              className="button"
              href={"/ask/?query=" + id}
              onClick={() => setOpen(false)}
            >
              Run in your browser <ArrowRight size={16} />
            </Link>
          </section>
        </div>
      )}
    </>
  );
}
export function Stat({
  value,
  caption,
  id = "overview",
  detail,
}: {
  value: string | number;
  caption: string;
  id?: string;
  detail: string;
}) {
  return (
    <div className="stat">
      <div className="stat-caption">
        {caption}
        <span className="info-wrap">
          <button aria-label={"About " + caption} className="info-button">
            <Info size={14} />
          </button>
          <span className="info-popover">
            {detail}
            <br />
            {data._mock ? "Illustrative data. " : ""}As of {data.as_of}.<br />
            <SQL id={id} />
          </span>
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <SQL id={id} />
    </div>
  );
}
export function Score({ group }: { group: Group }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="score-button"
        onClick={() => setOpen(true)}
        aria-label={"Why " + group.name + " scores " + group.total}
      >
        <strong>{group.total ?? "—"}</strong>
        <span className="score-track">
          <i style={{ width: Math.min(group.total || 0, 100) + "%" }} />
        </span>
        <span className="why">Why?</span>
      </button>
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Score breakdown"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Close breakdown"
              className="icon-button modal-close"
              onClick={() => setOpen(false)}
            >
              <X size={20} />
            </button>
            <div className="eyebrow">Score explained</div>
            <h2>{group.name}</h2>
            <div className="score-equation">
              <span>
                {group.fit}
                <small>Fit × 0.6</small>
              </span>
              <b>+</b>
              <span>
                {group.opportunity}
                <small>Opportunity × 0.4</small>
              </span>
              <b>→</b>
              <span className="pink-text">
                {group.total}
                <small>Total score</small>
              </span>
            </div>
            <p>
              Competition multiplier: <b>{group.competition_mult ?? 1}×</b> ·
              Local proof bonus: <b>{group.proof_bonus ?? 0}</b>
            </p>
            <div className="detail-list">
              {Object.entries(data.scoring.fit).map(([k, v]) => (
                <div key={k}>
                  <span>{label(k)} fit weight</span>
                  <b>{v * 100}%</b>
                </div>
              ))}
            </div>
            <p className="muted">
              {data._mock
                ? "Illustrative features for testing the scoring formula."
                : "Derived from website signals. Missing evidence does not mean a feature is absent."}
            </p>
            <Link className="button" href={"/prospects/" + group.slug + "/"}>
              See group evidence <ArrowUpRight size={16} />
            </Link>
          </section>
        </div>
      )}
    </>
  );
}
export function GroupTable({
  groups,
  compact = false,
}: {
  groups: Group[];
  compact?: boolean;
}) {
  if (!groups.length)
    return (
      <Empty title="No groups match these filters">
        Try a different city or lower the minimum venue count.
      </Empty>
    );
  return (
    <div className="table-scroll">
      <table className={"prospect-table " + (compact ? "compact" : "")}>
        <thead>
          <tr>
            <th>#</th>
            <th>Restaurant group</th>
            <th>City</th>
            <th>Venues</th>
            <th>POS</th>
            {!compact && (
              <>
                <th>Private dining</th>
                <th>Loyalty</th>
              </>
            )}
            <th>Score</th>
            <th>
              Est. ARR{" "}
              <span title="Subscription at list price; excludes payment revenue.">
                ⓘ
              </span>
            </th>
            <th>
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g, i) => (
            <tr key={g.id}>
              <td data-label="Rank" className="rank">
                {String(i + 1).padStart(2, "0")}
              </td>
              <td data-label="Group">
                <Link
                  href={"/prospects/" + g.slug + "/"}
                  className="group-name"
                >
                  {g.name}
                </Link>
                <small>
                  {g.price_band || "Price unknown"} ·{" "}
                  {g.competitor
                    ? "Other pay-at-table detected"
                    : "No sunday signal found"}
                </small>
              </td>
              <td data-label="City">{g.city}</td>
              <td data-label="Venues">{g.venues}</td>
              <td data-label="POS">
                <span className="vendor">
                  <i />
                  {label(g.pos)}
                </span>
              </td>
              {!compact && (
                <>
                  <td data-label="Private dining">
                    {g.private_dining ? <Pill tone="pink">Detected</Pill> : "—"}
                  </td>
                  <td data-label="Loyalty">{label(g.loyalty)}</td>
                </>
              )}
              <td data-label="Score">
                <Score group={g} />
              </td>
              <td data-label="Est. ARR" className="money">
                {money(g.est_arr)}
              </td>
              <td>
                <Link
                  className="row-arrow"
                  aria-label={"View " + g.name}
                  href={"/prospects/" + g.slug + "/"}
                >
                  <ArrowUpRight size={18} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="text-button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}{" "}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
export function SourceLink({
  url,
  children,
}: {
  url: string | null;
  children?: React.ReactNode;
}) {
  return url ? (
    <a href={url} className="source-link" target="_blank" rel="noreferrer">
      {children || "View source"}
      <ExternalLink size={12} />
    </a>
  ) : (
    <span className="source-unavailable">Illustration · no source</span>
  );
}
