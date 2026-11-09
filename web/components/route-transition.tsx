"use client";
import { useLayoutEffect, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

type TransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void>; skipTransition: () => void };
};

/** One route cross-fade, with persistent chrome and an instant reduced-motion path. */
export function RouteTransition({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const region = useRef<HTMLDivElement>(null);
  const pending = useRef<(() => void) | null>(null);
  const active = useRef<ReturnType<NonNullable<TransitionDocument["startViewTransition"]>> | null>(null);
  const previous = useRef(path);
  useLayoutEffect(() => {
    if (previous.current === path) return;
    previous.current = path;
    if (pending.current) { pending.current(); pending.current = null; }
    else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dur-base")) || 200;
      region.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "ease" });
    }
  }, [path]);
  useEffect(() => {
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      const next = new URL(anchor.href, location.href);
      const doc = document as TransitionDocument;
      if (next.origin !== location.origin || next.pathname === location.pathname || !doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      active.current?.skipTransition();
      pending.current?.();
      let timer: ReturnType<typeof setTimeout>;
      const transition = doc.startViewTransition(() => new Promise<void>(resolve => {
        const complete = () => { clearTimeout(timer); resolve(); };
        pending.current = complete;
        timer = setTimeout(() => { if (pending.current === complete) pending.current = null; resolve(); }, 2000);
        router.push(next.pathname + next.search + next.hash);
      }));
      active.current = transition;
      void transition.finished.catch(() => {}).finally(() => { if (active.current === transition) active.current = null; });
    };
    document.addEventListener("click", navigate, true);
    return () => { document.removeEventListener("click", navigate, true); pending.current?.(); active.current?.skipTransition(); };
  }, [router]);
  return <div ref={region} className="route-content">{children}</div>;
}
