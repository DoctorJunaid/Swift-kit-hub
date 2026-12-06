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

## 2026-12-05 — Site-Wide Schema/Hydration Fixes + MoR Migration & EU Customs Overhaul

### Live Snapshot (GSC `sc-domain:swiftkithub.com`, GA4 `536336778`, PSI)
- **GSC 28-day window (`2026-11-06` → `2026-12-03`):** 1 click, 535 impressions, 0.19% CTR, avg position 58.86 (prior 28 days: 6 clicks, 2,372 impressions, avg position 25.12). 0 striking-distance (pos 4–20, ≥10 imp) opportunities.
- **Sitemap Indexing (`public/sitemap.xml` — 18 URLs):** **1 / 18 indexed**
  - Indexed (1): `/` (re-crawled `2026-12-04T12:31:47Z`)
  - `Crawled - currently not indexed` (17): `/stripe-vs-lemon-squeezy-vs-polar-mor` moved from `URL is unknown to Google` → `Crawled - currently not indexed` (`2026-12-04T12:33:52Z`), and `/us-cbp-de-minimis-800-suspension-calculator` was freshly re-crawled (`2026-12-04T12:31:47Z`); remaining 15 sitemap URLs await re-crawl.
  - `URL is unknown to Google`: **0** (down from 1).
- **GA4 (`536336778`, 28d):** 0 sessions / 0 active users.
- **Mobile PageSpeed Insights:** `HTTP Error 429: Too Many Requests` (rate-limited).

### Live 2026 Fee & Regulatory Trends Verified via Web Search
1. **Merchant of Record (MoR) Shakeup (Nov–Dec 2026):** Lemon Squeezy closed new sign-ups on **Nov 16, 2026** and permanently stops processing & renewals on **March 31, 2027**. Stripe opened migration tooling to **Stripe Managed Payments** on **Dec 2, 2026** (1.5% promo MoR fee through Dec 1, 2027; 3.5% standard thereafter + Stripe card fees; ~37 countries; lacks built-in storefronts, license keys, affiliate programs, and PayPal subscriptions). Polar.sh moved on **May 27, 2026** to tiered pricing: Starter ($0/mo: 5%+$0.50), Pro ($20/mo: 3.8%+$0.40), Growth ($100/mo: 3.6%+$0.35), Scale ($400/mo: 3.4%+$0.30), plus +1.5% on non-US international cards.
2. **EU Low-Value Parcel Customs Stack (July & Nov 2026):** Council Reg. (EU) 2026/382 eliminated the €150 customs duty exemption on **July 1, 2026** (€3.00 flat customs duty per tariff line ≤ €150). Delegated Reg. (EU) 2026/2152 added a permanent, strictly non-refundable **€2.00 Union Handling Fee per declaration line** effective **Nov 1, 2026** on B2C imports of any value (= **€5.00/line before VAT** ≤ €150), entering the VAT taxable base outside IOSS settlement, plus mandatory M-PID/S-PID product identifiers.
3. **Queued for Next-Day Review:** Amazon FBA 3.5% fuel/logistics surcharge + US in-house prep/labeling discontinuation (`/amazon-fba-low-inventory-fee-calculator`, 74-char title); PayPal 82-char title cleanup (`/paypal-fee-calculator`).

