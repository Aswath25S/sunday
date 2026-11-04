"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  Radio,
  HelpCircle,
  Database,
} from "lucide-react";
import { data, dateLabel } from "@/lib/data";
const nav = [
  ["Prospects", "/prospects/"],
  ["Competitors", "/competitors/"],
  ["Digest", "/digest/"],
  ["Brief", "/brief/"],
  ["Ask", "/ask/"],
  ["Method", "/method/"],
];
export function startTour() {
  window.dispatchEvent(new Event("radar-tour"));
}
const steps = [
  {
    title: "One market. A clearer next move.",
    text: "Table Radar ranks restaurant groups for sunday and brings competitor signals into one brief. A preliminary snapshot shows collected evidence; the Method page explains the remaining checks.",
    href: "/",
    label: "Start with the overview",
  },
  {
    title: "Find the next right group.",
    text: "Compare city yield, filter by POS and venue count, and open a group to see the evidence behind its score.",
    href: "/prospects/",
    label: "Explore prospects",
  },
  {
    title: "A score you can question.",
    text: "Click any score for its fit, opportunity and competition breakdown. Every real signal links back to its source.",
    href: "/prospects/",
    label: "Inspect the ranking",
  },
  {
    title: "From evidence to a conversation.",
    text: "Group profiles show operational signals, comparable case studies and a place for guarded, evidence-based outreach.",
    href: "/prospects/" + (data.groups[0]?.slug || "") + "/",
    label: "Open a group",
  },
  {
    title: "Keep an eye on the wider market.",
    text: "Switch between a week, month, quarter or custom date range. A real digest includes only reviewed, source-linked events.",
    href: "/digest/",
    label: "Read the digest",
  },
  {
    title: "Ask a question. See the work.",
    text: "Choose a question or edit its SQL. DuckDB runs queries in your browser over the bundled snapshot.",
    href: "/ask/",
    label: "Try Ask",
  },
];
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [tour, setTour] = useState<number | null>(null);
  const [offered, setOffered] = useState(false);
  useEffect(() => {
    const open = () => {
      setTour(0);
      setOffered(false);
    };
    window.addEventListener("radar-tour", open);
    try {
      if (path === "/" && !localStorage.getItem("radar-tour-seen"))
        setOffered(true);
    } catch {}
    return () => window.removeEventListener("radar-tour", open);
  }, [path]);
  const dismiss = () => {
    setTour(null);
    setOffered(false);
    try {
      localStorage.setItem("radar-tour-seen", "1");
    } catch {}
  };
  return (
    <>
      <header className="site-header">
        <div className="nav-inner">
          <Link href="/" className="wordmark">
            <span className="radar-logo">
              <i />
            </span>
            table radar<span className="demo-tag">DEMO</span>
          </Link>
          <nav
            aria-label="Main navigation"
            className={menu ? "nav-links mobile-open" : "nav-links"}
          >
            {nav.map(([name, href]) => (
              <Link
                onClick={() => setMenu(false)}
                className={path.startsWith(href) ? "active" : ""}
                href={href}
                key={href}
              >
                {name}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <button className="tour-button" onClick={startTour}>
              <HelpCircle size={15} /> Take the tour
            </button>
            <Link className="button small" href="/findings/">
              Read findings <ArrowUpRight size={15} />
            </Link>
          </div>
          <button
            className="mobile-toggle icon-button"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div className="snapshot-strip">
        <div>
          <span className="status-dot" />{" "}
          {data._mock ? "Illustrative preview" : "Preliminary snapshot"}
          <span className="strip-separator">/</span>
          {dateLabel(data.as_of)}
          <span className="strip-note">
            {data._mock
              ? "Fictional groups and events. Explore the product; do not use as sales leads."
              : "Bounded website sample. Coverage and detector accuracy are not yet validated."}
          </span>
        </div>
        <Link href="/method/">
          About this data <ChevronRight size={12} />
        </Link>
      </div>
      <main id="main-content">{children}</main>
      <section className="cta-band">
        <div className="container">
          <div>
            <div className="eyebrow">LESS SEARCHING. MORE SIGNAL.</div>
            <h2>
              Your next move,
              <br />a little clearer.
            </h2>
          </div>
          <Link className="button" href="/findings/">
            Read the findings <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <Link className="wordmark" href="/">
                <span className="radar-logo">
                  <i />
                </span>
                table radar
              </Link>
              <p>
                Public signals.
                <br />
                Better conversations.
              </p>
            </div>
            <div>
              <div className="eyebrow">EXPLORE</div>
              <Link href="/prospects/">Prospect engine</Link>
              <Link href="/competitors/">Competitor watch</Link>
              <Link href="/digest/">Market digest</Link>
            </div>
            <div>
              <div className="eyebrow">GO DEEPER</div>
              <Link href="/ask/">Ask the data</Link>
              <Link href="/method/">Method & sources</Link>
              <Link href="/about/">About this project</Link>
            </div>
            <div>
              <div className="eyebrow">THE SMALL PRINT</div>
              <p>
                Independent demo built for the Founder’s Associate, Data & AI
                application at sunday. Not affiliated with or endorsed by
                sunday.
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              Built from public, openly licensed data.{" "}
              {data._mock && "Preview data is fictional."}
            </span>
            <span>
              © Overture Maps Foundation · Foursquare OS Places · US Census · © OpenStreetMap
              contributors
            </span>
          </div>
        </div>
      </footer>
      <button
        className="floating-help"
        onClick={startTour}
        aria-label="Replay guided tour"
      >
        ?
      </button>
      {offered && (
        <aside className="tour-offer">
          <button
            className="icon-button"
            onClick={dismiss}
            aria-label="Dismiss tour invitation"
          >
            <X size={15} />
          </button>
          <span className="eyebrow">NEW HERE?</span>
          <h3>A minute to get your bearings.</h3>
          <p>See how a public signal becomes a better next move.</p>
          <button className="button small" onClick={startTour}>
            Take the tour <ArrowRight size={15} />
          </button>
        </aside>
      )}
      {tour !== null && (
        <div className="modal-backdrop">
          <section
            className="modal tour-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Guided tour"
          >
            <button
              className="icon-button modal-close"
              onClick={dismiss}
              aria-label="Close tour"
            >
              <X size={20} />
            </button>
            <div className="tour-symbol">
              <Radio size={35} />
            </div>
            <div className="eyebrow">
              A QUICK LOOK · {tour + 1} / {steps.length}
            </div>
            <h2>{steps[tour].title}</h2>
            <p>{steps[tour].text}</p>
            <Link
              href={steps[tour].href}
              className="source-link"
              onClick={() => {
                setTour(null);
                try {
                  sessionStorage.setItem("radar-tour-step", String(tour + 1));
                } catch {}
              }}
            >
              {steps[tour].label} <ArrowUpRight size={15} />
            </Link>
            <div className="tour-bottom">
              <div className="tour-dots">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    aria-label={"Tour step " + (i + 1)}
                    className={i === tour ? "selected" : ""}
                    onClick={() => setTour(i)}
                  />
                ))}
              </div>
              <button
                className="button small"
                onClick={() => (tour === 5 ? dismiss() : setTour(tour + 1))}
              >
                {tour === 5 ? "Explore on my own" : "Next"}
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
