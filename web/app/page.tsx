"use client";
import Link from "next/link";
import { CompanyLogo } from "@/components/company-logo";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  ScanLine,
  Layers,
  Target,
  ChevronRight,
  Check,
  Globe2,
  Code2,
  MoveUpRight,
} from "lucide-react";
import { data, money } from "@/lib/data";
import {
  Button,
  SectionTitle,
  Stat,
  GroupTable,
  Pill,
} from "@/components/ui";
import { startTour } from "@/components/shell";
export default function Home() {
  const qualified = data.groups.filter((g) => g.qualified);
  const overview = data.queries.overview?.rows[0];
  return (
    <div className="home">
      <div className="hero-band">
        <section className="hero container">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="pink-dot" /> RESTAURANT PROSPECTS & COMPETITOR
              UPDATES
            </div>
            <h1>
              Find restaurant groups.
              <br />
              Track <span>competitor news.</span>
            </h1>
            <p>
              Prioritise outreach with ranked restaurant groups, website evidence,
              and estimated sales potential. Follow competitor product launches, partnerships,
              and market expansion.
            </p>
            <div className="hero-actions">
              <Button href="/prospects/">Explore restaurant groups</Button>
              <button className="text-button hero-tour" onClick={startTour}>
                Take the 60-second tour <ArrowRight size={17} />
              </button>
            </div>
            <div className="hero-footnote">
              <span className="tiny-radar" /> Open data. Clear reasoning. No
              black boxes.
            </div>
          </div>
        </section>
      </div>
      <div className="overview-band">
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
            caption="Competitor announcements · last 30 days"
            detail="Collected competitor announcements dated within 30 days of this snapshot, not a live news feed."
          />
        </section>
      </div>
      <section className="section container how-section">
        <SectionTitle
          eyebrow="FROM A PUBLIC SIGNAL TO A SALES CONVERSATION"
          title="How Table Radar works"
          description="Table Radar turns public restaurant records and website evidence into a ranked list of potential customers for sunday."
        />
        <div className="how-grid">
          {[
            {
              n: "01",
              icon: MapPin,
              title: "Restaurants grouped by business",
              text: "Restaurant records from Overture and Foursquare are grouped using shared websites and business names, so the list focuses on potential customer groups rather than individual locations.",
              tag: "OPEN DATA",
            },
            {
              n: "02",
              icon: ScanLine,
              title: "Evidence of how each group operates",
              text: "Restaurant websites provide clues about point-of-sale software, reservations, private dining, and loyalty programs. Each detected signal retains its source for review.",
              tag: "WEBSITE EVIDENCE",
            },
            {
              n: "03",
              icon: Target,
              title: "A ranking with a clear rationale",
              text: "The ranking combines fit with sunday’s tools and sales opportunity. Known sunday customer signals exclude groups, while other payment providers affect the score.",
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
            title="Highest-ranked restaurant groups"
            description={
              data._mock
                ? "An illustrative shortlist. Real leads arrive after source collection and review."
                : "These groups rank highest for their restaurant footprint, software compatibility, and service needs. Profiles show the website evidence, score breakdown, and estimated subscription value behind each sales priority."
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
              <span>Ranked by total score</span>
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
          title="Competitor news and data questions"
        >
          <Link className="text-button" href="/digest/">
            Open the digest <ArrowUpRight size={16} />
          </Link>
        </SectionTitle>
        <div className="insight-grid">
          <Link href="/digest/" className="digest-teaser">
            <div className="eyebrow">
              COMPETITOR WATCH <ArrowUpRight size={18} />
            </div>
            <h3>
              Read competitor
              <br />
              announcements.
            </h3>
            <p>
              Product updates. Partnerships. New entrants. One source-linked
              view of the pay-at-table market.
            </p>
            <div className="competitor-mini-logos">
              {data.competitors.slice(0, 4).map((c) => (
                <CompanyLogo key={c.id} id={c.id} name={c.name} compact />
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
              Explore the
              <br />
              collected data.
            </h3>
            <div className="sample-query">
              <span>?</span>Who should we call first?
              <ArrowUpRight size={15} />
            </div>
            <p>
              Explore prepared questions or write your own SQL query across restaurant groups, website signals, and competitor news. Custom queries run directly in your browser on the collected data.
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
