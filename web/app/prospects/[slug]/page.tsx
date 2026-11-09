import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, ExternalLink } from "lucide-react";
import { data, label, money } from "@/lib/serverData";
import {
  PageHeading,
  Pill,
  Score,
  SourceLink,
  Empty,
  CopyButton,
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
    description: `Review the collected restaurant locations, website evidence, score, and any available email draft for ${group.name}.`,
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
  const proof = data.cases.find((c) => c.id === g.case_study);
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
  const signalRows = [
    ["pos", "Point of sale", label(g.pos)],
    ["reservations", "Reservations", label(g.reservations)],
    [
      "private_dining",
      "Private dining",
      g.private_dining ? "Detected" : "No signal",
    ],
    ["loyalty", "Loyalty program", label(g.loyalty)],
    ["locations_page", "Locations", g.venues + " venues in scope"],
    ["pay_at_table", "Other pay-at-table", label(g.competitor)],
    [
      "events",
      "Events & group service",
      g.signals.some((s) => s.type === "events" || s.type === "large_party")
        ? "Detected"
        : "No signal",
    ],
    [
      "brunch",
      "Brunch / bar program",
      g.signals.some((s) => s.type === "brunch" || s.type === "bar_program")
        ? "Detected"
        : "No signal",
    ],
  ];
  const body = `Hello to the operations team at ${g.name},\n\nYour ${g.private_dining ? "private dining program" : "full-service format"} looks like a natural place to explore simpler bill splitting and checkout. sunday connects to the restaurant’s existing point of sale and lets guests pay at the table.\n\nWould a conversation about the guest experience be useful?`;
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
            ? "Explore this fictional restaurant group to see how locations, scores, website evidence, and email drafts appear in a profile."
            : `Review the restaurant locations and website evidence collected for ${g.name} in ${g.cities.join(", ")}. Use its score and any available email draft to decide whether to contact the group.`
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
            ["proof", "Customer example"],
            ["outreach", "Email draft and call opener"],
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
              {signalRows.map(([type, title, value]) => {
                const s = g.signals.find((x) => x.type === type);
                return (
                  <div className="signal-card" key={type}>
                    <div className="eyebrow">{title}</div>
                    <h3>{value}</h3>
                    <p>
                      {s?.snippet ||
                        "No direct website evidence is available for this feature."}
                    </p>
                    {s && <SourceLink url={s.url} />}
                  </div>
                );
              })}
            </div>
            <p>
              POS means point of sale: the restaurant’s till and order system. A
              website link suggests a vendor relationship; it does not confirm
              the installation.
            </p>
          </section>
          <section className="article-section" id="score">
            <h2>Why this score?</h2>
            <p>The score combines operational fit (60%) and sales opportunity (40%), then applies the competitor adjustment and any local customer proof bonus. Missing website evidence does not establish that a feature is absent.</p>
            <div className="score-breakdown">
              {[
                ["Fit", g.fit, data.scoring.fit],
                ["Opportunity", g.opportunity, data.scoring.opportunity],
              ].map(([title, value, weights]) => (
                <div className="score-component" key={title as string}>
                  <div>
                    <b>{title as string}</b>
                    <strong>{(value as number) ?? "—"}</strong>
                  </div>
                  <div className="detail-list">
                    {Object.entries(weights as Record<string, number>).map(
                      ([name, weight]) => (
                        <div key={name}>
                          <span>{label(name)}</span>
                          <b>{weight * 100}%</b>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="formula">
              (0.6 × {g.fit} + 0.4 × {g.opportunity}) ×{" "}
              {g.competition_mult ?? 1} + {g.proof_bonus ?? 0} = {g.total}
            </div>
            <p>
              Qualification starts at {data.scoring.threshold}. A detected
              competitor reduces the combined score. All customer matches are
              excluded before ranking.
            </p>
          </section>
          <section className="article-section" id="venues">
            <h2>Restaurant locations in the collected data</h2>
            <p>
              {groupingReasons[g.method] ||
                "The grouping method has not been described."}
            </p>
            {g.venue_rows?.length ? (
              <div className="detail-list">
                {g.venue_rows.map((v) => (
                  <div key={v.id}>
                    <span>{v.name}</span>
                    <SourceLink url={v.website} />
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="Venue-level sources are not in this preview">
                The illustrative count is a scoring fixture. It does not
                represent real locations or an open-data extract.
              </Empty>
            )}
          </section>
          <section className="article-section" id="proof">
            <h2>A related sunday customer example</h2>
            {proof ? (
              <div className="proof-card">
                <div className="eyebrow">CASE STUDY · {proof.city}</div>
                <h3>{proof.name}</h3>
                <blockquote>{proof.fact}</blockquote>
                <p>
                  Published claim supplied in the project spec; not
                  independently reverified in this build. This is context, not a
                  promised result.
                </p>
                <div className="profile-badges">
                  {g.proof_reasons.map((r) => (
                    <Pill tone="pink" key={r}>
                      {r}
                    </Pill>
                  ))}
                </div>
                <div style={{ marginTop: 20 }}>
                  <SourceLink url={proof.url}>Read the case study</SourceLink>
                </div>
              </div>
            ) : (
              <Empty title="No case study matched yet" />
            )}
          </section>
          <section className="article-section" id="outreach">
            <h2>Email draft and call opener</h2>
            {g.outreach?.guard_passed ? (
              <div className="outreach-draft">
                <div className="outreach-top">
                  <Pill tone="pink">AI-drafted from the evidence above</Pill>
                  <CopyButton text={g.outreach.email_body} />
                </div>
                <h4>{g.outreach.email_subject}</h4>
                <p>{g.outreach.email_body}</p>
                <div className="call-opener">
                  <span className="eyebrow">CALL OPENER</span>
                  <p>{g.outreach.call_opener}</p>
                </div>
              </div>
            ) : data._mock ? (
              <div className="outreach-draft">
                <div className="outreach-top">
                  <Pill tone="pink">
                    Illustrative template · not AI generated
                  </Pill>
                  <CopyButton text={body} />
                </div>
                <h4>A simpler checkout for {g.name}</h4>
                <p>{body}</p>
                <div className="call-opener">
                  <span className="eyebrow">CALL OPENER</span>
                  <p style={{ marginTop: 12 }}>
                    I’m calling about the guest checkout experience. Who on the
                    operations team looks after that?
                  </p>
                </div>
              </div>
            ) : (
              <Empty title="No approved outreach draft">
                Generate a draft locally, validate every claim against the
                evidence, and review before export.
              </Empty>
            )}
            <p>
              Outreach is addressed to the operations team. No individual
              contact information is collected.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
