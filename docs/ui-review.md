# UI review — 9 November 2026, navigation and news simplification

No confirmed high or medium defects in the reviewed scope · 0 high · 0 medium · 4 low.

This is a UI/source review, not research acceptance, editorial review, or a cold-reader study. No application code, commits or pushes were created by this reviewer.

## Evidence and scope

- Read the current UI rules, theme contract, implementation, milestone status and decisions. The review preserves the approved black/white/dark-pink theme, larger type and recorded-data boundaries.
- The full production audit covered 12 routes at 375px and 1440px, including two prospect and two technology-company profiles. Its raw result at 2026-11-10 00:03 UTC was **24 high, 9 medium, 53 low**. All **134** screenshots in `polish-report/screens/` were visually reviewed, desktop first and then mobile, using labelled contact sheets and larger views for changed patterns. Open menus/disclosures were included.
- Final production build and the implementing agent’s 53 unit checks and 23 focused browser checks passed, including six-route Axe checks. Inspected the fresh `final-browser-check.json`: all 24 route/viewport visits returned 200, with no horizontal overflow or page errors; its only failed-request category was 137 cancelled `HEAD fetch net::ERR_ABORTED` checks. These do not establish failed page/asset delivery.
- Also inspected the actual `digest-default`, `digest-period`, `digest-context`, `profile-intro`, `profile-toc` and `landscape` captures in `polish-report/`. The initial mobile TOC capture predates the subsequent sticky-navigation refinement. The final three-route audit (`polish-report/sections/audit.md`, 00:05 UTC) produced raw 6 high / 3 medium / 14 low; all 34 of its screenshots were reviewed. Its high groups are the same cancelled HEAD checks; its three medium flags are the active-link hover refinement retained below as low. Fresh `section-nav-sticky-mobile.png` confirms the active score link remains reachable below the header and the target heading is unobscured; `company-scope-mobile.png` confirms the linked source and verification qualification remain readable.

## Changes checked

- **Score explanation:** “Feature score” distinguishes the stored 0–100 factor from its weight and point contribution. The PLANTA example still yields operational fit 87, blended score 92.2 and final score 95.2 after the stored three-point proof bonus. Unknown inputs and provisional evidence remain explicit; this UI work does not change scoring weights or establish detector accuracy.
- **In-page navigation:** the shared `TableOfContents` serves group profiles, Method and Findings. Source uses animation-frame scroll tracking, `aria-current`, accent plus marker/underline, and horizontal active-link scrolling without rewriting the hash or moving the document vertically. The final narrow-layout refinement keeps the bar below the measured site header and shares the anchor offset.
- **Entity introductions:** group introductions use recorded footprint, cities, vendor/service signals and score rather than only substituting a name. Provider introductions and filter labels describe their differing product scope; linked scope notes explicitly avoid claiming verified sunday partnerships. Existing underlying category/verification fields are not promoted by these presentation labels. The builder checked the linked primary sources; this review checks their presentation and code use, not an independent external fact audit.
- **Digest:** one reading column leads with at most three summary points and initially five source announcements, a shown/total count and labelled expansion actions. Changing period resets the batch. Latest-month and historical-period views remain readable on mobile. Coverage limitations and pending independent editorial review are visible. Secondary context uses one mounted, animated, inert-when-closed Disclosure with reduced-motion handling. Print remains a summary action.
- **Retirement:** Brief route, component and application navigation links are removed by explicit user approval. Earlier approved removal of outreach drafts/call openers and the related case-study section remains intact.
- **Prospect clarity:** structured operation summaries preserve source links and uncertainty instead of presenting crawler fragments as prose. Location rows distinguish same-name records with city, coordinates and map identifiers; exact-identity deduplication does not silently alter scoring counts. About emphasis and the mobile All prospects action remain readable/aligned.

## Audit findings dismissed

- **Network error groups:** cancelled static-server HEAD checks must be assessed separately from document/asset delivery; final route checks below record the actual methods and outcomes.
- **Button variants:** the count combines navigation/action pills, question cards, selectors, whole clickable cards and the skip link. These have different semantic roles; the screenshots do not show nineteen competing variants of one button pattern.
- **Typed `»`:** part of the source-derived group name “Nobu Global » Nobu Restaurants”, not a substituted UI icon. Source entity correction belongs to data review.
- **TOC hover severity:** sampled links were already active and retained clear accent, weight, marker/underline and `aria-current`. The lack of an additional hover distinction is retained below as low rather than a medium usability defect.
- **Table-header alignment:** prospect rank is numeric/right-aligned, while Ask's leading result field can be text/left-aligned. Mobile prospects use labelled cards with intentionally left-aligned values.
- **Checkbox targets:** the 18px visual inputs sit within larger clickable labels; the square alone is not the hit area.
- **Font/spacing/radius caps:** template counts are measurement leads. The theme explicitly retains readable larger typography and leaves some global scales unresolved. SQL monospace alongside the two approved text families is appropriate.

## Fix list by component

### Shared theme roles — low

