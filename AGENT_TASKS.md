# AGENT_TASKS.md — Autonomous Execution Spec for SwiftKitHub (swiftkithub.com)
**Target Architecture:** React + TypeScript + Tailwind CSS (100% Client-Side Execution + Static SSR Pre-Rendered Semantic SEO)
**Execution Mode:** ZERO-ASSUMPTION, EXHAUSTIVE, NON-DESTRUCTIVE, FULL-COMPLETION

---

## 🚨 0. CRITICAL OPERATING DIRECTIVES FOR THE AI AGENT (READ FIRST)

You are an autonomous flagship software engineering and technical SEO agent operating on the `swiftkithub.com` repository. You MUST obey the following strict execution laws without exception:

1. **ZERO-SKIPPING & ZERO-TRUNCATION LAW:**
   - You are strictly forbidden from using placeholders such as `// TODO`, `// Add more items here`, `/* ...rest of code */`, or `// implement logic later`.
   - Every array, JSON dictionary, mathematical formula, preset configuration, and FAQ block specified in this document must be written out 100% in full.
2. **NEVER ASSUME A FIX WORKS — VERIFY EVERY SINGLE FILE:**
   - Do NOT assume that fixing one component, route, or metadata template automatically fixes others.
   - Before modifying any route, run a full codebase search (`grep` / `ripgrep` / AST scan) to inventory every existing tool route, layout file, sitemap generator, and metadata configuration.
   - After modifying any file, run `npx tsc --noEmit` and `npm run build` to verify zero TypeScript, ESLint, or hydration errors before moving to the next task.
3. **100% CLIENT-SIDE INTERACTIVITY + 100% SERVER-RENDERED (SSR) SEO CONTENT:**
   - Keep interactive calculator/utility state inside client components, but ensure all titles, `<h1>`, `<h2>`, mathematical formulas, worked examples, benchmark tables, and FAQ sections are rendered in the initial server HTML payload so Googlebot indexes every word without needing to execute JavaScript.
4. **URL STATE SYNCHRONIZATION (SHAREABLE PERMALINKS):**
   - Every calculator must synchronize its input state with URL query parameters (e.g., `?aov=65&cogs=14.5&roas=2.8`) or provide a 1-click **"Copy Shareable Calculation Link"** button so media buyers and developers can share pre-filled scenarios in Slack, Discord, and Reddit.
5. **ATOMIC VERIFICATION LOOP:**
   - Complete Phase 1 -> Verify Build -> Complete Phase 2 -> Verify Build -> Complete Phase 3 -> Verify Build -> Complete Phase 4 -> Verify Build -> Complete Phase 5 -> Final Audit.

---

## 🛠️ PHASE 1: FULL REPOSITORY AUDIT, CANONICAL FIXES & ENTITY DISAMBIGUATION

### Step 1.1: Audit All Routes & Eliminate Protocol/Canonical Splits
*Context: Google Search Console (`Pages.csv`) shows `http://swiftkithub.com/` and `https://swiftkithub.com/` indexed separately, splitting ranking authority.*

1. Inspect `vercel.json` / server configs / `scripts/prerender.mjs`.
2. Enforce strict `https://swiftkithub.com` canonical resolution:
   - Ensure `https://swiftkithub.com` is declared as the canonical base in `index.html` and `scripts/prerender.mjs`.
   - On every page (root, categories, and every tool route), explicitly define absolute canonical URL pointing to `https://swiftkithub.com/exact-route-slug`.
   - In `vercel.json`, ensure 301 redirects enforce `http://` -> `https://` and non-www canonicalization.
3. Verify `scripts/prerender.mjs` (or `sitemap.xml` generator):
   - Ensure every active indexable tool URL uses `https://swiftkithub.com/...` with zero trailing-slash mismatches.
   - Exclude all `noindex` routes (defined in Step 1.3) from `sitemap.xml`.

### Step 1.2: Kill the Google "swift github" Autocorrect Override via Global Entity Schema
*Context: Google Search autocorrects "swiftkithub" to "swift github" because the domain is new and lacks explicit Knowledge Graph entity disambiguation.*

