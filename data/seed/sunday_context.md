 about sunday (use in prompts and copy)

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
|