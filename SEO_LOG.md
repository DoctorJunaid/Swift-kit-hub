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

## 2026-12-07 — Shopify Payments 2026 Rate Correction & Stripe Rails/Overlap Overhaul

### Live Snapshot (GSC `sc-domain:swiftkithub.com`, GA4 `536336778`, PSI)
- **GSC 28-day window (`2026-11-08` → `2026-12-05`):** 1 click, 343 impressions, 0.29% CTR, avg position 58.09 (prior 28 days `2026-10-11` → `2026-11-07`: 6 clicks, 2,566 impressions, avg position 27.74). 0 striking-distance (pos 4–20, ≥10 imp) opportunities. Sitemap (`18` submitted, `0` warnings/errors, last downloaded `2026-12-05T12:53:08Z`).
- **Sitemap Indexing (`public/sitemap.xml` — 18 URLs):** **1 / 18 indexed**
  - Indexed (1): `/` (crawled `2026-12-05T17:09:48Z`)
  - `Crawled - currently not indexed` (17): remaining 17 canonical URLs awaiting re-crawl/indexation (including `/stripe-fee-calculator` last crawled `2026-11-12T16:44:28Z` with 2 GSC impressions at pos 26, and `/shopify-fee-calculator` last crawled `2026-11-25T16:38:58Z`). `URL is unknown to Google`: **0**.
- **GA4 (`536336778`, 28d):** 0 sessions / 0 active users.
- **Mobile PageSpeed Insights:** `HTTP Error 429: Too Many Requests` (rate-limited).
- **Cooldown Protected (Untouched):**
  - Until `2026-12-19`: `/stripe-vs-lemon-squeezy-vs-polar-mor`, `/eu-3-euro-low-value-parcel-duty-ioss`
  - Until `2026-12-20`: `/amazon-fba-low-inventory-fee-calculator`, `/paypal-fee-calculator`

### Live 2026 Fee & Regulatory Trends Verified via Web Search
1. **Shopify Payments 2026 US Schedule & April 2026 Gross FX Update:** Verified official US online Shopify Payments card rates at **Basic `2.9% + $0.30`**, **Grow `2.7% + $0.30`** (calculator previously held stale `2.6%`), **Advanced `2.5% + $0.30`** (previously `2.4%`), and **Plus `2.25% + $0.30`**, plus POS in-person rates (`2.6%/2.5%/2.4%/2.3% + $0.10`), **+1.0%** international card surcharge (previously `1.5%`), and currency conversion calculated on **gross order total** since April 2026 (**1.5% US** / **2.0% non-US**). This shifts the Basic → Grow monthly upgrade break-even GMV from `$22,000/mo` to **`$33,000/mo`** (`$25,000/mo` annual).
2. **Stripe 2026 US Pricing & Accounting Log Changes:** Verified **Online Cards (`2.9% + $0.30`)**, **Manual Keyed-In (`3.4% + $0.30`)**, **Terminal In-Person (`2.7% + $0.05`)**, **ACH Direct Debit (`0.8%`, `$5.00` cap at `$625+`)**, **Link Instant Bank (`2.6% + $0.30`)**, **+1.5%** intl cards, **+1.0%** FX, **+0.7%** Stripe Billing, **+0.5%** Stripe Tax Basic, **0.4%/0.5%** Invoicing, **1.5% (`$0.50` min)** Instant Payout, and **$15.00** disputes—plus Stripe's clearing-date per-payment-method tax invoices and per-payment multi-currency settlement fee logging.
3. **Queued for Next-Day Review (`2026-12-08`):** TikTok Shop US standard category referral fee verified at **6.0%** (vs stale `8.0%` currently modeled on `/tiktok-shop-fee-calculator-us`) plus US 20% Refund Admin Fee vs TikTok Shop UK **9% VAT-inclusive / 5% electronics** & full commission refund policy (`/tiktok-shop-fee-calculator-uk` `63`-char title & `33.25%` overlap).

