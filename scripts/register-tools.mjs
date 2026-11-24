// scripts/register-tools.mjs
// Registers the 6 new flagship tools and 15 programmatic routes cleanly into categories.ts and routesData.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// 1. Read programmatic routes matrix
const matrixSource = fs.readFileSync(path.resolve(rootDir, 'src/data/programmatic-seo-matrix.ts'), 'utf-8');
const matrixTranspiled = esbuild.transformSync(matrixSource, { loader: 'ts', format: 'cjs' }).code;
const matrixModule = { exports: {} };
new Function('module', 'exports', matrixTranspiled)(matrixModule, matrixModule.exports);
const { PROGRAMMATIC_ROUTES } = matrixModule.exports;

console.log(`Loaded ${PROGRAMMATIC_ROUTES.length} programmatic routes from matrix.`);

// 2. Define the 6 flagship tools
const FLAGSHIP_TOOLS = [
  {
    category: 'ecommerce-shopify',
    categorySlug: 'ecommerce-shopify-calculators',
    categoryName: 'E-Commerce & Shopify Calculators',
    tool: {
      id: 'shopify-cod-rto-profit-calculator',
      name: 'Shopify COD & RTO Profit Calculator',
      slug: 'shopify-cod-rto-profit-calculator',
      path: '/shopify-cod-rto-profit-calculator',
      categorySlug: 'ecommerce-shopify-calculators',
      categoryName: 'E-Commerce & Shopify Calculators',
      status: 'live',
      shortDescription: 'Model Cash on Delivery (COD) net margins, Return-to-Origin (RTO) shipping drag, and realized ROAS vs phantom ad spend.',
      metaDescription: 'Calculate Cash on Delivery (COD) net margins, Return-to-Origin (RTO) shipping drain, and realized ROAS vs phantom ad spend. 100% free with zero signup.',
      formulaOrSpecs: 'Realized ROAS = Delivered Revenue ÷ Total Placed Ad Spend; Net Profit = Delivered Cash - Two-Way Freight - COGS - Damage - Gateway',
      faqs: [
        {
          question: 'What is the difference between Phantom ROAS and Realized ROAS in COD businesses?',
          answer: 'Phantom ROAS is what your ad dashboard reports based on initial orders placed at checkout (e.g. 3.5x). Realized ROAS is the true cash collected in your bank account after subtracting uncollected COD parcels (RTOs) and deducting two-way return courier charges. If your RTO is 30%, a 3.5x Phantom ROAS often collapses to 1.4x Realized cash.',
        },
        {
          question: 'Why does RTO multiply courier shipping expenses?',
          answer: 'For every order that results in RTO, you pay the courier company twice: forward shipping to attempt delivery, plus reverse shipping to return the parcel to your fulfillment warehouse. Furthermore, packaging is destroyed and up to 10% of returned inventory sustains handling damage.',
        },
        {
          question: 'What is a safe benchmark RTO rate for D2C brands in India and GCC?',
          answer: 'In India Tier 1 cities, healthy COD RTO is 15%–20%; Tier 2/3 can exceed 30% without verification. In the GCC (UAE/KSA), typical COD RTO ranges between 16% and 24%. Prepaid orders in both regions average less than 4% return drag.',
        },
        {
          question: 'How do automated WhatsApp order confirmations reduce COD RTO?',
          answer: 'Automated WhatsApp confirmation bots verify buyer intent, confirm pin code address accuracy, and allow impulsive buyers to cancel before parcel dispatch. This single operational step consistently prevents 8% to 15% of total RTO volume.',
        },
        {
          question: 'What formula calculates my maximum break-even RTO percentage?',
          answer: 'Max Allowable RTO % = 1 - (Total Variable Costs + Ad Spend per Order) / Gross Delivered Value. When your RTO rate exceeds this ceiling, every additional order placed through paid ads generates an operating cash loss.',
        },
      ],
      relatedToolSlugs: [
        'ecommerce-unit-economics-waterfall',
        'shopify-fee-calculator',
        'shipping-cost-fee-calculator',
        'product-margin-calculator',
      ],
      badge: '2027 Core',
      description: 'Model Cash on Delivery (COD) net margins, Return-to-Origin (RTO) shipping drag, and realized ROAS vs phantom ad spend.',
    },
    routeData: {
      slug: 'shopify-cod-rto-profit-calculator',
      path: '/shopify-cod-rto-profit-calculator',
      title: 'Shopify COD & RTO Profit Calculator (2027) | SwiftKitHub',
      metaDescription: 'Calculate Cash on Delivery (COD) net margins, Return-to-Origin (RTO) shipping drain, and realized ROAS vs phantom ad spend. 100% free with zero signup.',
      h1: 'Shopify Cash on Delivery (COD) & RTO Profit Simulator',
      subtitle: 'Accurately model two-way freight drag, non-delivery rates, and net cash margins across Cash on Delivery orders in India, GCC, and Southeast Asia.',
      targetKeyword: 'Shopify COD RTO Profit Calculator',
      badge: '2027 Core • Realized Cash vs Phantom ROAS • Zero Server Storage',
      category: 'ecommerce-shopify-calculators',
      categorySlug: 'ecommerce-shopify-calculators',
      workedExample: {
        sellingPrice: 45.00,
        cogs: 12.00,
        shipping: 4.50,
        platformFeeLabel: 'Courier COD Cut + Payment Gateway',
        platformFeeAmount: 1.25,
        adSpend: 14.00,
        grossProfitBeforeAds: 27.25,
        breakEvenRoas: 1.65,
        netProfit: 13.25,
        netMargin: 29.44,
        narrativeSteps: [
          { step: 'Step 1: Order Delivery Split', math: '700 COD (525 delivered) + 300 Prepaid (288 delivered)', explanation: '813 net delivered orders generating real collected cash.' },
          { step: 'Step 2: Gross Delivered Revenue', math: '813 orders × $45.00 AOV = $36,585.00', explanation: 'Total cash received before freight and product deduction.' },
          { step: 'Step 3: Two-Way Shipping Drain', math: '(1,000 × $4.50) + (187 RTO × $3.50) = $5,154.50', explanation: 'Courier charges forward freight on all orders plus return freight on RTOs.' },
          { step: 'Step 4: Net Realized Profit', math: '$36,585 - $9,756 COGS - $5,154.50 Freight - $14,000 Ads', explanation: 'Final cash in bank account after all operational and marketing deductions.' },
        ],
      },
      feeScheduleTable: [
        { feeType: 'Forward Courier Shipping', __RATE2027_KEY__: '$3.50 – $6.50 / order', condition: 'Billed on 100% of dispatched orders regardless of customer delivery outcome.' },
        { feeType: 'Reverse Return Freight (RTO)', __RATE2027_KEY__: '$2.50 – $4.50 / return', condition: 'Penalty freight charge levied on uncollected, rejected, or undeliverable parcels.' },
        { feeType: 'Courier COD Collection Fee', __RATE2027_KEY__: '1.5% – 2.5% or $0.50 flat', condition: 'Cash handling and bank remittance fee charged by logistics carrier.' },
        { feeType: 'Inventory Handling Damage', __RATE2027_KEY__: '5% – 12% of unit COGS', condition: 'Damaged packaging and lost inventory value resulting from transit bouncing.' },
      ],
      faqs: [
        {
          question: 'What is the difference between Phantom ROAS and Realized ROAS in COD businesses?',
          answer: 'Phantom ROAS is what your ad dashboard reports based on initial orders placed at checkout (e.g. 3.5x). Realized ROAS is the true cash collected in your bank account after subtracting uncollected COD parcels (RTOs) and deducting two-way return courier charges. If your RTO is 30%, a 3.5x Phantom ROAS often collapses to 1.4x Realized cash.',
        },
        {
          question: 'Why does RTO multiply courier shipping expenses?',
          answer: 'For every order that results in RTO, you pay the courier company twice: forward shipping to attempt delivery, plus reverse shipping to return the parcel to your fulfillment warehouse. Furthermore, packaging is destroyed and up to 10% of returned inventory sustains handling damage.',
        },
        {
          question: 'What is a safe benchmark RTO rate for D2C brands in India and GCC?',
          answer: 'In India Tier 1 cities, healthy COD RTO is 15%–20%; Tier 2/3 can exceed 30% without verification. In the GCC (UAE/KSA), typical COD RTO ranges between 16% and 24%. Prepaid orders in both regions average less than 4% return drag.',
        },
        {
          question: 'How do automated WhatsApp order confirmations reduce COD RTO?',
          answer: 'Automated WhatsApp confirmation bots verify buyer intent, confirm pin code address accuracy, and allow impulsive buyers to cancel before parcel dispatch. This single operational step consistently prevents 8% to 15% of total RTO volume.',
        },
        {
          question: 'What formula calculates my maximum break-even RTO percentage?',
          answer: 'Max Allowable RTO % = 1 - (Total Variable Costs + Ad Spend per Order) / Gross Delivered Value. When your RTO rate exceeds this ceiling, every additional order placed through paid ads generates an operating cash loss.',
        },
      ],
    },
  },
  {
    category: 'ecommerce-shopify',
    categorySlug: 'ecommerce-shopify-calculators',
    categoryName: 'E-Commerce & Shopify Calculators',
    tool: {
      id: 'ecommerce-unit-economics-waterfall',
      name: 'E-Commerce Unit Economics P&L Waterfall',
      slug: 'ecommerce-unit-economics-waterfall',
      path: '/ecommerce-unit-economics-waterfall',
      categorySlug: 'ecommerce-shopify-calculators',
      categoryName: 'E-Commerce & Shopify Calculators',
      status: 'live',
      shortDescription: 'Step-by-step visual P&L waterfall reconciling Gross Sales down to Net EBITDA, Contribution Margin 1 (CM1), and fixed OPEX drag.',
      metaDescription: 'Simulate order-level unit economics from gross sales down to net EBITDA. Model discount drag, landed COGS, 3PL fulfillment, and ad CAC in a visual waterfall.',
      formulaOrSpecs: 'CM1 = Net Sales - COGS - 3PL - Gateway - CAC; EBITDA = CM1 - Return Drag - Operating Overhead',
      faqs: [
        {
          question: 'What is the difference between CM1 (Contribution Margin 1) and CM2?',
          answer: 'Contribution Margin 1 (CM1) measures variable profitability after subtracting direct landed COGS, 3PL pick/pack fulfillment, payment processing fees, and direct customer acquisition ad spend (CAC). CM2 further subtracts return allowances, customer service support, and warehouse restock losses before corporate overhead.',
        },
        {
          question: 'What is considered a healthy net EBITDA margin for an e-commerce brand?',
          answer: 'A healthy scaled D2C e-commerce brand operates at 12% to 22% Net EBITDA. Brands operating under 8% net margin are vulnerable to advertising CPM spikes, unexpected warehouse storage surcharges, and payment dispute reserves.',
        },
        {
          question: 'How does raising prices by 8% affect bottom-line contribution?',
          answer: 'Because landed COGS, pick/pack fees, and fixed operational overhead do not increase when retail price rises, nearly 100% of an incremental price increase flows directly to net EBITDA. An 8% price increase on a 15% net margin brand expands profit by over 45%.',
        },
        {
          question: 'Why do low-AOV checkouts under $35 struggle with paid advertising?',
          answer: 'Fixed merchant charges ($0.30–$0.49 per transaction) and baseline parcel logistics ($4.50–$6.50 minimum) absorb a disproportionate percentage of total revenue. On a $30 item, shipping and fees consume 25% of gross revenue, leaving almost zero margin for ad spend.',
        },
        {
          question: 'How should allocated overhead be factored into order economics?',
          answer: 'Divide total monthly fixed operating expenses (team salaries, SaaS software subscriptions, office rent) by your anticipated monthly order volume to establish your baseline fixed burden per shipped order.',
        },
      ],
      relatedToolSlugs: [
        'shopify-cod-rto-profit-calculator',
        'product-margin-calculator',
        'break-even-roas-calculator',
        'shopify-fee-calculator',
      ],
      badge: 'Executive Tool',
      description: 'Step-by-step visual P&L waterfall reconciling Gross Sales down to Net EBITDA, Contribution Margin 1 (CM1), and fixed OPEX drag.',
    },
    routeData: {
      slug: 'ecommerce-unit-economics-waterfall',
      path: '/ecommerce-unit-economics-waterfall',
      title: 'E-Commerce Unit Economics P&L Waterfall Simulator | SwiftKitHub',
      metaDescription: 'Simulate order-level unit economics from gross sales down to net EBITDA. Model discount drag, landed COGS, 3PL fulfillment, and ad CAC in a visual waterfall.',
      h1: 'E-Commerce Unit Economics P&L Waterfall Simulator',
      subtitle: 'Reconcile Contribution Margin 1 (CM1), return drag, and gateway processing cuts to evaluate exact per-order net cash contribution and operating leverage.',
      targetKeyword: 'E-Commerce Unit Economics Waterfall',
      badge: '2027 E-Commerce Unit Economics • Gross-to-Net EBITDA Waterfall • Zero Server Storage',
      category: 'ecommerce-shopify-calculators',
      categorySlug: 'ecommerce-shopify-calculators',
      workedExample: {
        sellingPrice: 85.00,
        cogs: 18.00,
        shipping: 6.50,
        platformFeeLabel: 'Merchant Gateway (2.9% + $0.30)',
        platformFeeAmount: 2.52,
        adSpend: 32.00,
        grossProfitBeforeAds: 52.00,
        breakEvenRoas: 1.63,
        netProfit: 17.48,
        netMargin: 20.56,
        narrativeSteps: [
          { step: 'Step 1: Gross Revenue & Discount', math: '$85.00 - ($85.00 × 10%) = $76.50 Net Collected', explanation: 'Total cash received from customer after promo codes.' },
          { step: 'Step 2: Landed COGS & 3PL Pick/Pack', math: '$76.50 - $18.00 COGS - $6.50 Fulfillment = $52.00', explanation: 'Physical product manufacturing and logistics fulfillment expense.' },
          { step: 'Step 3: Direct Customer Acquisition (CAC)', math: '$52.00 - $32.00 Ad Spend - $2.52 Gateway = $17.48', explanation: 'Contribution Margin 1 (CM1) generated by paid media conversions.' },
          { step: 'Step 4: Returns & Fixed Overhead', math: '$17.48 - $3.06 Return Drag - $7.00 OPEX = $7.42 Net EBITDA', explanation: 'Final cash retained to build corporate treasury balance.' },
        ],
      },
      feeScheduleTable: [
        { feeType: 'Customer Promo Codes', __RATE2027_KEY__: '5% – 15% of retail price', condition: 'Average discount rate surrendered to convert impulse first-time buyers.' },
        { feeType: '3PL Pick & Pack Fulfillment', __RATE2027_KEY__: '$4.50 – $7.50 / order', condition: 'Receiving, warehousing pick/pack, and standard corrugated box packaging.' },
        { feeType: 'Credit Card Gateway Processing', __RATE2027_KEY__: '2.9% + $0.30', condition: 'Domestic standard credit card transaction rate charged by Stripe or Shopify Payments.' },
        { feeType: 'Return & RTO Drag', __RATE2027_KEY__: '4% – 12% of net sales', condition: 'Unrecoverable transit expenses and restocking labor for customer returns.' },
      ],
      faqs: [
        {
          question: 'What is the difference between CM1 (Contribution Margin 1) and CM2?',
          answer: 'Contribution Margin 1 (CM1) measures variable profitability after subtracting direct landed COGS, 3PL pick/pack fulfillment, payment processing fees, and direct customer acquisition ad spend (CAC). CM2 further subtracts return allowances, customer service support, and warehouse restock losses before corporate overhead.',
        },
        {
          question: 'What is considered a healthy net EBITDA margin for an e-commerce brand?',
          answer: 'A healthy scaled D2C e-commerce brand operates at 12% to 22% Net EBITDA. Brands operating under 8% net margin are vulnerable to advertising CPM spikes, unexpected warehouse storage surcharges, and payment dispute reserves.',
        },
        {
          question: 'How does raising prices by 8% affect bottom-line contribution?',
          answer: 'Because landed COGS, pick/pack fees, and fixed operational overhead do not increase when retail price rises, nearly 100% of an incremental price increase flows directly to net EBITDA. An 8% price increase on a 15% net margin brand expands profit by over 45%.',
        },
        {
          question: 'Why do low-AOV checkouts under $35 struggle with paid advertising?',
          answer: 'Fixed merchant charges ($0.30–$0.49 per transaction) and baseline parcel logistics ($4.50–$6.50 minimum) absorb a disproportionate percentage of total revenue. On a $30 item, shipping and fees consume 25% of gross revenue, leaving almost zero margin for ad spend.',
        },
        {
          question: 'How should allocated overhead be factored into order economics?',
          answer: 'Divide total monthly fixed operating expenses (team salaries, SaaS software subscriptions, office rent) by your anticipated monthly order volume to establish your baseline fixed burden per shipped order.',
        },
      ],
    },
  },
  {
    category: 'marketing-advertising',
    categorySlug: 'marketing-advertising-calculators',
    categoryName: 'Marketing & Advertising Calculators',
    tool: {
      id: 'tiktok-gmv-max-vs-meta-ads-simulator',
      name: 'TikTok GMV Max vs. Meta Ads Profit Simulator',
      slug: 'tiktok-gmv-max-vs-meta-ads-simulator',
      path: '/tiktok-gmv-max-vs-meta-ads-simulator',
      categorySlug: 'marketing-advertising-calculators',
      categoryName: 'Marketing & Advertising Calculators',
      status: 'live',
      shortDescription: 'Compare TikTok Shop GMV Max native 1-click checkout economics against Meta Advantage+ Shopping (ASC) website traffic.',
      metaDescription: 'Compare TikTok Shop GMV Max native checkout economics against Meta Advantage+ Shopping (ASC) landing pages, including platform commissions and sample burn.',
      formulaOrSpecs: 'TikTok Net = GMV + Subsidies - COGS - PlatformFee - Affiliate - Samples - AdSpend; Meta Net = Revenue - COGS - Gateway - AdSpend',
      faqs: [
        {
          question: 'Why does TikTok Shop GMV Max often have higher conversion rates than Meta Ads?',
          answer: 'TikTok Shop utilizes in-app native checkout where millions of users already have shipping addresses and credit cards or Apple Pay stored. Eliminating external browser redirects and multi-step forms increases conversion rate from 2.5% on websites to 4.0%–6.0% natively.',
        },
        {
          question: 'What fees does TikTok Shop deduct that Meta Ads does not?',
          answer: 'Meta is a pure advertising network; you only pay ad spend and standard Shopify/Stripe processing. TikTok Shop operates as a full marketplace, charging an 8%–9% platform commission plus 10%–20% affiliate commissions for creator collaborations.',
        },
        {
          question: 'How does free creator sample seeding impact TikTok GMV Max ROI?',
          answer: 'GMV Max relies heavily on creator spark ads. Sending 30 to 50 free units to creators costs $500–$1,500 in COGS and postage upfront. If 40% of creators post high-converting videos, this sample burn yields high organic discovery and lower blended CPAs.',
        },
        {
          question: 'Which platform is best for high-AOV consideration products ($80+)?',
          answer: 'Meta Advantage+ Shopping typically outperforms TikTok Shop on items above $80 because consumers prefer exploring comprehensive brand websites, reviews, and editorial content before making higher-ticket purchases.',
        },
        {
          question: 'Can I run Meta Ads and TikTok GMV Max simultaneously?',
          answer: 'Yes. Leading brands use Meta Ads to drive brand awareness and high-AOV web purchases, while using TikTok GMV Max for viral impulse bestsellers with creator endorsements.',
        },
      ],
      relatedToolSlugs: [
        'meta-ads-profit-calculator',
        'tiktok-ads-performance-calculator',
        'roas-calculator',
        'cpm-cpc-ctr-calculator',
      ],
      badge: '2027 Paid Social',
      description: 'Compare TikTok Shop GMV Max native 1-click checkout economics against Meta Advantage+ Shopping (ASC) website traffic.',
    },
    routeData: {
      slug: 'tiktok-gmv-max-vs-meta-ads-simulator',
      path: '/tiktok-gmv-max-vs-meta-ads-simulator',
      title: 'TikTok GMV Max vs. Meta Ads Profit Simulator (2027) | SwiftKitHub',
      metaDescription: 'Compare TikTok Shop GMV Max native checkout economics against Meta Advantage+ Shopping (ASC) landing pages, including platform commissions and sample burn.',
      h1: 'TikTok Shop GMV Max vs. Meta Ads Profit Simulator',
      subtitle: 'Model net profit differences between TikTok in-app 1-click checkout and Meta external website traffic, factoring in creator affiliate cuts and sample seeding.',
      targetKeyword: 'TikTok GMV Max vs Meta Ads Simulator',
      badge: '2027 Paid Social Benchmarks • Advantage+ vs GMV Max • Instant Simulation',
      category: 'marketing-advertising-calculators',
      categorySlug: 'marketing-advertising-calculators',
      workedExample: {
        sellingPrice: 48.00,
        cogs: 12.00,
        shipping: 4.50,
        platformFeeLabel: 'TikTok Commission + Affiliate Cut',
        platformFeeAmount: 9.60,
        adSpend: 13.60,
        grossProfitBeforeAds: 26.40,
        breakEvenRoas: 1.82,
        netProfit: 12.80,
        netMargin: 26.67,
        narrativeSteps: [
          { step: 'Step 1: Impressions & Traffic Volume', math: '$10,000 spend at $12.00 CPM = 833,333 impressions', explanation: 'TikTok delivers ~40% cheaper impression reach than Meta search-intent auctions.' },
          { step: 'Step 2: Native In-App Conversion', math: '17,500 clicks × 4.2% native Shop CVR = 735 orders', explanation: 'Saved wallet and 1-click buy doubles checkout conversion over mobile browsers.' },
          { step: 'Step 3: Deduct Commissions & Sample Burn', math: '735 orders × $48 = $35,280 GMV; Fees = $7,056', explanation: '8% TikTok platform cut plus 12% creator affiliate commissions deducted at source.' },
          { step: 'Step 4: Final Net Cash Comparison', math: 'TikTok Net $8,894 vs. Meta Net $7,390', explanation: 'TikTok GMV Max delivers $1,504 higher net EBITDA on impulse price points.' },
        ],
      },
      feeScheduleTable: [
        { feeType: 'TikTok Shop Platform Referral', __RATE2027_KEY__: '8.0% standard (US) / 9.0% (UK)', condition: 'Platform commission deducted from gross buyer payment amount.' },
        { feeType: 'Creator Affiliate Commission', __RATE2027_KEY__: '10.0% – 20.0%', condition: 'Incentive cut paid to creator partners for generating trackable video sales.' },
        { feeType: 'Free Sample Seeding Cost', __RATE2027_KEY__: 'COGS + $5.00 parcel postage', condition: 'Product units gifted to prospective creators to generate spark ad creative.' },
        { feeType: 'Meta Merchant Processing', __RATE2027_KEY__: '2.9% + $0.30 (Domestic)', condition: 'Direct gateway deduction on external Shopify/WooCommerce checkouts.' },
      ],
      faqs: [
        {
          question: 'Why does TikTok Shop GMV Max often have higher conversion rates than Meta Ads?',
          answer: 'TikTok Shop utilizes in-app native checkout where millions of users already have shipping addresses and credit cards or Apple Pay stored. Eliminating external browser redirects and multi-step forms increases conversion rate from 2.5% on websites to 4.0%–6.0% natively.',
        },
        {
          question: 'What fees does TikTok Shop deduct that Meta Ads does not?',
          answer: 'Meta is a pure advertising network; you only pay ad spend and standard Shopify/Stripe processing. TikTok Shop operates as a full marketplace, charging an 8%–9% platform commission plus 10%–20% affiliate commissions for creator collaborations.',
        },
        {
          question: 'How does free creator sample seeding impact TikTok GMV Max ROI?',
          answer: 'GMV Max relies heavily on creator spark ads. Sending 30 to 50 free units to creators costs $500–$1,500 in COGS and postage upfront. If 40% of creators post high-converting videos, this sample burn yields high organic discovery and lower blended CPAs.',
        },
        {
          question: 'Which platform is best for high-AOV consideration products ($80+)?',
          answer: 'Meta Advantage+ Shopping typically outperforms TikTok Shop on items above $80 because consumers prefer exploring comprehensive brand websites, reviews, and editorial content before making higher-ticket purchases.',
        },
        {
          question: 'Can I run Meta Ads and TikTok GMV Max simultaneously?',
          answer: 'Yes. Leading brands use Meta Ads to drive brand awareness and high-AOV web purchases, while using TikTok GMV Max for viral impulse bestsellers with creator endorsements.',
        },
      ],
    },
  },
  {
    category: 'developer-utilities',
    categorySlug: 'developer-utilities',
    categoryName: 'Developer Utilities',
    tool: {
      id: 'wcag-apca-contrast-luminance-calculator',
      name: 'WCAG 2.2 & APCA Color Contrast Calculator',
      slug: 'wcag-apca-contrast-luminance-calculator',
      path: '/wcag-apca-contrast-luminance-calculator',
      categorySlug: 'developer-utilities',
      categoryName: 'Developer Utilities',
      status: 'live',
      shortDescription: 'Audit text and UI contrast ratios against W3C WCAG 2.2 Level AA/AAA and modern APCA readability psychophysics algorithms.',
      metaDescription: 'Audit text and background colors against W3C WCAG 2.2 Level AA/AAA and modern APCA contrast algorithms for European Accessibility Act (EAA) compliance.',
      formulaOrSpecs: 'WCAG CR = (L1 + 0.05) ÷ (L2 + 0.05); L = 0.2126*R_lin + 0.7152*G_lin + 0.0722*B_lin',
      faqs: [
        {
          question: 'What is the European Accessibility Act (EAA) enforcement in 2025/2027?',
          answer: 'The European Accessibility Act requires commercial digital products, e-commerce stores, and software operating in the EU to comply with standard EN 301 549, which mandates WCAG 2.1/2.2 Level AA conformance under statutory penalty.',
        },
        {
          question: 'What is the difference between legacy WCAG 2 contrast and APCA?',
          answer: 'Legacy WCAG 2 uses a simple mathematical formula (L1+0.05)/(L2+0.05) that produces false passes and false failures. APCA (Accessible Perceptual Contrast Algorithm) models human visual perception, spatial frequency, font weight, and light-on-dark versus dark-on-light asymmetries.',
        },
        {
          question: 'What contrast ratio is required for WCAG 2.2 Level AA?',
          answer: 'Level AA requires at least 4.5:1 for regular body text (<18pt / 24px) and at least 3.0:1 for large text (>=18pt or >=14pt bold), as well as 3.0:1 for user interface component borders and focus indicators.',
        },
        {
          question: 'Does WCAG 2.2 require accessible contrast for buttons and form input borders?',
          answer: 'Yes. Under Success Criterion 1.4.11 (Non-text Contrast), visual boundaries of active user interface components (such as input outlines and button borders) must have a contrast ratio of at least 3.0:1 against adjacent background colors.',
        },
        {
          question: 'How does font weight affect legibility thresholds in APCA?',
          answer: 'APCA recognizes that bolder fonts provide higher spatial visual power to the human eye, allowing bold headings to remain readable at lower lightness contrast scores than thin or light body text.',
        },
      ],
      relatedToolSlugs: [
        'color-code-converter',
        'css-box-shadow-generator',
        'css-gradient-generator',
        'tailwind-v3-to-v4-converter',
      ],
      badge: 'W3C Standard',
      description: 'Audit text and UI contrast ratios against W3C WCAG 2.2 Level AA/AAA and modern APCA readability psychophysics algorithms.',
    },
    routeData: {
      slug: 'wcag-apca-contrast-luminance-calculator',
      path: '/wcag-apca-contrast-luminance-calculator',
      title: 'WCAG 2.2 & APCA Color Contrast & Luminance Calculator | SwiftKitHub',
      metaDescription: 'Audit text and background colors against W3C WCAG 2.2 Level AA/AAA and modern APCA contrast algorithms for European Accessibility Act (EAA) compliance.',
      h1: 'W3C WCAG 2.2 & APCA Color Contrast & Relative Luminance Workbench',
      subtitle: 'Evaluate photometric relative luminance and lightness contrast for body text, headings, and UI component borders. Real-time in-browser accessibility testing.',
      targetKeyword: 'WCAG 2.2 APCA Contrast Calculator',
      badge: 'W3C WCAG 2.2 + APCA Contrast • European Accessibility Act Ready • 100% Client-Side',
      category: 'developer-utilities',
      categorySlug: 'developer-utilities',
      workedExample: {
        sellingPrice: 100,
        cogs: 0,
        shipping: 0,
        platformFeeLabel: 'N/A',
        platformFeeAmount: 0,
        adSpend: 0,
        grossProfitBeforeAds: 100,
        breakEvenRoas: 1.0,
        netProfit: 100,
        netMargin: 100,
        narrativeSteps: [
          { step: 'Step 1: Color Ingestion & Linearization', math: 'sRGB coordinates normalized: C <= 0.04045 ? C/12.92 : ((C+0.055)/1.055)^2.4', explanation: 'Converts gamma-encoded 8-bit hex color values into linear photometric space.' },
          { step: 'Step 2: Relative Luminance Calculation', math: 'L = 0.2126 × R_lin + 0.7152 × G_lin + 0.0722 × B_lin', explanation: 'Accounts for spectral peak sensitivity of human green and red retinal cone cells.' },
          { step: 'Step 3: Contrast Ratio Evaluation', math: 'CR = (Lighter_L + 0.05) / (Darker_L + 0.05)', explanation: 'Evaluates photometric delta against WCAG 2.2 Level AA (4.5:1) and AAA (7.0:1) requirements.' },
          { step: 'Step 4: APCA Lightness Score', math: 'Lc score calculated with spatial frequency weighting', explanation: 'Predicts human perceptual font legibility across varied display sizes.' },
        ],
      },
      feeScheduleTable: [
        { feeType: 'WCAG AA Body Text (<18pt)', __RATE2027_KEY__: '4.50:1 Minimum', condition: 'Mandatory statutory threshold for standard paragraphs, labels, and captions.' },
        { feeType: 'WCAG AA Large Text (>=18pt)', __RATE2027_KEY__: '3.00:1 Minimum', condition: 'Applies to large section headings, banners, and 14pt+ bold titles.' },
        { feeType: 'WCAG AAA Enhanced Text', __RATE2027_KEY__: '7.00:1 Minimum', condition: 'Gold-standard contrast recommended for low-vision and senior usability.' },
        { feeType: 'Active UI Component Borders', __RATE2027_KEY__: '3.00:1 Minimum', condition: 'Button outlines, input boxes, and active focus rings against background.' },
      ],
      faqs: [
        {
          question: 'What is the European Accessibility Act (EAA) enforcement in 2025/2027?',
          answer: 'The European Accessibility Act requires commercial digital products, e-commerce stores, and software operating in the EU to comply with standard EN 301 549, which mandates WCAG 2.1/2.2 Level AA conformance under statutory penalty.',
        },
        {
          question: 'What is the difference between legacy WCAG 2 contrast and APCA?',
          answer: 'Legacy WCAG 2 uses a simple mathematical formula (L1+0.05)/(L2+0.05) that produces false passes and false failures. APCA (Accessible Perceptual Contrast Algorithm) models human visual perception, spatial frequency, font weight, and light-on-dark versus dark-on-light asymmetries.',
        },
        {
          question: 'What contrast ratio is required for WCAG 2.2 Level AA?',
          answer: 'Level AA requires at least 4.5:1 for regular body text (<18pt / 24px) and at least 3.0:1 for large text (>=18pt or >=14pt bold), as well as 3.0:1 for user interface component borders and focus indicators.',
        },
        {
          question: 'Does WCAG 2.2 require accessible contrast for buttons and form input borders?',
          answer: 'Yes. Under Success Criterion 1.4.11 (Non-text Contrast), visual boundaries of active user interface components (such as input outlines and button borders) must have a contrast ratio of at least 3.0:1 against adjacent background colors.',
        },
        {
          question: 'How does font weight affect legibility thresholds in APCA?',
          answer: 'APCA recognizes that bolder fonts provide higher spatial visual power to the human eye, allowing bold headings to remain readable at lower lightness contrast scores than thin or light body text.',
        },
      ],
    },
  },
  {
    category: 'social-media',
    categorySlug: 'social-media-utilities',
    categoryName: 'Social Media Utilities',
    tool: {
      id: 'youtube-shorts-tiktok-rpm-calculator',
      name: 'YouTube Shorts vs. TikTok Creator RPM Calculator',
      slug: 'youtube-shorts-tiktok-rpm-calculator',
      path: '/youtube-shorts-tiktok-rpm-calculator',
      categorySlug: 'social-media-utilities',
      categoryName: 'Social Media Utilities',
      status: 'live',
      shortDescription: 'Simulate short-form video monetization across YouTube Shorts revenue share and TikTok Creator Rewards (60s+ format).',
      metaDescription: 'Calculate short-form video earnings across YouTube Shorts revenue sharing and TikTok Creator Rewards (60s+). Model RPMs, watch time, and Tier 1 views.',
      formulaOrSpecs: 'Monthly Rewards = (Qualified_Views ÷ 1,000) × Base_RPM × Tier1_Weight × WatchTime_Factor',
      faqs: [
        {
          question: 'Why do videos under 60 seconds earn zero dollars on TikTok Creator Rewards?',
          answer: 'TikTok updated its Creator Rewards Program to reward long-form engagement. Only original videos of 1 minute (60 seconds) or longer qualify for rewards fund payouts. Clips under 60 seconds earn $0.00 from the pool.',
        },
        {
          question: 'What is the average RPM for YouTube Shorts in 2027?',
          answer: 'YouTube Shorts revenue sharing pools ad revenue across the shorts feed, resulting in an effective RPM between $0.04 and $0.12 per 1,000 views in Tier 1 countries (US, UK, CA, AU).',
        },
        {
          question: 'What is considered a Qualified View on TikTok Creator Rewards?',
          answer: 'A qualified view must be from a unique user who watched at least 5 seconds of the video without skipping or disliking, and must not originate from automated bot accounts or paid promotional boosts.',
        },
        {
          question: 'How does search traffic increase TikTok Creator Rewards RPM?',
          answer: 'TikTok awards a Search Value Multiplier of up to 100% on videos that answer specific search queries entered in the TikTok search bar, reflecting the higher commercial intent of search users.',
        },
        {
          question: 'How many monthly views are needed to earn $5,000/month from short-form video?',
          answer: 'On 60s+ TikTok content with 70% Tier 1 audience ($0.75 RPM), you need approximately 6.7 million qualified views. On YouTube Shorts alone ($0.08 RPM), you would need approximately 62 million views, which is why top creators monetize via brand deals and affiliate links.',
        },
      ],
      relatedToolSlugs: [
        'social-media-engagement-calculator',
        'tiktok-engagement-calculator',
        'youtube-engagement-calculator',
        'video-aspect-ratio-calculator',
      ],
      badge: 'Creator Economy',
      description: 'Simulate short-form video monetization across YouTube Shorts revenue share and TikTok Creator Rewards (60s+ format).',
    },
    routeData: {
      slug: 'youtube-shorts-tiktok-rpm-calculator',
      path: '/youtube-shorts-tiktok-rpm-calculator',
      title: 'YouTube Shorts vs. TikTok Creator Rewards RPM Calculator (2027) | SwiftKitHub',
      metaDescription: 'Calculate short-form video earnings across YouTube Shorts revenue sharing and TikTok Creator Rewards (60s+). Model RPMs, watch time, and Tier 1 views.',
      h1: 'YouTube Shorts vs. TikTok Creator Rewards RPM Calculator',
      subtitle: 'Simulate monthly short-form creator earnings, RPM disparities, and qualified view monetization thresholds across entertainment, tech, and finance channels.',
      targetKeyword: 'YouTube Shorts vs TikTok RPM Calculator',
      badge: '2027 Creator Economy Benchmarks • Shorts vs TikTok Rewards • Instant Estimation',
      category: 'social-media-utilities',
      categorySlug: 'social-media-utilities',
      workedExample: {
        sellingPrice: 100,
        cogs: 0,
        shipping: 0,
        platformFeeLabel: 'Platform Pool Cut',
        platformFeeAmount: 0,
        adSpend: 0,
        grossProfitBeforeAds: 100,
        breakEvenRoas: 1.0,
        netProfit: 100,
        netMargin: 100,
        narrativeSteps: [
          { step: 'Step 1: Gross Views Ingestion', math: '2,500,000 monthly views across feed algorithms', explanation: 'Total top-of-funnel video impressions registered by YouTube and TikTok.' },
          { step: 'Step 2: Qualified View Extraction', math: '2,500,000 × 60% retention past 5s = 1,500,000 qualified views', explanation: 'Filters out quick swipes, duplicates, and bot traffic under 5 seconds.' },
          { step: 'Step 3: TikTok Rewards Fund Payout', math: '(1,500,000 / 1,000) × $0.78 RPM = $1,170.00', explanation: '60s+ eligible content monetized through high-intent Creator Rewards fund.' },
          { step: 'Step 4: YouTube Shorts Pool Payout', math: '(1,500,000 / 1,000) × $0.08 RPM = $120.00', explanation: 'YouTube Shorts collective pool payment; ~9.7x lower than TikTok 60s+ format.' },
        ],
      },
      feeScheduleTable: [
        { feeType: 'TikTok 60s+ Creator Rewards', __RATE2027_KEY__: '$0.45 – $1.10 / 1k views', condition: 'Requires 60s+ duration, 70%+ Tier 1 audience, and original creative.' },
        { feeType: 'YouTube Shorts Revenue Share', __RATE2027_KEY__: '$0.04 – $0.12 / 1k views', condition: 'Standard 45% pool allocation after music licensing royalty deductions.' },
        { feeType: 'TikTok Under 60s Videos', __RATE2027_KEY__: '$0.00 / 1k views', condition: 'Clips shorter than 1 minute are disqualified from the Creator Rewards fund.' },
        { feeType: 'Brand Integration Deal Value', __RATE2027_KEY__: '$1,500 – $5,000 / video', condition: 'Dedicated sponsor placement negotiated directly with advertiser brands.' },
      ],
      faqs: [
        {
          question: 'Why do videos under 60 seconds earn zero dollars on TikTok Creator Rewards?',
          answer: 'TikTok updated its Creator Rewards Program to reward long-form engagement. Only original videos of 1 minute (60 seconds) or longer qualify for rewards fund payouts. Clips under 60 seconds earn $0.00 from the pool.',
        },
        {
          question: 'What is the average RPM for YouTube Shorts in 2027?',
          answer: 'YouTube Shorts revenue sharing pools ad revenue across the shorts feed, resulting in an effective RPM between $0.04 and $0.12 per 1,000 views in Tier 1 countries (US, UK, CA, AU).',
        },
        {
          question: 'What is considered a Qualified View on TikTok Creator Rewards?',
          answer: 'A qualified view must be from a unique user who watched at least 5 seconds of the video without skipping or disliking, and must not originate from automated bot accounts or paid promotional boosts.',
        },
        {
          question: 'How does search traffic increase TikTok Creator Rewards RPM?',
          answer: 'TikTok awards a Search Value Multiplier of up to 100% on videos that answer specific search queries entered in the TikTok search bar, reflecting the higher commercial intent of search users.',
        },
        {
          question: 'How many monthly views are needed to earn $5,000/month from short-form video?',
          answer: 'On 60s+ TikTok content with 70% Tier 1 audience ($0.75 RPM), you need approximately 6.7 million qualified views. On YouTube Shorts alone ($0.08 RPM), you would need approximately 62 million views, which is why top creators monetize via brand deals and affiliate links.',
        },
      ],
    },
  },
  {
    category: 'pdf-document',
    categorySlug: 'pdf-document-tools',
    categoryName: 'PDF & Document Tools',
    tool: {
      id: 'pdf-bank-statement-invoice-redactor',
      name: 'PDF Bank Statement & Invoice Redactor',
      slug: 'pdf-bank-statement-invoice-redactor',
      path: '/pdf-bank-statement-invoice-redactor',
      categorySlug: 'pdf-document-tools',
      categoryName: 'PDF & Document Tools',
      status: 'live',
      shortDescription: 'Draw permanent destructive blackout rectangles over bank accounts, SSNs, and private balances. 100% in-browser memory.',
      metaDescription: 'Redact bank account numbers, SSNs, routing codes, and financial balances with permanent destructive blackouts. 100% in-browser WebAssembly; zero server uploads.',
      formulaOrSpecs: 'In-Memory Canvas Vector Blackout Masking & Bytecode Flattening via pdf-lib',
      faqs: [
        {
          question: 'Why is online PDF redaction unsafe on standard PDF converter websites?',
          answer: 'Standard online tools upload your bank statements and tax records to remote cloud servers for processing, creating severe data breach and identity theft risks. SwiftKitHub operates 100% inside your browser\'s local memory; zero bytes are ever uploaded.',
        },
        {
          question: 'Can blacked-out text from this tool be unmasked or highlighted in Adobe Acrobat?',
          answer: 'No. This tool burns opaque solid black polygons directly into the PDF page canvas, destructively replacing vector text characters with solid raster pixels so text cannot be copied, selected, or unmasked.',
        },
        {
          question: 'What information should I redact before submitting bank statements to landlords or lenders?',
          answer: 'Always redact sensitive identifiers that are not required for proof of funds: full account numbers (leave only the last 4 digits), routing numbers, Social Security or Tax ID numbers, and sensitive non-salary transaction descriptions.',
        },
        {
          question: 'Does this tool strip hidden document metadata (author, GPS, creation date)?',
          answer: 'Yes. When exporting the sanitized PDF, document metadata streams and author revision histories are stripped to prevent forensic digital leakage.',
        },
        {
          question: 'Is client-side in-browser PDF redaction compliant with GDPR and HIPAA?',
          answer: 'Yes. Because no data is transmitted to or stored by any third party, local client-side processing fully aligns with GDPR Article 25 (Data Protection by Design) and HIPAA privacy rules.',
        },
      ],
      relatedToolSlugs: [
        'edit-pdf-online',
        'pdf-redaction-sanitizer',
        'merge-pdf',
        'compress-pdf',
      ],
      badge: '100% Private',
      description: 'Draw permanent destructive blackout rectangles over bank accounts, SSNs, and private balances. 100% in-browser memory.',
    },
    routeData: {
      slug: 'pdf-bank-statement-invoice-redactor',
      path: '/pdf-bank-statement-invoice-redactor',
      title: 'PDF Bank Statement & Invoice Redactor (100% Client Privacy) | SwiftKitHub',
      metaDescription: 'Redact bank account numbers, SSNs, routing codes, and financial balances with permanent destructive blackouts. 100% in-browser WebAssembly; zero server uploads.',
      h1: 'PDF Bank Statement & Invoice Redactor (Privacy-First)',
      subtitle: 'Draw permanent blackout masks over sensitive financial data and PII. Files are sanitized strictly in local memory without remote cloud transmission.',
      targetKeyword: 'PDF Bank Statement Invoice Redactor',
      badge: '100% In-Browser Privacy • Zero Server Uploads • Permanent Blackout Flattening',
      category: 'pdf-document-tools',
      categorySlug: 'pdf-document-tools',
      workedExample: {
        sellingPrice: 100,
        cogs: 0,
        shipping: 0,
        platformFeeLabel: 'N/A',
        platformFeeAmount: 0,
        adSpend: 0,
        grossProfitBeforeAds: 100,
        breakEvenRoas: 1.0,
        netProfit: 100,
        netMargin: 100,
        narrativeSteps: [
          { step: 'Step 1: Local In-Memory Buffer', math: 'ArrayBuffer decoded in client RAM', explanation: 'Loads PDF bytecode directly into the browser without network transmission.' },
          { step: 'Step 2: User Coordinate Blackouts', math: 'Draw (X, Y, W, H) blackout bounding boxes', explanation: 'Visual interactive canvas viewer tags sensitive PII areas for destruction.' },
          { step: 'Step 3: Destructive Polygon Rendering', math: 'page.drawRectangle(rgb(0,0,0)) permanently burned', explanation: 'Replaces character glyphs with opaque vector polygons that cannot be selected.' },
          { step: 'Step 4: Metadata Strip & Export', math: 'Clean PDF exported with 0 byte server leakage', explanation: 'Strips creation timestamps, author identity, and revision trees.' },
        ],
      },
      feeScheduleTable: [
        { feeType: 'Client-Side WebAssembly Processing', __RATE2027_KEY__: '100% Free & Unlimited', condition: 'Zero file size upload caps; executes directly on device hardware.' },
        { feeType: 'Remote Server Cloud Upload', __RATE2027_KEY__: '0 Bytes Transferred', condition: 'Complete air-gapped privacy guarantee; zero third-party telemetry.' },
        { feeType: 'Vector Text Layer Flattening', __RATE2027_KEY__: 'Permanent & Irreversible', condition: 'Text underlying blackout masks is completely neutralized and non-selectable.' },
        { feeType: 'Regulatory Compliance Standard', __RATE2027_KEY__: 'GDPR Art 25 & HIPAA', condition: 'Complies with international PII sanitization and banking audit rules.' },
      ],
      faqs: [
        {
          question: 'Why is online PDF redaction unsafe on standard PDF converter websites?',
          answer: 'Standard online tools upload your bank statements and tax records to remote cloud servers for processing, creating severe data breach and identity theft risks. SwiftKitHub operates 100% inside your browser\'s local memory; zero bytes are ever uploaded.',
        },
        {
          question: 'Can blacked-out text from this tool be unmasked or highlighted in Adobe Acrobat?',
          answer: 'No. This tool burns opaque solid black polygons directly into the PDF page canvas, destructively replacing vector text characters with solid raster pixels so text cannot be copied, selected, or unmasked.',
        },
        {
          question: 'What information should I redact before submitting bank statements to landlords or lenders?',
          answer: 'Always redact sensitive identifiers that are not required for proof of funds: full account numbers (leave only the last 4 digits), routing numbers, Social Security or Tax ID numbers, and sensitive non-salary transaction descriptions.',
        },
        {
          question: 'Does this tool strip hidden document metadata (author, GPS, creation date)?',
          answer: 'Yes. When exporting the sanitized PDF, document metadata streams and author revision histories are stripped to prevent forensic digital leakage.',
        },
        {
          question: 'Is client-side in-browser PDF redaction compliant with GDPR and HIPAA?',
          answer: 'Yes. Because no data is transmitted to or stored by any third party, local client-side processing fully aligns with GDPR Article 25 (Data Protection by Design) and HIPAA privacy rules.',
        },
      ],
    },
  },
];

