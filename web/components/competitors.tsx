"use client";
import { Select } from "./select";
import { companyScope, scopeLabels } from "@/lib/competitor-scope";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, ArrowRight } from "lucide-react";
import { data, Event, label, dateLabel } from "@/lib/data";
import { PageHeading, SectionTitle, Pill, SourceLink, Empty } from "./ui";
export function EventCard({ event }: { event: Event }) {
  const c = data.competitors.find((c) => c.id === event.competitor_id);
  return (
    <article className="event-card">
      <Link
        href={"/competitors/" + c?.slug + "/"}
        className={"company-icon " + c?.id}
      >
        {c?.initial || "·"}
      </Link>
      <div>
        <div className="event-meta">
          <b>{c?.name || event.competitor_id}</b>
          <span>{dateLabel(event.event_date)}</span>
          <Pill>{label(event.event_type)}</Pill>
        </div>
        <h3>{event.title}</h3>
        <p>{event.summary || "Summary not yet reviewed."}</p>
        <SourceLink url={event.url}>{event.publisher}</SourceLink>
      </div>
      <span className="event-imp">
        {"●".repeat(event.importance)}
        <span className="sr-only">Importance {event.importance} of 5</span>
      </span>
    </article>
  );
}
export function Timeline() {
  const start = new Date(data.as_of + "T12:00:00");
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth() - 11 + i, 1);
    return {
      key: d.toISOString().slice(0, 7),
      label: d.toLocaleDateString("en-US", { month: "short" }),
    };
  });
  return (
    <div className="timeline">
      <div className="timeline-head">
        <span>COMPETITOR</span>
        {months.map((m) => (
          <span key={m.key} style={{ textAlign: "center" }}>
            {m.label.toUpperCase()}
          </span>
        ))}
      </div>
      {data.competitors
        .filter((c) => data.events.some((e) => e.competitor_id === c.id))
        .map((c) => (
          <div className="timeline-row" key={c.id}>
            <Link href={"/competitors/" + c.slug + "/"}>{c.name}</Link>
            {months.map((m) => {
              const events = data.events.filter(
                (e) =>
                  e.competitor_id === c.id && e.event_date.startsWith(m.key),
              );
              return (
                <span key={m.key} title={events.map((e) => e.title).join("\n")}>
                  {events.length > 0 && <span className="timeline-dot" />}
                </span>
              );
            })}
          </div>
        ))}
    </div>
  );
}
export default function Competitors() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [market, setMarket] = useState("all");
  const filtered = data.competitors.filter(
    (c) =>
      (category === "all" || companyScope(c.id).type === category) &&
      (market === "all" || c.markets.includes(market)) &&
      c.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="COMPETITOR WATCH"
        title="Restaurant technology landscape"
        description="This watchlist spans POS and commerce platforms, ordering and guest software, and order-and-pay products. Some companies serve other industries too. Their overlap with sunday varies by product; inclusion does not establish a direct competitor or partnership."
      />
      <div className="filters">
        <div className="search-box">
          <Search size={15} />
          <input
            aria-label="Search competitors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search the landscape…"
          />
        </div>
        <Select
          aria-label="Competitor category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {Object.entries(scopeLabels).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </Select>
        <Select
          aria-label="Market"
          value={market}
          onChange={(e) => setMarket(e.target.value)}
        >
          <option value="all">All markets</option>
          <option>US</option>
          <option>UK</option>
          <option>France</option>
        </Select>
      </div>
      <div className="filter-count">
        <span>
          {filtered.length} companies · product scope checked against linked primary sources
        </span>
      </div>
      <div className="directory-grid">
        {filtered.map((c) => (
          <Link
            className="competitor-card"
            key={c.id}
            href={"/competitors/" + c.slug + "/"}
          >
            <div className="competitor-card-top">
              <span className={"company-icon " + c.id}>{c.initial}</span>
              <ArrowUpRight size={17} />
            </div>
            <h3>{c.name}</h3>
            <p>{companyScope(c.id).description}</p>
            <div className="competitor-card-bottom">
              <Pill tone={companyScope(c.id).type === "order_pay" ? "pink" : "neutral"}>
                {scopeLabels[companyScope(c.id).type]}
              </Pill>
              <span>{c.markets.join(" · ")}</span>
            </div>
          </Link>
        ))}
      </div>
      {!filtered.length && (
        <Empty title="No companies match">
          Try a different category or market.
        </Empty>
      )}
      <section className="section">
        <SectionTitle
          eyebrow="THE LAST 12 MONTHS"
          title="Collected competitor announcements"
          description={
            data._mock
              ? "Illustrative events show how the timeline works. They are not reported news."
              : "Each dot marks a collected announcement for that company and month. Click a company name to open its profile. Coverage varies by source."
          }
        />
        <Timeline />
      </section>
      <SectionTitle
        eyebrow="NEW-ENTRANT RADAR"
        title="New companies to watch"
        description="Additional restaurant-technology companies appear here after a person reviews and approves their relevance."
      />
      {data.entrants.length ? (
        <div className="directory-grid">
          {data.entrants.map((e) => (
            <a className="competitor-card" href={e.website} key={e.id}>
              <h3>{e.name}</h3>
              <p>{e.what_they_do}</p>
            </a>
          ))}
        </div>
      ) : (
        <Empty title="No approved entrants in this snapshot">
          The pipeline keeps candidates private until their evidence and market
          relevance have been reviewed.
        </Empty>
      )}
    </div>
  );
}
