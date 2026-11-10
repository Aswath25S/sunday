"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = { id?: string; label: string; href?: string };
export function TableOfContents({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items.find(item => item.id)?.id);
  const nav = useRef<HTMLElement>(null);
  const ids = items.flatMap(item => item.id ? [item.id] : []).join("|");
  useEffect(() => {
    const sections = ids.split("|").map(id => document.getElementById(id)).filter((section): section is HTMLElement => !!section);
    let frame = 0, disposed = false;
    const update = () => {
      frame = 0;
      if (disposed || !sections.length) return;
      const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height || 80;
      const horizontal = matchMedia("(max-width: 1150px)").matches;
      const offset = headerHeight + (horizontal ? nav.current?.getBoundingClientRect().height || 0 : 24) + 24;
      const root = document.documentElement;
      for (const [name, value] of [["--site-header-height", `${headerHeight}px`], ["--toc-scroll-offset", `${offset}px`]]) {
        if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
      }
      let current = sections[0].id;
      for (const section of sections) if (section.getBoundingClientRect().top <= offset + 2) current = section.id;
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    void document.fonts.ready.then(schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { disposed = true; cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); document.documentElement.style.removeProperty("--site-header-height"); document.documentElement.style.removeProperty("--toc-scroll-offset"); };
  }, [ids]);
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav.current || !link || nav.current.scrollWidth <= nav.current.clientWidth) return;
    const box = link.getBoundingClientRect(), container = nav.current.getBoundingClientRect();
    if (box.left < container.left || box.right > container.right) nav.current.scrollTo({ left: nav.current.scrollLeft + box.left - container.left - 16, behavior: "instant" });
  }, [active]);
  return <nav ref={nav} className="toc" aria-label="In this page">
    <div className="eyebrow">IN THIS PAGE</div>
    {items.map(item => item.id ? <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}
      className={active === item.id ? "active" : ""} onClick={() => setActive(item.id)}>{item.label}</a>
      : <Link key={item.href} href={item.href || "/"}>{item.label}</Link>)}
  </nav>;
}
