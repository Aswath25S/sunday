# Per-company news backfill — 9 November 2026

The published snapshot now contains **296 source-linked announcements and substantive product updates**, compared with 57 before this backfill. The collection window is **9 November 2025–9 November 2026**, inclusive. All 13 companies were checked; 12 have retained items. These are collected-item counts, not measures of the companies’ total activity.

| Company | Before | After | Source review |
|---|---:|---:|---|
| Toast | 1 | 146 | Monthly product-update archive and source-checked press supplements; main newsroom unavailable to the crawler. Ruby Tuesday is supported by the official dated news listing only. |
| Square | 43 | 40 | Full press index, date and restaurant-relevance checks; unrelated client sectors removed. |
| Lightspeed | 8 | 12 | Paginated official news archive; golf and retail-only product stories removed. |
| me&u | 0 | 2 | Sitemap/blog checked; dated Velocity partner announcement and original CEO interview added. |
| Clover | 0 | 3 | Company/parent archives checked; three source-checked Fiserv announcements added. Archive access remains limited. |
| NCR Voyix | 1 | 8 | Company newsroom and investor archive checked; restaurant announcements retained. |
| SpotOn | 4 | 13 | Paginated official press-release archive checked. |
| Shift4 / SkyTab | 0 | 51 | Release-note and investor archives checked; maintenance, canary previews, translation duplicates and repeated rebranding coverage removed. |
| Olo | 0 | 4 | Official newsroom pagination and its linked reporting checked; repeated app-launch coverage consolidated. Some linked articles remain unavailable. |
| Qodeup | 0 | 1 | Official sources checked; one dated Forbes Italia report retained. Official historical archive remains unavailable. |
| Up n’ Go | 0 | 0 | All five discovered blog posts predate the window. Product/partner pages and updated integration documentation do not establish a dated new announcement. No event invented. |
| Eats365 | 0 | 1 | US/regional blogs, sitemap and support-release archives checked. Supy announcement retained; evergreen payment guides and undated release documents excluded. |
| Qu | 0 | 15 | Paginated resource centre checked, including product releases and restaurant deployments; old/reposted material excluded by source dates. |

## Collection and quality checks

- Discovery follows official archive pagination, monthly product archives, RSS/sitemap metadata where available, and company-linked reporting. The checked source/index URLs and stage counts are retained in `web/public/data/snapshot.json` under `competitor_collection.backfill`. No company hit the final pagination limit.
- The existing crawler still respects robots, identifies itself, rate-limits each host, fails closed on robots failures, and stops a host on access/rate-limit responses. No credentials, paid news API, access bypass or scheduled refresh was added.
- Publication dates come from article metadata, visible datelines/headers or dated official index entries. Sitemap modification dates, copyright years and document update dates do not become announcement dates. Conflicting publication/dateline records are quarantined.
- Source-linked automated classification is followed by deterministic exclusions for maintenance, translated/repeated releases, evergreen advice and unrelated sectors. This is **not an independent human editorial review**. Source-index-only records retain their verification basis and do not infer unverified deployment details.
- Titles use complete article headings where available. Public files contain source links, metadata and concise summaries; crawler bodies and raw excerpts remain private.
- All 68 saved digest periods were rebuilt or checked against the final events. Summaries retain valid event references, cover companies before filling remaining summary slots, and invalidate their cache when period inputs change. Ask JSON and Parquet were re-exported from the same events.
- The 1,270 restaurant groups and their scores are byte-for-byte equivalent as JSON values to the prior export. Restaurant collection remains dated 3 November; news is dated 9 November. These dates are recorded separately in the snapshot.

## Coverage boundaries

This is a completed bounded backfill and source audit, **not an exhaustive media database**. Blocked archives, unavailable linked articles, missing publication dates and unindexed announcements can still leave gaps. Smaller-company coverage uses the specifically linked reports above; no equal per-company news quota was imposed. Up n’ Go’s zero means no dated announcement was verified in this window, not that the company was inactive. Page-history, hiring, entrant approvals and independent research acceptance were not silently marked complete.

## Reproduce locally

```sh
PYTHONPATH=pipeline .venv/bin/python scripts/backfill_news.py --as-of 2026-11-09 --max-pages 120
PYTHONPATH=pipeline .venv/bin/python scripts/review_news_backfill.py           # dry-run only
PYTHONPATH=pipeline .venv/bin/python scripts/review_news_backfill.py --run
PYTHONPATH=pipeline .venv/bin/python scripts/generate_digests.py              # prints dry-run first
npm run export:data
npm run build
```

Source-checked supplemental facts and URLs are committed in `data/overrides/news_backfill.json`. Collection decisions, classification checkpoints and exclusions are cached privately under `data/raw/competitors/`. Model calls use the verified configured prices, reserve budget before requests, and remain subject to the existing $9 local stop.

After this run, the cumulative local token-cost estimate is **$1.1046**, with **$0.0141** of pre-existing unresolved reservations; committed total **$1.1187**. No new API jobs remain pending. These local estimates are not an invoice.
