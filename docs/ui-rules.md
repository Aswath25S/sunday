# UI polish rules

> Managed by polish-agent. Edit rules in ~/.polish-agent, then re-run /polish-install.

These rules describe **how a UI behaves and stays consistent**, never what it looks like.
Colours, fonts, radii, shadows and motion *values* belong to each project's
`docs/theme-contract.md`. A rule may name a token role ("the accent token",
"the base motion duration") but never a value ("#FF17E9", "200ms", "28px").

- `B-xx` rules are the baseline that ships with polish-agent. Delete any you disagree with.
- `R-xx` rules were learned from your own correction commits (evidence in `catalogue.md`).
- `Check:` says how a rule is verified: `audit:<check>` = the audit script measures it;
  `visual` = the reviewer judges it from screenshots.

## Principles

- **P-1** One component per pattern. Every button, select, table, tab bar, tooltip, badge and empty state comes from a single shared component. A second hand-rolled version is a bug.
- **P-2** Fix at the component, not the page. When one instance is wrong, fix the component so every instance changes.
- **P-3** Tokens, not values. Use the theme contract's tokens; never hard-code a raw colour, size, radius, shadow or duration that the contract defines.
- **P-4** Same thing, same treatment, on every page. A metric, a score, a date, a source link or a badge looks and behaves identically wherever it appears.

## Layout and spacing

- **B-01** Spacing (margin, padding, gap) uses only the contract's spacing scale. *Check: audit:spacing*
- **B-02** No horizontal page scroll at any viewport; wide content (tables, code) scrolls inside its own container. *Check: audit:overflow*
- **B-03** Sibling elements share one alignment edge; card grids align tops and match card heights within a row. Metric values share a baseline even when their labels wrap to different heights. Trailing section actions retain readable label/icon alignment without being squeezed by long descriptions. *Check: visual*
- **B-04** Section spacing is consistent: the gap between page sections is the same token on every page. *Check: visual*

## Typography

- **B-05** Text sizes come from the contract's type scale; no more distinct font sizes on a page than the scale defines. Keep page introductions visibly above section headings and body text at every breakpoint, including compact header variants. *Check: audit:font-sizes*
- **B-06** Headings don't skip levels, and each page has exactly one h1. *Check: audit:headings*
- **B-07** Text is never clipped; truncation uses an ellipsis and exposes the full text (title or tooltip). *Check: audit:clipped-text*

## Components and consistency

- **B-08** Buttons come in a small fixed set of variants (primary, secondary, ghost, icon) with identical height, radius and padding per size; preserve that geometry through default, hover, selected, focus and disabled states. *Check: audit:button-variants + visual*
- **B-09** Corner radii come from the contract's radius tokens; nested elements use a smaller radius than their container. *Check: audit:radii*

## Tables and data

- **B-10** Numbers, currency and percentages are right-aligned and use tabular figures; text columns are left-aligned. *Check: audit:table-numeric-align*
- **B-11** All tables share one header style, one row height and one cell padding. *Check: audit:table-consistency*
- **B-12** Every number shows the same format for the same kind of value everywhere (decimals, units, thousands separators, currency position). Every live or tabular value carries its unit; metric labels identify what is counted and its time or geographic scope, explaining unfamiliar terms nearby. Dates and numbers go through shared formatters. *Check: visual*

## Forms and dropdowns

