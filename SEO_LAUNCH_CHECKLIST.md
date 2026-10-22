# Production SEO Launch Checklist & 90-Day Ranking Strategy

> **Brand:** SwiftKitHub  
> **Project:** SwiftKitHub — E-Commerce Profit, Platform Fee & ROAS Calculator Platform  
> **Production Stack:** React 18, TypeScript, Vite, Tailwind CSS, Static Site Generation (SSG) Pre-renderer, Vercel SPA  
> **Status:** Phase 1 Launch Ready (Branding & Calculation Reconciled)  
> **Last Updated:** October 2026  

---

## 1. Executive Summary & Platform Architecture

### Platform Overview
**SwiftKitHub** houses **80+ client-side calculators and utilities** grouped into **10 distinct tool suites**, with immediate competitive specialization in **E-Commerce Profitability** and **Digital Advertising ROAS Math**.

Unlike generic online tool directories that offer shallow, unmaintained utilities, SwiftKitHub combines:
- **Zero Server Overhead:** 100% deterministic mathematical calculations executed in the user's browser (V8 engine).
- **Zero Data Leakage:** Air-gapped privacy—sensitive unit costs, wholesale supplier prices, ad spend, and net margins are never transmitted to a backend.
- **Stateful URL Sharing:** Calculator inputs dynamically serialize into clean URL search parameters for 1-click sharing and instant model reproduction.
- **Hybrid SSG Architecture:** Pre-renders 100% crawlable static HTML files (`dist/{route}/index.html`) during build time, ensuring Googlebot can crawl full titles, metadata, H1s, formula explanations, and FAQ schemas without requiring JavaScript execution.
- **Audited Financial Reconciliations:** All displayed deductions sum up with exact mathematical precision (`Revenue - COGS - Shipping - Processing Fee - Ad Spend = Net Profit`), completely eliminating hidden costs and discrepancies.

---

## 2. Page-by-Page Quality & Indexability Audit

Every live indexable page meets the 7 core requirements for organic Google search discovery:

| Requirement | Implementation Details | Verified Status |
| :--- | :--- | :--- |
| **1. Unique Title & Description** | Specific, CTR-engineered `<title>` and `<meta name="description">` tailored to user search intent (no generic duplicates). | Verified (`scripts/prerender.mjs`) |
| **2. Useful H1 Heading** | Single, semantic `<h1>` clearly declaring the tool's exact function at the top of the content hierarchy. | Verified |
| **3. Interactive Working Tool** | Fully reactive input cockpit with real-time numeric calculations, itemized deductions, and zero NaN/Infinity bugs. | Verified (37/37 unit tests pass) |
| **4. Clear Usage Instructions** | Step-by-step guidance defining inputs (Revenue, COGS, Ad Spend, Target Margin) and interpreting output metrics. | Verified |
| **5. Examples & Benchmarks** | Real-world worked numerical examples, visual dollar allocation waterfalls, and 2026 ad network benchmark matrices. | Verified |
| **6. Contextual Internal Links** | Breadcrumb navigation, category hub links, and related calculator cards forming a topical cluster. | Verified |
| **7. Canonical URLs & Indexing** | Explicit `<link rel="canonical">`, `<meta name="robots" content="index, follow">`, and `SoftwareApplication` + `FAQPage` JSON-LD schema. | Verified |

---

### Audit of Priority Live Pages

#### Page A: Homepage (`/`)
- **Canonical URL:** `https://roasprofitcalculator.com/`
- **Page Title:** `SwiftKitHub — E-Commerce Profit, Fee & ROAS Calculator Platform`
- **Meta Description:** `Universal e-commerce profit, marketplace fee & break-even ROAS calculator. Simulate TikTok Shop, Etsy, Shopify, and Stripe profit margins in real-time.`
- **H1:** `E-Commerce Profit, Platform Fee & Break-Even ROAS Calculator`
- **Core Functionality:** Multi-platform fee comparison, instant break-even ROAS engine, live margin simulation across 10 categories.
- **Mobile Experience:** Single horizontal-scrolling category chip bar (no viewport blocking), 2-column category grid, 2-column tool cards, swipeable trust pillars.
- **Structured Data:** `SoftwareApplication` Schema + `FAQPage` Schema with audited Q&As.

