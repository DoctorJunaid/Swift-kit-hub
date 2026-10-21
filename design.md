# UI/UX Design System, Layout Architecture & Ad-Ready Interface (`design.md`)

## 1. Visual Identity & High-Trust Financial Aesthetic

Because e-commerce sellers and media buyers use this site to make pricing and ad-spend decisions, the visual design must feel like a **precision financial terminal** (inspired by Stripe Dashboard, Linear, and Baremetrics)—never like a spammy ad-heavy calculator site.

### Semantic Color Palette (WCAG AAA Compliant)

| Token Name | Hex Code | Usage Role | Contrast / UX Purpose |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` | Primary page background (Slate 50) | Soft eye-friendly neutral that makes white calculator cards pop |
| `--bg-surface` | `#FFFFFF` | Calculator cards, input panels, KPI tiles | Crisp elevated container surface with `1px solid #E2E8F0` border |
| `--bg-subtle` | `#F1F5F9` | Read-only formula boxes, AdSense slot containers | Distinguishes secondary areas without visual noise |
| `--text-primary` | `#0F172A` | Headlines, input values, primary KPI numbers | Slate 900 (`15.8:1` contrast ratio against white) |
| `--text-secondary` | `#475569` | Input labels, helper notes, formula explanations | Slate 600 (`7.2:1` contrast ratio against white) |
| `--brand-primary` | `#2563EB` | Active tabs, primary CTAs, sliders, focus rings | Royal Financial Blue—signals trust, clarity, and interactivity |
| `--status-profit` | `#059669` | Healthy margin (>20%), positive ROAS badges | Emerald 600 (`#ECFDF5` pill background) for profitable outcomes |
| `--status-warning` | `#D97706` | Thin margin (5%–19%), borderline ROAS warnings | Amber 600 (`#FFFBEB` pill background) for razor-thin margins |
| `--status-loss` | `#DC2626` | Negative net profit (<0%), below break-even ROAS | Red 600 (`#FEF2F2` pill background) for immediate loss alerts |
| `--upsell-accent` | `#4F46E5` | Pro Spreadsheet / Bulk Analyzer upgrade banner | Indigo 600 gradient accent to separate value upsells from standard UI |

### Typography & Numeric Alignment Rules

* **Primary UI & Prose Font**: `Inter` or `Plus Jakarta Sans` (weights: 400 Regular, 500 Medium, 600 SemiBold, 700 Bold).
* **Numeric & Financial Output Font**: `JetBrains Mono` or `Inter` with mandatory CSS `font-variant-numeric: tabular-nums`. Using tabular numerals prevents numbers from jittering horizontally when a user drags a price or ad-spend slider in real time.
* **Type Scale**:
  * **Page H1 Title**: `28px`–`32px` (`1.75rem`–`2rem`), Bold (`700`), tight tracking (`-0.02em`).
  * **Primary Net Profit Readout**: `36px` (`2.25rem`), Bold (`700`), `tabular-nums`.
  * **Secondary KPI Metric Values**: `22px` (`1.375rem`), SemiBold (`600`), `tabular-nums`.
  * **Input Field Text**: `16px` (`1rem`) minimum on mobile and desktop (prevents iOS Safari from auto-zooming when tapping an input box).
  * **Educational Body Prose**: `16px` (`1rem`), line-height `1.65`, maximum measure `70ch` for effortless reading.

## 2. Page Layout & Responsive Workbench Grid

Every calculator route follows a consistent, high-conversion 12-column container (`max-width: 1280px`, `padding: 0 24px`) designed to maximize **Time on Page**, **Calculator Interaction Rate**, and **AdSense Viewability** without hurting Core Web Vitals.

### Desktop & Mobile Structural Blueprint

