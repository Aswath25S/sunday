"use client";
import { Select } from "./select";
import { useState } from "react";
import { Printer } from "lucide-react";
import { data, dateLabel } from "@/lib/data";
import { PageHeading, GroupTable, SectionTitle, Empty } from "./ui";
import { EventCard } from "./competitors";
export default function Brief() {
  const [period, setPeriod] = useState("30");
  const from = new Date(
    new Date(data.as_of + "T12:00:00").getTime() - Number(period) * 86400000,
  )
    .toISOString()
    .slice(0, 10);
  const events = data.events
    .filter((e) => e.event_date >= from)
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 3);
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="THE LEADERSHIP BRIEF"
        title="Sales and competitor summary"
        description={`Review the highest-ranked restaurant groups, competitor news, and suggested actions in one printable summary. Choose a news period or print the page to share it. News covers ${dateLabel(from)} to ${dateLabel(data.as_of)}.`}
      >
        <button className="button no-print" onClick={() => window.print()}>
          <Printer size={15} /> Print brief
        </button>
      </PageHeading>
      <div className="print-only">
        {data._mock
          ? "ILLUSTRATIVE PREVIEW · fictional groups and competitor events. Not sales intelligence."
          : "Public-data snapshot"}{" "}
        · {data.as_of}
      </div>
      <div className="filters no-print">
        <label className="toolbar-label">Brief period</label>
        <Select
          value={period}
          aria-label="Brief period"
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </Select>
      </div>
      <SectionTitle
        eyebrow="SALES PRIORITIES"
        title="Restaurant groups to contact"
      />
      <div className="table-card">
        <GroupTable
          groups={data.groups.filter((g) => g.qualified).slice(0, 10)}
          compact
        />
      </div>
      <section style={{ padding: "35px 0" }}>
        <SectionTitle
          eyebrow="MARKET CONTEXT"
          title="Competitor news in this period"
        />
        <div className="event-feed">
          {events.length ? (
            events.map((e) => <EventCard key={e.id} event={e} />)
          ) : (
            <Empty title="No reviewed events in this period" />
          )}
        </div>
      </section>
      <SectionTitle
        eyebrow="RECOMMENDED ACTIONS"
        title="Suggested next steps"
      />
      <div className="brief-actions">
        {[
          [
            "01",
            "Verify the shortlist.",
            "Cross-check customer status in sunday’s CRM before any outreach.",
          ],
          [
            "02",
            "Start with the workflow.",
            "Confirm the POS and private dining use case with operations teams.",
          ],
          [
            "03",
            "Watch the overlap.",
            "Review primary sources for competitor moves in guest checkout.",
          ],
        ].map(([n, title, text]) => (
          <div key={n} className="brief-action">
            <span>{n}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
