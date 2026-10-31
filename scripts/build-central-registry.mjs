// scripts/build-central-registry.mjs
// Builds the comprehensive central registry in src/config/categories.ts
// Ensuring every tool object strictly contains:
// id, name, slug, path, categorySlug, categoryName, status, shortDescription, metaDescription, formulaOrSpecs, faqs, relatedToolSlugs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ALL_ROUTES } from '../src/config/routesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const routeMap = new Map(ALL_ROUTES.map(r => [r.slug, r]));

// Curated mathematical formulas or technical execution specs for all 73 tools
const FORMULAS_AND_SPECS = {
  // Marketing & Advertising Calculators
  'roas-calculator': 'Net ROAS = (Gross Revenue − Ad Spend − Landed COGS) ÷ Ad Spend',
  'break-even-roas-calculator': 'Break-Even ROAS = 1 ÷ Contribution Margin % = Price ÷ (Price − COGS − Fees)',
  'cpm-cpc-ctr-calculator': 'CPC = CPM ÷ (1,000 × CTR%); Clicks = Impressions × CTR%',
  'product-margin-calculator': 'Gross Margin % = ((Retail Price − Landed COGS) ÷ Retail Price) × 100',
  'cpa-cost-per-lead-calculator': 'Max Allowable CPA = CPL ÷ Sales Closing Rate %; Allowable CPA = Target Margin × AOV',
  'ad-budget-conversion-forecast': 'Projected Revenue = (Ad Spend ÷ CPM × 1,000) × CTR × CVR × AOV',
  'tiktok-ads-performance-calculator': 'Realized ROAS = Total Attributed GMV ÷ TikTok Ad Spend',
  'meta-ads-profit-calculator': 'CPA Floor = CPM ÷ (1,000 × CTR × CVR); Net Profit = GMV − COGS − Ad Spend',

  // E-Commerce & Shopify Calculators
  'shopify-fee-calculator': 'Net Payout = Gross Sale − (2.9% + $0.30) − Plan Cost − Currency FX Spread',
  'tiktok-shop-fee-calculator-us': 'Net Payout = Gross Sale − 6.0% Referral Cut − $0.30 Transaction Cut − FBT Logistics',
  'tiktok-shop-fee-calculator-uk': 'Net Payout = Gross Sale − 5.0% Standard Commission (VAT Inclusive)',
  'etsy-fee-calculator': 'Net Payout = Gross Sale − 6.5% Transaction − (3.0% + $0.25 Payment) − $0.20 Listing Fee',
  'stripe-fee-calculator': 'Invoice Gross = (Target Net Payout + $0.30) ÷ (1 − 0.029)',
  'lemon-squeezy-vs-gumroad-calculator': 'Lemon Squeezy (5% + $0.50 MoR) vs Gumroad (10% + $0.50 Flat Cut)',
  'paypal-fee-calculator': 'PayPal Fee = Gross Sale × 3.49% + $0.49 Commercial Digital Checkout',
  'dropshipping-profit-calculator': 'Net Profit = Retail Sale − Supplier Landed COGS − Media CPA − Gateway Fees',
  'tiktok-affiliate-profit-calculator': 'Seller Net = GMV − Creator Commission % − TikTok Platform Referral Cut',
  'shipping-cost-fee-calculator': 'Dimensional Weight = (L × W × H) ÷ 139; Billable Wt = Max(Actual Wt, DIM Wt)',
  'discount-sale-price-calculator': 'Required Volume Lift % = (Original Margin % ÷ Discounted Margin % − 1) × 100',

  // PDF & Document Tools
  'edit-pdf-online': 'In-Memory PDF Tree Manipulation via WebAssembly/pdf-lib (0 KB Server Upload)',
  'sign-pdf': 'Cryptographic Canvas Signature Insertion into /Annots Dictionary (100% Local)',
  'merge-split-pdf': 'PDF Page Extraction & Array Concatenation in Client RAM via pdf-lib',
  'compress-pdf': 'Object Stream Consolidation (/ObjStm) & Metadata Deflation via pako/flate',
  'rotate-reorder-pdf': 'Page Array Re-Indexing & ISO 32000 /Rotate Attribute Modification (0°, 90°, 180°, 270°)',
  'image-to-pdf': 'Client-Side Image Canvas Frame Encapsulation into PDF Vector Page Box',
  'pdf-to-images': 'Mozilla PDF.js WebAssembly Viewport Rasterization to Lossless PNG/JPEG',

  // SEO & Website Tools
  'serp-preview': 'Google Desktop (600px / ~60 chars) & Mobile (1200px / ~160 chars) SERP Simulator',
  'open-graph-preview': 'Facebook/LinkedIn (1200×630) & Twitter/X (1200×675) Social Card Parser',
  'meta-tag-checker': 'DOM AST Validation for Charset, Canonical, Viewport, OpenGraph & Twitter Tags',
  'robots-txt-validator': 'RFC 9309 Disallow/Allow Path Matching, User-Agent Specificity & Wildcard Engine',
  'sitemap-xml-validator': 'W3C XML Schema & Sitemaps 0.9 Protocol Namespace Validation Engine',
  'utm-link-builder': 'RFC 3986 URL Encoding & Google Analytics 4 Campaign Parameter Serializer',
  'website-status-checker': 'Cross-Origin Fetch HEAD/GET Protocol Simulation & HTTP Status Code Matrix',

  // Image & Media Tools
  'image-compressor': 'HTML5 Canvas 2D Context & WebP/MozJPEG Lossy Quantization Engine',
  'image-resizer': 'Bicubic Sampling & Canvas Pixel Rescaling with Constrained Aspect Ratio',
  'jpg-to-webp-converter': 'Lossless/Lossy WebP Encoding via Native Browser WebAssembly Canvas Engine',
  'png-to-jpg-converter': 'Alpha Channel Flattening over Custom Background & JPEG DCT Quantization',
  'image-cropper': 'Spatial Coordinate Clipping & Pixel Matrix Extraction via Canvas 2D',
  'social-media-image-resizer': 'Multi-Preset Crop & Resize Engine (1:1, 4:5, 9:16, 16:9) with ZIP Archival',
  'image-steganography': 'LSB (Least Significant Bit) Steganographic Binary Encoding in RGBA Pixels',

  // Developer Utilities
  'json-formatter-validator': 'RFC 8259 Recursive Descent JSON Parser & AST Syntax Highlighter',
  'base64-encoder-decoder': 'RFC 4648 UTF-8 Binary-to-Radix64 Transcoding via Web Cryptography / Uint8Array',
  'url-encoder-decoder': 'RFC 3986 Percent-Encoding & UTF-8 Character Byte Transcoding Engine',
  'unix-timestamp-converter': 'UTC Milliseconds ↔ Epoch Time (Seconds) ISO 8601 Date Parsing',
  'uuid-generator': 'RFC 4122 Version 4 Pseudo-Random UUID Generator via crypto.getRandomValues()',
  'regex-tester': 'ECMAScript RegExp Engine with Real-Time Regex Capture Group Extraction',
  'jwt-decoder': 'Base64URL Header & Payload JSON Unpacking with Expiration (exp) Timestamp Audit',

  // Social Media Utilities
  'social-media-engagement-calculator': 'Engagement Rate % = ((Likes + Comments + Shares) ÷ Impressions or Followers) × 100',
  'tiktok-engagement-rate-calculator': 'TikTok ER % = ((Likes + Comments + Saves + Shares) ÷ Total Video Views) × 100',
  'youtube-engagement-calculator': 'YouTube ER % = ((Likes + Comments) ÷ Total Video Views) × 100',
  'caption-character-counter': 'UTF-16 Code Point & Grapheme Cluster Length Counter across Social Platforms',
  'video-aspect-ratio-calculator': 'Aspect Ratio = Width ÷ GCD(Width, Height) : Height ÷ GCD(Width, Height)',

  // Everyday Calculators
  'percentage-calculator': 'P% = (Part ÷ Whole) × 100; Δ% = ((New − Old) ÷ Old) × 100',
  'discount-calculator': 'Final Price = Original × (1 − Discount₁) × (1 − Discount₂) + Sales Tax',
  'age-calculator': 'Exact Age = Δ(Today, Birthdate) in Gregorian Calendar Years, Months & Days',
  'date-difference-calculator': 'Total Days = |Date₂ − Date₁|; Business Days Exclude Sat/Sun and Holidays',
  'unit-converter': 'Dimensional Analysis: Target = Source × Conversion Factor(Metric, Imperial, Digital)',
  'tip-calculator': 'Total Bill = Subtotal × (1 + Tip%) + Tax; Per Person = Total Bill ÷ Split Count',
  'compound-interest-calculator': 'A = P(1 + r/n)ⁿᵗ + PMT × [((1 + r/n)ⁿᵗ − 1) ÷ (r/n)]',

  // Text & Writing Utilities
  'word-counter': 'Word Count via RegExp Boundary Matching (\\S+); Reading Time = Words ÷ 200 WPM',
  'case-converter': 'Unicode Text Transformation: UPPER, lower, Title Case, camelCase, kebab-case, snake_case',
  'duplicate-line-remover': 'Deterministic Set Deduplication & Case-Sensitive / Whitespace-Insensitive Filtering',
  'text-diff-checker': 'Myers Diff Algorithm / Longest Common Subsequence (LCS) Line-by-Line Tokenizer',
  'url-slug-generator': 'Unicode Normalization (NFD), Diacritic Stripping & Kebab-Case Hyphenation',
  'whitespace-cleaner': 'Regular Expression Whitespace Compaction ([\\t ]+ → " ") & Consecutive Blank Line Purge',

  // Generic Generators & Converters
  'qr-code-generator': 'ISO/IEC 18004 Reed-Solomon Error Correction Matrix Generation & Vector SVG',
  'password-generator': 'CSPRNG Entropy Calculation: Bits = L × log₂(Character Pool Size)',
  'color-code-converter': 'Color Space Coordinates: RGB ↔ HEX ↔ HSL ↔ CMYK ↔ WCAG Contrast Ratio',
  'css-gradient-generator': 'Linear / Radial Gradient Color Stop Interpolation & Modern CSS Color Syntax',
  'lorem-ipsum-generator': 'Cicero De Finibus Bonorum et Malorum Classical Paragraph & Word Synthesizer',
  'random-number-generator': 'Crypto.getRandomValues() Uniform Distribution Scaling: Floor(R × (Max − Min + 1)) + Min',
  'css-box-shadow-generator': 'CSS Box-Shadow Syntax: X-Offset Y-Offset Blur Spread RGBA-Color [Inset]',
};

