# Theme contract

This contract records Table Radar's current design from `web/app/globals.css` and the user's latest instructions. Explicit user instructions take priority over earlier examples in SPEC.md and general polish rules. Existing CSS values are recorded as evidence, not as a claim that every component already follows a shared token.

## Product and presentation constraints

- The audience is sunday's founders. Use clear page titles and concise descriptions.
- Use white, black, and one dark pink accent. Neutral greys support text and borders. Light pink, purple, orange and other decorative hues, and colour gradients, were explicitly removed.
- The navigation, statistics band, homepage shortlist and footer use black backgrounds. Reading areas and cards use white. Dark pink highlights and callouts are intentional.
- These contrasting sections are one approved composition, not a selectable dark/light mode. Preserve their roles when applying the consistency rules.
- Use the existing larger typography, based on the hyphenate reference project. Preserve readable type on mobile.
- The homepage has no decorative radar panel to the right of the title.
- Repeated Show SQL buttons and popovers were removed at the user's request. Query editing belongs on Ask. Source links and score explanations support the sales and competitor views.
- No changes to product copy, data, ranking weights, customer exclusions, or research claims are authorised by an audit finding. Apply the project's data-integrity instructions in AGENTS.md.

## Colour roles

| Role | Token | Current value and source |
|---|---|---|
| Page and reading background | `--bg` | `#ffffff` |
| Neutral utility surface | `--surface` | `#f7f7f7`; cards mostly use white |
| Primary text / inverse section ground | `--ink` | `#0a0a0a` |
| Secondary text | `--ink-2` | `#3d3d3d` |
| Muted text | `--muted` | `#666666` |
| Borders | `--line` | `#e6e6e6`; inverse sections currently use `#353535` |
| Accent fills and decoration | `--accent` | `#a9008b` |
| Accent text on white | `--accent-strong` | Alias of `--accent` |
| Inverse text | No shared token | White, with neutral grey supporting text |
| Positive / warning / negative | No separate colour tokens | Use the approved palette with text or icons; do not add semantic hues |
| Focus ring | `--focus` | `var(--accent)`; white on header/footer. 2px outline, 4px offset |

Use white text on the dark pink fill. Small dark pink text belongs on white. Assess contrast in each actual context.

## Type scale

Fonts are self-hosted Inter (400, 500, 600) and Inter Tight (500, 600). Headings use Inter Tight at weight 600 with line-height 1.08. Body text uses Inter at weight 400 with line-height 1.6.

| Role | Existing size / line-height / weight | Font |
|---|---|---|
| Hero display | 76px desktop, 85px above 1450px, 65px below 1150px, 55px below 850px, 60px below 650px; line-height 1 | Inter Tight 600 |
| Page H1 | 54px desktop, 46px below 850px, 43px below 650px; line-height 1.08 | Inter Tight 600 |
| H2 / H3 | Base 42px / 25px; section, card and responsive sizes currently vary | Inter Tight 600 |
| Body | `--text-body: 1rem` (16px), line-height 1.6 | Inter 400 |
| Compact text | `--text-small: 0.875rem` (14px) | Inter |
| Controls | `--text-control: 0.9375rem` (15px) | Inter 500 |
| Lead description | `--text-lead: 1.125rem` (18px), line-height 1.65 | Inter 400 |
| Eyebrow / table header | `--text-caption: 0.75rem` (12px), uppercase | Inter 500–600 |
| Numbers | Metric values use Inter Tight. Tabular figures/right alignment are not applied consistently and should be reviewed against B-10 | Inter / Inter Tight |

Do not solve dense layouts by shrinking body copy below the approved scale. The compact icon-only mobile controls intentionally hide their text label while retaining an accessible name.

## Spacing scale

Base unit and allowed steps: **TBD**. The current CSS contains mixed raw spacing values and has no approved global spacing token scale. The audit's 4px base and [1, 2] exceptions are the agent's initial measurement defaults, not a claim of compliance.

Shared page-width tokens:

- `--content-width: 1280px` sets the common outer content container.
- `--page-gutter` is 48px desktop, 32px through 1150px and 22px through 650px.
- Page headings, descriptions and body sections share those edges. Side navigation and deliberate panel insets stay inside the common grid. Digest and About have no independent outer width caps.
- `--reading-panel-padding` is 28px desktop and 20px mobile for the Digest summary and About panel.

Other observed values to preserve until reviewed:

- Navigation retains its separate 1450px maximum; it does not redefine the page-content width.
- Section padding 82px top/bottom desktop and 46px mobile.
- Card padding varies by component, commonly 25px, 30px or 35px.
- Table cells use 15px vertical / 14px horizontal padding, with 22px at the leading edge.

## Shape

| Role | Token | Existing value |
|---|---|---|
| General card token | `--radius-card` | 28px is declared; existing components also use raw values |
| Pill | `--radius-pill` | 999px |
| Small shapes | `--radius-sm` | 9px for shared form controls; chips still use 5px |
| Medium shapes | `--radius-md` | 18px panel role; existing cards still include 20px |
| Large shapes | `--radius-lg` | TBD. Page headers and modals use 24px |
| Elevation | `--shadow-1`, `--shadow-2` | TBD. Existing examples include `0 6px 30px #0002` for the tour offer and `0 20px 70px #0002` for modals |