// 3. Update categories.ts
const categoriesPath = path.resolve(rootDir, 'src/config/categories.ts');
let categoriesSource = fs.readFileSync(categoriesPath, 'utf-8');

for (const flagship of FLAGSHIP_TOOLS) {
  // Check if tool already exists in categories.ts
  if (categoriesSource.includes(`"slug": "${flagship.tool.slug}"`)) {
    console.log(`Tool ${flagship.tool.slug} already in categories.ts`);
    continue;
  }

  // Find the category block in categories.ts and insert the tool
  const catRegex = new RegExp(`("id":\\s*"${flagship.category}",[\\s\\S]*?"tools":\\s*\\[)`);
  const match = categoriesSource.match(catRegex);
  if (match) {
    const formattedToolJson = JSON.stringify(flagship.tool, null, 8).trim();
    // Insert tool at the top of category tools
    categoriesSource = categoriesSource.replace(
      match[1],
      `${match[1]}\n      ${formattedToolJson},`
    );
    console.log(`✓ Added ${flagship.tool.slug} to categories.ts (${flagship.category})`);
  } else {
    console.error(`Could not locate category ${flagship.category} in categories.ts`);
  }
}

fs.writeFileSync(categoriesPath, categoriesSource, 'utf-8');

// 4. Update routesData.js
const routesDataPath = path.resolve(rootDir, 'src/config/routesData.js');
let routesDataSource = fs.readFileSync(routesDataPath, 'utf-8');

