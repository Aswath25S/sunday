# UI review

Shared fixes preserve the approved theme and resolve the confirmed usability defects. · 0 confirmed high · 0 confirmed medium · 3 low

This is an agent UI review, not an independent research, editorial or cold-reader acceptance review. All changes remain local and uncommitted for the user's evaluation.

## Review evidence and scope

- Inspected all 143 screenshots from the full 13-route audit at 375px and 1440px, then all 25 desktop screenshots from the final six-route control audit. Also inspected the actual open tooltip and score dialog images in `web/test-results/polish-tooltip-open.png` and `polish-score-open.png`.
- The full screenshot set predates the final hover, touch-target and hidden-tooltip refinements. The final control audit covers six desktop routes; the separate `polish-report/final-browser-check.json` checks the final production build across all 13 routes at both widths. Keep these scopes distinct.
- Raw automatic reports are retained: the full report has 27 high/16 medium/58 low flags; `polish-report/final-controls/audit.md` has 6 high/3 medium/16 low. These are not counts of confirmed outstanding UI defects. Reasons for dismissal or resolution appear below.
- Final browser evidence: 26 route/viewport checks returned 200, with zero page overflow and no page errors. Only 154 cancelled HEAD fetches remain recorded. The builder also reports nine focused checks passing, including keyboard controls, Axe, dialog focus and mobile tour/tooltip bounds.
- Source review confirms the shared controls use the contract's control, radius, focus and motion tokens. Remaining unresolved token roles are documented honestly in the contract.

## Resolved by shared component

- **Select and filters:** One keyboard-accessible menu replaces native selects. Selected options have a check, menu width follows the trigger and menus flip when needed. Prospects mobile filters now use readable two-column controls; the previous arrow-only failure is resolved. Rules: B-07,B-13,B-14,B-24,R-09,R-18.
- **Dialog:** Score and guided tour use the same native modal primitive, with Escape, focus containment/restoration, scroll locking and entry/exit motion. Numeric scores are plain values with a separate visible Why? action. Rules: B-16,R-03,R-08.
- **Stat:** Tooltip text is linked by ID, supports focus/tap/Escape, uses a larger trigger, and is positioned within the viewport. Initial hidden positioning no longer relies on offscreen absolute offsets. Rules: R-17,B-18,B-02.
- **Interactive states:** Repeated chrome, cards, tabs, question chips, company links and disclosures now have hover/focus treatment and named-property motion. Summary, source, footer, TOC and timeline targets use the minimum target token. Rules: B-16,B-18,B-19,B-21.
- **Tables:** Desktop numeric columns and query results align right with tabular figures; query-result numbers do not split across lines. Mobile prospect cards preserve label/value alignment. Rules: B-10,B-12,R-12.
- **Article navigation:** Mobile profile TOC links no longer collide; nonshrinking links have consistent gaps within a contained horizontal scroller. Hash arrival is instant. Rules: B-03,B-07,R-09,R-20.
- **Profile metrics and icons:** Score units use the approved muted token with sufficient contrast; presentation arrows use the existing Lucide set. Rules: B-15,B-25.
- **Tour:** The mobile invitation occupies normal document flow instead of covering the hero and cards. Step dots have 24px hitboxes and `aria-current`; mobile controls stack to fit the last step. Rules: B-18,B-24,R-18.

## Remaining fix list (by component)

### Global token roles

- [low] Existing card, type and spacing values still contain several raw values; the contract records unresolved spacing, large-radius and secondary elevation roles. Rules: P-3,B-01,B-05,B-09. Future refinement: standardize repeated patterns after choosing and documenting the remaining roles. Do not shrink the user's approved readable typography to satisfy a template count.

### Semantic headings

- [low] The audit still detects skipped heading levels on some directory/profile/article card patterns. Rule:B-06. Future refinement: choose semantic levels in shared cards/sections while retaining current visual sizing.

### Native disclosures

- [low] Ask schema and Prospects unscored details retain native disclosure motion. Rules: R-01,R-02. Future refinement: use a shared accessible Collapse for both open and closed motion. These disclosures remain usable and are not a broken layout.

## Audit findings dismissed or resolved

- **Network errors:** The request-failure flags were independently reproduced as cancelled `HEAD fetch net::ERR_ABORTED` events. The final browser evidence records the method/error separately, successful route responses and no page errors. Do not describe the automatic audit as error-free; these events do not establish failed page or asset delivery.
- **Home mobile overflow:** The earlier 24px overflow was traced to the initial hidden tooltip's absolute bounds. Its initial position is now fixed and clamped; final production browser measurement is the acceptance evidence.
- **Button variants:** The 17-style count combines action pills, question cards, full competitor cards, the skip link, selectors and other different patterns. These do not warrant identical button styling. Repeated patterns now share behavior and tokens.
- **Glyphs in names:** `»` in “Nobu Global » Nobu Restaurants” and “OLX168 » Akses Login Anti Blok” belongs to source-derived names, not presentation icons. Data decisions are separated below.
- **Table header consistency:** Comparing the first header of a rank-first prospect table (numeric/right) against the name-first query result table (text/left) is a false positive. Right-aligning numeric columns is intentional.
- **Mobile numeric alignment:** Prospect rows become labelled cards at 375px. Left-aligning their values with labels is the intended mobile layout; desktop numeric columns remain right-aligned.
- **Checkbox hitboxes:** The 13px checkbox measurement ignores the associated clickable label. Assess the combined control, rather than enlarging the visual square solely to satisfy this measurement.
- **Spacing/type/radius counts:** The four-pixel scale and numerical caps come from the template, while the theme explicitly records larger headings and mixed unresolved roles. Counts alone do not prove visual breakage. The remaining consolidation is listed as low severity.
- **Font families:** A monospace SQL editor/result area is appropriate alongside Inter and Inter Tight. The two monospace aliases can be consolidated as part of token refinement.
- **Row heights:** Wrapped source/prospect content is taller than a one-line query result. Equal cell padding does not require forcing every table to an identical empty row height.
- **Layout shift:** The initial single 0.138 Prospects measurement was not repeated by the later full report; screenshots cannot establish a remaining loading defect.
- **Popover captures:** The automatic Home-open captures show closed KPI popovers because hover opens and click toggles them closed. Actual separately captured open tooltip/dialog images were inspected; the failed capture is not presented as an open-state review.

## Product questions (for the user; do not fix)

- Should suspicious source-derived group names such as “OLX168 » Akses Login Anti Blok”, “null”, and “Blue Sushi Sake Grill Privacy Policy Flagship Restaurant Group” be queued for data review before the founders see the shortlist? Preserve the published records during this UI pass; this requires a research/data decision.
- Should the profile evidence excerpts be cleaned and independently checked in a separate data pass? Some reservation snippets contain concatenated widget/font URLs or navigation fragments, so their source-backed status does not by itself establish useful sales evidence.

## Candidate new rules

- Filter controls must show both their purpose and selected value at the narrowest supported viewport; a dropdown arrow alone is not an understandable filter.
