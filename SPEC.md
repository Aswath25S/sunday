# Table Radar — Build Specification (low-cost edition)

> Hand this file to Codex. Put it at the repo root as `SPEC.md` and start with:
> *"Read SPEC.md end to end, then build Table Radar milestone by milestone (section 14). After each milestone, run its acceptance checks and commit."*

---

## 0. Instructions for the coding agent (read first)

1. **Work in milestones** (section 14). Finish one, meet its acceptance criteria, commit, then move on.
2. **Hard money rule: total OpenAI spend ≤ $10, all of it at build time.** The deployed site is **fully static**: no server code, no API routes, no keys, and no AI calls after deployment. OpenAI is the **only** paid service in this project. Do not add Google Places, SerpApi, Yelp or any other paid API.
   - Use free open data and plain Python/SQL/regex first.
   - Call an LLM only where this spec says so (section 7).
   - Every LLM step needs a `--dry-run` that prints estimated tokens and dollars before spending anything.
3. **Never invent data.** Every number on the site must trace to pipeline output or a seed file with a source URL. Unknown means "—", logged. Unverified URLs or facts get `verified: false`.
4. **Secrets stay on the laptop.** `OPENAI_API_KEY` is used only by the local pipeline. It must never be committed, uploaded to Vercel, or appear in the build output. Grep the export before deploying.
5. **Respect data licences and websites.**
   - Attribute Overture, Foursquare and OpenStreetMap as section 11 requires.
   - Obey `robots.txt`, rate-limit crawling, and identify the bot.
6. **This is an unofficial demo.** Do not use sunday's logo, wordmark, scribble icon, photography or illustrations. The theme is *inspired by* sunday's site (section 9), not a copy.
7. **Prefer simple, boring, working code.** Small modules, type hints, and tests for logic that matters: signal detection, grouping, customer matching, scoring, SQL guard.
8. **Document conflicts.** If a requirement conflicts with a licence or is technically impossible, record it and the alternative you chose in `docs/DECISIONS.md`.
9. **This is a one-off snapshot, not a running service.** The pipeline runs once on the builder's laptop. Output is committed, the site is deployed to Vercel, and the link is sent. The site lives for a few weeks, then is taken down or frozen. **No cron, schedulers or background jobs.**

---

## 1. What we are building

**Table Radar** is a public, self-explanatory web app built as a job-application demo for the *Founder's Associate, Data & AI* role at **sunday** (sundayapp.com), a restaurant payments company.

It does two things with free public data:

1. **Prospect engine (sales):** across 3–4 US cities (expandable by rule), find and rank the restaurant **groups** sunday should sell to next. The evidence is **how each business operates**, read from open map data and the restaurant's own website: POS, reservations, locations, menu price level, private dining and large parties, loyalty vendor, existing pay-at-table. Existing sunday customers are excluded, and outreach is drafted for the top groups.
2. **Competitor watch (market-wide):** track known competitors, detect new entrants, and condense competitor news into a digest for any period (week / month / quarter / custom).

A **Brief** page combines both. An **Ask** page shows a library of plain-English questions answered at build time, each with the SQL behind it, plus a SQL box that runs any query in the visitor's browser (no AI, no server).

### The core pitch the product makes
> "These groups look exactly like the restaurants where sunday already wins: multi-venue, sit-down, on a POS sunday integrates with, running private dining and large parties, with a loyalty program sunday plugs into, and no pay-at-table product yet."

### The single most important requirement
The reviewer receives **one link and nothing else**: no video, memo or repo. Within about 2 minutes, without help, they must understand what the product is, see what it found, and try it (section 8).

### Audience
- **sunday's CEO Office:** CEO Victor Lugger, Chief of Staff, leadership. Non-technical, busy, often on a phone.
- **sunday's Tech Team:** they grade a technical case study and want to see SQL, Python, data quality and evaluation.

---

## 2. Domain context about sunday (use in prompts and copy)

Store this as `data/seed/sunday_context.md` and inject it into the LLM prompts that need it. Facts were gathered from sundayapp.com in Nov 2026. Keep the source URLs.

- **What sunday does.** Guests scan a QR code at the table, see the live bill, split it, tip and pay on their phone in about 10 seconds, with no app download. sunday integrates with the restaurant's existing POS instead of replacing it. Source: https://sundayapp.com/digital-bill/
- **Products:**
  - sunday Pay (Digital Bill);
  - sunday Ordering (Hybrid: order, reorder and pay from one QR);
  - Smart Handhelds;
  - Guest Platform;
  - Click & Collect, Pre-ordering and Pre-payment;
  - an AI suite: AI Menu, AI Tips, AI Reconciliation, AI Online Reputation, AI Guest Insights, Business and Customer Analytics.

  Source: https://sundayapp.com/hospitality-ai/
- **Integrations publicly listed:**
  - **POS:** Toast, Clover, Lightspeed, NCR (Voyix/Aloha), Oracle Micros.
  - **Loyalty:** Paytronix (preferred), Como, Thanx, Leat.
  - **Aggregator:** Olo.
  - In the US, terminals are mainly available for NCR Aloha merchants.
  - The demo form also asks about Square, SpotOn and Upserve, which are **not** listed partners.

  Sources: https://sundayapp.com/partners/ and https://sundayapp.com/faq/
- **NCR Voyix's Aloha Pay-At-Table is powered by sunday.** Source: https://thefintechtimes.com/ncr-voyix-brings-qr-powered-pay-at-table-software-solution-to-us-restaurants/
- **US pricing:** Standard $199/month; Premium $299/month (adds loyalty integrations and the Enterprise Pack); QR codes $5 each; optional physical onboarding $299; live in 7 days. Source: https://sundayapp.com/pricing/
- **Ideal customer (from case studies):** full-service, mid-to-upmarket, multi-venue restaurant groups. The US is sunday's #1 market.
- **Case studies** (`data/seed/case_studies.json`). Profile fields are used for matching (section 5.8):

| id | group | city | venues | profile hints | key facts | url |
|---|---|---|---|---|---|---|
| parched | Parched Hospitality Group | New York | ~10 | trendy full-service, brunch | +10% top-line revenue; 12% faster table turns; +8% spend per head; 84% of reviews via sunday in first 3 months; 48,000 emails in 8 months | https://sundayapp.com/how-parched-hospitality-group-grew-top-line-revenue-10-with-sunday/ |
| four-corners | Four Corners | Chicago | multi | sports bars / taverns, large groups | 6,057 five-star reviews in 6 months; rating 4.3 → 4.8; 55% pay via QR; +11% average check; 22% tip rate; 6 min saved per table | https://sundayapp.com/how-90-of-four-corners-google-reviews-are-generated-by-sunday/ |
| lettuce | Lettuce Entertain You | Chicago | 50+ | large multi-concept group | 550,000 emails in 6 months; 486,000+ feedback items; 7 min saved per table; 22% tip rate; 34% pay via QR | https://sundayapp.com/how-lettuce-entertain-you-built-a-550000-email-database-with-sunday/ |
| dineamic | DineAmic Hospitality | Chicago | multi | upscale bars / restaurants | Bar La Rue rating 4.28 → 4.8; 4,239 five-star reviews; 79% via sunday | https://sundayapp.com/how-dineamic-hospitality-went-from-4-3-to-4-8-stars-on-google-with-sunday/ |
| parker | Parker Hospitality (The Hampton Social) | multi | multi | high-volume social dining | 17,000+ five-star Google reviews | https://sundayapp.com/how-parker-hospitality-maintains-excellence-at-scale-with-sunday/ |

