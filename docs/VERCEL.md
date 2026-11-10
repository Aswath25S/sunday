# Static deployment and Web Analytics

This repository builds a static Next.js export. Import the GitHub repository into Vercel using **Root Directory `web`**. The existing `web/vercel.json` selects `npm ci`, build command `npm run build`, and output directory `out`. There are no application API routes or a hosted database. Do not upload the local pipeline keys.

## Enable analytics

1. Open the Vercel project’s **Analytics** tab and choose **Enable**.
2. Deploy or redeploy the project after enabling it.
3. Visit the deployed site and navigate between pages. Check the Analytics dashboard and the browser Network panel for the analytics script and page-view requests. Ad blockers can prevent collection.

The official `@vercel/analytics/next` integration is mounted once in the shared layout. It is included when Vercel builds the site (`VERCEL=1`); ordinary local builds/previews omit it. Keep Vercel’s automatically exposed system environment variables enabled. No analytics key is required. If publishing a prebuilt local export instead of using the GitHub build, build with `VERCEL=1 npm run build`.

Only page views are enabled. The `beforeSend` filter removes URL query strings and fragments and rejects custom events; no click/form or SQL-text events are configured. Page paths, including company and group profile paths, remain available for traffic analysis.

Enabling analytics does not add an application server to this project: Vercel serves the analytics endpoints. The site’s own exported pages and browser SQL remain static. The local SDK check uses a stub script and validates wiring and redaction; it does **not** prove receipt in the Vercel dashboard. Dashboard verification must happen after deployment.

Official references: [Web Analytics quickstart](https://vercel.com/docs/analytics/quickstart), [package configuration and beforeSend](https://vercel.com/docs/analytics/package), [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables).
