# Functional, Mathematical, SEO & Analytics Requirements (`rq.md`)

## 1. Exact Mathematical & Financial Formulas (`FR-MATH`)

All calculator pages must execute deterministic IEEE-754 floating-point math rounded cleanly to 2 decimal places for currency (`$0.00`) and 2 decimal places for percentages (`0.00%`) and multipliers (`0.00x`). Guard against division-by-zero whenever price or ad spend equals `0`.

### Core Input Variables

| Variable Symbol | UI Field Label | Default Value (US Preset) | Validation Rules | 
| ----- | ----- | ----- | ----- | 
| $P$ | **Item Selling Price (\$)** | `39.99` | Numeric, $\ge 0$, supports 2 decimals | 
| $S_{\text{charged}}$ | **Shipping Charged to Buyer (\$)** | `0.00` | Numeric, $\ge 0$ | 
| $D$ | **Seller Discount / Coupon (\$)** | `0.00` | Numeric, $\ge 0$, $\le P$ | 
| $C_{\text{item}}$ | **Product Cost / COGS (\$)** | `9.50` | Numeric, $\ge 0$ | 
| $C_{\text{ship}}$ | **Actual Shipping & Packaging Cost (\$)** | `4.50` | Numeric, $\ge 0$ | 
| $R_{\text{ref}}$ | **Platform Referral / Transaction Fee (%)** | Platform Preset (e.g., `8.0%`) | Editable numeric, $0\% \text{ to } 100\%$ | 
| $F_{\text{list}}$ | **Fixed Listing / Per-Order Platform Fee (\$)** | Platform Preset (e.g., `$0.00` or `$0.20`) | Editable numeric, $\ge 0$ | 
| $R_{\text{proc}}$ | **Payment Processing Fee (%)** | Platform Preset (e.g., `2.9%`) | Editable numeric, $0\% \text{ to } 100\%$ | 
| $F_{\text{proc}}$ | **Fixed Payment Processing Fee (\$)** | Platform Preset (e.g., `$0.30`) | Editable numeric, $\ge 0$ | 
| $R_{\text{aff}}$ | **Creator / Affiliate Commission (%)** | `0.0%` (or `10.0%` on TikTok Shop) | Editable numeric, $0\% \text{ to } 100\%$ | 
| $R_{\text{offsite}}$ | **Offsite Ads / International Surcharge (%)** | `0.0%` (Toggleable `12%` / `15%` / `1.5%`) | Editable numeric, $0\% \text{ to } 100\%$ | 
| $R_{\text{refund}}$ | **Estimated Return / Refund Rate (%)** | `0.0%` | Slider/numeric, $0\% \text{ to } 50\%$ | 
| $A_{\text{cpa}}$ | **Ad Spend Per Order / CPA (\$)** | `10.00` | Numeric, $\ge 0$ | 

### Universal Derived Equations

1. **Gross Order Revenue (**$G$**)**: 

   $$
   G = (P - D) + S_{\text{charged}}
   $$

2. **Total Platform & Payment Fees (**$F_{\text{total}}$**)**:

   * **Referral Fee**: $F_{\text{ref}} = G \times \left(\frac{R_{\text{ref}}}{100}\right) + F_{\text{list}}$

   * **Payment Processing Fee**: $F_{\text{pay}} = G \times \left(\frac{R_{\text{proc}}}{100}\right) + F_{\text{proc}}$

   * **Affiliate Commission** (calculated on net product price $P - D$): $F_{\text{aff}} = (P - D) \times \left(\frac{R_{\text{aff}}}{100}\right)$

   * **Offsite Ad / Surcharge Fee**: $F_{\text{extra}} = G \times \left(\frac{R_{\text{offsite}}}{100}\right)$

   * **Combined Fee Deduction**: 

     $$
     F_{\text{total}} = F_{\text{ref}} + F_{\text{pay}} + F_{\text{aff}} + F_{\text{extra}}
     $$

3. **Effective Platform Take-Rate (%)**: 

   $$
   \text{Take Rate \%} = \left(\frac{F_{\text{total}}}{G}\right) \times 100
   $$

4. **Total Fulfillment & Product Cost (**$C_{\text{total}}$**)** (including refund drag allowance): 

   $$
   C_{\text{total}} = C_{\text{item}} + C_{\text{ship}} + \left(G \times \frac{R_{\text{refund}}}{100}\right)
   $$