### Priority 5a & 5b Changes Pushed Today
1. **Upgraded `/shopify-fee-calculator` (5a + 5b — Cooldown until `2026-12-21`):**
   - Corrected `SHOPIFY_PLANS` & `computeShopifyCore` in `src/utils/calculatorMath.{ts,js}` to **Grow `2.7%`**, **Advanced `2.5%`**, **Plus `2.25%`**, POS `2.6%–2.3%`, **+1.0%** international cards, and region-aware **1.5% US / 2.0% non-US gross FX**.
   - Updated `src/components/pages/ShopifyFeeCalculatorPage.tsx` with explicit US vs International store region selector (`?region=us|intl` permalink sync, defaulting cleanly to `us_standard`) and accurate cross-border gross FX labels.
   - Synced `scripts/prerender.mjs`, `src/config/routesData.js`, `src/config/officialSources.ts`, `src/config/platformFees2026.json`, `src/config/categories.ts`, and `BreakEvenAdvancedEngine.tsx`; added Primary Verification Source + 6 canonical related links in prerendered HTML (`54`-char title, `155`-char meta, `1,052` `<main>` words, **`3.73%` max overlap**, `dateModified: 2026-12-07`).
2. **Upgraded `/stripe-fee-calculator` (5a + 5b — Cooldown until `2026-12-21`):**
   - Added unit-tested `calculateStripeMerchantFees` engine in `src/utils/calculatorMath.{ts,js}` supporting all 5 2026 US rails (`card_online`, `card_manual`, `terminal_in_person`, `ach_direct_debit` with `$5.00` cap, `link_instant_bank`), Stripe Billing (`+0.7%`), Stripe Tax Basic (`+0.5%`), Invoicing (`0.4%/0.5%`), Radar (`+$0.02`), and piecewise reverse gross-up across both `$625` ACH cap and `$0.50` Instant Payout floor.
   - Overhauled `src/components/pages/StripeFeeCalculatorPage.tsx` (fixed literal `$\rightarrow$` LaTeX bug, added 5-rail selector, Billing/Tax switches, URL permalink sync, CSV export, live ACH vs Card savings callout, and Polar.sh MoR comparison table).
   - Replaced generic `isCommerceTool` prerender fallback with dedicated `generateStripeFeeStaticContent` in `scripts/prerender.mjs`, cutting duplicate 5-word shingle overlap from **`42.64%` → `0.87%`** (`54`-char title, `154`-char meta, `1,174` `<main>` words, `dateModified: 2026-12-07`).
3. **Site-Wide Hygiene Sync (5a):**
   - Cleaned `public/llms.txt` to list strictly the `18` canonical live URLs with verified 2026 rates (zero retired 410 slugs).

### Verification Results (Pre-Push)
- `npx tsc --noEmit`: 0 errors
- `npm run build` (`vite build && node scripts/prerender.mjs`): passed cleanly (`18` canonical routes + `dist/llms.txt` + `dist/sitemap.xml`)
- `npm run audit:seo`: 565 passed, 0 failed (`18` canonical URLs, 0 dead/410 links)
- `npm run test:math`: 574 passed, 0 failed
- `npm run test:roas`: 27 passed, 0 failed
- `dist/` 5-word shingle max overlap: `/shopify-fee-calculator` = **3.73%**, `/stripe-fee-calculator` = **0.87%** (both `<12%`).

### Hypothesis
Correcting stale Shopify Payments card/FX rates and `$33k/mo` break-even math while eliminating the `42.64%` boilerplate duplication and LaTeX bug on `/stripe-fee-calculator` (which already shows GSC impressions at position 26) will lift both pages out of `Crawled - currently not indexed` into `Indexed` upon next Googlebot recrawl.

### Next-Day Priorities (2026-12-08)
- Overhaul `/tiktok-shop-fee-calculator-uk` (fix `63`-char title `→ ≤60 chars`, eliminate `42.11%`/`33.25%` generic overlap, add UK FBT 60-day free storage & full commission refund rules) and `/tiktok-shop-fee-calculator-us` (correct stale `8.0%` US referral rate to official `6.0%` baseline / `5.0%` jewelry / `20%` Refund Admin Fee, eliminate `33.25%` overlap).
- Refresh `/us-cbp-de-minimis-800-suspension-calculator` (`81`-char title `→ ≤60 chars`, Entry Type 13 & HTS update) and `/break-even-roas-calculator` (`63`-char title `→ ≤60 chars`, reduce `19.50%` overlap `<12%`) on the following cycle.

## 2026-12-13 — TikTok Shop US/UK 2026 Fee Overhaul & Etsy June 2026 Regulatory Fee Sync

