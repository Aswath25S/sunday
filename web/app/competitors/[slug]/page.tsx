import Link from "next/link";
import { companyScope, scopeLabels } from "@/lib/competitor-scope";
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
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = data.competitors.find((c) => c.slug === slug);
  if (!company) notFound();
  return {
    title: `${company.name} — Restaurant technology profile`,
    description: `Review ${company.name}’s restaurant-technology products, collected announcements, and any available website or hiring updates.`,
  };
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
          <ArrowLeft size={13} /> All tracked companies
        </Link>
      </div>
      <PageHeading
        eyebrow="RESTAURANT TECHNOLOGY PROFILE"
        title={c.name}
        description={`${companyScope(c.id).description} Review the company’s collected news and any available website or hiring updates, with links to the original sources.`}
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
        <Pill tone="pink">{scopeLabels[companyScope(c.id).type] || "Product scope under review"}</Pill>
        <Pill>{c.markets.join(" · ")}</Pill>
        <Pill>
          Product scope checked
        </Pill>
      </div>
      <SourceLink url={c.website}>Company website</SourceLink>
      <p className="company-scope-note muted">Product scope checked on 9 November 2026. This does not verify a sunday partnership or every product feature. <SourceLink url={companyScope(c.id).source}>Product-scope source</SourceLink></p>
      <section className="section">
        <SectionTitle
          title="Collected company news"
          description={
            data._mock
              ? "Illustrative events for exploring the product."
              : "Read the announcements collected for this company. Open a source link to read the original announcement."
          }
        />
        <div className="event-feed">
          {events.length ? (
            events.map((e) => <EventCard key={e.id} event={e} />)
          ) : (
            <Empty title="No announcements in this snapshot" />
          )}
        </div>
      </section>
      <div className="signal-grid">
        <section>
          <SectionTitle title="Website changes" />
          <Empty title="No verified page history">
            Before and after snippets require a live capture and an available
            Wayback snapshot.
          </Empty>
        </section>
        <section>
          <SectionTitle title="Public job listings" />
          {watch?.jobs?.length ? (
            <div className="detail-list">
              {watch.jobs.map((j) => (
                <div key={j.url}>
                  <SourceLink url={j.url}>{j.title}</SourceLink>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No collected hiring signal">
              No relevant public roles were retained from the accessible careers
              sources. This does not establish that the company is not hiring.
            </Empty>
          )}
        </section>
      </div>
    </div>
  );
}