| Viewport Zone | Desktop Layout (`>= 1024px`) | Mobile / Tablet Layout (`< 1024px`) | Purpose |
| :--- | :--- | :--- | :--- |
| **1. Sticky Top Utility Header** | Left: Brand Logo + Quick Tool Switcher Dropdown; Right: Currency Selector (`$`, `£`, `€`, `Rs`) + Pro Template CTA | Compact Header with Hamburger Menu + Quick Currency Toggle | Lets users switch between TikTok Shop, Etsy, Shopify, and ROAS tools in 1 click |
| **2. Compact Hero Header** | H1 Title + 1-sentence subtitle + "Verified October 2026 Rates" trust badge (Max height: `90px`) | Compact H1 + badge stacked cleanly | Keeps the interactive calculator above the fold without scrolling |
| **3. Top AdSlot (Optional)** | Reserved `728x90` Leaderboard container (`min-height: 90px` when enabled) | Reserved `320x100` Mobile Banner | Highest viewability slot; hidden when `ENABLE_ADS = false` |
| **4. Main Calculator Workbench** | **5 Columns Left** (Inputs & Editable Fees) + **7 Columns Right** (Sticky Live Scorecards, Breakdown Bar & ROAS Matrix) | Stacked: Inputs on top, **Sticky Floating Bottom Profit Summary Bar** while scrolling | Ensures users always see Net Profit and Break-Even ROAS change live as they edit inputs |
| **5. Freemium Upsell Card** | Full-width high-contrast card directly below the KPI dashboard | Full-width card with 1-tap checkout button | Converts high-intent business users into $19 template/toolkit buyers |
| **6. Below-the-Fold SEO Guide + Sidebar** | **8 Columns Left** (Worked Examples, Fee Tables, Formulas, FAQ Accordion) + **4 Columns Right** (Sticky `300x600` AdSlot + Related Calculators Card) | Single-column prose flow with in-article AdSlot between Worked Example and FAQ | Satisfies Google AdSense rich-content requirements and captures long-tail SEO keywords |

## 3. Interactive Component Specifications

### Component A: The "Pre-Filled + Editable" Fee Input Group

To solve the data accuracy problem permanently, platform fees must never be hidden inside black-box code. Design the **Platform Fees Panel** with three interactive affordances:

