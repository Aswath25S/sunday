Follow SPEC.md. Consult docs/MILESTONES.md and docs/DECISIONS.md for verified status and unresolved requirements; never present mock data or unperformed review as real findings.

<!-- polish-agent:start -->
## UI polish rules (managed by polish-agent; edit in the polish-agent repo, not here)

- Before building or changing any UI, read `docs/ui-rules.md` (how things behave and stay consistent) and `docs/theme-contract.md` (this project's look: colours, type, spacing, radii, motion).
- Use the contract's tokens. Never hard-code a colour, size, radius, shadow or duration the contract defines.
- One component per pattern: reuse the shared Button, Select/Menu, Table, Tabs, Tooltip, Badge and EmptyState components. If one is missing, create it once, then reuse it everywhere.
- Fix problems at the component level so every instance changes, not page by page.
- After each milestone that changes UI, start the dev server and run `npm run polish:audit` (or `node ~/.polish-agent/scripts/ui-audit.mjs --url <dev url>`). Fix every high and medium item in `polish-report/audit.md` before handing over.
- Commit hand-made visual fixes with a message starting `polish:` so they can be learned from.
<!-- polish-agent:end -->
