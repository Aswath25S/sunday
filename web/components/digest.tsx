"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Printer } from "lucide-react";
import { Select } from "./select";
import { Disclosure } from "./disclosure";
import { data, dateLabel, type Event } from "@/lib/data";
import { PageHeading, Empty, Pill, SourceLink } from "./ui";
import { EventCard } from "./competitors";

function AnnouncementFeed({ events }: { events: Event[] }) {
  const [limit, setLimit] = useState(5);
  return <section className="digest-announcements" aria-labelledby="announcements-heading">
    <h2 id="announcements-heading">Source announcements</h2>
    <p className="muted">Collected items, with the highest-importance items first. Each card links to the original source.</p>
    <div className="event-feed">{events.slice(0, limit).map(event => <EventCard key={event.id} event={event} />)}</div>
    <div className="list-loading"><p role="status">Showing {Math.min(limit, events.length)} of {events.length} announcements</p>{limit < events.length && <div className="list-loading-actions"><button className="button small" onClick={() => setLimit(value => value + 5)}>Show {Math.min(5, events.length - limit)} more announcements</button>{limit > 5 && <button className="button small outline" onClick={() => setLimit(events.length)}>Show all announcements</button>}</div>}</div>
  </section>;
}
function EventSources({ ids }: { ids: string[] }) {
  return <div className="signal-sources">{[...new Set(ids)].map(id => { const event = data.events.find(event => event.id === id); return event?.url ? <SourceLink key={id} url={event.url}>{event.publisher}</SourceLink> : null; })}</div>;
}
export default function Digest() {
  const [period, setPeriod] = useState("month");
  const [edition, setEdition] = useState("");
  const [start, setStart] = useState(new Date(new Date(data.as_of).getTime() - 30 * 86400000).toISOString().slice(0, 10));
  const [end, setEnd] = useState(data.as_of);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const selected = params.get("period");
    if (selected && ["week", "month", "quarter", "custom"].includes(selected)) setPeriod(selected);
    setEdition(params.get("edition") || "");
    if (/^\d{4}-\d{2}-\d{2}$/.test(params.get("start") || "")) setStart(params.get("start")!);
    if (/^\d{4}-\d{2}-\d{2}$/.test(params.get("end") || "")) setEnd(params.get("end")!);
  }, []);
  const computed = period === "custom" ? undefined : data.digests?.find(digest => digest.period_type === period && (edition ? `${digest.start_date}/${digest.end_date}` === edition : digest.end_date === data.as_of));
  const from = period === "custom" ? start : computed?.start_date || new Date(new Date(data.as_of + "T12:00:00").getTime() - ({week:6,month:30,quarter:90}[period] || 30) * 86400000).toISOString().slice(0,10);
  const to = period === "custom" ? end : computed?.end_date || data.as_of;
  const events = data.events.filter(event => event.event_date >= from && event.event_date <= to).sort((a,b) => b.importance - a.importance || b.event_date.localeCompare(a.event_date));
  const active = new Set(events.map(event => event.competitor_id));
  function change(next: string, first = start, last = end) {
    setPeriod(next); setEdition(""); setStart(first); setEnd(last);
    history.replaceState(history.state, "", location.pathname + "?" + new URLSearchParams({period:next,...(next === "custom" ? {start:first,end:last} : {})}));
  }
  return <div className="container page-body">
    <PageHeading eyebrow="MARKET DIGEST" title="Competitor news, made easier to follow"
      description="A short summary of collected restaurant-technology announcements, followed by the original sources. The latest month is selected to start; other dates and deeper context are optional.">
      <button className="button small outline no-print" onClick={() => window.print()}><Printer size={16} /> Print summary</button>
    </PageHeading>
    <div className="digest-reading">
      <div className="tabs no-print" id="digest-tabs" aria-label="News period">{["week","month","quarter","custom"].map(value => <button key={value} aria-pressed={period === value} className={period === value ? "selected" : ""} onClick={() => change(value)}>{value[0].toUpperCase()+value.slice(1)}</button>)}</div>
      {period !== "custom" && !!data.digests?.length && <div className="range-controls no-print"><label>Published period <Select aria-label="Digest period" value={computed ? `${computed.start_date}/${computed.end_date}` : ""} onChange={event => { setEdition(event.target.value); history.replaceState(history.state,"",location.pathname+"?"+new URLSearchParams({period,edition:event.target.value})); }}>{data.digests.filter(digest => digest.period_type === period).map(digest => <option key={digest.start_date} value={`${digest.start_date}/${digest.end_date}`}>{dateLabel(digest.start_date)} — {dateLabel(digest.end_date)}</option>)}</Select></label></div>}
      {period === "custom" && <div className="range-controls no-print"><label>From <input type="date" aria-label="Start date" value={start} max={end} onChange={event => change("custom",event.target.value,end)} /></label><label>To <input type="date" aria-label="End date" value={end} min={start} onChange={event => change("custom",start,event.target.value)} /></label></div>}
      <div className="digest-period-note"><b>{dateLabel(from)} — {dateLabel(to)}</b><span>{events.length} collected {events.length === 1 ? "announcement" : "announcements"}</span><p>Coverage is limited to accessible sources in the snapshot dated {dateLabel(data.as_of)}. This is not a live or exhaustive news feed.</p></div>
      {start > end && period === "custom" ? <Empty title="Choose a valid date range">The start date must come before the end date.</Empty> : <>
        {computed && events.length > 0 && <section className="digest-at-a-glance">
          <div className="eyebrow">AT A GLANCE</div><h2>{computed.headline}</h2>
          <p className="muted">{computed.generation === "local-openai" ? "Build-time AI summary; independent editorial review is pending." : "Summary of the collected period."}</p>
          <ol>{computed.top_moves.slice(0,3).map((move,index) => <li key={index}><p>{move.text}</p><EventSources ids={move.event_ids} /></li>)}</ol>
        </section>}
        {events.length ? <AnnouncementFeed key={`${from}/${to}`} events={events} /> : <Empty title="No events in this window">Another period may contain collected announcements. Missing items do not establish that a company was inactive.</Empty>}
        <Disclosure title="More context and coverage">
          {computed && computed.trends.length > 0 && <><h3>Patterns across the announcements</h3>{computed.trends.map((trend,index) => <div className="digest-context-item" key={index}><p>{trend.text}</p><EventSources ids={trend.event_ids} /></div>)}</>}
          {computed && computed.so_what_for_sunday.length > 0 && <><h3>Possible implications for sunday</h3>{computed.so_what_for_sunday.map((move,index) => <div className="digest-context-item" key={index}><p>{move.text}</p><EventSources ids={move.event_ids} /></div>)}</>}
          <h3>Companies without a collected announcement</h3><p>This describes the snapshot’s coverage for the selected period, not the companies’ actual activity.</p>
          <div className="quiet-list">{data.competitors.filter(company => !active.has(company.id)).map(company => <Link key={company.id} href={`/competitors/${company.slug}/`}><Pill>{company.name}</Pill></Link>)}</div>
          <Link className="source-link" href="/method/">How collection and coverage work</Link>
        </Disclosure>
      </>}
    </div>
  </div>;
}