The contract still leaves parts of spacing, heading, radius and elevation scales unresolved, and existing CSS contains multiple raw values. Seen across Home, directory cards and article pages; audit `font-sizes`, `radii`, `spacing`. Rules B-01/B-05/B-09 and the contract's “Values still to standardise”. Consolidate approved roles centrally before migrating instances; do not shrink user-approved text to satisfy a template count.

### Directory and Findings headings — low

The first directory-card/finding titles are `h3` after the page `h1`, skipping `h2` (`competitors-mobile-01.png`, `findings-mobile-01.png`, and desktop equivalents). Give each collection a meaningful `h2` or adjust card heading levels while retaining the visual scale. Rule B-06; audit `headings`.

### Ask and Prospects native disclosures — low

`web/components/ask.tsx` schema details and `web/components/prospects.tsx` unscored-group details still use native `<details>`. Digest now has the shared animated Disclosure, but these older instances still jump open/closed. Reuse the shared pattern with inert closed content and reduced-motion behavior. Rules R-01/R-02.

### Shared TableOfContents active hover — low

Already-active links keep the same presentation on hover (`findings-desktop-01.png`, `method-desktop-06.png`, profile desktop captures). Their current-section state is clear, but B-16 literally calls for a visible hover change. Add a token-consistent shared underline/decoration adjustment on active-link hover while retaining the selection marker and reduced-motion behavior.

## Product/data questions

- Some source-derived names and memberships remain suspicious, including “Blue Sushi Sake Grill Privacy Policy Flagship Restaurant Group”. Independent grouping review is still needed before sales use; this polish pass appropriately preserves the source records.
- Readable structured descriptions do not establish detector/source relevance, actual software installations, distinct operating restaurants or sales intent. Existing human validation and independent editorial acceptance remain pending in the milestone record.

## Reusable rule learning

The current local rules capture this feedback by sharpening **R-14** (scroll-aware, accessible in-page navigation), **P-5** (entity-specific recorded facts and accurate category scope) and **R-25** (concise first-time summary with optional secondary context). These are reusable behavior/content principles; no new brand or provider-specific rule is needed.

## Addendum — Digest period controls, 9 November 2026

Reviewed the shared `.tabs` CSS and all nine screenshots from `polish-report/digest-controls/`, desktop first and then mobile, including the open period selector and context disclosure. The targeted audit at 2026-11-10 01:43 UTC reports **0 high / 1 medium / 5 low**. No new confirmed high or medium issue: the medium button-variant count combines selected/unselected period controls and unrelated header, selector and skip-link patterns. Remaining low counts concern the existing unresolved theme scales.

Week/Month/Quarter/Custom retain pill geometry, readable padding and the shared control minimum height in default, hover and selected states. All four fit at 375px; selected state uses fill plus weight/underline and `aria-pressed`, with token-based hover transitions, rounded focus outlines and the existing reduced-motion path. No collection, published data or research acceptance change is implied by this presentation update. The earlier four low refinements remain separate.

Final builder verification for Digest controls: the three focused browser checks passed after waiting for selected text to settle and capturing controls with animations disabled. The refreshed 375px capture shows a rounded pink selected/hovered Week pill with white text, and padded rounded unselected controls. Production build passed and the updated preview returns 200. These changes do not add news or resolve the documented collection gaps; see NEWS_COVERAGE.md.

## Addendum — news backfill verification, 10 November 2026

The snapshot dated 9 November now contains 296 retained news items and substantive product updates. The complete production audit was rerun on 12 routes at 375/1440px (02:29 UTC); its raw 24 high / 9 medium / 53 low findings repeat the categories assessed above. The separate route check reports 24 successful visits, no overflow or page errors, and only cancelled HEAD fetches. All 13 company profiles were additionally checked at both widths: all 26 visits return 200, have no document overflow and display exactly the exported item counts, including the empty Up n’ Go profile.

Builder visual inspection covered the current mobile Digest/profile headings and the announcement-card/Digest-summary captures at both widths. The source headlines and summaries wrap within the cards, source links remain reachable, and Digest still initially limits its summary and source list. No new confirmed high or medium UI defect was found in this scope. The existing low refinements above remain; no new independent full-screenshot, cold-reader or editorial review is claimed. Production build, 141 Python tests, 53 unit tests, 24 focused browser tests and the static credential scan passed.

## Addendum — reading simplification, 10 November 2026

Digest period controls no longer underline selected text. “Company news and product updates” replaces “Source announcements” and uses the shared closed-by-default Disclosure, retaining keyboard activation, animated/inert closed content and incremental loading. Changing the period closes the list and resets its batch. The shared trigger now has rounded keyboard focus. Competitors' announcement timeline is removed. About leads with the applicant introduction at the compact heading scale, retaining name/role emphasis.

Production build, 53 unit tests and all 24 focused browser tests passed. Targeted production checks covered the three changed pages at 375/1440px plus both expanded news states: eight checks, all successful, no overflow or page errors. Builder visual inspection covered About and the closed/open Digest captures on mobile and desktop. The full 12-route audit completed at 06:39 UTC with raw 24 high / 9 medium / 52 low. Its high groups remain cancelled HEAD fetches; separate checks confirm all 24 route/viewport visits return 200 without overflow or page errors. The nine medium categories reproduce the previously assessed semantic-role counts, source-name glyph, active-TOC hover refinement, intentional mobile-card/table alignment and checkbox-label targets. Their dispositions above remain applicable; no new confirmed high or medium defect was found in this change scope. This is not a new independent review of every audit screenshot.