5. **Gross Profit Before Ads (**$\Pi_{\text{gross}}$ **/ Max Allowable CPA)**: 

   $$
   \Pi_{\text{gross}} = G - C_{\text{total}} - F_{\text{total}}
   $$

    *(Note:* $\Pi_{\text{gross}}$ *is the exact **Break-Even CPA**—the maximum amount a seller can spend on ads per purchase before losing money.)*

6. **Break-Even ROAS (**$\text{ROAS}_{\text{BE}}$**)**: 

   $$
   \text{ROAS}_{\text{BE}} = \frac{G}{\Pi_{\text{gross}}}
   $$

    *(Edge Case Rule: If* $\Pi_{\text{gross}} \le 0$*, the product is already unprofitable before ads; display `"Unprofitable Before Ads"` in red instead of a negative multiplier.)*

7. **Net Profit After Ad Spend (**$\Pi_{\text{net}}$**)**: 

   $$
   \Pi_{\text{net}} = \Pi_{\text{gross}} - A_{\text{cpa}}
   $$

8. **Net Profit Margin (%)**: 

   $$
   \text{Net Margin \%} = \left(\frac{\Pi_{\text{net}}}{G}\right) \times 100
   $$

9. **Actual Campaign ROAS & Target Price for Desired Margin**:

   * **Actual ROAS**: $\text{ROAS}_{\text{actual}} = \frac{G}{A_{\text{cpa}}}$ (when $A_{\text{cpa}} > 0$)

   * **Reverse Stripe / PayPal Fee Formula** (How much to invoice $G_{\text{target}}$ so you receive exact net payout $N$ after percentage fee $r$ and fixed fee $f$): 

     $$
     G_{\text{target}} = \frac{N + f}{1 - r}
     $$

## 2. Centralized 2026 Platform Fee Configuration (`src/config/platformFees2026.json`)

Store all platform presets in a single JSON configuration file so updating a rate takes 30 seconds and propagates across all 18 pages automatically.

```
{
  "lastVerified": "2026-10-21",
  "platforms": {
    "tiktok_us": {
      "name": "TikTok Shop (US)",
      "slug": "tiktok-shop-fee-calculator-us",
      "currency": "USD",
      "referralFeePercent": 8.0,
      "altPresets": [
        { "label": "Standard US Categories (8%)", "referralFeePercent": 8.0 },
        { "label": "US Jewelry & Pre-Owned Tier (5%)", "referralFeePercent": 5.0 }
      ],
      "listingFeeFixed": 0.00,
      "processingFeePercent": 0.0,
      "processingFeeFixed": 0.00,
      "defaultAffiliatePercent": 10.0,
      "notes": "TikTok Shop US standard referral commission is 8% across most categories as of August 2026 (with a 5% tier for select jewelry items).",
      "sourceUrl": "https://www.hubfluence.io/tiktok-shop-seller-fees"
    },
    "tiktok_uk": {
      "name": "TikTok Shop (UK & EU)",
      "slug": "tiktok-shop-fee-calculator-uk",
      "currency": "GBP",
      "referralFeePercent": 9.0,
      "listingFeeFixed": 0.00,
      "processingFeePercent": 0.0,
      "processingFeeFixed": 0.00,
      "defaultAffiliatePercent": 10.0,
      "notes": "TikTok Shop UK and EU5 standard commission rate is 9% across standard categories in 2026.",
      "sourceUrl": "https://www.z.media/insights/tiktok-shop-commission-rates-2026"
    },
    "etsy_us": {
      "name": "Etsy Marketplace",
      "slug": "etsy-fee-calculator",
      "currency": "USD",
      "referralFeePercent": 6.5,
      "listingFeeFixed": 0.20,
      "processingFeePercent": 3.0,
      "processingFeeFixed": 0.25,
      "offsiteAdsOptions": [0, 12.0, 15.0],
      "notes": "Includes $0.20 listing fee, 6.5% transaction fee on total sale (price + shipping), and 3% + $0.25 US Etsy Payments processing.",
      "sourceUrl": "https://www.etsy.com/legal/fees/"
    },
    "shopify_us": {
      "name": "Shopify (Shopify Payments)",
      "slug": "shopify-fee-calculator",
      "currency": "USD",
      "referralFeePercent": 0.0,
      "listingFeeFixed": 0.00,
      "processingFeePercent": 2.9,
      "processingFeeFixed": 0.30,
      "altPresets": [
        { "label": "Shopify Basic (2.9% + $0.30)", "processingFeePercent": 2.9, "processingFeeFixed": 0.30 },
        { "label": "Shopify Grow (2.6% + $0.30)", "processingFeePercent": 2.6, "processingFeeFixed": 0.30 },
        { "label": "Shopify Advanced (2.4% + $0.30)", "processingFeePercent": 2.4, "processingFeeFixed": 0.30 }
      ],
      "notes": "0% platform transaction fee when using native Shopify Payments; standard US online card rate is 2.9% + $0.30 on Basic.",
      "sourceUrl": "https://rovela.ai/blog/shopify-transaction-fees-explained"
    },
    "stripe_us": {
      "name": "Stripe Checkout",
      "slug": "stripe-fee-calculator",
      "currency": "USD",
      "referralFeePercent": 0.0,
      "listingFeeFixed": 0.00,
      "processingFeePercent": 2.9,
      "processingFeeFixed": 0.30,
      "internationalSurchargePercent": 1.5,
      "notes": "Standard Stripe US card processing is 2.9% + $0.30 per successful charge (+1.5% for international cards).",
      "sourceUrl": "https://stripe.com/pricing"
    },
    "lemon_squeezy": {
      "name": "Lemon Squeezy (Merchant of Record)",
      "slug": "lemon-squeezy-vs-gumroad-calculator",
      "currency": "USD",
      "referralFeePercent": 5.0,
      "listingFeeFixed": 0.50,
      "processingFeePercent": 0.0,
      "processingFeeFixed": 0.00,
      "internationalSurchargePercent": 1.5,
      "notes": "5% + $0.50 base transaction fee with global tax/VAT compliance included (+1.5% for international or PayPal transactions).",
      "sourceUrl": "https://www.swell.is/content/lemon-squeezy-pricing"
    },
    "gumroad": {
      "name": "Gumroad Digital Store",
      "slug": "lemon-squeezy-vs-gumroad-calculator",
      "currency": "USD",
      "referralFeePercent": 10.0,
      "listingFeeFixed": 0.50,
      "processingFeePercent": 2.9,
      "processingFeeFixed": 0.30,
      "discoverFeePercent": 30.0,
      "notes": "10% + $0.50 platform fee on direct links (plus payment processor fee), or 30% flat fee via Gumroad Discover marketplace.",
      "sourceUrl": "https://www.swell.is/content/gumroad-pricing"
    }
  }
}

```