### Priority 5a & 5b Changes Pushed Today
1. **Site-Wide SEO & Hydration Bug Fixes (5a):**
   - Fixed broken `fee.__RATE2026_KEY__` → `fee.rate2026` in `src/components/calculator/BentoSeoSection.tsx` and `src/config/routesData.ts`.
   - Fixed `src/utils/seoSchema.ts` to stop injecting retired `410` `/category/*` links into client-side `BreadcrumbList`, preserve canonical homepage `<title>`, strip spammy keywords / stale "72 calculators" copy, and set `dateModified` to `2026-12-05`.
   - Guarded duplicate screen-reader `<h1>` suffix in `src/components/tool-template/ToolPageTemplate.tsx`.
   - Removed repeated programmatic boilerplate in `scripts/prerender.mjs` (replacing with route-specific 2026 policy & source verification blocks and fixing `undefined` related-card descriptions; verified 9.85% `<main>` 5-word shingle overlap between today's two upgraded pages).
2. **Upgraded `/stripe-vs-lemon-squeezy-vs-polar-mor` (5a + 5b — Cooldown until `2026-12-19`):**
   - Added verified `calculateMorMigrationComparison` engine + 14 unit tests in `src/utils/calculatorMath.{js,ts}` and `scripts/verify-math.mjs`.
   - Updated `src/components/pages/MorVsStripePage.tsx` with Lemon Squeezy Mar 31, 2027 sunset banner, Polar.sh tier selector (Auto / Starter / Pro / Growth / Scale / Early Member), Stripe Managed Payments 1.5% promo vs 3.5% standard rows, and clean 6-model table.
   - Tightened SEO metadata (`title`: 54 chars, `metaDescription`: 147 chars, 1,245 words), `officialSources.ts`, `platformFees2026.json`, and homepage card summary.
3. **Upgraded `/eu-3-euro-low-value-parcel-duty-ioss` (5a + 5b — Cooldown until `2026-12-19`):**
   - Added verified `calculateEuParcelDutyMetrics` engine + 17 unit tests covering 1-line & 3-line HS splits, VAT base inclusion, non-IOSS DDU surcharges, and >€150 TARIC consignments.
   - Replaced US De Minimis fallback with dedicated `src/components/pages/EuParcelDutyCalculatorPage.tsx` wired in `src/App.tsx` (8 EU member states, tariff-line multiplier, €2 non-refundable return-risk alert, M-PID/S-PID checklist, CSV export, permalink state).
   - Tightened SEO metadata (`title`: 53 chars, `metaDescription`: 139 chars, 1,193 words) and `officialSources.ts`.

### Verification Results (Pre-Push)
- `npx tsc --noEmit`: 0 errors
- `npm run build` (`vite build && node scripts/prerender.mjs`): passed cleanly
- `npm run audit:seo`: 565 passed, 0 failed (`18` canonical sitemap URLs, zero dead/410 links)
- `npm run test:math`: 513 passed, 0 failed
- `npm run test:roas`: 27 passed, 0 failed

### Hypothesis
Replacing stale/broken client-side schema, fixing blank hydrated fee-schedule tables, and upgrading two high-intent 2026 regulatory/migration pages (`/eu-3-euro-low-value-parcel-duty-ioss` and `/stripe-vs-lemon-squeezy-vs-polar-mor`) with unique authoritative equations, multi-line/tiered interactive engines, and compliant 53–54 char titles will accelerate transition out of `Crawled - currently not indexed` and capture emerging Dec 2026 migration and EU €2 handling fee search demand.

### Next-Day Priorities (2026-12-06)
- Upgrade `/amazon-fba-low-inventory-fee-calculator` (add verified 3.5% fuel/logistics surcharge + US prep/labeling discontinuation impact, trim 74-char title ≤60 chars, refresh `officialSources.ts` and worked examples).
- Upgrade `/paypal-fee-calculator` (replace 82-char keyword-stuffed title ≤60 chars, trim 173-char meta description to 130–160 chars, add 2026 crypto/cross-border fee presets).

## 2026-12-06 — Amazon FBA 2026 Fuel/Peak/Prep & PayPal Crypto Overhaul

### Live Snapshot (GSC `sc-domain:swiftkithub.com`, GA4 `536336778`, PSI)
- **GSC 28-day window (`2026-11-07` → `2026-12-04`):** 1 click, 435 impressions, 0.23% CTR, avg position 58.88 (prior 28 days: 6 clicks, 2,474 impressions, avg position 26.47). 0 striking-distance (pos 4–20, ≥10 imp) opportunities. Sitemap freshly downloaded `2026-12-05T12:53:08Z` (`18` submitted, `0` warnings/errors).
- **Sitemap Indexing (`public/sitemap.xml` — 18 URLs):** **1 / 18 indexed**
  - Indexed (1): `/` (re-crawled `2026-12-05T17:09:48Z`)
  - `Crawled - currently not indexed` (17): remaining 17 canonical URLs awaiting re-crawl/indexation (including `/amazon-fba-low-inventory-fee-calculator` last crawled `2026-11-01` and `/paypal-fee-calculator` last crawled `2026-11-13`). `URL is unknown to Google`: **0**.
- **GA4 (`536336778`, 28d):** 0 sessions / 0 active users.
- **Mobile PageSpeed Insights:** `HTTP Error 429: Too Many Requests` (rate-limited).
- **Cooldown Protected (until `2026-12-19`):** `/stripe-vs-lemon-squeezy-vs-polar-mor`, `/eu-3-euro-low-value-parcel-duty-ioss` (untouched).

### Live 2026 Fee & Regulatory Trends Verified via Web Search
1. **Amazon FBA 2026 Fee Stacking:** Effective **Jan 1, 2026**, Amazon discontinued US in-house FBA prep and item labeling services (pushing `$0.35–$0.85/u` prep to factories/3PLs). Effective **Jan 15, 2026**, the `<28` days low-inventory-level fee shifted from parent ASIN to **per-FNSKU** evaluation and expanded to bulky tiers (`$0.32–$1.11` standard, `$1.85+` bulky; rolling 4-week shipment assessment update scheduled Feb 1, 2027). Effective **Apr 17, 2026**, Amazon added a **3.5% fuel & logistics surcharge** directly on fulfillment fees, which stacks on top of **Oct 15, 2026 – Jan 14, 2027** Q4 holiday peak rates.
2. **PayPal US Merchant Schedule & Pay with Crypto:** Verified US merchant rails—PayPal Checkout / Venmo `3.49% + $0.49`, Standard Cards `2.99% + $0.49`, Advanced Cards `2.59% + $0.49`, Pay Later `4.99% + $0.49`, In-Person QR `2.29% + $0.09` (replacing stale `1.90% + $0.10`), Micropayments `4.99% + $0.09`, Cross-Border `+1.50%`, FX `+3.00%`, and **Pay with Crypto 0.99% promotional rate** extended through July 31, 2027 (`1.50%` Aug 1, 2027) with `$0` card cross-border/FX surcharge.
3. **Queued for Next-Day Review (`2026-12-07`):** Shopify Payments online US rates verified at **Basic 2.9% + 30¢, Grow 2.7% + 30¢, Advanced 2.5% + 30¢** (`/shopify-fee-calculator` currently lists `2.6%` Grow / `2.4%` Advanced), plus `/stripe-fee-calculator` & `/tiktok-shop-fee-calculator-uk` boilerplate elimination (`41.97%` overlap).

### Priority 5a & 5b Changes Pushed Today
1. **Upgraded `/amazon-fba-low-inventory-fee-calculator` (5a + 5b — Cooldown until `2026-12-20`):**
   - Upgraded `calculateAmazonFbaLowInventoryMetrics` in `src/utils/calculatorMath.{js,ts}` and `src/types/calculator.ts` with verified 3–20 lb (`$0.47–$1.11`) and bulky (`$0.65–$1.85`) per-FNSKU tiers, Apr 17 `3.5%` fuel surcharge, Oct 15–Jan 14 Q4 holiday peak delta, and 3PL prep/labeling cost (`+14` unit tests).
   - Upgraded `src/components/pages/AmazonFbaLowInventoryPage.tsx` with interactive toggles for 3.5% Fuel, Q4 Peak Window, and 3PL Prep, per-FNSKU/AWD guidance, and URL permalinks.
   - Replaced generic `isCommerceTool` prerender template with dedicated `generateAmazonFbaStaticContent` in `scripts/prerender.mjs`; trimmed title `74 → 53 chars`, meta `140 chars` (`848` `<main>` words, **2.03% max overlap**).
2. **Upgraded `/paypal-fee-calculator` (5a + 5b — Cooldown until `2026-12-20`):**
   - Added `calculatePaypalMerchantFees` engine (`+16` unit tests including piecewise instant-transfer reverse gross-up across `$0.50` min and `$15.00` max caps) in `src/utils/calculatorMath.{js,ts}`.
   - Upgraded `src/components/pages/PaypalFeeCalculatorPage.tsx` across all 8 verified US channels (adding `Standard Cards 2.99%`, `Pay Later 4.99%`, `Pay with Crypto 0.99%`, updating QR to `2.29% + $0.09`), fixed literal `$\rightarrow$` LaTeX bug, fixed reverse-mode instant transfer line item, added URL permalinks, CSV export, and siloed `RecommendedToolsRail`.
   - Replaced generic prerender template with dedicated `generatePaypalFeeStaticContent` in `scripts/prerender.mjs`; eliminated keyword-stuffed `82-char` title (`→ 54 chars`) and `173-char` meta (`→ 154 chars`, `890` `<main>` words, **1.07% max overlap**, down from `43.48%`).
3. **Site-Wide Metadata & Schema Accuracy (5a):**
   - Trimmed homepage `metaDescription` (`163 → 150 chars`) in `src/config/routesData.js` and `src/utils/seoSchema.ts`.
   - Synced `src/config/officialSources.ts`, `src/config/platformFees2026.json`, `src/config/categories.ts`, and `src/components/pages/HomePage.tsx`.
   - Made `dateModified` in `scripts/prerender.mjs` and `src/utils/seoSchema.ts` derive per-route from `OFFICIAL_SOURCES[slug].verifiedDate` (`2026-12-06` for today's pages, `2026-12-05` for yesterday's, `2026-12-04` baseline).

### Verification Results (Pre-Push)
- `npx tsc --noEmit`: 0 errors
- `npm run build` (`vite build && node scripts/prerender.mjs`): passed cleanly (`18` canonical routes)
- `npm run audit:seo`: 565 passed, 0 failed (`18` canonical URLs, 0 dead/410 links)
- `npm run test:math`: 548 passed, 0 failed
- `npm run test:roas`: 27 passed, 0 failed
- `dist/` 5-word shingle max overlap: `/amazon-fba-low-inventory-fee-calculator` = **2.03%**, `/paypal-fee-calculator` = **1.07%** (both `<12%`).

### Hypothesis
Correcting stale PayPal QR / Amazon FBA 3–20 lb & bulky rates, modeling 2026 FBA fee stacking (Jan 1 US prep end, Jan 15 per-FNSKU, Apr 17 3.5% fuel, Q4 peak) and PayPal's 0.99% Pay with Crypto promo, eliminating the `43.48%` PayPal-vs-Stripe boilerplate overlap down to `1.07%`, and tightening both titles/metas within strict SERP limits will clear duplicate-template and thin-content signals to transition both pages from `Crawled - currently not indexed` into `Indexed`.

### Next-Day Priorities (2026-12-07)
- Update `/shopify-fee-calculator` online Shopify Payments rates (verify & align Grow `2.7% + $0.30` and Advanced `2.5% + $0.30`) and check/remove generic prerender overlap on `/stripe-fee-calculator` (`41.97%` overlap) and `/tiktok-shop-fee-calculator-uk` (`63-char` title, `41.97%` overlap).
- Refresh `/us-cbp-de-minimis-800-suspension-calculator` title (`81 → ≤60 chars`) and `/break-even-roas-calculator` title (`63 → ≤60 chars`) on subsequent cycle.
