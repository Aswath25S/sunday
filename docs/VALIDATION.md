# Verification — 3 November 2026

> Historical record of the November 3 build. Email drafts and call openers were retired on November 9 and removed from public exports and generation. Historical spend and checks below are retained as evidence; current scope is in MILESTONES.md.

- Production: Next.js static export succeeds; 1,292 application routes plus not-found output. TypeScript checks pass during the production build.
- Python: **130 tests passed**, including classification, spatial/source-ID conflation, grouping, customer propagation, vendor detection, HTML/PDF prices, scoring, unique-group expansion counts, digest references, entrant approvals, page diffs, budget reservation/settlement, no-network dry runs and public-export privacy.
- Browser SQL: **49 Vitest checks passed**, including all 25 generated questions and read-only/injection guards. Generated queries also execute against the actual exported DuckDB views.
- Browser: **8 Playwright tests passed**. Every application route renders at 375px and 1440px without document overflow or uncaught page errors. Search/filter state, score/source dialogs, static-only SQL, custom dates, historical digests, generated outreach and the six-step tour pass.
- SQL network boundary: browser queries pass with all non-localhost requests blocked. Worker, WebAssembly, matching Parquet extensions and data are served from the same static site. Cold startup on this laptop is approximately one second; performance on other devices is not established.
- Accessibility: Axe WCAG A/AA representative checks pass. Local mobile Lighthouse: **Performance 100, Accessibility 100** after reducing the shared listing-data bundle from 3.5 MB to 1.1 MB. This audit measures local Home, not every page or a public deployment.
- Visual QA: desktop and mobile full-page Home screenshots inspected. Static export checked for each supplied secret as well as model-key patterns, local paths, model endpoints and app API routes; no matches.
- Paid generation: 60 final outreach drafts pass guards; 25 generated SQL questions execute; all 68 digest periods are exported with valid event references. Initial rejected drafts remain private. Exact token-based estimates and unresolved conservative reservations appear in BUILD_REPORT.md.
- Entrants: 91 free-source records examined; six private candidates await human approval. None was silently promoted into the public directory.

These are software checks, not human labels or proof of restaurant coverage, correct group membership, detector field accuracy, sales intent or exhaustive competitor coverage. The required human checks and unverified hosting/billing criteria remain in MILESTONES.md. No public deployment is claimed while Vercel sign-in is pending.