1. Open `index.html` / `scripts/prerender.mjs` and inject global `<script type="application/ld+json">` containing both `WebSite` and `Organization` schemas:
   ```json
   {
     "@context": "https://schema.org",
     "@graph": [
       {
         "@type": "WebSite",
         "@id": "https://swiftkithub.com/#website",
         "url": "https://swiftkithub.com/",
         "name": "SwiftKitHub",
         "alternateName": [
           "SwiftKit Hub",
           "SwiftKitHub Workbench",
           "swiftkithub",
           "swiftkithub.com"
         ],
         "description": "100% Client-Side E-Commerce Profit Calculators, 2026 Tariff & TikTok Shop Fee Simulators, Marketing Attribution Builders, and Privacy-First Browser Utilities."
       },
       {
         "@type": "Organization",
         "@id": "https://swiftkithub.com/#organization",
         "name": "SwiftKitHub",
         "alternateName": "SwiftKit Hub",
         "url": "https://swiftkithub.com/",
         "logo": "https://swiftkithub.com/logo.png"
       }
     ]
   }
   ```

2. Audit all page `<title>` templates:
   - Include token-spaced brand: `%s | SwiftKitHub (SwiftKit Hub)` or ensure Google's tokenizer parses `Swift + Kit + Hub` as distinct tokens alongside the compound brand name.

### Step 1.3: Topical Authority Pruning (`noindex` on SERP-Widget & Scraper Traps)

*Context: `/unit-converter` (1,309 bot impressions, 0.15% CTR) and `/tip-calculator` (105 impressions, 0 clicks) are diluting topical authority and attracting datacenter scraper bots.*

1. Locate the route definitions for the following generic everyday tools:
   - `/unit-converter`
   - `/tip-calculator`
   - `/age-calculator`
   - `/percentage-calculator`
   - `/random-number-generator`
   - `/lorem-ipsum-generator`
   - `/discount-calculator`

2. Do NOT delete these pages (keep them fully functional for users on the site), but add the following meta tags to their HTML output in `scripts/prerender.mjs`:
   ```html
   <meta name="robots" content="noindex, follow">
   ```

3. Remove those 7 slugs from `sitemap.xml` in `scripts/prerender.mjs` so Googlebot focuses 100% of crawl equity on E-Commerce, Paid Media, SaaS Fee, Developer, and Client-Side Media tools.

---

## 🚀 PHASE 2: UPGRADING EXISTING HIGH-IMPRESSION TOOLS INTO RANK-1 WORKBENCHES

### Step 2.1: Rebuild `/utm-link-builder` (Currently 152 Impressions, 45+ Queries, Avg Pos 46.7)
*Target Queries:* `"utm builder"`, `"utm link builder"`, `"utm source generator"`, `"utm link maker"`, `"utm code generator google"`, `"utm builder for google ads"`, `"gmb create utm link"`, `"utm analytics builder"`, `"utm tracking link generator"`.
1. **Interactive Component:**
   - **Mode 1: Single Campaign Builder** with live URL validation, auto-lowercasing toggle, space-to-hyphen/underscore sanitizer, and GA4 channel grouping preview (*Paid Social, Paid Search, Organic Social, Email, Referral, Affiliates, Unassigned*).
   - **Mode 2: Bulk Spreadsheet / CSV Mode (10x Differentiator):** Allow users to add/paste up to 100 rows, edit inline, copy all generated URLs, or export as `.csv`.
   - **1-Click 2026 Dynamic Token Presets:**
     - Meta/Facebook Ads: `utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}`
     - Google Ads (ValueTrack): `utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_content={creative}&utm_term={keyword}`
     - TikTok Ads: `utm_source=tiktok&utm_medium=paid_social&utm_campaign=__CAMPAIGN_NAME__&utm_content=__CID_NAME__&utm_term=__AID_NAME__`
     - Google Business Profile (GMB): `utm_source=google&utm_medium=organic&utm_campaign=gbp_listing&utm_content=website_button`
     - Email/Newsletter: `utm_source=newsletter&utm_medium=email&utm_campaign=weekly_digest`