## 3. Technical SEO & Programmatic Page Requirements (`FR-SEO`)

Every page among the 18 routes must satisfy these technical SEO specifications at build time:

1. **Pre-Rendered Static HTML (`SSG`)**: Every route must output complete static HTML so Googlebot sees the full `<h1>`, preset table, worked examples, and FAQs immediately without executing heavy client bundles.

2. **Unique Metadata Per Route**:

   * `<title>` format: `[Primary Keyword] (2026 Verified Rates) — Instant Net Profit & ROAS Tool` (55–60 characters).

   * `<meta name="description">`: Action-oriented summary naming the exact 2026 fees included (e.g., *"Calculate your exact 2026 TikTok Shop net profit, 8% referral fee, affiliate commission, and break-even ROAS in seconds. Free, no signup required."*) (145–158 characters).

3. **Auto-Generated XML Sitemap & `robots.txt`**:

   * Generate `/sitemap.xml` listing all 18 canonical URLs with `<lastmod>2026-10-21</lastmod>`.

   * Generate `/robots.txt` allowing all search crawlers and pointing to `/sitemap.xml`.

4. **Structured Data (`JSON-LD`) on Every Calculator Page**:

   * Inject both `SoftwareApplication` (`applicationCategory: "BusinessApplication"`, `offers: { price: "0", priceCurrency: "USD" }`) and `FAQPage` (5 route-specific Q&As) inside `<script type="application/ld+json">`.

5. **Internal Linking Hub Matrix**:

   * Every calculator page must include a **"Related E-Commerce & ROAS Calculators"** grid above the footer linking to at least 6 sibling calculator pages with descriptive anchor text.

## 4. Analytics & Event Tracking Specification (`FR-ANALYTICS`)