- **B-13** Use the shared Select/Menu to choose an option and the shared Disclosure/Collapse (R-01) to reveal content; do not use an option picker for an expandable content section. Select/Menu opens below its trigger (flipping only when there's no room) at the trigger's width, radius and type, closes on outside click and Escape, supports arrows/Home/End/Enter, marks the selected option with a check icon, and animates in and out; never use native `<select>`. *Check: audit:native-select + visual (popover screenshots)*
- **B-14** All text inputs, selects and comboboxes share one height, radius and border per size. *Check: audit:input-variants*

## Icons

- **B-15** Arrows, chevrons, checks and close marks are icons from the project's single icon set, never typed characters or CSS `content` glyphs. Icons next to text are vertically centred with a consistent gap. *Check: audit:glyph-icons + visual*

## Interaction states

- **B-16** Every interactive element has a visible hover state (pointer devices) and a visible keyboard focus state. Focus rings follow the control’s shape, including disclosure triggers and focus restored after a dialog closes. *Check: audit:hover, audit:focus*
- **B-17** Disabled, loading, empty and error states exist for every component that can be in them, and look the same across pages. *Check: visual*
- **B-18** Touch targets are at least the contract's minimum size on mobile. *Check: audit:tap-targets*

## Motion

- **B-19** Motion uses the contract's duration and easing tokens only; no more distinct durations than the contract defines. *Check: audit:motion-durations*
- **B-20** Transitions animate named properties (colour, opacity, transform), never `all`. Layout properties (width, height, top, left, margin, padding) don't animate, with one exception: the shared Collapse component (R-01) animates height via `grid-template-rows: 0fr → 1fr`. *Check: audit:transition-all, audit:layout-animation*
- **B-21** If some interactive elements transition, all of them do: no instant state change next to an animated one. *Check: audit:missing-transition*
- **B-22** Animations respect `prefers-reduced-motion`: decorative motion stops, and essential changes become instant or fades. *Check: audit:reduced-motion*
- **B-23** Content doesn't jump while loading: reserve space for images, charts and async data (skeletons or fixed heights), and containers whose content swaps (tabs, side panels, JS-rendered chrome) keep a stable height. *Check: audit:layout-shift*

## Responsive

- **B-24** Each page works at the reference mobile/desktop widths and intermediate widths around every breakpoint; recheck navigation fit whenever items are added. On phones, tables keep their primary columns and fold secondary values below the main cell; verify usable full-width content as well as no sideways scroll, with no empty tracks left by hidden columns. Wide result tables that retain their columns keep readable text widths and scroll inside their region; navigation collapses, secondary controls fold behind a disclosure, and nothing overlaps. *Check: audit:offscreen + visual*

## Accessibility

- **B-25** Text meets WCAG AA contrast against its background (4.5:1 body, 3:1 large text). *Check: audit:contrast*
- **B-26** Images have appropriate alt text (empty `alt=""` for decorative ones), stay sharp at their rendered size and device pixel density, preserve proportions in consistent reserved slots, and provide readable fallbacks. Use suitable source assets rather than enlarging tiny icons. *Check: audit:img-alt + visual*

## Learned rules

<!-- polish-learn appends approved R-xx rules here, grouped under the headings above.
     Keep the whole file under ~60 rules: merge before adding. -->

### Layout and spacing

- **R-09** Grid tracks use `minmax(0, …)` and flex children that hold text set a zero min-width, so long content wraps or truncates instead of widening the layout. *Check: visual*
- **R-10** Every page uses shared content-width and responsive-gutter tokens to align its header, description and body sections. Keep deliberate reading measures, side navigation and panel insets inside that common grid; use shared page-header variants for hierarchy and first-section spacing. *Check: visual*

### Typography

- **R-12** Badges, chips and numbers with units never wrap onto two lines. *Check: visual*

### Components and consistency

- **R-11** All cards come from one card component with one padding token; a card nested in a card or an open row uses the inset variant. *Check: visual*
- **R-19** Alternate colour schemes (dark mode, inverted sections) redefine tokens on a scope that covers the whole document, chrome included; never per-element overrides. *Check: visual*

### Tables and data

- **R-05** Tabular data is a real `<table>`; tables whose rows expand, filter or sort use fixed column widths so columns never shift. *Check: visual*
- **R-06** Expandable rows share one Collapse mechanism: the whole row toggles, a native labelled button carries `aria-expanded`/`aria-controls`, columns stay stable, closed details are inert, inner links still navigate, the open row stays highlighted, and the detail row takes no hover state. *Check: visual*
- **R-07** A row that leads to a detail page highlights on hover and keyboard focus, opens the same destination from its full width, and shows one consistent visible link. Preserve native link behavior for keyboard activation, modified clicks and open-in-new-tab. Records sharing a display name retain distinguishing location/source metadata; merge only matching identities, never names alone. *Check: visual*
- **R-08** Numbers are displayed as plain values, never styled as links or buttons; the action lives on an explicit control. *Check: visual*
- **R-15** Any colour that carries meaning has a legend from one shared Legend component, and the same colour means the same thing everywhere. *Check: visual*
- **R-21** Tables show only scan-critical columns; secondary detail lives in an expandable row, a disclosure or the detail page. *Check: visual*

### Navigation

- **R-13** Every detail page has a back link at the top that returns to its parent list with filters, sort, open row and scroll restored. *Check: visual*
- **R-14** The nav marks the owning section active on detail pages. In-page navigation tracks the section being read, exposes aria-current, and uses more than colour for its active state; scrolling must not rewrite the hash or jump the page. Keep the active link reachable in narrow layouts. *Check: visual*

### Interaction states

- **R-17** Tooltips open on focus as well as hover, close on Escape and are tied to their trigger with `aria-describedby`; anything shown on hover is also reachable by tap. Rich details go in a stable panel, never a cursor-chasing tooltip. *Check: visual*
- **R-18** Use the theme contract’s selected treatment and expose selection semantically. Distinguish selection from hover with a non-colour cue such as weight, indicator, border or check; avoid stacking redundant decorations. *Check: visual*
- **R-20** Arriving on a `#link` lands exactly on its target, with no smooth-scroll animation, after fonts and async content settle. *Check: visual*

### Motion

- **R-01** Expand/collapse comes from one shared Collapse component that animates open *and* closed, makes closed content inert, and snaps under reduced motion; never a conditional render or a native `<details>` jump. *Check: visual*
- **R-02** A disclosure or menu chevron is one icon rotated with `transform`, using the same duration and easing token as the content it reveals. *Check: visual*
- **R-03** Menus, sheets and overlays animate both entry and exit: they stay mounted with their last content until the exit finishes, are inert when closed, and their shadow transitions with them. *Check: visual*
- **R-04** Route changes use one shared cross-fade on the motion tokens (a fallback fade where native transitions are unavailable): persistent chrome (header, nav) stays still, clicks are never blocked, reduced motion makes it instant, and every in-site link goes through the router so all navigations behave the same. *Check: visual*
- **R-22** Open/selected state can be restored from the URL, but the UI updates locally first; syncing the URL never delays an animation. *Check: visual*

### Responsive

- **R-16** On phones a desktop side panel becomes a bottom sheet (dialog role, safe-area padding, close button). *Check: visual*

### Guided flows and filter groups

- **R-23** Multi-step tours provide labelled Previous and Next controls, expose the current step, omit Previous on the first step, and keep controls reachable without overflow on phones. Each step names the task and tells the user what to do in plain language. *Check: visual*
- **R-24** Group filter controls by interaction type with a semantic label; checkbox/toggle filters occupy a distinct responsive group, update immediately, and use consistent checked, unchecked, hover and focus transitions that respect reduced motion. *Check: visual*

### Explanations and large result sets

- **P-5** Descriptive headings and sections explain their content in plain language; commands belong on actions. Define unfamiliar terms and explain concrete inputs, processing, outputs and what numbers mean. Describe supported capabilities and recorded facts accurately without implying unsupported inputs or data access; never present raw widget/asset URLs as prose or rephrase fragments as attributed quotations. Detail introductions reflect the entity’s recorded attributes, not only a substituted name; category labels describe the actual scope without implying unverified relationships. *Check: visual*
- **R-25** First-time views lead with a concise summary and make secondary context optional through clearly labelled shared disclosures; keep primary results, actions and essential status visible. Secondary prompts must not obscure or intercept primary content and controls. Filter changes visibly update a small result preview or explicit empty/error state, rather than hiding all results behind a disclosure. Consolidate repeated secondary explanations without hiding important limitations. Keep supporting detail visibly tied to the summary or section it explains, with correctly nested headings, distinct reference labels and duplicate source identities consolidated. Long result lists render a bounded initial batch with a visible shown/total count and labelled incremental/full-list actions; filtering applies to the whole dataset and resets the visible batch. Reset result-specific expansion when its filter or date context changes, while preserving ordering and row actions across batches; restore the expanded batch and reading position when returning from a detail page. *Check: visual*
- **R-26** Before a ranked result list, explain its input sources, inclusion/exclusion criteria, ordering, and what the result means; keep the explanation readable and link to deeper methodology. Weighted scores show recorded factors, weights and point contributions leading to the stored total, with defaults and unknowns distinguished from observed facts. *Check: visual*
