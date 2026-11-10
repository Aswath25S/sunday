# Final software and presentation review — 10 November 2026

The final static build passes desktop and phone checks. Changes are uncommitted; no GitHub push or deployment was performed.

## Corrections

- Shared page edges, responsive navigation, filter controls, disclosures, tour controls and section navigation were checked across all eight main pages and representative detail pages.
- Company profiles now reuse Digest’s progressive news feed instead of displaying the entire archive immediately. Every announcement remains accessible.
- The optional homepage tour invitation sits in the page flow and no longer covers the shortlist action.
- Wide query results keep readable text columns and scroll within their results region on phones. Profile metric values align when captions wrap; counts share grouped formatting.
- Competitor cards fit intermediate widths, including 950px. SpotOn and Eats365 use official vector wordmarks; all 13 directory logos load.
- Map errors immediately explain the list fallback. Patched MapLibre 6.17.0 is served as same-origin native modules, including its worker/shared module and licence, avoiding webpack’s build-machine URL substitution. Prebuild and predev prepare those assets.

## Verification and limits

- Production static build and TypeScript checks pass. Export scan detects no supplied credentials, local paths, model endpoints or application API routes.
- All 1,293 exported HTML routes respond successfully. This is an HTTP delivery check, not a browser interaction review of every detail page.
- 56 unit tests, 141 pipeline tests, 35 Chromium interaction/accessibility tests and eight WebKit checks pass. The two exhaustive per-profile browser sweeps were excluded from this final focused run; route delivery and representative templates were checked separately.
- Responsive sweep: 96 checks across 12 routes at 360, 430, 650, 700, 768, 950, 1024 and 1920px, with no page errors or document overflow. Full UI audit covers 12 routes at 375/1440px.
- Phone browser checks use touch/mobile emulation, including WebKit: navigation, Custom-date visible news, incremental loading, local browser SQL, map markers/profile links and map-failure fallback. They do not replace testing every physical phone. Map rendering tests use a deterministic style fixture, not a guarantee of remote tile-provider availability.
- Independent delegated baseline review covered all 144 audit screenshots via labelled contact sheets, with original-size inspection of suspected defects: four medium and two low corrections, all addressed. Builder final verification inspected corrected homepage, phone tour, phone query results, profile metrics, news loading and the 950px directory captures. The independent reviewer did not complete a second resolution review.
- Final full audit: **0 high / 6 medium / 51 low raw flags**. Remaining medium flags are semantic measurement false positives: unlike control roles counted together, a source-name glyph, intentional numeric/text header alignment, mobile card alignment and checkbox visuals inside larger clickable labels. Dispositions and historical review evidence are in [ui-review.md](ui-review.md). No confirmed high or medium item remains from this review. Existing low scale measurements do not constitute a newly approved theme redesign.
- Final dependency audit reports zero vulnerabilities. This is the installed dependency advisory check at review time.

An initial final-preview run lost its local static server and produced connection failures; the server was restarted and the final successful checks repeated. No data collection, news backfill or model generation was performed during this review. Software QA does not satisfy outstanding human classification, grouping, detector, editorial or cold-reader acceptance in [MILESTONES.md](MILESTONES.md).

## Vercel Web Analytics

The official SDK is mounted once for Vercel builds. Only pageviews are permitted; query strings and fragments are stripped. No custom click, form or SQL-text events are configured. An enabled production build and local stub test verified SDK loading, sanitisation and client navigation. Dashboard receipt has not been verified.

Import the GitHub repository with Root Directory **web**, enable **Analytics** in the Vercel project, then deploy/redeploy and check actual dashboard receipt. No analytics key is required. Detailed instructions and official references: [VERCEL.md](VERCEL.md).

## Reusable learning

The polish-agent rules, reviewer workflow, learning workflow, catalogue and Sunday evidence notes were updated with company-agnostic feedback from the project history and current changes. Existing rule IDs were refined rather than duplicated: 57 unique IDs remain. Learning covers hierarchy, concrete descriptions, useful mobile width, visible filter results, progressive disclosure, non-obscuring prompts, wrapped metric alignment, consistent counts, identity asset quality and complete interaction states. Product removals, scoring decisions, exact copy and theme values were excluded.

The audit runner now distinguishes browser-cancelled HEAD requests from actual failed GET/asset requests and HTTP errors; three regression tests pass. Its remaining semantic-family measurement limitations are documented. No mining cursor was advanced and pending feedback was not represented as committed evidence. Sunday’s managed rules match the canonical polish-agent rules.