## Motion

| Role | Token | Existing behaviour |
|---|---|---|
| Fast hover / press | `--dur-fast` | 180ms |
| Base controls | `--dur-base` | 200ms |
| Page / panel motion | `--dur-slow` | TBD. No standard page/panel duration is defined |
| Standard easing | `--ease-out` | `ease` |
| Enter / exit easing | `--ease-in-out` | TBD. Overlay and menu transitions need review |

Current reduced-motion CSS disables animations, transitions and smooth scrolling. Some hover styles change position with `transform`; route and overlay motion are not consistently defined. Treat these as implementation findings, not an approved new motion scheme.

## Components

| Pattern | Current dimensions / behaviour |
|---|---|
| Button | Primary minimum 48px high; small 38px; mobile hero 45px; footer callout 42px; query action 34px |
| Input / select | 43px high; 9px radius; 16px text. Shared Select replaces native dropdowns, with the same control height and readable mobile values |
| Table | Prospect cells use a 78px nominal height on desktop. Mobile prospects use cards; other wide tables scroll inside their container |
| Icons | `lucide-react`; commonly 14–18px next to labels and 25px on feature cards. Keep the SVG icon approach |
| Score | Plain score in lists; “Why this score?” lives on each group profile |
| KPI | Shared `Stat` component has a focus/hover/tap explanation, Escape dismissal, and no SQL action |

## Breakpoints and targets

Existing breakpoints are 1450px, 1150px, 850px and 650px. Audit reference widths are 375px mobile and 1440px desktop.

Minimum touch target: `--target-min: 24px`, applied to the first-pass shared controls. Existing icon buttons are 32px, floating help is 35px, and some inline controls are smaller. Larger text and keyboard accessibility remain requirements.

## Values still to standardise

Spacing base and scale; remaining card/large radius roles; second elevation role; page/panel motion; and a consolidated heading scale. Resolve these from the review before a component refactor. Do not silently invent them during installation.

## Review implementation — 7 November 2026

The first polish pass standardises existing values: `--radius-sm: 9px` for controls, `--radius-md: 18px` for panels, `--control-height: 43px`, `--dur-fast: 180ms`, `--dur-base: 200ms`, `--ease-out: ease`, `--focus: var(--accent)` (white on inverse chrome), and `--shadow-1: 0 6px 30px #0002`. The shared select uses these tokens, keeps selected text visible in a two-column mobile filter layout, and supports keyboard navigation. Interactive targets use `--target-min: 24px`. Hash navigation is instant. The mobile tour invitation occupies normal document flow so it cannot cover page content. Other TBD roles above remain unresolved rather than claimed as fully standardised.

## User feedback — 9 November 2026

The tour uses plain task-based instructions with Previous and Next controls. Navigable prospect rows highlight on hover/focus and open the group profile; score explanations live on that profile. Checkbox filters form their own semantic row and transition checked state using the existing fast duration. Route navigation uses one shared cross-fade with the base duration/easing, persistent header, native view-transition support, a fallback content fade and an instant reduced-motion path. About describes the builder’s motivation and supplied contact links. No ranking weights, source records, or research acceptance status changed.

Dialog viewport bounds: `--dialog-gutter: 20px`, `--dialog-width: 680px`, `--dialog-max-height: 90dvh`; native dialogs use fixed positioning and scroll internally when content is tall.

## Second user feedback — 9 November 2026

About is directly after Method in the navigation. The first tour step omits Previous; later steps retain it. The header tour control has a pill-shaped focus ring, including restored focus after Escape. Shared metric containers align values beneath wrapping captions. Prospects includes a ranking explanation and initially renders 25 rows, with incremental and full-list actions; filters apply to all records and reset the visible batch. The homepage and Ask accurately describe prepared questions plus custom SQL; arbitrary-English translation is not implemented or advertised.

With seven navigation links, the header uses its collapsed menu through 950px to preserve padding above the previous 850px breakpoint. The action buttons are hidden in that collapsed range.

Expanded prospect batches use a bounded `shown` URL parameter. Browser Back restores the visible batch and saved reading position; fresh unexpanded visits and filter changes start with 25 rows.

## Prospect simplification — 9 November 2026

About highlights the applicant’s name and role with semantic strong text and the existing accent. Email drafts/call openers and the optional case-study profile section are retired by explicit request. Operation cards use readable structured-signal summaries with source links rather than crawler fragments. Score explanations show stored factors, weights, contributions and final arithmetic; defaults/uncertainty remain explicit. Same-name map records retain city/coordinate identifiers; exact duplicates may be hidden without changing scoring counts. Shared section-heading actions retain their label width and icon alignment.

## Navigation and news simplification — 9 November 2026