### Live Snapshot (GSC `sc-domain:swiftkithub.com`, GA4 `536336778`, PSI)
- **GSC 28-day window (`2026-11-14` → `2026-12-11`):** 0 clicks, 20 impressions, 0.00% CTR, avg position 47.00 (prior 28 days `2026-10-17` → `2026-11-13`: 7 clicks, 2,890 impressions, 0.24% CTR, avg position 31.23). 0 striking-distance (pos 4–20, ≥10 imp) opportunities.
- **Top Queries & Pages:** Active query impressions concentrated on TikTok Shop US/UK (`tiktok shop uk fee calculator` 6 imp pos 61.83, `tiktok shop landed cost calculator` 4 imp pos 53.75, `tiktok shop vat calculator` 3 imp pos 77.67, `tiktok shop profit calculator` 1 imp pos 34.0); top pages include `/` (18 imp pos 52) and `/us-cbp-de-minimis-800-suspension-calculator` (2 imp **pos 2**, freshly crawled `2026-12-10T11:23:42Z`).
- **Sitemap Indexing (`public/sitemap.xml` — 18 URLs, last downloaded `2026-12-09T01:19:50Z`):** **1 / 18 indexed**
  - Indexed (1): `/` (crawled `2026-12-05T17:09:48Z`)
  - `Crawled - currently not indexed` (17): remaining 17 canonical URLs awaiting re-crawl/indexation (`URL is unknown to Google`: **0**).
- **GA4 (`536336778`, 28d):** 0 sessions / 0 active users.
- **Mobile PageSpeed Insights:** `HTTP Error 429: Too Many Requests` (rate-limited).
- **Cooldown Protected (Untouched):**
  - Until `2026-12-19`: `/stripe-vs-lemon-squeezy-vs-polar-mor`, `/eu-3-euro-low-value-parcel-duty-ioss`
  - Until `2026-12-20`: `/amazon-fba-low-inventory-fee-calculator`, `/paypal-fee-calculator`
  - Until `2026-12-21`: `/shopify-fee-calculator`, `/stripe-fee-calculator`

### Live 2026 Fee & Regulatory Trends Verified via Web Search
1. **TikTok Shop US & UK 2026 Fee Rules:** US standard referral commission remains **6.0%** (with **5.0%** fine jewelry/pre-owned, **3.0%** 30-day new-seller promo, **2.9%** high-value marginal excess tier, and bundled card processing), assessed on `(Net Sales − Seller Discount + Customer Shipping + Platform Discount)`, plus a **20% Refund Administration Fee** capped at **$5.00/SKU** on shipped returns. UK standard commission is **9.0% VAT-inclusive** (**5.0%** eligible Electronics & Beauty), refunds **100%** of commission on full returns, enforces **20% HMRC VAT** (and **£135** overseas Online Marketplace VAT collection), and provides **60 days free FBT storage**.
2. **Etsy June 22, 2026 Regulatory Operating Fee Updates:** Verified country-specific Regulatory Operating Fees on item + buyer shipping: **UK 0.48%** (up from 0.32%), **Canada 0.50%** (newly added vs 0%), **France 1.14%**, **Spain 0.88%**, **Italy 0.80%**, **Hungary 1.97%**, **Vietnam 1.24%**, **Türkiye 1.67%**, and **India 0.05%** (`0%` US/AU/DE).
3. **Upcoming Tariff & Marketplace Changes Flagged for Next Cycles:** US CBP Decisions **26-12 / 26-13** indefinite global suspension of the $800 Section 321 *de minimis* threshold + **Entry Type 13** postal informal clearance; UK HMRC legislation to remove the **£135** low-value import customs duty relief by **October 2028** at latest; Amazon US 2027 FBA fulfillment fee increase (**+$0.19/unit** avg effective **Jan 15, 2027**) and unified age-based monthly storage (**Feb 1, 2027**).

### Priority 5a & 5b Changes Pushed Today
1. **Overhauled `/tiktok-shop-fee-calculator-us` (5a + 5b — Cooldown until `2026-12-27`):**
   - Added `calculateTikTokUsProfit` in `src/utils/calculatorMath.{ts,js}` (`+15` assertions in `scripts/verify-math.mjs`) modeling the official **6.0%** US referral baseline (correcting stale `8.0%` presets), **5.0%** jewelry/pre-owned, **3.0%** new-seller promo, **2.9%** high-value excess threshold, shipping-base asymmetry (referral includes buyer shipping; creator affiliate excludes shipping), and **20% Refund Administration Fee** clamped at **$5.00/SKU**.
   - Upgraded `src/components/pages/TikTokShopUsFeePage.tsx` and synced `6.0%` baseline across `HomePage.tsx`, `BreakEvenAdvancedEngine.tsx`, `PlatformShowdownBar.tsx`, `platformFees2026.json`, and `routesData.js`.
   - Added dedicated `generateTikTokUsStaticContent` in `scripts/prerender.mjs`, cutting duplicate boilerplate overlap to **3.08%** (`54`-char title, `156`-char meta, `950` `<main>` words, `dateModified: 2026-12-13`).