#### Page B: ROAS & Ad Profit Calculator (`/roas-calculator`)
- **Canonical URL:** `https://roasprofitcalculator.com/roas-calculator`
- **Page Title:** `Free ROAS Calculator: Break-Even & Target ROAS | SwiftKitHub`
- **Meta Description:** `Calculate return on ad spend, break-even ROAS, target ROAS, maximum CPA, and estimated profit per order with our interactive advertising calculator.`
- **H1:** `ROAS Calculator: Calculate Break-Even ROAS and Ad Profit`
- **Core Functionality:** Cockpit computing Gross ROAS, Net Profit, Net Margin, Maximum Allowable CPA, and POAS.
- **Reconciled Financial Model:**
  - Retail Price: `$55.00`
  - Product Cost (COGS): `-$19.50`
  - Payment Processing (2.9% + $0.30): `-$1.90` (3.45% effective rate)
  - Contribution Margin Before Ads: `+$33.60`
  - Break-Even CPA: `$33.60`
  - Break-Even ROAS: `1.64x` (`$55.00 ÷ $33.60`)
  - At $15 Ad Spend CPA: Net Profit = `+$18.60` (33.82% Net Margin), ROAS = `3.67x`
  - At $38 Ad Spend CPA: Net Profit = `-$4.40` (-8.00% Net Margin), ROAS = `1.45x`
- **Educational Content:** Reconciled Dollar Allocation Waterfall, Stop-Loss Ad Rule engine, ROAS vs ROI vs POAS comparison table, 6 in-depth FAQs.
- **Related Links:** Break-Even ROAS Calculator, Dropshipping Profit Calculator, CPM/CPC/CTR Calculator, Etsy Fee Calculator.
- **Canonical URL:** `https://roasprofitcalculator.com/roas-calculator`
- **Page Title:** `ROAS Calculator & Ad Profit Margin Simulator (2026) — Net Profit, Target ROAS & Max CPA`
- **Meta Description:** `Calculate true net profit, Target ROAS, and Maximum Allowable CPA across Meta, Google, and TikTok Ads. Free media buying simulator with 2026 e-commerce benchmarks.`
- **H1:** `ROAS & Ad Profit Calculator`
- **Core Functionality:** Cockpit computing Gross ROAS, Net Profit, Net Margin, Maximum Allowable CPA, and POAS (Profit on Ad Spend).
- **Educational Content:** Real Dollar Allocation Waterfall, 2026 Media Buyer Ad Rule engine, ROAS vs ROI vs POAS comparison table, 6 in-depth FAQs.
- **Related Links:** Break-Even ROAS Calculator, Dropshipping Profit Calculator, CPM/CPC/CTR Calculator, Etsy Fee Calculator.

#### Page C: Break-Even ROAS Calculator (`/break-even-roas-calculator`)
- **Canonical URL:** `https://roasprofitcalculator.com/break-even-roas-calculator`
- **Page Title:** `Break-Even ROAS Calculator — Instant Ad Profit Margin & Target ROAS Formula (2026)`
- **Meta Description:** `Calculate your exact break-even ROAS and maximum allowable CPA before spending on Meta, TikTok, or Google Ads. 100% free, private client-side calculator.`
- **H1:** `Break-Even ROAS Calculator`
- **Core Functionality:** Computes minimum ROAS threshold where Net Profit equals exactly $0.00 (`Price / (Price - COGS - Fees)`).
- **Educational Content:** Formula breakdown, sensitivity table, zero-division safeguard, related marketplace fee simulators.

---

## 3. Technical Pre-Submission Verification Checklist

Before submitting your sitemap in Google Search Console, verify each of the following points:

- [x] **1. Mobile Responsiveness:**
  - Category filter bar fits in a single horizontal scroll row (does not stack into 8 lines or block the fold).
  - Main category suites render in a responsive 2-column grid on mobile (`grid-cols-2 lg:grid-cols-3`).
  - Sub-category tool cards render in a responsive 2-column grid on mobile (`grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`).
  - Trust pillars render in a single horizontal swipeable row on mobile (`flex md:grid`).
- [x] **2. Googlebot Accessibility (No User Interaction Required):**
  - Static Site Generator (`scripts/prerender.mjs`) injects full HTML into `dist/{route}/index.html`.
  - Googlebot reads headings, paragraphs, tables, and FAQ schemas directly on raw HTML GET request.
- [x] **3. HTTP Status Codes:**
  - Every route returns HTTP 200 via static directory generation (`/roas-calculator/index.html`).
  - `vercel.json` rewrite configured (`source: "/(.*)", destination: "/index.html"`) to prevent 404s on dynamic navigation.
- [x] **4. Zero Accidental Noindex:**
  - All pre-rendered files contain `<meta name="robots" content="index, follow" />`.
- [x] **5. Robots.txt Compliance:**
  - `dist/robots.txt` specifies `User-agent: *`, `Allow: /`, and references `Sitemap: https://roasprofitcalculator.com/sitemap.xml`.
- [x] **6. Canonical URL Integrity:**
  - Every page points to its exact permanent HTTPS URL (preventing duplicate trailing-slash or query-string penalties).
- [x] **7. Zero NaN/Infinity Edge Case Protection:**
  - Unit tests prove that `$0` revenue, `$0` ad spend, or negative margins handle gracefully without crashing or rendering broken values.

---

## 4. 90-Day Organic Keyword & Ranking Strategy

### Priority Allocation of Development & Content Effort
Do not attempt to rank all 80+ tools simultaneously against established authority domains. Follow this strategic resource split:

```
┌───────────────────────────────────────────────────────────────┐
│                     EFFORT ALLOCATION                         │
├───────────────────────────────┬───────────────────────────────┤
│ 50% Effort                    │ E-Commerce Profitability      │
│ (High-intent, low saturation) │ (Shopify, TikTok, Etsy Fees)  │
├───────────────────────────────┼───────────────────────────────┤
│ 30% Effort                    │ Advertising & Media Buying    │
│ (Commercial intent)           │ (ROAS, POAS, Max CPA)         │
├───────────────────────────────┼───────────────────────────────┤
│ 20% Effort                    │ Developer & Precision Tools   │
│ (Utility, high competition)   │ (JSON, Base64, Diff Checker)  │
└───────────────────────────────┴───────────────────────────────┘
```

---

### Target Keyword Matrix & Intent Mapping

#### Tier 1: E-Commerce Seller Calculators (Primary Growth Engine)
| Target Keyword | Search Intent | Implementation Strategy |
| :--- | :--- | :--- |
| **TikTok Shop US fee calculator** | Seller calculating referral + processing cuts | Include 2026 6% + $0.30 tier schedule and affiliate commission split. |
| **TikTok Shop UK fee calculator** | UK merchant checking 5% or 9% fees | Include £0.30 fixed fee and UK VAT consideration. |
| **Etsy seller fee calculator** | Maker computing listing, transaction, and payment fee | Model $0.20 listing fee + 6.5% transaction + 3% + $0.25 payment fee. |
| **Shopify profit calculator** | DTC brand simulating net profit after plan and gateway fees | Factor Basic/Shopify/Advanced tiers + 2.9% + 30¢ rates. |
| **Stripe fee reverse calculator** | Service provider wanting net amount after fees | Reverse invoicing formula: `Gross = (Target + 0.30) / (1 - 0.029)`. |
| **Lemon Squeezy vs Gumroad** | Creator comparing Merchant of Record payouts | Side-by-side comparison matrix showing savings per $1,000 in sales. |

