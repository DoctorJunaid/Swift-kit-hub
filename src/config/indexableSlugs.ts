// Canonical indexation allowlist for Phase 1 Niche Consolidation:
// "E-Commerce Seller Fees, Tariffs & Profit" (35 routes + 1 category hub = 36 URLs).

export const INDEXABLE_KEEP_SLUGS = new Set<string>([
  '', // Homepage '/'
  // Tariffs & Customs (4)
  'us-cbp-de-minimis-800-suspension-calculator',
  'apparel-textiles-hts-61-62-landed-cost',
  'china-vs-vietnam-electronics-hts-84-85',
  'eu-3-euro-low-value-parcel-duty-ioss',
  // Platform Fees (10)
  'etsy-fee-calculator',
  'shopify-fee-calculator',
  'stripe-fee-calculator',
  'paypal-fee-calculator',
  'tiktok-shop-fee-calculator-us',
  'tiktok-shop-fee-calculator-uk',
  'amazon-fba-low-inventory-fee-calculator',
  'whatnot-fee-calculator',
  'temu-local-seller-profit-calculator',
  'compare-platform-fees',
  // Digital Sellers / MoR (1)
  'stripe-vs-lemon-squeezy-vs-polar-mor',
  // Profit & Unit Economics (9)
  'product-margin-calculator',
  'dropshipping-profit-calculator',
  'ecommerce-unit-economics-waterfall',
  'shipping-cost-fee-calculator',
  'discount-sale-price-calculator',
  'average-order-value-calculator',
  'ltv-cac-ratio-calculator',
  'payout-statement-auditor',
  'shopify-cod-rto-profit-calculator',
  // Seller Ads (3)
  'roas-calculator',
  'break-even-roas-calculator',
  'meta-ads-profit-calculator',
  // Seller Compliance & Ops (2)
  'eu-gpsr-label-generator',
  'thermal-label-barcode-studio',
  // Pillar Guide (1)
  'ecommerce-formulas-guide',
  // Trust & Legal (4)
  'about',
  'contact',
  'privacy-policy',
  'terms-of-service',
]);

export const INDEXABLE_CATEGORY_SLUGS = new Set<string>([
  'ecommerce-shopify-calculators',
]);
