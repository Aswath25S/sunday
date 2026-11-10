# Build report — 2026-11-03

> Historical record of the November 3 build. Email drafts and call openers were retired on November 9 and removed from public exports and generation. Historical spend and checks below are retained as evidence; current scope is in MILESTONES.md.

> November 9 news refresh: 296 retained announcements and product updates, with all 13 companies checked and 68 digest periods refreshed. Current counts, costs, source review and remaining coverage gaps are in [NEWS_COVERAGE.md](NEWS_COVERAGE.md). The restaurant groups and scores were unchanged.

This is a working static application with collected data, rather than an accepted full research study.

- 1,270 candidate groups; 320 qualify under the configured score.
- 60 generated outreach drafts pass the citation, numeric, vendor and length checks. Failed initial generations remain private and are not published.
- 11 groups excluded by public customer signals; CRM checking is still required.
- 57 source-linked classified/curated competitor announcements; coverage is incomplete.
- Six private entrant candidates await human approval; none is published as approved.
- 25 generated SQL questions, executed against the exported views and accepted by the browser SQL guard.
- 68 precomputed digest periods; 50 generated summaries; empty periods are deterministic.
- Overture release 2026-10-21.0; Foursquare Iceberg snapshot 4951497680500188670.
- Census 2023 CBP NAICS 722511 counts come from the official bulk file, without a key. Metro areas differ from scan boxes.
- Website pages returned for 1,469/2,102 attempted multi-venue domains, representing 8,174/67,612 candidates with websites. This falls short of the full-crawl acceptance threshold.
- Token-based OpenAI estimate $0.7079; unresolved conservative reservations $0.0141; local committed ceiling $0.7220. These are local estimates, not the billing invoice. Hard local stop: $9.

The supplied keys were moved from `.env.example` into ignored, permission-restricted `.env`. No credentials or raw collection files belong in the deployment. Only `web/out/` is published.

Human accuracy labels, 30-record classification checks, 15-group membership checks, independent SQL-library review and two cold-reader tests remain outstanding. The local budget is enforced; an external OpenAI project spending cap has not been verified.
