"use client";
import { Select } from "./select";
import { companyScope, scopeLabels } from "@/lib/competitor-scope";
import { CompanyLogo } from "./company-logo";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { data, Event, label, dateLabel } from "@/lib/data";
import { PageHeading, Pill, SourceLink, Empty } from "./ui";
export function EventCard({ event, headingLevel = 3 }: { event: Event; headingLevel?: 3 | 4 }) {
  const c = data.competitors.find((c) => c.id === event.competitor_id);
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <article className="event-card">
      <Link
        href={"/competitors/" + c?.slug + "/"}
        className="company-logo-link"
        aria-label={`View ${c?.name || event.competitor_id} profile`}
      >
        <CompanyLogo id={event.competitor_id} name={c?.name || event.competitor_id} compact />
      </Link>
      <div>
        <div className="event-meta">
          <b>{c?.name || event.competitor_id}</b>
          <span>{dateLabel(event.event_date)}</span>
          <Pill>{label(event.event_type)}</Pill>
        </div>
        <Heading>{event.title}</Heading>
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
              <CompanyLogo id={c.id} name={c.name} />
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
    </div>
  );
}