To measure **clicks**, **active engagement time**, **scroll depth**, and **visitor country/tier** without slowing down the page, implement a lightweight analytics wrapper (`src/utils/analytics.ts`) that loads [Google Analytics 4](https://www.google.com/search?q=https%3A%2F%2Fwww.analyticsmania.com%2Fpost%2Ftrack-key-events-with-google-analytics-4%2F), [Microsoft Clarity](https://www.google.com/search?q=https%3A%2F%2Fclarity.microsoft.com%2F), and [Cloudflare Web Analytics](https://www.google.com/search?q=https%3A%2F%2Fwww.cloudflare.com%2Fweb-analytics%2F) asynchronously after page hydration.

### Required Custom Events to Fire

| Event Name | Trigger Condition | Parameters Sent to GA4 & Clarity | What It Tells You About Business Health | 
| ----- | ----- | ----- | ----- | 
| `calculator_used` | Debounced (`1000ms`) after user edits any price, cost, or ad spend field | `tool_slug`, `currency`, `net_margin_pct` | Confirms visitors are actively calculating rather than bouncing | 
| `preset_switched` | User clicks a platform pill (e.g., switches from Basic to Advanced or US to UK) | `tool_slug`, `preset_name` | Reveals which specific seller niches have the highest demand | 
| `fee_overridden` | User manually edits a pre-filled platform fee percentage | `tool_slug`, `field_name`, `custom_value` | Signals if a platform recently changed its rate or if users sell in special categories | 
| `scenario_shared` | User clicks `"Copy Scenario Link"` or `"Copy Summary"` | `tool_slug`, `share_type` | Tracks viral word-of-mouth sharing across Discord, Slack, and Reddit | 
| `pro_upsell_clicked` | User clicks the **\$19 Bulk Profit Spreadsheet** or **PDF Export** CTA | `tool_slug`, `offer_type`, `price_shown` | Identifies your highest-converting pages for digital product sales | 

### Setting Up Your Free Tracking Dashboard (15-Minute Checklist)

1. **Google Analytics 4 (Country, Engagement Time & Conversions)**:

   * Create a free property at `analytics.google.com` and paste your `G-XXXXXXXXXX` Measurement ID into `.env`.

   * In GA4 Admin > **Events**, toggle `calculator_used` and `pro_upsell_clicked` as **Key Events** ([Analytics Mania Guide](https://www.google.com/search?q=https%3A%2F%2Fwww.analyticsmania.com%2Fpost%2Ftrack-key-events-with-google-analytics-4%2F)).

   * Check **Reports > Tech / Demographic Details > Country** weekly to monitor your **Tier-1 traffic share** (USA, UK, Canada, Australia) vs Tier-2/3 regions ([Databox GA4 Country Metrics](https://www.google.com/search?q=https%3A%2F%2Fdatabox.com%2Fmetric-library%2Fmetrics%2Fgoogle-analytics-4%2Fengagement-rate-by-country)).

2. **Microsoft Clarity (Click Heatmaps, Scroll Depth & Session Videos)**:

   * Create a free project at [clarity.microsoft.com](https://www.google.com/search?q=https%3A%2F%2Fclarity.microsoft.com%2F) and paste your Project ID into `.env`.

   * Open the **Heatmaps** tab on each calculator page after your first 100 visits to see the exact pixels where users click and where they stop scrolling—place your future Google AdSense units right above the highest-attention zones.

3. **Cloudflare Web Analytics (Ad-Blocker-Proof Traffic Count)**:

   * Deploy your static site on **Cloudflare Pages** (100% free hosting + global CDN) and enable 1-click [Cloudflare Web Analytics](https://www.google.com/search?q=https%3A%2F%2Fwww.cloudflare.com%2Fweb-analytics%2F) to track total visitors, top search referrers, and Core Web Vitals with zero cookie banners required.

## 5. Pre-Launch Quality Assurance & AdSense Readiness Checklist (`QA`)

* \[ \] **Zero-Latency Math Verification**: Verify that setting Selling Price = `$50.00`, COGS = `$15.00`, Shipping Cost = `$5.00`, TikTok US Referral Fee = `8.0%` (`$4.00`), Affiliate Commission = `10.0%` (`$5.00`), and Ad Spend CPA = `$10.00` outputs exact **Gross Profit Before Ads = `$21.00`**, **Break-Even ROAS = `2.38x`**, **Net Profit = `$11.00`**, and **Net Margin = `22.00%`**.

* \[ \] **Division-by-Zero Protection**: Setting Price = `$0` or Ad Spend = `$0` never displays `NaN`, `Infinity`, or `-0.00%`.

* \[ \] **Lighthouse 95+ Score**: Mobile and Desktop PageSpeed Insights scores exceed `95` across Performance, Accessibility, Best Practices, and SEO with `0.000` Cumulative Layout Shift (CLS).

* \[ \] **AdSense Content Floor**: Every single calculator URL renders at least 650 words of indexable prose, worked examples, and FAQs alongside working links to `/about`, `/privacy-policy`, `/terms-of-service`, and `/contact`.