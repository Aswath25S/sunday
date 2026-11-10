"use client";
import { useState } from "react";
import { EventCard } from "./competitors";
import { countLabel, type Event } from "@/lib/data";

export function NewsFeed({ events, initialLimit = 5, headingLevel = 3 }: { events: Event[]; initialLimit?: number; headingLevel?: 3 | 4 }) {
  const [limit, setLimit] = useState(initialLimit);
  return <>
    <div className="event-feed">{events.slice(0, limit).map(event => <EventCard key={event.id} event={event} headingLevel={headingLevel} />)}</div>
    <div className="list-loading"><p role="status">Showing {Math.min(limit, events.length)} of {countLabel(events.length)} announcements</p>{limit < events.length && <div className="list-loading-actions"><button className="button small" onClick={() => setLimit(value => value + 5)}>Show {Math.min(5, events.length - limit)} more announcements</button>{limit > initialLimit && <button className="button small outline" onClick={() => setLimit(events.length)}>Show all announcements</button>}</div>}</div>
  </>;
}
