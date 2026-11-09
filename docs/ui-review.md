# UI review — 9 November 2026

The requested navigation, tour, filters and copy changes preserve the approved theme. · 0 confirmed high · 0 confirmed medium · 3 low

This is an agent UI review, not independent research, editorial or cold-reader acceptance. Source records, ranking weights and research acceptance status were not changed. This review run created no commits or pushes. Remaining working-tree changes are left for the user's evaluation; some earlier changes were committed externally during the run.

## Evidence and scope

- Reviewed all 144 screenshots from the new 13-route audit at 375px and 1440px, including open menus/disclosures. Reviewed all 49 screenshots from the final four-route follow-up audit at both widths.
- Also inspected actual interaction captures: `web/test-results/followup-tour-mobile.png`, `followup-filters-checked.png`, `followup-row-hover.png` and `followup-about-mobile.png`.
- The 9 November full report, `polish-report/audit.md`, records **2 high, 13 medium, 58 low** flags. The final follow-up, `polish-report/followup/audit.md`, records **0 high, 6 medium, 17 low**. The six remaining medium flags are explained below; they are not six confirmed defects. The older November 7 reports are not evidence for this pass.
- The builder reports **13 focused browser checks passed**, covering tour bounds/Previous navigation, filters, whole-row links, route-transition instrumentation, reduced motion, About containment and accessibility. This reviewer inspected the screenshots and source; static screenshots do not prove animation behavior by themselves.

The final November 9 production browser evidence in `polish-report/final-browser-check.json` records 26 successful route/viewport checks, zero page overflow and no page errors. Its 147 cancelled `HEAD fetch net::ERR_ABORTED` events are recorded separately; they do not establish failed route delivery. The builder reports the production build passed.

## Resolved by shared component

### Tour and Dialog

- Plain task-based copy explains what to do at each step. Previous and Next are labelled, Previous is disabled on step one, and the current step is exposed with `aria-current`. The mobile final step retains both controls without horizontal overflow. Rules: R-23, B-18, B-24.
- An actual mobile tour capture exposed the dialog mostly above the viewport. The shared native dialog inherited relative positioning. It now uses fixed viewport positioning and the documented gutter, width and maximum-height tokens, with internal scrolling. The replacement capture shows the whole dialog and both navigation controls within the viewport. Rules: B-02, B-24, R-03.

### GroupTable and Score

- Whole prospect rows highlight on hover/focus and expose a real profile link across their area. The explicit arrow action remains visible. Mobile last-cell positioning was corrected so the link overlay spans the card. Keyboard and modified-link behavior use normal anchors. Rules: R-07, B-16.
- Scores are plain values in lists; their explanation is on the group profile under “Why this score?”. No score popup or repeated Why? action remains. Desktop score alignment was corrected after removing that action; mobile cards retain their label/value alignment. Rules: R-08, B-10.

### Filter group and route motion

- Private dining and Loyalty occupy a separate labelled fieldset below the dropdown filters. Checked state uses an animated white check on the dark pink control, with larger clickable labels and immediate filtering. The settled checked-state image is readable and consistent with the theme. Rules: R-24, R-18, B-18, B-22.
- One shared route component uses native view transitions when available and a content fade otherwise. The header has its own stable transition name; the transition layer does not intercept clicks. Reduced motion skips snapshots/fades. These behaviors were source-reviewed and are covered by the builder's browser checks. Rule: R-04.

### Metric labels and About

- The homepage now describes estimated sales potential. Its competitor metric explicitly counts collected announcements in the last 30 days. City cards identify wider metro-area sit-down restaurant counts, with the Census year and geographic scope explained nearby. Rule: B-12.
- About explains the builder's motivation, the role and next validation work, with the supplied role/contact links. A new long CTA overflowed on mobile; the shared Button now constrains its width and allows mobile text wrapping. The final About capture and follow-up audit show containment. The Email link retains the address in its accessible name and mailto destination. Rules: B-02, B-07, B-24.

## Remaining fix list (by component)

### Global token roles

- [low] Existing card, type and spacing values still contain several raw values; the contract records unresolved spacing, large-radius and secondary elevation roles. Rules: P-3,B-01,B-05,B-09. Future refinement: standardize repeated patterns after choosing and documenting the remaining roles. Do not shrink the user's approved readable typography to satisfy a template count.

### Semantic headings

- [low] The audit still detects skipped heading levels on some directory/profile/article card patterns. Rule:B-06. Future refinement: choose semantic levels in shared cards/sections while retaining current visual sizing.

### Native disclosures

- [low] Ask schema and Prospects unscored details retain native disclosure motion. Rules: R-01,R-02. Future refinement: use a shared accessible Collapse for both open and closed motion. These disclosures remain usable and are not a broken layout.

## Audit findings dismissed or resolved

- **About offscreen/overflow:** Both initial high flags came from the same long CTA extending 10px beyond the mobile viewport. The shared Button fix resolves both; the follow-up records no high flags.
- **Button variants:** The final count combines pills, Select triggers, information controls, the skip link and other distinct patterns. A single numerical cap does not justify making these semantically different controls identical.
- **Glyphs in source names:** `»` in “Nobu Global » Nobu Restaurants” and “OLX168 » Akses Login Anti Blok” is source-derived text, not a presentation icon. It remains a data question below.
- **Mobile numeric alignment:** The three flags concern prospect tables transformed into labelled mobile cards. Values intentionally align with their labels. Desktop numerical columns and scores are right-aligned.
- **Checkbox targets:** The final two 18×18px measurements cover the visual squares, ignoring their associated clickable labels. The labels are at least the 43px control height and carry the whole action.
- **Row hover:** The first audit sampled the anchor's computed style, while feedback lives on its containing row/cells. Actual row-hover capture confirms the highlight; final link/arrow hover treatment also clears the follow-up check.
- **Table header comparison:** A rank-first numeric header and a name-first text header need different alignment. Comparing only the first cell is not evidence of inconsistent table semantics.
- **Scale/count flags:** Current font, radius and spacing values exceed template caps, but the contract documents intentional large typography and unresolved roles. Broad consolidation remains a low refinement, rather than a reason to shrink approved text.
- **Monospace and row heights:** SQL needs monospace; wrapped source/prospect content can be taller than one-line query results. These alone do not establish visible inconsistency.

## Reusable rules updated

The central polish-agent rules and this project's managed copy now contain two new rules: **R-23** for plain-language tours with Previous/Next and mobile fit, and **R-24** for semantic filter groups with consistent checked-state motion. Three existing rules were sharpened: **B-12** now requires metric time/geographic scope, **R-07** makes full-row links and hover/focus/native-link behavior explicit, and **R-04** documents a shared route cross-fade with fallback and reduced motion. These are recorded user preferences, not claims inferred from unperformed user testing.

## Product questions (for the user; do not fix)

- Should suspicious source-derived group names such as “OLX168 » Akses Login Anti Blok”, “null”, and “Blue Sushi Sake Grill Privacy Policy Flagship Restaurant Group” be queued for data review before the founders see the shortlist? Preserve the published records during this UI pass; this requires a research/data decision.
- Should the profile evidence excerpts be cleaned and independently checked in a separate data pass? Some reservation snippets contain concatenated widget/font URLs or navigation fragments, so their source-backed status does not by itself establish useful sales evidence.

## Candidate new rules

No additional rule is needed for this pass; the confirmed feedback is covered by the five changes above and the existing containment/accessibility rules.
