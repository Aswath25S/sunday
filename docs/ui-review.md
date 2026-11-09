# UI review — 9 November 2026, latest follow-up

The requested copy, navigation, tour and progressive-list changes are coherent. · 0 confirmed high · 0 confirmed medium · 3 low

This is an agent UI review, not an independent research, editorial or cold-reader acceptance review. Source records, ranking weights and research acceptance status did not change. This review run created no commits or pushes; remaining working-tree changes are left for the user's evaluation.

## Evidence and scope

- Inspected all **145 screenshots** from the latest full 13-route production audit at 375px/1440px, and all **31 screenshots** from the final Home/Prospects audit at those widths. Read the shared components, current rules and theme contract.
- Inspected actual interaction captures: `web/test-results/latest-tour-first-step.png`, `latest-tour-restored-focus.png`, `latest-kpi-alignment.png` and `latest-list-actions.png`. These establish real open/focus/alignment/list states, rather than assuming the automatic audit opened every interaction.
- Independently measured header fit at 1440,1280,1150,1000,951,950,900,851,850,750,700,651 and375px. The final header fits, with collapsed navigation through 950px and a fully padded desktop layout from 951px. Checked the expanded mobile menu and About link.
- Independently exercised list navigation: load 50, open row 45, browser Back. After the fix, 50 rows and the prior scroll position return (`4824px` before and after in the checked desktop case). Source and the builder's tests cover a fresh direct list visit starting at 25 and filter changes resetting the batch.
- The builder reports **17 focused browser checks passed** and the final production build passed. The final `polish-report/final-browser-check.json` records 26 successful route/viewport checks, zero overflow and no page errors. Its 160 cancelled `HEAD fetch net::ERR_ABORTED` events are recorded separately.
- Raw automatic flags remain visible: the full report has **26 high, 8 medium, 58 low**; `polish-report/latest/audit.md` has **4 high, 5 medium, 9 low**. These are measurement leads, not counts of confirmed outstanding defects. Both reports have no page-overflow findings. The full screenshot run predates the last header/state refinements; targeted captures, independent checks and final browser evidence cover those changes.

## Resolved by shared component

### Header and tour

- About follows Method in desktop navigation and the mobile menu. Adding the seventh link exposed overflow between the original breakpoints: 20px at 700px, 69px at 651px, then 48px immediately above 850px. The header now collapses through 950px and hides its secondary actions in that range. Rechecks on both sides of the final breakpoint pass without shrinking the text. Rules: B-02,B-24.
- The first tour step omits Previous; later steps retain it. The actual first-step capture shows only Next. Escape restores focus to the tour trigger with a rounded white ring that follows its pill shape. Rules: R-23,B-16.
- The earlier shared fixed-dialog bounds remain intact; this pass does not reintroduce the offscreen mobile dialog issue.

### Shared Stat and explanatory copy

- All four homepage metric values share a baseline even when the competitor caption wraps. The actual alignment capture confirms the shared flex layout. Rule:B-03.
- “How Table Radar works” and the shortlist describe the output and evidence in plain language. The homepage and Ask page accurately describe prepared questions plus custom SQL over the collected snapshot; they do not promise arbitrary English input, live AI or external data access. Rule:P-5.

### Prospects primer, links and progressive list

- The three-step explanation precedes city cards/results, identifies source grouping, customer exclusions, scoring and what a research priority means, and links to deeper methodology. Its mobile columns stack readably. Rule:R-26.
- List rendering begins with 25 rows, reveals 25 more, then offers the full-list action. A visible status says how many groups are shown out of the full filtered total. Counts and the map use the full filtered dataset; ordering and row links are preserved. Actual list-action capture shows 50 of 1,270 with both actions. Rule:R-25.
- The first implementation lost expanded rows on browser Back. The visible limit is now represented by `shown` in the URL, and the list entry retains scroll position. The independently reproduced 50→profile→Back case restores 50 and the same reading position. Changing filters still resets 25; a fresh direct visit without saved state starts 25. Rule:R-13.
- Both internal Method links now use Next Link, preserving router navigation and fallback fades when native view transitions are unavailable. Rule:R-04.

