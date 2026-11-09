"use client";
import { Select } from "./select";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { data, dateLabel } from "@/lib/data";
import { PageHeading, Empty, Pill } from "./ui";
import { EventCard } from "./competitors";
export default function Digest() {
  const [period, setPeriod] = useState("month");
  const [edition, setEdition] = useState("");
  const [start, setStart] = useState(
    new Date(new Date(data.as_of).getTime() - 30 * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  const [end, setEnd] = useState(data.as_of);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const per = p.get("period");
    setEdition(p.get("edition") || "");
    if (per && ["week", "month", "quarter", "custom"].includes(per))
      setPeriod(per);
    if (/^\d{4}-\d{2}-\d{2}$/.test(p.get("start") || ""))
      setStart(p.get("start")!);
    if (/^\d{4}-\d{2}-\d{2}$/.test(p.get("end") || "")) setEnd(p.get("end")!);
  }, []);
  const computed =
    period === "custom"
      ? undefined
      : data.digests?.find(
          (d) =>
            d.period_type === period &&
            (edition ? `${d.start_date}/${d.end_date}` === edition : d.end_date === data.as_of),
        );
  const from =
    period === "custom"
      ? start
      : computed?.start_date || new Date(
          new Date(data.as_of + "T12:00:00").getTime() -
            ({ week: 6, month: 30, quarter: 90 }[period] || 30) * 86400000,
        )
          .toISOString()
          .slice(0, 10);
  const to = period === "custom" ? end : computed?.end_date || data.as_of;
  const events = data.events
    .filter((e) => e.event_date >= from && e.event_date <= to)
    .sort((a, b) => b.importance - a.importance);
  const active = new Set(events.map((e) => e.competitor_id));
  function change(per: string, s = start, e = end) {
    setEdition("");
    setPeriod(per);
    setStart(s);
    setEnd(e);
    history.replaceState(
      null,
      "",
      location.pathname +
        "?" +
        new URLSearchParams({
          period: per,
          ...(per === "custom" ? { start: s, end: e } : {}),
        }),
    );
  }
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="THE MARKET DIGEST"
        title="Read competitor news by date"
        description="Choose a week, month, quarter, or your own date range to see the competitor announcements collected for that period. Available summaries highlight the main changes and what they could mean for sunday."
      />
      <div className="tabs" id="digest-tabs">
        {["week", "month", "quarter", "custom"].map((p) => (
          <button
            key={p}
            className={p === period ? "selected" : ""}
            onClick={() => change(p)}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
      {period !== "custom" && (data.digests?.length || 0) > 0 && (
        <div className="range-controls"><label>Published period <Select aria-label="Digest period" value={computed ? `${computed.start_date}/${computed.end_date}` : ""} onChange={event => {
          setEdition(event.target.value);
          history.replaceState(null, "", location.pathname + "?" + new URLSearchParams({period, edition:event.target.value}));
        }}>{data.digests?.filter(d => d.period_type === period).map(d => <option key={d.start_date} value={`${d.start_date}/${d.end_date}`}>{dateLabel(d.start_date)} — {dateLabel(d.end_date)}</option>)}</Select></label></div>
      )}
      {period === "custom" && (
        <div className="range-controls">
          <label>
            From{" "}
            <input
              aria-label="Start date"
              type="date"
              value={start}
              max={end}
              onChange={(e) => change("custom", e.target.value, end)}
            />
          </label>
          <label>
            To{" "}
            <input
              aria-label="End date"
              type="date"
              value={end}
              min={start}
              onChange={(e) => change("custom", start, e.target.value)}
            />
          </label>
        </div>
      )}
      <div className="digest-layout">
        <div>
          <div className="digest-intro">
            <div className="eyebrow">
              <CalendarDays size={13} />
              {dateLabel(from)} — {dateLabel(to)}
            </div>
            <h2>
              {events.length
                ? `${events.length} collected announcements in this period`
                : "No collected announcements in this period"}
            </h2>
            <p>
              {data._mock
                ? "Illustrative event view. These are fictional examples, not AI summaries or reported competitor news."
                : "Source-linked announcements collected and classified during the build. Available AI period summaries appear below. Coverage is limited to accessible sources."}
            </p>
          </div>
          {computed && (
            <section className="article-section">
              <Pill tone="pink">
                {computed.generation === "local-openai" ? "AI summary" : "Period summary"} · {computed.start_date} — {computed.end_date}
              </Pill>
              <h2 style={{ marginTop: 20 }}>{computed.headline}</h2>
              {computed.top_moves.map((move, i) => (
                <div className="finding-card" key={i}>
                  <p>{move.text}</p>
                  <div className="quiet-list">
                    {move.event_ids.map((id) => {
                      const e = data.events.find((e) => e.id === id);
                      return e?.url ? (
                        <a
                          className="source-link"
                          key={id}
                          href={e.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {e.publisher} <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      ) : null;
                    })}
                  </div>
                </div>
              ))}
              {computed.trends.length > 0 && <h3>Patterns across the moves</h3>}
              {computed.trends.map((trend, i) => <p key={i}>{trend.text} {trend.event_ids.map(id => {
                const e=data.events.find(e=>e.id===id);
                return e?.url ? <a className="source-link" key={id} href={e.url} target="_blank" rel="noreferrer">{e.publisher} <ArrowUpRight size={14} aria-hidden="true" /> </a> : null;
              })}</p>)}
            </section>
          )}
          <div className="event-feed">
            {start > end && period === "custom" ? (
              <Empty title="Choose a valid date range">
                The start date must come before the end date.
              </Empty>
            ) : events.length ? (
              events.map((e) => <EventCard event={e} key={e.id} />)
            ) : (
              <Empty title="No events in this window">
                Choose a longer period or another date range. Missing events are
                not evidence of no activity.
              </Empty>
            )}
          </div>
        </div>
        <aside className="digest-sidebar">
          <div className="eyebrow">SO WHAT FOR SUNDAY?</div>
          <h3 style={{ marginTop: 18 }}>
            What this could
            <br />
            mean for sunday.
          </h3>
          <p>
            Check the overlap with the guest checkout experience. Verify a move
            against its original source before using it in a sales conversation.
          </p>
          {computed?.so_what_for_sunday.map((move, i) => <p key={i}>{move.text} {move.event_ids.map(id => {
            const e=data.events.find(e=>e.id===id);
            return e?.url ? <a className="source-link" key={id} href={e.url} target="_blank" rel="noreferrer">Source <ArrowUpRight size={14} aria-hidden="true" /> </a> : null;
          })}</p>)}
          <div
            style={{
              marginTop: 25,
              paddingTop: 20,
              borderTop: "1px solid #ddd",
            }}
          >
            <div className="eyebrow">NO EVENTS IN THIS WINDOW</div>
            <div className="quiet-list">
              {data.competitors
                .filter((c) => !active.has(c.id))
                .map((c) => (
                  <Link key={c.id} href={"/competitors/" + c.slug + "/"}>
                    <Pill>{c.name}</Pill>
                  </Link>
                ))}
            </div>
            <p style={{ marginTop: 15, fontSize: 14 }}>
              “Quiet” refers to this snapshot’s coverage, not the company’s
              activity.
            </p>
          </div>
          <Link
            className="source-link"
            style={{ marginTop: 20 }}
            href="/brief/"
          >
            Put this in a brief <ArrowUpRight size={12} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
