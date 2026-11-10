# Table Radar

A static restaurant prospect engine and competitor watch, with a local Python collection pipeline. Built in the `sunday` project root from `SPEC.md`.

**Current state:** production static app with Overture + Foursquare data for four active cities and Chicago reference, Census 2023 metro counts, a resumable multi-venue website scan, 25 generated SQL questions, classified competitor announcements and period digests. The shortlist is provisional: human classification/grouping checks and detector labels remain outstanding. See [docs/MILESTONES.md](docs/MILESTONES.md).

## Run the app

Requires Node.js 22+ (tested with 24).

```sh
npm --prefix web ci
npm run dev
```

Open http://127.0.0.1:3000. All public pages work from committed static data. No account or API key is required.

```sh
npm run build
python3 -m http.server 3000 --bind 127.0.0.1 --directory web/out
```

The output is `web/out/`: plain HTML, CSS, JavaScript, JSON, Parquet, fonts and locally bundled DuckDB assets. The map loads public OpenFreeMap tiles. SQL works with external network access blocked.

## What works

- Responsive home, prospects, group profiles, competitors, company profiles, digest with printable summary, Ask, findings, Method and About.
- URL-linked prospect filters; table/map views; score explanations; source snippets; shared export SQL.
- Date-filtered competitor event views; approved-entrant handling; print styles.
- Twenty-five precomputed questions, editable SQL, read-only guard, local DuckDB-WASM over bundled Parquet.
- Config-driven scoring, conservative customer exclusion, domain grouping, official Overture adapter, Foursquare OS Places Parquet importer, Census adapter, robots-respecting crawler, HTML/PDF menu-price parsing, RSS collection, dedupe, page diff / Wayback / public job board / App Store adapters, human evaluation tools, and local AI cost reservations.
- A six-step guided introduction and replay control.

The snapshot includes generated period digests, 25 generated SQL questions and source-linked findings. Human accuracy and independent editorial acceptance remain pending. See [build report](docs/BUILD_REPORT.md).

## Local pipeline

Python 3.11+ is required (tested with 3.14). Prefer `uv` if installed:

```sh
cd pipeline
uv sync --extra dev
uv run radar --help
```

Or use a root-local environment:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -e './pipeline[dev]'
npm run pipeline -- --help
```

Pipeline commands below use `radar` after installation; in the root environment use `npm run pipeline -- <arguments>`.

```sh
radar init
radar all --dry-run
radar sources overture --city nyc
radar sources overture --city miami
radar sources overture --city dallas
radar sources overture --city la
radar sources overture --city chicago
radar sources foursquare /path/to/os-places.parquet --city nyc
radar sources census --year 2023
radar web scan --city nyc --limit 100
radar groups build
radar customers match
radar score
radar eval sample --n 100
radar eval label
radar eval score
radar export
radar cost
```

`radar all --dry-run` describes the complete resumable workflow before network collection or generation. Actual execution uses free sources and the local $9 OpenAI budget stop. Website scope and blocked competitor sources are reported explicitly; software completion does not establish research accuracy.

The local cache and working state are ignored. The source-linked snapshot is committed in `web/public/data/`, so the site rebuild does not need the warehouse or internet. A fresh pipeline export needs locally collected state; `radar export` does not infer missing source data from the deployed site.

`radar export --preview` creates a clearly marked fictional M0 fixture. It replaces the current static data; restore the committed snapshot afterward if you want real data again.

### Resume collection and generation

Keep local keys in the root `.env`. Do not put real keys in `.env.example` or the hosting service.

```sh
npm run pipeline -- all --dry-run
npm run pipeline -- all
npm run build
.venv/bin/python scripts/check_export.py
```

Completed source extracts, domain scans and model outputs are cached. A pending classification batch is retained and can be collected by rerunning. Human reviews are never automated or marked complete. Further source collection may change group membership and should be reviewed before another export.

## Verification

```sh
npm test
npm run test:pipeline
npm --prefix web run typecheck
npm run build
# With the static export served at :3000:
npm --prefix web run smoke
.venv/bin/python scripts/check_export.py
```

Playwright checks every generated route at 375 and 1440 pixels, filter state, source/score panels, SQL execution with external network blocked, digest date ranges and the tour. Axe audits representative pages. Tests are not a claim of human-labelled detector accuracy.

## UI polish agent

Project instructions and the current theme contract are in `AGENTS.md`, `docs/ui-rules.md`, and `docs/theme-contract.md`. The audit uses the local agent at `~/.polish-agent`.

Start the site with `npm run dev`. In another terminal, from the project root, run:

```sh
npm run polish:audit
```

The command checks the configured pages at phone and desktop widths and writes `polish-report/audit.md`, `audit.json`, and screenshots. Reports are ignored by Git. Configuration is in `polish.config.json`; the initial baseline includes all nine main pages and representative restaurant/company profiles. The project-specific ignore list excludes Next.js development chrome, screen-reader-only labels, and the decorative date separator from visual measurements. A report with high-severity findings exits with code 2.

Some shared design tokens are still marked TBD in the theme contract. The contract records the existing values and the user's palette, typography, and product decisions so subsequent reviews can distinguish current behaviour from proposed changes. In Claude Code, `/polish-review` adds a visual review and `/polish-review fix` runs the agent's component fix loop.

## Deployment

A Vercel static deployment is not created by this local build. Import this repository with **Root Directory `web`**, build command `npm run build`, output directory `out`, and no environment variables. `web/vercel.json` supplies those static settings. Run the export secret check before deployment.

Vercel Web Analytics is prepared in the shared layout. Enable **Analytics** in the Vercel project and deploy/redeploy; no analytics key is needed. Local builds leave collection off. Query strings and fragments are removed from page-view events. Setup and post-deployment verification are in [docs/VERCEL.md](docs/VERCEL.md).

See [docs/TEARDOWN.md](docs/TEARDOWN.md) for removal and cache cleanup.

Independent demo for the Founder’s Associate, Data & AI application at sunday. Not affiliated with or endorsed by sunday. See the Method page for source attribution and limitations.