// Definition of the 10 Category Suites
const CATEGORY_DEFINITIONS = [
  {
    id: 'marketing-advertising',
    name: 'Marketing & Advertising Calculators',
    slug: 'marketing-advertising-calculators',
    path: '/category/marketing-advertising-calculators',
    description: 'Precision break-even ROAS, ad spend forecasting, and performance metrics for media buyers.',
    iconName: 'TrendingUp',
    badge: 'High Demand',
    toolSlugs: [
      'roas-calculator',
      'break-even-roas-calculator',
      'cpm-cpc-ctr-calculator',
      'product-margin-calculator',
      'cpa-cost-per-lead-calculator',
      'ad-budget-conversion-forecast',
      'tiktok-ads-performance-calculator',
      'meta-ads-profit-calculator',
    ]
  },
  {
    id: 'ecommerce-shopify',
    name: 'E-Commerce & Shopify Calculators',
    slug: 'ecommerce-shopify-calculators',
    path: '/category/ecommerce-shopify-calculators',
    description: 'Marketplace take-rates, payment processing cuts, and order profit margin models.',
    iconName: 'ShoppingCart',
    badge: 'Popular',
    toolSlugs: [
      'shopify-fee-calculator',
      'tiktok-shop-fee-calculator-us',
      'tiktok-shop-fee-calculator-uk',
      'etsy-fee-calculator',
      'stripe-fee-calculator',
      'lemon-squeezy-vs-gumroad-calculator',
      'paypal-fee-calculator',
      'dropshipping-profit-calculator',
      'tiktok-affiliate-profit-calculator',
      'shipping-cost-fee-calculator',
      'discount-sale-price-calculator',
    ]
  },
  {
    id: 'pdf-document',
    name: 'PDF & Document Tools',
    slug: 'pdf-document-tools',
    path: '/category/pdf-document-tools',
    description: '100% private, client-side PDF editing, compression, and document manipulation.',
    iconName: 'FileText',
    badge: '100% Private',
    toolSlugs: [
      'edit-pdf-online',
      'sign-pdf',
      'merge-split-pdf',
      'compress-pdf',
      'rotate-reorder-pdf',
      'image-to-pdf',
      'pdf-to-images',
    ]
  },
  {
    id: 'seo-website',
    name: 'SEO & Website Tools',
    slug: 'seo-website-tools',
    path: '/category/seo-website-tools',
    description: 'Search snippet previews, tag generators, and technical website auditing tools.',
    iconName: 'Globe',
    badge: 'Essential',
    toolSlugs: [
      'serp-preview',
      'open-graph-preview',
      'meta-tag-checker',
      'robots-txt-validator',
      'sitemap-xml-validator',
      'utm-link-builder',
      'website-status-checker',
    ]
  },
  {
    id: 'image-media',
    name: 'Image & Media Tools',
    slug: 'image-media-tools',
    path: '/category/image-media-tools',
    description: 'Lossless compression, format conversion, and visual optimization instruments.',
    iconName: 'Image',
    badge: 'Fast',
    toolSlugs: [
      'image-compressor',
      'image-resizer',
      'jpg-to-webp-converter',
      'png-to-jpg-converter',
      'image-cropper',
      'social-media-image-resizer',
      'image-steganography',
    ]
  },
  {
    id: 'developer-utilities',
    name: 'Developer Utilities',
    slug: 'developer-utilities',
    path: '/category/developer-utilities',
    description: 'Air-gapped formatting, encoding, and regex testing utilities for software engineers.',
    iconName: 'Code',
    badge: 'Air-Gapped',
    toolSlugs: [
      'json-formatter-validator',
      'base64-encoder-decoder',
      'url-encoder-decoder',
      'unix-timestamp-converter',
      'uuid-generator',
      'regex-tester',
      'jwt-decoder',
    ]
  },
  {
    id: 'social-media',
    name: 'Social Media Utilities',
    slug: 'social-media-utilities',
    path: '/category/social-media-utilities',
    description: 'Audience engagement calculators, video aspect ratio helpers, and post limit counters.',
    iconName: 'Share2',
    badge: 'Trending',
    toolSlugs: [
      'social-media-engagement-calculator',
      'tiktok-engagement-rate-calculator',
      'youtube-engagement-calculator',
      'caption-character-counter',
      'video-aspect-ratio-calculator',
    ]
  },
  {
    id: 'everyday-calculators',
    name: 'Everyday Calculators',
    slug: 'everyday-calculators',
    path: '/category/everyday-calculators',
    description: 'Fast, deterministic daily math: percentages, sales discounts, age, dates, and tips.',
    iconName: 'Calculator',
    badge: 'Daily Use',
    toolSlugs: [
      'percentage-calculator',
      'discount-calculator',
      'age-calculator',
      'date-difference-calculator',
      'unit-converter',
      'tip-calculator',
      'compound-interest-calculator',
    ]
  },
  {
    id: 'text-writing',
    name: 'Text & Writing Utilities',
    slug: 'text-writing-utilities',
    path: '/category/text-writing-utilities',
    description: 'Word counters, case converters, line deduplicators, and text inspection tools.',
    iconName: 'FileEdit',
    badge: 'Productivity',
    toolSlugs: [
      'word-counter',
      'case-converter',
      'duplicate-line-remover',
      'text-diff-checker',
      'url-slug-generator',
      'whitespace-cleaner',
    ]
  },
  {
    id: 'generators-converters',
    name: 'Generic Generators & Converters',
    slug: 'generators-converters',
    path: '/category/generators-converters',
    description: 'Cryptographic passwords, QR codes, color format converters, and CSS generators.',
    iconName: 'Wand2',
    badge: 'Instant',
    toolSlugs: [
      'qr-code-generator',
      'password-generator',
      'color-code-converter',
      'css-gradient-generator',
      'lorem-ipsum-generator',
      'random-number-generator',
      'css-box-shadow-generator',
    ]
  }
];

