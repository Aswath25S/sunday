import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, ExternalLink } from "lucide-react";
import { data, label, money } from "@/lib/serverData";
import { operationDetails, distinctLocations, scoreRows } from "@/lib/prospect-details";
import {
  PageHeading,
  Pill,
  Score,
  SourceLink,
  Empty,
} from "@/components/ui";
export function generateStaticParams() {
  return data.groups.map((g) => ({ slug: g.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const group = data.groups.find((g) => g.slug === slug);
  if (!group) notFound();
  return {
    title: `${group.name} — Restaurant group profile`,
    description: `Review the collected restaurant locations, website evidence and score for ${group.name}.`,
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = data.groups.find((x) => x.slug === slug);
  if (!g) notFound();
  const locations = distinctLocations(g);
  const fitShare = data.scoring.blend.fit;
  const opportunityShare = data.scoring.blend.opportunity;
  const baseScore = g.fit == null || g.opportunity == null ? null : g.fit * fitShare + g.opportunity * opportunityShare;
  const fmt = (value: number | null | undefined) => value == null ? "—" : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const groupingReasons: Record<string, string> = {
    domain: "These restaurant records share a website.",
    override:
      "These restaurant records use a group name recorded with a source link.",
    website_text:
      "The website names the same parent group for these restaurants.",
    name_pattern:
      "These records have matching restaurant names with different location names.",
    locations_page: "The restaurant website lists these locations together.",
    singleton: "This entry contains one restaurant record.",
  };
  return (
    <div className="container page-body">
      <div style={{ paddingTop: 25 }}>
        <Link className="text-button muted" href="/prospects/">
          <ArrowLeft size={13} /> All prospects
        </Link>
      </div>
      <PageHeading
        eyebrow="RESTAURANT GROUP PROFILE"
        title={g.name}
        description={
          data._mock
            ? "Explore this fictional restaurant group to see how locations, scores, and website evidence appear in a profile."
            : `Review the restaurant locations and website evidence collected for ${g.name} in ${g.cities.join(", ")}. Use its score and supporting sources to decide whether to contact the group.`
        }
      >
        <div>
          <Score group={g} />
          <div className="profile-badges">
            <Pill tone={g.qualified ? "pink" : "neutral"}>
              {g.qualified ? "Qualified" : "Below threshold"}
            </Pill>
            <Pill>No sunday signal found</Pill>
          </div>
        </div>
      </PageHeading>
      <div className="profile-stat-grid">
        <div>
          <div className="eyebrow">VENUES IN SCOPE</div>
          <b>{g.venues}</b>
        </div>
        <div>
          <div className="eyebrow">OPERATIONAL FIT</div>
          <b>
            {g.fit ?? "—"}
            <small className="score-unit"> / 100</small>
          </b>
        </div>
        <div>
          <div className="eyebrow">OPPORTUNITY</div>
          <b>
            {g.opportunity ?? "—"}
            <small className="score-unit"> / 100</small>
          </b>
        </div>
        <div>
          <div className="eyebrow">EST. SUBSCRIPTION ARR</div>
          <b>{money(g.est_arr)}</b>
        </div>
      </div>
      <div className="article-layout">
        <nav className="toc" aria-label="In this page">
          <div className="eyebrow">IN THIS PAGE</div>
          {[
            ["why", "Reasons to consider this group"],
            ["operations", "Operations and software"],
            ["score", "Why this score?"],
            ["venues", "Restaurant locations"],
          ].map(([id, title]) => (
            <a href={"#" + id} key={id}>
              {title}
            </a>
          ))}
        </nav>
        <div className="article-body">
          <section className="article-section" id="why">
            <h2>Reasons to consider this group</h2>
            <ul className="reason-list">
              <li>
                <span>01</span>
                <div>
                  {g.venues > 1
                    ? `${g.venues} observed venues bring scale to a single relationship.`
                    : "A full-service format worth exploring."}
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  {g.pos
                    ? `${label(g.pos)} signal found in the website evidence.`
                    : "Point-of-sale vendor is unknown; verify before outreach."}
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  {g.private_dining
                    ? "Private dining creates a clear use case for bill splitting and a simpler checkout."
                    : "Validate the guest checkout experience with the operations team."}
                </div>
              </li>
            </ul>
          </section>
          <section className="article-section" id="operations">
            <h2>Restaurant operations and software</h2>
            <div className="signal-grid">
              {operationDetails(g).map(item => <div className="signal-card" key={item.title}>
                <div className="eyebrow">{item.title}</div>
                <h3>{item.value}</h3>
                <p>{item.description}</p>
                <div className="signal-sources">{item.sources.map((url, index) => <SourceLink key={url} url={url}>{item.sources.length > 1 ? `Source ${index + 1}` : "View source"}</SourceLink>)}</div>
              </div>)}
            </div>
            <p>
              POS means point of sale: the restaurant’s till and order system. A
              website link suggests a vendor relationship; it does not confirm
              the installation.
            </p>
          </section>
          <section className="article-section" id="score">
            <h2>Why this score?</h2>
            <p>This is a prioritisation model, not a probability of winning a customer. Each feature receives a factor from 0 to 100. Multiplying that factor by its weight gives its contribution to the fit or opportunity score. Unknowns use the model’s stated defaults; they are not confirmed restaurant facts.</p>
            <div className="score-breakdown score-explained">
              {(["fit", "opportunity"] as const).map(kind => <section className="score-component" key={kind}>
                <h3>{kind === "fit" ? "Operational fit" : "Sales opportunity"}: {fmt(kind === "fit" ? g.fit : g.opportunity)} / 100</h3>
                <p>{kind === "fit" ? "How the group’s footprint, price level, format and software align with sunday’s target restaurants." : "Recorded service needs that could make payments and guest workflows worth discussing."}</p>
                <div className="score-feature-list">{scoreRows(g, data.scoring[kind], kind).map(row => <div key={row.key} className="score-feature">
                  <h4>{row.title}</h4><p>{row.observation}</p>
                  <dl className="score-feature-math">
                    <div><dt>Factor</dt><dd>{row.value == null ? "Not recorded" : `${fmt(row.value)} / 100`}</dd></div>
                    <div><dt>Weight</dt><dd>{fmt(row.weight * 100)}%</dd></div>
                    <div><dt>Contribution</dt><dd>{row.points == null ? "—" : `${fmt(row.points)} points`}</dd></div>
                  </dl>
                </div>)}</div>
              </section>)}
            </div>
            {baseScore == null ? <p>No complete score calculation is recorded for this group.</p> : <div className="score-calculation">
              <h3>From these features to {fmt(g.total)} points</h3>
              <ol>
                <li><b>Blend the two scores.</b> {fmt(g.fit)} × {fmt(fitShare * 100)}% + {fmt(g.opportunity)} × {fmt(opportunityShare * 100)}% = {fmt(baseScore)} points.</li>
                <li><b>Apply the competitor adjustment.</b> {g.competitor ? `A ${label(g.competitor)} signal applies the ${fmt(g.competition_mult ?? 1)} multiplier.` : "No other pay-at-table provider was detected, so no penalty is applied. This is not proof that none is used."} The multiplier is {fmt(g.competition_mult ?? 1)}.</li>
                <li><b>Add the local customer evidence bonus.</b> The snapshot records {fmt(g.proof_bonus ?? 0)} bonus points{g.proof_bonus ? ` for similarity to the existing-customer reference set (${g.proof_reasons.join(", ") || "local match recorded"})` : "; no local match bonus was applied"}. These reference matches are not independently verified sales outcomes.</li>
              </ol>
              <p className="formula">{fmt(baseScore)} × {fmt(g.competition_mult ?? 1)} + {fmt(g.proof_bonus ?? 0)} = {fmt(g.total)} points</p>
            </div>}
            <p>The qualification threshold is {data.scoring.threshold} points. This group is {g.qualified ? "at or above that threshold" : "below that threshold"}. Existing sunday customer signals cause exclusion before ranking. Individual feature factors and the stored total are rounded, so a displayed sum may differ slightly.</p>
          </section>
          <section className="article-section" id="venues">
            <h2>Restaurant locations in the collected data</h2>
            <p>
              {groupingReasons[g.method] ||
                "The grouping method has not been described."}
            </p>
            <p>Shared names and websites can belong to different map records. City and coordinates distinguish the records below; their inclusion in this group is provisional, and a website link does not independently verify the location.</p>
            {locations.length ? <>
              <p className="muted">{locations.length} distinct map records displayed{locations.length !== g.venue_rows?.length ? ` from ${g.venue_rows?.length} stored records; exact repeats are hidden` : ""}. The observed count used for scoring has not been changed.</p>
              <div className="location-list">{locations.map((venue, index) => {
                const city = data.cities.find(city => city.id === venue.city_id)?.name || "City not recorded";
                const mapped = Number.isFinite(venue.lat) && Number.isFinite(venue.lng);
                return <div className="location-record" key={venue.id}>
                  <div><h3>{venue.name}</h3><p>{city} · Map record {index + 1}</p><p className="muted">{mapped ? `${venue.lat.toFixed(5)}, ${venue.lng.toFixed(5)}` : "Coordinates not recorded"}</p></div>
                  <div className="location-actions"><SourceLink url={venue.website}>Website</SourceLink>{mapped && <SourceLink url={`https://www.openstreetmap.org/?mlat=${venue.lat}&mlon=${venue.lng}#map=18/${venue.lat}/${venue.lng}`}>Map position</SourceLink>}</div>
                </div>;
              })}</div>
            </> : <Empty title="No location records available">The snapshot does not include individual map records for this group.</Empty>}
          </section>
        </div>
      </div>
    </div>
  );
}