2. **Metadata & SSR Content:**
   - Title: `Free UTM Link Builder & Bulk GA4 URL Generator (Google Ads, Meta, GMB) | SwiftKitHub`
   - Required H2 Sections with comprehensive guides:
     - `<h2>Bulk UTM Link Builder & GA4 Channel Grouping Validator</h2>`
     - `<h2>Dynamic UTM Parameters Cheat Sheet (Google Ads, Meta Ads & TikTok Ads)</h2>`
     - `<h2>How to Create UTM Tracking Links for Google Business Profile (GMB)</h2>`
     - `<h2>UTM Source vs. UTM Medium vs. UTM Campaign: Official GA4 Mapping Rules</h2>`

### Step 2.2: Upgrade `/de-minimis-tariff-dropshipping-calculator` (Currently Ranking Pos 1.90)
1. **Customs & Tariff Engine:**
   - Searchable HTS Code database covering Chapters 84 & 85 (Electronics), 61 & 62 (Apparel), 39 (Plastics), 95 (Toys), 64 (Footwear).
   - Country of Origin comparison: China (CN) vs. Vietnam (VN) vs. Mexico (MX) vs. India (IN).
   - US 2026 Tariff Stack: Base MFN Duty + Section 301 (7.5%-25%) + 2026 Additional Tariff Layer (12.5% HTS 9903.05.31) + Post-De Minimis Entry Fees ($2.77 MPF informal vs. formal 0.3464% MPF min $34.58).
   - EU July 2026 Customs Reform: €3.00 flat duty per tariff subheading (<€150) + IOSS VAT (19%-27%).
2. **Side-by-Side Margin Impact Output:**
   - Old Pre-2026 Landed Cost vs. New 2026 Landed Cost, Net Margin Erosion (%), and Required Retail Price Increase ($).

### Step 2.3: Upgrade `/tiktok-shop-fee-calculator-us`, `/tiktok-shop-fee-calculator-uk`, & `/tiktok-affiliate-profit-calculator`
1. **Fee Logic:**
   - US Referral: 8.0% standard, category selector (Electronics 9.5%-11%, Grocery 5.0%, Promo 3.0%).
   - UK Referral: 9.0% + UK VAT (20%) extraction toggle.
   - Refund Admin fee cap (20% up to $5.00).
   - Full Creator & Ad Stack: Open Plan vs. Target Collab %, Free Creator Sample Burn (`Samples * (COGS + Shipping) / Orders`), FBT tiers vs. self-ship, GMV Max Blended ROAS.

### Step 2.4: Upgrade `/cpa-cost-per-lead-calculator`, `/break-even-roas-calculator`, & `/product-margin-calculator`
1. Add Funnel Reverse-Engineering Mode to `/cpa-cost-per-lead-calculator` (Target CAC, MQL %, SQL to Close % -> Max Allowable CPL, Break-Even CPL, Required LP CVR, CPC sensitivity table).
2. Add Retail & Wholesale Markup vs. Margin Switcher to `/product-margin-calculator` (Gross Margin %, Markup %, Wholesale Keystone 50%, Distributor 30%, Break-Even ROAS).

### Step 2.5: Upgrade `/tailwind-v3-to-v4-converter` & `/ai-token-cost-calculator`
1. `/tailwind-v3-to-v4-converter`: Dual-pane editor parsing `tailwind.config.js` to Tailwind v4 CSS `@theme { ... }`, converting deprecated utility classes.
2. `/ai-token-cost-calculator`: Multi-model comparison (Standard, Cached, Thinking, Output tokens) across Gemini 2.5 Pro/Flash, Claude 3.7/Sonnet, GPT-4o/o3, DeepSeek R1/V3 + SaaS Monthly Burn Estimator.

---

