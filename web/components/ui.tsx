"use client";
import Link from "next/link";
import { useState, useId, useRef, useEffect, type CSSProperties } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Copy,
  Check,
  X,
  Info,
  ExternalLink,
  SearchX,
} from "lucide-react";
import { data, countLabel, Group, money, label } from "@/lib/data";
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
  variant = "default",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  variant?: "default" | "introduction";
}) {
  return (
    <section className={`page-heading${variant === "introduction" ? " page-heading-introduction" : ""}${children ? " page-heading-has-actions" : ""}`}>
      <div className="eyebrow">
        <span className="pink-dot" />
        {eyebrow}
      </div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children && <div className="page-heading-actions">{children}</div>}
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
export function Stat({
  value,
  caption,
  detail,
}: {
  value: string | number;
  caption: string;
  detail: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<CSSProperties>({ position: "fixed", left: 16, top: 0, width: "min(240px, calc(100vw - 32px))" });
  const show = () => {
    const box = trigger.current?.getBoundingClientRect();
    if (box) {
      const width = Math.min(240, innerWidth - 32);
      setPosition({ position: "fixed", width, left: Math.max(16, Math.min(box.left - width / 2, innerWidth - width - 16)),
        ...(box.top > 180 ? { top: "auto", bottom: innerHeight - box.top + 8 } : { top: box.bottom + 8, bottom: "auto" }) });
    }
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    const outside = (event: PointerEvent) => { if (!trigger.current?.contains(event.target as Node)) hide(); };
    const reposition = () => { if (document.activeElement === trigger.current) show(); else hide(); };
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    document.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("scroll", reposition, true); window.removeEventListener("resize", reposition); document.removeEventListener("pointerdown", outside); };
  }, [open]);
  return (
    <div className="stat">
      <div className="stat-caption">
        {caption}
        <span className="info-wrap" data-open={open} onMouseEnter={show} onMouseLeave={() => setOpen(false)}>
          <button ref={trigger} aria-label={"About " + caption} className="info-button"
            aria-describedby={open ? id : undefined} aria-expanded={open}
            onFocus={event => { if (event.currentTarget.matches(":focus-visible")) show(); }} onBlur={() => setOpen(false)}
            onClick={() => open ? setOpen(false) : show()} onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
            <Info size={14} />
          </button>
          <span className="info-popover" style={position} id={id} role="tooltip">
            {detail}
            <br />
            {data._mock ? "Illustrative data. " : ""}As of {data.as_of}.
          </span>
        </span>
      </div>
      <div className="stat-value">{typeof value === "number" ? countLabel(value) : value}</div>
    </div>
  );
}
export function Score({ group }: { group: Group }) {
  return <span className="score-button" aria-label={"Score " + (group.total ?? "unknown") + " out of 100"}>
    <strong>{group.total ?? "—"}</strong>
    <span className="score-track" aria-hidden="true"><i style={{ width: Math.min(group.total || 0, 100) + "%" }} /></span>
  </span>;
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
            <th className="numeric">#</th>
            <th>Restaurant group</th>
            <th>City</th>
            <th className="numeric">Venues</th>
            <th>POS</th>
            {!compact && (
              <>
                <th>Private dining</th>
                <th>Loyalty</th>
              </>
            )}
            <th>Score</th>
            <th className="numeric">
              Est. ARR{" "}
              <span title="Subscription at list price; excludes payment revenue.">
                <Info size={14} aria-label="Subscription at list price; excludes payment revenue." />
              </span>
            </th>
            <th>
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g, i) => (
            <tr key={g.id} className="prospect-row">
              <td data-label="Rank" className="rank">
                {String(i + 1).padStart(2, "0")}
              </td>
              <td data-label="Group">
                <Link
                  href={"/prospects/" + g.slug + "/"}
                  className="group-name"
                  prefetch={false}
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
              <td className="numeric" data-label="Venues">{g.venues}</td>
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
                  className="row-profile-link"
                  prefetch={false}
                  aria-label={"View " + g.name}
                  href={"/prospects/" + g.slug + "/"}
                >
                  <span className="row-arrow"><ArrowUpRight size={18} /></span>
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