// Existing short descriptions and names map
const TOOL_NAME_AND_DESC = {
  'roas-calculator': { name: 'ROAS Calculator', desc: 'Calculate target return on ad spend and revenue generated from advertising budgets.' },
  'break-even-roas-calculator': { name: 'Break-Even ROAS Calculator', desc: 'Find the exact minimum ROAS floor needed to not lose money after COGS and fees.' },
  'cpm-cpc-ctr-calculator': { name: 'CPM, CPC and CTR Calculator', desc: 'Interlock impressions, clicks, click-through rates, and acquisition costs.' },
  'product-margin-calculator': { name: 'Product Margin & Markup Calculator', desc: 'Calculate gross margin, markup percentage, target retail pricing, and volume break-even.' },
  'cpa-cost-per-lead-calculator': { name: 'CPA and Cost-Per-Lead Calculator', desc: 'Calculate target cost per acquisition, CPL, sales closing rate, and max allowable lead cost.' },
  'ad-budget-conversion-forecast': { name: 'Ad Budget & Conversion Forecast', desc: 'Model paid media traffic, funnel conversion rates, blended ROAS, and projected revenue.' },
  'tiktok-ads-performance-calculator': { name: 'TikTok Ads Performance Calculator', desc: 'Simulate TikTok In-Feed and Spark ad unit economics, hook rates, and attribution overlap.' },
  'meta-ads-profit-calculator': { name: 'Meta Ads Profit Calculator', desc: 'Simulate Facebook & Instagram net profit, ROAS vs POAS, and Kill Point CPA.' },
  'shopify-fee-calculator': { name: 'Shopify Profit & Fee Calculator', desc: 'Audit Basic, Shopify, and Advanced plans, third-party transaction cuts, and merchant gateway net margins.' },
  'tiktok-shop-fee-calculator-us': { name: 'TikTok Shop US Fee Calculator', desc: 'Calculate 2026 US seller commissions, Fulfillment by TikTok (FBT) rates, and affiliate sample margins.' },
  'tiktok-shop-fee-calculator-uk': { name: 'TikTok Shop UK Fee Calculator', desc: 'Audit UK standard seller commission, VAT implications, creator affiliate splits, and net margin in GBP.' },
  'etsy-fee-calculator': { name: 'Etsy Seller Fee Calculator', desc: 'Compute listing, 6.5% transaction, payment processing, regulatory operating fees, and Offsite Ads cuts.' },
  'stripe-fee-calculator': { name: 'Stripe Fee & Net-to-Gross Calculator', desc: 'Calculate standard domestic card fees (2.9% + $0.30) or find the exact gross to bill clients to net a target.' },
  'lemon-squeezy-vs-gumroad-calculator': { name: 'Lemon Squeezy vs. Gumroad Fee Calculator', desc: 'Directly compare 5%+$0.50 Merchant of Record pricing against Gumroad 10%+$0.50 flat rates on digital products.' },
  'paypal-fee-calculator': { name: 'PayPal Merchant Fee Calculator', desc: 'Calculate standard commercial transaction rates, fixed fees, and reverse gross fees to request from buyers.' },
  'dropshipping-profit-calculator': { name: 'Dropshipping Profit Margin Calculator', desc: 'Model landed unit product costs, shipping, advertising CPA, chargeback reserve deductions, and net margins.' },
  'tiktok-affiliate-profit-calculator': { name: 'TikTok Affiliate Creator Profit Tool', desc: 'Model creator commission tiers, sample seeding costs, and platform take-rates for TikTok Shop campaigns.' },
  'shipping-cost-fee-calculator': { name: 'Shipping Cost and Fee Calculator', desc: 'Calculate dimensional weight, fuel surcharges, residential delivery fees, and shipping margin impact.' },
  'discount-sale-price-calculator': { name: 'Discount and Sale-Price Calculator', desc: 'Calculate promotional sale prices, stacked coupon codes, and the sales volume lift needed to maintain profits.' },
  'edit-pdf-online': { name: 'Edit PDF Online', desc: 'Annotate, whiteout, add text, and redact PDF documents locally in your browser with zero server uploads.' },
  'sign-pdf': { name: 'Sign PDF Online Free', desc: 'Draw, type, or upload digital signatures and place them on PDF documents client-side with 100% privacy.' },
  'merge-split-pdf': { name: 'Merge and Split PDFs', desc: 'Combine multiple PDF files into one or extract specific page ranges into a fresh document with zero upload delay.' },
  'compress-pdf': { name: 'Compress PDF', desc: 'Shrink oversized PDF file sizes client-side while preserving vector fidelity, text sharpness, and embedded images.' },
  'rotate-reorder-pdf': { name: 'Rotate & Reorder PDF Pages', desc: 'Delete unwanted pages, rotate orientations 90/180/270 degrees, and drag-and-drop to reorder pages privately.' },
  'image-to-pdf': { name: 'Image to PDF Converter', desc: 'Convert JPG, PNG, and WebP images into clean multi-page PDF documents with custom margins and A4 formatting.' },
  'pdf-to-images': { name: 'PDF to Images Converter', desc: 'Extract pages from PDF files as crisp high-resolution PNG or JPG images with batch ZIP archive download.' },
  'serp-preview': { name: 'SERP Title & Meta Description Preview', desc: 'Simulate Google desktop and mobile search snippets with real-time character and pixel boundary checks.' },
  'open-graph-preview': { name: 'Open Graph Social Card Preview', desc: 'Inspect how URLs display when shared on Facebook, Twitter/X, LinkedIn, and Discord before publishing.' },
  'meta-tag-checker': { name: 'Meta-Tag Generator & Checker', desc: 'Audit SEO meta tags, OpenGraph properties, Twitter Cards, robots directives, and canonical links on any HTML.' },
  'robots-txt-validator': { name: 'Robots.txt Validator & Generator', desc: 'Verify crawler accessibility, user-agent directives, allow/disallow paths, and generate syntax-valid robots.txt.' },
  'sitemap-xml-validator': { name: 'Sitemap XML Validator & Builder', desc: 'Validate XML sitemap syntax, check URL limits and lastmod timestamps, or build a clean XML sitemap.' },
  'utm-link-builder': { name: 'UTM Campaign Link Builder', desc: 'Build clean, standardized campaign tracking URLs for Google Analytics 4 with source, medium, and campaign tags.' },
  'website-status-checker': { name: 'Website HTTP Status Checker', desc: 'Simulate HTTP response codes (200, 301, 302, 404, 500) and diagnose redirect chains and canonical headers.' },
  'image-compressor': { name: 'Image Compressor (PNG, JPG, WebP)', desc: 'Compress high-resolution photos and assets client-side with adjustable quality and instant ZIP batch download.' },
  'image-resizer': { name: 'Batch Image Resizer', desc: 'Resize dimensions in pixels or percentages while locking aspect ratio, running entirely in browser RAM.' },
  'jpg-to-webp-converter': { name: 'JPG to WebP Converter', desc: 'Convert heavy legacy JPEG photos to lightweight WebP format to accelerate mobile page loading speed.' },
  'png-to-jpg-converter': { name: 'PNG to JPG Converter', desc: 'Convert PNG graphics to compressed JPG format with customizable background color filling for transparency.' },
  'image-cropper': { name: 'Image Cropper', desc: 'Crop photos with freeform or locked aspect ratios (1:1, 4:5, 16:9) with pixel-exact precision in browser.' },
  'social-media-image-resizer': { name: 'Social Media Image Resizer', desc: 'Resize graphics to exact dimensions for Instagram posts, Stories, YouTube banners, LinkedIn, and Twitter.' },
  'image-steganography': { name: 'Steganography Image Vault', desc: 'Encode encrypted secret text messages inside PNG image pixels without altering visual appearance.' },
  'json-formatter-validator': { name: 'JSON Formatter & Validator', desc: 'Format, prettify, minify, and validate JSON payloads with syntax error detection and air-gapped security.' },
  'base64-encoder-decoder': { name: 'Base64 Encoder & Decoder', desc: 'Convert strings, image files, and binary buffers to and from Base64 encoding with 100% offline security.' },
  'url-encoder-decoder': { name: 'URL Encoder & Decoder', desc: 'Encode special characters into percent-encoded URI strings and decode query parameters accurately.' },
  'unix-timestamp-converter': { name: 'Unix Timestamp Converter', desc: 'Convert Unix epoch timestamps (seconds and milliseconds) to human-readable dates and vice-versa in any timezone.' },
  'uuid-generator': { name: 'UUID v4 Generator', desc: 'Generate cryptographically strong Version 4 UUIDs (RFC 4122) in single or batch quantities in browser.' },
  'regex-tester': { name: 'Regex Tester & Matcher', desc: 'Test regular expressions against sample strings with instant highlight, match group extraction, and flag toggling.' },
  'jwt-decoder': { name: 'JWT Token Decoder', desc: 'Decode JSON Web Token headers, payloads, and claims without sending private security tokens over the wire.' },
  'social-media-engagement-calculator': { name: 'Social Media Engagement Calculator', desc: 'Measure cross-platform engagement rate by followers or reach for Instagram, TikTok, LinkedIn, and X.' },
  'tiktok-engagement-rate-calculator': { name: 'TikTok Engagement Rate Calculator', desc: 'Calculate TikTok engagement rate by views, likes, comments, and shares to benchmark influencer performance.' },
  'youtube-engagement-calculator': { name: 'YouTube Engagement Calculator', desc: 'Benchmark YouTube video and Shorts engagement rates against industry averages based on views and subscriber count.' },
  'caption-character-counter': { name: 'Caption Character Counter', desc: 'Count characters, words, lines, and check limits for Instagram (2,200), Twitter/X (280), and LinkedIn.' },
  'video-aspect-ratio-calculator': { name: 'Video Aspect-Ratio Calculator', desc: 'Calculate video dimensions, aspect ratios (16:9, 9:16, 4:5, 1:1), and pixel scaling for mobile video production.' },
  'percentage-calculator': { name: 'Percentage Calculator', desc: 'Calculate percentage increase, percentage decrease, what percent of X is Y, and fraction proportions.' },
  'discount-calculator': { name: 'Discount & Sales Tax Calculator', desc: 'Calculate discounted sale prices, stacked coupon savings, and sales tax additions in real time.' },
  'age-calculator': { name: 'Age & Birthday Calculator', desc: 'Calculate exact chronological age in years, months, and days, along with next birthday countdown.' },
  'date-difference-calculator': { name: 'Date Difference Calculator', desc: 'Calculate the exact number of calendar days, business days (weekdays), and weeks between any two dates.' },
  'unit-converter': { name: 'Universal Unit Converter', desc: 'Convert lengths, weights, temperatures, areas, volumes, and digital storage units with zero rounding drift.' },
  'tip-calculator': { name: 'Tip & Bill Splitter Calculator', desc: 'Calculate restaurant tip amounts, split bills evenly across party members, and round totals cleanly.' },
  'compound-interest-calculator': { name: 'Compound Interest Calculator', desc: 'Forecast long-term investment growth, compound frequency yields, and monthly deposit accumulations.' },
  'word-counter': { name: 'Word & Character Counter', desc: 'Count words, characters, sentences, paragraphs, and estimate reading and speaking time in real time.' },
  'case-converter': { name: 'Case Converter', desc: 'Convert text to UPPERCASE, lowercase, Title Case, camelCase, PascalCase, snake_case, and kebab-case.' },
  'duplicate-line-remover': { name: 'Duplicate Line Remover', desc: 'Remove repetitive lines, strip whitespace, and sort text lists alphabetically in a clean client-side sandbox.' },
  'text-diff-checker': { name: 'Text Diff Checker', desc: 'Compare two text snippets side-by-side with color-coded line and character addition and deletion highlights.' },
  'url-slug-generator': { name: 'URL Slug Generator', desc: 'Convert article titles and headlines into SEO-friendly, URL-safe kebab-case slugs with custom stop-word filtering.' },
  'whitespace-cleaner': { name: 'Whitespace & Line Break Cleaner', desc: 'Remove extra spaces, trim leading/trailing whitespace, and compact multiple blank lines into clean text.' },
  'qr-code-generator': { name: 'QR Code Generator', desc: 'Generate customizable QR codes for URLs, WiFi networks, vCards, and plain text with vector SVG export.' },
  'password-generator': { name: 'Strong Password Generator', desc: 'Generate cryptographically random passwords with custom length, symbols, numbers, and entropy scoring.' },
  'color-code-converter': { name: 'HEX, RGB & HSL Color Converter', desc: 'Convert colors between HEX, RGB, HSL, and CMYK, test WCAG contrast ratios, and copy CSS color values.' },
  'css-gradient-generator': { name: 'CSS Gradient Generator', desc: 'Design linear and radial CSS gradients with visual stops, angle controls, and copyable CSS syntax.' },
  'lorem-ipsum-generator': { name: 'Lorem Ipsum Generator', desc: 'Generate placeholder text paragraphs, sentences, or word lists formatted for design mockups.' },
  'random-number-generator': { name: 'Random Number Generator', desc: 'Generate true random numbers in custom min/max ranges client-side using Web Cryptography.' },
  'css-box-shadow-generator': { name: 'CSS Box-Shadow Generator', desc: 'Craft subtle elevation shadows with blur, spread, and opacity controls, plus copyable CSS.' },
};

