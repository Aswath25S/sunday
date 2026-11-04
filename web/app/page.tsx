"use client";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  ScanLine,
  Layers,
  Target,
  ChevronRight,
  Radio,
  Check,
  Globe2,
  Code2,
  MoveUpRight,
} from "lucide-react";
import { data, money, label } from "@/lib/data";
import {
  Button,
  SectionTitle,
  Stat,
  GroupTable,
  Pill,
  SQL,
} from "@/components/ui";
import { startTour } from "@/components/shell";
export default function Home() {
  const qualified = data.groups.filter((g) => g.qualified);
  const overview = data.queries.overview?.rows[0];
  return (
    <div className="home">
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="pink-dot" /> RESTAURANT INTELLIGENCE, WITH RECEIPTS
          </div>
          <h1>
            The right tables.
            <br />
            The next <span>move.</span>
          </h1>
          <p>
            Who sunday should call next.
            <br />
            What the competition just did.
            <br />
            All the evidence in one place.
          </p>
          <div className="hero-actions">
            <Button href="/prospects/">Explore the radar</Button>
            <button className="text-button hero-tour" onClick={startTour}>
              Take the 60-second tour <ArrowRight size={17} />
            </button>
          </div>
          <div className="hero-footnote">
            <span className="tiny-radar" /> Open data. Clear reasoning. No black
            boxes.
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-topline">
            <span>
              <Radio size={14} /> THE OPPORTUNITY RADAR
            </span>
            <span className="live-chip">
              {data._mock ? "PREVIEW" : "SNAPSHOT"}
            </span>
          </div>
          <div className="radar-graphic" aria-hidden="true">
            <div className="radar-ring ring-one" />
            <div className="radar-ring ring-two" />
            <div className="radar-ring ring-three" />
            <div className="radar-ring ring-four" />
            <div className="radar-cross horizontal" />
            <div className="radar-cross vertical" />
            <div className="radar-sweep" />
            <div className="radar-center" />
            <div className="radar-point point-one">
              <i />
              <span>NEW YORK</span>
            </div>
            <div className="radar-point point-two">
              <i />
              <span>DALLAS</span>
            </div>
            <div className="radar-point point-three">
              <i />
              <span>MIAMI</span>
            </div>
            <div className="radar-point point-four">
              <i />
              <span>LOS ANGELES</span>
            </div>
          </div>
          <Link
            className="radar-lead"
            href={"/prospects/" + (qualified[0]?.slug || "") + "/"}
          >
            <div className="lead-icon">
              <Target size={23} />
            </div>
            <div>
              <span className="eyebrow">
                {data._mock ? "EXAMPLE HIGH-FIT GROUP" : "HIGH-FIT GROUP"}
              </span>
              <strong>{qualified[0]?.name || "Awaiting verified leads"}</strong>
              <small>
                {qualified[0]?.venues || "—"} venues ·{" "}
                {label(qualified[0]?.pos)} ·{" "}
                {qualified[0]?.private_dining
                  ? "private dining"
                  : "website signals"}
              </small>
            </div>
            <ArrowUpRight size={20} />
          </Link>
          <div className="visual-bottom">
            <span>FIND THE FIT. FOLLOW THE SIGNAL.</span>
            <span>01 — 04</span>
          </div>
        </div>
      </section>
      <section className="container stat-row" id="overview">
        <Stat
          value={(overview?.qualified_groups as number) ?? "—"}
          caption="Qualified groups"
          detail="Groups scoring at least 60, with no sunday customer signal."
        />
        <Stat
          value={(overview?.cities as number) ?? "—"}
          caption="Cities in scope"
          detail="Distinct cities represented in the group snapshot."
        />
        <Stat
          value={money(overview?.est_arr as number)}
          caption="Est. subscription ARR"
          detail="Qualified venues × monthly list subscription × 12. Excludes payment revenue."
        />
        <Stat
          value={
            data.events.filter(
              (e) =>
                e.event_date >=
                new Date(new Date(data.as_of).getTime() - 30 * 86400000)
                  .toISOString()
                  .slice(0, 10),
            ).length
          }
          caption="Moves in the last 30 days"
          id="events"
          detail="Reviewed competitor events within 30 days of this snapshot."
        />
      </section>
      <section className="section container how-section">
        <SectionTitle
          eyebrow="FROM A PUBLIC SIGNAL TO A SALES CONVERSATION"
          title="A little less guesswork."
          description="Built to answer two questions: who is a fit, and what’s changing?"
        />
        <div className="how-grid">
          {[
            {
              n: "01",
              icon: MapPin,
              title: "Find the right places.",
              text: "Start with open map data. Find full-service venues across US cities, then bring them together into groups.",
              tag: "OPEN DATA",
            },
            {
              n: "02",
              icon: ScanLine,
              title: "Read how they operate.",
              text: "Look for POS, reservations, private dining and loyalty on their own websites. Keep the source with every signal.",
              tag: "WEBSITE EVIDENCE",
            },
            {
              n: "03",
              icon: Target,
              title: "Make the next move.",
              text: "Rank the fit. Check for existing customers. Pair each conversation with a relevant sunday success story.",
              tag: "EXPLAINABLE RANKING",
            },
          ].map((x) => (
            <article className="how-card" key={x.n}>
              <div className="how-card-top">
                <x.icon size={25} strokeWidth={1.5} />
                <span>{x.n}</span>
              </div>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
              <span className="eyebrow">{x.tag}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="section prospects-preview">
        <div className="container">
          <SectionTitle
            eyebrow="THE SHORTLIST"
            title="Good fit. Clear reason."
            description={
              data._mock
                ? "An illustrative shortlist. Real leads arrive after source collection and review."
                : "The highest-ranked groups in a bounded website sample. Validate the evidence before outreach."
            }
          >
            <Button outline href="/prospects/">
              All prospects
            </Button>
          </SectionTitle>
          <div className="table-card">
            <div className="table-card-bar">
              <span>
                <span className="pink-dot" /> TOP GROUPS
              </span>
              <span>
                Ranked by total score <SQL id="qualified" />
              </span>
            </div>
            <GroupTable groups={qualified.slice(0, 5)} compact />
          </div>
          <div className="table-note">
            <Check size={14} /> Existing sunday signals checked before ranking.
            “No signal found” is not proof of absence.
          </div>
        </div>
      </section>
      <section className="section container intelligence">
        <SectionTitle
          eyebrow="A WIDER FIELD OF VIEW"
          title="Keep the market in sight."
        >
          <Link className="text-button" href="/digest/">
            Open the digest <ArrowUpRight size={16} />
          </Link>
        </SectionTitle>
        <div className="insight-grid">
          <Link href="/digest/" className="digest-teaser">
            <div className="eyebrow">
              COMPETITOR WATCH <span>↗</span>
            </div>
            <h3>
              The moves behind
              <br />
              the headlines.
            </h3>
            <p>
              Product updates. Partnerships. New entrants. One source-linked
              view of the pay-at-table market.
            </p>
            <div className="competitor-mini-logos">
              {data.competitors.slice(0, 4).map((c) => (
                <span key={c.id}>{c.initial}</span>
              ))}
              <small>+{data.competitors.length - 4} tracked</small>
            </div>
            <span className="teaser-link">
              See what changed <ArrowRight size={18} />
            </span>
          </Link>
          <Link className="ask-teaser" href="/ask/">
            <div className="eyebrow">
              ASK THE DATA <Code2 size={17} />
            </div>
            <h3>
              Curious?
              <br />
              Check our work.
            </h3>
            <div className="sample-query">
              <span>?</span>Who should we call first?
              <ArrowUpRight size={15} />
            </div>
            <p>
              Pick a question. Read the SQL. Run it yourself, right in your
              browser.
            </p>
            <span className="teaser-link">
              Go from question to evidence <ArrowRight size={18} />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