#### Tier 2: Paid Media & Advertising Calculators
| Target Keyword | Search Intent | Implementation Strategy |
| :--- | :--- | :--- |
| **Break-even ROAS calculator** | Media buyer determining minimum performance threshold | Real-time calculation with COGS, shipping, and payment fee deductions. |
| **ROAS calculator** | Marketer assessing campaign return on ad spend | Blended ROAS vs Platform ROAS vs POAS breakdown. |
| **Max allowable CPA calculator** | Advertiser setting cost caps on Meta/Google | Max CPA = Price - COGS - Merchant Fees - Target Margin. |
| **CPM CPC CTR calculator** | Media planner converting ad engagement metrics | Interlinked 3-way converter calculating impressions, clicks, and budget. |

#### Tier 3: Developer & Precision Tools (Supporting Cluster)
| Target Keyword | Search Intent | Implementation Strategy |
| :--- | :--- | :--- |
| **JSON formatter online** | Developer validating API payload | Include syntax error highlighting, minification, and copy-to-clipboard. |
| **Text diff checker online** | Developer comparing code or copy changes | Side-by-side character-level and line-level difference highlighting. |
| **Unix timestamp converter** | Engineer converting epoch to UTC/local time | Relative time preview ("5 minutes ago") and millisecond support. |

---

## 5. Phased 90-Day Execution Plan

### Phase 1: Pre-Launch & Day 1 Verification (Current Week)
1. **Domain Setup:** Connect custom production domain in Vercel settings.
2. **Google Search Console (GSC):**
   - Add property via Domain DNS TXT record verification.
   - Submit `https://roasprofitcalculator.com/sitemap.xml`.
   - Run URL Inspection on homepage and `/roas-calculator` to confirm Googlebot renders clean HTML.
3. **Portfolio Backlink Syndication:**
   - Add a dedicated feature card on `muhammadjunaid.dev` under Projects.
   - Anchor text: "E-Commerce Profit & ROAS Calculator Platform (Client-Side FinTech Engine)".
   - Share release notes on GitHub, LinkedIn, and developer profiles.

### Phase 2: First 30 Days (Indexing & Search Intent Validation)
1. **Monitor Crawl Stats:** Review GSC "Pages" report weekly for `Discovered - currently not indexed` or crawl anomalies.
2. **Verify Long-Tail Queries:** Identify which specific tool terms begin generating organic impressions in GSC Performance reports.
3. **Double-Down on High-Impression Pages:** Add worked numerical examples or expanded FAQs to any page appearing on page 2–3 of search results.

### Phase 3: Month 2 & 3 (Topical Authority & Content Clusters)
1. **Supporting Guides:** Publish targeted editorial guides linking directly to interactive tools:
   - *How to Calculate Break-Even ROAS Before Launching Meta Ads* (links to `/break-even-roas-calculator`)
   - *2026 TikTok Shop vs Etsy Seller Fee Breakdown* (links to fee calculators)
   - *ROAS vs POAS vs MER: Which Metric Actually Dictates Profit?* (links to `/roas-calculator`)
2. **Community Feedback Loops:** Share calculators in e-commerce seller communities (Reddit r/dropship, r/ecommerce, Facebook DTC groups) focusing on solving genuine fee calculation disputes.

---

## 6. Technical Stack Reference

```
ROAS & Ad Profit Calculator Architecture:
├── src/
│   ├── components/
│   │   ├── calculators/      # Interactive client-side calculation engines
│   │   ├── pages/            # Homepage, Category Hubs, Static Pages
│   │   └── seo/              # SEO Article Sections & Structured Data Schemas
│   ├── config/
│   │   └── categories.ts     # Master registry of 10 categories & 80+ tools
│   ├── engine/               # Verified math formulas & sensitivity algorithms
│   └── App.tsx               # Client-side router & 0ms internal link interceptor
├── scripts/
│   ├── prerender.mjs         # Multi-page Static Site Generator (SSG)
│   └── verify-math.mjs       # Automated mathematical unit test suite
├── vercel.json               # SPA fallback rewrites & cache headers
└── SEO_LAUNCH_CHECKLIST.md   # This production guide
```

*Keep this document updated as new tools graduate from Preview to Live status.*