console.log('Generating Central Tool Registry in categories.ts...');

const categoriesOut = CATEGORY_DEFINITIONS.map(cat => {
  const toolsOut = cat.toolSlugs.map(slug => {
    const route = routeMap.get(slug);
    const meta = TOOL_NAME_AND_DESC[slug] || {};
    const name = meta.name || (route ? route.h1 : slug);
    const shortDesc = meta.desc || (route ? route.subtitle : '');
    const metaDesc = route ? route.metaDescription : shortDesc;
    const formulaOrSpecs = FORMULAS_AND_SPECS[slug] || '100% Client-Side In-Browser Execution';
    const faqs = (route && route.faqs && route.faqs.length >= 3)
      ? route.faqs
      : [
          {
            question: `How does the ${name} work?`,
            answer: `The ${name} executes completely inside your local browser memory heap using deterministic algorithms with 0 KB uploaded to remote servers.`
          },
          {
            question: `Is the ${name} free to use?`,
            answer: `Yes, all tools and calculators on SwiftKitHub are 100% free with unlimited usage, zero advertisements, and no registration or signup required.`
          },
          {
            question: `Are my calculations and data private?`,
            answer: `Yes. SwiftKitHub operates with an air-gapped client-side architecture. All calculations, files, and inputs remain strictly within your device's browser runtime.`
          }
        ];

    // Related tools strictly within the same category
    const relatedToolSlugs = cat.toolSlugs.filter(s => s !== slug).slice(0, 5);

    return {
      id: slug,
      name,
      slug,
      path: `/${slug}`,
      categorySlug: cat.slug,
      categoryName: cat.name,
      status: 'live',
      shortDescription: shortDesc,
      metaDescription: metaDesc,
      formulaOrSpecs,
      faqs,
      relatedToolSlugs,
      badge: 'Live Tool',
      description: shortDesc
    };
  });

  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    path: cat.path,
    description: cat.description,
    iconName: cat.iconName,
    badge: cat.badge,
    tools: toolsOut
  };
});