“Feature score” is the public score-component label. In-page navigation uses the accent plus a visible marker/underline and aria-current to follow the visible section; scrolling does not rewrite the hash. Group intros describe recorded footprint, cities, software, service signals and score. Brief is retired. Digest has one reading column, at most three summary points and five source announcements initially, with secondary context in the shared animated Disclosure. Competitors describes product scope across restaurant technology, using linked primary-source scope notes rather than assuming every provider is exclusively a restaurant-payment company or verified partner.

At the horizontal-TOC breakpoint (1150px and below), the shared section bar stays below the measured header. `--site-header-height` and `--toc-scroll-offset` provide measured sticky/anchor offsets; active-link scrolling moves only the horizontal nav, not the document.

## Digest period controls — 9 November 2026

Shared period buttons use the pill radius, control-height and control-type tokens with horizontal padding in default, hover, selected and focus states. Selected controls have stronger text and contrasting fill, with `aria-pressed`; mobile controls wrap if necessary without losing their padding. The user removed selected-text underlines on 10 November.

## Reading simplification — 10 November 2026

Digest's detailed news lives in a closed-by-default shared Disclosure titled “Company news and product updates”. Its five-item initial batch and expansion controls remain available after opening; changing the period resets the disclosure and batch. Competitors no longer includes the announcement timeline section. About promotes the applicant introduction to its main heading, preserving the accented name and role. The shared PageHeading introduction variant uses `--text-introduction: 2rem` (32px), 1.35 line-height and regular text with strong emphasis.

## Summary relationships and company identity — 10 November 2026

Saved Digest summaries contain an embedded “News used in this summary” Disclosure, using an h3 beneath the summary h2 and listing only the events cited by the visible summary points. Custom ranges retain the general collected-news browser. Summary evidence stays inside its parent panel rather than appearing as an unrelated peer section. The shared PageHeading grid places descriptions across the full content width and keeps actions below descriptions on mobile. Competitors' new-entrant section is retired by explicit request.

Company identification uses original official website marks/icons through one CompanyLogo component. Brand assets retain their original colours as content, rather than adopting decorative theme colours. `--brand-width: 104px`, `--brand-height: 56px`, `--brand-mark-size: 40px` and `--brand-compact-size: 35px` reserve consistent slots and preserve image proportions. Asset sources and hashes are recorded in COMPANY_LOGOS.md and the shared logo manifest.

## Compact source citations — 10 November 2026

Digest summary/context citations use the shared Disclosure compact variant: borderless, no panel padding, compact text scale, existing minimum target and chevron/motion/focus behavior. One closed “View N sources” control replaces repeated publisher labels; expansion reveals distinct article titles. Duplicate URLs count once, and changing period resets citation disclosure state. Heading levels follow their parent summary/context hierarchy.

## About heading hierarchy — 10 November 2026

About's introduction is 32px through the shared introduction token; its card section headings use `--text-subheading: 1.5625rem` (25px), retaining their existing weight and spacing. The introduction remains larger on mobile as well as desktop, with the applicant name and role highlighted. Findings no longer shows the “FROM A DEMO TO A WORKFLOW” eyebrow.

## Custom Digest preview — 10 November 2026

Custom date ranges show the first two matching announcements directly below the date/coverage note, outside a disclosure. The same AnnouncementFeed/EventCard components serve the preview and saved-summary sources. Show more adds up to five items; Show all is available after the first expansion. The count uses the complete filtered set, and changing date or period resets the batch. Saved summaries retain their existing closed source disclosure and five-item initial batch. The visible feed heading uses the subheading token.

## Expandable pipeline table — 10 November 2026

Method replaces its pipeline chips with the shared ExpandableTable pattern, inspired by Hyphenate's StageList interaction. Column headings use the existing table header treatment; the stage column occupies 42% on desktop. At 650px and below, the stage occupies the full width and the output summary stacks beneath its name. Whole-row pointer activation and a native button provide equivalent keyboard access, aria-expanded/controls and an open-row highlight. One row is open at a time. Detail rows use the shared Collapse primitive, existing duration/easing/reduced-motion behavior and inert/aria-hidden closed content. The table uses the medium radius, line/surface colours, body/compact type and control-height tokens.

## Final consistency refinements — 10 November 2026

NewsFeed is shared by Digest and company profiles: five initial archive items, incremental/full-list actions, and a shown/total count; Custom Digest retains two initially visible items. The homepage optional tour offer is in-flow, using existing surface/line/radius tokens. Query text columns use `--result-text-min: 12rem` with local horizontal scrolling. Profile metric cells use flex-column layout with values aligned at the bottom; active TOC hover uses `--surface`. Integer counts share the grouped formatter. Directory tracks use `minmax(0, 1fr)` and wrapping card footers to fit intermediate widths. SpotOn/Eats365 use official SVG wordmarks with source provenance in COMPANY_LOGOS.md.

## Shared snapshot strip removal — 10 November 2026

The shared Preliminary snapshot strip is removed by user request. Page content follows the shared header directly. Next.js development indicators are disabled; the normal tour entry points remain available.
