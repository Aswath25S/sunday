"use client";
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
export function Collapse({ open, id, children }: { open: boolean; id: string; children: ReactNode }) {
  return <div className={`disclosure-content ${open ? "open" : ""}`} id={id} inert={!open} aria-hidden={!open}><div className="disclosure-inner">{children}</div></div>;
}
export function Disclosure({ title, children, level = 2, variant = "panel" }: { title: string; children: ReactNode; level?: 2 | 3 | 4; variant?: "panel" | "embedded" | "compact" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const Heading = `h${level}` as "h2" | "h3" | "h4";
  return <section className={`disclosure${variant !== "panel" ? ` disclosure-${variant}` : ""}`}>
    <Heading><button className="disclosure-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>{title}<ChevronDown size={20} className={open ? "open" : ""} /></button></Heading>
    <Collapse open={open} id={id}>{children}</Collapse>
  </section>;
}
