import Link from "next/link";
import { PageHeading, Button } from "@/components/ui";
export const metadata = { title: "About the project" };
export default function Page() {
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="ABOUT TABLE RADAR"
        title="Public signals. Better conversations."
        description="An independent project exploring what thoughtful data work could look like for restaurant payments."
      />
      <article className="about-card">
        <h2>Built around a useful question.</h2>
        <p>
          Which restaurant groups look like a natural fit for sunday, and what
          is changing in the market around them?
        </p>
        <p>
          Table Radar brings the evidence into the workflow: find venues in open
          data, read how they operate, check for existing customers, and make
          the ranking easy to inspect. Competitor context sits alongside it, so
          a sales priority can be understood in the wider market.
        </p>
        <p>
          This build is a local, static product with a preliminary real-data
          snapshot. Venue records come from Overture Maps and Foursquare OS Places, operational signals
          from a bounded website sample, and competitor events from
          primary-source announcements. Complete collection, human evaluation
          and review are still required before sales use.
        </p>
        <Button href="/method/">See how it works</Button>
        <div className="about-note">
          <div className="eyebrow">INDEPENDENT DEMO</div>
          <p style={{ marginTop: 15 }}>
            Built for the Founder’s Associate, Data & AI application at sunday.
            Not affiliated with or endorsed by sunday. Built from public, openly
            licensed data. No sunday brand assets or internal data are used.
          </p>
          <p>The builder’s name and public links have not been configured.</p>
        </div>
      </article>
    </div>
  );
}