1. **Platform & Tier Preset Pills**: At the top of the calculator, display quick-select pills (e.g., on the TikTok Shop page: `[Standard US (8%)]`, `[US Jewelry (5%)]`, `[UK Standard (9%)]`, `[Custom Rate]`).
2. **Unlocked Fee Input Fields with Reset Icon**: Show the exact referral percentage (e.g., `8.0%`) and fixed transaction fee (`$0.30`) inside editable numeric inputs with a subtle `"Preset"` badge. If the user types a custom number, change the badge to `"Custom"` and display a 1-click `"Reset to 2026 Official Rate"` link.
3. **Toggle Switches for Optional Surcharges**: Use clean single-click switches for conditional platform costs:
   - *Etsy Page*: Toggle for **Etsy Offsite Ads** (`Off` / `15% Standard` / `12% High-Volume`) ([Stable Commerce Etsy Guide](https://www.google.com/search?q=https%3A%2F%2Fstablecommerce.ai%2Fblog%2Fetsy-fees-2026-complete-breakdown)).
   - *TikTok Shop Page*: Slider for **Creator Affiliate Commission** (`0%` to `30%`, default `10%`) and **Fulfilled by TikTok (FBT)** unit cost ([Hubfluence TikTok Guide](https://www.google.com/search?q=https%3A%2F%2Fwww.hubfluence.io%2Ftiktok-shop-seller-fees)).
   - *Stripe / Gumroad / Lemon Squeezy Page*: Toggle for **International Card (+1.5%)** and **PayPal Surcharge (+1.5%)** ([Swell Lemon Squeezy Pricing](https://www.google.com/search?q=https%3A%2F%2Fwww.swell.is%2Fcontent%2Flemon-squeezy-pricing)).

### Component B: Live KPI Scorecard Grid (Right Panel)

Display 4 primary metric cards in a 2x2 grid at the top of the results panel:

1. **Net Profit Per Order ($ & %)**: Large `36px` currency readout accompanied by a dynamic health pill:
   - **Red (`< 0%` Margin)**: `"Unprofitable — Losing $X.XX per order"`
   - **Amber (`1% – 14.9%` Margin)**: `"Thin Margin — Vulnerable to ad cost spikes"`
   - **Emerald (`15% – 29.9%` Margin)**: `"Healthy Margin — Ready to scale"`
   - **Royal Blue (`30%+` Margin)**: `"High-Margin Winner — Strong scaling buffer"`
2. **Break-Even ROAS (Return on Ad Spend)**: Displays the exact multiplier (e.g., `1.85x`) alongside a plain-English caption: *"For every $1 spent on ads, you must generate $1.85 in revenue to break even."*
3. **Max Allowable CPA (Break-Even Cost Per Acquisition)**: Displays the maximum dollar amount the seller can pay Meta/TikTok Ads to acquire one customer before losing money (equal to Gross Profit Before Ad Spend).
4. **Total Platform & Payment Fees ($ & Effective Take-Rate %)**: Shows total fee deduction and what percentage of the customer's payment goes to the marketplace.

### Component C: Visual Revenue Split Bar (Zero-Dependency CSS Bar)

Directly beneath the 4 KPI cards, render a horizontal stacked progress bar (`height: 28px`, `border-radius: 8px`) that visually slices `100%` of the selling price into four color-coded segments:

* **Product & Shipping Cost (COGS)**: Slate (`#64748B`)
* **Platform & Payment Fees**: Amber (`#F59E0B`)
* **Ad Spend / Affiliate Cut**: Purple (`#8B5CF6`)
* **Net Take-Home Profit**: Emerald (`#10B981`) — or striped Red (`#EF4444`) if net profit is negative.

### Component D: ROAS Sensitivity Matrix Table

Media buyers rarely know their exact daily ROAS in advance. Render an automatic 5-row sensitivity table inside the results panel that calculates **Ad Spend Per Sale**, **Net Profit ($)**, and **Net Margin (%)** across five ROAS levels around their break-even point:

| Campaign Scenario | Simulated ROAS | Implied CPA ($) | Net Profit / Order ($) | Net Margin (%) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Below Break-Even** | `1.30x` | Auto-calculated | Negative (Red) | Negative % | Losing Money |
| **Break-Even Floor** | `Break-Even x` | `= Max CPA` | `$0.00` | `0.0%` | Break-Even |
| **Moderate Scale** | `2.50x` | Auto-calculated | Positive (Green) | Positive % | Profitable |
| **Target Scale** | `3.00x` | Auto-calculated | Positive (Green) | Positive % | Strong Profit |
| **High Efficiency** | `4.00x` | Auto-calculated | Positive (Green) | Positive % | High Return |

## 4. CLS-Safe Google AdSense Slot Architecture

A common mistake that destroys SEO rankings is letting Google AdSense inject ads that push the calculator down while the page loads (causing a poor **Cumulative Layout Shift / CLS** score in Google PageSpeed Insights).

| Slot ID | Placement Location | Desktop Fixed Reserve Size | Mobile Fixed Reserve Size | Viewability & Click Strategy |
| :--- | :--- | :--- | :--- | :--- |
| `ad-slot-header` | Below H1 title, above calculator | `728px x 90px` (`min-height: 90px`) | `320px x 100px` (`min-height: 100px`) | High initial impression rate; never overlaps calculator controls |
| `ad-slot-mid-results` | Below the ROAS Sensitivity Table & Freemium Upsell Card | `100% x 120px` responsive native | `300px x 250px` (`min-height: 250px`) | Captures user attention right after they finish checking their profit math |
| `ad-slot-sidebar-sticky` | Right sidebar alongside the 650-word formula guide | `300px x 600px` (`position: sticky; top: 88px`) | Hidden on mobile (replaced by in-article unit) | Highest RPM unit on desktop because it stays in view while users read examples |

## 5. Freemium Digital Product Upsell Component

Place a native, non-intrusive **"Pro Seller Toolkit"** card immediately below the calculator action buttons (`Copy Link`, `Reset`, `Print / Save PDF`):

* **Headline**: *"Selling 5+ Products? Track Your Entire Catalog & Ad Spend Automatically."*
* **Value Proposition Bullets**:
  * **Bulk 500-SKU Profit & Fee Analyzer**: Pre-built Excel & Google Sheets system with 2026 TikTok Shop, Etsy, and Shopify formulas built in.
  * **Daily ROAS & Cash-Flow Tracker**: Know your true net profit after refunds, creator samples, and ad spend.
  * **Instant Lifetime Download**: One-time **$19** payment via Lemon Squeezy / Gumroad—no monthly subscription.
* **Interactive Hook**: When the user clicks `"Download Pro Spreadsheet ($19)"` or `"Export Branded Client PDF"`, fire the `pro_upsell_clicked` analytics event so you can see in [Microsoft Clarity](https://www.google.com/search?q=https%3A%2F%2Fclarity.microsoft.com%2F) and GA4 exactly which calculator page converts the best.