## Remaining fix list (by component)

### Global token roles

- [low] Existing card, type and spacing values still contain several raw values; the contract records unresolved spacing, large-radius and secondary elevation roles. Rules: P-3,B-01,B-05,B-09. Future refinement: standardize repeated patterns after choosing and documenting the remaining roles. Do not shrink the user's approved readable typography to satisfy a template count.

### Semantic headings

- [low] The audit still detects skipped heading levels on some directory/profile/article card patterns. Rule:B-06. Future refinement: choose semantic levels in shared cards/sections while retaining current visual sizing.

### Native disclosures

- [low] Ask schema and Prospects unscored details retain native disclosure motion. Rules: R-01,R-02. Future refinement: use a shared accessible Collapse for both open and closed motion. These disclosures remain usable and are not a broken layout.

## Audit findings dismissed or resolved

- **Network error groups:** All high flags in the retained production audits are request-failure groups. Independent browser evidence classifies the remaining failures as cancelled HEAD fetches; routes return successfully and there are no page errors. Do not present the raw audit as error-free, or confuse these cancellations with failed page delivery.
- **Header overflow:** The default 375px/1440px audit did not catch the intermediate-width header defect. Independent resize checks found it, the shared header was fixed, and the final breakpoint checks pass.
- **Button variants:** The cap combines pills, Select triggers, information controls, full cards and the skip link. These are different patterns, rather than eleven variants of one ordinary button.
- **Glyph in a group name:** The remaining `»` in “Nobu Global » Nobu Restaurants” is source-derived text, not a presentation icon. It belongs to data review, not icon replacement.
- **Mobile numeric alignment:** The remaining Home/Prospects flags concern labelled mobile cards. Their values intentionally align with their labels; desktop numeric columns align right.
- **Checkbox targets:** The 18×18px visual squares sit inside associated clickable labels with at least the 43px control height. Measuring the square alone understates the effective target.
- **Brief row hover:** The full report's one sampled Novecento link has the same shared row/cell/arrow feedback as the other rows. Its screenshot shows the row highlighted and focused; a computed-style comparison while feedback is already active is not evidence that the row lacks a state.
- **First-header comparison:** A rank-first numeric table and a name-first text table intentionally differ in first-cell alignment. This does not establish inconsistent table semantics.
- **Scale/count flags:** The contract records intentionally large typography and unresolved spacing/radius roles. Counts beyond template defaults are retained as low consolidation work, not a reason to shrink approved readable text. Monospace SQL and content-driven row heights remain appropriate.

## Reusable rules updated

The central polish-agent rules and local managed copy now include **P-5** for descriptive, truthful capability copy, **R-25** for bounded progressive lists, and **R-26** for a ranking explanation before results. Existing **B-03** now explicitly covers metric baselines, **B-16** covers shape-matched restored focus, **B-24** requires intermediate-width navigation checks, and **R-23** omits Previous on the first step. These reflect direct user feedback and the confirmed layout issue; they are not claims inferred from unperformed user research. The earlier R-24 filter-group rule and existing full-row/route rules remain applicable.

## Product questions (for the user; do not fix)

- Should suspicious source-derived group names such as “OLX168 » Akses Login Anti Blok”, “null”, and “Blue Sushi Sake Grill Privacy Policy Flagship Restaurant Group” be queued for data review before the founders see the shortlist? Preserve the published records during this UI pass; this requires a research/data decision.
- Should the profile evidence excerpts be cleaned and independently checked in a separate data pass? Some reservation snippets contain concatenated widget/font URLs or navigation fragments, so their source-backed status does not by itself establish useful sales evidence.

## Candidate new rules

No additional rule is needed for this pass. The new preferences and confirmed defects are covered by the rule updates above.