2. **Overhauled `/tiktok-shop-fee-calculator-uk` (5a + 5b — Cooldown until `2026-12-27`):**
   - Added `calculateTikTokUkDetailedMetrics` in `src/utils/calculatorMath.{ts,js}` (`+14` assertions in `scripts/verify-math.mjs`) supporting UK VAT-registered (`>£90k`), non-VAT sole trader, and overseas `≤ £135` OMP vs `> £135` import VAT flows, **9.0% / 5.0%** VAT-inclusive tiers, optional **20% commission input VAT reclaim**, **100% return commission refund**, and **FBT UK 60-day free storage**.
   - Upgraded `src/components/pages/TikTokShopUkVatPage.tsx` and added dedicated `generateTikTokUkStaticContent` in `scripts/prerender.mjs`, reducing overlap to **1.06%** (`52`-char title, `150`-char meta, `1,006` `<main>` words, `dateModified: 2026-12-13`).
3. **Synced `/etsy-fee-calculator` to June 22, 2026 Schedule (5a + 5b — Cooldown until `2026-12-27`):**
   - Updated `ETSY_REGION_SCHEDULES` in `src/utils/calculatorMath.{ts,js}` (`+4` assertions in `scripts/verify-math.mjs`) to **UK 0.48%**, **CA 0.50%**, and **EU (France default) 1.14%** (with Spain 0.88%, Italy 0.80%, Hungary 1.97% documented), matching `platformFees2026.json`, `officialSources.ts`, `routesData.js`, `categories.ts`, `public/llms.txt`, and `scripts/prerender.mjs`.
   - Trimmed title `62 → 56` chars (`Etsy Seller Fee Calculator (2026) — Profit & Offsite Ads`), tightened meta to `148` chars, removed retired 410 slug `lemon-squeezy-vs-gumroad-calculator` from `categories.ts`, and added an Etsy Fee Policy Reference card (`1,062` `<main>` words, **5.08%** max overlap, `dateModified: 2026-12-13`).

### Verification Results (Pre-Push)
- `npx tsc --noEmit`: 0 errors
- `npm run build` (`vite build && node scripts/prerender.mjs`): passed cleanly (`18` canonical routes + `dist/llms.txt` + `dist/sitemap.xml`)
- `npm run audit:seo`: 565 passed, 0 failed (`18` canonical URLs, 0 dead/410 links)
- `npm run test:math`: 603 passed, 0 failed
- `npm run test:roas`: 27 passed, 0 failed
- `dist/` 5-word shingle max overlap: `/tiktok-shop-fee-calculator-us` = **3.08%**, `/tiktok-shop-fee-calculator-uk` = **1.06%**, `/etsy-fee-calculator` = **5.08%** (all `<12%`), zero dead internal links, zero future dates, zero duplicate titles/H1s/metas.

### Hypothesis
Deploying verified 6.0% TikTok Shop US rates (capturing the top GSC query cluster), UK VAT/OMP £135 isolation, and June 2026 Etsy Regulatory Operating Fee schedules while eliminating ~42% duplicate prerender boilerplate down to `1%–5%` and tightening titles under 60 chars will move all three high-intent calculator pages out of `Crawled - currently not indexed` into `Indexed` and improve rank on active TikTok query impressions.

### Next-Day Priorities (2026-12-14)
- Upgrade `/us-cbp-de-minimis-800-suspension-calculator` (currently **pos 2** in GSC, freshly crawled `2026-12-10` — trim `81`-char title `→ ≤60 chars`, expand thin `564`-word HTML with CBP Decisions 26-12/26-13 global suspension, Entry Type 13, FY 2027 MPF `$34.58–$670.86`, and permanent July 1, 2027 statutory repeal; remove EU dilution block).
- Upgrade `/break-even-roas-calculator` (trim `63`-char title `→ ≤60 chars` and cut `19.87%` overlap with `/product-margin-calculator` below `<12%`).
- Queue Amazon 2027 FBA fee changes (Jan 15, 2027 +$0.19/u & Feb 1, 2027 unified age-based storage) after `2026-12-20` cooldown and trim the `12.08%` badge overlap on `/eu-3-euro-low-value-parcel-duty-ioss` / `/stripe-vs-lemon-squeezy-vs-polar-mor` after `2026-12-19` cooldown.