## Addendum — summary evidence, logos and shared widths, 10 November 2026

Digest's closed “News used in this summary” disclosure is now inside the summary panel, with a nested heading and only the announcements cited by its visible summary points. Custom ranges retain a complete period-news browser. Competitors' new-entrant section is removed. The shared logo component serves 13 original company website marks/icons locally, preserves their proportions and uses a readable-name fallback. Square uses its actual header mark. Asset provenance and hashes are recorded in COMPANY_LOGOS.md and the manifest. Page headings, descriptions and outer content share responsive width/gutter tokens; About and Digest no longer impose narrower outer columns. Intentional panel padding and side navigation remain within that grid.

Production build, 53 unit tests and 25 focused browser tests passed. After the final announcement-heading hierarchy refinement, the focused Digest browser check and production build passed again. The static credential/API-route scan passed. Width regression checks cover seven routes at 375/768/1440px; all 13 directory logos load. Ten targeted production page/state checks at 375/1440px report no overflow, page errors or failed assertions. Builder visual inspection covered the company-logo contact sheet, Digest's closed/open evidence states and About at the relevant captured widths; this is not an independent review of every audit screenshot.

The full audit at 07:19 UTC reports raw **24 high / 10 medium / 51 low**. Separate checks confirm all 24 route/viewport visits return 200 with no overflow or page errors; their 136 cancelled HEAD checks are distinguished from document delivery. Nine medium categories retain the dispositions above. The additional mobile About layout-shift measurement was 0.101, just above the runner's 0.1 threshold; three fresh production browser contexts with a buffered LayoutShift observer recorded no shifts. It was not reproducible in those checks and remains a cold-load observation, rather than a confirmed geometry regression or a claim of universally zero layout shift. No new confirmed high or medium defect was found in this scope. Existing low scale/hover refinements remain separate.

Project-agnostic learning sharpened existing rules for supporting-detail hierarchy, shared page edges and image proportions/fallbacks; a traceable-identity-asset lesson remains a watch item. Product-specific section removal, wording and company branding were not converted into universal rules. Both repositories remain uncommitted for user review. No data refresh, model generation or research acceptance is implied.

## Addendum — homepage company logos, 10 November 2026

Competitor watch now reuses CompanyLogo and the same four official bundled assets as the company directory, replacing initials. Its compact white slots preserve each mark's proportions against the black teaser. Production build passed; all four images load at 375/768/1440px without document overflow. Builder inspected the final mobile teaser capture and confirmed aligned logo slots. No data or news changes, and no commit. The scoped homepage audit is recorded in polish-report/home-logos; existing cancelled HEAD, semantic-role button counts and intentional mobile prospect-card numeric alignment retain the dispositions above.

## Addendum — NCR Voyix and Shift4/SkyTab logo quality, 10 November 2026

Replaced NCR Voyix's 32px ICO with its official native 256×256 purple website icon, and the enlarged 16px Shift4 release-site favicon with Shift4's original vector wordmark from its investor site. The shared manifest now points to the new local files, with refreshed provenance and SHA-256 hashes; obsolete low-resolution files are removed. No new identity was drawn or upscaled.

Production build passed. Six production directory/profile visits at 375/1440px return 200, load every replacement image, and show no document overflow or page errors. Asset hashes and standalone SVG safety checks passed. Builder visual inspection of both desktop directory cards confirms sharp, proportional marks and their existing aligned slots. Changes remain uncommitted.

The three-route scoped audit at 15:48 UTC reports raw 6 high / 1 medium / 13 low. The high groups repeat the previously assessed local route-request cancellation flags, while separate document/logo checks succeed; the medium count combines whole directory links, navigation/actions, the skip link and the option picker. No new confirmed high/medium logo defect was found. Full output is in polish-report/crisp-logos/audit.md.

## Addendum — compact Digest citations, 10 November 2026

A closed “View N sources” control now replaces repeated publisher links under each summary/context point. The shared Disclosure gained a compact variant and level-four support for nested context; source lists retain distinct article titles, deduplicate URLs and reset when the period changes. Full supporting announcement cards remain available in the existing summary disclosure.

Production build and the focused Digest browser regression passed, including initially hidden citations, keyboard expansion, count/link agreement and period reset. Production checks at 375/1440px passed for the current Month, Quarter and the densest saved summary (June 2026: 17 event references resolve to 16 distinct source URLs). No document overflow or page errors; source links remain accessible. Builder inspected the closed current mobile and dense desktop summaries. The scoped audit at 15:55 UTC reports raw 2 high / 1 medium / 4 low: the existing route-request cancellation groups and mixed semantic-role control count retain their dispositions above, with no new confirmed high/medium defect in this scope. No new research acceptance is claimed. Changes remain uncommitted.