// Add 6 flagship routes to routesData.js if missing
for (const flagship of FLAGSHIP_TOOLS) {
  if (routesDataSource.includes(`"slug": "${flagship.routeData.slug}"`)) {
    console.log(`Route ${flagship.routeData.slug} already in routesData.js`);
    continue;
  }

  const routeJson = JSON.stringify(flagship.routeData, null, 2);
  // Insert before the closing bracket of ALL_ROUTES
  routesDataSource = routesDataSource.replace(/\n\];\s*$/, `,\n${routeJson}\n];`);
  console.log(`✓ Added flagship route ${flagship.routeData.slug} to routesData.js`);
}

// Add 15 programmatic routes to routesData.js if missing
for (const prog of PROGRAMMATIC_ROUTES) {
  if (routesDataSource.includes(`"slug": "${prog.slug}"`)) {
    console.log(`Programmatic route ${prog.slug} already in routesData.js`);
    continue;
  }

  const progRouteData = {
    slug: prog.slug,
    path: prog.path,
    title: prog.title,
    metaDescription: prog.metaDescription,
    h1: prog.h1,
    subtitle: prog.subtitle,
    targetKeyword: prog.title.split('|')[0].trim(),
    badge: '100% Client-Side Workbench • 2027 Industry Formulas • Instant Results',
    category: prog.categorySlug,
    categorySlug: prog.categorySlug,
    categoryName: prog.categoryName,
    isProgrammatic: true,
    presetData: prog.presetData,
    formulaBreakdown: prog.formulaBreakdown,
    workedExample: {
      sellingPrice: 100,
      cogs: 0,
      shipping: 0,
      platformFeeLabel: 'Preset Calculations',
      platformFeeAmount: 0,
      adSpend: 0,
      grossProfitBeforeAds: 100,
      breakEvenRoas: 1.0,
      netProfit: 100,
      netMargin: 100,
      narrativeSteps: prog.workedExample.narrativeSteps.map(s => ({
        step: `Step ${s.stepNumber}: ${s.label}`,
        math: s.calculation,
        explanation: `Result: ${s.result}`,
      })),
    },
    feeScheduleTable: prog.benchmarkTable.rows.map(row => ({
      feeType: row[0],
      __RATE2027_KEY__: row[1],
      condition: row[2] || '',
    })),
    faqs: prog.faqs,
  };

  const progJson = JSON.stringify(progRouteData, null, 2);
  routesDataSource = routesDataSource.replace(/\n\];\s*$/, `,\n${progJson}\n];`);
  console.log(`✓ Added programmatic route ${prog.slug} to routesData.js`);
}

fs.writeFileSync(routesDataPath, routesDataSource, 'utf-8');
console.log('✓ Successfully registered all tools in categories.ts and routesData.js');
