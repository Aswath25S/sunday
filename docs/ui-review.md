# UI review — 9 November 2026, prospect simplification

No confirmed high or medium UI defects in the checked scope. Three prior low-priority refinements remain.

This is an implementing-agent review of the current changes, not independent research, editorial acceptance, or a cold-reader test. The reviewer subagent provided an initial source/data-integrity assessment but became unavailable before its final screenshot pass; the implementing assistant completed the representative visual checks described below. No commits or pushes were created.

## Evidence and scope

- Production build passed, generating all configured static profile routes.
- 52 Vitest checks, 129 pipeline checks, and 19 focused browser tests passed. New checks cover structured evidence descriptions, exact-identity deduplication, factor contributions, highlighted About text, retired export fields and removal of the profile sections.
- The automated audit covered 13 routes at 375px and 1440px. Its raw result was **26 high, 7 medium, 57 low**; these are measurement flags, not confirmed outstanding UI defects. Their interpretation appears below.
- Final production checks recorded 26 successful route/viewport visits, no page errors and no horizontal page overflow. The 160 failed-request events were cancelled `HEAD fetch net::ERR_ABORTED` checks, rather than failed page or asset delivery.
- Visually inspected the representative mobile captures `profile-operations-mobile.png`, `profile-score-mobile.png`, `profile-score-final-mobile.png`, `profile-locations-mobile.png`, `about-highlight-mobile.png` and `shortlist-heading-mobile.png` in `polish-report/`. This is not a claim that every screenshot from the full automated audit received an independent visual review.
- The static export secret/runtime scanner passed. Draft payloads are absent from both public JSON and production-export JSON.

## Changes confirmed

- **About:** name and role have semantic emphasis and the approved dark-pink accent. Both remain readable on phones.
- **Prospect introduction:** “Identify groups worth a sales conversation” replaces the ambiguous research-stage heading.
- **Feature retirement:** email drafts/call openers were removed from profiles, navigation, current promotional copy, public exports, types, CLI, generation workflow and generation script. Related guards/tests were retired; export tests now verify that both approved and unapproved legacy drafts are excluded. Historical budget/build records remain labelled as history.
- **Operations evidence:** cards describe structured detections with correctly presented vendor names and retained source links. Raw widget URLs/navigation fragments are not rendered as prose or represented as edited quotations. Detector accuracy is still unverified.
- **Scoring:** each recorded feature shows its factor, weight and point contribution. The final explanation blends fit and opportunity, applies the recorded multiplier and bonus, and distinguishes unknown/default values from facts. PLANTA’s stored example remains 87 × 60% + 100 × 40% = 92.2; 92.2 × 1 + 3 = 95.2. No weights or totals were changed.
- **Locations:** city, record identifier and coordinates distinguish same-name map records, with direct map-position links. Exact repeated identities can be suppressed without merging different coordinates merely because names match. The displayed caveat distinguishes map records from independently verified restaurants; scoring counts are unchanged.
- **Case study:** the optional customer-example section and its table-of-contents entry were removed with the user’s approval. Existing scoring reference inputs remain intact.
- **Section actions:** shared heading actions no longer shrink/wrap their label unexpectedly. The “All prospects” label and icon fit together on mobile.
- **Reusable learning:** P-5, R-26, R-07 and B-03 were sharpened in polish-agent and the project copy. Brand styling and feature-retirement decisions were recorded as project decisions, not universal rules.

## Audit flags reviewed

- Network high flags: the final browser log distinguishes cancelled HEAD requests from successful route responses; no document overflow or page errors were found.
- Button-style count: combines action pills, question cards, selectors, city cards and the skip link. Different semantic patterns do not require identical styling.
- Glyph `»`: appears in a source-derived group name, not as a presentation icon. Renaming source entities requires separate data review.
- Table-header alignment: the first prospect column is numeric rank; the first Ask column can be text. Their different alignment is intentional.
- Mobile numeric alignment: prospect rows become labelled cards, so their values follow the card’s left alignment. Desktop numeric columns remain right-aligned.
- Checkbox target size: the measured 18px input sits within a larger clickable label; the square alone is not the effective hit target.
- Typography/radius/spacing caps remain partly stricter than the documented theme; counts alone do not establish a defect.

## Remaining low-priority refinements

1. Consolidate the remaining card, spacing and heading token roles without shrinking approved type.
2. Correct remaining pre-existing heading-level skips outside the changed profile sections while preserving appearance.
3. Replace remaining native schema/unscored disclosures with shared reduced-motion-aware collapse behavior.

## Data questions still separate from UI polish

- Some source-derived group names and memberships remain suspicious and require independent grouping review before sales use.
- Structured signal descriptions improve readability but do not validate detector accuracy or source relevance.
- Distinct map coordinates do not prove distinct operating restaurants; grouping and physical-location accuracy remain unverified.
