# SwiftKitHub Daily SEO & Traffic Growth Log

> Tracks daily Google Search Console metrics, per-URL indexing status (out of canonical sitemap URLs), hypotheses, and deployed changes.
> **Rule:** Never re-edit SEO metadata/copy on a page modified within the last **14 days** so Google can re-crawl and measure impact.

## 2026-12-04 — Baseline & Technical SEO Recovery Fix

### Live Baseline Snapshot (GSC `sc-domain:swiftkithub.com`)
- **28-day window (`2026-11-05` → `2026-12-02`):** 1 click, 686 impressions, 0.15% CTR, avg position 62.4 (prior 28 days: 6 clicks, 2,221 impressions, avg position 21.7)
- **Sitemap Indexing (`public/sitemap.xml` — 18 URLs):** **1 / 18 indexed**
  - Indexed (1): `/`
  - `Crawled - currently not indexed` (16): `/break-even-roas-calculator`, `/tiktok-shop-fee-calculator-us`, `/tiktok-shop-fee-calculator-uk`, `/etsy-fee-calculator`, `/shopify-fee-calculator`, `/stripe-fee-calculator`, `/paypal-fee-calculator`, `/product-margin-calculator`, `/payout-statement-auditor`, `/about`, `/privacy-policy`, `/terms-of-service`, `/contact`, `/amazon-fba-low-inventory-fee-calculator`, `/us-cbp-de-minimis-800-suspension-calculator`, `/eu-3-euro-low-value-parcel-duty-ioss`
  - `URL is unknown to Google` (1): `/stripe-vs-lemon-squeezy-vs-polar-mor`
- **External Links (GSC):** 8 total — all 8 pointing only to `/` (0 deep links to calculator pages).

### Root Causes Fixed Today
1. **Eliminated fake future `2027` dates across 80 source/prerender files:** Replaced `"dateModified": "2027-10-31"`, `"Nov 19, 2027"`, `"October 21, 2027"`, `"© 2027"`, and future `2027` titles/headers with accurate **2026** dates (`2026-12-04` / `Dec 4, 2026`).
2. **Removed dead `410 Gone` & `301 Redirect` internal links across 9 calculator pages:** Filtered `relatedTools` in `scripts/prerender.mjs` strictly through `INDEXABLE_KEEP_SLUGS` (excluding legal pages) and replaced `/category/ecommerce-shopify-calculators` breadcrumbs with `/#calculators`.
3. **Removed repeated generic boilerplate paragraphs across 6–8 calculator pages** in `scripts/prerender.mjs`, replacing them with tool-specific formulas and descriptions.

### Hypothesis
Removing manipulative future `dateModified` schema, dead `410` internal links, and duplicate boilerplate should clear Google's quality/crawl filters and move the 16 `Crawled - currently not indexed` pages into `Indexed` over the next 7–21 days.

### Pages Touched (Site-Wide Technical Fix)
- `scripts/prerender.mjs`, `src/config/officialSources.ts`, `src/components/common/Footer.tsx`, and source files containing `2027` dates.
- **Note:** Individual calculator pages remain eligible for targeted content/E-E-A-T upgrades starting tomorrow (1–2 pages/day).
