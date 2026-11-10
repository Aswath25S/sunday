"use client";
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <section className="disclosure">
    <h2><button className="disclosure-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>{title}<ChevronDown size={20} className={open ? "open" : ""} /></button></h2>
    <div className={`disclosure-content ${open ? "open" : ""}`} id={id} inert={!open} aria-hidden={!open}><div className="disclosure-inner">{children}</div></div>
  </section>;
}