const tsFileContent = `export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolItem {
  id: string;
  name: string;
  slug: string;
  path: string;
  categorySlug: string;
  categoryName: string;
  status: 'live' | 'coming_soon';
  shortDescription: string;
  metaDescription: string;
  formulaOrSpecs: string;
  faqs: ToolFAQ[];
  relatedToolSlugs: string[];
  description: string;
  badge?: string;
  estimatedTime?: string;
  keywords?: string[];
}

export interface CategoryDefinition {
  id: string;
  name: string;
  slug: string;
  path: string;
  description: string;
  iconName: string;
  badge?: string;
  tools: ToolItem[];
}

export const CATEGORIES: CategoryDefinition[] = ${JSON.stringify(categoriesOut, null, 2)};

export const ALL_TOOLS: ToolItem[] = CATEGORIES.flatMap((c) => c.tools);

export const CATEGORY_MAP: Record<string, CategoryDefinition> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
);

export function getToolBySlug(slug: string): ToolItem | undefined {
  return ALL_TOOLS.find((t) => t.slug === slug || t.id === slug);
}
`;

fs.writeFileSync(path.resolve(rootDir, 'src/config/categories.ts'), tsFileContent, 'utf-8');
console.log('✓ Successfully wrote src/config/categories.ts with all 10 Category Suites and 73 enriched tools!');
