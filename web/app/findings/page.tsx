import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { data, money } from "@/lib/data";
import { PageHeading, Pill } from "@/components/ui";
export const metadata = {
  title: "What the data suggests",
  description:
    "Read observations from the collected restaurant and competitor data and review suggested next steps with supporting calculations.",
};
export default function Page() {
  const top = data.groups.filter((g) => g.qualified)[0];
  const toastQualified = data.groups.filter(
    (g) => g.qualified && g.pos === "toast",
  ).length;
  const toastEvent = data.events.find(
    (e) => e.id === "toast-2026-fall-release",
  );
  const qualified = data.groups.filter((g) => g.qualified);
  const baires = data.groups.find((g) => g.name === "Baires Grill");
  const findings = data.findings?.length ? data.findings : data._mock
    ? [
        {
          title: "Start with the operation, not the postcode.",
          text: "Group scale and an integrated POS create a starting point. Private dining and loyalty add a specific operational reason to talk. A group’s city alone is not enough.",
          href: "/prospects/?private=1&loyalty=1",
          sql: "prospects",
          link: "Explore the fit signals",
        },
        {
          title: "One score should open a question.",
          text: "Fit and opportunity are separate components. A high score is a prioritisation tool, not proof of demand. Click “Why?” to inspect the weights and raw features.",
          href: "/method/#scoring",
          sql: "prospects",
          link: "Inspect the scoring model",
        },
        {
          title: "Unknown is a useful answer.",
          text: "A missing POS or pay-at-table signal may reflect a website, rather than the restaurant’s setup. Keep the gap visible and validate it in the first conversation.",
          href: "/ask/?question=q20",
          sql: "prospects",
          link: "See the evidence gaps",
        },
        {
          title: "Keep partnerships and competition in view.",
          text: "A POS integration can be useful distribution and still overlap with sunday’s product. Review the workflow and source of each move, rather than treating a company as only a partner or a rival.",
          href: "/competitors/?category=partner_and_rival",
          sql: "competitors",
          link: "Explore the landscape",
        },
        {
          title: "Check the CRM before the first email.",
          text: "Public customer names cover only a portion of sunday’s customer base. Exclude every detected match and use internal customer records to settle the remaining uncertainty.",
          href: "/method/#customers",
          sql: "prospects",
          link: "Understand customer exclusion",
        },
      ]
    : [
        {
          title: `${qualified.length} groups clear the first filter.`,
          text: `These groups meet the configured 60-point threshold in a bounded domain sample. ${top?.name || "The highest-ranked group"} ranks first at ${top?.total ?? "—"}, with ${top?.venues ?? "—"} observed venues. This is a provisional shortlist, not a validated market estimate.`,
          href: "/prospects/",
          sql: "qualified",
          link: "Inspect the shortlist",
        },
        {
          title: `${toastQualified} qualified groups show a Toast link.`,
          text: "A publicly listed POS integration gives the first conversation an operational starting point. Website links do not confirm an installation at every venue; validate the setup before outreach.",
          href: "/prospects/?pos=toast",
          sql: "prospects",
          link: "Explore the Toast signals",
        },
        ...(baires?.private_dining && baires.reservations === "opentable"
          ? [
              {
                title: "Private dining gives Baires a concrete use case.",
                text: "The sampled Baires Grill website includes private dining and OpenTable signals. Its observed venues span New York and Miami. Group dining is a reason to investigate bill splitting and checkout, not proof of demand.",
                href:
                  "/prospects/" +
                  (data.groups.find((g) => g.name === "Baires Grill")?.slug ||
                    "") +
                  "/",
                sql: "prospects",
                link: "Read the source evidence",
              },
            ]
          : []),
        ...(toastEvent
          ? [
              {
                title: "Toast is connecting reservations and checkout.",
                text: "Toast’s October 6 fall announcement includes a workflow where guests save a payment method at booking and pay automatically after the meal. The overlap with guest checkout deserves a product-level comparison.",
                href: "/competitors/toast/",
                sql: "events",
                link: "Read the source-linked event",
              },
            ]
          : []),
        {
          title: "The gaps belong in the findings, too.",
          text: "The website crawl is a bounded sample, not complete coverage. Census denominators come from the 2023 metro file, while scan boxes cover city cores. Detector accuracy still needs human labels. Do not extrapolate the subscription figures to entire cities.",
          href: "/method/",
          sql: "cities",
          link: "See coverage and limits",
        },
      ];
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="FINDINGS & NEXT STEPS"
        title="What the data suggests"
        description={
          data._mock
            ? "Explore example observations and a suggested action plan for this fictional preview. Real market findings require collected and reviewed data."
            : "Read the main observations from the collected restaurant and competitor data, with links to the supporting data and calculations. Use the suggested next steps to decide what to investigate further."
        }
      />
      <div className="article-layout">
        <nav className="toc" aria-label="In this page">
          <div className="eyebrow">IN THIS PAGE</div>
          <a href="#takeaways">The takeaways</a>
          <a href="#first-month">First 30 days</a>
          <a href="/method/">Method & limits <ArrowUpRight size={14} aria-hidden="true" /></a>
        </nav>
        <div className="article-body">
          <section id="takeaways">
            {data._mock && (
              <div className="build-status" style={{ marginTop: 0 }}>
                <h3>A product preview, with honest boundaries.</h3>
                <p>
                  The groups and events in this build are fictional examples. No
                  market yield, customer demand, detector accuracy or competitor
                  move is claimed as a real finding.
                </p>
              </div>
            )}
            {findings.map((f, i) => (
              <article className="finding-card" key={f.title}>
                <div className="finding-num">
                  0{i + 1} /{" "}
                  {data._mock ? "WORKING HYPOTHESIS" : "PRELIMINARY FINDING"}
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <div className="finding-links">
                  <Link className="source-link" href={f.href}>
                    {f.link}
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
          <section className="first-days" id="first-month">
            <div className="eyebrow">FROM A DEMO TO A WORKFLOW</div>
            <h2>First 30 days at sunday.</h2>
            {[
              [
                "DAYS 01—07",
                "Listen and validate.",
                "Meet sales and operations. Check the shortlist against the CRM. Review the evidence with people who know the restaurant floor.",
              ],
              [
                "DAYS 08—14",
                "Test the first conversations.",
                "Take a small, verified shortlist to the team. Compare operational signals with actual sales outcomes and capture the misses.",
              ],
              [
                "DAYS 15—21",
                "Make the model earn its place.",
                "Review detector errors and grouping decisions. Adjust the rules once with documented evidence, then validate on a fresh sample.",
              ],
              [
                "DAYS 22—30",
                "Build the repeatable handoff.",
                "Turn useful evidence into an easy sales handoff. Decide what should become a maintained workflow after the one-off snapshot.",
              ],
            ].map(([days, title, text]) => (
              <div className="action-step" key={days}>
                <span>{days}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
