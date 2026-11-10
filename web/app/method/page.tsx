import { TableOfContents } from "@/components/table-of-contents";
import { ArrowUpRight } from "lucide-react";
import { PipelineTable } from "@/components/pipeline-table";
import { scoreFeatureName } from "@/lib/prospect-details";
import { data } from "@/lib/data";
import { PageHeading, Empty, Pill } from "@/components/ui";
export const metadata = {
  title: "How the data and scores work",
  description:
    "How public restaurant records and website evidence become group rankings and competitor summaries, and what still needs checking.",
};
const customerReasons: Record<string, string> = {
  "Public customer seed name match": "Name matches the supplied public customer list",
  sunday_link: "Restaurant website links to sunday",
  aloha_pay_at_table: "Restaurant website mentions Aloha Pay-At-Table",
  confirmed: "Customer match labelled confirmed; internal records not checked",
  likely: "Likely customer match based on public information",
  possible: "Possible customer match based on public information",
};
export default function Page() {
  const sources = [
    [
      "Overture Maps",
      "Restaurant names, addresses and locations",
      "CDLA-Permissive-2.0 and per-source terms",
      "https://docs.overturemaps.org/attribution/",
    ],
    [
      "Foursquare OS Places",
      "Additional restaurant records and checks against Overture",
      "Apache 2.0; licence and notice files required with imported data",
      "https://docs.foursquare.com/data-products/docs/access-fsq-os-places",
    ],
    [
      "US Census CBP",
      "Sit-down restaurant counts for the wider metro area",
      "US public data; NAICS 722511",
      "https://www.census.gov/programs-surveys/cbp.html",
    ],
    [
      "Restaurant websites",
      "Clues about software, services and menu prices",
      "Source links; excerpts of up to 20 words; website crawling rules respected",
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
      "Public customer examples for research and customer checks",
      "Linked customer examples supplied with the project",
      "https://sundayapp.com/digital-bill/",
    ],
  ];
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="METHOD & SOURCES"
        title="How the data and scores work"
        description="Table Radar combines public restaurant records, clues from restaurant websites and competitor announcements. This page explains how they become group rankings and news summaries, and where the results still need checking."
      />
      <div className="article-layout">
        <TableOfContents items={[
          {id:"pipeline",label:"The pipeline"},{id:"sources",label:"Data sources"},{id:"scoring",label:"Scoring"},
          {id:"validation",label:"Validation"},{id:"customers",label:"Customer checks"},{id:"limits",label:"Known limits"}
        ]} />
        <div className="article-body">
          <section className="article-section" id="pipeline">
            <h2>How the data becomes restaurant rankings and news</h2>
            <p>The restaurant path finds locations, connects them into groups and ranks them for research. The news path collects competitor announcements and prepares summaries. Each row explains one step and the limits of its results.</p>
            <PipelineTable />
            <p>
              Collection and AI summaries are prepared before the website is published.
              The site reads those saved results. On Ask, prepared questions and custom
              SQL queries run in the reader’s browser against the collected data.
            </p>
            {data.collection?.domains_attempted ? <p>
              Website coverage: pages were collected from {data.collection.domains_fetched.toLocaleString()} of {data.collection.domains_attempted.toLocaleString()} websites checked in the shared-website sample.
              The collected websites are linked to {data.collection.venues_fetched.toLocaleString()} restaurant records; {data.collection.venues_with_website.toLocaleString()} records in the full dataset have a website.
              Several locations can share one site. This is a partial sample and falls short of the project’s target to fetch websites for 70% of restaurant records with a website.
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
                                ? "Shared websites for multiple locations; Nov 3, 2026"
                                : name === "Foursquare OS Places"
                                  ? "Collected Nov 3, 2026; source snapshot recorded in the project files"
                                  : name === "US Census CBP"
                                    ? "2023 US business counts; sit-down restaurants (NAICS 722511)"
                                    : name === "sunday public case studies"
                                      ? "Customer examples supplied with the project; not independently verified"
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
              Overture provides the starting list of locations. Foursquare adds
              records and helps check for duplicates. Records are compared using
              their provider IDs, names, websites and distance from one another.
              Restaurant websites provide clues about how each business operates.
            </p>
            <p>
              The restaurant sample covers selected city-centre areas. Census
              counts cover the wider metropolitan areas, including surrounding
              communities. The two counts describe different areas and should not
              be treated as a like-for-like coverage measure. A missing Census count
              is shown as “—”, not zero.
            </p>
          </section>
          <section className="article-section" id="scoring">
            <h2>How restaurant groups are scored</h2>
            <p>Each group has two scores out of 100. Fit measures how closely its recorded characteristics match the restaurant profile used in this project. Opportunity measures services and software that may make sunday relevant. The calculation uses fixed rules, not an AI prediction of sales.</p>
            <div className="score-breakdown">
              {[
                { name: "Fit", weights: data.scoring.fit, description: "Location count, menu price level, sit-down format and point-of-sale software (the system used to take orders and manage bills)." },
                { name: "Opportunity", weights: data.scoring.opportunity, description: "Private dining or group events, loyalty and reservation software, brunch or bar service, and locations in several cities." },
              ].map(({name, weights, description}) => (
                <div className="score-component" key={name}>
                  <div>
                    <b>{name}</b>
                    <Pill tone="pink">0–100</Pill>
                  </div>
                  <p>{description}</p>
                  <div className="detail-list">
                    {Object.entries(weights).map(
                      ([k, v]) => (
                        <div key={k}>
                          <span>{scoreFeatureName(k)}</span>
                          <b>{v * 100}%</b>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p>If menu prices or point-of-sale software are unknown, the rules use default values. A service not found on a website may score zero even if the restaurant offers it.</p>
            <p>The percentages above show how much each factor contributes to its score. The final ranking combines {data.scoring.blend.fit * 100}% Fit and {data.scoring.blend.opportunity * 100}% Opportunity, with the adjustments below.</p>
            <div className="formula">
              Total = ({data.scoring.blend.fit} × Fit + {data.scoring.blend.opportunity} × Opportunity)
              <br /> × existing-product adjustment + same-city customer bonus
            </div>
            <p>
              If another pay-at-table product is detected, the combined score is
              multiplied by {data.scoring.competition_multiplier}, keeping {data.scoring.competition_multiplier * 100}% of its value. Otherwise it stays unchanged.
              A customer match classified as confirmed in the same city adds {data.scoring.proof_bonus} points.
              Groups scoring at least {data.scoring.threshold} are labelled “Qualified”: a starting point for closer research, not a confirmed sales opportunity.
            </p>
            <p>
              The menu price estimate needs at least eight detected prices. It
              drops the cheapest 40% and takes the middle price of the remaining
              values, to reduce the influence of cheaper items such as sides.
              This estimates a main-course price level, not the total amount a guest spends.
            </p>
            <p>
              Estimated annual subscription revenue is the number of observed
              locations × the supplied monthly subscription price × 12 months.
              It excludes payment-processing revenue and does not predict what a
              group would buy. The supplied prices have not been reverified.
            </p>
          </section>
          <section className="article-section" id="validation">
            <h2>Data checks and accuracy</h2>
            <p>Website signals still need human review; their accuracy has not yet been measured.</p>
            <div className="inline-note"><b>Check against public customer examples.</b> {data.backtest ? <>The Fit scores of {data.backtest.n_customers} groups matched to the project’s public customer list were compared with the sampled groups. The middle customer example ranks as high as or higher than {data.backtest.median_percentile.toFixed(1)}% of the sample; {(100 * data.backtest.share_top_quartile).toFixed(0)}% of the customer examples fall in the highest-scoring quarter. The weights were not changed to improve this result. These matches still need verification, and this comparison does not measure the accuracy of website detections.</> : "This comparison has not been measured yet."}</div>
            <p>
              Automated tests check that the code follows its rules. Measuring
              real-world accuracy needs people to check the websites themselves.
              The planned next check is a sample of 100 scanned restaurants,
              comparing the recorded software and services with what a person
              finds, including incorrect detections and missed evidence.
            </p>
          </section>
          <section className="article-section" id="customers">
            <h2>Checking for existing sunday customers</h2>
            <p>
              The project compares group, restaurant and brand names with a
              supplied list of publicly named sunday customers. It also looks for
              links to sunday and references to Aloha Pay-At-Table on restaurant
              websites. A match at one location applies to the group. Matches
              labelled confirmed, likely or possible are all excluded from Prospects.
            </p>
            <p>
              “Confirmed” is a matching label in this dataset, not a check
              against sunday’s internal records. Public customer lists are
              incomplete, and restaurants may use table QR codes without mentioning
              them online. Some listed prospects may therefore already be customers.
              sunday’s customer records would be the final check.
            </p>
            {data.excluded.length ? (
              <div className="detail-list">
                {data.excluded.map((g) => (
                  <div key={g.id}>
                    <b>{g.name}</b>
                    <span>{customerReasons[g.customer_match?.reason || g.customer_status] || g.customer_match?.reason || g.customer_status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No collected customer matches yet">
                Customer matching needs collected restaurant records to compare
                with the supplied public customer list.
              </Empty>
            )}
          </section>
          <section className="limits" id="limits">
            <h2>Data limitations</h2>
            <ul>
              {[
                "Open data does not cover every restaurant.",
                "Not every restaurant has a website.",
                "Website signals can be stale or wrong.",
                "Menu price levels are approximate.",
                "A shared website does not always mean shared ownership.",
                "Some prospects may already be sunday customers.",
                "Competitor coverage depends on published sources.",
                "No internal sunday data is used.",
                "The pages show collected data, not continuous live updates.",
                "A high score does not mean a restaurant wants to buy.",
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