- **Known sunday customers.** Seed `data/seed/sunday_customers.csv`, columns `brand,parent_group,source_url,verified`. Use the logo walls on https://sundayapp.com/, https://sundayapp.com/digital-bill/ and https://sundayapp.com/smart-handheld/, plus the case studies above. As of Nov 2026 they include:
  - Lettuce Entertain You, Boka Restaurant Group, Hogsalt, Gibsons, Four Corners, Ranalli's, DineAmic, Parched Hospitality Group, Parker Hospitality / The Hampton Social;
  - Bareburger, Boqueria, Chickie's and Pete's, Fado, Little Goat Diner, Chops, Alla Vita, Au Cheval, BrewDog, Ballyhoo, UNCO, Land and Sea Dept, Tin Lizzy's, Tiny Lou's;
  - Innovative Dining Group, McNellie's Group, Whitehall Tavern, Two Urban Licks, Six Feet Under, Rreal Tacos, RPM Italian, Rosa Mexicano, Ramen-San, Pizza Portofino, Momotaro, La Pecora Bianca, Imperfecto, Delbar;
  - Vandelay Hospitality, Westville, Rubirosa, Gjelina, The Boathouse.

  Fill `parent_group` where known (e.g. RPM Italian and Ramen-San → Lettuce Entertain You; Au Cheval → Hogsalt; Little Goat Diner → Boka; Ranalli's → Four Corners; Bar La Rue → DineAmic) and mark the rest `verified: false`.
- **Competitive landscape:** Toast, Square and Lightspeed sell their own pay-at-table and mobile checkout. Toast also lists sunday on its integrations marketplace (partner and competitor). Specialists include me&u / Mr Yum and Qodeup.
- **Sensitive topic.** A June 2026 lawsuit alleges sunday hides a mandatory guest platform fee. **Never mention fees or the lawsuit in the UI, findings, digests or outreach.** Competitor news about sunday's fees is excluded from digests.

---

## 3. Architecture

```
┌──────────── Offline pipeline (Python, run ONCE on the builder's laptop) ────────────────┐
│ Overture Places + Foursquare OS Places (free) ─► venues ─► full-service filter           │
│ US Census County Business Patterns (free) ─► market size per city                       │
│ Restaurant websites (free crawl) ─► signals: POS, reservations, locations, menu prices,  │
│   private dining / large parties, loyalty, pay-at-table, sunday links                     │
│ Groups ─► sunday-customer check ─► scoring (Fit × Opportunity × Competition + Proof)      │
│ OpenAI (small budget): outreach for top groups, group-name fallback, findings draft       │
│ City yield ─► expansion rule                                                             │
│ Competitors: news RSS, Wayback pages, job boards, App Store ─► events ─► digests         │
│ Export: DuckDB ─► Parquet (Ask) + precomputed JSON (pages) using shared .sql files        │
└──────────────────────────────────────────────────────────────────────────────────────────┘
                     │ commit data snapshot ─► Vercel deploy (one time)
┌──────────── Web app (Next.js static export on Vercel, Hobby plan) ───────────────────────┐
│ 100% static files: HTML/JS/CSS + JSON + Parquet. No API routes, no env vars, no keys.     │
│ MapLibre map (free tiles) • DuckDB-WASM in the browser for "Run SQL" and the SQL box      │
│ All AI output (outreach, digests, findings, Ask answers) was generated at build time.     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### Stack
- **Pipeline:**
  - Python 3.11+, managed with `uv`;
  - `duckdb` (with `spatial` and `httpfs` extensions), `polars` or `pandas`, `httpx` (async), `pydantic` v2;
  - `typer` (CLI), `tenacity` (retries), `rapidfuzz`, `selectolax` or `beautifulsoup4`, `tldextract`;
  - `pypdf` (PDF menus), `feedparser`;
  - `overturemaps` (official Overture CLI/Python package), `openai` (official SDK), `pytest`.
- **Web:**
  - Next.js (App Router) + TypeScript with **`output: 'export'`** (static HTML export; `generateStaticParams` for every group and competitor page), Tailwind CSS;
  - `@duckdb/duckdb-wasm`;
  - `maplibre-gl` with free vector tiles (OpenFreeMap; no key);
  - ECharts or Recharts;
  - `driver.js` (tour);
  - `vitest` and `playwright`.
- **Hosting:** Vercel Hobby serving the static export, with a public URL and no login. No serverless functions, environment variables, database or scheduler. (Because it's static, the same folder could also be hosted on Netlify, Cloudflare Pages or GitHub Pages.)

### Repository layout
```
table-radar/
  SPEC.md
  AGENTS.md                  # one line: "Follow SPEC.md"
  .env.example
  docs/DECISIONS.md  docs/TEARDOWN.md
  pipeline/
    pyproject.toml
    radar/
      cli.py  config.py  llm.py  budget.py
      sources/overture.py  sources/foursquare.py  sources/census.py
      venues/conflate.py  venues/classify.py
      web/fetch.py  web/signals.py  web/menu_prices.py
      groups/cluster.py
      customers/match.py
      scoring/score.py  scoring/proof.py
      outreach/generate.py
      cities/yield_.py  cities/expand.py
      competitors/seeds.py news.py pages.py wayback.py jobs.py appstore.py classify.py dedupe.py entrants.py digest.py
      findings/draft.py
      eval/sample.py  eval/label_server.py  eval/metrics.py
      export/run_sql.py  export/to_parquet.py
    tests/
  data/
    seed/ cities.yaml competitors.yaml signal_patterns.yaml sunday_customers.csv
          case_studies.json sunday_context.md scoring.yaml openai_prices.yaml
    overrides/ groups.csv customers.csv entrants.yaml findings.md
    eval/ signal_labels.csv
    raw/          # gitignored cache (open-data extracts, HTML)
    warehouse/    # gitignored radar.duckdb
  web/
    app/ (pages, section 8; no app/api directory)
    components/  lib/sql/*.sql  lib/duckdb.ts  lib/sqlGuard.ts
    public/data/*.json  public/data/*.parquet
```

---

## 4. Data model (DuckDB `data/warehouse/radar.duckdb`)

All tables carry `run_id`. Primary keys are shown first.

**Restaurant and prospect tables**
- `runs(run_id, started_at, finished_at, command, http_requests, openai_input_tokens, openai_output_tokens, est_cost_usd, notes)`
- `cities(city_id, name, state, cbsa_code, bbox_json, status['active','reference','candidate'], added_reason)`
- `city_market(city_id, cbsa_code, census_year, full_service_establishments, source_url)`
- `venues(venue_id, city_id, name, lat, lng, address, website, website_domain, phone_present(bool), category, category_source, brand_name, brand_wikidata, overture_id, fsq_place_id, overture_confidence, sources_json, is_full_service, full_service_reason, has_website)`
  - `venue_id` is a stable hash.
  - Store only whether a phone exists (`phone_present`), not the number.
- `venue_pages(venue_id, url, page_kind['home','menu','locations','about','private_dining','reservations','other'], http_status, fetched_at, text_hash)`
  - Text is stored in the gitignored cache only.
- `venue_signals(venue_id, signal_type, vendor_or_value, evidence_url, evidence_snippet, confidence, detector['regex','pdf','llm'])`
  - `signal_type` ∈ {`pos`, `ordering`, `reservations`, `loyalty`, `private_dining`, `large_party`, `events`, `brunch`, `bar_program`, `locations_page`, `pay_at_table`, `sunday_link`, `aloha_pay_at_table`, `gift_cards`}.
- `venue_menu_price(venue_id, n_prices, median_main_price, price_band['$','$$','$$$','$$$$'], source_url, confidence)`
- `groups(group_id, name, slug, method['override','domain','locations_page','website_text','name_pattern','singleton'], website_domain, evidence_snippet)`
- `group_venues(group_id, venue_id)`
- `customer_matches(group_id, status['confirmed','likely','possible','none_found'], reason, evidence_url, matched_brand)`
- `group_features(group_id, n_venues_scope, n_cities, price_band_mode, median_main_price, sit_down_share, pos_vendor, pos_fit, has_private_dining, has_large_party, has_events, loyalty_vendor, loyalty_integrated, reservations_vendor, has_brunch, has_bar_program, competitor_pat_vendor, customer_status, matched_case_study_id, match_reasons_json)`
- `group_scores(group_id, fit, opportunity, competition_mult, proof_bonus, total, qualified, rank_overall, rank_city, score_version)`
- `outreach(group_id, why_now_json, proof_line, email_subject, email_body, call_opener, est_arr_usd, model, prompt_version, guard_passed)`
- `city_yield(city_id, venues_total, full_service_venues, with_website, scanned, groups, qualified_groups, qualified_venues, est_arr_usd, competitor_pat_share, sunday_presence, market_full_service_establishments)`

**Reference tables**
- `case_studies(...)` and `sunday_customers(...)`, loaded from seeds.

**Competitor tables**
- `competitors(competitor_id, name, slug, category['pos_platform','partner_and_rival','pat_specialist','payments','other'], hq_country, markets_json, website, status['tracked','candidate','rejected'], description, verified)`
- `competitor_sources(source_id, competitor_id, kind['newsroom','rss','pricing_page','product_page','changelog','careers_greenhouse','careers_lever','careers_ashby','appstore','google_news_query'], url_or_query, verified)`
- `page_snapshots(source_id, captured_at, origin['live','wayback'], text_hash, text)`
- `competitor_events(event_id, competitor_id, event_date, source_kind, url, title, publisher, raw_excerpt, event_type['product_launch','product_update','pricing_change','funding','partnership','acquisition','expansion','hiring_signal','leadership','other'], importance(1-5), summary, so_what_for_sunday, dedupe_key, model)`
- `entrant_candidates(candidate_id, name, website, first_seen, evidence_urls_json, what_they_do, markets_json, funding_note, proximity_to_sunday(1-5), status['pending','approved','rejected'], reviewer_note)`
- `digests(digest_id, period_type['week','month','quarter','custom'], start_date, end_date, json, model, created_at)`

### Views exported for the Ask page and SQL box
- `v_cities`
- `v_groups`: name, city, venues, POS, price band, private dining, loyalty, scores, qualified, est_arr, case study, competitor, customer_status.
- `v_venues`: name, city, group, category, price band, POS, reservations vendor, pay-at-table vendor.
- `v_signals_by_group`
- `v_competitor_events`
- `v_competitors`
- `v_entrants` (approved only)

---

## 5. Module 1: Prospect engine

### 5.1 Cities (config-driven)
`data/seed/cities.yaml`:
```yaml
reference:            # sunday stronghold: used for validation and "what a win looks like", not ranked as prospects
  - {id: chicago, name: Chicago, state: IL}
initial:              # default 4 starting cities (sunday has offices in all of them)
  - {id: nyc, name: New York, state: NY}
  - {id: miami, name: Miami, state: FL}
  - {id: dallas, name: Dallas, state: TX}
  - {id: la, name: Los Angeles, state: CA}
expansion_candidates: # ranked at runtime by Census full-service counts (5.10)
  - houston, austin, nashville, boston, washington_dc, philadelphia, denver, las_vegas,
    atlanta, san_francisco, seattle, scottsdale
rules:
  min_qualified_groups_per_city: 25
  target_total_qualified_groups: 150
  max_active_cities: 8
```
- **Scan area:** use the city's core urban area, not the whole metro, to keep crawl size sensible. For example: Manhattan + Brooklyn for NYC, Miami + Miami Beach, Dallas city, and LA city plus Santa Monica, West Hollywood and Beverly Hills.
- Store each bbox/polygon in `cities.bbox_json`.
- Record the chosen areas in DECISIONS.

### 5.2 Venue enumeration (free open data)
1. **Overture Maps Places** (primary).
   - Download places per city bbox with the `overturemaps` package (`overturemaps download --bbox=W,S,E,N -f geoparquet --type=place`), or query the public S3/Azure GeoParquet release with DuckDB.
   - Use the latest release and record the version.
   - **Schema note:** as of the Sept 2026 release, `categories` was replaced by `basic_category` and `taxonomy`. Use whatever the current release provides and document it.
   - Keep: name, category fields, websites, socials, brand (+ wikidata), address, `confidence`, sources.
2. **Foursquare Open Source Places** (secondary, to fill gaps and cross-check).
   - Free under Apache 2.0, as Parquet (Hugging Face or the public S3 bucket). Use the latest `release/dt=…` and verify the path.
   - Filter by bbox and restaurant/bar category IDs. Drop rows with `date_closed`.
3. **Conflate** (`venues/conflate.py`).
   - Match Overture ↔ Foursquare within 75 m with name similarity ≥ 85 (rapidfuzz `token_set_ratio`), or the same website domain within 300 m.
   - Merge fields, preferring Overture and filling blanks from Foursquare. Keep both IDs and `sources_json`.
4. **Full-service classification** (`venues/classify.py`). Store `full_service_reason`.
   - **Include:** restaurant subcategories (american, italian, steakhouse, seafood, mexican, japanese, french, mediterranean, gastropub, brasserie, etc.), bars/pubs/taverns/sports bars, and brunch spots.
   - **Exclude:**
     - fast food, cafés and coffee shops, bakeries, dessert/ice cream, juice bars, food trucks, food courts, delivery-only;
     - national quick-service brands (brand wikidata present and category fast-food/quick-service).
   - **Require:** `overture_confidence ≥ 0.7` (if from Overture) and no closed flag.
   - **Upgrade:** a website signal of reservations later sets `is_full_service=true` even if the category was ambiguous.
   - Venues without a website are kept for counts and shown as "unscored (no website)".

### 5.3 Market size (US Census, free)
- Use the **County Business Patterns** API (latest available year) for NAICS **722511 – Full-Service Restaurants** at the metro (CBSA) level.
- Store results in `city_market` with the year and source URL.
- A free Census API key is optional; the API also works at low volume without one.
- In the UI this is labelled "Full-service restaurants in the metro (US Census, {year})", next to "Found in open data" and "Scanned". Coverage is shown as a ratio, never claimed as complete.

### 5.4 Website scan (plain Python, no AI)
- **Fetch per venue with a website:**
  - the homepage;
  - up to 6 internal links whose URL or anchor matches `menu|food|dinner|lunch|brunch|drinks|reserv|book|private|events|parties|groups|catering|locations|our-restaurants|about|gift|order|loyalty|rewards`.
  - Download linked PDF menus (≤ 5 MB) and extract text with `pypdf`.
- **Crawl rules:**
  - Respect `robots.txt`.
  - One request per second per domain, up to 16 domains in parallel.
  - 10 s timeout; User-Agent from `.env`.
  - Cache everything in `data/raw/`.
  - Stop for a domain on 403/429.
  - Make the scan resumable.
- **Detect signals** with `data/seed/signal_patterns.yaml`: regex on URLs, script/iframe sources and visible text. Store `evidence_url` and an `evidence_snippet` of ≤ 20 words. Starter patterns (Codex: verify, extend and unit-test each):
```yaml
pos:            # integration fit tiers in scoring.yaml
  toast:      ["toasttab\\.com", "order\\.toasttab\\.com", "toast-?tab"]
  clover:     ["clover\\.com/online-ordering", "\\bclover\\.com\\b"]
  lightspeed: ["lightspeedhq\\.com", "order\\.lightspeed"]
  ncr_aloha:  ["ncrvoyix\\.com", "aloha ?online ?ordering", "alohaenterprise"]
  micros:     ["simphony", "micros"]            # low confidence: require 2 hits
  square:     ["squareup\\.com", "square\\.site"]
  spoton:     ["spoton\\.com", "order\\.spoton"]
  upserve:    ["upserve\\.com"]
ordering:     {olo: ["olo\\.com"], chownow: ["chownow\\.com"]}
reservations: {opentable: ["opentable\\.com"], resy: ["resy\\.com"], sevenrooms: ["sevenrooms\\.com"], tock: ["exploretock\\.com"], yelp_res: ["yelp\\.com/reservations"]}
loyalty:      {paytronix: ["paytronix"], thanx: ["thanx\\.com"], como: ["como\\.com"], leat: ["leat\\.com"]}
pay_at_table: {meandu: ["meandu\\.", "mryum\\.com"], qodeup: ["qodeup\\.com"], toast_order_pay: ["toasttab\\.com/.*order-and-pay"]}
sunday_link:  ["sundayapp\\.(com|restaurant)"]          # verify any other customer-facing sunday domains
aloha_pay_at_table: ["aloha pay[- ]at[- ]table"]
text_signals:
  private_dining: ["private dining", "private room", "private events?", "buy-?outs?"]
  large_party:    ["large parties", "large groups?", "parties of (?:8|10|12)", "group dining", "groups? of \\d+"]
  events:         ["host your event", "event space", "celebrations", "rehearsal dinner"]
  brunch:         ["\\bbrunch\\b"]
  bar_program:    ["happy hour", "cocktail menu", "craft cocktails", "sports bar", "game day"]
  gift_cards:     ["gift cards?"]
  locations_page: ["our locations", "find a location", "locations"]
```
- **Menu price level** (`web/menu_prices.py`):
  - From menu pages and PDFs, extract prices with regex (e.g. `\$?\s?\d{1,3}(?:\.\d{2})?` on lines that look like dish lines).
  - Drop values < $5 or > $150.
  - Keep the upper-middle of the distribution as a "main course" proxy (median of the top 60% of prices).
  - Bands: < $15 → `$`; $15–25 → `$$`; $25–40 → `$$$`; > $40 → `$$$$`.
  - Require ≥ 8 prices, otherwise `—`.
  - Label it "approx. main-course price from the menu".

### 5.5 Group detection (unit of sale = restaurant group)
Apply in order and record `method` and `evidence_snippet`:
1. **Override:** `data/overrides/groups.csv` (`venue_id,group_name`).
2. **Shared website domain:** via `tldextract`, excluding generic hosts (squarespace, wix, godaddysites, toasttab, linktr.ee, instagram, facebook, google sites, bento, popmenu, spothopper).
3. **Locations page:** addresses listed on a venue's locations or "our restaurants" page are matched to other venues within 75 m. Those venues join the group.
4. **Website text** (regex first): phrases like "a ___ Restaurant Group concept", "© 20xx ___ Hospitality", "part of the ___ family".
   - **LLM fallback** (small model, structured output `{group_name|null, evidence}`) only for venues that share a footer copyright or "our restaurants" text that regex can't parse. Cap at 800 calls.
   - Fuzzy-merge group names with ratio ≥ 90.
5. **Name pattern:** the same base name with a location suffix.
6. **Singleton.**

Groups can span cities (`n_cities`). Group pages show "Grouped because: …".

### 5.6 sunday-customer check (exclude existing customers)
Each group gets `customer_status` from four checks, highest wins:

| status | check |
|---|---|
| **confirmed** | The group or brand matches `sunday_customers.csv` or a case study (fuzzy name ≥ 90 on venue, brand or group, or `parent_group`), or `data/overrides/customers.csv` |
| **likely** | Any venue's website links to or embeds a sunday domain (`sunday_link` signal) |
| **possible** | Any venue advertises Aloha Pay-At-Table (powered by sunday) |
| **none_found** | No signal |

- **Propagation:** if any venue in a group matches, the **whole group** takes that status.
- **Exclusion:** `confirmed`, `likely` and `possible` groups are **excluded from prospects** and listed on the Method page under "Matched existing customers" with their reason.
- **Wording:** prospects display **"No sunday signal found"**, never "Not a sunday customer".
- **Caveat on the Method page:** sunday serves 5,000+ restaurants but names only a few dozen publicly, and its QR codes live on tables rather than websites. Some prospects may already be customers, and sunday's CRM would settle it instantly.
- Confirmed customers feed the validation in 5.9.

### 5.7 Scoring (weights in `data/seed/scoring.yaml`, versioned)
All component scores are 0–100 and computed at group level over venues in active cities.

**Fit: "do they look like a sunday customer?"**

| feature | transform | weight |
|---|---|---|
| venues in scope | 1→0, 2→40, 3–5→70, 6–9→90, 10+→100 | 0.30 |
| price band (mode; fall back to category-based guess, flagged) | $→15, $$→70, $$$→100, $$$$→85, unknown→50 | 0.20 |
| sit-down evidence (share of venues with a reservations link/text or a full-service category) | share × 100 | 0.20 |
| POS fit | integrated (toast, clover, lightspeed, ncr_aloha, micros) 100 / unknown 60 / not integrated (square, spoton, upserve) 30 | 0.30 |

**Opportunity: "do they have the problems sunday solves?"**

| feature | why it matters | transform | weight |
|---|---|---|---|
| private dining / large parties / events | bill splitting and slow checkout at big tables | any → 100, else 0; +bonus if on ≥ 50% of venues | 0.35 |
| loyalty vendor sunday integrates (Paytronix, Thanx, Como, Leat) | Premium-plan fit, guest-data story | integrated 100 / other loyalty 50 / none 0 | 0.20 |
| reservations platform (OpenTable, Resy, SevenRooms, Tock) | table-turn-driven business | yes 100 / no 0 | 0.15 |
| brunch or bar program | high-volume, group-heavy services | yes 100 / no 0 | 0.15 |
| multi-city | bigger single deal | 1 city 0 / 2 → 70 / 3+ → 100 | 0.15 |

**Competition multiplier:**
- 1.0 if no other pay-at-table is detected;
- 0.75 if a competitor's pay-at-table is detected;
- groups with any sunday customer status are excluded before scoring.

**Proof bonus:** +3 if a confirmed sunday customer operates in the same city (local social proof).

**Total** = `(0.6*Fit + 0.4*Opportunity) * competition_mult + proof_bonus`.

**Qualified** if `total ≥ 60` (configurable).

**Unscored:** groups whose venues all lack websites are listed separately as "unscored (no website)".

**Estimated value (subscription only, list price):**
`est_arr = venues_in_scope × (299 if venues_in_scope ≥ 4 or loyalty_integrated else 199) × 12`.
Label: "Subscription at list price; excludes payment revenue."

### 5.8 Proof matching
Match each qualified group to the nearest case study using a simple similarity over: venue-count band, price band, private dining/large parties, bar/sports-bar program, brunch, loyalty, and same city.
- Store `matched_case_study_id` and `match_reasons_json` (e.g. `["multi-venue (6)", "large-party program", "same city as Four Corners"]`).
- The proof line uses only these reasons and the case study's published facts.

### 5.9 Validation (shown on the Method page)
- **Known-customer backtest.** Compute **Fit** for confirmed sunday-customer groups in the reference and active cities. The `sunday_link` signal is excluded from features, so nothing leaks. Report:
  - the median Fit percentile of customers vs all groups;
  - the share of customers in the top quartile.
- Target: median ≥ 75th percentile. If it misses, adjust weights once, record before/after in DECISIONS, and show both. Don't overfit.
- **Signal detector accuracy** (no AI cost):
  - `radar eval sample --n 100` picks 100 random scanned venues.
  - The builder visits each website and labels POS vendor, reservations vendor, private dining/large party (y/n), loyalty vendor and price band, using a tiny local labelling page (`radar eval label`).
  - `radar eval score` reports precision and recall per signal, plus price-band accuracy, to `public/data/eval.json`, with 5 example errors.

### 5.10 City yield and expansion
- After scoring, compute `city_yield`.
- `radar cities expand --next`:
  - **Rank** candidates by Census full-service establishments (free).
  - **Activate** the next one if *any* of these hold: an active city has fewer than `min_qualified_groups_per_city` qualified groups; total qualified groups < `target_total_qualified_groups`; and `max_active_cities` hasn't been reached.
  - **Record** `added_reason`, e.g. "Miami yielded 19 qualified groups (<25)".
- The UI shows each city's yield and, for expanded cities, why they were added.

### 5.11 Outreach generation (top 60 overall + top 10 per city, ~100 groups)
- OpenAI Responses API with Structured Outputs:
```json
{"why_now":[{"point":"≤ 22 words","evidence":["signal_type:vendor_or_value"]}],
 "proof_line":"≤ 25 words, must reference matched case study id",
 "email_subject":"≤ 8 words",
 "email_body":"≤ 120 words, plain text, addressed to 'the operations team at {group}'",
 "call_opener":"≤ 40 words"}
```
- **Inputs:** `sunday_context.md` (cached prefix), group features with evidence, the matched case study and its reasons.
- **Prompt rules:**
  - use only the provided facts;
  - no invented people or contacts;
  - never mention fees;
  - never disparage competitors;
  - say a group "uses" a vendor only if a signal says so;
  - tone: warm, direct, hospitality-literate.
- **Code guard after generation:**
  - every number in the output appears in the inputs;
  - the case-study id matches;
  - every `evidence` item exists in `venue_signals` for this group;
  - banned words: "fee", "fees", "lawsuit".

  Regenerate once on failure, otherwise `guard_passed=false` and hide the draft.
- **Never collect or display individuals' contact details.**

---

## 6. Module 2: Competitor watch (market-wide)

### 6.1 Seed list (`data/seed/competitors.yaml`)
Codex discovers and verifies each company's URLs (newsroom, pricing, product/changelog, careers board, App Store IDs) and sets `verified: true` only after a successful fetch.

**Tracked (core):**
- Toast (`partner_and_rival`)
- Square / Block (`pos_platform`)
- Clover / Fiserv (`pos_platform`)
- Lightspeed (`partner_and_rival`)
- NCR Voyix (`partner_and_rival`)
- SpotOn (`pos_platform`)
- Shift4 / SkyTab (`payments`)
- Olo (`partner_and_rival`)
- me&u (incl. Mr Yum) (`pat_specialist`)
- Qodeup (`pat_specialist`)
- Up n' Go (`pat_specialist`)
- Eats365 (`pos_platform`)
- Qu (`pos_platform`)

**Candidates to verify** (`status: candidate`): Rooam, Yoello, Obypay, Innovorder.

Markets of interest: US, UK, France. The watch is not limited to the prospect cities.

### 6.2 Collectors (all free, run once at build time over a 12-month window)
| collector | method | notes |
|---|---|---|
| `news.py` | Google News RSS `https://news.google.com/rss/search?q={query}&hl=en-US&gl=US&ceid=US:en`, plus `en-GB/GB` and `fr/FR` variants. Query per competitor, e.g. `"Toast" (restaurant OR "pay at the table" OR payments)` | **Backfill** month by month with `after:YYYY-MM-DD before:YYYY-MM-DD`. Store title, link, publisher, date and the RSS snippet only. Never store or show full article text. |
| `pages.py` | Capture the visible text of pricing, product and changelog pages now; diff against the latest Wayback snapshot | Ignore diffs under 2% of tokens or nav/footer-only changes |
| `wayback.py` | CDX API `https://web.archive.org/cdx/search/cdx?url={url}&output=json&from={yyyyMM}&collapse=timestamp:6` → monthly snapshots | Builds a 12-month pricing and product history |
| `jobs.py` | Greenhouse `https://boards-api.greenhouse.io/v1/boards/{token}/jobs`, Lever `https://api.lever.co/v0/postings/{company}?mode=json`, Ashby `https://api.ashbyhq.com/posting-api/job-board/{name}` | Current open roles. Hiring signals: new geography, new product area ("pay at table", "payments", "AI"), team spikes |
| `appstore.py` | iTunes Lookup `https://itunes.apple.com/lookup?id={id}&country=us` | Version + release notes → `product_update` events |

### 6.3 Classification and dedupe
- **Pre-filter first, free:**
  - drop items whose title and snippet contain none of the competitor's name variants;
  - drop items that only mention stock price.
- **Classify** each remaining item with the **small model**, batched 25 per request through the Batch API. Output: `relevant`, `event_type`, `importance 1–5`, `summary ≤ 30 words (own words)`, `so_what_for_sunday ≤ 25 words`, `mentions_sunday`, `about_sunday_fees`, `event_date`.
- **Importance rubric:**
  - 5 = a direct move on sunday's core (pay-at-table / QR checkout launch, or big funding for a direct rival);
  - 4 = pricing change, a major partnership, or entry into US/UK/FR full-service dining;
  - 3 = notable product update or hiring signal;
  - 2 = minor;
  - 1 = noise.
- Exclude `about_sunday_fees=true` items from everything public.
- **Dedupe:** canonicalise URLs (strip UTM), then cluster titles with rapidfuzz `token_set_ratio ≥ 88` within ±3 days. Keep the most authoritative source (newsroom > trade press > other).

### 6.4 New-entrant radar
- **Sources:**
  - **Google News queries** (US/UK/FR): `"pay at the table" startup`, `"QR code" restaurant payments raises`, `restaurant "order and pay" seed round`, `"paiement à table" startup`, `restaurant checkout app launch`.
  - **App Store Search:** `https://itunes.apple.com/search?term={term}&entity=software&country={us|gb|fr}` with terms like "pay at table", "split restaurant bill", "scan to pay restaurant".
  - **Hacker News (Algolia):** `https://hn.algolia.com/api/v1/search?query=pay%20at%20table`.
- **Processing:** the small model extracts company names not already tracked and drafts `what_they_do`, `markets`, `funding_note`, `proximity_to_sunday 1–5`, `evidence_urls`. Cap at 150 candidates. Status starts as `pending`.
- **Human approval:** in `data/overrides/entrants.yaml`. Only approved entrants appear publicly.

### 6.5 Digests
- **Precompute:**
  - **weekly (52):** small model;
  - **monthly (12) and quarterly (4):** larger model.
- **Input:** events in range sorted by importance (top 40).
- **Output schema:**
```json
{"headline":"≤ 14 words",
 "top_moves":[{"text":"≤ 30 words","event_ids":["..."]}],
 "trends":[{"text":"≤ 35 words","competitor_ids":["..."],"event_ids":["..."]}],
 "new_entrants":[{"text":"≤ 25 words","candidate_id":"..."}],
 "so_what_for_sunday":[{"text":"≤ 30 words","event_ids":["..."]}],
 "quiet_competitors":["competitor_id"]}
```
- **Code check:** drop any item whose IDs don't exist.
- **Custom ranges (no AI, static):** the Custom tab lets the visitor pick start and end dates. The browser then filters the bundled `events.json` and shows the matching events grouped by competitor and sorted by importance, using the stored per-event summaries and "so what" lines. It also lists the precomputed weekly, monthly and quarterly digests that overlap the range.

---

## 7. AI usage and the $10 budget

### 7.1 Client wrapper (`pipeline/radar/llm.py`, `web/lib/openai.ts`)
- Official SDK, **Responses API**, **Structured Outputs** (`strict: true`), low temperature.
- **Models from env vars, never hard-coded:**
  - `OPENAI_MODEL_FAST`: the current small, cheap GPT model;
  - `OPENAI_MODEL_SMART`: a stronger GPT model, used sparingly.
  - Check the OpenAI pricing page at build time and fill `data/seed/openai_prices.yaml` (per 1M input/output tokens, batch discount). Record the choices in DECISIONS.
- **Batch API** for bulk classification. Keep static prompt prefixes identical to benefit from prompt caching.
- **Tracking and limits:**
  - Log tokens and estimated cost per call to `runs`.
  - Stop and raise when the cumulative pipeline cost exceeds `OPENAI_BUDGET_USD`.
  - Every LLM command supports `--dry-run`, which prints the item count, estimated tokens and estimated dollars.

### 7.2 Budget plan (targets; the dry-run must confirm before spending)
| step | model | volume | target cost |
|---|---|---|---|
| Group-name fallback | fast | ≤ 800 short snippets | ≤ $0.50 |
| Competitor news classification | fast (batch) | ~2–3k items | ≤ $1.00 |
| Entrant extraction | fast | ≤ 150 | ≤ $0.25 |
| Weekly digests | fast | 52 | ≤ $0.50 |
| Monthly + quarterly digests | smart | 16 | ≤ $1.00 |
| Outreach | smart | ~100 groups | ≤ $1.50 |
| Findings draft + city takeaways | smart | ~6 calls | ≤ $0.25 |
| Ask library: NL → SQL for ~25 questions | smart | 25 | ≤ $0.25 |
| Re-runs / mistakes buffer | — | — | ≤ $2.75 |
| **Pipeline total (`OPENAI_BUDGET_USD`)** | | | **≤ $9.00** |
| **Live site** | none, the site is static | | **$0** |
| **Hard cap on the OpenAI project** | | | **$10.00** |

- **Hard cap setup:** the builder creates one dedicated OpenAI project with a **$10 hard budget limit** in the OpenAI dashboard and uses one key from it, on the laptop only. This cap is the real safety net.
- **If the dry-run total exceeds the plan:** reduce outreach to the top 60 groups, generate weekly digests only for the last 13 weeks, and lower the classification volume, in that order.

### 7.3 Ask library (NL → SQL, generated at build time)
- **Build step** (`radar ask build`): for each question in `data/seed/ask_questions.yaml` (~25), the smart model writes SQL from the schema of the exported views plus few-shot examples. Output: `{sql, explanation ≤ 25 words, chart_hint: 'table'|'bar'|'line'}`.
- **Validation:** the pipeline runs each query in DuckDB, retries once with the error message if it fails, then stores `{question, sql, explanation, chart_hint, result_rows (≤ 200)}` in `public/data/ask.json`. The builder reviews the library before export.
- **Question set:** cover sales, cities, POS, competitors and entrants, for example:
  - "Which groups in Miami have 4+ venues and use Toast?"
  - "Top 10 groups with private dining and a loyalty program sunday integrates with"
  - "Which city has the highest share of integrated-POS venues?"
  - "How many qualified groups already show another pay-at-table product?"
  - "Which multi-city groups qualify in two or more cities?"
  - "What did Toast do in the last 90 days?"
  - "New entrants approved this quarter"
- **On the site:** questions appear as searchable chips grouped by topic. Clicking one shows the answer (table or chart), the explanation and the SQL. The note reads: "AI wrote this SQL at build time; your browser can re-run or edit it."
- **SQL box (no AI):** visitors can edit any query, or write their own, and run it in the browser with DuckDB-WASM over `/data/*.parquet`.
- **Guard** (`web/lib/sqlGuard.ts`, ≥ 15 unit tests including injection attempts). It applies to the SQL box:
  - one statement;
  - starts with `SELECT` or `WITH`;
  - reject `ATTACH|COPY|INSTALL|LOAD|PRAGMA|CREATE|INSERT|UPDATE|DELETE|DROP|EXPORT|CALL|SET|read_csv|read_json|read_parquet|httpfs|http`;
  - only allowed view names;
  - `LIMIT ≤ 500`.

  Execution happens entirely in the visitor's browser, so nothing can reach a server.

### 7.4 Findings draft
`radar findings draft` produces `data/overrides/findings.md`:
- 5–7 takeaways, each with a deep link (e.g. `/prospects?city=dallas&sort=total`) and the SQL id that backs it;
- a "First 30 days at sunday" section with 3–5 actions.

It's generated from aggregate JSON only, then **edited by the builder** before publishing.

---

## 8. Website: information architecture and self-explanation

### 8.1 Global rules
- **Lead with the answer:** each page opens with a one-sentence conclusion before any controls.
- **Provenance everywhere:** every KPI and chart has an ⓘ tooltip covering what it is, the source, the as-of date and a "Show SQL" link.
- **"Show SQL":** every table and chart is driven by a named file in `web/lib/sql/`. The pipeline executes the same files at build time (`export/run_sql.py`) to produce JSON. The UI shows that exact SQL, with an optional "Run in browser".
- **"Why?" on every score:** a panel showing components, weights, raw features and evidence links.
- **Plain language:** groups, venues, pay-at-table, POS, private dining. Define terms on first use.
- **Data snapshot stamp** in the header, e.g. "Data snapshot: 14 Nov 2026".
- **Deep links:** filter state lives in the URL.
- **Mobile first:** 375 px; tables become cards on small screens.
- **Speed:** static JSON. DuckDB-WASM loads only on `/ask` or on "Run".
- **Fully static:** every page must work from the exported files alone. There are no fetches to any API of ours or to OpenAI from the browser.
- **Unofficial label** in the footer and About: "Independent demo built for the Founder's Associate, Data & AI application at sunday. Not affiliated with or endorsed by sunday. Built from public, openly licensed data."
- **Attribution** in the footer and on the Method page (section 11).

### 8.2 Pages

**`/` Home**
- **Hero** (draft): "Who sunday should call next, and what competitors just did."
- **Subhead:** "Table Radar reads open map data and restaurants' own websites across US cities to find groups that look like sunday's best customers, and condenses the pay-at-table market into one brief."
- **KPI stat row:** qualified groups · cities scanned · est. subscription ARR in qualified groups · competitor moves in the last 30 days.
- **Buttons:** black pill "Take the 60-second tour"; outline pill "Skip to the tool".
- **"How it works":** 3 cards: Find (open data) → Read (their websites) → Rank & reach out.
- **Teasers:** top 3 findings; top 5 prospects.
- **Magenta CTA band:** "Read the findings".

**`/findings`**
- Renders `findings.md`, with each takeaway linked to its evidence.
- "First 30 days at sunday".
- Sticky left TOC.

**`/prospects`**
- One-sentence answer at the top.
- **City cards:**
  - Census full-service count (metro);
  - found in open data / with website / scanned;
  - qualified groups;
  - est. ARR;
  - share of venues on an integrated POS;
  - competitor pay-at-table share;
  - sunday presence (matched customers);
  - expansion reason, where relevant.
- **Map** (MapLibre + OpenFreeMap tiles): venues coloured by group score, with filters. Attribution visible.
- **Ranked table:** rank, group, cities, venues, POS, price band, private dining, loyalty, Fit, Opportunity, competitor badge, total, est. ARR, case study, and a "No sunday signal found" badge.
- **Filters:** city, POS fit, min venues, price band, private dining, loyalty, competitor present. Plus search.
- **Unscored list** (no website), collapsed.

**`/prospects/[slug]` Group profile**
- **Header:** name, cities, venues, total score, qualified badge, est. ARR, customer status badge.
- **Why this group, why now:** 3 bullets with evidence chips (each opens the source URL).
- **How they operate:** POS · reservations · locations · approx. main-course price · private dining / large parties · loyalty · brunch/bar program · existing pay-at-table. Each with the URL where it was found and a short snippet.
- **Score breakdown:** Fit, Opportunity, competition multiplier, with "Why?".
- **Venues:** list plus a mini-map.
- **Proof:** the matched case-study card with match reasons and a link to sunday's page.
- **Outreach:** subject, email and call opener, with copy buttons. Label: "AI-drafted from the evidence above."
- Sticky left TOC.

**`/competitors`**
- One-sentence answer at the top.
- Directory grid filtered by category and market.
- 12-month swimlane timeline.
- New entrants feed (approved only).

**`/competitors/[slug]`**
- Profile and relationship to sunday.
- Events with filters.
- Page-change history (before/after snippets).
- Hiring signals.

**`/digest`**
- Underline tabs: Week / Month / Quarter / Custom. Custom is a client-side event view, not an AI summary (section 6.5).
- Renders headline, top moves, trends, new entrants, "So what for sunday" and quiet competitors, each with source chips.

**`/brief`**
- One printable page for a chosen period: top 10 prospects, key competitor moves, new entrants, 3 recommended actions.

**`/ask`**
- Searchable library of ~25 precomputed questions as chips grouped by topic. Each shows the answer (table or chart), a one-line explanation and its SQL.
- An editable SQL box with a "Run" button (DuckDB-WASM in the browser) and a schema sidebar listing the views and columns.
- Note: "AI wrote these queries at build time. Your browser runs them, and you can edit them."

**`/method`**
- **Pipeline diagram (SVG):** Find → Classify → Read websites → Group → Check customers → Score → Draft → Watch → Digest.
- **Data sources** table with licence and as-of date.
- **Scoring formula** (rendered from `scoring.yaml`).
- **Signal detector accuracy** (precision/recall table + example errors).
- **Known-customer backtest** chart.
- **"Matched existing customers"** list with reasons.
- **Build cost:** actual OpenAI spend from `runs`.
- **Limits** (a dark section):
  - open data is incomplete;
  - not every restaurant has a website;
  - website signals can be stale or wrong;
  - menu prices are approximate;
  - grouping can be wrong;
  - some prospects may already be sunday customers;
  - news coverage depends on what competitors publish;
  - no sunday internal data is used;
  - this is a one-time snapshot.
- **Optional upgrade** note: Google ratings and reviews could be added for the top groups (appendix A).

**`/about`**
- Builder (`{{BUILDER_NAME}}`, `{{EMAIL}}`, `{{LINKEDIN}}`), why it was built, the disclaimer.

### 8.3 Guided tour (driver.js)
- Offered automatically on the first visit to `/`. Dismissal is stored in `localStorage` inside try/catch. Replay from a "?" pill.
- 6 steps:
  1. **Home KPI row:** "This is the market sunday hasn't won yet, across {n} cities, from free open data."
  2. **/prospects city cards:** "Each city's lead yield against its total market. Cities with too few leads trigger the next one."
  3. **Top table row:** "Groups are ranked by how closely they match sunday's best customers, and how much they'd gain."
  4. **Group page "How they operate":** "Every claim links to the page where we found it. Here's the email sunday's team could send today."
  5. **/digest tabs:** "Pick any period. AI condenses competitor news, and every line cites its source."
  6. **/ask chips:** "Pick a question, see the SQL behind the answer, or edit it and run your own."
- The final step offers "Read the findings" / "Explore on my own".

---

## 9. Visual design (inspired by sunday's website)

A visitor from sunday should feel at home: airy, bold, magenta-accented. **Do not** use sunday's logo, wordmark, scribble mark, sparkle doodle, photography or illustrations. Use our own wordmark and abstract gradients only.

### 9.1 Tokens (`web/app/globals.css` + Tailwind theme)
```css
:root{
  --bg:#FFFFFF; --ink:#0A0A0A; --ink-2:#3D3D3D; --muted:#6B6B6B; --line:#E6E6E6; --surface:#F7F7F7;
  --accent:#FF17E9;          /* hot magenta: large text, fills, highlights */
  --accent-strong:#C2009F;   /* AA-safe magenta for small text */
  --accent-soft:#FFE3FA;     /* chip / tag background */
  --plum:#3A0033;            /* gradient dark end */
  --dark:#000000;
  --radius-card:28px; --radius-img:24px; --radius-pill:999px;
}
.gradient-hero{ background: radial-gradient(120% 140% at 70% 30%, #FFD6F7 0%, #FF6BF1 35%, #E600C8 65%, #3A0033 100%); }
.gradient-band{ background: linear-gradient(90deg, #FF17E9 0%, #FF5CEF 55%, #FFB8F6 100%); }
.footer-fade{ background: linear-gradient(180deg, #FFFFFF 0%, #FFF0FC 100%); }
```
- Add a subtle grain overlay on gradients (an SVG noise filter at about 6% opacity).
- `--accent` fails AA for small text: use `--accent-strong` for small magenta text.

### 9.2 Typography
- Display: **Inter Tight** 600, tracking -0.03em, line-height 1.02.
  - H1 64 px desktop, 40 px mobile.
  - H2 44 px desktop, 30 px mobile.
- Body: **Inter** 400, 17 px desktop and 16 px mobile, line-height 1.5.
- Eyebrows, table headers and footer headers: 12–13 px uppercase, 0.06em letter-spacing, `--muted`.
- Stats: Inter Tight 600, 40–56 px, with a 14 px `--muted` caption below.

### 9.3 Components (match sunday's patterns)
- **Top nav:**
  - white, sticky, with a hairline border on scroll;
  - wordmark: "table radar" in lowercase with a small magenta concentric-circles mark;
  - links: Prospects · Competitors · Digest · Brief · Ask · Method;
  - right side: an outline pill "Take the tour" and a black pill "Read findings".
- **Buttons:** pill-shaped, 48–52 px tall. Primary is black with white text; secondary is white with a 1 px border; inverted on dark or magenta sections.
- **Chips:** uppercase 12 px, `--accent-strong` text on `--accent-soft`, radius 8.
- **Underline tabs:** labels over a 2 px `--line` track, with the active tab in black and a black segment under it.
- **Cards:** radius 28, 1 px border or `--surface` fill, 32 px padding, no heavy shadows.
- **Hero card:** `.gradient-hero`, a white headline bottom-left, and a stat row along the bottom.
- **Dark section:** one per long page (Method → Limits).
- **Magenta CTA band** before the footer, with a black headline and a black pill.
- **Sticky left TOC:** an "IN THIS PAGE" eyebrow; the active item in `--accent-strong` with a magenta underline.
- **Footer:** `.footer-fade`, 4–5 columns with uppercase grey headers, the disclaimer and data attributions.
- **Tables:** no vertical rules, 1 px row lines, 56 px rows, eyebrow headers. Scores shown as a number plus a slim magenta bar. Rows become cards on mobile.
- **Charts and map:**
  - charts: greys with `--accent` for highlights, minimal gridlines;
  - map: a light, low-saturation basemap with magenta markers sized by score.
- **Motion:** 150–250 ms ease-out; respect `prefers-reduced-motion`.
- **Imagery:** none from sunday. Use abstract gradient tiles, lucide icons, charts and the map.
- **Theme:** light only, with an explicit white `body` background.

---

## 10. Copy guidelines
- Short, confident sentences. Write **sunday** in lowercase (their style); our product is **Table Radar**.
- Lead with outcomes ("6 Dallas groups match the Four Corners profile").
- Never write anything negative about sunday. Never mention the lawsuit or fees.
- Competitor copy is factual, neutral and always linked to its source.
- Empty states should help: "No groups match these filters. Try lowering minimum venues."

---

## 11. Licences, attribution, privacy
- **Overture Maps:** show "© Overture Maps Foundation, overturemaps.org" and follow the per-source licence notes on Overture's attribution page (the places theme is mainly CDLA-Permissive-2.0, with some sources under other licences). Record the release version.
- **Foursquare OS Places:** Apache 2.0. Include its licence notice on the Method page.
- **US Census:** public data; cite the dataset and year.
- **Basemap (OpenFreeMap / OpenStreetMap data):** show "© OpenStreetMap contributors" and the tile provider credit on the map.
- **Restaurant websites:**
  - show only short evidence snippets (≤ 20 words) and link to the source page;
  - never republish menus or page text;
  - respect `robots.txt`.
- **News:** headline, publisher, date, link and our own ≤ 30-word summary only.
- **People:** don't collect or display names, emails or phone numbers of individuals. Outreach is addressed to "the operations team".

---

## 12. Configuration (`.env.example`)
```
# Laptop only. Never committed, never uploaded to Vercel.
OPENAI_API_KEY=                     # from the dedicated OpenAI project with a $10 hard limit
OPENAI_MODEL_FAST=                  # current small GPT model (verify in OpenAI docs)
OPENAI_MODEL_SMART=                 # current stronger GPT model (verify in OpenAI docs)
OPENAI_BUDGET_USD=9                 # pipeline hard stop

CENSUS_API_KEY=                     # optional, free
CRAWL_USER_AGENT=TableRadarBot/1.0 (+contact: {{EMAIL}})
CRAWL_CONCURRENCY_DOMAINS=16
DATA_WINDOW_MONTHS=12

BUILDER_NAME=
BUILDER_EMAIL=
BUILDER_LINKEDIN=
```
**Vercel gets no environment variables at all.** Builder details are written into a static `web/content/about.json` at export time.

---

## 13. CLI, build, deploy, teardown

### CLI (`radar ...`)
```
radar init                              # create DB, load seeds
radar sources overture --city nyc       # or --all-active
radar sources foursquare --city nyc
radar sources census
radar venues conflate | classify
radar web scan [--city nyc] [--resume]
radar web prices
radar groups build [--llm-fallback --dry-run]
radar customers match
radar score
radar validate
radar outreach --top 60 --per-city 10 [--dry-run]
radar cities yield | expand --next
radar competitors seed | backfill | refresh
radar classify events [--dry-run]
radar entrants scan [--dry-run]
radar digest build --all [--dry-run]
radar findings draft
radar ask build [--dry-run]             # precompute the Ask library
radar eval sample --n 100 | label | score
radar export                            # runs web/lib/sql/*.sql → public/data/*.json + parquet
radar cost                              # prints spend so far vs plan
radar all [--dry-run]                   # full pipeline, resumable, respects budgets
```

### One-off build, deploy and teardown
1. **Build on the laptop.**
   - Run `radar all --dry-run`, check the cost plan, then run `radar all`.
   - Label the eval set, then run `radar eval score`.
   - Approve entrants; edit `findings.md`; run `radar export`.
   - The pipeline is resumable (cached HTTP, per-step markers). Exports are written to a temp directory and swapped in only on success.
2. **Deploy.** Commit `web/public/data`, push to GitHub, import into Vercel (framework: Next.js, static export; **no env vars**), deploy, and check on a phone and a laptop.
3. **Optional re-run before sending:** `radar competitors refresh && radar classify events && radar digest build --all && radar ask build && radar export`.
4. **Teardown** (`docs/TEARDOWN.md`), after the interview or about a week with no reply:
   - delete the Vercel project, or simply leave it up as a portfolio piece, since it costs nothing and holds no keys;
   - optionally revoke the OpenAI key on the laptop.

---

## 14. Milestones and acceptance criteria

**M0 – Scaffold and theme**
- All routes with clearly marked mock JSON (`"_mock": true`), the design system, and the tour.
- **Accept:**
  - renders at 375 px and 1440 px;
  - tokens applied;
  - no sunday assets;
  - disclaimer present;
  - Lighthouse mobile performance ≥ 85, accessibility ≥ 95.

**M1 – Open-data venues (NYC)**
- Overture + Foursquare loaded, conflated and classified.
- **Accept:**
  - spot check of 30 random venues: ≥ 26 correctly classified full-service or not, logged in DECISIONS;
  - coverage vs Census shown.

**M2 – Website scan and signals**
- **Accept:**
  - unit tests for every pattern;
  - ≥ 70% of venues with websites fetched;
  - signal distribution exported;
  - menu-price extraction works on HTML and PDF fixtures.

**M3 – Groups and customer check**
- **Accept:**
  - spot check of 15 multi-venue groups: ≥ 12 correct;
  - known customers matched with reasons;
  - customer-status propagation tested;
  - excluded groups listed.

**M4 – Scoring, validation, detector eval**
- **Accept:**
  - `scoring.yaml` drives all weights;
  - backtest exported;
  - eval set labelled (by the builder, using the provided tool) and precision/recall exported.

**M5 – Outreach**
- **Accept:**
  - dry-run cost ≤ plan;
  - ≥ 90% of drafts pass the guard;
  - no draft contains "fee", "lawsuit", or a number or vendor absent from its inputs.

**M6 – Multi-city and expansion**
- **Accept:**
  - 4 initial cities plus the Chicago reference processed;
  - `city_yield` populated;
  - `cities expand --next` adds a city with a recorded reason when the rules trigger.

**M7 – Competitor watch**
- **Accept:**
  - core competitors seeded (verified or flagged);
  - 12-month backfill;
  - no duplicate stories in the timeline;
  - page diffs produce events where history exists;
  - the entrant approval flow works;
  - classification cost ≤ plan.

**M8 – Digests and brief**
- **Accept:**
  - all precomputed periods built within budget;
  - every item cites existing event IDs;
  - the custom range works client-side with no AI;
  - the brief prints cleanly.

**M9 – Ask**
- **Accept:**
  - ~25 questions precomputed, each with SQL that runs without error;
  - the builder has reviewed the library;
  - ≥ 15 SQL guard tests;
  - the SQL box runs queries in the browser within 2 s on a laptop.

**M10 – Self-explanation and polish**
- **Accept:**
  - findings rendered;
  - every KPI has provenance and Show SQL;
  - every score has "Why?";
  - the 6-step tour works;
  - the Method page is complete (sources, licences, formula, eval, backtest, matched customers, cost, limits);
  - Playwright smoke test over all routes;
  - 2 people reach understanding from Home in under 2 minutes.

**M11 – Deploy (one time)**
- **Accept:**
  - public Vercel URL, no login;
  - the deployment is a static export with no serverless functions and no environment variables;
  - grep of the export finds no keys and no calls to OpenAI or `/api/`;
  - the site works with the laptop offline from OpenAI (it only needs static files);
  - the OpenAI project hard limit is set to $10;
  - `radar cost` shows total spend ≤ $9 before launch;
  - snapshot stamp correct;
  - `docs/TEARDOWN.md` exists.

---

## 15. Definition of done
- [ ] One public link. A cold reader understands the product within 2 minutes and finds a concrete, believable lead plus a competitor insight.
- [ ] Real open data in 4+ cities, with Chicago as the reference. Expansion logic visible.
- [ ] Every number traceable: tooltip, source, as-of date and SQL.
- [ ] Existing sunday customers checked and excluded. Prospects say "No sunday signal found", and the caveat is on the Method page.
- [ ] Outreach and digests cite evidence. Detector accuracy published.
- [ ] The design is in the same family as sundayapp.com, without any of sunday's brand assets.
- [ ] No fee or lawsuit content anywhere. No personal contact data.
- [ ] Licences attributed (Overture, Foursquare, Census, OpenStreetMap). robots.txt respected.
- [ ] Total OpenAI spend ≤ $10, all at build time. OpenAI is the only paid service.
- [ ] The deployed site is fully static: no API routes, no env vars, no keys, no AI calls after deployment.
- [ ] No schedulers. Teardown documented. Decisions documented.

---

## Appendix A — Optional upgrade (disabled by default, not part of the $10 build)
If an interview happens and richer evidence is wanted, add a `reviews` plug-in for the **top ~100 groups only**: Google Places (New) for rating and review count, plus up to 5 reviews per venue. An LLM would tag check-wait and bill-splitting complaints, and the group page would gain a "What their guests say" section with attributed short quotes. This needs a Google Cloud key with billing, budget alerts and a daily quota, and must follow Google Maps Platform terms (attribution, caching, map display). Keep it behind `REVIEWS_PLUGIN_ENABLED=false`.
