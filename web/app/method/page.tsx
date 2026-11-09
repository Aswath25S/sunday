import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { data, label, dateLabel } from "@/lib/data";
import { PageHeading, Empty, Pill, SourceLink } from "@/components/ui";
export const metadata = {
  title: "How the data and scores work",
  description:
    "Review data sources, restaurant grouping and scoring, collection coverage, costs, and checks still needed.",
};
export default function Page() {
  const sources = [
    [
      "Overture Maps",
      "Places / venue enumeration",
      "CDLA-Permissive-2.0 and per-source terms",
      "https://docs.overturemaps.org/attribution/",
    ],
    [
      "Foursquare OS Places",
      "Secondary venue source / independent cross-check",
      "Apache 2.0; licence and notice files required with imported data",
      "https://docs.foursquare.com/data-products/docs/access-fsq-os-places",
    ],
    [
      "US Census CBP",
      "Metro full-service establishments",
      "US public data; NAICS 722511",
      "https://www.census.gov/programs-surveys/cbp.html",
    ],
    [
      "Restaurant websites",
      "Short operational evidence snippets",
      "Source links; snippets ≤ 20 words; robots respected",
      null,
    ],
    [
      "OpenFreeMap / OpenStreetMap",
      "Map tiles and map data",
      "© OpenStreetMap contributors / ODbL",
      "https://openfreemap.org/",
    ],
    [
      "sunday public case studies",
      "Customer exclusion and context",
      "Source-linked published claims; supplied in the spec",
      "https://sundayapp.com/digital-bill/",
    ],
  ];
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="METHOD & SOURCES"
        title="How the data and scores work"
        description="See where the restaurant and competitor data comes from, how restaurant groups are matched and scored, and what still needs checking. Review the source links, collection coverage, costs, and known limitations."
      />
      <div className="article-layout">
        <nav className="toc" aria-label="In this page">
          <div className="eyebrow">IN THIS PAGE</div>
          {[
            ["pipeline", "The pipeline"],
            ["sources", "Data sources"],
            ["scoring", "Scoring"],
            ["validation", "Validation"],
            ["customers", "Customer checks"],
            ["cost", "Build cost"],
            ["limits", "Known limits"],
          ].map(([id, title]) => (
            <a href={"#" + id} key={id}>
              {title}
            </a>
          ))}
        </nav>
        <div className="article-body">
          <section className="article-section" id="pipeline">
            <h2>How the data is collected</h2>
            <div
              className="pipeline-flow"
              aria-label="Pipeline: Find, Classify, Read, Group, Customer check, Score, Draft, Watch, Digest"
            >
              {[
                "Find",
                "Classify",
                "Read websites",
                "Group",
                "Check customers",
                "Score",
                "Draft",
                "Watch",
                "Digest",
              ].map((s, i) => (
                <span style={{ display: "contents" }} key={s}>
                  <span className="pipeline-node">{s}</span>
                  {i < 8 && <ArrowRight size={12} color="#aaa" />}
                </span>
              ))}
            </div>
            <p>
              The Python pipeline collects public data locally. Shared SQL
              exports JSON and Parquet. This site serves static files; SQL runs
              in the visitor’s browser, and AI generation stays in the local
              pipeline.
            </p>
            <div className="build-status">
              <h3>
                {data._mock
                  ? "Current state: illustrative preview"
                  : "Current state: collected research snapshot"}
              </h3>
              <p>
                Overture and Foursquare venue extracts, Census counts and a multi-venue
                domain scan have been collected. SQL questions and competitor summaries were prepared locally.
                Classification and grouping still need human review. Shared-domain
                signals are group-level evidence; they are not confirmed at every
                location. Competitor collection covers accessible primary sources
                and is not an exhaustive news archive.
              </p>
            </div>
            {data.collection?.domains_attempted ? <p>
              Website coverage: {data.collection.domains_fetched.toLocaleString()} of {data.collection.domains_attempted.toLocaleString()} attempted multi-venue domains returned pages.
              Those shared sites represent {data.collection.venues_fetched.toLocaleString()} of {data.collection.venues_with_website.toLocaleString()} open-data candidates with websites.
              This does not meet the full-study requirement to fetch 70% of all venues with websites.
            </p> : null}
          </section>
          <section className="article-section" id="sources">
            <h2>Data sources and licences</h2>
            <div className="table-scroll">
              <table className="source-table">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Use</th>
                    <th>Licence / treatment</th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map(([name, use, licence, url]) => (
                    <tr key={name!}>
                      <td>
                        {url ? (
                          <a href={url} target="_blank" rel="noreferrer">
                            {name} <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        ) : (
                          name
                        )}
                        <small>
                          {data._mock
                            ? "Not collected for this preview"
                            : name === "Overture Maps"
                              ? "Collected Nov 2, 2026; source version Oct 2026"
                              : name === "Restaurant websites"
                                ? "Multi-venue shared-domain scan; Nov 3, 2026"
                                : name === "Foursquare OS Places"
                                  ? "Collected Nov 3, 2026; Iceberg snapshot 4951497680500188670"
                                  : name === "US Census CBP"
                                    ? "2023 official CBP bulk file; NAICS 722511"
                                    : name === "sunday public case studies"
                                      ? "Unverified seeds supplied in the spec"
                                      : "Live public map tiles"}
                        </small>
                      </td>
                      <td>{use}</td>
                      <td>{licence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              © Overture Maps Foundation, overturemaps.org. Per-source licences
              still apply, including the licences of datasets incorporated into
              Overture records.
            </p>
            <p>
              Foursquare OS Places © Foursquare Labs, Inc. Distributed under
              <a href="/licenses/Apache-2.0.txt"> Apache License 2.0</a>;
              <a href="/licenses/Foursquare-NOTICE.txt"> full Foursquare notice</a>.
              This build filters, combines and derives fields from the original data.
              Overture release: 2026-10-21.0. Original provider IDs are retained in the venue view.
            </p>
            <p>
              Overture is the primary venue source. Foursquare OS Places is the
              secondary source for filling gaps and cross-checking
              records, matched by source ID, name, domain and proximity. Restaurant
              websites supply operational evidence; Census supplies market-size
              denominators when available.
            </p>
            <p>
              Scan areas use configured city-core bounding boxes, while Census
              describes entire metros. Those denominators are deliberately
              labelled separately. Unknown market counts display “—”.
            </p>
          </section>
          <section className="article-section" id="scoring">
            <h2>How restaurant groups are scored</h2>
            <div className="score-breakdown">
              {[
                ["Fit", data.scoring.fit],
                ["Opportunity", data.scoring.opportunity],
              ].map(([name, weights]) => (
                <div className="score-component" key={name as string}>
                  <div>
                    <b>{name as string}</b>
                    <Pill tone="pink">0–100</Pill>
                  </div>
                  <div className="detail-list">
                    {Object.entries(weights as Record<string, number>).map(
                      ([k, v]) => (
                        <div key={k}>
                          <span>{label(k)}</span>
                          <b>{v * 100}%</b>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="formula">
              Total = (0.6 × Fit + 0.4 × Opportunity)
              <br /> × competition multiplier + local proof bonus
            </div>
            <p>
              Competition multiplier: {data.scoring.competition_multiplier} when
              another pay-at-table product is detected; otherwise 1. Local proof
              bonus: +{data.scoring.proof_bonus} only with a confirmed same-city
              customer. Qualified at {data.scoring.threshold} points.
            </p>
            <p>
              Menu prices use the median of the upper 60% of detected prices,
              with at least eight prices required. They are approximate
              main-course proxies, not confirmed spend per head.
            </p>
            <p>
              Estimated subscription ARR uses observed venues × the supplied
              monthly list price × 12. It excludes payment revenue. Pricing
              supplied in the spec has not been reverified in this build.
            </p>
          </section>
          <section className="article-section" id="validation">
            <h2>Data checks and accuracy</h2>
            <div className="signal-grid">
              <Empty title="Detector evaluation pending">
                A human-labelled sample is required. Precision and recall are
                not reported until those labels exist.
              </Empty>
              <div className="inline-note"><b>Customer backtest:</b> {data.backtest ? `${data.backtest.n_customers} public-seed groups; median fit percentile ${data.backtest.median_percentile.toFixed(1)}; ${(100 * data.backtest.share_top_quartile).toFixed(0)}% in the top quartile. Weights were not tuned. Scanned-group sample only; this does not establish field accuracy.` : "No measured observations yet."}</div>
            </div>
            <p>
              Pattern fixtures and logic tests check code behaviour. They do not
              establish real-world accuracy. Sample 100 scanned venues locally,
              label their websites, then score the detector.
            </p>
          </section>
          <section className="article-section" id="customers">
            <h2>Checking for existing sunday customers</h2>
            <p>
              Customer matching checks group, venue and brand names against
              public seeds, then website links to sunday, then Aloha
              Pay-At-Table. The strongest result propagates to the entire group.
              Confirmed, likely and possible matches are all excluded.
            </p>
            <p>
              Publicly named customers are an incomplete list, and QR codes
              often live on tables rather than websites. Some apparent prospects
              may already be customers. sunday’s CRM is the final check.
            </p>
            {data.excluded.length ? (
              <div className="detail-list">
                {data.excluded.map((g) => (
                  <div key={g.id}>
                    <b>{g.name}</b>
                    <span>{g.customer_match?.reason || g.customer_status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No collected customer matches yet">
                The public customer seed is included locally; matching results
                require collected venue data.
              </Empty>
            )}
          </section>
          <section className="article-section" id="cost">
            <h2>Build cost and hosting</h2>
            <div
              className="profile-stat-grid"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <div>
                <div className="eyebrow">AI COST + PENDING RESERVATIONS</div>
                <b>${data.spend_usd.toFixed(2)}</b>
              </div>
              <div>
                <div className="eyebrow">PIPELINE STOP</div>
                <b>$9.00</b>
              </div>
            </div>
            <p>
              Every paid call reserves a conservative upper bound before execution.
              The ledger then records token-based cost at verified model prices.
              This is a local estimate, not a billing invoice. GPT-5.4 mini and
              nano run only during the build; dry runs make no calls.
            </p>
            <p>
              The live site has no model keys, API routes, server database or
              scheduled jobs. DuckDB workers and WebAssembly are bundled locally
              and load only when needed.
            </p>
          </section>
          <section className="limits" id="limits">
            <h2>Data limitations</h2>
            <ul>
              {[
                "Open data does not cover every restaurant.",
                "Not every restaurant has a website.",
                "Website signals can be stale or wrong.",
                "Menu price levels are approximate.",
                "Domain-based grouping can be wrong.",
                "Some prospects may already be sunday customers.",
                "Competitor coverage depends on published sources.",
                "No internal sunday data is used.",
                "A snapshot cannot show continuous change.",
                "A score does not establish sales intent.",
              ].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
