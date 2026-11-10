"use client";
import { Fragment, useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Collapse } from "./disclosure";

export type ExpandableRow = { id: string; title: string; summary: string; details: ReactNode };

export function ExpandableTable({ caption, rows }: { caption: string; rows: ExpandableRow[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const prefix = useId();
  const toggle = (id: string) => setOpen(value => value === id ? null : id);
  return <div className="expandable-table-wrap"><table className="expandable-table">
    <caption className="sr-only">{caption}</caption>
    <thead><tr><th scope="col">Stage</th><th scope="col">What it produces</th></tr></thead>
    <tbody>{rows.map((row, index) => {
      const expanded = open === row.id;
      const id = `${prefix}-${row.id}`;
      return <Fragment key={row.id}>
        <tr className={`expandable-summary${expanded ? " is-open" : ""}`} onClick={event => { if (!(event.target as HTMLElement).closest("button, a")) toggle(row.id); }}>
          <th scope="row"><button className="expandable-row-trigger" aria-expanded={expanded} aria-controls={id} onClick={() => toggle(row.id)}>
            <span className="expandable-stage"><span className="expandable-step" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span>{row.title}<span className="expandable-mobile-summary">{row.summary}</span></span></span>
            <ChevronDown size={18} className={expanded ? "open" : ""} aria-hidden="true" />
          </button></th>
          <td>{row.summary}</td>
        </tr>
        <tr className="expandable-detail" aria-hidden={!expanded}><td colSpan={2}><Collapse open={expanded} id={id}><div className="expandable-detail-body">{row.details}</div></Collapse></td></tr>
      </Fragment>;
    })}</tbody>
  </table></div>;
}