## 🧬 PHASE 3: PROGRAMMATIC LONG-TAIL ENGINE (DYNAMIC PRE-POPULATED ROUTES)
Create `src/data/programmatic-seo-matrix.ts` exporting pre-configured child routes across 4 verticals:
- **Vertical A: UTM Builder Platform Routes (`/utm-link-builder/[platform]`):**
  - `/utm-link-builder/google-ads-valuetrack-generator`
  - `/utm-link-builder/meta-facebook-instagram-ads`
  - `/utm-link-builder/google-business-profile-gmb`
  - `/utm-link-builder/tiktok-ads-dynamic-macros`
  - `/utm-link-builder/email-newsletter-klaviyo-ga4`
- **Vertical B: 2026 Tariff & HTS Routes (`/tariff-calculator/[slug]`):**
  - `/tariff-calculator/china-vs-vietnam-electronics-hts-84-85`
  - `/tariff-calculator/us-cbp-de-minimis-800-suspension-calculator`
  - `/tariff-calculator/eu-3-euro-low-value-parcel-duty-ioss`
  - `/tariff-calculator/apparel-textiles-hts-61-62-landed-cost`
- **Vertical C: Video & Image Aspect Ratio Routes (`/aspect-ratio-calculator/[slug]`):**
  - `/aspect-ratio-calculator/4-3-to-16-9-converter`
  - `/aspect-ratio-calculator/16-9-to-9-16-vertical-video-crop`
  - `/aspect-ratio-calculator/16-9-resolution-table-4k-1080p-720p`
- **Vertical D: Payment Gateway & MoR Fee Routes (`/payment-fees/[slug]`):**
  - `/payment-fees/reverse-stripe-fee-invoice-calculator`
  - `/payment-fees/stripe-vs-lemon-squeezy-vs-polar-mor`
  - `/payment-fees/paypal-business-international-fee-calculator`

---

## 🏗️ PHASE 4: BUILD 6 NEW ZERO-COMPETITION FLAGSHIP WORKBENCHES
1. `/shopify-cod-rto-profit-calculator` (Cash on Delivery & Return-to-Origin Simulator)
2. `/tiktok-gmv-max-vs-meta-ads-simulator` (2026 Paid Social Unit Economics Comparator)
3. `/wcag-apca-contrast-luminance-calculator` (W3C WCAG 2.2 + APCA Contrast & Relative Luminance)
4. `/youtube-shorts-tiktok-rpm-calculator` (Short-Form Creator Rewards & Engagement Workbench)
5. `/pdf-bank-statement-invoice-redactor` (Client-Side Canvas/PDF Sanitizer & Redactor)
6. `/ecommerce-unit-economics-waterfall` (Visual P&L Waterfall & Shareable Deal Sandbox)

---

## 📐 PHASE 5: MANDATORY DOM & SEO TEMPLATE FOR EVERY TOOL PAGE
1. Part 1: Precision Metadata & JSON-LD Graph (SoftwareApplication, BreadcrumbList, FAQPage)
2. Part 2: Compact Above-the-Fold Header (<140px)
3. Part 3: Interactive Workbench with 1-click presets and shareable URL state
4. Part 4: Mathematical Formulas & Variable Breakdown (SSR HTML)
5. Part 5: Step-by-Step Worked Real-World Example (SSR HTML)
6. Part 6: 2026 Industry Benchmarks & Reference Table (SSR HTML `<table>`)
7. Part 7: 5 Niche-Specific FAQs + Vertical Silo Internal Linking

---

## ✅ PHASE 6: FINAL AUTOMATED VERIFICATION CHECKLIST
- Check 1: `npx tsc --noEmit && npm run build` (0 TypeScript / 0 build errors)
- Check 2: Noindex verification for the 7 generic pages + exclusion from `sitemap.xml`
- Check 3: Schema validation (`WebSite`, `Organization`, `SoftwareApplication`, `FAQPage`)
- Check 4: Content completeness audit (>600 words SSR text, tables, formulas, 5 FAQs, 0 TODOs)
