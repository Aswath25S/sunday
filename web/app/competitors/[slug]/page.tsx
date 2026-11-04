import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { data, label } from "@/lib/data";
import {
  PageHeading,
  Pill,
  Empty,
  SourceLink,
  SectionTitle,
} from "@/components/ui";
import { EventCard } from "@/components/competitors";
export function generateStaticParams() {
  return data.competitors.map((c) => ({ slug: c.slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = data.competitors.find((c) => c.slug === slug);
  if (!c) notFound();
  const watch = data.watch?.[c.id];
  const events = data.events.filter((e) => e.competitor_id === c.id);
  return (
    <div className="container page-body">
      <div style={{ paddingTop: 25 }}>
        <Link className="text-button muted" href="/competitors/">
          <ArrowLeft size={13} /> Competitor landscape
        </Link>
      </div>
      <PageHeading
        eyebrow="COMPANY PROFILE"
        title={c.name}
        description={c.description}
      >
        <span
          style={{ width: 80, height: 80, fontSize: 50 }}
          className={"company-icon " + c.id}
        >
          {c.initial}
        </span>
      </PageHeading>
      <div
        className="profile-badges"
        style={{ marginTop: 0, marginBottom: 25 }}
      >
        <Pill tone="pink">{label(c.category)}</Pill>
        <Pill>{c.markets.join(" · ")}</Pill>
        <Pill>
          {c.verified || watch?.website_verified ? "Source verified" : "Seed · not independently verified"}
        </Pill>
      </div>
      <SourceLink url={c.website}>Company website</SourceLink>
      <section className="section">
        <SectionTitle
          title="Recent moves."
          description={
            data._mock
              ? "Illustrative events for exploring the product."
              : "Reviewed events retained in the snapshot."
          }
        />
        <div className="event-feed">
          {events.length ? (
            events.map((e) => <EventCard key={e.id} event={e} />)
          ) : (
            <Empty title="No reviewed events yet" />
          )}
        </div>
      </section>
      <div className="signal-grid">
        <section>
          <SectionTitle title="What changed." />
          <Empty title="No verified page history">
            Before and after snippets require a live capture and an available
            Wayback snapshot.
          </Empty>
        </section>
        <section>
          <SectionTitle title="Where they’re hiring." />
          {watch?.jobs?.length ? <div className="detail-list">{watch.jobs.map(j => <div key={j.url}><SourceLink url={j.url}>{j.title}</SourceLink></div>)}</div> : <Empty title="No collected hiring signal">No relevant public roles were retained from the accessible careers sources. This does not establish that the company is not hiring.</Empty>}
        </section>
      </div>
    </div>
  );
}
