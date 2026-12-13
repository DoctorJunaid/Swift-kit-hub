// scripts/prerender.mjs
// Pre-renders full static HTML for all primary routes with complete SEO, JSON-LD schemas, and indexable content

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

import esbuild from 'esbuild';

// Dynamically extract categories and tools from src/config/categories.ts using esbuild
const catSource = fs.readFileSync(path.resolve(rootDir, 'src/config/categories.ts'), 'utf-8');
const catTranspiled = esbuild.transformSync(catSource, { loader: 'ts', format: 'cjs' }).code;
const catModule = { exports: {} };
const runCat = new Function('module', 'exports', catTranspiled);
runCat(catModule, catModule.exports);
const { CATEGORIES: CATEGORIES_FULL, ALL_TOOLS: CENTRAL_REGISTRY_TOOLS } = catModule.exports;
const ALL_TOOLS_COUNT = CENTRAL_REGISTRY_TOOLS.length;

// Load programmatic routes matrix dynamically using esbuild
const progSource = fs.readFileSync(path.resolve(rootDir, "src/data/programmatic-seo-matrix.ts"), "utf-8");
const progTranspiled = esbuild.transformSync(progSource, { loader: "ts", format: "cjs" }).code;
const progModule = { exports: {} };
const runProg = new Function("module", "exports", progTranspiled);
runProg(progModule, progModule.exports);
const { PROGRAMMATIC_ROUTES } = progModule.exports;

// Load official source citations dynamically using esbuild
const sourcesFile = fs.readFileSync(path.resolve(rootDir, "src/config/officialSources.ts"), "utf-8");
const sourcesTranspiled = esbuild.transformSync(sourcesFile, { loader: "ts", format: "cjs" }).code;
const sourcesModule = { exports: {} };
new Function("module", "exports", sourcesTranspiled)(sourcesModule, sourcesModule.exports);
const { OFFICIAL_SOURCES } = sourcesModule.exports;

export const NOINDEX_SCRAPER_TRAP_SLUGS = new Set([
  'unit-converter',
  'tip-calculator',
  'age-calculator',
  'percentage-calculator',
  'random-number-generator',
  'lorem-ipsum-generator',
  'discount-calculator',
]);

// Option A Pure-Focus Rebuild: 18 canonical indexable URLs (Home + 13 Seller Calculators + 4 Trust/Legal)
export const INDEXABLE_KEEP_SLUGS = new Set([
  '',
  'us-cbp-de-minimis-800-suspension-calculator',
  'eu-3-euro-low-value-parcel-duty-ioss',
  'etsy-fee-calculator',
  'shopify-fee-calculator',
  'tiktok-shop-fee-calculator-us',
  'tiktok-shop-fee-calculator-uk',
  'stripe-fee-calculator',
  'paypal-fee-calculator',
  'stripe-vs-lemon-squeezy-vs-polar-mor',
  'amazon-fba-low-inventory-fee-calculator',
  'product-margin-calculator',
  'break-even-roas-calculator',
  'payout-statement-auditor',
  'about',
  'privacy-policy',
  'terms-of-service',
  'contact',
]);

export const INDEXABLE_CATEGORY_SLUGS = new Set([]);

const CATEGORIES_DATA = CATEGORIES_FULL.map((c) => ({
  id: c.id,
  slug: c.slug,
  name: c.name,
  desc: c.description,
  path: c.path,
  tools: c.tools,
}));

function getCategoryFaqs(cat) {
  const slug = cat.slug;
  if (slug === 'marketing-advertising-calculators') {
    return [
      {
        question: 'What is the difference between Break-Even ROAS and Target ROAS?',
        answer: 'Break-Even ROAS represents the absolute minimum return on ad spend needed to cover product COGS, payment gateway fees, and marketplace commissions with zero net profit. Target ROAS builds in your required net profit margin (e.g., 20% or 30%) to ensure business profitability while scaling paid media campaigns.',
      },
      {
        question: 'How does SwiftKitHub compute advertising metrics without sending data to servers?',
        answer: 'All formulas—including Break-Even ROAS, blended MER, and CPA floors—are executed directly in your browser\'s JavaScript runtime. Your supplier costs, retail pricing, and advertising budgets remain completely confidential and never leave your local device.',
      },
      {
        question: 'Can I model multi-channel ad spend across Meta, TikTok, and Google Ads?',
        answer: 'Yes. Our Marketing Suite provides dedicated calculators for Meta Ads, TikTok Shop ad scaling, and blended CPM/CPC/CTR funnels, allowing media buyers to cross-compare performance thresholds across diverse ad channels.',
      },
      {
        question: 'How are CPM, CPC, and CTR mathematically linked in the funnel calculator?',
        answer: 'The funnel calculator connects cost per mille (CPM), click-through rate (CTR), and cost per click (CPC) using the exact formula: CPC = CPM ÷ (1,000 × CTR%). Any change to creative click-through rates instantly recalculates your required traffic volume and estimated conversion costs in real time.',
      },
    ];
  }
  if (slug === 'ecommerce-shopify-calculators') {
    return [
      {
        question: 'How are the 2026 marketplace fee rates kept up to date?',
        answer: 'Our calculators are pre-loaded with verified 2026 fee schedules for TikTok Shop (US 5%–6% referral tiers & UK 5%–9% VAT schedules), Shopify Payments (2.9% + $0.30 domestic), Etsy (6.5% transaction + 3% + $0.25 payment processing + $0.20 listing), and Stripe. All rates can be customized for negotiated enterprise tiers.',
      },
      {
        question: 'Does the TikTok Shop fee calculator account for both US referral rates and UK VAT?',
        answer: 'Yes. We offer dedicated regional calculators for both TikTok Shop US and TikTok Shop UK. The UK model specifically reconciles 20% standard VAT requirements and category-specific commission schedules to ensure net payout accuracy.',
      },
      {
        question: 'What is the difference between product margin and product markup?',
        answer: 'Gross margin is the percentage of selling price that represents profit (Profit ÷ Revenue), whereas markup is the percentage added to unit cost to reach the selling price (Profit ÷ COGS). A 50% markup on a $20 product produces a $30 price, resulting in a 33.3% gross margin.',
      },
      {
        question: 'Why do transaction fixed fees ($0.30–$0.49) disproportionately impact low-AOV orders?',
        answer: 'Fixed fees represent a much higher percentage of lower checkout totals. On a $10 order, a $0.30 fixed fee equals 3.0% of revenue, whereas on a $100 order, that same fee represents just 0.3%. Bundling complementary items to raise average order value significantly protects net take-home margins.',
      },
    ];
  }
  if (slug === 'pdf-document-tools') {
    return [
      {
        question: 'Are my uploaded PDF documents sent to any remote server or stored in the cloud?',
        answer: 'No. All PDF tools on SwiftKitHub operate with an air-gapped architecture. Your documents are processed entirely in your browser\'s local memory using WebAssembly. No files, signatures, or metadata are ever transmitted or stored remotely.',
      },
      {
        question: 'Which PDF operations are supported client-side in the browser?',
        answer: 'The PDF Suite supports merging multiple PDFs, splitting documents into individual pages, digital document signing, client-side compression to reduce file sizes, and high-fidelity format conversion.',
      },
      {
        question: 'Is there a file size limit for client-side PDF merging and compression?',
        answer: 'Because processing occurs locally within your browser\'s allocated memory heap, performance depends on your device hardware. Most standard PDF documents up to several hundred megabytes process smoothly without memory constraints.',
      },
      {
        question: 'Can I sign and redact confidential PDF documents securely without an account?',
        answer: 'Yes. You can immediately upload, redact, and place cryptographic or visual signatures on documents with zero account creation, logins, or paywalls, ensuring complete privacy for legal agreements and financial invoices.',
      },
    ];
  }
  if (slug === 'seo-website-tools') {
    return [
      {
        question: 'How does the Google SERP Simulator render desktop and mobile search snippets?',
        answer: 'The simulator measures exact pixel widths rather than simple character counts (typically 600px for title tags and 960px for meta descriptions on desktop) to accurately preview truncation points as rendered in modern Google search results.',
      },
      {
        question: 'What checks does the OpenGraph and Twitter Card validator perform?',
        answer: 'It inspects required meta tags (og:title, og:description, og:image, og:url, twitter:card), validates aspect ratios for standard 1200×630px social preview cards, and checks image load accessibility.',
      },
      {
        question: 'Can I test and validate robots.txt files for crawling errors?',
        answer: 'Yes. The robots.txt validator parses user-agent blocks, allow and disallow directives, crawl-delay declarations, and sitemap links to verify that search engine crawlers can index intended public routes.',
      },
      {
        question: 'How does the client-side meta tag analyzer evaluate keyword density and character limits?',
        answer: 'It parses your HTML source or entered snippet in local browser memory to analyze title tag length, meta description conciseness, heading hierarchy (H1–H6), and keyword repetition without sending your draft content to third-party APIs.',
      },
    ];
  }
  if (slug === 'image-media-tools') {
    return [
      {
        question: 'How does in-browser image compression achieve high file size reduction without quality loss?',
        answer: 'Using WebAssembly-compiled codecs (such as MozJPEG and WebP encoders), image compression runs native algorithms directly inside your browser thread, stripping unnecessary EXIF metadata and optimizing color quantization while preserving visual fidelity.',
      },
      {
        question: 'Which image formats can be converted client-side?',
        answer: 'You can convert seamlessly between WebP, PNG, JPG, and SVG formats in your browser without uploading proprietary graphic assets or product photos to external servers.',
      },
      {
        question: 'Are image files processed privately without server uploads?',
        answer: 'Yes, 100%. All image resizing, compression, and format conversions take place strictly within HTML5 Canvas and WebAssembly memory buffers on your device. Zero bytes leave your browser.',
      },
      {
        question: 'Can I batch resize multiple product images to e-commerce dimensions at once?',
        answer: 'Yes. The batch image resizer allows you to drop multiple files and apply standard marketplace dimensions (e.g., 1080×1080px for Shopify/Instagram or 1200×628px for ad creatives) simultaneously.',
      },
    ];
  }
  if (slug === 'developer-utilities') {
    return [
      {
        question: 'What utilities are included in the Developer Suite on SwiftKitHub?',
        answer: 'The suite features essential development tools including a JSON formatter and validator, Base64 encoder/decoder, Unix timestamp converter, URL slug generator, and cryptographically secure UUID v4 generator.',
      },
      {
        question: 'Is JSON formatting and validation executed strictly within my local browser sandbox?',
        answer: 'Yes. Your JSON payloads, configuration files, and authentication tokens are parsed exclusively in memory using native JSON.parse and syntax formatters. Sensitive API responses are never logged or cached.',
      },
      {
        question: 'What standard is used for client-side UUID v4 generation?',
        answer: 'UUIDs are generated using the browser\'s crypto.randomUUID() API, adhering to RFC 4122 version 4 standards with 122 bits of cryptographic entropy.',
      },
      {
        question: 'How does the Unix timestamp converter handle milliseconds and time zones?',
        answer: 'It automatically detects whether an entered timestamp is in seconds (10-digit) or milliseconds (13-digit), outputting UTC, local system time, and ISO 8601 formatting with relative time calculations.',
      },
    ];
  }
  if (slug === 'social-media-utilities') {
    return [
      {
        question: 'How is social media engagement rate calculated across Instagram, TikTok, and YouTube?',
        answer: 'Engagement rate is computed by dividing total interactions (likes + comments + shares + saves) by total followers or views, multiplied by 100. Calculating engagement by reach or views often provides a more realistic performance signal than follower-based metrics.',
      },
      {
        question: 'Which aspect ratios are recommended for vertical video formats?',
        answer: 'For TikTok, Instagram Reels, and YouTube Shorts, the standard aspect ratio is 9:16 (1080×1920px). Our aspect ratio tool helps creators crop and align safe zones to prevent UI overlays from obscuring text captions.',
      },
      {
        question: 'How does the creator rate and sponsored post calculator estimate fair pricing?',
        answer: 'It blends baseline CPM benchmarks ($15–$35 per 1,000 views) with creator niche premiums, engagement multipliers, and production overhead to provide data-backed sponsorship fee proposals.',
      },
      {
        question: 'Can creators calculate take-home earnings from TikTok Shop affiliate commissions?',
        answer: 'Yes. The TikTok Affiliate Profit Calculator computes net affiliate commissions after deducting platform withholding, creator marketplace fees, and applicable tax allowances.',
      },
    ];
  }
  if (slug === 'everyday-calculators') {
    return [
      {
        question: 'Which everyday financial and utility calculators are available on SwiftKitHub?',
        answer: 'The suite includes percentage change and difference calculators, retail discount and tax estimators, compound interest projection tools, tip calculators, and standard unit converters.',
      },
      {
        question: 'How is percentage increase, decrease, and difference calculated?',
        answer: 'Percentage change uses the formula ((New Value − Old Value) ÷ Old Value) × 100, while percentage difference compares two positive values relative to their average: (|V1 − V2| ÷ ((V1 + V2) ÷ 2)) × 100.',
      },
      {
        question: 'How does the compound interest calculator project annual and monthly growth?',
        answer: 'It applies the standard compound interest formula A = P(1 + r/n)^(nt), modeling principal balance, regular periodic contributions, compounding frequencies (annual, monthly, daily), and total accrued interest over time.',
      },
      {
        question: 'Can I use these everyday calculators offline or on mobile devices?',
        answer: 'Yes. Because all computational code runs client-side in standard JavaScript without server dependencies, pages remain fully functional on mobile devices and responsive touchscreens.',
      },
    ];
  }
  if (slug === 'text-writing-utilities') {
    return [
      {
        question: 'How does the client-side text diff tool highlight differences between two documents?',
        answer: 'It implements a Myers-based difference algorithm in browser memory, line-by-line and word-by-word, color-coding added lines in green and deleted passages in red with inline character-level highlights.',
      },
      {
        question: 'Does the word and character counter distinguish between spaces, words, and reading time?',
        answer: 'Yes. It reports total words, characters with spaces, characters without spaces, paragraph counts, and estimated reading time based on a standard 225 words-per-minute benchmark.',
      },
      {
        question: 'What formatting options are provided in the URL slug generator?',
        answer: 'It converts arbitrary headlines and text into clean, URL-safe slugs by stripping special characters, replacing spaces with hyphens or underscores, and converting text to lowercase.',
      },
      {
        question: 'Is sensitive or proprietary writing content saved or transmitted anywhere?',
        answer: 'No. Your draft articles, contractual clauses, and proprietary copy remain strictly within your browser\'s local state and are never transmitted to external cloud servers.',
      },
    ];
  }
  // Default: generators-converters
  return [
    {
      question: 'How do client-side QR code generators work without tracking or expiry?',
      answer: 'QR codes are rendered directly onto an HTML5 canvas element using mathematical matrix encodings in JavaScript. Because there are no intermediate redirect servers or tracking links, the generated QR codes never expire and cannot be disabled.',
    },
    {
      question: 'Are passwords generated using cryptographically secure random number generators?',
      answer: 'Yes. Random passwords and passphrases are generated using window.crypto.getRandomValues(), providing cryptographically strong entropy with customizable length, symbols, digits, and character sets.',
    },
    {
      question: 'Can I export CSS gradient and box-shadow code directly into my stylesheets?',
      answer: 'Yes. The visual gradient and shadow generators provide instant one-click copyable CSS properties (including vendor prefixes and Tailwind CSS helper classes) ready for production frontends.',
    },
    {
      question: 'How does the color converter translate between HEX, RGB, HSL, and CMYK?',
      answer: 'It converts color space models using exact arithmetic transformations in 64-bit precision, displaying live color swatch previews, WCAG contrast ratios, and copyable CSS color strings.',
    },
  ];
}

function generateCategoryStaticContent(cat, categoryTools) {
  const faqs = getCategoryFaqs(cat);
  const liveTools = categoryTools.filter((t) => t.status === 'live');
  const comingSoonTools = categoryTools.filter((t) => t.status !== 'live');
  const liveCount = liveTools.length;

  return `
    <div class="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans antialiased">
      ${getPrerenderHeader(cat.path)}

      <main class="w-full flex-1">
        <!-- Suite Hero Banner -->
        <section class="w-full bg-workbench-dots border-b border-[var(--line)] relative py-12 lg:py-16 px-4 sm:px-6 lg:px-10 overflow-hidden">
          <div class="relative z-20 max-w-5xl mx-auto text-center flex flex-col items-center">
            <nav class="font-sans text-sm font-medium text-slate-500 mb-4" aria-label="Breadcrumb">
              <ol class="inline-flex items-center space-x-2">
                <li><a href="/" class="hover:underline">Home</a></li>
                <li><span>&gt;</span></li>
                <li><span class="text-[var(--ink)] font-semibold" aria-current="page">${cat.name}</span></li>
              </ol>
            </nav>
            <div class="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FFC21A] bg-[#111113] px-3 py-1 rounded-full border border-white/10 mb-3">
              ZERO-TELEMETRY WORKBENCH SUITE
            </div>
            <h1 class="font-display font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[50px] text-[var(--ink)] tracking-[-0.035em] leading-[1.05] [text-wrap:balance]">
              ${cat.name}
            </h1>
            <p class="text-[var(--ink-2)] text-base sm:text-lg max-w-[64ch] mx-auto mt-4 font-normal leading-[1.55]">
              ${cat.desc} Built for founders, media buyers, and operators who require rapid, client-side computation with zero telemetry and zero cloud storage.
            </p>

            <!-- 4-Stat Scorecard -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8 w-full max-w-4xl text-left">
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Suite Utilities</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">${categoryTools.length} Tools</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">Specialized in-browser utilities</p>
              </div>
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Live Status</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">${liveCount} Live</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">Verified deterministic math</p>
              </div>
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Privacy Standard</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">100% Local</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">0 KB server data transfer</p>
              </div>
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Free Access</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">$0 USD</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">No signup, paywall, or ads</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Live Tools Grid Section -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--line)]">
            <div>
              <span class="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">SUITE TOOLKIT</span>
              <h2 class="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">Available Tools &amp; Engines</h2>
            </div>
            <span class="font-mono text-xs text-[var(--ink-2)]">${liveTools.length} Live In-Browser Tools</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${liveTools.map((tool, idx) => `
              <div class="p-6 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:shadow-lg transition-all duration-200">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider">Tool #${String(idx + 1).padStart(2, '0')}</span>
                    <span class="px-2.5 py-0.5 rounded-full bg-[#12B76A]/10 text-[#12B76A] border border-[#12B76A]/20 text-[10px] font-mono font-bold">
                      Live Tool
                    </span>
                  </div>
                  <h3 class="font-display font-bold text-xl text-[var(--ink)] tracking-tight mb-2">
                    <a href="${tool.path}" class="hover:text-[#FFC21A] transition-colors">${tool.name}</a>
                  </h3>
                  <p class="text-xs text-[var(--ink-2)] leading-relaxed font-normal mb-4">${tool.description || tool.shortDescription}</p>
                </div>
                <div class="pt-4 border-t border-[var(--line)] flex items-center justify-between">
                  <span class="font-mono text-[10px] text-[var(--ink-3)] truncate max-w-[160px]">${tool.keywords?.[0] || 'Client-Side'}</span>
                  <a href="${tool.path}" class="font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#FFC21A] inline-flex items-center gap-1 transition-colors">
                    <span>Launch Tool</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        ${comingSoonTools.length > 0 ? `
        <!-- In Development / Upcoming Tools (Non-Clickable for Crawl Budget Protection) -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--line)]">
            <div>
              <span class="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">ROADMAP PIPELINE</span>
              <h2 class="font-display font-bold text-xl sm:text-2xl text-[var(--ink-2)] tracking-tight">In Development &amp; Verification</h2>
            </div>
            <span class="font-mono text-xs text-[var(--ink-3)]">${comingSoonTools.length} Upcoming Utilities</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-75">
            ${comingSoonTools.map((tool, idx) => `
              <div class="p-6 rounded-[22px] bg-[var(--surface-2)] border border-[var(--line)] shadow-xs flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider">Queue #${String(idx + 1).padStart(2, '0')}</span>
                    <span class="px-2.5 py-0.5 rounded-full bg-[var(--surface)] text-[var(--ink-3)] border border-[var(--line)] text-[10px] font-mono font-medium">
                      In Verification
                    </span>
                  </div>
                  <h3 class="font-display font-bold text-lg text-[var(--ink-2)] tracking-tight mb-2 select-none">
                    ${tool.name}
                  </h3>
                  <p class="text-xs text-[var(--ink-3)] leading-relaxed font-normal mb-4">${tool.description || tool.shortDescription}</p>
                </div>
                <div class="pt-4 border-t border-[var(--line)] flex items-center justify-between">
                  <span class="font-mono text-[10px] text-[var(--ink-3)]">Local Sandbox</span>
                  <span class="font-mono text-xs text-[var(--ink-3)] select-none">Coming Soon</span>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Deep Educational & Architectural Section (> 500 words) -->
        <section class="max-w-[1440px] mx-auto px-4 sm:px-8 mt-12 pt-12 border-t border-[var(--line)] text-left">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-7 space-y-6">
              <div class="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#12B76A]">
                ENGINEERING SPECIFICATION • DETERMINISTIC COMPUTATION
              </div>
              <h2 class="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight leading-[1.05]">
                Why Operators Rely on the <span class="font-serif-italic font-normal">${cat.name}</span> Suite.
              </h2>
              <div class="space-y-4 text-sm text-[var(--ink-2)] leading-relaxed">
                <p>
                  Modern digital businesses operate in high-velocity environments where margin erosion occurs in fractions of a percent. Whether managing paid media budgets across Meta and TikTok Ads, auditing multi-currency payment gateway splits across Stripe and PayPal, or preparing digital assets and confidential invoices, operators require computational precision without compromising corporate privacy.
                </p>
                <p>
                  The ${cat.name} suite on SwiftKitHub solves this challenge through an air-gapped, zero-telemetry architecture. Unlike conventional web applications that transmit sensitive transaction values, product COGS, and proprietary media files to remote cloud servers for processing, SwiftKitHub evaluates 100% of arithmetic formulas, image transformations, and document streams directly inside the client's local browser sandbox.
                </p>
                <p>
                  Every calculator in this suite executes using 64-bit IEEE 754 floating-point arithmetic in JavaScript, guaranteeing sub-16ms recalculations on every keystroke. This client-centric computing model eliminates network latency, shields merchants from server outages during peak traffic events like Black Friday / Cyber Monday, and ensures that confidential business economics never leak to third-party databases.
                </p>
                <p>
                  Additionally, all tools support stateless URL permalinks. By serializing active input states directly into the browser URL fragment and query parameters, media buyers and founders can instantly export, bookmark, and share complex financial scenarios with colleagues and agency partners without creating accounts or storing sensitive data in external databases.
                </p>
              </div>

              <!-- 3 Pillar Highlights -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div class="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div class="font-mono text-xs font-bold text-[var(--ink)]">0 KB Cloud Logs</div>
                  <div class="text-[11px] text-[var(--ink-2)]">Air-gapped privacy</div>
                </div>
                <div class="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div class="font-mono text-xs font-bold text-[var(--ink)]">Sub-16ms Runtime</div>
                  <div class="text-[11px] text-[var(--ink-2)]">Zero server latency</div>
                </div>
                <div class="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div class="font-mono text-xs font-bold text-[var(--ink)]">Stateless Permalinks</div>
                  <div class="text-[11px] text-[var(--ink-2)]">1-Click scenario share</div>
                </div>
              </div>
            </div>

            <!-- Terminal Inspector Card -->
            <div class="lg:col-span-5">
              <div class="rounded-[24px] bg-[#111113] text-white p-6 sm:p-7 border border-white/10 shadow-2xl">
                <div class="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                  <div class="font-mono text-xs font-bold uppercase tracking-wider text-[#FFC21A]">
                    SUITE TELEMETRY AUDIT
                  </div>
                  <span class="font-mono text-[10px] text-[#12B76A] font-bold bg-[#12B76A]/15 px-2.5 py-0.5 rounded-full border border-[#12B76A]/30">
                    VERIFIED LOCAL
                  </span>
                </div>

                <div class="space-y-3 font-mono text-xs">
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Suite Category</span>
                    <span class="text-[#FFC21A] font-bold text-right truncate max-w-[200px]">${cat.name}</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Execution Sandbox</span>
                    <span class="text-white font-bold text-right">Client V8 / WebAssembly</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Server Ingestion</span>
                    <span class="text-[#12B76A] font-bold text-right">0 KB Transmitted</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Precision Standard</span>
                    <span class="text-white font-bold text-right">64-bit IEEE 754 Math</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-[#FFC21A] font-bold text-right">Free &amp; Unrestricted</span>
                    <span class="text-white/70">Access Model</span>
                  </div>
                </div>

                <div class="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                  <span>Reactivity: &lt; 16ms</span>
                  <span class="text-[#FFC21A] font-semibold">SwiftKitHub Workbench</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Category FAQs Section -->
        <section class="max-w-[1440px] mx-auto px-4 sm:px-8 mt-20 pt-12 border-t border-[var(--line)]">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div class="lg:col-span-5">
              <div class="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
                SUITE DOCUMENTATION &amp; AUDIT
              </div>
              <h2 class="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight mb-4">
                Frequently Asked <span class="font-serif-italic font-normal">Questions.</span>
              </h2>
              <p class="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed mb-6">
                Technical documentation, formula methodologies, and privacy standards for the ${cat.name} suite.
              </p>
              ${(cat.slug === 'marketing-advertising-calculators' || cat.slug === 'ecommerce-shopify-calculators') ? `
              <a href="/ecommerce-formulas-guide" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] font-mono text-xs font-semibold text-[var(--ink)]">
                Read Complete E-Commerce Formulas Guide &rarr;
              </a>` : `
              <a href="/tools" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] font-mono text-xs font-semibold text-[var(--ink)]">
                Browse All ${ALL_TOOLS_COUNT} Digital Utilities &rarr;
              </a>`}
            </div>

            <div class="lg:col-span-7 space-y-3">
              ${faqs.map((faq) => `
                <div class="p-5 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                  <h3 class="font-display font-bold text-[var(--ink)] text-sm mb-2">${faq.question}</h3>
                  <p class="text-xs text-[var(--ink-2)] leading-relaxed font-normal">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Cross-Suite Navigation -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[var(--line)] mt-16">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-6 border-b border-[var(--line)]">
            <div>
              <span class="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">UNIVERSAL DIRECTORY</span>
              <h3 class="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] tracking-tight">Explore Other Digital Suites</h3>
            </div>
            <a href="/tools" class="font-mono text-xs font-semibold text-[var(--ink)] hover:underline">View All ${ALL_TOOLS_COUNT} Tools &rarr;</a>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${CATEGORIES_DATA.filter((c) => c.slug !== cat.slug).slice(0, 6).map((other) => `
              <a href="/category/${other.slug}" class="p-4 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] hover:border-[#FFC21A] transition-colors group">
                <span class="font-mono text-[10px] text-[var(--ink-3)] uppercase tracking-wider block mb-1">${other.tools.length} Tools</span>
                <h4 class="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[#FFC21A] transition-colors">${other.name}</h4>
                <p class="text-[11px] text-[var(--ink-2)] line-clamp-2 mt-1">${other.desc}</p>
              </a>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function getPrerenderFooter() {
  return `
    <footer class="bg-white border-t border-[#EAE7F5] text-[#5E5B70] mt-auto">
      <div class="max-w-[1120px] mx-auto px-6 sm:px-10 py-14">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-10 border-b border-[#EAE7F5]">
          <div>
            <h2 class="text-[13px] font-semibold text-[#110E1B] mb-3.5">Marketplace &amp; gateway fees</h2>
            <ul class="space-y-2.5 text-[13px] font-body font-normal">
              <li><a href="/etsy-fee-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Etsy Fee Calculator</a></li>
              <li><a href="/shopify-fee-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Shopify Plan &amp; Fee Calculator</a></li>
              <li><a href="/tiktok-shop-fee-calculator-us" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">TikTok Shop US Fees</a></li>
              <li><a href="/tiktok-shop-fee-calculator-uk" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">TikTok Shop UK Fees &amp; VAT</a></li>
              <li><a href="/amazon-fba-low-inventory-fee-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Amazon FBA Low-Inventory Fee</a></li>
              <li><a href="/stripe-fee-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Stripe Fee Calculator</a></li>
              <li><a href="/paypal-fee-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">PayPal Fee Calculator</a></li>
              <li><a href="/stripe-vs-lemon-squeezy-vs-polar-mor" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Stripe vs Lemon Squeezy vs Polar</a></li>
            </ul>
          </div>

          <div>
            <h2 class="text-[13px] font-semibold text-[#110E1B] mb-3.5">Tariffs, margin &amp; audits</h2>
            <ul class="space-y-2.5 text-[13px] font-body font-normal">
              <li><a href="/us-cbp-de-minimis-800-suspension-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">US CBP De Minimis ($800) Tariff</a></li>
              <li><a href="/eu-3-euro-low-value-parcel-duty-ioss" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">EU Parcel Duty &amp; IOSS</a></li>
              <li><a href="/product-margin-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Product Margin &amp; Markup</a></li>
              <li><a href="/break-even-roas-calculator" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Break-Even ROAS Calculator</a></li>
              <li><a href="/payout-statement-auditor" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Payout Statement CSV Auditor</a></li>
            </ul>
          </div>

          <div>
            <h2 class="text-[13px] font-semibold text-[#110E1B] mb-3.5">Verification &amp; legal</h2>
            <ul class="space-y-2.5 text-[13px] font-body font-normal">
              <li><a href="/about" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">About &amp; Primary Sources</a></li>
              <li><a href="/privacy-policy" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Privacy Policy</a></li>
              <li><a href="/terms-of-service" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Terms of Service</a></li>
              <li><a href="/contact" class="text-[#5E5B70] hover:text-[#6929EC] transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        <div class="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] font-body text-[#86829A]">
          <div class="flex flex-wrap items-center gap-4">
            <a href="/" aria-label="SwiftKitHub Home" class="inline-flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0">
              <img src="/brand-mark.png" alt="" width="41" height="36" class="h-7 w-auto object-contain shrink-0 select-none" />
              <img src="/brand-wordmark.png" alt="SwiftKitHub" width="149" height="22" class="h-[17px] w-auto object-contain shrink-0 select-none" />
            </a>
            <p>&copy; 2026 SwiftKitHub · Built by <a href="https://muhammadjunaid.dev" target="_blank" rel="noopener noreferrer" class="text-[#5E5B70] hover:text-[#6929EC] underline underline-offset-2 transition-colors">Muhammad Junaid</a></p>
          </div>
          <p>100% client-side calculations</p>
        </div>
      </div>
    </footer>
  `;
}

function getPrerenderHeader(activePath = '/') {
  const navItems = [
    { label: 'Calculators', path: '/#calculators', matchPath: '/' },
    { label: 'US Tariffs', path: '/us-cbp-de-minimis-800-suspension-calculator', matchPath: '/us-cbp-de-minimis-800-suspension-calculator' },
    { label: 'Etsy & Shopify', path: '/etsy-fee-calculator', matchPath: '/etsy-fee-calculator' },
    { label: 'CSV Audit', path: '/payout-statement-auditor', matchPath: '/payout-statement-auditor' },
  ];

  return `
    <header class="sticky top-0 z-50 bg-[#F7F5FC] border-b border-[#110E1B]/[0.05] text-[#110E1B]">
      <div class="max-w-[1120px] mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-4">
        <a href="/" aria-label="SwiftKitHub Home" class="inline-flex items-center gap-2.5 shrink-0">
          <img src="/brand-mark.png" alt="" width="41" height="36" class="h-9 w-auto object-contain shrink-0 select-none" />
          <img src="/brand-wordmark.png" alt="SwiftKitHub" width="149" height="22" class="h-[20px] sm:h-[22px] w-auto object-contain shrink-0 select-none" />
        </a>
        <nav class="hidden md:flex items-center gap-9" aria-label="Main Navigation">
          ${navItems
            .map(
              (item) => `<a href="${item.path}" class="text-[14px] transition-colors whitespace-nowrap ${
                activePath === item.matchPath
                  ? 'text-[#6929EC] font-medium'
                  : 'text-[#3F3B52] hover:text-[#110E1B] font-normal'
              }">${item.label}</a>`
            )
            .join('')}
        </nav>
        <div class="flex items-center gap-2.5 shrink-0">
          <div class="inline-flex items-center gap-1.5 h-10 px-3 rounded-[10px] text-[13px] font-normal text-[#3F3B52] tabular-nums">
            <span class="font-medium text-[#6929EC]">$</span>
            <span>USD</span>
          </div>
          <a href="/#calculators" class="hidden sm:inline-flex items-center h-10 px-5 rounded-[10px] bg-[#110C1D] hover:bg-[#6929EC] text-white text-[13px] font-medium transition-colors whitespace-nowrap">All 13 Tools</a>
        </div>
      </div>
    </header>
  `;
}

function generateHomeStaticContent(route) {
  const logoImg = (src, rounded = false) =>
    `<img src="/icons/${src}" alt="" width="28" height="28" class="w-7 h-7 ${
      rounded ? 'rounded-full object-cover ring-1 ring-black/[0.08]' : 'object-contain'
    } shrink-0" />`;

  const staticCards = [
    { href: '/us-cbp-de-minimis-800-suspension-calculator', rate: 'HTS 301', title: 'US CBP De Minimis ($800) Tariff', desc: 'Cumulative HTS, Section 301 duties, and clearance fees.', icon: logoImg('us.svg', true) },
    { href: '/eu-3-euro-low-value-parcel-duty-ioss', rate: '€5/line + VAT', title: 'EU Parcel Duty &amp; IOSS Calculator', desc: 'EU €3 flat duty, €2 handling fee/line &amp; IOSS VAT.', icon: logoImg('eu.svg', true) },
    { href: '/etsy-fee-calculator', rate: '6.5% + 20¢', title: 'Etsy Seller Fee Calculator', desc: 'Listing, 6.5% transaction, processing, and Offsite Ads.', icon: logoImg('etsy.svg') },
    { href: '/shopify-fee-calculator', rate: '2.9% + 30¢', title: 'Shopify Plan &amp; Gateway Calculator', desc: 'Compare Basic, Grow, Advanced &amp; Plus take rates.', icon: logoImg('shopify.svg') },
    { href: '/tiktok-shop-fee-calculator-us', rate: '6.0% std', title: 'TikTok Shop US Fee Calculator', desc: 'US 6% referral, 20% refund admin ($5 cap) &amp; FBT.', icon: logoImg('tiktok.svg') },
    { href: '/tiktok-shop-fee-calculator-uk', rate: '5–9% + VAT', title: 'TikTok Shop UK Fees &amp; VAT', desc: 'UK 9% / 5% VAT-inclusive tiers &amp; £135 HMRC rules.', icon: logoImg('tiktok.svg') },
    { href: '/amazon-fba-low-inventory-fee-calculator', rate: '+3.5% Fuel', title: 'Amazon FBA &amp; Low-Inventory Fee', desc: 'FNSKU low-inventory, 3.5% fuel surcharge, Q4 peak &amp; prep.', icon: logoImg('amazon.svg') },
    { href: '/stripe-fee-calculator', rate: '2.9% + 30¢', title: 'Stripe Fee &amp; Reverse Invoice', desc: 'Domestic 2.9% + $0.30 and gross-up invoice math.', icon: logoImg('stripe.svg') },
    { href: '/paypal-fee-calculator', rate: '3.49% / 0.99%', title: 'PayPal Commercial Fee Calculator', desc: 'Checkout, Pay with Crypto 0.99%, FX &amp; reverse invoicing.', icon: logoImg('paypal.svg') },
    { href: '/stripe-vs-lemon-squeezy-vs-polar-mor', rate: '2026 MoR', title: 'Stripe vs Lemon Squeezy vs Polar', desc: 'Stripe Managed Payments, Polar tiers &amp; LS sunset.', icon: logoImg('lemonsqueezy.svg') },
    { href: '/payout-statement-auditor', rate: 'Local CSV', title: 'Payout Statement CSV Auditor', desc: 'Audit Shopify, Etsy, and TikTok CSV payouts offline.', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/></svg>' },
    { href: '/product-margin-calculator', rate: 'COGS → GM%', title: 'Product Margin &amp; Markup', desc: 'Convert unit cost and retail into gross margin.', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6929EC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>' },
    { href: '/break-even-roas-calculator', rate: 'ROAS / CPA', title: 'Break-Even ROAS Calculator', desc: 'Exact contribution floor and max allowable ad CPA.', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6929EC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B] font-sans antialiased">
      ${getPrerenderHeader('/')}

      <main class="relative flex-1 w-full overflow-x-clip">
        <section class="relative max-w-[1120px] mx-auto px-6 sm:px-10 pt-10 pb-14 sm:pt-16 sm:pb-20">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div class="lg:col-span-7">
              <h1 class="font-display text-[40px] sm:text-[46px] md:text-[52px] font-normal leading-[1.12] tracking-[-0.03em] text-[#110E1B] max-w-[15ch]">
                ${route.h1 || 'Calculate the exact profit you keep on every online order.'}
              </h1>
            </div>
            <div class="lg:col-span-5 flex lg:justify-end">
              <div class="relative w-full max-w-[320px] sm:max-w-[340px] pl-4 sm:pl-8">
                <div class="h-[340px] rounded-[24px] bg-[#F3EFEA] border border-[#E7E0D7] p-6 flex flex-col justify-between">
                  <div class="space-y-2.5 pt-1 text-[13px]">
                    <div class="text-[11px] font-medium uppercase tracking-[0.06em] text-[#575049] mb-3">2026 channel payout ranking</div>
                    <div class="flex justify-between px-3.5 py-2.5 rounded-[12px] bg-white"><span class="text-[#575049]">Shopify</span><span class="font-semibold tabular-nums text-[#1C1917]">$29.25</span></div>
                    <div class="flex justify-between px-3.5 py-2.5 rounded-[12px] bg-white"><span class="text-[#575049]">Stripe</span><span class="font-semibold tabular-nums text-[#1C1917]">$29.25</span></div>
                    <div class="flex justify-between px-3.5 py-2.5 rounded-[12px] bg-white"><span class="text-[#575049]">PayPal</span><span class="font-semibold tabular-nums text-[#1C1917]">$28.76</span></div>
                  </div>
                </div>
                <div class="absolute left-0 bottom-6 z-10 w-[212px] rounded-[18px] bg-white p-5 border border-[#ECE9F6] shadow-[0_20px_40px_rgba(17,14,27,0.12)]">
                  <div class="text-[11.5px] font-medium text-[#646175]">Best net margin</div>
                  <div class="text-[34px] font-medium tracking-[-0.03em] text-[#110E1B] tabular-nums mt-1 leading-none">58.5%</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="calculator" aria-label="2026 Channel Profit Simulator" class="max-w-[1120px] mx-auto px-6 sm:px-10 pb-12">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <div class="bg-white rounded-[24px] p-8 sm:p-9 shadow-[0_20px_50px_rgba(20,16,53,0.04)] border border-[#ECE9F6] flex flex-col justify-between">
              <div>
                <h2 class="text-[20px] font-medium tracking-[-0.02em] text-[#110E1B]">Your current order</h2>
                <p class="text-[13.5px] font-body text-[#5E5B70] mt-3">$50.00 order sale price, $14.00 product cost (COGS), and $5.00 shipping across Shopify Payments (2.9% + $0.30).</p>
              </div>
            </div>

            <div class="bg-gradient-to-b from-[#6929EC] to-[#5B1FD6] rounded-[24px] p-8 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <h2 class="text-[20px] font-medium tracking-[-0.02em] text-white">Profit Calculation Results</h2>
                <div class="mt-7 divide-y divide-white/15 text-[14px]">
                  <div class="py-5 flex items-center justify-between"><span class="text-white/85">Net profit margin</span><span class="text-[19px] font-medium tabular-nums">58.5%</span></div>
                  <div class="py-5 flex items-center justify-between"><span class="text-white/85">Platform &amp; payment fees (3.5%)</span><span class="text-[19px] font-medium tabular-nums">-$1.75</span></div>
                  <div class="py-5 flex items-center justify-between"><span class="text-white/85">Break-even ROAS floor</span><span class="text-[19px] font-medium tabular-nums">1.71x</span></div>
                </div>
              </div>
              <div>
                <div class="mt-6 flex items-baseline justify-between border-t border-white/15 pt-5">
                  <span class="text-[16px] font-medium text-white">Net profit retained</span>
                  <span class="font-display text-[28px] font-semibold tracking-[-0.02em] text-white tabular-nums">$29.25</span>
                </div>
                <div class="mt-6 h-[50px] rounded-[12px] bg-[#110C1D] text-white text-[14px] font-medium flex items-center justify-center">Copy profit breakdown</div>
              </div>
            </div>
          </div>

          <div class="mt-4 px-1 flex flex-wrap items-center justify-between gap-2 text-[13px] font-body text-[#5E5B70]">
            <span>Shopify Payments (Basic) · 2026 schedule: 2.9% + $0.30 per card checkout</span>
            <a href="/shopify-fee-calculator" class="font-medium text-[#6929EC]">Open full Shopify calculator &rarr;</a>
          </div>

          <div class="mt-10">
            <h3 class="text-[15px] font-medium text-[#110E1B]">Compare all 6 channels on a $50 order</h3>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4 text-[13px]">
              <div class="rounded-[16px] bg-white p-4 border-[1.5px] border-[#6929EC] shadow-[0_10px_24px_rgba(105,41,236,0.09)]"><div class="flex items-center gap-2 text-[#5E5B70]"><img src="/icons/shopify.svg" alt="" width="20" height="20" class="w-5 h-5 object-contain shrink-0" /><span>Shopify</span></div><div class="text-[18px] font-semibold text-[#110E1B] tabular-nums mt-1">$29.25</div><div class="text-[#6929EC] text-[12px]">3.5% fee</div></div>
              <div class="rounded-[16px] bg-white p-4 border border-[#110E1B]/[0.07]"><div class="flex items-center gap-2 text-[#5E5B70]"><img src="/icons/stripe.svg" alt="" width="20" height="20" class="w-5 h-5 object-contain shrink-0" /><span>Stripe</span></div><div class="text-[18px] font-semibold text-[#110E1B] tabular-nums mt-1">$29.25</div><div class="text-[#86829A] text-[12px]">3.5% fee</div></div>
              <div class="rounded-[16px] bg-white p-4 border border-[#110E1B]/[0.07]"><div class="flex items-center gap-2 text-[#5E5B70]"><img src="/icons/paypal.svg" alt="" width="20" height="20" class="w-5 h-5 object-contain shrink-0" /><span>PayPal</span></div><div class="text-[18px] font-semibold text-[#110E1B] tabular-nums mt-1">$28.76</div><div class="text-[#86829A] text-[12px]">4.5% fee</div></div>
              <div class="rounded-[16px] bg-white p-4 border border-[#110E1B]/[0.07]"><div class="flex items-center gap-2 text-[#5E5B70]"><img src="/icons/tiktok.svg" alt="" width="20" height="20" class="w-5 h-5 object-contain shrink-0" /><span>TikTok</span></div><div class="text-[18px] font-semibold text-[#110E1B] tabular-nums mt-1">$28.00</div><div class="text-[#86829A] text-[12px]">6.0% fee</div></div>
              <div class="rounded-[16px] bg-white p-4 border border-[#110E1B]/[0.07]"><div class="flex items-center gap-2 text-[#5E5B70]"><img src="/icons/etsy.svg" alt="" width="20" height="20" class="w-5 h-5 object-contain shrink-0" /><span>Etsy</span></div><div class="text-[18px] font-semibold text-[#110E1B] tabular-nums mt-1">$25.80</div><div class="text-[#86829A] text-[12px]">10.4% fee</div></div>
              <div class="rounded-[16px] bg-white p-4 border border-[#110E1B]/[0.07]"><div class="flex items-center gap-2 text-[#5E5B70]"><img src="/icons/amazon.svg" alt="" width="20" height="20" class="w-5 h-5 object-contain shrink-0" /><span>Amazon</span></div><div class="text-[18px] font-semibold text-[#110E1B] tabular-nums mt-1">$20.28</div><div class="text-[#86829A] text-[12px]">21.4% fee</div></div>
            </div>
          </div>
        </section>

        <section id="calculators" class="max-w-[1120px] mx-auto px-6 sm:px-10 pt-10 pb-16">
          <h2 class="text-[28px] sm:text-[32px] font-medium tracking-[-0.025em] text-[#110E1B]">All 13 seller calculators</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            ${staticCards
              .map(
                (c) => `<a href="${c.href}" class="group relative flex flex-col justify-between rounded-[20px] bg-white p-6 border border-[#110E1B]/[0.07]">
                  <div>
                    <div class="flex items-center justify-between">
                      <div class="flex h-8 w-8 items-center justify-center shrink-0">${c.icon}</div>
                      <span class="font-mono text-[11px] font-medium text-[#5E5B70]">${c.rate}</span>
                    </div>
                    <h3 class="mt-4 font-display text-[16px] font-semibold tracking-[-0.015em] text-[#110E1B]">${c.title}</h3>
                    <p class="mt-1.5 text-[13.5px] leading-[1.55] text-[#5E5B70] font-body">${c.desc}</p>
                  </div>
                  <div class="mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#110E1B]/75"><span>Open</span><span>&rarr;</span></div>
                </a>`
              )
              .join('')}
            <a href="/contact" class="lg:col-span-2 flex flex-col justify-between rounded-[20px] border border-dashed border-[#D5D0E8] bg-white/50 p-6">
              <div>
                <div class="flex items-center justify-between">
                  <div class="flex h-8 w-8 items-center justify-center shrink-0 text-[#6929EC]"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg></div>
                  <span class="font-mono text-[11px] font-medium text-[#5E5B70]">2026 Roadmap</span>
                </div>
                <h3 class="mt-4 font-display text-[16px] font-semibold tracking-[-0.015em] text-[#110E1B]">Request a seller calculator</h3>
                <p class="mt-1.5 text-[13.5px] leading-[1.55] text-[#5E5B70] font-body">Need another marketplace schedule, VAT country preset, or customs tariff formula added next? Let us know.</p>
              </div>
              <div class="mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#110E1B]/75"><span>Send request</span><span>&rarr;</span></div>
            </a>
          </div>
        </section>

        <section class="max-w-[1120px] mx-auto px-6 sm:px-10 pb-16">
          <div class="rounded-[16px] bg-white border border-[#110E1B]/[0.07] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[13px] font-body text-[#5E5B70]">
            <span>Audited 2026 CBP, EU IOSS, Etsy, Shopify, TikTok &amp; Amazon schedules · 100% local in-browser calculations.</span>
            <a href="/about" class="font-medium text-[#6929EC]">Methodology &amp; sources &rarr;</a>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateToolsDirectoryStaticContent(route) {
  return `
    <div class="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans antialiased">
      ${getPrerenderHeader('/tools')}

      <main class="w-full flex-1">
        <!-- Workbench Hero Banner -->
        <section class="w-full bg-workbench-dots border-b border-[var(--line)] relative py-12 lg:py-16 px-4 sm:px-6 lg:px-10 overflow-hidden">
          <div class="relative z-20 max-w-5xl mx-auto text-center flex flex-col items-center">
            <nav class="font-mono text-xs text-[var(--ink-3)] mb-4">
              <a href="/" class="hover:underline">Home</a> &gt; <span>All Tools Directory</span>
            </nav>
            <h1 class="font-display font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[54px] text-[var(--ink)] tracking-[-0.04em] leading-[1.0] [text-wrap:balance]">
              Universal Tools
              <span class="relative inline-block font-serif-italic font-normal tracking-normal px-1">
                Directory.
                <svg viewBox="0 0 220 16" fill="none" class="absolute -bottom-1 left-0 w-full h-3 sm:h-4 pointer-events-none" aria-hidden="true">
                  <path d="M4 11.5C58 4.5 148 3.5 216 10.5" stroke="#FFC21A" stroke-width="6" stroke-linecap="round" />
                </svg>
              </span>
            </h1>
            <p class="text-[var(--ink-2)] text-base sm:text-lg max-w-[62ch] mx-auto mt-4 font-normal leading-[1.55]">
              ${route.subtitle}
            </p>

            <!-- Executive 4-Stat Scorecard -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8 w-full max-w-4xl text-left">
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Total Utilities</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">${ALL_TOOLS_COUNT} Tools</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">Across 10 distinct digital suites</p>
              </div>
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Live Calculators</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">${ALL_TOOLS_COUNT} Live</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">100% verified math &amp; privacy tests</p>
              </div>
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Privacy Standard</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">100% Local</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">0 KB server storage or logging</p>
              </div>
              <div class="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <span class="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">Platform Presets</span>
                <div class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">2026 Live</div>
                <p class="text-[11px] text-[var(--ink-2)] mt-1">TikTok, Shopify, Etsy & Stripe</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 10 Curated Tool Suites Catalog -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--line)]">
            <div>
              <span class="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">10 CURATED WORKBENCH SUITES</span>
              <h2 class="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">Specialized Digital Suites</h2>
            </div>
            <span class="font-mono text-xs text-[var(--ink-2)]">${ALL_TOOLS_COUNT} In-Browser Utilities</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${CATEGORIES_DATA.map((cat, idx) => `
              <div class="p-6 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider">Suite #${String(idx + 1).padStart(2, '0')}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[10px] font-mono font-semibold text-[var(--ink)]">Client-Side Free</span>
                  </div>
                  <h3 class="font-display font-bold text-lg text-[var(--ink)] tracking-tight mb-2">
                    <a href="/category/${cat.slug}" class="hover:text-[#FFC21A] transition-colors">${cat.name}</a>
                  </h3>
                  <p class="text-xs text-[var(--ink-2)] leading-relaxed font-normal mb-4">${cat.desc}</p>
                </div>
                <div class="pt-4 border-t border-[var(--line)] flex items-center justify-between">
                  <a href="/category/${cat.slug}" class="font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#FFC21A] inline-flex items-center gap-1 transition-colors">
                    <span>Explore Suite</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Master Zero-Telemetry Architecture & Sandbox Engine -->
        <section class="max-w-[1440px] mx-auto px-4 sm:px-8 mt-16 pt-12 border-t border-[var(--line)] text-left">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Left 7 Columns: 3-Step Execution Model & Trust Guarantees -->
            <div class="lg:col-span-7 space-y-6">
              <div class="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#12B76A]">
                ZERO-TELEMETRY ARCHITECTURE • 100% IN-BROWSER EXECUTION
              </div>
              <h2 class="font-display font-bold text-3xl sm:text-4xl lg:text-[44px] text-[var(--ink)] tracking-[-0.035em] leading-[1.05]">
                Why Every Tool Runs <span class="font-serif-italic font-normal text-[var(--ink)]">Locally.</span>
              </h2>
              <p class="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed max-w-2xl">
                Your supplier quotes, confidential margins, and customer order metrics never touch remote servers. SwiftKitHub executes every arithmetic formula, PDF stream, and media converter strictly inside your device's browser memory sandbox.
              </p>
              <p class="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed max-w-2xl">
                Unlike conventional SaaS platforms that require server logins, store customer records, or track user activity across ad campaigns, SwiftKitHub enforces an air-gapped computational model. When you perform Break-Even ROAS simulations or calculate net margins, calculations occur dynamically through mathematical formulas evaluated strictly in JavaScript memory. This client-centric paradigm delivers instantaneous recalculations on every keystroke without latency or cloud server outages.
              </p>

              <!-- 3-Step Execution Workflow Cards -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div class="p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                  <div>
                    <div class="font-mono text-xs font-bold text-[#FFC21A] bg-[#111113] inline-block px-2.5 py-0.5 rounded-full mb-3">
                      01 OPEN
                    </div>
                    <h3 class="font-display font-bold text-base text-[var(--ink)] mb-1">
                      Hit ⌘K or Pick a Suite
                    </h3>
                    <p class="text-xs text-[var(--ink-2)] leading-relaxed">
                      Instant zero-latency launch across all ${ALL_TOOLS_COUNT} calculators with zero signup walls or forced accounts.
                    </p>
                  </div>
                </div>

                <div class="p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                  <div>
                    <div class="font-mono text-xs font-bold text-[#FFC21A] bg-[#111113] inline-block px-2.5 py-0.5 rounded-full mb-3">
                      02 INPUT
                    </div>
                    <h3 class="font-display font-bold text-base text-[var(--ink)] mb-1">
                      Model Unit Economics
                    </h3>
                    <p class="text-xs text-[var(--ink-2)] leading-relaxed">
                      Load pre-audited 2026 platform take-rates or enter custom landed COGS and ad CPA targets.
                    </p>
                  </div>
                </div>

                <div class="p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                  <div>
                    <div class="font-mono text-xs font-bold text-[#FFC21A] bg-[#111113] inline-block px-2.5 py-0.5 rounded-full mb-3">
                      03 AUDIT
                    </div>
                    <h3 class="font-display font-bold text-base text-[var(--ink)] mb-1">
                      Deterministic Output
                    </h3>
                    <p class="text-xs text-[var(--ink-2)] leading-relaxed">
                      Recalculates in under 16ms with 64-bit precision and exportable stateless URL permalinks.
                    </p>
                  </div>
                </div>
              </div>

              <!-- 3 Core Security Badges -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div class="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div class="font-mono text-xs font-bold text-[var(--ink)]">0 KB Cloud Storage</div>
                  <div class="text-[11px] text-[var(--ink-2)]">Air-gapped privacy</div>
                </div>
                <div class="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div class="font-mono text-xs font-bold text-[var(--ink)]">199 Math Tests</div>
                  <div class="text-[11px] text-[var(--ink-2)]">Audited formulas</div>
                </div>
                <div class="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div class="font-mono text-xs font-bold text-[var(--ink)]">Stateless Permalinks</div>
                  <div class="text-[11px] text-[var(--ink-2)]">1-Click scenario share</div>
                </div>
              </div>
            </div>

            <!-- Right 5 Columns: Browser Sandbox Inspector Terminal Card -->
            <div class="lg:col-span-5">
              <div class="rounded-[24px] bg-[#111113] text-white p-6 sm:p-7 border border-white/10 shadow-2xl">
                <div class="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                  <div class="font-mono text-xs font-bold uppercase tracking-wider text-[#FFC21A]">
                    BROWSER SANDBOX INSPECTOR
                  </div>
                  <span class="font-mono text-[10px] text-[#12B76A] font-bold bg-[#12B76A]/15 px-2.5 py-0.5 rounded-full border border-[#12B76A]/30">
                    ACTIVE
                  </span>
                </div>

                <div class="space-y-3 font-mono text-xs">
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Execution Engine</span>
                    <span class="text-[#FFC21A] font-bold text-right">V8 / WebAssembly Local</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Data Ingestion</span>
                    <span class="text-[#12B76A] font-bold text-right">0 KB Cloud Transmission</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Mathematical Precision</span>
                    <span class="text-white font-bold text-right">64-bit IEEE 754 Floating</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Platform Fee Presets</span>
                    <span class="text-[#FFC21A] font-bold text-right">2026 Merchant Terms</span>
                  </div>
                  <div class="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                    <span class="text-white/70">Client Privacy Audit</span>
                    <span class="text-[#12B76A] font-bold text-right">100% Air-Gapped Sandbox</span>
                  </div>
                </div>

                <div class="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                  <span>Latency: &lt; 16ms</span>
                  <span class="text-[#FFC21A] font-semibold">Zero-Log Architecture</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Frequently Asked Questions -->
        <section class="max-w-[1440px] mx-auto px-4 sm:px-8 mt-20 pt-12 border-t border-[var(--line)]">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div class="lg:col-span-5">
              <div class="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
                DOCUMENTATION &amp; DIRECTORY METHODOLOGY
              </div>
              <h2 class="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight mb-4">
                Frequently Asked <span class="font-serif-italic font-normal">Questions.</span>
              </h2>
              <p class="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed mb-6">
                Everything you need to know about our client-side sandboxing, 2026 marketplace take-rates, and shareable scenario permalinks across all ${ALL_TOOLS_COUNT} tools.
              </p>
              <a href="/ecommerce-formulas-guide" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] font-mono text-xs font-semibold text-[var(--ink)]">
                Read Complete E-Commerce Formulas Guide &rarr;
              </a>
            </div>

            <div class="lg:col-span-7 space-y-3">
              ${route.faqs.map(faq => `
                <div class="p-5 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                  <h3 class="font-display font-bold text-[var(--ink)] text-sm mb-2">${faq.question}</h3>
                  <p class="text-xs text-[var(--ink-2)] leading-relaxed font-normal">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Genuine Editorial SEO Foundation: Less Text, More Impact Cards -->
        <section class="max-w-[1440px] mx-auto px-4 sm:px-8 mt-16 pt-12 border-t border-[var(--line)] space-y-8">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <article class="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
              <div>
                <span class="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">ABOUT SWIFTKITHUB</span>
                <h3 class="font-display font-bold text-xl text-[var(--ink)] tracking-tight my-2">Why Operators Choose the SwiftKitHub Workbench</h3>
                <p class="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed mb-4">Engineering-led deterministic computation for DTC founders, media buyers, and creators. Also known as Swift Kit Hub or the SwiftKit suite.</p>
              </div>
              <div class="space-y-2.5 pt-3 border-t border-[var(--line)] font-mono text-xs">
                <div class="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <strong class="text-[var(--ink)] block">Exact Cent Reconciled</strong>
                  <span class="text-[11px] text-[var(--ink-2)]">Gateway fixed fees, referral tiers, affiliate rev-shares &amp; return drag</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <strong class="text-[var(--ink)] block">Zero Fluff Formulas</strong>
                  <span class="text-[11px] text-[var(--ink-2)]">No naive 1 ÷ Margin shortcuts; real landed economics</span>
                </div>
              </div>
            </article>

            <article class="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
              <div>
                <span class="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">US • UK • EU • CA • AU</span>
                <h3 class="font-display font-bold text-xl text-[var(--ink)] tracking-tight my-2">Regional 2026 Fee Schedules &amp; Multi-Currency Math</h3>
                <p class="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed mb-4">1-Click currency header toggle across USD ($), GBP (&pound;), EUR (&euro;), CAD (C$), and AUD (A$).</p>
              </div>
              <div class="space-y-2.5 pt-3 border-t border-[var(--line)] font-mono text-xs">
                <div class="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <strong class="text-[var(--ink)] block">US Marketplace Schedules</strong>
                  <span class="text-[11px] text-[var(--ink-2)]">TikTok Shop US 6.0% referral tier, Shopify Payments 2.9% + $0.30</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <strong class="text-[var(--ink)] block">UK &amp; EU VAT Isolation</strong>
                  <span class="text-[11px] text-[var(--ink-2)]">TikTok Shop UK 5–9%, 20% VAT net margin, Etsy regulatory fees</span>
                </div>
              </div>
            </article>

            <article class="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
              <div>
                <span class="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">199 UNIT TESTS PASS</span>
                <h3 class="font-display font-bold text-xl text-[var(--ink)] tracking-tight my-2">Built for Direct Tool Discovery &amp; Instant Permalinks</h3>
                <p class="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed mb-4">Permanent bookmarkable URLs with worked examples, reactive query-string state, and zero server round-trips.</p>
              </div>
              <div class="space-y-2.5 pt-3 border-t border-[var(--line)] font-mono text-xs">
                <div class="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <strong class="text-[var(--ink)] block">Sub-16ms Execution</strong>
                  <span class="text-[11px] text-[var(--ink-2)]">100% in-browser 64-bit IEEE 754 precision math</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <strong class="text-[var(--ink)] block">1-Click Shareable Links</strong>
                  <span class="text-[11px] text-[var(--ink-2)]">Stateless URL parameters preserve entire scenario state</span>
                </div>
              </div>
            </article>
          </div>

          <!-- Direct Calculator & Tool URL Directory -->
          <nav aria-label="Direct Calculator &amp; Suite Index" class="p-6 sm:p-8 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--line)]">
              <div>
                <span class="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">INDEXED CRAWLABLE PERMALINKS</span>
                <h3 class="font-display font-bold text-lg sm:text-xl text-[var(--ink)] tracking-tight">Direct Calculator &amp; Tool URL Directory</h3>
                <p class="text-xs text-[var(--ink-2)] mt-0.5">Direct permalinks to source-verified 2026 seller fee, tariff, and profit calculators.</p>
              </div>
              <a href="/category/ecommerce-shopify-calculators" class="font-mono text-xs font-semibold text-[var(--ink)] px-3.5 py-2 rounded-full bg-[var(--surface-2)] border border-[var(--line)]">E-Commerce Seller Suite &rarr;</a>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
              <div>
                <div class="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)] mb-3 pb-2 border-b border-[var(--line)] flex justify-between"><span>ROAS &amp; Ad Profit</span><span>01</span></div>
                <ul class="space-y-2">
                  <li><a href="/break-even-roas-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Break-Even ROAS Calculator</a></li>
                  <li><a href="/roas-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">ROAS &amp; Ad Profit Calculator</a></li>
                  <li><a href="/meta-ads-profit-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Meta Ads Profit &amp; CPA</a></li>
                  <li><a href="/ltv-cac-ratio-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">LTV : CAC Ratio Calculator</a></li>
                  <li><a href="/dropshipping-profit-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Dropshipping Profit Margin</a></li>
                </ul>
              </div>

              <div>
                <div class="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)] mb-3 pb-2 border-b border-[var(--line)] flex justify-between"><span>Marketplace Fees</span><span>02</span></div>
                <ul class="space-y-2">
                  <li><a href="/tiktok-shop-fee-calculator-us" class="text-[var(--ink-2)] hover:text-[var(--ink)]">TikTok Shop US Fee Calculator</a></li>
                  <li><a href="/tiktok-shop-fee-calculator-uk" class="text-[var(--ink-2)] hover:text-[var(--ink)]">TikTok Shop UK Commission</a></li>
                  <li><a href="/etsy-fee-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Etsy Seller Fee &amp; Offsite Ads</a></li>
                  <li><a href="/amazon-fba-low-inventory-fee-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Amazon FBA Low-Inventory Fee</a></li>
                  <li><a href="/compare-platform-fees" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Compare 2026 Platform Fees</a></li>
                </ul>
              </div>

              <div>
                <div class="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)] mb-3 pb-2 border-b border-[var(--line)] flex justify-between"><span>Payment Gateways</span><span>03</span></div>
                <ul class="space-y-2">
                  <li><a href="/shopify-fee-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Shopify Payments Fee Calculator</a></li>
                  <li><a href="/stripe-fee-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Stripe Fee &amp; Net-to-Gross</a></li>
                  <li><a href="/paypal-fee-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">PayPal Merchant Fee Calculator</a></li>
                  <li><a href="/stripe-vs-lemon-squeezy-vs-polar-mor" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Stripe vs Lemon Squeezy vs Polar</a></li>
                  <li><a href="/product-margin-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Product Margin &amp; Markup</a></li>
                </ul>
              </div>

              <div>
                <div class="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)] mb-3 pb-2 border-b border-[var(--line)] flex justify-between"><span>Tariffs &amp; Seller Suites</span><span>04</span></div>
                <ul class="space-y-2">
                  <li><a href="/us-cbp-de-minimis-800-suspension-calculator" class="text-[var(--ink-2)] hover:text-[var(--ink)]">US CBP De Minimis ($800) Tariff</a></li>
                  <li><a href="/eu-3-euro-low-value-parcel-duty-ioss" class="text-[var(--ink-2)] hover:text-[var(--ink)]">EU €3 Parcel &amp; IOSS Duty</a></li>
                  <li><a href="/apparel-textiles-hts-61-62-landed-cost" class="text-[var(--ink-2)] hover:text-[var(--ink)]">Apparel &amp; Textiles HTS Cost</a></li>
                  <li><a href="/category/ecommerce-shopify-calculators" class="text-[var(--ink-2)] hover:text-[var(--ink)]">E-Commerce &amp; Shopify Hub</a></li>
                  <li><a href="/ecommerce-formulas-guide" class="text-[var(--ink-2)] hover:text-[var(--ink)]">E-Commerce Formulas Guide</a></li>
                </ul>
              </div>
            </div>
          </nav>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function getPrerenderWorkbench(route, parentCat, toolTitle, catSlug) {
  const isPdf = catSlug === 'pdf-document-tools' || route.slug.includes('pdf');
  const isImage = (catSlug === 'image-media-tools' || route.slug.includes('image') || route.slug.includes('webp') || route.slug.includes('jpg') || route.slug.includes('png') || route.slug.includes('steganography') || route.slug.includes('heic')) && !route.slug.includes('background-remover');
  const isCsvAuditor = route.slug === 'payout-statement-auditor';
  const isBreakEvenRoas = route.slug === 'break-even-roas-calculator';
  const isProductMargin = route.slug === 'product-margin-calculator';
  const isAmazonFba = route.slug === 'amazon-fba-low-inventory-fee-calculator';
  const isBackgroundRemover = route.slug === 'background-remover';
  const isWhisper = route.slug === 'whisper-transcriber';
  const isThermalLabel = route.slug === 'thermal-label-barcode-studio';
  const isEuGpsr = route.slug === 'eu-gpsr-label-generator';
  const isC2pa = route.slug === 'c2pa-ai-credentials-inspector';
  const isWhatsApp = route.slug === 'whatsapp-chat-viewer-pdf-export';
  const isAtsResume = route.slug === 'ats-resume-parser-debugger';
  const isSocialOrVideo = catSlug === 'social-media-utilities' || route.slug.includes('safe-zone') || route.slug.includes('thumbnail') || route.slug.includes('engagement') || route.slug.includes('aspect-ratio');
  const isDevOrCode = catSlug === 'developer-utilities' || route.slug.includes('regex') || route.slug.includes('rem') || route.slug.includes('token') || route.slug.includes('tailwind') || route.slug.includes('timestamp') || route.slug.includes('json') || route.slug.includes('base64') || route.slug.includes('jwt') || route.slug.includes('uuid') || route.slug.includes('shadow') || route.slug.includes('gradient');
  const isTextTool = catSlug === 'text-writing-utilities' || route.slug.includes('case-converter') || route.slug.includes('word-counter') || route.slug.includes('diff') || route.slug.includes('duplicate') || route.slug.includes('whitespace') || route.slug.includes('lorem') || route.slug.includes('slug') || route.slug.includes('caption');
  const isSeoTool = catSlug === 'seo-website-tools' || route.slug.includes('serp') || route.slug.includes('open-graph') || route.slug.includes('meta-tag') || route.slug.includes('sitemap') || route.slug.includes('robots') || route.slug.includes('website-status');

  if (isBreakEvenRoas) {
    return `
      <!-- Break-Even ROAS Studio Workbench -->
      <section aria-label="Break-Even ROAS Studio Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-[#110E1B] text-[18px]">Order Economics &amp; Ad Budget</span>
                </div>
                <span class="text-[12px] font-semibold text-[#6929EC]">Preset: Shopify DTC</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Retail Selling Price (AOV)</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 55.00
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Current Target CPA</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 15.00
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Product Cost (COGS)</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 14.00
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Shipping &amp; Packaging</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 5.50
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[12px] text-[#5E5B70]">
              <span>Pre-Ad Contribution: <strong class="text-[#110E1B] font-bold">$33.60</strong> (61.1%)</span>
              <span class="font-semibold text-[#6929EC]">Processing Fee: $1.90</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-[#6929EC] text-white rounded-[20px] border border-[#5B1FD6] shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] p-6 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-white/20">
                <span class="text-[13px] font-semibold text-white tracking-wide">ROAS Floor &amp; Ad Stop-Loss</span>
                <span class="text-[11px] font-medium text-white/80">Scale Zone</span>
              </div>

              <div class="mt-5 pb-5 border-b border-white/20">
                <span class="text-[13px] font-medium text-white/80 block">Break-Even ROAS Floor</span>
                <div class="text-[44px] sm:text-[48px] font-bold text-white tracking-tight mt-1 font-display leading-none">1.64x</div>
                <div class="text-[12px] text-white/75 font-medium mt-1">Minimum ad return needed to avoid losing money after COGS &amp; fees</div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Max Ad CPA</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">$33.60</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">Kill floor</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Net Profit</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">+$18.61</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">33.8% margin</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Target ROAS</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">2.43x</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">@20% goal</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">True POAS</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">2.24x</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">Accretive</span>
                </div>
              </div>

              <div class="mt-4 pt-2 border-t border-white/15 divide-y divide-white/15 text-[13px]">
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Kill-Point Stop-Loss</span>
                  <span class="font-bold text-white text-right tabular-nums">Pause ad if CPA &gt; $33.60</span>
                </div>
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Current Media ROAS</span>
                  <span class="font-bold text-white text-right tabular-nums">3.67x ($55.00 / $15.00)</span>
                </div>
              </div>
            </div>

            <div class="pt-4 mt-4 border-t border-white/20 flex items-center justify-between">
              <span class="text-[12px] font-medium text-white/80">Media Buying Brief</span>
              <span class="text-[12px] font-bold text-white underline">Export Plan &rarr;</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isProductMargin) {
    return `
      <!-- Product Margin & Markup Studio Workbench -->
      <section aria-label="Product Margin Studio Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-[#110E1B] text-[18px]">Pricing &amp; Margin Studio</span>
                </div>
                <span class="text-[12px] font-semibold text-[#6929EC]">Preset: DTC Apparel</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Product Cost (COGS)</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 35.00
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Selling Price (Retail)</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 85.00
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Customer Shipping</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 5.50
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Packaging &amp; Inserts</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 1.50
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[12px] text-[#5E5B70]">
              <span>Gross Profit Spread: <strong class="text-[#110E1B] font-bold">$50.00</strong> (58.8%)</span>
              <span class="font-semibold text-[#6929EC]">Total Deductions: $27.77</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-[#6929EC] text-white rounded-[20px] border border-[#5B1FD6] shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] p-6 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-white/20">
                <span class="text-[13px] font-semibold text-white tracking-wide">Take-Home Profit &amp; Margin</span>
                <span class="text-[11px] font-medium text-white/80">Healthy Margin</span>
              </div>

              <div class="mt-5 pb-5 border-b border-white/20">
                <span class="text-[13px] font-medium text-white/80 block">Net Cash Profit / Unit</span>
                <div class="text-[44px] sm:text-[48px] font-bold text-white tracking-tight mt-1 font-display leading-none">+$22.23</div>
                <div class="text-[12px] text-white/75 font-medium mt-1">26.2% net margin &bull; 2.43x cost multiplier</div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Retail Price</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">$85.00</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">2.43x basis</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Gross Margin</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">58.8%</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">$50.00 gross</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Applied Markup</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">142.9%</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">On cost basis</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium truncate">Break-Even</span>
                  <div class="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">158u</div>
                  <span class="block text-[11px] text-white/60 mt-0.5 truncate">Amortize fixed</span>
                </div>
              </div>

              <div class="mt-4 pt-2 border-t border-white/15 divide-y divide-white/15 text-[13px]">
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Gross Profit Spread</span>
                  <span class="font-bold text-white text-right tabular-nums">$50.00 (58.8%)</span>
                </div>
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Variable Logistics &amp; Gateway</span>
                  <span class="font-bold text-white text-right tabular-nums">-$9.77</span>
                </div>
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Target Ad CPA Marketing</span>
                  <span class="font-bold text-white text-right tabular-nums">-$18.00 / order</span>
                </div>
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Monthly Operating Cashflow</span>
                  <span class="font-bold text-white text-right tabular-nums">+$6,669.00 (@ 300 units)</span>
                </div>
              </div>
            </div>

            <div class="pt-4 mt-4 border-t border-white/20 flex items-center justify-between">
              <span class="text-[12px] font-medium text-white/80">Pricing &amp; Margin Audit</span>
              <span class="text-[12px] font-bold text-white underline">Export Plan &rarr;</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isAmazonFba) {
    return `
      <!-- Amazon FBA Studio Workbench -->
      <section aria-label="Amazon FBA Studio Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-[#110E1B] text-[18px]">FBA Inventory &amp; Inbound Parameters</span>
                </div>
                <span class="text-[12px] font-semibold text-[#6929EC]">Preset: Severe (&lt;14d)</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Monthly Units Sold</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    500 units
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Selling Price ($)</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    $ 29.99
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Historical Days of Supply</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    &lt; 14 Days ($0.97 / u drag)
                  </div>
                </div>
                <div class="space-y-1">
                  <label class="block text-[13px] font-bold text-[#110E1B]">Inbound Placement Strategy</label>
                  <div class="h-[46px] rounded-[10px] bg-[#FAF9FD] border border-[#DCD8EC] px-3.5 flex items-center font-mono font-bold text-[#110E1B] text-[15px]">
                    Single Destination (+$0.42 / u)
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[12px] text-[#5E5B70]">
              <span>Amazon FBA Size Tier: <strong class="text-[#110E1B] font-bold">Large Standard (&lt;3 lbs)</strong></span>
              <span class="font-semibold text-[#6929EC]">Base Pick &amp; Pack: $3.75</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-[#6929EC] text-white rounded-[20px] border border-[#5B1FD6] shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] p-6 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-white/20">
                <span class="text-[13px] font-semibold text-white/90">2026 Amazon Fee Drag &amp; Surcharge Audit</span>
                <span class="text-[11px] font-mono bg-white/10 px-2 py-0.5 rounded text-white font-medium">Monthly store</span>
              </div>

              <div class="mt-4">
                <span class="block text-[12px] font-medium text-white/80 uppercase tracking-wider">Total Avoidable Surcharges</span>
                <div class="font-display text-[44px] font-bold text-white tabular-nums tracking-tight mt-1 leading-none">
                  +$695.00<span class="text-[20px] font-medium text-white/70 ml-1">/mo</span>
                </div>
                <div class="text-[12px] text-white/80 mt-1.5">
                  +$8,340.00/yr impact • 4.6% margin drag
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 mt-4 border-t border-white/15 text-[12px]">
                <div>
                  <span class="text-white/70 block text-[11px]">Low-Inventory</span>
                  <span class="font-bold text-white text-[16px] block tabular-nums">$0.97</span>
                  <span class="text-white/60 text-[10.5px]">/unit</span>
                </div>
                <div>
                  <span class="text-white/70 block text-[11px]">Inbound Split</span>
                  <span class="font-bold text-white text-[16px] block tabular-nums">$0.42</span>
                  <span class="text-white/60 text-[10.5px]">/unit</span>
                </div>
                <div>
                  <span class="text-white/70 block text-[11px]">Base Pick &amp; Pack</span>
                  <span class="font-bold text-white text-[16px] block tabular-nums">$3.75</span>
                  <span class="text-white/60 text-[10.5px]">Standard</span>
                </div>
                <div>
                  <span class="text-white/70 block text-[11px]">Total FBA Fee</span>
                  <span class="font-bold text-white text-[16px] block tabular-nums">$5.14</span>
                  <span class="text-white/60 text-[10.5px]">Per unit</span>
                </div>
              </div>

              <div class="mt-4 pt-3 border-t border-white/15 divide-y divide-white/15 text-[12.5px]">
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Reorder Target Buffer</span>
                  <span class="font-bold text-white text-right tabular-nums">+584 units (Saves $485/mo)</span>
                </div>
                <div class="py-2.5 flex items-center justify-between">
                  <span class="text-white/80 font-medium">Optimized Inbound (4+ Splits)</span>
                  <span class="font-bold text-white text-right tabular-nums">Waives $210/mo</span>
                </div>
              </div>
            </div>

            <div class="pt-4 mt-4 border-t border-white/20 flex items-center justify-between">
              <span class="text-[12px] font-medium text-white/80">Amazon FBA Audit</span>
              <span class="text-[12px] font-bold text-white underline">Copy Audit Summary &rarr;</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isCsvAuditor) {
    return `
      <!-- CSV Payout Statement Auditor Studio Workbench -->
      <section aria-label="CSV Statement Auditor Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 flex flex-col gap-4 text-left font-sans">
            <div class="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
              <div class="flex items-center gap-2.5">
                <span class="font-bold text-[#110E1B] text-[18px]">Payout Statement &amp; CSV Ingestion</span>
              </div>
              <span class="text-[12px] font-semibold text-[#6929EC]">In-Browser V8 Engine</span>
            </div>

            <div class="rounded-[16px] border-2 border-dashed border-[#DCD8EC] bg-[#FAF9FD] p-6 sm:p-7 text-center">
              <div class="text-[#6929EC] mx-auto mb-2 font-bold text-lg">↑</div>
              <h3 class="font-bold text-[#110E1B] text-[15px] mb-1">Drop Monthly Payout Statement CSV</h3>
              <p class="text-[#5E5B70] text-[12px] max-w-sm mx-auto mb-3">
                Supports TikTok Shop Settlement, Shopify Payments, Stripe Balance &amp; Etsy Statement files.
              </p>
              <div class="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#6929EC] text-white font-bold text-xs shadow-xs">
                <span>Select Statement CSV</span>
              </div>
            </div>

            <div class="pt-2 border-t border-[#DCD8EC] flex items-center justify-between text-[11.5px] text-[#5E5B70]">
              <span class="text-[#6929EC] font-semibold">100% In-Browser Memory Parsing</span>
              <span>Zero Server Uploads</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-[#6929EC] text-white rounded-[20px] border border-[#5B1FD6] shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] p-6 sm:p-7 flex flex-col justify-between text-left font-sans">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-white/20">
                <span class="text-[13px] font-semibold text-white">Reconciled Cash &amp; Fee Leak Audit</span>
                <span class="text-[11px] font-medium text-white/80">Audit Ready</span>
              </div>

              <div class="mt-5 pb-5 border-b border-white/20">
                <span class="text-[13px] font-medium text-white/80 block">Total Reconciled Net Cash in Bank</span>
                <div class="text-[44px] font-bold text-white tracking-tight mt-1 font-display leading-none">$1,894.20</div>
                <div class="text-[12px] text-white/75 font-medium mt-1">28.4% net margin • 142 orders analyzed</div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/15">
                <div>
                  <span class="block text-[11px] text-white/70 font-medium">Customer GMV</span>
                  <div class="text-[18px] font-bold text-white tabular-nums mt-0.5">$6,670.00</div>
                  <span class="block text-[11px] text-white/60 mt-0.5">Gross sales</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium">Platform Cut</span>
                  <div class="text-[18px] font-bold text-white tabular-nums mt-0.5">-$984.50</div>
                  <span class="block text-[11px] text-white/60 mt-0.5">14.8% take rate</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium">COGS &amp; Ship</span>
                  <div class="text-[18px] font-bold text-white tabular-nums mt-0.5">-$2,410.00</div>
                  <span class="block text-[11px] text-white/60 mt-0.5">Fulfillment</span>
                </div>
                <div>
                  <span class="block text-[11px] text-white/70 font-medium">Underwater</span>
                  <div class="text-[18px] font-bold text-white tabular-nums mt-0.5">19 orders</div>
                  <span class="block text-[11px] text-white/60 mt-0.5">-$248.10 loss</span>
                </div>
              </div>
            </div>

            <div class="pt-4 mt-4 border-t border-white/20 flex items-center justify-between">
              <span class="text-[12px] font-medium text-white/80">Forensic Order Ledger</span>
              <span class="text-[12px] font-bold text-white underline">View Breakdown &rarr;</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isDevOrCode) {
    return `
      <!-- Developer Code & Utility Workbench Shell -->
      <section aria-label="Developer Utility Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-6 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3 text-left font-sans">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Input Specification / Buffer</span>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">Deterministic</span>
            </div>
            <div class="min-h-[220px] rounded-xl bg-[#1E1E20] text-slate-200 p-4 font-mono text-xs leading-relaxed flex flex-col justify-between">
              <div>
                <span class="text-slate-500">// Enter payload or configure parameters</span><br/>
                <span class="text-amber-400">const</span> config = {<br/>
                &nbsp;&nbsp;standard: <span class="text-emerald-400">"2026-RFC"</span>,<br/>
                &nbsp;&nbsp;execution: <span class="text-emerald-400">"100% Client-Side"</span>,<br/>
                &nbsp;&nbsp;telemetry: <span class="text-rose-400">false</span><br/>
                };
              </div>
              <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>UTF-8 In-Memory Heap</span>
                <span>0 KB Network Traffic</span>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">Sub-16ms V8 Processing</span>
              <span>Zero Server Transmission</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3 text-left font-sans">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Formatted Output &amp; Results</span>
              <span class="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Valid</span>
            </div>
            <div class="min-h-[220px] rounded-xl bg-slate-50 border border-slate-200/90 p-4 font-mono text-xs leading-relaxed text-slate-800 flex flex-col justify-between">
              <div>
                <span class="text-slate-400">// Deterministic execution output</span><br/>
                <span class="text-brand-700 font-bold">${toolTitle}</span> &bull; 2026 Conformance Verified<br/>
                <span class="text-emerald-700 font-semibold">&bull; Status: OK</span> (Evaluated in 0.4ms)
              </div>
              <div class="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-900 shadow-2xs">
                  <span>Copy Formatted Output</span>
                </span>
                <span class="text-[11px] text-slate-500">1-Click Clipboard</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isSocialOrVideo) {
    return `
      <!-- Short-Form Vertical Video Safe Zone & Creator Workbench -->
      <section aria-label="Social Video Safe Zone Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Overlay Controls</span>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">9:16 Vertical</span>
            </div>
            <div class="space-y-3">
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <strong class="block text-slate-900 mb-1">Canvas Resolution</strong>
                <span class="text-slate-600 font-mono">1080 &times; 1920 pixels (Full HD 9:16)</span>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <strong class="block text-slate-900">Protected UI Clear Margins</strong>
                <div class="flex justify-between text-slate-600"><span>Right Action Rail:</span><span class="font-mono font-bold">120px</span></div>
                <div class="flex justify-between text-slate-600"><span>Bottom Caption:</span><span class="font-mono font-bold">340px</span></div>
                <div class="flex justify-between text-slate-600"><span>Top Navigation:</span><span class="font-mono font-bold">140px</span></div>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">100% In-Browser Preview</span>
              <span>Zero Upload Lag</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col items-center justify-center">
          <div class="w-full max-w-[340px] aspect-[9/16] rounded-[36px] bg-[#111113] border-4 border-slate-800 shadow-2xl relative p-4 flex flex-col justify-between overflow-hidden text-white font-sans text-xs">
            <!-- Simulated Top UI -->
            <div class="flex items-center justify-between text-[11px] text-white/70 pt-2 px-2 border-b border-white/10 pb-2">
              <span>Following</span>
              <span class="font-bold text-white border-b-2 border-white pb-0.5">For You</span>
              <span>Search</span>
            </div>
            <!-- Center Safe Zone Box -->
            <div class="border-2 border-dashed border-emerald-400/80 rounded-2xl bg-emerald-500/10 p-4 text-center my-auto flex flex-col items-center justify-center min-h-[220px]">
              <span class="inline-block px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 font-bold text-[10px] uppercase mb-2">Safe Title Sweet Spot</span>
              <p class="text-white font-medium text-xs max-w-[200px]">Keep all titles, hooks, subtitles, and face action inside this green dashed boundary.</p>
            </div>
            <!-- Simulated Right Rail & Bottom UI -->
            <div class="space-y-2">
              <div class="flex justify-between items-end">
                <div class="max-w-[190px] text-[11px] space-y-1">
                  <span class="font-bold block text-white">@brand_handle</span>
                  <p class="text-white/80 text-[10px] leading-tight">Engage viewers before bottom caption truncation kicks in...</p>
                </div>
                <div class="flex flex-col gap-2 items-center text-[10px] text-white/80">
                  <span class="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">&hearts;</span>
                  <span class="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">&hellip;</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isTextTool) {
    return `
      <!-- Text & Writing Utility Workbench Shell -->
      <section aria-label="Text Writing Utility Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-6 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3 text-left font-sans">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Input Text Buffer</span>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">Client RAM</span>
            </div>
            <div class="min-h-[220px] rounded-xl bg-slate-50 border border-slate-200 p-4 font-sans text-xs leading-relaxed text-slate-700 flex flex-col justify-between">
              <div>
                Type or paste text directly into this editor. All case conversions, diffs, word counts, and cleaning routines execute 100% locally in your browser memory.
              </div>
              <div class="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Words: 24</span>
                <span>Characters: 168</span>
                <span>Reading Time: 6s</span>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">100% In-Browser Memory</span>
              <span>Zero Cloud Logs</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3 text-left font-sans">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Converted Output Buffer</span>
              <span class="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Instant</span>
            </div>
            <div class="min-h-[220px] rounded-xl bg-slate-50 border border-slate-200 p-4 font-sans text-xs leading-relaxed text-slate-800 flex flex-col justify-between">
              <div>
                TYPE OR PASTE TEXT DIRECTLY INTO THIS EDITOR. ALL CASE CONVERSIONS, DIFFS, WORD COUNTS, AND CLEANING ROUTINES EXECUTE 100% LOCALLY IN YOUR BROWSER MEMORY.
              </div>
              <div class="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-900 shadow-2xs">
                  <span>Copy Converted Text</span>
                </span>
                <span class="text-[11px] text-slate-500">1-Click Clipboard</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isSeoTool) {
    return `
      <!-- SEO & SERP Snippet Preview Workbench -->
      <section aria-label="SEO Preview Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3.5 text-left font-sans">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Metadata Inputs</span>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">Pixel Metered</span>
            </div>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Target Page Title (Max 600px)</label>
                <div class="h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center text-slate-800 font-medium">
                  ${toolTitle} — 2026 Reference &amp; Specifications
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Meta Description (Max 960px)</label>
                <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  ${route.metaDescription}
                </div>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">Google SERP Pixel Conformance</span>
              <span>Zero Truncation</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Google Search Results Preview (Desktop &amp; Mobile)</span>
              <span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Optimal Pixel Width</span>
            </div>
            <div class="p-4 sm:p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1.5 font-sans">
              <div class="flex items-center gap-2 text-xs text-slate-700">
                <span class="w-4 h-4 rounded-full bg-amber-400 text-slate-900 font-bold flex items-center justify-center text-[10px]">S</span>
                <span>swiftkithub.com</span>
                <span class="text-slate-400">&rsaquo;</span>
                <span class="text-slate-500">${route.slug}</span>
              </div>
              <h4 class="text-base sm:text-lg text-[#1a0dab] font-medium hover:underline cursor-pointer leading-tight">
                ${toolTitle} — 2026 Reference &amp; Specifications
              </h4>
              <p class="text-xs sm:text-sm text-[#4d5156] leading-relaxed">
                ${route.metaDescription}
              </p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isThermalLabel) {
    return `
      <!-- Thermal Label & Barcode Studio Workbench -->
      <section aria-label="Thermal Label Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3 text-left font-sans">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Thermal Printer Parameters</span>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">203 DPI Native</span>
            </div>
            <div class="space-y-2.5 text-xs text-slate-700">
              <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <strong>Label Size:</strong> 4 &times; 6 inches (101.6 &times; 152.4 mm)
              </div>
              <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <strong>Symbology:</strong> Code 128 / UPC-A / Amazon FNSKU
              </div>
              <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <strong>Output Format:</strong> 1-Bit Monochrome Raster &amp; Zebra ZPL
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">Direct Driverless Printing</span>
              <span>Zero Cloud Uploads</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col items-center justify-center">
          <div class="w-full max-w-[280px] aspect-[4/6] bg-white border-2 border-slate-300 rounded-xl shadow-lg p-5 flex flex-col justify-between text-left font-sans">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">PRIORITY SHIPPING</span>
              <h4 class="font-bold text-sm text-slate-900 mt-1">SWIFTKITHUB LOGISTICS</h4>
              <p class="text-[10px] text-slate-500">TRACKING: 1Z9999999999999999</p>
            </div>
            <div class="my-auto py-4 text-center">
              <div class="h-16 bg-slate-900 mx-auto flex items-center justify-center text-white text-[10px] font-mono tracking-widest">
                |||| | ||||| || |||||| | ||||| ||||
              </div>
              <span class="text-[10px] font-mono text-slate-700 mt-1 block">X003ABC123 - FNSKU</span>
            </div>
            <div class="border-t border-slate-200 pt-2 flex justify-between text-[10px] text-slate-600">
              <span>WEIGHT: 1.2 LBS</span>
              <span>ZONE 4</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isBackgroundRemover) {
    return `
      <!-- In-Browser Background Remover Workbench -->
      <section aria-label="Background Remover Studio Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-6 sm:p-8 text-center">
              <div class="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 shadow-2xs">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </div>
              <h3 class="font-bold text-[#1D1D1F] text-base mb-1">Batch Cutout Studio</h3>
              <p class="text-[#6E6E73] text-xs max-w-xs mx-auto mb-4">
                Drop up to 50 product photos. Removes backgrounds via local WebGPU with zero cloud uploads.
              </p>
              <div class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 text-white font-semibold text-xs shadow-xs">
                <span>Select Photos to Cutout</span>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">WebGPU Local AI Processing</span>
              <span>Zero Cloud Uploads</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100">
              <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Live Canvas Output</span>
              <span class="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">Amazon #FFF / PNG Alpha</span>
            </div>
            <div class="min-h-[260px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center p-8 text-center">
              <div class="text-slate-400 text-xs">
                Select an image on the left to preview transparent cutouts and Amazon white canvas.
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isPdf) {
    return `
      <!-- Primary Interactive Workbench Shell (Zero-Layout-Shift Pre-render) -->
      <section aria-label="Calculator Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-8 sm:p-12 text-center">
              <div class="w-16 h-16 rounded-2xl bg-blue-50 text-[#0071E3] flex items-center justify-center mx-auto mb-4 shadow-2xs">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              </div>
              <h3 class="font-bold text-[#1D1D1F] text-base sm:text-lg mb-1.5">${toolTitle} Studio</h3>
              <p class="text-[#6E6E73] text-xs sm:text-sm max-w-sm mx-auto mb-6">
                ${route.subtitle || '100% private and processed locally in browser memory with zero cloud uploads.'}
              </p>
              <div class="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0071E3] text-white font-semibold text-xs sm:text-sm shadow-xs">
                <span>Choose PDF Document</span>
              </div>
              <div class="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-2 gap-3 text-left">
                <div>
                  <strong class="block text-xs font-semibold text-[#1D1D1F]">Air-Gapped Privacy</strong>
                  <span class="text-[11px] text-[#86868B]">100% in-browser memory</span>
                </div>
                <div>
                  <strong class="block text-xs font-semibold text-[#1D1D1F]">Vector-Grade Quality</strong>
                  <span class="text-[11px] text-[#86868B]">Zero quality loss</span>
                </div>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">Air-Gapped Client-Side Processing</span>
              <span>Zero Cloud Uploads</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="min-h-[440px] sm:min-h-[560px] rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center p-8 text-center">
              <div class="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-400 mb-4">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
              </div>
              <h4 class="font-semibold text-sm sm:text-base text-[#1D1D1F] mb-1">No Document Loaded</h4>
              <p class="text-xs sm:text-sm text-[#6E6E73] max-w-sm mb-6">Select a PDF file using the studio panel on the left to activate editing tools and live document canvas.</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (isImage) {
    return `
      <!-- Primary Interactive Workbench Shell (Zero-Layout-Shift Pre-render) -->
      <section aria-label="Calculator Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-8 sm:p-12 text-center">
              <div class="w-16 h-16 rounded-2xl bg-blue-50 text-[#0071E3] flex items-center justify-center mx-auto mb-4 shadow-2xs">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </div>
              <h3 class="font-bold text-[#1D1D1F] text-base sm:text-lg mb-1.5">${toolTitle}</h3>
              <p class="text-[#6E6E73] text-xs sm:text-sm max-w-sm mx-auto mb-6">
                ${route.subtitle || 'Fast, client-side image processing in browser memory.'}
              </p>
              <div class="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0071E3] text-white font-semibold text-xs sm:text-sm shadow-xs">
                <span>Choose Image File</span>
              </div>
            </div>
            <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
              <span class="text-emerald-700 font-medium">100% In-Browser Memory</span>
              <span>Zero Cloud Uploads</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
            <div class="min-h-[440px] sm:min-h-[560px] rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center p-8 text-center">
              <div class="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-400 mb-4">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              </div>
              <h4 class="font-semibold text-sm sm:text-base text-[#1D1D1F] mb-1">No Image Selected</h4>
              <p class="text-xs sm:text-sm text-[#6E6E73] max-w-sm mb-6">Select an image to preview compression metrics, adjust formats, or download optimized assets.</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // Default: Financial, Marketing, & Everyday Calculators
  return `
    <!-- Primary Interactive Workbench Shell (Zero-Layout-Shift Pre-render) -->
    <section aria-label="Calculator Workbench" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div class="lg:col-span-5 flex flex-col">
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Input Parameters</span>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">2026 Verified</span>
          </div>
          <div class="space-y-3.5">
            <div>
              <label class="block text-xs font-semibold text-[#1D1D1F] mb-1">Primary Value / Unit Price</label>
              <div class="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono font-medium text-[#1D1D1F] flex items-center">
                $ 50.00
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#1D1D1F] mb-1">Unit COGS / Cost Basis</label>
              <div class="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono font-medium text-[#1D1D1F] flex items-center">
                $ 15.00
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-[#1D1D1F] mb-1">Platform Processing &amp; Gateway Fee</label>
              <div class="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono font-medium text-[#1D1D1F] flex items-center justify-between">
                <span>Standard Platform Schedule</span>
                <span class="text-xs text-slate-500 font-bold">2.9% + $0.30</span>
              </div>
            </div>
          </div>
          <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
            <span class="text-emerald-700 font-medium">Deterministic In-Browser Math</span>
            <span>Real-Time Reactivity</span>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 flex flex-col">
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <span class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">Live Intelligence Output</span>
            <span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Optimal Range</span>
          </div>
          <div class="grid grid-cols-2 gap-3 mb-2">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span class="text-[11px] font-medium text-[#6E6E73] block mb-1">Target Benchmark Floor</span>
              <span class="text-2xl font-bold font-mono text-[#1D1D1F]">1.49x</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span class="text-[11px] font-medium text-[#6E6E73] block mb-1">Net Margin Take-Home</span>
              <span class="text-2xl font-bold font-mono text-emerald-600">+67.0%</span>
            </div>
          </div>
          <div class="p-4 rounded-xl bg-[#111113] text-white flex items-center justify-between">
            <div>
              <span class="text-[10px] uppercase font-mono tracking-wider text-[#8C8A83] block">Max Customer Acquisition Ceiling</span>
              <span class="text-xl font-bold font-mono text-[#FFC21A]">$33.50</span>
            </div>
            <span class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 text-white">Full Analysis</span>
          </div>
        </div>
      </div>
    </section>
  `;
}

function generateCalculatorStaticContent(route, allRoutes) {
  // Locate tool in CENTRAL_REGISTRY_TOOLS
  const toolObj = CENTRAL_REGISTRY_TOOLS.find((t) => t.slug === route.slug || t.path === route.path) || route;
  const parentCat = CATEGORIES_FULL.find(
    (c) => c.slug === toolObj.categorySlug || c.tools.some((t) => t.slug === route.slug)
  );
  const catSlug = parentCat?.slug || toolObj.categorySlug || route.categorySlug || '';
  const catName = parentCat?.name || toolObj.categoryName || 'Calculators';

  const isMarketingTool = catSlug === 'marketing-advertising-calculators';
  const isCommerceTool = catSlug === 'ecommerce-shopify-calculators';
  const isPdfTool = catSlug === 'pdf-document-tools';
  const isImageTool = catSlug === 'image-media-tools';
  const isDevTool = catSlug === 'developer-utilities';
  const isSeoTool = catSlug === 'seo-website-tools';
  const isSocialTool = catSlug === 'social-media-utilities';
  const isEverydayTool = catSlug === 'everyday-calculators';
  const isTextTool = catSlug === 'text-writing-utilities';
  const isGenTool = catSlug === 'generators-converters';
  const isMediaOrDocTool = isPdfTool || isImageTool;

  const toolTitle = toolObj.name || route.shortTitle || route.h1 || 'Tool';
  const toolFormulaOrSpec = toolObj.formulaOrSpecs || route.formula || 'Standard Deterministic Math';

  // Strict indexable sibling siloing: only link to canonical live tools in INDEXABLE_KEEP_SLUGS (never 410/301 dead links)
  const LEGAL_SLUGS = new Set(['', 'about', 'privacy-policy', 'terms-of-service', 'contact']);
  const siblingTools = (parentCat ? parentCat.tools : [])
    .filter((t) => t.slug !== route.slug && t.status === 'live' && INDEXABLE_KEEP_SLUGS.has(t.slug) && !LEGAL_SLUGS.has(t.slug));
  const fallbackIndexable = allRoutes.filter(
    (r) =>
      r.slug !== route.slug &&
      INDEXABLE_KEEP_SLUGS.has(r.slug) &&
      !LEGAL_SLUGS.has(r.slug) &&
      !siblingTools.some((s) => s.slug === r.slug)
  );
  const relatedTools = [...siblingTools, ...fallbackIndexable].slice(0, 6);

  // Specifications table
  let tableHeaders = { col1: 'Parameter / Metric', col2: 'Standard Rate / Formula', col3: 'Application Scope & Definition' };
  let tableRows = [];

  if (isMarketingTool) {
    tableHeaders = { col1: 'Ad Metric / Factor', col2: 'Calculation Formula', col3: 'Media Buying Scope' };
    tableRows = (route.feeScheduleTable && route.feeScheduleTable.length > 0) ? route.feeScheduleTable : [
      { feeType: "Gross Margin %", rate2026: "((Revenue - COGS) ÷ Revenue) × 100", condition: "Foundational product profitability percentage prior to advertising and variable fulfillment expenses." },
      { feeType: "Break-Even ROAS", rate2026: "Gross Revenue ÷ Contribution Profit", condition: "Target minimum multiplier required to pay for inventory, gateway processing, and advertising." },
      { feeType: "Max Allowable CPA", rate2026: "Equal to Gross Profit Before Ads", condition: "Maximum customer acquisition cost ceiling before sustaining an operating loss on the order." },
      { feeType: "Marketing Efficiency (MER)", rate2026: "Total Revenue ÷ Total Ad Spend", condition: "Holistic macro metric measuring blended store performance across all paid channels." }
    ];
  } else if (isCommerceTool) {
    tableHeaders = { col1: 'Platform / Fee Tier', col2: 'Official 2026 Rate', col3: 'Application Scope & Deductions' };
    tableRows = (route.feeScheduleTable && route.feeScheduleTable.length > 0) ? route.feeScheduleTable : [
      { feeType: "TikTok Shop US Fee", rate2026: "6.0% (Standard) / 5.0% (Jewelry)", condition: "Marketplace referral commission applied to total customer checkout value." },
      { feeType: "Shopify Payments", rate2026: "2.9% + $0.30 (Domestic)", condition: "Online credit card processing fee for standard Shopify plan." },
      { feeType: "Etsy Seller Cut", rate2026: "6.5% transaction + 3% + $0.25", condition: "Combined marketplace referral cut plus integrated payment processing." },
      { feeType: "Stripe Processing", rate2026: "2.9% + $0.30 per charge", condition: "Standard domestic card acquiring fee across global developer stores." }
    ];
  } else if (isPdfTool) {
    tableHeaders = { col1: 'PDF Execution Parameter', col2: 'Technical Standard', col3: 'Operational Behavior' };
    tableRows = [
      { feeType: "Execution Sandbox", rate2026: "Browser Memory (RAM)", condition: "Decodes and parses PDF cross-reference tables locally without cloud uploads." },
      { feeType: "Stream Flate Compaction", rate2026: "Deflate /ObjStm Packing", condition: "Consolidates loose dictionary objects into compressed binary streams." },
      { feeType: "Metadata Preservation", rate2026: "ISO 32000 Conforming", condition: "Preserves font subsets, document structural integrity, and cryptographic signatures." },
      { feeType: "Data Privacy Guarantee", rate2026: "0 KB Server Transmission", condition: "Air-gapped local processing ensures strict compliance with enterprise confidentiality." }
    ];
  } else if (isImageTool) {
    tableHeaders = { col1: 'Image Processing Parameter', col2: 'Optimization Standard', col3: 'Pipeline Behavior' };
    tableRows = [
      { feeType: "Canvas Decoder", rate2026: "HTML5 Canvas RAM", condition: "Decodes source image bytes locally in browser memory without server hops." },
      { feeType: "Quantization Engine", rate2026: "WebP / MozJPEG Codecs", condition: "Perceptual frequency optimization to eliminate redundant byte bloat." },
      { feeType: "Alpha Channel", rate2026: "32-bit RGBA Translucency", condition: "Preserves crisp transparent borders for product photography and logos." },
      { feeType: "Privacy Standard", rate2026: "100% Client-Side", condition: "Zero graphic assets or camera metadata sent to third-party endpoints." }
    ];
  } else if (isDevTool) {
    tableHeaders = { col1: 'Utility Specification', col2: 'Technical Standard', col3: 'Execution Protocol' };
    tableRows = [
      { feeType: "Execution Engine", rate2026: "V8 Engine / Web APIs", condition: "Parses payloads and generates hashes in client memory." },
      { feeType: "Specification Model", rate2026: toolFormulaOrSpec, condition: "Deterministic transformation conforming to modern internet RFC standards." },
      { feeType: "Cryptographic Entropy", rate2026: "window.crypto CSPRNG", condition: "Adheres to cryptographically secure randomness standards." },
      { feeType: "Payload Security", rate2026: "Zero Server Logs", condition: "Sensitive tokens, configs, and payloads remain strictly in local RAM." }
    ];
  } else if (isSeoTool) {
    tableHeaders = { col1: 'SEO Parameter', col2: 'Algorithm Standard', col3: 'Search Engine Benchmark' };
    tableRows = [
      { feeType: "Title Tag Width", rate2026: "Max 600px (~60 chars)", condition: "Google desktop SERP container cutoff threshold based on Arial font metrics." },
      { feeType: "Meta Description", rate2026: "Max 960px (~160 chars)", condition: "Optimal search snippet viewport allocation without truncation." },
      { feeType: "Social OpenGraph", rate2026: "1200×630px (1.91:1)", condition: "Standard preview card aspect ratio across social platforms." },
      { feeType: "Crawling Standard", rate2026: "RFC 9309 Directives", condition: "Ensures robots.txt and sitemap directives correctly index target content." }
    ];
  } else if (isSocialTool) {
    tableHeaders = { col1: 'Social Metric', col2: 'Evaluation Formula', col3: 'Benchmark Definition' };
    tableRows = [
      { feeType: "Engagement Rate", rate2026: "((Interactions ÷ Views) × 100)", condition: "Evaluates active interaction ratio rather than static vanity follower counts." },
      { feeType: "Video Safe Zones", rate2026: "9:16 Aspect (1080×1920px)", condition: "Optimized for TikTok, Reels, and Shorts UI margins and text overlays." },
      { feeType: "Creator Pricing", rate2026: "Baseline CPM ($15–$35)", condition: "Data-backed sponsorship rate calculations adjusted for niche authority." },
      { feeType: "Local Privacy", rate2026: "Zero OAuth Storage", condition: "No account linking or credential access required to model channel metrics." }
    ];
  } else if (isTextTool) {
    tableHeaders = { col1: 'Text Engine Parameter', col2: 'Algorithmic Standard', col3: 'Processing Behavior' };
    tableRows = [
      { feeType: "Diff Algorithm", rate2026: "Myers Linear Difference", condition: "Identifies additions and deletions with character-level accuracy." },
      { feeType: "Reading Benchmark", rate2026: "225 Words Per Minute", condition: "Standard adult silent reading speed for accurate content duration." },
      { feeType: "Slug Transformation", rate2026: "RFC 3986 Safe URI", condition: "Transforms headlines into clean, lowercase, hyphenated URL slugs." },
      { feeType: "Editorial Privacy", rate2026: "In-Browser State", condition: "Zero text streams are transmitted or saved on external servers." }
    ];
  } else if (isGenTool) {
    tableHeaders = { col1: 'Generator Specification', col2: 'Algorithmic Standard', col3: 'Behavior & Output' };
    tableRows = [
      { feeType: "Random Generation", rate2026: "window.crypto.getRandomValues", condition: "Cryptographically strong entropy with zero predictable seed bias." },
      { feeType: "Color Transformation", rate2026: "64-bit IEEE 754 Arithmetic", condition: "Exact conversions across HEX, RGB, HSL, and CMYK color spaces." },
      { feeType: "Contrast Ratio", rate2026: "WCAG 2.1 AA / AAA Math", condition: "Calculates luminance contrast ratios for accessible web typography." },
      { feeType: "Export Format", rate2026: "Pure CSS / Canvas / SVG", condition: "One-click copyable code ready for modern frontend workflows." }
    ];
  } else {
    tableHeaders = { col1: 'Calculation Parameter', col2: 'Mathematical Standard', col3: 'Behavior Specification' };
    tableRows = [
      { feeType: "Mathematical Model", rate2026: toolFormulaOrSpec, condition: "Verified deterministic formula evaluated with 64-bit floating point precision." },
      { feeType: "Execution Speed", rate2026: "Sub-16ms Reactivity", condition: "Live updates on every keystroke without server round-trips." },
      { feeType: "Boundary Validation", rate2026: "Zero Calculation Drift", condition: "Validates inputs against divide-by-zero, negative limits, and precision bounds." },
      { feeType: "Offline Availability", rate2026: "100% Client-Side", condition: "Operates seamlessly on mobile and desktop without persistent internet access." }
    ];
  }

  // Narrative steps
  let narrativeSteps = [];
  if (route.workedExample && route.workedExample.narrativeSteps && route.workedExample.narrativeSteps.length > 0) {
    narrativeSteps = route.workedExample.narrativeSteps;
  } else if (isImageTool) {
    narrativeSteps = [
      { step: "Step 1: Canvas Ingestion", math: "HTML5 Image decoded in RAM", explanation: "Decodes source image bytes locally without uploading any data to cloud servers." },
      { step: "Step 2: Adaptive Quantization", math: "Chroma Subsampling & DCT", explanation: "Applies perceptual compression algorithms to remove redundant visual frequencies." },
      { step: "Step 3: Alpha & Metadata Cleanse", math: "EXIF & Geolocation Stripped", explanation: "Purges heavy camera metadata and GPS tags while keeping transparent backgrounds." },
      { step: "Step 4: Anti-Bloat Verification", math: "New Size < Input Size Checked", explanation: "Guarantees files never expand if the source image is already compressed." }
    ];
  } else if (isPdfTool) {
    narrativeSteps = [
      { step: "Step 1: Stream Ingestion", math: "100% In-Memory Parsing", explanation: "Document cross-reference table and dictionary indexed directly in client RAM." },
      { step: "Step 2: Flate Compaction", math: "Objects packed into /ObjStm", explanation: "Consolidates individual PDF objects into compressed streams to shrink byte footprint." },
      { step: "Step 3: Structural Cleanse", math: "Redundant metadata purged", explanation: "Removes author tags, modification logs, and editing history safely." },
      { step: "Step 4: Output Guarantee", math: "Verified New Size < Input Size", explanation: "Guarantees output size never expands if the source document is already compressed." }
    ];
  } else if (isMarketingTool) {
    narrativeSteps = [
      { step: "Step 1: Gross Order Revenue", math: "$50.00 Gross Sale Price", explanation: "Target customer checkout value before platform fee deductions and shipping." },
      { step: "Step 2: Platform Deductions", math: "$50.00 × Estimated Fee Rate = $4.50 Fees", explanation: "Blended marketplace referral commissions and merchant payment processing fees." },
      { step: "Step 3: Fulfillment & COGS", math: "$12.00 COGS + $4.50 Packaging = $16.50", explanation: "Total landed product manufacturing, packaging, and parcel logistics expense." },
      { step: "Step 4: Break-Even Floor", math: "$50.00 - $16.50 - $4.50 = $29.00 Max CPA", explanation: "Maximum allowable advertising acquisition cost before incurring an operating loss." }
    ];
  } else if (isCommerceTool) {
    narrativeSteps = [
      { step: "Step 1: Gross Checkout Value", math: "Item Price + Shipping Charged", explanation: "Total amount collected from the customer before fees and taxes." },
      { step: "Step 2: Marketplace Commission", math: "Gross × Referral Fee %", explanation: "Platform take-rate deducted by the sales channel or marketplace." },
      { step: "Step 3: Payment Processing", math: "(Gross × Card Rate) + Fixed Charge", explanation: "Credit card gateway fee deducted per successful transaction." },
      { step: "Step 4: Net Merchant Payout", math: "Gross - Commission - Gateway - COGS", explanation: "Actual take-home cash deposited directly into the merchant bank account." }
    ];
  } else if (isDevTool) {
    narrativeSteps = [
      { step: "Step 1: Ingestion & Lexing", math: "Local Browser Memory Heap", explanation: "Loads payload directly into RAM without sending bytes across the network." },
      { step: "Step 2: Validation & Parsing", math: "Standard RFC Parsing", explanation: "Verifies structure, syntax, and encoding constraints against verified specifications." },
      { step: "Step 3: Algorithmic Transformation", math: toolFormulaOrSpec, explanation: "Executes deterministic formatting, hash computation, or encoding logic." },
      { step: "Step 4: Instant Output", math: "Sub-16ms Reactivity", explanation: "Outputs sanitized, formatted result ready for one-click clipboard copying." }
    ];
  } else {
    narrativeSteps = [
      { step: "Step 1: Parameter Identification", math: "Inputs Registered", explanation: "Registers all primary variable values into the client-side execution engine." },
      { step: "Step 2: Mathematical Deduction", math: toolFormulaOrSpec, explanation: "Applies verified algebraic principles to compute exact values." },
      { step: "Step 3: Margin & Net Reconciliation", math: "Cross-Variable Balancing", explanation: "Validates boundary conditions and ensures zero floating-point calculation drift." },
      { step: "Step 4: Instant Result Generation", math: "60fps Live Update", explanation: "Renders formatted currency, percentages, or outputs without server round-trips." }
    ];
  }

  // Key takeaway
  let keyTakeawayLabel = 'Key Takeaway:';
  let keyTakeawayText = '';
  if (isMarketingTool) {
    keyTakeawayLabel = 'Advertising Efficiency Takeaway:';
    keyTakeawayText = 'Maintaining profitable ad campaigns requires keeping customer acquisition cost strictly below your calculated Max Allowable CPA floor. Scale ad spend only when trailing ROAS exceeds your Break-Even threshold.';
  } else if (isCommerceTool) {
    keyTakeawayLabel = 'Merchant Margin Takeaway:';
    keyTakeawayText = 'Protecting net profit margins requires analyzing the compound drag of marketplace referral commissions and gateway processing fees. Raising Average Order Value (AOV) significantly dilutes fixed transaction fee impact.';
  } else if (isMediaOrDocTool) {
    keyTakeawayLabel = 'Privacy & Integrity Guarantee:';
    keyTakeawayText = 'Processing runs 100% inside your browser\'s local JavaScript and WebAssembly memory heap. No files or images are ever transmitted to remote cloud servers, ensuring complete document confidentiality.';
  } else if (isDevTool) {
    keyTakeawayLabel = 'Developer Security Standard:';
    keyTakeawayText = 'Payloads, tokens, and configuration files remain in private browser RAM and are never logged, cached, or transmitted to external endpoints.';
  } else if (isSeoTool) {
    keyTakeawayLabel = 'Search Performance Principle:';
    keyTakeawayText = 'Optimizing metadata within exact pixel boundaries prevents premature truncation in search results, maximizing organic search click-through rates (CTR).';
  } else if (isSocialTool) {
    keyTakeawayLabel = 'Creator Economics Principle:';
    keyTakeawayText = 'Engagement calculated against actual view reach delivers a far more reliable performance signal than follower counts when forecasting sponsorship pricing and conversion rates.';
  } else if (isTextTool) {
    keyTakeawayLabel = 'Editorial Precision Standard:';
    keyTakeawayText = 'Content diffing and formatting execute locally in memory, ensuring proprietary manuscripts, articles, and contractual clauses remain private.';
  } else {
    keyTakeawayLabel = 'Deterministic Precision Standard:';
    keyTakeawayText = 'Calculations execute using 64-bit IEEE 754 floating-point arithmetic for mathematically repeatable precision without external API dependencies.';
  }

  // Best practices tactics
  let tactics = [];
  if (route.tacticsList && route.tacticsList.length >= 3) {
    tactics = route.tacticsList;
  } else if (isImageTool) {
    tactics = [
      { title: "Convert Heavy PNGs to Next-Gen WebP", metricImpact: "60%–80% Smaller", description: "Convert transparent product photography from heavy PNG format into lightweight WebP format to speed up e-commerce page load times." },
      { title: "Standardize Store Photos to 2048px Bounds", metricImpact: "Optimizes LCP & Speed", description: "Use the optional max-dimension downscaler to cap raw camera 6000px captures to web-optimal 2048px, preventing mobile sluggishness." },
      { title: "Inspect Text with Split Comparison", metricImpact: "Zero Perceptible Blur", description: "Drag the interactive before/after split slider across fine text and contrast borders to verify image clarity before downloading." }
    ];
  } else if (isPdfTool) {
    tactics = [
      { title: "Select Balanced Profile for Invoices & Portals", metricImpact: "Universal Compatibility", description: "Packs object streams cleanly while retaining important metadata required for formal audits." },
      { title: "Use Extreme Profile for Email Attachments", metricImpact: "Up to 60–80% Cut", description: "Aggressively optimizes scan images and strips metadata so files slip under 25MB corporate email limits." },
      { title: "Verify with Anti-Bloat Safeguards", metricImpact: "Zero Accidental Growth", description: "Pre-flattened or heavily optimized PDFs are automatically preserved in original form if re-compression would add bytes." }
    ];
  } else if (isMarketingTool) {
    tactics = [
      { title: "Establish Strict Target CPA Ceilings", metricImpact: "Eliminate Ad Waste", description: "Automate bid rules to pause ad sets whose 3-day trailing acquisition cost exceeds your calculated Max Allowable CPA floor." },
      { title: "Bundle Complementary Products to Boost AOV", metricImpact: "+22% Margin Buffer", description: "Higher average order values widen your allowable ad budget per customer checkout." },
      { title: "Monitor Blended Marketing Efficiency (MER)", metricImpact: "Holistic Store Health", description: "Cross-reference platform-reported ROAS with total blended revenue to eliminate attribution double-counting." }
    ];
  } else if (isCommerceTool) {
    tactics = [
      { title: "Bundle Complementary SKUs to Increase AOV", metricImpact: "+22% Margin Buffer", description: "Fixed per-transaction fees shrink dramatically as a percentage of total checkout when order value surpasses $60." },
      { title: "Renegotiate Sourcing & Bulk Packaging Tiers", metricImpact: "-$2.40 per Unit", description: "Ordering packaging materials in 5,000-unit runs and negotiating tiered discounts directly lowers break-even costs." },
      { title: "Optimize First-Party Post-Checkout Upsells", metricImpact: "Pure Take-Home Cash", description: "One-click post-purchase upsells require zero additional ad spend, boosting customer lifetime value without acquisition drag." }
    ];
  } else if (isDevTool) {
    tactics = [
      { title: "Validate Syntax Against Standard Specifications", metricImpact: "Zero Production Bugs", description: "Always format and validate data structures prior to deploying configuration changes into production systems." },
      { title: "Use Cryptographically Secure Random Sources", metricImpact: "RFC 4122 Compliant", description: "Rely on browser Web Crypto CSPRNG implementations rather than pseudo-random functions for critical identifiers." },
      { title: "Maintain In-Memory Payload Isolation", metricImpact: "Air-Gapped Security", description: "Process API keys and authentication tokens in client-side memory rather than sending them across third-party web formatters." }
    ];
  } else if (isSeoTool) {
    tactics = [
      { title: "Design for Pixel Widths over Character Counts", metricImpact: "Eliminate Truncation", description: "Measure font rendering in pixels (max 600px for desktop titles) rather than relying strictly on rough character counts." },
      { title: "Align Title Tags with Exact User Search Intent", metricImpact: "+18% Organic CTR", description: "Position primary target search queries near the start of the title tag to capture searcher attention." },
      { title: "Audit Mobile Snippet Appearance Regularly", metricImpact: "Mobile-First Parity", description: "Verify that responsive mobile SERP viewports display critical branding and value propositions cleanly." }
    ];
  } else {
    tactics = [
      { title: "Verify Base Input Values Before Computing", metricImpact: "Accurate Outputs", description: "Ensure initial assumptions reflect true operational or financial baseline parameters." },
      { title: "Model Sensitivity Across Variable Bands", metricImpact: "Risk Protection", description: "Test conservative, expected, and aggressive scenarios to determine operational resilience." },
      { title: "Bookmark Stateless Permalinks for Future Audits", metricImpact: "1-Click Scenario Load", description: "Save or share the customized scenario URL to immediately reload active calculations with identical inputs." }
    ];
  }

  return `
    <div class="w-full min-h-screen bg-[#F7F5FC] relative flex flex-col text-[#110E1B] font-sans antialiased text-left">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-[1120px] mx-auto px-6 sm:px-10 py-4 md:py-6 pb-20 md:pb-12 flex-1 flex flex-col gap-3 md:gap-5">
        <!-- Title Row (Compact & Aligned: Breadcrumb + H1 on left, Actions on right) -->
        <section class="flex items-center justify-between gap-3 pb-2 sm:pb-3 border-b border-slate-200">
          <div class="min-w-0">
            <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-0.5 truncate">
              <ol class="flex items-center space-x-1.5">
                <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
                <li><span class="text-slate-400">/</span></li>
                <li><a href="/" class="hover:text-slate-700 transition-colors">Seller Calculators</a></li>
                <li><span class="text-slate-400">/</span></li>
                <li><span class="text-slate-800 font-semibold" aria-current="page">${toolTitle}</span></li>
              </ol>
            </nav>

            <h1 class="font-sans font-bold text-2xl sm:text-3xl text-[#1D1D1F] tracking-[-0.025em] leading-tight truncate">
              ${toolTitle}
              <span class="sr-only">: ${route.h1 || toolTitle}</span>
            </h1>
          </div>

          <!-- Title Row Actions -->
          <div class="hidden sm:flex items-center gap-2 shrink-0">
            <div class="inline-flex items-center gap-1.5 bg-white text-[#1D1D1F] border border-slate-200/90 font-sans text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full shadow-2xs">
              <span>Reset</span>
            </div>
            <div class="inline-flex items-center gap-1.5 bg-white text-[#1D1D1F] border border-slate-200/90 font-sans text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full shadow-2xs">
              <span>Share Scenario</span>
            </div>
          </div>
        </section>

        <!-- Primary Interactive Workbench Shell (Zero-Layout-Shift Pre-render) -->
        ${getPrerenderWorkbench(route, parentCat, toolTitle, catSlug)}

        <!-- Educational Content & Technical Architecture (Indexable for Googlebot) -->
        <div class="space-y-6 my-4 text-slate-700 text-sm">
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">
              About ${toolTitle} &amp; Technical Specifications
            </h2>
            <p class="mb-3 leading-relaxed">${route.metaDescription}</p>
            <p class="mb-4 leading-relaxed">
              ${route.subtitle || `${toolTitle} computes exact net payout and margin breakdowns using ${toolFormulaOrSpec} directly inside your browser with zero account sign-up or server uploads.`}
            </p>
            <div class="overflow-x-auto my-4">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-50 border-b border-border text-slate-700">
                    <th class="p-2.5 font-bold">${tableHeaders.col1}</th>
                    <th class="p-2.5 font-bold">${tableHeaders.col2}</th>
                    <th class="p-2.5 font-bold">${tableHeaders.col3}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  ${tableRows.map((f) => `
                    <tr>
                      <td class="p-2.5 font-medium text-slate-900">${f.feeType}</td>
                      <td class="p-2.5 font-mono font-bold text-brand-700">${f.rate2026}</td>
                      <td class="p-2.5 text-slate-600">${f.condition}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <p class="text-xs text-slate-500 leading-relaxed mt-2">
              ${toolTitle} presets reflect published 2026 fee documentation and can be overridden for custom volume or negotiated rates.
            </p>
          </section>

          <!-- Worked Example / Architecture Walkthrough Section -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">
              ${isMediaOrDocTool ? `${toolTitle} Processing Pipeline` : `${toolTitle} — Worked Calculation Walkthrough`}
            </h2>
            <p class="text-xs text-slate-600 mb-4 leading-relaxed">
              Step-by-step formula breakdown for ${toolTitle} (${toolFormulaOrSpec}):
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
              ${narrativeSteps.map((s) => `
                <div class="p-3.5 bg-slate-50 rounded-input border border-border">
                  <div class="font-bold text-slate-900 text-xs uppercase mb-1">${s.step}</div>
                  <div class="font-mono text-xs text-brand-700 font-semibold mb-1.5">${s.math}</div>
                  <p class="text-xs text-slate-600 leading-relaxed">${s.explanation}</p>
                </div>
              `).join('')}
            </div>
            <div class="p-4 bg-amber-50 rounded-input border border-amber-200 text-xs text-amber-900 mt-4 leading-relaxed">
              <strong>${keyTakeawayLabel}</strong> ${keyTakeawayText}
            </div>
          </section>

          <!-- Tactics / Best Practices Section -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">
              ${toolTitle} Margin Optimization Guidelines
            </h2>
            <p class="text-xs text-slate-600 mb-4 leading-relaxed">
              Practical fee-reduction levers for sellers using ${toolTitle}:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
              ${tactics.map((t) => `
                <div class="p-3.5 bg-slate-50 rounded-input border border-border flex flex-col justify-between">
                  <div>
                    <span class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono font-bold text-xs mb-2">${t.metricImpact || 'Best Practice'}</span>
                    <h3 class="font-bold text-slate-900 text-xs mb-1.5">${t.title}</h3>
                  </div>
                  <p class="text-xs text-slate-600 leading-relaxed">${t.description}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Category-Specific Deep Context Section -->
          ${isImageTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Modern Web Image Compression &amp; Core Web Vitals Standards</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Image payloads account for over 60% of total page weight on modern digital properties. Uncompressed raw camera files degrade Google Core Web Vitals, causing slow Largest Contentful Paint (LCP) scores and increasing mobile shopper bounce rates.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Next-Gen WebP Encoding:</strong> Provides 25%–35% superior compression efficiency over legacy JPEG without degrading edge contrast or color saturation.</li>
                  <li><strong>Alpha Channel Preservation:</strong> Preserves transparent PNG cutouts seamlessly when compressing or converting to WebP.</li>
                  <li><strong>Responsive Dimension Scaling:</strong> Caps oversized 6000px camera photos to web-optimal 2048px bounds, preventing mobile memory spikes.</li>
                  <li><strong>Lossless EXIF Metadata Pruning:</strong> Automatically strips location coordinates, camera models, and timestamp tags to reduce byte overhead and protect personal privacy.</li>
                </ul>
              </div>
            </section>
          ` : isPdfTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">PDF Compression Architecture &amp; Document Stream Standards</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Modern PDF files conform to the ISO 32000 specifications, organizing content into cross-reference tables (XRef), dictionary catalogs, content streams, and embedded font subsets. Size bloat typically originates from uncompressed legacy streams, redundant editing revisions, and unoptimized raster images.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Object Stream Compression (PDF 1.5+):</strong> Groups individual indirect objects into a single compressed stream, drastically reducing structural dictionary overhead.</li>
                  <li><strong>Flate Deflate Encoding:</strong> Applies lossless LZW/Deflate algorithmic packing to internal page vectors and text positioning operators.</li>
                  <li><strong>Font Subset Preservation:</strong> Ensures only glyphs actively utilized in the document are retained, preserving crisp vector typography at infinite zoom.</li>
                  <li><strong>Anti-Bloat Verification:</strong> Employs a post-optimization size comparison to ensure files never expand if the source PDF is already in a compact state.</li>
                </ul>
              </div>
            </section>
          ` : isMarketingTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">ROAS Sensitivity &amp; Campaign Scaling Framework</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Media buyers rarely operate at a static return on ad spend throughout the calendar month. Seasonal auction volatility, competitor bid pressure during Q4, and creative fatigue cause daily ROAS to oscillate. This is why our calculator models exact net margin outcomes across performance bands:
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Below Break-Even Tier:</strong> Signals negative contribution margin where ad acquisition costs exceed gross margins. Requires immediate creative hook testing or bid rule pauses.</li>
                  <li><strong>Break-Even Floor:</strong> The exact multiplier where customer revenue pays for inventory, delivery, platform take-rate, and ad spend with $0 net profit.</li>
                  <li><strong>Moderate Scale Band:</strong> Delivers between 10% and 18% net margin, allowing brands to safely test new ad audiences without jeopardizing operating cash reserves.</li>
                  <li><strong>Target Scale Band:</strong> Generates healthy 20%+ net margins, creating surplus cash to re-invest into creator sample seeding, bulk inventory volume discounts, and omnichannel expansion.</li>
                  <li><strong>High Efficiency Tier:</strong> Peak campaign performance (3.5x to 5.0x ROAS) typically seen in warm retargeting and high-intent branded search funnels.</li>
                </ul>
              </div>
            </section>
          ` : isCommerceTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Merchant Margin Protection &amp; Platform Deduction Framework</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Protecting net profit margins requires analyzing every component of unit economics:
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Landed COGS:</strong> Product manufacturing, sea freight, customs clearance, and inbound domestic freight.</li>
                  <li><strong>Platform Commissions:</strong> Variable marketplace referral fees ranging from 6% to 20% depending on product category.</li>
                  <li><strong>Payment Gateway Fees:</strong> Credit card processing rates (standard 2.9% + $0.30 per successful charge).</li>
                  <li><strong>Fulfillment &amp; Parcel Surcharges:</strong> Pick-pack fees, dimensional weight charges, and carrier fuel adjustments.</li>
                </ul>
              </div>
            </section>
          ` : isDevTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Developer RFC Standards &amp; Client Memory Sandbox</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Modern software development requires deterministic data formatting and parsing tools that comply strictly with international RFC standards while maintaining zero-leak security guarantees.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>RFC 4122 Conformance:</strong> Generates version 4 universally unique identifiers with 122 bits of cryptographic entropy.</li>
                  <li><strong>RFC 4648 Specification:</strong> Implements standard and URL-safe Base64 encoding and decoding for byte arrays and UTF-8 strings.</li>
                  <li><strong>Strict JSON Lexing:</strong> Formats, lints, and validates deeply nested JSON data trees with precise syntax highlighting.</li>
                  <li><strong>Air-Gapped Privacy:</strong> Payloads and credentials remain strictly in volatile browser RAM and are never transmitted to cloud endpoints.</li>
                </ul>
              </div>
            </section>
          ` : isTextTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Text Engineering &amp; In-Memory Editorial Standards</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Content workflows demand high-precision string manipulation, lexical analysis, and text transformation without exposing proprietary manuscripts or sensitive copy to remote cloud databases.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Myers Diff Algorithm:</strong> Computes the minimal edit script between two text revisions with character and word-level accuracy.</li>
                  <li><strong>Reading Speed Benchmarks:</strong> Projects reading duration based on standard adult silent reading rate of 225 words per minute.</li>
                  <li><strong>URI-Safe Transliteration:</strong> Converts titles, headlines, and strings into clean, search-engine-friendly URL slugs.</li>
                  <li><strong>In-Memory String Security:</strong> Content is analyzed strictly in client memory buffers, ensuring draft articles and confidential copy remain private.</li>
                </ul>
              </div>
            </section>
          ` : isGenTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Generative Synthesis, Color Models &amp; CSS Standards</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Web design and engineering require precision generation of visual assets, styling properties, and cryptographic tokens conforming to modern W3C and CSS specifications.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Color Space Transformation:</strong> Converts color models across HEX, RGB, HSL, and CMYK with 64-bit arithmetic precision.</li>
                  <li><strong>WCAG 2.1 Contrast Standards:</strong> Computes relative luminance to ensure text elements satisfy AA and AAA accessibility thresholds.</li>
                  <li><strong>ISO/IEC 18004 QR Matrix Encoding:</strong> Generates permanent, client-rendered QR codes without redirect intermediaries or tracking links.</li>
                  <li><strong>Modern CSS Syntax:</strong> Exports ready-to-use CSS declarations, Tailwind classes, and cross-browser box-shadows with one-click copying.</li>
                </ul>
              </div>
            </section>
          ` : isSeoTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Search Engine Results Page (SERP) Geometry &amp; Pixel Standards</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Optimizing organic search snippets requires understanding Google's desktop and mobile SERP container specifications to maximize organic click-through rates.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>Pixel-Based Truncation:</strong> Simulates Google's 600px desktop title container and 960px meta description viewport allocation.</li>
                  <li><strong>Social Graph Specifications:</strong> Validates 1.91:1 aspect ratios and 1200×630px social card dimensions across OpenGraph and Twitter cards.</li>
                  <li><strong>RFC 9309 Parser Conformance:</strong> Evaluates robots.txt directives and XML sitemap hierarchies for search engine crawler indexing.</li>
                  <li><strong>Zero-Telemetry Content Audits:</strong> Evaluates on-page headings and metadata locally in browser memory without sending draft URLs to third parties.</li>
                </ul>
              </div>
            </section>
          ` : isSocialTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Social Media Performance Metrics &amp; Creator Valuation Models</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Creators and digital marketers require objective, data-backed models to calculate engagement depth, video formatting bounds, and commercial sponsorship values.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>True Interaction Ratio:</strong> Calculates engagement rates against view reach rather than vanity follower counts for realistic performance insights.</li>
                  <li><strong>Vertical Video Safe Zones:</strong> Formats 9:16 vertical video assets (1080×1920px) to prevent UI icons and overlays from obscuring text captions.</li>
                  <li><strong>Data-Backed Sponsorship Rates:</strong> Blends baseline CPM benchmarks with creator engagement multipliers to estimate fair campaign pricing.</li>
                  <li><strong>Privacy &amp; Credential Protection:</strong> Evaluates channel metrics with zero OAuth authorization, password requests, or account linking.</li>
                </ul>
              </div>
            </section>
          ` : isEverydayTool ? `
            <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-lg font-bold text-slate-900 mb-3">Deterministic Mathematical Principles &amp; Precision Arithmetic</h2>
              <div class="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>
                  Financial and everyday mathematical utilities require rigorous adhering to verified algebraic formulas and boundary checks without relying on server-side calculation queues.
                </p>
                <ul class="list-disc pl-5 space-y-1.5 text-slate-700">
                  <li><strong>64-bit IEEE 754 Precision:</strong> Evaluates mathematical models with double-precision floating-point arithmetic to eliminate rounding drift.</li>
                  <li><strong>Compound Accrual Models:</strong> Accurately projects periodic compounding frequencies across annual, monthly, and daily periods.</li>
                  <li><strong>Sub-16ms Reactivity:</strong> Updates calculation outcomes dynamically on every keystroke for instant scenario exploration.</li>
                  <li><strong>Universal Device Availability:</strong> Runs seamlessly on mobile and desktop devices without requiring active network connectivity.</li>
                </ul>
              </div>
            </section>
          ` : ''}

          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">Frequently Asked Questions</h2>
            <div class="space-y-4">
              ${route.faqs.map((faq) => `
                <div class="border-b border-border pb-3.5">
                  <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                  <p class="text-xs text-slate-600 leading-relaxed">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Strictly Siloed Related Instruments Internal Linking Grid -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
              Related ${catName}
            </h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
              ${relatedTools.map((r) => `
                <a href="${r.path}" class="p-2.5 rounded-input bg-slate-50 hover:bg-slate-100 border border-border text-slate-700 hover:text-slate-900 font-medium transition-colors truncate">
                  ${r.name || r.shortTitle || r.h1}
                </a>
              `).join('')}
            </div>
          </section>
        </div>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}


function generateAboutStaticContent(route) {
  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">About</span></li>
          </ol>
        </nav>

        <div class="bg-white rounded-[20px] p-6 sm:p-10 border border-[#110E1B]/[0.08] shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-8 text-xs sm:text-sm text-[#5E5B70] leading-relaxed">
          <div>
            <h1 class="text-2xl sm:text-3xl font-display font-medium text-[#110E1B] tracking-tight mb-2">
              About SwiftKitHub
            </h1>
            <p class="text-sm sm:text-base text-[#5E5B70] max-w-2xl leading-relaxed">
              An independent financial engineering workbench built for online merchants, cross-border sellers, and media buyers. Transparent math, zero server storage, and zero paywalls.
            </p>
          </div>

          <section class="space-y-3 pt-6 border-t border-[#110E1B]/[0.06]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">
              Methodology &amp; Architectural Integrity
            </h2>
            <p>
              Online sellers routinely lose significant operating margin to unmodeled deductions, shifting payment spreads, and customs changes. SwiftKitHub provides transparent, deterministic modeling engineered around three core technical commitments:
            </p>
            <ul class="space-y-2.5 pt-1">
              <li class="flex items-start gap-2">
                <span class="font-semibold text-[#110E1B] shrink-0">•</span>
                <div>
                  <strong class="text-[#110E1B]">Primary-Source Verification:</strong> Fee presets and customs tariff brackets are audited monthly against published official documentation, including CBP Section 321, USITC HTS codes, European Union IOSS directives, and official merchant terms across Etsy, Shopify, TikTok Shop, Stripe, and PayPal.
                </div>
              </li>
              <li class="flex items-start gap-2">
                <span class="font-semibold text-[#110E1B] shrink-0">•</span>
                <div>
                  <strong class="text-[#110E1B]">Automated Mathematical Validation:</strong> Every deployment runs an automated test suite of 478 unit tests validating cent-level fee tiers, statutory caps (such as Etsy's $100 Offsite Ads ceiling), and reverse target-profit solvers under diverse order values and currency regimes.
                </div>
              </li>
              <li class="flex items-start gap-2">
                <span class="font-semibold text-[#110E1B] shrink-0">•</span>
                <div>
                  <strong class="text-[#110E1B]">Zero-Storage Client-Side Execution:</strong> Calculations execute 100% inside your browser's local JavaScript runtime. No retail prices, supplier costs, profit numbers, or uploaded payout statement CSV files are ever transmitted to remote servers or stored in any database.
                </div>
              </li>
            </ul>
          </section>

          <section class="space-y-3 pt-6 border-t border-[#110E1B]/[0.06]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Built by Muhammad Junaid</h2>
            <p>
              SwiftKitHub is engineered and maintained by Full-Stack Engineer <strong>Muhammad Junaid</strong> (<a href="https://muhammadjunaid.dev" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">muhammadjunaid.dev</a> • <a href="https://github.com/DoctorJunaid" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">GitHub</a>). Built to provide digital businesses with reliable, private, and deterministic financial instruments without ad bloat, paywalls, or forced account registrations.
            </p>
          </section>

          <section class="space-y-3 pt-6 border-t border-[#110E1B]/[0.06]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">2026 Primary Documentation &amp; Source Registry</h2>
            <p class="text-xs text-[#86829A]">Official regulatory, customs, and platform fee policies referenced by SwiftKitHub calculators:</p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-[11px] font-mono uppercase tracking-wider text-[#86829A]">
                    <th class="py-2.5 pr-4 font-medium">Platform / Schedule</th>
                    <th class="py-2.5 pr-4 font-medium">Official Reference</th>
                    <th class="py-2.5 font-medium">Audited</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-2.5 pr-4 font-medium text-[#110E1B]"><a href="/us-cbp-de-minimis-800-suspension-calculator" class="text-[#110E1B] hover:text-[#6929EC] underline">US CBP Section 321 &amp; USITC HTS</a></td>
                    <td class="py-2.5 pr-4"><a href="https://www.cbp.gov/trade/basic-import-export/e-commerce" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">U.S. Customs E-Commerce Guidance</a></td>
                    <td class="py-2.5 font-mono text-[11px] text-[#86829A]">Dec 4, 2026</td>
                  </tr>
                  <tr>
                    <td class="py-2.5 pr-4 font-medium text-[#110E1B]"><a href="/eu-3-euro-low-value-parcel-duty-ioss" class="text-[#110E1B] hover:text-[#6929EC] underline">EU IOSS &amp; Low-Value Parcel Duty</a></td>
                    <td class="py-2.5 pr-4"><a href="https://vat-one-stop-shop.ec.europa.eu/" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">European Commission IOSS Portal</a></td>
                    <td class="py-2.5 font-mono text-[11px] text-[#86829A]">Dec 4, 2026</td>
                  </tr>
                  <tr>
                    <td class="py-2.5 pr-4 font-medium text-[#110E1B]"><a href="/etsy-fee-calculator" class="text-[#110E1B] hover:text-[#6929EC] underline">Etsy Seller Fees &amp; Payments</a></td>
                    <td class="py-2.5 pr-4"><a href="https://www.etsy.com/legal/fees/" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">Etsy Legal — Fees &amp; Payments Policy</a></td>
                    <td class="py-2.5 font-mono text-[11px] text-[#86829A]">Dec 4, 2026</td>
                  </tr>
                  <tr>
                    <td class="py-2.5 pr-4 font-medium text-[#110E1B]"><a href="/shopify-fee-calculator" class="text-[#110E1B] hover:text-[#6929EC] underline">Shopify Subscription &amp; Gateways</a></td>
                    <td class="py-2.5 pr-4"><a href="https://www.shopify.com/pricing" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">Shopify Official Pricing Schedule</a></td>
                    <td class="py-2.5 font-mono text-[11px] text-[#86829A]">Dec 4, 2026</td>
                  </tr>
                  <tr>
                    <td class="py-2.5 pr-4 font-medium text-[#110E1B]"><a href="/tiktok-shop-fee-calculator-us" class="text-[#110E1B] hover:text-[#6929EC] underline">TikTok Shop US &amp; UK Seller Centers</a></td>
                    <td class="py-2.5 pr-4"><a href="https://seller-us.tiktok.com/" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">TikTok Shop US Seller Center</a></td>
                    <td class="py-2.5 font-mono text-[11px] text-[#86829A]">Dec 4, 2026</td>
                  </tr>
                  <tr>
                    <td class="py-2.5 pr-4 font-medium text-[#110E1B]"><a href="/stripe-fee-calculator" class="text-[#110E1B] hover:text-[#6929EC] underline">Stripe &amp; PayPal Merchant Fees</a></td>
                    <td class="py-2.5 pr-4"><a href="https://stripe.com/pricing" target="_blank" rel="noopener noreferrer" class="text-[#6929EC] underline hover:text-[#5B1FD6]">Stripe Official Pricing</a></td>
                    <td class="py-2.5 font-mono text-[11px] text-[#86829A]">Dec 4, 2026</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section class="space-y-4 pt-6 border-t border-[#110E1B]/[0.06]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Frequently Asked Questions</h2>
            <div class="space-y-3">
              ${route.faqs.map(faq => `
                <div class="border-b border-[#110E1B]/[0.06] pb-3">
                  <h3 class="font-medium text-[#110E1B] text-xs sm:text-sm mb-1">${faq.question}</h3>
                  <p class="text-xs sm:text-sm text-[#5E5B70] leading-relaxed">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generatePrivacyStaticContent(route) {
  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">Privacy Policy</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">
            Privacy Policy — SwiftKitHub
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle}
          </p>

          <div class="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-6">
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">1. 100% In-Browser Local Execution Architecture</h2>
              <p>SwiftKitHub is engineered from the ground up as a stateless, client-side application. When you input product selling prices, manufacturing COGS, ad spend budgets, or upload document files (PDFs, images, CSV statements), that data remains strictly inside your device's web browser memory. Zero calculation parameters are transmitted across the internet to our servers or third-party APIs.</p>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">2. Zero Server-Side Logging &amp; Zero Accounts</h2>
              <p>We do not operate user registration databases, login accounts, or remote data storage. We do not maintain server logs of your financial inputs, profit margins, conversion metrics, or confidential documents. Once you close your browser tab or clear your session, your inputs are completely cleared from volatile RAM.</p>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">3. Browser LocalStorage &amp; Stateless URLs</h2>
              <p>To enable convenient quick-reloading of customized scenarios, our calculators support optional stateless URL permalinks. Input values are serialized directly into the URL fragment or query string. When you bookmark or share a link, the parameters travel in the link itself, never through a database. We also use standard browser LocalStorage solely to remember your pinned tool preferences and recent tool history on your device.</p>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">4. GDPR, CCPA, and Global Privacy Compliance</h2>
              <p>Because we do not collect, process, or sell personal identifiers or financial telemetry, SwiftKitHub conforms by architectural design to the European General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA). You maintain absolute ownership and control over your data at all times.</p>
            </div>
          </div>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateTermsStaticContent(route) {
  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">Terms of Service</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">
            Terms of Use &amp; Financial Disclaimer
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle}
          </p>

          <div class="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-6">
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">1. Informational Software &amp; Non-Advisory Nature</h2>
              <p>SwiftKitHub provides mathematical modeling software tools, rate calculators, and developer utilities intended strictly for operational planning, scenario exploration, and educational reference. SwiftKitHub does not provide certified public accounting (CPA), legal, tax, or professional investment advice. Platform fee schedules, ad auction dynamics, and tax liabilities fluctuate; always cross-reference outputs with official platform documentation and licensed financial advisors.</p>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">2. Deterministic Calculation Accuracy Guarantee</h2>
              <p>All formulas, algorithms, and calculators on SwiftKitHub are engineered with deterministic IEEE 754 64-bit precision floating-point arithmetic. Default rate presets are audited and updated against published fee schedules across supported platforms. However, users are responsible for verifying specific negotiated enterprise contracts, local sales taxes, and category exemptions.</p>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">3. Permitted Use &amp; Software License</h2>
              <p>You are granted a worldwide, royalty-free, non-exclusive license to use all tools, embed calculator widgets, and export audit receipts for both personal and commercial operations. Automated scraping or denial-of-service abuse that disrupts service availability is prohibited.</p>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 mb-2">4. Limitation of Liability</h2>
              <p>SwiftKitHub is provided 'as is' without warranty of any kind. Under no circumstances shall SwiftKitHub or its contributors be held liable for advertising losses, platform account penalties, tax disputes, or business decisions made based upon outputs generated by this software.</p>
            </div>
          </div>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateContactStaticContent(route) {
  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">Contact Us</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">
            Contact Us &amp; Feedback
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle}
          </p>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-6">
            <div class="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h2 class="text-base font-bold text-slate-900">Direct Communication Channels</h2>
              <p>We welcome bug reports, platform fee update suggestions, feature requests, and partnership inquiries from merchants, developers, and media buyers worldwide.</p>
              
              <div class="space-y-3">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <strong class="block text-slate-900 font-bold mb-0.5">Email Support &amp; Partnerships</strong>
                  <span class="text-brand-700 font-mono text-xs">hello@swiftkithub.com</span>
                  <p class="text-slate-500 text-xs mt-1">General inquiries, partnership opportunities, and widget embedding support.</p>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <strong class="block text-slate-900 font-bold mb-0.5">Platform Fee Updates &amp; Corrections</strong>
                  <span class="text-slate-600 text-xs">Found a newly updated marketplace tier or gateway rate change? Send us the official schedule link and our engineering team will patch the presets within 24 hours.</span>
                </div>
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <strong class="block text-slate-900 font-bold mb-0.5">Open Source Issue Tracker</strong>
                  <span class="text-slate-600 text-xs">Report algorithm edge cases, numerical rounding issues, or UI responsiveness bugs via our public issue repository.</span>
                </div>
              </div>
            </div>

            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-3">
              <h3 class="font-bold text-slate-900 text-sm">Send a Direct Note</h3>
              <p class="text-slate-500 text-xs">All feedback is reviewed directly by our core development team. We commit to reviewing all inquiries within 24–48 business hours.</p>
              <div class="space-y-2.5">
                <div>
                  <label class="block text-slate-700 font-medium mb-1">Your Name</label>
                  <div class="h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-400 flex items-center">E-Commerce Founder / Media Buyer</div>
                </div>
                <div>
                  <label class="block text-slate-700 font-medium mb-1">Your Email</label>
                  <div class="h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-400 flex items-center">founder@brand.com</div>
                </div>
                <div>
                  <label class="block text-slate-700 font-medium mb-1">Inquiry Category</label>
                  <div class="h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-400 flex items-center">Fee Schedule Correction / Bug Report / Feature Request</div>
                </div>
                <div>
                  <label class="block text-slate-700 font-medium mb-1">Message / Suggested Fee Update</label>
                  <div class="h-20 p-2.5 rounded-lg bg-white border border-slate-200 text-slate-400">Describe fee changes, bug reports, reproduction steps, or feature ideas...</div>
                </div>
              </div>
              <div class="pt-2 text-[11px] text-slate-500 leading-relaxed border-t border-slate-200">
                <strong>Responsible Security Disclosure:</strong> If you discover a client-side execution vulnerability or privacy bug, please flag it directly to our security inbox with reproduction steps for immediate priority remediation.
              </div>
            </div>
          </div>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateComparePlatformFeesStaticContent(route, allRoutes) {
  const tableRows = route.feeScheduleTable || [];
  const narrativeSteps = (route.workedExample && route.workedExample.narrativeSteps) ? route.workedExample.narrativeSteps : [];
  const tactics = route.tacticsList || [];

  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><a href="/#calculators" class="hover:text-slate-700 transition-colors">Seller Fee &amp; Tariff Calculators</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">Compare Platform Fees</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            E-Commerce Platform Fee Comparison &amp; Showdown
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle}
          </p>

          <!-- Side-by-Side Fee Matrix Table -->
          <div class="overflow-x-auto my-6 border border-slate-200 rounded-xl">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th class="p-3 font-bold">Platform / Channel</th>
                  <th class="p-3 font-bold">Official Rate Schedule</th>
                  <th class="p-3 font-bold">Scope &amp; Value Proposition</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${tableRows.map(row => `
                  <tr>
                    <td class="p-3 font-bold text-slate-900">${row.feeType}</td>
                    <td class="p-3 font-mono font-bold text-brand-700">${row.rate2026}</td>
                    <td class="p-3 text-slate-600">${row.condition}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-left">
              <span class="text-[10px] uppercase font-bold text-slate-400 block mb-1">$25.00 Order Net</span>
              <span class="text-base font-bold font-mono text-slate-900">Shopify: $23.97</span>
              <span class="text-[10px] text-slate-500 block mt-0.5">TikTok: $23.00 &bull; Etsy: $21.90</span>
            </div>
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-left">
              <span class="text-[10px] uppercase font-bold text-slate-400 block mb-1">$50.00 Order Net</span>
              <span class="text-base font-bold font-mono text-slate-900">Shopify: $48.25</span>
              <span class="text-[10px] text-slate-500 block mt-0.5">TikTok: $46.00 &bull; Etsy: $44.80</span>
            </div>
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-left">
              <span class="text-[10px] uppercase font-bold text-slate-400 block mb-1">$100.00 Order Net</span>
              <span class="text-base font-bold font-mono text-slate-900">Shopify: $96.80</span>
              <span class="text-[10px] text-slate-500 block mt-0.5">TikTok: $92.00 &bull; Etsy: $90.05</span>
            </div>
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-left">
              <span class="text-[10px] uppercase font-bold text-slate-400 block mb-1">$250.00 Order Net</span>
              <span class="text-base font-bold font-mono text-slate-900">Shopify: $242.45</span>
              <span class="text-[10px] text-slate-500 block mt-0.5">TikTok: $230.00 &bull; Etsy: $225.80</span>
            </div>
          </div>
        </section>

        <!-- Worked Example Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-3">Worked Mathematical Example &amp; Operational Flow</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            ${narrativeSteps.map(s => `
              <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div class="font-bold text-slate-900 uppercase mb-1">${s.step}</div>
                <div class="font-mono text-xs text-brand-700 font-semibold mb-1.5">${s.math}</div>
                <p class="text-slate-600 leading-relaxed">${s.explanation}</p>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Tactics Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-3">Strategic Multi-Channel Optimization Guidelines</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
            ${tactics.map(t => `
              <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between text-xs">
                <div>
                  <span class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono font-bold text-xs mb-2">${t.metricImpact}</span>
                  <h3 class="font-bold text-slate-900 text-xs mb-1.5">${t.title}</h3>
                </div>
                <p class="text-slate-600 leading-relaxed">${t.description}</p>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateEcommerceFormulasGuideStaticContent(route, allRoutes) {
  const formulas = [
    {
      title: "1. Break-Even ROAS (Return on Ad Spend)",
      symbol: "ROAS_BE",
      formula: "Gross Revenue ÷ Gross Profit Before Ads (Max Allowable CPA)",
      example: "$50.00 Revenue ÷ $21.00 Gross Profit = 2.38x Break-Even ROAS",
      explanation: "The minimum return required on advertising spend so that net order profit is exactly $0.00. Any campaign performance above this floor generates positive cash flow.",
      tools: [
        { label: "Break-Even ROAS Calculator", href: "/break-even-roas-calculator" },
        { label: "Dropshipping BEROAS Calculator", href: "/dropshipping-break-even-roas-calculator" },
      ]
    },
    {
      title: "2. Gross Profit Before Ads (Max Allowable CPA)",
      symbol: "Π_gross",
      formula: "Gross Revenue - Total Landed COGS - Total Platform & Payment Fees",
      example: "$50.00 - $20.00 (COGS+Ship) - $9.00 (Fees) = $21.00 Max Allowable CPA",
      explanation: "The maximum dollar amount a media buyer can spend to acquire one paying customer before losing money on the transaction.",
      tools: [
        { label: "Target ROAS & POAS Bid Calculator", href: "/target-roas-poas-bid-calculator" },
      ]
    },
    {
      title: "3. Net Profit Margin (%)",
      symbol: "Net Margin %",
      formula: "(Net Profit ÷ Gross Revenue) × 100",
      example: "($11.00 Net Profit ÷ $50.00 Gross Revenue) × 100 = 22.00% Net Margin",
      explanation: "The final percentage of each customer dollar retained as net profit after all inventory, shipping, platform fees, affiliate commissions, and advertising costs.",
      tools: [
        { label: "Dropshipping Profit Calculator", href: "/dropshipping-profit-calculator" },
        { label: "Shopify COD / RTO Profit Calculator", href: "/shopify-cod-rto-profit-calculator" },
      ]
    },
    {
      title: "4. Effective Platform Take-Rate (%)",
      symbol: "Take-Rate %",
      formula: "(Total Platform & Processing Fees ÷ Gross Revenue) × 100",
      example: "($9.00 Total Fees ÷ $50.00 Gross Revenue) × 100 = 18.00% Take-Rate",
      explanation: "The blended percentage deduction claimed by marketplace commissions, payment gateways, and third-party checkout software.",
      tools: [
        { label: "TikTok Shop UK VAT Profit Calculator", href: "/tiktok-shop-uk-vat-profit-calculator" },
        { label: "Polar vs Lemon Squeezy Fee Calculator", href: "/polar-vs-lemon-squeezy-fee-calculator" },
      ]
    },
    {
      title: "5. Marketing Efficiency Ratio (MER / Blended ROAS)",
      symbol: "MER",
      formula: "Total Store Revenue ÷ Total Marketing Ad Spend Across All Channels",
      example: "$100,000 Total Store Revenue ÷ $30,000 Total Blended Ad Spend = 3.33x MER",
      explanation: "Macro-level measure of true store efficiency that avoids ad network attribution overlap (Meta vs TikTok vs Google Ads).",
      tools: [
        { label: "E-Commerce Unit Economics Waterfall", href: "/ecommerce-unit-economics-waterfall" },
      ]
    },
    {
      title: "6. Reverse Invoice Amount (Gross Billing Target)",
      symbol: "G_target",
      formula: "(Desired Net Payout + Fixed Fee) ÷ (1 - Processing Fee Rate)",
      example: "($1,000 Net + $0.30 Fixed) ÷ (1 - 0.029) = $1,030.18 Billed Gross",
      explanation: "The exact amount you must charge or invoice a client so that after percentage and fixed credit card processing deductions, your bank receives your desired net payout.",
      tools: [
        { label: "Payout Statement Auditor", href: "/payout-statement-auditor" },
      ]
    }
  ];

  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><a href="/category/marketing-advertising-calculators" class="hover:text-slate-700 transition-colors">Marketing &amp; Advertising Calculators</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">E-Commerce Formula Guide</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            E-Commerce Accounting &amp; ROAS Formula Guide
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle}
          </p>

          <div class="space-y-6 border-t border-slate-100 pt-6">
            ${formulas.map(f => `
              <div class="p-5 rounded-xl bg-slate-50 border border-slate-200 text-left">
                <div class="flex items-center justify-between mb-2">
                  <h3 class="font-bold text-slate-900 text-sm sm:text-base">${f.title}</h3>
                  <span class="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">${f.symbol}</span>
                </div>
                <div class="p-3 rounded-lg bg-white border border-slate-200 font-mono text-xs sm:text-sm text-brand-700 font-bold mb-2">
                  ${f.formula}
                </div>
                <div class="text-xs text-emerald-700 font-mono font-medium mb-2">
                  Example: ${f.example}
                </div>
                <p class="text-xs text-slate-600 leading-relaxed mb-3">
                  ${f.explanation}
                </p>
                ${f.tools ? `
                  <div class="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap gap-2">
                    ${f.tools.map(t => `
                      <a href="${t.href}" class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors border border-indigo-200/60">
                        <span>Launch ${t.label} &rarr;</span>
                      </a>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateUtmLinkBuilderStaticContent(route, allRoutes) {
  const seoSiblings = [
    { name: 'Robots.txt Validator & Directives Generator', path: '/robots-txt-validator', desc: 'Test crawler permissions, sitemap declarations, and user-agent rules.' },
    { name: 'XML Sitemap Validator & Builder', path: '/sitemap-xml-validator', desc: 'Validate syntax, canonical URL limits, and XML namespace compliance.' },
    { name: 'Open Graph & Social Card Previewer', path: '/open-graph-preview', desc: 'Audit social share thumbnails, og:image dimensions, and title rendering.' },
    { name: 'Google SERP Snippet Simulator', path: '/serp-preview', desc: 'Test pixel width truncation and mobile search snippet appearance.' },
  ];

  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><a href="/category/seo-website-tools" class="hover:text-slate-700 transition-colors">SEO &amp; Website Tools</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">UTM Link Builder</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs mb-3">
            Updated for 2026 Rules • 100% Local Browser Execution
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            ${route.h1 || 'Free UTM Link Builder & Bulk GA4 URL Generator'}
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle || 'Generate standard Google Analytics 4 (GA4) campaign tracking URLs with live channel grouping validation and bulk spreadsheet mode.'}
          </p>

          <article class="space-y-6 border-t border-slate-100 pt-6">
            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">Bulk UTM Link Builder &amp; GA4 Channel Grouping Validator</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                SwiftKitHub's UTM Link Builder executes entirely inside your browser's local JavaScript memory with 0 KB server telemetry. Using our Bulk CSV mode, media buyers and marketing teams can generate and validate up to 100 campaign tracking links simultaneously without third-party redirects or API rate limits. The real-time validator inspects source and medium parameters against official Google Analytics 4 (GA4) default channel rules to prevent misattributed &quot;Unassigned&quot; traffic.
              </p>
            </section>

            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">Dynamic UTM Parameters Cheat Sheet (Google Ads, Meta Ads &amp; TikTok Ads)</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Modern advertising platforms automatically inject campaign IDs, ad set titles, and placement tokens into landing page query strings. Below are verified dynamic token parameters:
              </p>
              <div class="overflow-x-auto border border-slate-200 rounded-xl my-4">
                <table class="w-full text-xs text-left border-collapse">
                  <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <tr>
                      <th class="p-3">Advertising Platform</th>
                      <th class="p-3">Standard Source</th>
                      <th class="p-3">Standard Medium</th>
                      <th class="p-3">Dynamic Campaign Macro</th>
                      <th class="p-3">Ad Set / Creative Token</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-mono">
                    <tr>
                      <td class="p-3 font-sans font-bold">Google Ads (ValueTrack)</td>
                      <td class="p-3">google</td>
                      <td class="p-3">cpc</td>
                      <td class="p-3">{campaignid}</td>
                      <td class="p-3">{creative} / {keyword}</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">Meta / Facebook Ads</td>
                      <td class="p-3">{{site_source_name}}</td>
                      <td class="p-3">paid_social</td>
                      <td class="p-3">{{campaign.name}}</td>
                      <td class="p-3">{{adset.name}} / {{ad.name}}</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">TikTok Ads</td>
                      <td class="p-3">tiktok</td>
                      <td class="p-3">paid_social</td>
                      <td class="p-3">__CAMPAIGN_NAME__</td>
                      <td class="p-3">__AID_NAME__ / __CID_NAME__</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">Google Business Profile (GMB)</td>
                      <td class="p-3">google</td>
                      <td class="p-3">organic</td>
                      <td class="p-3">gbp_listing</td>
                      <td class="p-3">website_button</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">Email / Newsletter</td>
                      <td class="p-3">newsletter</td>
                      <td class="p-3">email</td>
                      <td class="p-3">weekly_digest</td>
                      <td class="p-3">header_cta</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">How to Create UTM Tracking Links for Google Business Profile (GMB)</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Visits from Google Maps and Local 3-Pack listings default to generic organic search in Google Analytics unless explicitly tagged. By adding <code>utm_source=google&amp;utm_medium=organic&amp;utm_campaign=gbp_listing</code> to your primary website URL and appointment buttons, you can measure local customer calls, directions, and booked revenue with exact attribution in GA4 reports.
              </p>
            </section>

            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">UTM Source vs. UTM Medium vs. UTM Campaign: Official GA4 Mapping Rules</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                GA4 uses strict channel definitions to categorize inbound traffic. Violating these rules pushes traffic into &quot;Unassigned&quot;:
              </p>
              <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
                <li><strong>Paid Search:</strong> Requires <code>utm_medium</code> = <code>cpc</code>, <code>ppc</code>, or <code>paidsearch</code>.</li>
                <li><strong>Paid Social:</strong> Requires <code>utm_medium</code> = <code>paid_social</code> or <code>paidsocial</code>, OR a recognized social network source with medium containing <code>paid</code> or <code>cpc</code>.</li>
                <li><strong>Email:</strong> Requires <code>utm_source</code> or <code>utm_medium</code> to contain <code>email</code> or <code>newsletter</code>.</li>
                <li><strong>Lowercase Normalization:</strong> GA4 is strictly case-sensitive. Always enforce lowercase strings to prevent fragmented attribution.</li>
              </ul>
            </section>
          </article>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Siloed Internal Links (Friendly Pastel Cards) -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle text-left">
          <h2 class="text-lg font-bold text-slate-900 mb-3">Related SEO &amp; Website Instruments</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            ${seoSiblings.map((s, idx) => {
              const bgColors = ['bg-[#FEFCE8] border-[#FEF08A]', 'bg-[#FFF7ED] border-[#FED7AA]', 'bg-[#FFF1F2] border-[#FECDD3]', 'bg-[#F0F9FF] border-[#BAE6FD]'];
              const c = bgColors[idx % bgColors.length];
              return `
              <a href="${s.path}" class="p-4 rounded-[20px] ${c} border shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all block text-left">
                <span class="font-bold text-slate-900 text-sm block mb-1">${s.name}</span>
                <span class="text-xs text-slate-600 block leading-relaxed">${s.desc}</span>
              </a>
              `;
            }).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateEtsyFeeStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const relatedSlugs = [
    'payout-statement-auditor',
    'shopify-fee-calculator',
    'tiktok-shop-fee-calculator-us',
    'amazon-fba-low-inventory-fee-calculator',
    'us-cbp-de-minimis-800-suspension-calculator',
    'product-margin-calculator',
    'break-even-roas-calculator',
  ];
  const siblingRoutes = (allRoutes || []).filter((r) => relatedSlugs.includes(r.slug));

  return `
    <div class="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-slate-500">
            <a href="/" class="hover:text-slate-900 transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/" class="hover:text-slate-900 transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-slate-800 font-medium">Etsy Fee Calculator</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 13, 2026 &bull; June 2026 Regulatory Fees &amp; $100 Offsite Ads Cap
            </div>
            <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <h2 class="text-lg font-bold text-slate-900">Interactive Etsy Profit &amp; Reverse Pricing Workbench</h2>
                <p class="text-sm text-slate-600">Select your shop country, Etsy Offsite Ads tier, maker labor hours, and $35+ Free Shipping Guarantee settings inside the live app.</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-slate-700">
                <span class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">US: 3.0% + $0.25</span>
                <span class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">UK: 4.0% + £0.20 + 0.48% Reg</span>
                <span class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">CA: 3.0% + C$0.25 + 0.50% Reg</span>
                <span class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">EU: 4.0% + €0.30 + 0.80%–1.97% Reg</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div class="text-xs font-semibold uppercase tracking-wide text-emerald-800">Sample US Net Profit ($50 Checkout)</div>
                <div class="mt-1 text-2xl font-extrabold text-emerald-950 tabular-nums">$28.30</div>
                <div class="mt-1 text-xs text-emerald-700">56.60% margin before discretionary Etsy Ads ($20.30 net after $8.00 ads)</div>
              </div>
              <div class="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div class="text-xs font-semibold uppercase tracking-wide text-slate-600">Total Etsy Platform Cut</div>
                <div class="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">$5.20</div>
                <div class="mt-1 text-xs text-slate-600">10.40% effective take rate ($0.20 listing + $3.25 transaction + $1.75 payment)</div>
              </div>
              <div class="p-4 rounded-lg bg-amber-50 border border-amber-200">
                <div class="text-xs font-semibold uppercase tracking-wide text-amber-900">Offsite Ads Protection</div>
                <div class="mt-1 text-2xl font-extrabold text-amber-950 tabular-nums">$100 Cap</div>
                <div class="mt-1 text-xs text-amber-800">12% (&gt;$10k/yr) or 15% (&lt;$10k/yr) fee capped at $100 per single order</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
            <h2 class="text-2xl font-bold text-slate-900">2026 Etsy Fee Schedule by Seller Country</h2>
            <p class="mt-2 text-sm text-slate-600">
              Etsy deducts listing, transaction, regional payment processing, regulatory operating, and optional Offsite Ads fees directly from your Etsy Payment Account before payouts. Transaction fees (6.5%) always apply to your combined buyer checkout total: item price, shipping charged to the buyer, and gift wrap.
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th class="py-3 pr-4 font-semibold">Shop Region</th>
                    <th class="py-3 pr-4 font-semibold">Listing Fee</th>
                    <th class="py-3 pr-4 font-semibold">Transaction Fee</th>
                    <th class="py-3 pr-4 font-semibold">Etsy Payments Processing</th>
                    <th class="py-3 pr-4 font-semibold">Regulatory Operating Fee</th>
                    <th class="py-3 font-semibold">FX Conversion</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-slate-900">United States (USD)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.20 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">6.5% on item + ship</td>
                    <td class="py-3 pr-4 tabular-nums">3.0% + $0.25</td>
                    <td class="py-3 pr-4 tabular-nums">0.00%</td>
                    <td class="py-3 tabular-nums">2.5% if cross-currency</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-slate-900">United Kingdom (GBP)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.20 USD equiv.</td>
                    <td class="py-3 pr-4 tabular-nums">6.5% on item + ship</td>
                    <td class="py-3 pr-4 tabular-nums">4.0% + £0.20</td>
                    <td class="py-3 pr-4 tabular-nums">0.48% on item + ship (June 2026)</td>
                    <td class="py-3 tabular-nums">2.5% if cross-currency</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-slate-900">Canada (CAD)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.20 USD equiv.</td>
                    <td class="py-3 pr-4 tabular-nums">6.5% on item + ship</td>
                    <td class="py-3 pr-4 tabular-nums">3.0% + C$0.25</td>
                    <td class="py-3 pr-4 tabular-nums">0.50% on item + ship</td>
                    <td class="py-3 tabular-nums">2.5% if cross-currency</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-slate-900">European Union (EUR)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.20 USD equiv.</td>
                    <td class="py-3 pr-4 tabular-nums">6.5% on item + ship</td>
                    <td class="py-3 pr-4 tabular-nums">4.0% + €0.30</td>
                    <td class="py-3 pr-4 tabular-nums">FR 1.14%, ES 0.88%, IT 0.80%, HU 1.97%</td>
                    <td class="py-3 tabular-nums">2.5% if cross-currency</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-slate-900">Australia (AUD)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.20 USD equiv.</td>
                    <td class="py-3 pr-4 tabular-nums">6.5% on item + ship</td>
                    <td class="py-3 pr-4 tabular-nums">3.0% + A$0.25</td>
                    <td class="py-3 pr-4 tabular-nums">0.00%</td>
                    <td class="py-3 tabular-nums">2.5% if cross-currency</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h2 class="text-xl font-bold text-slate-900">Worked US Order Example ($45 Item + $5 Shipping)</h2>
              <p class="mt-2 text-sm text-slate-600">
                Suppose a US ceramicist lists a handmade mug at $45.00 and charges $5.00 buyer shipping (gross checkout = $50.00), with $12.00 materials/box cost, $4.50 actual postage label cost, and $8.00 average Etsy Ads spend per attributed order.
              </p>
              <ul class="mt-4 space-y-2 text-sm text-slate-700">
                <li class="flex justify-between border-b border-slate-100 pb-1.5"><span>Listing &amp; Auto-Renew Fee (1 unit)</span><strong class="tabular-nums">-$0.20</strong></li>
                <li class="flex justify-between border-b border-slate-100 pb-1.5"><span>Item Transaction Fee (6.5% of $45.00)</span><strong class="tabular-nums">-$2.92</strong></li>
                <li class="flex justify-between border-b border-slate-100 pb-1.5"><span>Shipping Transaction Fee (6.5% of $5.00)</span><strong class="tabular-nums">-$0.33</strong></li>
                <li class="flex justify-between border-b border-slate-100 pb-1.5"><span>Etsy Payments Processing (3.0% of $50.00 + $0.25)</span><strong class="tabular-nums">-$1.75</strong></li>
                <li class="flex justify-between border-b border-slate-100 pb-1.5"><span>Materials + Actual Carrier Label ($12.00 + $4.50)</span><strong class="tabular-nums">-$16.50</strong></li>
                <li class="flex justify-between border-b border-slate-100 pb-1.5"><span>Etsy Ads Spend (organic orders avoid this line)</span><strong class="tabular-nums">-$8.00</strong></li>
                <li class="flex justify-between pt-1 text-emerald-800 font-bold"><span>Net Seller Profit (Before Ads: $28.30 / 56.60%)</span><strong class="tabular-nums">$20.30 (40.60%)</strong></li>
              </ul>
            </div>

            <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h2 class="text-xl font-bold text-slate-900">Seller Margin Protections Built Into This Tool</h2>
              <div>
                <h3 class="font-semibold text-slate-900 text-sm">1. $100 Offsite Ads Maximum Cap</h3>
                <p class="text-sm text-slate-600 mt-1">Etsy charges 15% on orders attributed to Offsite Ads (or 12% once your shop crosses $10,000 USD over 365 days, where enrollment is mandatory). Regardless of cart size, Offsite Ads fees are capped at exactly $100.00 per order—protecting luxury jewelry, custom furniture, and bridal listings above $666.67 (at 15%) or $833.33 (at 12%).</p>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900 text-sm">2. $35+ US Free Shipping Guarantee Simulator</h3>
                <p class="text-sm text-slate-600 mt-1">Rolling a $6.00 shipping label into your item price to cross Etsy&apos;s $35 priority search threshold changes neither Etsy&apos;s 6.5% transaction fee nor 3% + $0.25 processing fee—they already apply to buyer-paid shipping. Our simulator compares separate shipping versus rolled-in free shipping side by side.</p>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900 text-sm">3. Maker Labor + Multi-Quantity Auto-Renewals</h3>
                <p class="text-sm text-slate-600 mt-1">Handmade makers often forget to price workshop minutes (for example, 25 minutes at $24/hr = $10.00 true COGS) or forget that selling 3 units in one cart charges $0.60 in listing auto-renewal fees—only one $0.25 processing flat fee.</p>
              </div>
            </div>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
            <h2 class="text-2xl font-bold text-slate-900">Frequently Asked Questions About 2026 Etsy Seller Fees</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="font-semibold text-slate-900">Does Etsy charge its 6.5% transaction fee on shipping?</h3>
                <p class="mt-1 text-sm text-slate-600">Yes. Etsy applies its 6.5% transaction fee to the entire buyer order subtotal before sales tax, including item price, shipping charged to the buyer, and gift wrap.</p>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900">What is the $100 Offsite Ads fee cap?</h3>
                <p class="mt-1 text-sm text-slate-600">If an Offsite Ads order totals $1,000, a 12% fee would theoretically be $120, but Etsy caps the Offsite Ads charge at $100.00 per single order.</p>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900">What are Etsy&apos;s June 2026 Regulatory Operating Fees across UK, Canada, and the EU?</h3>
                <p class="mt-1 text-sm text-slate-600">Effective June 22, 2026, Etsy passes local compliance and digital service levies onto item price plus buyer shipping at 0.48% in the UK, 0.50% in Canada, 1.14% in France, 0.88% in Spain, 0.80% in Italy, and 1.97% in Hungary (with 0% in the US and Australia). Selecting a shop region loads its baseline rate automatically, and custom percentages can be entered for any country.</p>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900">How does Etsy charge fees on multi-quantity orders?</h3>
                <p class="mt-1 text-sm text-slate-600">Etsy charges $0.20 per unit sold for auto-renewal on quantity 2+, while Etsy Payments only charges the flat per-order fee ($0.25 US) once per checkout.</p>
              </div>
            </div>
          </div>

          ${
            sourceRecord
              ? `<div class="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                  <div>
                    <span class="font-bold text-slate-900">Etsy Fee Policy Reference:</span>
                    <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-slate-900 hover:text-emerald-700 font-medium ml-1">${sourceRecord.sourceName}</a>
                    <p class="mt-1">${sourceRecord.changeNote}</p>
                  </div>
                  <span class="font-mono text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Updated ${sourceRecord.verifiedDate}</span>
                </div>`
              : ''
          }

          ${
            siblingRoutes.length > 0
              ? `<div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                  <h2 class="text-lg font-bold text-slate-900">Related Marketplace &amp; E-Commerce Profit Tools</h2>
                  <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${siblingRoutes
                      .map(
                        (item) => `
                      <a href="${item.path}" class="block p-4 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors">
                        <div class="font-semibold text-slate-900 text-sm">${item.h1}</div>
                        <div class="mt-1 text-xs text-slate-600 line-clamp-2">${item.subtitle}</div>
                      </a>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateShopifyFeeStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const shopifyCompanions = [
    { path: '/payout-statement-auditor', label: 'Shopify Payout CSV Auditor', note: 'Reconcile Shopify Payments deposits and refund holds offline in browser RAM.' },
    { path: '/stripe-fee-calculator', label: 'Stripe Fee & ACH Comparison', note: 'Benchmark external Stripe processing against native Shopify Payments tiers.' },
    { path: '/paypal-fee-calculator', label: 'PayPal Checkout & Crypto Math', note: 'Audit PayPal Express 3.49% + $0.49 checkout drag alongside Shopify 3P fees.' },
    { path: '/etsy-fee-calculator', label: 'Etsy vs DTC Storefront Fees', note: 'Compare Etsy 6.5% + Offsite Ads cuts against direct Shopify brand retention.' },
    { path: '/us-cbp-de-minimis-800-suspension-calculator', label: 'US CBP Landed Duty & Tariffs', note: 'Factor HTS + Section 301 customs duties into Shopify COGS before pricing SKUs.' },
    { path: '/break-even-roas-calculator', label: 'Shopify Break-Even ROAS Floor', note: 'Convert Shopify net unit margin into maximum Meta and Google Ads CPA limits.' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B]">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#86829A]">
            <a href="/" class="hover:text-[#110E1B] transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculators" class="hover:text-[#110E1B] transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-[#110E1B] font-medium">Shopify Fee Calculator</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#6929EC]/20 text-[#6929EC] text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 7, 2026 • 2.9% / 2.7% / 2.5% Card Rates &amp; Gross FX
            </div>
            <h1 class="text-3xl sm:text-4xl font-display font-medium tracking-tight text-[#110E1B]">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-[#5E5B70] leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] shadow-[0_2px_8px_rgba(17,14,27,0.03)] p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#110E1B]/[0.06]">
              <div>
                <h2 class="text-lg font-display font-medium text-[#110E1B]">Shopify Plan &amp; Unit Economics Workbench</h2>
                <p class="text-sm text-[#5E5B70]">Compare Basic, Grow, Advanced, and Shopify Plus across US or international billing, toggle annual (-25%) cycles, model 3rd-party penalties, and solve upgrade break-even GMV.</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-[#5E5B70]">
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Basic: 2.9% + $0.30</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Grow: 2.7% + $0.30</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Advanced: 2.5% + $0.30</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Plus: 2.25% + $0.30</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#6929EC]/20">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#6929EC]">Sample DTC Order ($65 Basic Plan)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$21.64 Net</div>
                <div class="mt-1 text-xs text-[#5E5B70]">$21.84 pre-SaaS ($2.18 card fee, $18 COGS, $6 label, $0.98 refund, $16 CPA) minus $0.20/order Basic SaaS</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Basic &rarr; Grow Break-Even</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$33,000/mo</div>
                <div class="mt-1 text-xs text-[#5E5B70]">0.20% card spread (2.9% &rarr; 2.7%) offsets $66/mo plan gap ($25,000/mo on annual billing)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Cross-Border &amp; 3P Stack</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">+1.0% / 1.5% FX</div>
                <div class="mt-1 text-xs text-[#5E5B70]">US stores pay +1.0% intl card &amp; 1.5% gross FX (2.0% non-US), plus 0.6%&ndash;2.0% if external gateway</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">2026 Shopify Plan Fees &amp; US Processing Schedule</h2>
            <p class="mt-2 text-sm text-[#5E5B70]">
              Using native Shopify Payments eliminates Shopify&apos;s third-party transaction surcharge (0.2%&ndash;2.0%). Online US card rates step down from 2.9% on Basic to 2.7% on Grow, 2.5% on Advanced, and 2.25% on Plus; in-person Shopify POS hardware transactions drop further to 2.6%&ndash;2.3% + $0.10.
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-xs uppercase tracking-wider text-[#86829A]">
                    <th class="py-3 pr-4 font-semibold">Shopify Plan</th>
                    <th class="py-3 pr-4 font-semibold">US Monthly / Annual</th>
                    <th class="py-3 pr-4 font-semibold">Online Card Rate</th>
                    <th class="py-3 pr-4 font-semibold">POS In-Person</th>
                    <th class="py-3 pr-4 font-semibold">3rd-Party Penalty</th>
                    <th class="py-3 font-semibold">Upgrade Break-Even GMV</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Basic</td>
                    <td class="py-3 pr-4 tabular-nums">$39/mo ($29 yr)</td>
                    <td class="py-3 pr-4 tabular-nums">2.9% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">2.6% + $0.10</td>
                    <td class="py-3 pr-4 tabular-nums">2.0%</td>
                    <td class="py-3">Starting baseline</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Grow (Shopify)</td>
                    <td class="py-3 pr-4 tabular-nums">$105/mo ($79 yr)</td>
                    <td class="py-3 pr-4 tabular-nums">2.7% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">2.5% + $0.10</td>
                    <td class="py-3 pr-4 tabular-nums">1.0%</td>
                    <td class="py-3 tabular-nums">$33,000/mo ($25k yr; $6,600 3P)</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Advanced</td>
                    <td class="py-3 pr-4 tabular-nums">$399/mo ($299 yr)</td>
                    <td class="py-3 pr-4 tabular-nums">2.5% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">2.4% + $0.10</td>
                    <td class="py-3 pr-4 tabular-nums">0.6%</td>
                    <td class="py-3 tabular-nums">$147,000/mo ($110k yr; $73.5k 3P)</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Shopify Plus</td>
                    <td class="py-3 pr-4 tabular-nums">$2,300/mo</td>
                    <td class="py-3 pr-4 tabular-nums">2.25% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">2.3% + $0.10</td>
                    <td class="py-3 pr-4 tabular-nums">0.2%</td>
                    <td class="py-3 tabular-nums">$760,400/mo ($800.4k vs annual)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Worked US DTC &amp; Cross-Border Order Audits</h2>
              <p class="mt-2 text-sm text-[#5E5B70]">
                1) Domestic US Basic ($65 apparel, $18 COGS, $6 shipping, 1.5% refund drag, $16 CPA, 200 orders/mo):
              </p>
              <ul class="mt-4 space-y-2 text-sm text-[#5E5B70]">
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Gross Order Checkout</span><strong class="tabular-nums text-[#110E1B]">$65.00</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Shopify Payments Basic (2.9% + $0.30)</span><strong class="tabular-nums text-rose-600">-$2.18</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>COGS + Shipping + 1.5% Refund Reserve</span><strong class="tabular-nums text-[#110E1B]">-$24.98</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Pre-Ad Profit ($37.84) minus $16.00 CPA</span><strong class="tabular-nums text-[#110E1B]">$21.84</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Amortized Basic SaaS ($39 ÷ 200 orders)</span><strong class="tabular-nums text-[#110E1B]">-$0.20</strong></li>
                <li class="flex justify-between pt-1 text-[#059669] font-bold"><span>True Net Profit (Break-Even ROAS: 1.72x)</span><strong class="tabular-nums">$21.64 (33.29%)</strong></li>
              </ul>
              <p class="mt-4 pt-3 border-t border-[#110E1B]/[0.06] text-xs text-[#5E5B70]">
                <strong class="text-[#110E1B]">International $100 Order (US Store):</strong> $3.20 base card + $1.00 intl card (+1.0%) + $1.50 gross currency conversion (1.5%) = <strong class="text-[#110E1B]">$5.70</strong> native Shopify Payments fee vs <strong class="text-rose-600">$7.70</strong> if using an external gateway (+2.0% Basic penalty).
              </p>
            </div>

            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-4">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">2026 Shopify Fee Mechanics Built Into This Engine</h2>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">1. Exact $33,000/mo Basic &rarr; Grow Crossover</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Because Grow drops US online processing by 0.20% (2.9% to 2.7%) while raising monthly billing by $66 ($39 to $105), upgrading only saves money above $33,000/mo GMV ($25,000/mo on annual billing). Stores below that volume lose net cash by upgrading prematurely.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">2. April 2026 Gross Currency Conversion Basis</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Shopify Markets calculates currency conversion directly on gross checkout revenue (1.5% for US merchants, 2.0% for UK/CA/EU/AU stores) instead of post-fee net amounts—paired with +1.0% for foreign-issued cards.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">3. Third-Party Gateway Penalty Avoidance</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Running an external card processor on Basic adds an extra 2.0% Shopify penalty ($6,600/mo break-even to Grow&apos;s 1.0% penalty). Enabling Shopify Payments waives that surcharge completely.</p>
              </div>
            </div>
          </div>

          ${sourceRecord ? `
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-7 shadow-[0_2px_8px_rgba(17,14,27,0.03)] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5B70]">
            <div>
              <strong class="text-[#110E1B]">Primary Verification Source:</strong>
              <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-[#110E1B] hover:text-[#6929EC] font-medium ml-1">${sourceRecord.sourceName}</a>
              <span class="block mt-1">${sourceRecord.changeNote}</span>
            </div>
            <span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-3 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>
          </div>` : ''}

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">Frequently Asked Questions About 2026 Shopify Fees</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              ${route.faqs.map(faq => `
                <div>
                  <h3 class="font-semibold text-[#110E1B]">${faq.question}</h3>
                  <p class="mt-1 text-sm text-[#5E5B70]">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Related Storefront &amp; Margin Calculators</h2>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${shopifyCompanions.map(item => `
                <a href="${item.path}" class="block p-4 rounded-xl border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#F7F5FC] transition-colors">
                  <div class="font-semibold text-[#110E1B] text-sm">${item.label}</div>
                  <div class="mt-1 text-xs text-[#5E5B70]">${item.note}</div>
                </a>
              `).join('')}
            </div>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateStripeFeeStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const stripeCompanions = [
    { path: '/stripe-vs-lemon-squeezy-vs-polar-mor', label: 'Stripe Direct vs Managed Payments vs Polar', note: 'Compare Stripe + Stripe Tax against Merchant of Record pricing across SaaS MRR.' },
    { path: '/paypal-fee-calculator', label: 'PayPal 3.49% & Crypto 0.99% Calculator', note: 'Measure Stripe 2.9%+$0.30 savings against PayPal Checkout and BNPL rails.' },
    { path: '/shopify-fee-calculator', label: 'Shopify Payments vs External Stripe', note: 'Check Shopify 0.6%–2.0% penalty costs before connecting external Stripe.' },
    { path: '/payout-statement-auditor', label: 'Stripe Clearing-Date CSV Auditor', note: 'Reconcile Stripe Balance Summary and granular Fee CSV reports locally.' },
    { path: '/product-margin-calculator', label: 'SKU & SaaS Pricing Margin Solver', note: 'Bake Stripe card, billing, and FX cuts into target net retail pricing.' },
    { path: '/break-even-roas-calculator', label: 'Ad ROAS Floor After Processing', note: 'Calculate stop-loss ROAS and allowable CPA net of payment fees.' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B]">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#86829A]">
            <a href="/" class="hover:text-[#110E1B] transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculators" class="hover:text-[#110E1B] transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-[#110E1B] font-medium">Stripe Fee Calculator</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#6929EC]/20 text-[#6929EC] text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 7, 2026 • Cards, ACH $5 Cap, Billing/Tax &amp; Reverse Math
            </div>
            <h1 class="text-3xl sm:text-4xl font-display font-medium tracking-tight text-[#110E1B]">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-[#5E5B70] leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] shadow-[0_2px_8px_rgba(17,14,27,0.03)] p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#110E1B]/[0.06]">
              <div>
                <h2 class="text-lg font-display font-medium text-[#110E1B]">2026 Stripe US Payment Rail &amp; Reverse Invoice Benchmarks</h2>
                <p class="text-sm text-[#5E5B70]">Switch across Online Cards, ACH Direct Debit ($5.00 cap), Terminal, Manual Keyed-In, and Link Instant Bank plus Billing (+0.7%) and Tax (+0.5%).</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-[#5E5B70]">
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Online: 2.9% + $0.30</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">ACH: 0.8% ($5 Cap)</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Terminal: 2.7% + $0.05</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Billing/Tax: +1.2%</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#6929EC]/20">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#6929EC]">US Online Card ($100.00 Charge)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$96.80 Net</div>
                <div class="mt-1 text-xs text-[#5E5B70]">$3.20 fee (3.20% cut) at 2.9% + $0.30; reverse billing $1,030.18 lands $1,000.00 exact</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">B2B $2,500: Card vs ACH Cap</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">Save $69.97</div>
                <div class="mt-1 text-xs text-[#5E5B70]">Reverse Card requires $2,574.97 ($74.97 fee) vs $2,505.00 on 0.8% ACH ($5.00 max cap)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Cross-Border SaaS Stack ($100)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$6.92 Fee</div>
                <div class="mt-1 text-xs text-[#5E5B70]">2.9% Card + 1.5% Intl + 1.0% FX + 0.7% Billing + 0.5% Tax + $0.30 + $0.02 Radar</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">2026 Stripe US Merchant Pricing Matrix</h2>
            <p class="mt-2 text-sm text-[#5E5B70]">
              Stripe layers base acquiring rail pricing with cross-border currency fees and modular SaaS add-ons. Every option below updates live in the interactive panel and reverse invoice solver above.
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-xs uppercase tracking-wider text-[#86829A]">
                    <th class="py-3 pr-4 font-semibold">Stripe Rail / Add-On</th>
                    <th class="py-3 pr-4 font-semibold">2026 US Rate</th>
                    <th class="py-3 pr-4 font-semibold">$100 Net Deposit</th>
                    <th class="py-3 font-semibold">Settlement &amp; Scope Rules</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Online Cards &amp; Wallets</td>
                    <td class="py-3 pr-4 tabular-nums">2.9% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">$96.80</td>
                    <td class="py-3">Domestic US Visa, Mastercard, Amex, Discover, Apple Pay</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Manually Keyed-In Cards</td>
                    <td class="py-3 pr-4 tabular-nums">3.4% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">$96.30</td>
                    <td class="py-3">Includes +0.50% card-not-present manual entry risk surcharge</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Stripe Terminal (In-Person)</td>
                    <td class="py-3 pr-4 tabular-nums">2.7% + $0.05</td>
                    <td class="py-3 pr-4 tabular-nums">$97.25</td>
                    <td class="py-3">Card-present EMV chip and contactless tap hardware</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#059669]">ACH Direct Debit</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">0.8% ($5.00 cap)</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">$99.20 ($2,495/$2.5k)</td>
                    <td class="py-3">Caps at $5.00 once invoice reaches $625 (~4 business day clearing)</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Link Instant Bank Payments</td>
                    <td class="py-3 pr-4 tabular-nums">2.6% + $0.30</td>
                    <td class="py-3 pr-4 tabular-nums">$97.10</td>
                    <td class="py-3">Instant bank confirmation with built-in payment guarantee</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">International Card + FX</td>
                    <td class="py-3 pr-4 tabular-nums">+1.5% Intl / +1.0% FX</td>
                    <td class="py-3 pr-4 tabular-nums">$94.30 (stacked)</td>
                    <td class="py-3">Foreign card surcharge + non-settlement currency conversion</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Billing, Tax &amp; Invoicing</td>
                    <td class="py-3 pr-4 tabular-nums">+0.7% / +0.5% / 0.4%&ndash;0.5%</td>
                    <td class="py-3 pr-4 tabular-nums">$95.60 (Card+Bill+Tax)</td>
                    <td class="py-3">Recurring subscriptions, Tax Basic, and Starter/Plus Invoicing</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Instant Payout &amp; Disputes</td>
                    <td class="py-3 pr-4 tabular-nums">1.5% ($0.50 min) / $15.00</td>
                    <td class="py-3 pr-4 tabular-nums">$95.35 (w/ Instant)</td>
                    <td class="py-3">&lt;30-min debit payout; $15.00 dispute fee; Radar Teams +$0.02</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Worked Examples: Cross-Border SaaS &amp; B2B Reverse Invoices</h2>
              <p class="mt-2 text-sm text-[#5E5B70]">
                Exact calculations matching our unit-tested Stripe math suite across cards, SaaS add-ons, and capped ACH transfers:
              </p>
              <ul class="mt-4 space-y-2 text-sm text-[#5E5B70]">
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$100.00 Domestic Online Card</span><strong class="tabular-nums text-[#110E1B]">-$3.20 fee &rarr; $96.80 net</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$60.00 Stripe Terminal (2.7% + $0.05)</span><strong class="tabular-nums text-[#110E1B]">-$1.67 fee &rarr; $58.33 net</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$100.00 Global SaaS (+Intl+FX+Bill+Tax+Radar)</span><strong class="tabular-nums text-rose-600">-$6.92 fee &rarr; $93.08 net</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$1,000.00 Reverse Invoice (Online Card)</span><strong class="tabular-nums text-[#110E1B]">Bill $1,030.18 &rarr; -$30.18 fee</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$2,500.00 Reverse Invoice (Online Card)</span><strong class="tabular-nums text-[#110E1B]">Bill $2,574.97 &rarr; -$74.97 fee</strong></li>
                <li class="flex justify-between pt-1 text-[#059669] font-bold"><span>$2,500.00 Reverse Invoice (ACH $5.00 Cap)</span><strong class="tabular-nums">Bill $2,505.00 (Save $69.97)</strong></li>
              </ul>
            </div>

            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-4">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">2026 Stripe Reconciliation &amp; Fee Traps Modeled</h2>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">1. Clearing-Date Invoices &amp; Per-Payment FX Logging</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Stripe now finalizes merchant tax invoices by clearing date—itemized per payment rail (cards, Klarna, iDEAL)—and attaches multi-currency settlement fees directly to each individual payment instead of batching them at payout.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">2. Non-Refundable Fees &amp; $15 Dispute Exposure</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Refunded transactions never return original Stripe processing fees, and chargebacks assess $15.00 per dispute. On a $500 cross-border card charge, a refund permanently burns $27.30 in unrecovered fees.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">3. Piecewise Reverse Math for ACH Cap &amp; Instant Floor</h3>
                <p class="text-sm text-[#5E5B70] mt-1">In Reverse Invoice mode, this calculator checks whether ACH hits the $5.00 cap (&ge;$625 gross) or Instant Payout hits the $0.50 floor (&le;$32.83 net before instant) before solving your exact client bill amount.</p>
              </div>
            </div>
          </div>

          ${sourceRecord ? `
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-7 shadow-[0_2px_8px_rgba(17,14,27,0.03)] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5B70]">
            <div>
              <strong class="text-[#110E1B]">Primary Verification Source:</strong>
              <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-[#110E1B] hover:text-[#6929EC] font-medium ml-1">${sourceRecord.sourceName}</a>
              <span class="block mt-1">${sourceRecord.changeNote}</span>
            </div>
            <span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-3 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>
          </div>` : ''}

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">Frequently Asked Questions About 2026 Stripe Fees</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              ${route.faqs.map(faq => `
                <div>
                  <h3 class="font-semibold text-[#110E1B]">${faq.question}</h3>
                  <p class="mt-1 text-sm text-[#5E5B70]">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Related Gateway, MoR &amp; Payout Audit Tools</h2>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${stripeCompanions.map(item => `
                <a href="${item.path}" class="block p-4 rounded-xl border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#F7F5FC] transition-colors">
                  <div class="font-semibold text-[#110E1B] text-sm">${item.label}</div>
                  <div class="mt-1 text-xs text-[#5E5B70]">${item.note}</div>
                </a>
              `).join('')}
            </div>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateAmazonFbaStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const amazonCompanions = [
    { path: '/product-margin-calculator', label: 'SKU Retail Margin & Markup', note: 'Roll FBA fulfillment, fuel & 3PL prep into final retail margin.' },
    { path: '/shopify-fee-calculator', label: 'Shopify DTC vs FBA Comparison', note: 'Compare Amazon referral + FBA stack against direct-to-consumer store fees.' },
    { path: '/us-cbp-de-minimis-800-suspension-calculator', label: 'US CBP Import Duty & Section 301', note: 'Model container duties before inbounding pallets into FBA or AWD.' },
    { path: '/eu-3-euro-low-value-parcel-duty-ioss', label: 'EU Parcel Duty & IOSS VAT', note: 'Check European €3 duty + €2 handling levies for UK/EU FBA expansion.' },
    { path: '/break-even-roas-calculator', label: 'Amazon PPC & Break-Even ACOS/ROAS', note: 'Adjust ad spend ceilings after subtracting 2026 FBA surcharges.' },
    { path: '/payout-statement-auditor', label: 'Seller Settlement CSV Auditor', note: 'Audit Amazon & storefront settlement CSVs locally in browser RAM.' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B]">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#86829A]">
            <a href="/" class="hover:text-[#110E1B] transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculators" class="hover:text-[#110E1B] transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-[#110E1B] font-medium">Amazon FBA Fee Calculator</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#6929EC]/20 text-[#6929EC] text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 6, 2026 • Per-FNSKU Low-Stock, 3.5% Fuel &amp; Q4 Peak
            </div>
            <h1 class="text-3xl sm:text-4xl font-display font-medium tracking-tight text-[#110E1B]">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-[#5E5B70] leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] shadow-[0_2px_8px_rgba(17,14,27,0.03)] p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#110E1B]/[0.06]">
              <div>
                <h2 class="text-lg font-display font-medium text-[#110E1B]">2026 Amazon FBA Fee Stacking Snapshot</h2>
                <p class="text-sm text-[#5E5B70]">Pre-loaded benchmark: 500 units/mo Large Standard (&lt;3 lb) at $29.99 during Q4 peak with &lt;14 days FNSKU supply, single split, and $0.50 3PL prep.</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-[#5E5B70]">
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Base: $3.75/u</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Q4 Peak: +$0.32/u</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">3.5% Fuel: +$0.14/u</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">3PL Prep: +$0.50/u</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#6929EC]/20">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#6929EC]">Combined 2026 Surcharge Drag</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$1,175.00/mo</div>
                <div class="mt-1 text-xs text-[#5E5B70]">+$2.35/unit above non-peak base FBA ($14,100/yr impact; 7.8% of $29.99 price)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Avoidable Penalty Share</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$695.00/mo</div>
                <div class="mt-1 text-xs text-[#5E5B70]">$0.97/u low-inventory + $0.42/u single-split eliminated via 35d FNSKU buffer &amp; AWD</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Total Landed FBA Fee</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$6.10/unit</div>
                <div class="mt-1 text-xs text-[#5E5B70]">Drops to $4.71/unit once avoidable FNSKU and placement penalties are cleared</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">2026 Per-FNSKU Low-Inventory-Level Fee Schedule</h2>
            <p class="mt-2 text-sm text-[#5E5B70]">
              Starting January 15, 2026, Amazon measures historical days of supply (short-term 30-day and long-term 90-day) per individual FNSKU variation rather than parent ASIN, and includes bulky tiers. Keeping 28+ days waives the fee to $0.00 (a rolling 4-week shipment assessment update is scheduled for February 1, 2027).
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-xs uppercase tracking-wider text-[#86829A]">
                    <th class="py-3 pr-4 font-semibold">Days of Supply (FNSKU)</th>
                    <th class="py-3 pr-4 font-semibold">Small Standard (≤16 oz)</th>
                    <th class="py-3 pr-4 font-semibold">Large Standard (≤3 lb)</th>
                    <th class="py-3 pr-4 font-semibold">Large Standard (3–20 lb)</th>
                    <th class="py-3 font-semibold">Small / Large Bulky</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">0 to 13 Days (&lt;14d)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.89 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">$0.97 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">$1.11 / unit</td>
                    <td class="py-3 tabular-nums">$1.85+ / unit</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">14 to 20 Days</td>
                    <td class="py-3 pr-4 tabular-nums">$0.63 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">$0.70 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">$0.87 / unit</td>
                    <td class="py-3 tabular-nums">$1.25 / unit</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">21 to 27 Days</td>
                    <td class="py-3 pr-4 tabular-nums">$0.32 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">$0.36 / unit</td>
                    <td class="py-3 pr-4 tabular-nums">$0.47 / unit</td>
                    <td class="py-3 tabular-nums">$0.65 / unit</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#059669]">28+ Days (Exempt)</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">$0.00</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">$0.00</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">$0.00</td>
                    <td class="py-3 tabular-nums font-semibold text-[#059669]">$0.00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Worked Q4 Peak Unit Audit ($29.99 Large Standard &lt;3 lb)</h2>
              <p class="mt-2 text-sm text-[#5E5B70]">
                Consider a brand selling 500 units/month of a 1.8 lb home accessory at $29.99 during the October 15, 2026 – January 14, 2027 holiday peak window with 11 days of FNSKU supply, single-location inbound, and $0.50 3PL polybag/FNSKU prep.
              </p>
              <ul class="mt-4 space-y-2 text-sm text-[#5E5B70]">
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Base Non-Peak FBA Fulfillment Fee</span><strong class="tabular-nums text-[#110E1B]">$3.75 / u</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Q4 Holiday Peak Fulfillment Delta (Oct 15–Jan 14)</span><strong class="tabular-nums text-[#110E1B]">+$0.32 / u</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>April 17, 2026 3.5% Fuel Surcharge (3.5% × $4.07)</span><strong class="tabular-nums text-rose-600">+$0.14 / u</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>3PL Prep &amp; FNSKU Barcode Labeling (US Prep Ended Jan 1)</span><strong class="tabular-nums text-[#110E1B]">+$0.50 / u</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Low-Inventory Penalty (&lt;14d Supply on FNSKU)</span><strong class="tabular-nums text-rose-600">+$0.97 / u</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>Minimal Split Inbound Placement (1 Location)</span><strong class="tabular-nums text-rose-600">+$0.42 / u</strong></li>
                <li class="flex justify-between pt-1 text-[#059669] font-bold"><span>Total FBA Fulfillment + 2026 Surcharges</span><strong class="tabular-nums">$6.10 / u ($1,175/mo drag)</strong></li>
              </ul>
            </div>

            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-4">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Four 2026 Amazon FBA Rule Changes Built Into This Engine</h2>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">1. Jan 1, 2026 End of US Prep &amp; Item Labeling</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Amazon ended US FBA prep, polybagging, and FNSKU item labeling on January 1, 2026. Sellers must absorb upstream factory labeling or domestic 3PL prep fees ($0.35–$0.85/unit) directly into landed unit economics.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">2. Apr 17, 2026 3.5% Fuel Surcharge Stacking on Peak</h3>
                <p class="text-sm text-[#5E5B70] mt-1">The 3.5% fuel and logistics surcharge introduced April 17, 2026 applies directly to active FBA fulfillment fees—compounding on top of Q4 holiday peak rate increases through January 14, 2027.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">3. AWD &amp; 4+ Split Inbound Placement Shield</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Routing pallets into Amazon Warehousing &amp; Distribution (≥70% trailing 90d auto-replenishment) or using 4+ split shipments eliminates both low-stock and $0.21–$2.16 inbound placement surcharges.</p>
              </div>
            </div>
          </div>

          ${sourceRecord ? `
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-7 shadow-[0_2px_8px_rgba(17,14,27,0.03)] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5B70]">
            <div>
              <strong class="text-[#110E1B]">Primary Verification Source:</strong>
              <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-[#110E1B] hover:text-[#6929EC] font-medium ml-1">${sourceRecord.sourceName}</a>
              <span class="block mt-1">${sourceRecord.changeNote}</span>
            </div>
            <span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-3 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>
          </div>` : ''}

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">Frequently Asked Questions About 2026 Amazon FBA Fees</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              ${route.faqs.map(faq => `
                <div>
                  <h3 class="font-semibold text-[#110E1B]">${faq.question}</h3>
                  <p class="mt-1 text-sm text-[#5E5B70]">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Related Amazon Margin &amp; Tariff Calculators</h2>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${amazonCompanions.map(item => `
                <a href="${item.path}" class="block p-4 rounded-xl border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#F7F5FC] transition-colors">
                  <div class="font-semibold text-[#110E1B] text-sm">${item.label}</div>
                  <div class="mt-1 text-xs text-[#5E5B70]">${item.note}</div>
                </a>
              `).join('')}
            </div>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generatePaypalFeeStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const paypalCompanions = [
    { path: '/stripe-fee-calculator', label: 'Stripe 2.9% + $0.30 Comparison', note: 'Benchmark Stripe domestic card processing and reverse gross-up math.' },
    { path: '/stripe-vs-lemon-squeezy-vs-polar-mor', label: 'MoR Tax & Payout Calculator', note: 'Compare Stripe Managed Payments & Polar when selling digital SaaS globally.' },
    { path: '/shopify-fee-calculator', label: 'Shopify Gateway Penalty Audit', note: 'Measure Shopify 0.6%–2.0% third-party fees when accepting PayPal without Shopify Payments.' },
    { path: '/etsy-fee-calculator', label: 'Etsy Payments vs PayPal Fees', note: 'Inspect regional Etsy payment processing alongside 6.5% transaction fees.' },
    { path: '/payout-statement-auditor', label: 'Payout CSV Reconciliation', note: 'Reconcile PayPal, Stripe, and storefront deposits against bank settlements offline.' },
    { path: '/product-margin-calculator', label: 'Unit Margin After Payment Fees', note: 'Bake Checkout 3.49% or Crypto 0.99% rails into retail SKU pricing.' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B]">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#86829A]">
            <a href="/" class="hover:text-[#110E1B] transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculators" class="hover:text-[#110E1B] transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-[#110E1B] font-medium">PayPal Fee Calculator</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#6929EC]/20 text-[#6929EC] text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 6, 2026 • 3.49% Checkout, 0.99% Crypto Promo &amp; Reverse Gross-Up
            </div>
            <h1 class="text-3xl sm:text-4xl font-display font-medium tracking-tight text-[#110E1B]">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-[#5E5B70] leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] shadow-[0_2px_8px_rgba(17,14,27,0.03)] p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#110E1B]/[0.06]">
              <div>
                <h2 class="text-lg font-display font-medium text-[#110E1B]">2026 PayPal US Merchant Fee &amp; Reverse Invoice Benchmarks</h2>
                <p class="text-sm text-[#5E5B70]">Instant client-side fee calculation across PayPal Checkout, Standard Cards, Pay Later, QR, Micropayments, and Pay with Crypto.</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-[#5E5B70]">
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Checkout: 3.49% + $0.49</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Cards: 2.99% + $0.49</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Crypto: 0.99% Promo</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Intl + FX: +4.50%</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#6929EC]/20">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#6929EC]">US Checkout ($50.00 Order)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$47.76 Net</div>
                <div class="mt-1 text-xs text-[#5E5B70]">$2.24 fee (4.48% effective) at 3.49% + $0.49; Stripe 2.9%+$0.30 is $1.75 ($0.49 lower)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Reverse Invoice ($500.00 Target)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$518.59 Gross</div>
                <div class="mt-1 text-xs text-[#5E5B70]">Recovers $18.59 PayPal fee via ($500 + $0.49) ÷ (1 - 0.0349) so $500.00 lands net</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Global $150: Card FX vs Crypto</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">Save $10.99</div>
                <div class="mt-1 text-xs text-[#5E5B70]">Intl Checkout + 3% FX costs $12.48 (8.32%) vs $1.49 on 0.99% Pay with Crypto</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">2026 PayPal US Commercial Fee Schedule</h2>
            <p class="mt-2 text-sm text-[#5E5B70]">
              PayPal prices US merchant payments by checkout rail rather than a single flat card rate. Cross-border buyers outside the US add +1.50% and currency conversion adds ~3.00%—both bypassed by Pay with Crypto auto-settlement.
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-xs uppercase tracking-wider text-[#86829A]">
                    <th class="py-3 pr-4 font-semibold">PayPal Channel / Rail</th>
                    <th class="py-3 pr-4 font-semibold">2026 Rate</th>
                    <th class="py-3 pr-4 font-semibold">$100 Net Deposit</th>
                    <th class="py-3 font-semibold">Merchant Notes &amp; Scope</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">PayPal Checkout / Venmo</td>
                    <td class="py-3 pr-4 tabular-nums">3.49% + $0.49</td>
                    <td class="py-3 pr-4 tabular-nums">$96.02</td>
                    <td class="py-3">PayPal buttons, Guest Checkout, Venmo &amp; PayPal Invoices</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Standard Credit &amp; Debit Cards</td>
                    <td class="py-3 pr-4 tabular-nums">2.99% + $0.49</td>
                    <td class="py-3 pr-4 tabular-nums">$96.52</td>
                    <td class="py-3">Direct card payments &amp; commercial Goods/Services</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Advanced Cards (Unprotected)</td>
                    <td class="py-3 pr-4 tabular-nums">2.59% + $0.49</td>
                    <td class="py-3 pr-4 tabular-nums">$96.92</td>
                    <td class="py-3">White-label custom card fields without chargeback protection</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">PayPal Pay Later (BNPL)</td>
                    <td class="py-3 pr-4 tabular-nums">4.99% + $0.49</td>
                    <td class="py-3 pr-4 tabular-nums">$94.52</td>
                    <td class="py-3">Pay in 4 &amp; Pay Monthly buyer installment financing</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#059669]">Pay with Crypto (Promo)</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">0.99% + $0.00</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">$99.01</td>
                    <td class="py-3">0.99% promo thru Jul 31, 2027 (1.50% Aug 1); 0% intl/FX spread</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">In-Person QR Code</td>
                    <td class="py-3 pr-4 tabular-nums">2.29% + $0.09</td>
                    <td class="py-3 pr-4 tabular-nums">$97.62</td>
                    <td class="py-3">PayPal / Venmo QR app scan &amp; Zettle POS</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Micropayments (&lt;$10)</td>
                    <td class="py-3 pr-4 tabular-nums">4.99% + $0.09</td>
                    <td class="py-3 pr-4 tabular-nums">$94.92</td>
                    <td class="py-3">Saves $0.40 fixed fee on $6 tips &amp; digital downloads ($5.61 net)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Worked Examples: $80 Domestic, $500 Reverse &amp; $150 Global</h2>
              <p class="mt-2 text-sm text-[#5E5B70]">
                Exact cent-level reconciliations matching our audited JavaScript calculator engine and unit test suite:
              </p>
              <ul class="mt-4 space-y-2 text-sm text-[#5E5B70]">
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$80.00 US Checkout (3.49% + $0.49)</span><strong class="tabular-nums text-[#110E1B]">-$3.28 fee → $76.72 net</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$500.00 Reverse Invoice (1-3d ACH)</span><strong class="tabular-nums text-[#110E1B]">Bill $518.59 → -$18.59 fee</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$2,000.00 Reverse + Instant ($15 Cap)</span><strong class="tabular-nums text-[#110E1B]">Bill $2,088.37 → $2,000.00 net</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$150.00 Intl Checkout + 3% FX (7.99%+$0.49)</span><strong class="tabular-nums text-rose-600">-$12.48 fee → $137.52 net</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$150.00 Pay with Crypto (0.99% Promo)</span><strong class="tabular-nums text-[#059669]">-$1.49 fee → $148.51 net</strong></li>
                <li class="flex justify-between pt-1 text-[#059669] font-bold"><span>Crypto vs Card FX Savings on $150 Intl Order</span><strong class="tabular-nums">+$10.99 retained</strong></li>
              </ul>
            </div>

            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-4">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Hidden PayPal Fee Traps Modeled</h2>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">1. Non-Refundable Fees on Buyer Returns</h3>
                <p class="text-sm text-[#5E5B70] mt-1">When you refund a $150 international order, PayPal returns zero merchant processing fees—meaning the $12.48 deducted at checkout becomes a permanent unrecoverable loss.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">2. Instant Bank Transfer Caps ($0.50 Min / $15.00 Max)</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Cashing out immediately costs 1.50% of your net payout with a $0.50 floor (active under $33.33) and a $15.00 ceiling (active above $1,000). Waiting 1–3 business days for standard ACH costs $0.00.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">3. Reverse Formula With Instant Transfer</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Our reverse mode inverts the instant transfer clamp cleanly before dividing by (1 - Total Rate) so exact invoice amounts match your desired bank deposit down to the penny.</p>
              </div>
            </div>
          </div>

          ${sourceRecord ? `
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-7 shadow-[0_2px_8px_rgba(17,14,27,0.03)] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5B70]">
            <div>
              <strong class="text-[#110E1B]">Primary Verification Source:</strong>
              <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-[#110E1B] hover:text-[#6929EC] font-medium ml-1">${sourceRecord.sourceName}</a>
              <span class="block mt-1">${sourceRecord.changeNote}</span>
            </div>
            <span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-3 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>
          </div>` : ''}

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">Frequently Asked Questions About 2026 PayPal Merchant Fees</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              ${route.faqs.map(faq => `
                <div>
                  <h3 class="font-semibold text-[#110E1B]">${faq.question}</h3>
                  <p class="mt-1 text-sm text-[#5E5B70]">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Related Payment Gateway &amp; Margin Tools</h2>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${paypalCompanions.map(item => `
                <a href="${item.path}" class="block p-4 rounded-xl border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#F7F5FC] transition-colors">
                  <div class="font-semibold text-[#110E1B] text-sm">${item.label}</div>
                  <div class="mt-1 text-xs text-[#5E5B70]">${item.note}</div>
                </a>
              `).join('')}
            </div>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateTikTokUsStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const usCompanions = [
    { path: '/tiktok-shop-fee-calculator-uk', label: 'TikTok Shop UK VAT &amp; £135 Calculator', note: 'Model 9% VAT-inclusive UK rates, 20% HMRC VAT, and 60-day FBT storage.' },
    { path: '/break-even-roas-calculator', label: 'Spark Ads &amp; GMV Max Break-Even ROAS', note: 'Calculate ad stop-loss floors after TikTok 6% referral and creator cuts.' },
    { path: '/payout-statement-auditor', label: 'TikTok Settlement CSV Auditor', note: 'Inspect per-SKU referral deductions, affiliate payouts, and return fees offline.' },
    { path: '/shopify-fee-calculator', label: 'Shopify Payments Margin Benchmark', note: 'Compare 6% bundled TikTok Shop checkout against Shopify 2.9% + $0.30.' },
    { path: '/amazon-fba-low-inventory-fee-calculator', label: 'FBT vs Amazon FBA Logistics Cost', note: 'Weigh TikTok FBT delivery against Amazon 3.5% fuel and low-inventory penalties.' },
    { path: '/product-margin-calculator', label: 'SKU Retail Margin &amp; Wholesale Markup', note: 'Solve retail pricing floors that absorb creator affiliate seeding costs.' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B]">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#86829A]">
            <a href="/" class="hover:text-[#110E1B] transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculators" class="hover:text-[#110E1B] transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-[#110E1B] font-medium">TikTok Shop US Fee Calculator</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#6929EC]/20 text-[#6929EC] text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 13, 2026 &bull; 6.0% US Standard, 5.0% Jewelry &amp; $5 Refund Cap
            </div>
            <h1 class="text-3xl sm:text-4xl font-display font-medium tracking-tight text-[#110E1B]">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-[#5E5B70] leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] shadow-[0_2px_8px_rgba(17,14,27,0.03)] p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#110E1B]/[0.06]">
              <div>
                <h2 class="text-lg font-display font-medium text-[#110E1B]">2026 TikTok Shop US Payout &amp; Return Penalty Benchmarks</h2>
                <p class="text-sm text-[#5E5B70]">Deterministic US marketplace modeling covering referral commissions, buyer shipping fee base, creator affiliate rev-share, FBT logistics, and the 20% Refund Administration Fee ($5.00/SKU cap).</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-[#5E5B70]">
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Standard: 6.0%</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Jewelry: 5.0%</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">New Seller: 3.0%</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Refund Admin: 20% ($5 cap)</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#6929EC]/20">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#6929EC]">Standard US Benchmark ($50.00)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$12.00 Net</div>
                <div class="mt-1 text-xs text-[#5E5B70]">$3.00 referral (6%) + $5.00 creator (10%) + $20 COGS/FBT + $10 CPA = 24.00% margin (2.27x BE-ROAS)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Shipping Base Asymmetry ($35 + $5)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$2.40 vs $5.25</div>
                <div class="mt-1 text-xs text-[#5E5B70]">6% referral hits all $40.00 ($2.40), whereas 15% creator affiliate hits only $35.00 item price ($5.25)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Post-Ship Return Fee ($1,200 SKU)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">$5.00 Cap</div>
                <div class="mt-1 text-xs text-[#5E5B70]">20% of a $60.00 (5%) referral fee equals $12.00, clamped strictly to TikTok US&apos;s $5.00 per-SKU ceiling</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">2026 TikTok Shop US Commission &amp; FBT Rate Card</h2>
            <p class="mt-2 text-sm text-[#5E5B70]">
              Following its April 2024 adjustment, TikTok Shop US anchored standard marketplace referral fees at 6.0% rather than implementing a blanket 8% jump, while reserving reduced rates for select jewelry, pre-owned collectibles, and newly onboarded shops.
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-xs uppercase tracking-wider text-[#86829A]">
                    <th class="py-3 pr-4 font-semibold">TikTok US Fee Tier</th>
                    <th class="py-3 pr-4 font-semibold">2026 Official Rate</th>
                    <th class="py-3 pr-4 font-semibold">$50 Order Cost</th>
                    <th class="py-3 font-semibold">Policy Scope &amp; Exceptions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Standard US Referral Fee</td>
                    <td class="py-3 pr-4 tabular-nums">6.0% flat</td>
                    <td class="py-3 pr-4 tabular-nums">$3.00</td>
                    <td class="py-3">Assessed on (Item Price &minus; Seller Discount + Customer Shipping + Platform Discount)</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Select Jewelry &amp; Pre-Owned</td>
                    <td class="py-3 pr-4 tabular-nums">5.0% (2.9% excess)</td>
                    <td class="py-3 pr-4 tabular-nums">$2.50</td>
                    <td class="py-3">Qualifying luxury categories drop to 2.9% on proceeds exceeding high-value thresholds</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#059669]">New Seller 30-Day Promo</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">3.0% introductory</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">$1.50</td>
                    <td class="py-3">Initial onboarding incentive window prior to standard 6.0% billing</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-rose-600">Refund Administration Fee</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-rose-600">20% of referral</td>
                    <td class="py-3 pr-4 tabular-nums">$0.60 / return</td>
                    <td class="py-3">Capped at $5.00 per SKU on shipped refunds; $0 on pre-ship cancels &amp; creator samples</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Card &amp; Wallet Processing</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">0.0% (Bundled)</td>
                    <td class="py-3 pr-4 tabular-nums">$0.00 extra</td>
                    <td class="py-3">Stripe/card interchange is absorbed by TikTok inside the referral cut</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Fulfilled by TikTok (FBT)</td>
                    <td class="py-3 pr-4 tabular-nums">$1.75 &ndash; $21.50+</td>
                    <td class="py-3 pr-4 tabular-nums">~$4.50 &ndash; $5.00</td>
                    <td class="py-3">Size/weight fulfillment rate plus daily storage once 30&ndash;60 day free window ends</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">US Order Scenarios: Standard, Buyer Shipping &amp; Luxury Tiers</h2>
              <p class="mt-2 text-sm text-[#5E5B70]">
                Audited figures generated by our deterministic US Seller Center math suite covering standard orders, buyer-paid postage, and luxury thresholds:
              </p>
              <ul class="mt-4 space-y-2 text-sm text-[#5E5B70]">
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$50 Standard (6% Ref + 10% Aff + $20 COGS/FBT + $10 CPA)</span><strong class="tabular-nums text-[#110E1B]">$12.00 net (2.27x ROAS)</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$35 Item + $5 Buyer Ship (6% on $40, 15% on $35, 5% Ret)</span><strong class="tabular-nums text-[#110E1B]">$17.83 net ($7.67 fees)</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$40 New Seller 3% Promo (10% Aff, $14 COGS/Ship, $6 CPA)</span><strong class="tabular-nums text-[#059669]">$14.80 net (1.92x ROAS)</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>$1,200 Jewelry Return (5% = $60 Ref &rarr; 20% Admin Cap)</span><strong class="tabular-nums text-rose-600">$5.00 max fee/SKU</strong></li>
                <li class="flex justify-between pt-1 text-[#6929EC] font-bold"><span>$6,000 Luxury Watch (5% &le; $4,500 + 2.9% Excess)</span><strong class="tabular-nums">$268.50 referral fee</strong></li>
              </ul>
            </div>

            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-4">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Three US TikTok Shop Margin Traps Explained</h2>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">1. The 6% vs. 8% Referral Estimate Gap</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Outdated spreadsheets still model a flat 8% US fee from early 2024 leaks. On a $50 SKU at 500 units/month, modeling the verified 6% baseline changes monthly net profit forecasts by $500.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">2. Post-Shipment Refund Administration Drag</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Unlike TikTok Shop UK (which refunds 100% of commission), TikTok Shop US retains 20% of the referral fee up to $5.00 per SKU whenever a shipped parcel comes back.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">3. Platform Vouchers Enter the Referral Base</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Seller-funded coupons shrink the fee base, but platform-funded TikTok coupons count toward the gross settlement sum before the 6% referral rate applies.</p>
              </div>
            </div>
          </div>

          ${sourceRecord ? `
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-7 shadow-[0_2px_8px_rgba(17,14,27,0.03)] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5B70]">
            <div>
              <strong class="text-[#110E1B]">Primary Verification Source:</strong>
              <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-[#110E1B] hover:text-[#6929EC] font-medium ml-1">${sourceRecord.sourceName}</a>
              <span class="block mt-1">${sourceRecord.changeNote}</span>
            </div>
            <span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-3 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>
          </div>` : ''}

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">Frequently Asked Questions: TikTok Shop US Fees (2026)</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              ${route.faqs.map(faq => `
                <div>
                  <h3 class="font-semibold text-[#110E1B]">${faq.question}</h3>
                  <p class="mt-1 text-sm text-[#5E5B70]">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Companion Marketplace, Ad ROAS &amp; Payout Tools</h2>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${usCompanions.map(item => `
                <a href="${item.path}" class="block p-4 rounded-xl border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#F7F5FC] transition-colors">
                  <div class="font-semibold text-[#110E1B] text-sm">${item.label}</div>
                  <div class="mt-1 text-xs text-[#5E5B70]">${item.note}</div>
                </a>
              `).join('')}
            </div>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateTikTokUkStaticContent(route, allRoutes) {
  const sourceRecord = OFFICIAL_SOURCES[route.slug];
  const ukCompanions = [
    { path: '/tiktok-shop-fee-calculator-us', label: 'TikTok Shop US 6% Fee Calculator', note: 'Contrast US 6% referral & 20% refund admin fees against UK VAT-inclusive rules.' },
    { path: '/eu-3-euro-low-value-parcel-duty-ioss', label: 'EU &euro;3 Duty + &euro;2 Handling &amp; IOSS', note: 'Model EU5 cross-border customs duties for parcels leaving UK distribution hubs.' },
    { path: '/payout-statement-auditor', label: 'UK Settlement CSV Auditor', note: 'Audit GBP commission VAT invoices and FBT deductions directly from Seller Center CSVs.' },
    { path: '/shopify-fee-calculator', label: 'Shopify UK Gateway Comparison', note: 'Compare TikTok UK 9% bundled checkout against Shopify Basic &amp; Grow card fees.' },
    { path: '/product-margin-calculator', label: 'Ex-VAT Margin &amp; Retail Pricing Solver', note: 'Isolate 20% HMRC output VAT before setting target UK retail prices.' },
    { path: '/break-even-roas-calculator', label: 'TikTok UK Ads Break-Even ROAS', note: 'Derive exact GBP stop-loss ROAS and allowable CPA net of VAT and FBT postage.' },
  ];

  return `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B]">
      ${getPrerenderHeader(route.path)}

      <main class="flex-1 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#86829A]">
            <a href="/" class="hover:text-[#110E1B] transition-colors">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculators" class="hover:text-[#110E1B] transition-colors">Seller Calculators</a>
            <span aria-hidden="true">/</span>
            <span class="text-[#110E1B] font-medium">TikTok Shop UK Commission &amp; VAT</span>
          </nav>
        </div>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8">
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#6929EC]/20 text-[#6929EC] text-xs font-semibold tracking-wide uppercase mb-3">
              Verified Dec 13, 2026 &bull; UK 9% / 5% Commission, HMRC 20% VAT &amp; &pound;135 OMP
            </div>
            <h1 class="text-3xl sm:text-4xl font-display font-medium tracking-tight text-[#110E1B]">
              ${route.h1}
            </h1>
            <p class="mt-3 text-base sm:text-lg text-[#5E5B70] leading-relaxed">
              ${route.subtitle}
            </p>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] shadow-[0_2px_8px_rgba(17,14,27,0.03)] p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#110E1B]/[0.06]">
              <div>
                <h2 class="text-lg font-display font-medium text-[#110E1B]">2026 TikTok Shop UK &amp; HMRC VAT Settlement Benchmarks</h2>
                <p class="text-sm text-[#5E5B70]">Isolates 20% HMRC output VAT across VAT-registered companies (&gt;&pound;90k), non-VAT sole traders, and overseas sellers shipping under Great Britain&apos;s &pound;135 Online Marketplace (OMP) rule.</p>
              </div>
              <div class="flex flex-wrap gap-2 text-xs font-medium text-[#5E5B70]">
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">UK Standard: 9.0%</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">Tech &amp; Beauty: 5.0%</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">OMP VAT: &le;&pound;135</span>
                <span class="px-2.5 py-1 rounded-[8px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">FBT Storage: 60d Free</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#6929EC]/20">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#6929EC]">UK VAT-Registered (&pound;36.00 Sale)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">&pound;11.16 Net</div>
                <div class="mt-1 text-xs text-[#5E5B70]">&pound;6.00 HMRC VAT &rarr; &pound;30.00 ex-VAT rev, -&pound;3.24 (9%), -&pound;3.60 aff (10%), -&pound;12.00 COGS/FBT (31.00% margin)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">With Fee Invoice VAT Reclaim</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">&pound;11.70 Net</div>
                <div class="mt-1 text-xs text-[#5E5B70]">Recovering &pound;0.54 VAT inside the &pound;3.24 VAT-inclusive commission cuts net TikTok fee to &pound;2.70 (7.5%)</div>
              </div>
              <div class="p-5 rounded-[16px] bg-[#F7F5FC] border border-[#110E1B]/[0.08]">
                <div class="text-xs font-semibold uppercase tracking-wide text-[#5E5B70]">Overseas Parcel (&pound;60 vs &pound;180)</div>
                <div class="mt-1 text-2xl font-bold text-[#110E1B] tabular-nums">&pound;135 Cutoff</div>
                <div class="mt-1 text-xs text-[#5E5B70]">&le;&pound;135 (&pound;60): TikTok remits &pound;10.00 VAT at checkout; &gt;&pound;135 (&pound;180): &pound;0 checkout VAT, buyer pays import VAT</div>
              </div>
            </div>
          </div>
        </section>

        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">2026 TikTok Shop UK Commission, VAT &amp; FBT Structure</h2>
            <p class="mt-2 text-sm text-[#5E5B70]">
              British prices already incorporate 20% VAT at checkout, creating a structural wedge between gross GMV and ex-VAT revenue. TikTok Shop UK deducts its 9% or 5% VAT-inclusive commission on total customer payments before returning 100% of that commission if an order is refunded in full.
            </p>
            <div class="mt-5 overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="border-b border-[#110E1B]/[0.08] text-xs uppercase tracking-wider text-[#86829A]">
                    <th class="py-3 pr-4 font-semibold">UK Fee / Tax Rule</th>
                    <th class="py-3 pr-4 font-semibold">2026 UK Rate</th>
                    <th class="py-3 pr-4 font-semibold">&pound;36 Benchmark Impact</th>
                    <th class="py-3 font-semibold">HMRC &amp; Seller Center Conditions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Standard UK Commission</td>
                    <td class="py-3 pr-4 tabular-nums">9.0% (VAT-inclusive)</td>
                    <td class="py-3 pr-4 tabular-nums">-&pound;3.24 gross (-&pound;2.70 net)</td>
                    <td class="py-3">Calculated on (Net Sales + Buyer Shipping + Platform Discounts &minus; Refunds)</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Electronics &amp; Select Beauty</td>
                    <td class="py-3 pr-4 tabular-nums">5.0% reduced tier</td>
                    <td class="py-3 pr-4 tabular-nums">-&pound;3.75 on &pound;75 tech SKU</td>
                    <td class="py-3">Automatic category reduction for qualifying UK electronics and personal care</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#059669]">Commission Refund Policy</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">100% Credited (&pound;0 fee)</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-[#059669]">+&pound;3.24 returned</td>
                    <td class="py-3">Full refunds return 100% of UK commission; partial returns credit proportionally</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-amber-700">HMRC Standard Output VAT</td>
                    <td class="py-3 pr-4 tabular-nums font-semibold text-amber-700">20% (&pound;90k threshold)</td>
                    <td class="py-3 pr-4 tabular-nums">-&pound;6.00 (1/6 of retail)</td>
                    <td class="py-3">Extracted via Price &minus; (Price &divide; 1.20) for UK VAT-registered sellers</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Overseas &pound;135 OMP Rule</td>
                    <td class="py-3 pr-4 tabular-nums">20% &le;&pound;135 / Import &gt;&pound;135</td>
                    <td class="py-3 pr-4 tabular-nums">-&pound;10.00 on &pound;60 parcel</td>
                    <td class="py-3">TikTok collects VAT up to &pound;135 consignment value; buyer pays import VAT above &pound;135</td>
                  </tr>
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-[#110E1B]">Fulfilled by TikTok (FBT UK)</td>
                    <td class="py-3 pr-4 tabular-nums">Operation + Shipping</td>
                    <td class="py-3 pr-4 tabular-nums">~&pound;2.20 &ndash; &pound;3.80</td>
                    <td class="py-3">Unit pick/pack + delivery plus 60 days free storage on newly inbounded inventory</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Worked GBP Examples: VAT-Registered, Sole Trader &amp; Overseas</h2>
              <p class="mt-2 text-sm text-[#5E5B70]">
                Verified GBP settlement figures matching our UK calculator and HMRC audit tests:
              </p>
              <ul class="mt-4 space-y-2 text-sm text-[#5E5B70]">
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>&pound;36.00 UK VAT-Reg (9% + 10% Aff + &pound;12 COGS/FBT)</span><strong class="tabular-nums text-[#110E1B]">&pound;11.16 net (31.00%)</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>&pound;36.00 UK VAT-Reg + Commission VAT Reclaim (&pound;0.54)</span><strong class="tabular-nums text-[#059669]">&pound;11.70 net (32.50%)</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>&pound;75.00 Electronics (5% + 8% Aff + &pound;35.50 COGS/FBT)</span><strong class="tabular-nums text-[#110E1B]">&pound;17.25 net (23.00%)</strong></li>
                <li class="flex justify-between border-b border-[#110E1B]/[0.04] pb-1.5"><span>&pound;14.99 Sole Trader Non-VAT (9% + 12% Aff + &pound;5.20)</span><strong class="tabular-nums text-[#110E1B]">&pound;6.64 net (0% VAT)</strong></li>
                <li class="flex justify-between pt-1 text-[#6929EC] font-bold"><span>&pound;180.00 Overseas Parcel (&gt;&pound;135 Import VAT)</span><strong class="tabular-nums">&pound;85.80 net (&pound;0 OMP VAT)</strong></li>
              </ul>
            </div>

            <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-4">
              <h2 class="text-xl font-display font-medium text-[#110E1B]">Key UK Accounting &amp; FBT Considerations</h2>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">1. Input VAT Recovery on Seller Center Invoices</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Because TikTok UK&apos;s 9% commission is VAT-inclusive, UK VAT-registered merchants holding valid Seller Center VAT invoices with their VAT number on file can reclaim 1/6 of that commission (&pound;0.54 on &pound;3.24).</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">2. Full Commission Credits on UK Returns</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Unlike US TikTok Shop orders (20% refund admin fee), returned UK orders credit back 100% of TikTok&apos;s commission—leaving only unrecovered outbound FBT postage (&pound;2.20&ndash;&pound;3.80) as sunk cost.</p>
              </div>
              <div>
                <h3 class="font-semibold text-[#110E1B] text-sm">3. Using FBT UK&apos;s 60-Day Free Storage Window</h3>
                <p class="text-sm text-[#5E5B70] mt-1">Fulfilled by TikTok UK separates inbound/pick/pack Operation fees from parcel Shipping fees and grants 60 days of free storage per replenishment cohort before daily aged storage kicks in.</p>
              </div>
            </div>
          </div>

          ${sourceRecord ? `
          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-7 shadow-[0_2px_8px_rgba(17,14,27,0.03)] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5B70]">
            <div>
              <strong class="text-[#110E1B]">Primary Verification Source:</strong>
              <a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="underline text-[#110E1B] hover:text-[#6929EC] font-medium ml-1">${sourceRecord.sourceName}</a>
              <span class="block mt-1">${sourceRecord.changeNote}</span>
            </div>
            <span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-3 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>
          </div>` : ''}

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-2xl font-display font-medium text-[#110E1B]">Frequently Asked Questions: TikTok Shop UK Fees &amp; VAT</h2>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              ${route.faqs.map(faq => `
                <div>
                  <h3 class="font-semibold text-[#110E1B]">${faq.question}</h3>
                  <p class="mt-1 text-sm text-[#5E5B70]">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white border border-[#110E1B]/[0.08] rounded-[24px] p-6 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <h2 class="text-lg font-display font-medium text-[#110E1B]">Related UK, EU Customs &amp; Seller Margin Calculators</h2>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${ukCompanions.map(item => `
                <a href="${item.path}" class="block p-4 rounded-xl border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#F7F5FC] transition-colors">
                  <div class="font-semibold text-[#110E1B] text-sm">${item.label}</div>
                  <div class="mt-1 text-xs text-[#5E5B70]">${item.note}</div>
                </a>
              `).join('')}
            </div>
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function generateDeMinimisTariffStaticContent(route, allRoutes) {
  const ecommerceSiblings = [
    { name: 'TikTok Shop US Fee Calculator', path: '/tiktok-shop-fee-calculator-us', desc: 'Calculate official 2026 TikTok Shop US referral and FBT fees.' },
    { name: 'Shopify Payments Fee Calculator', path: '/shopify-fee-calculator', desc: 'Determine credit card processing cuts and international FX spreads.' },
    { name: 'Etsy Seller Fee Calculator', path: '/etsy-fee-calculator', desc: 'Reconcile 6.5% transaction fees and offsite ad commissions.' },
    { name: 'Product Margin & Markup Calculator', path: '/product-margin-calculator', desc: 'Calculate retail gross margin and wholesale keystone pricing.' },
  ];

  return `
    <div class="w-full min-h-screen bg-slate-50 text-slate-900 font-sans antialiased text-left flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 flex-1 flex flex-col gap-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-500 mb-1">
          <ol class="flex items-center space-x-1.5">
            <li><a href="/" class="hover:text-slate-700 transition-colors">Home</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><a href="/#calculators" class="hover:text-slate-700 transition-colors">Seller Fee &amp; Tariff Calculators</a></li>
            <li><span class="text-slate-400">/</span></li>
            <li><span class="text-slate-800 font-semibold" aria-current="page">De Minimis Tariff Calculator</span></li>
          </ol>
        </nav>

        <section class="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F1FA] border border-[#DCD8EC] text-[#6929EC] font-bold text-xs mb-3">
            Updated for 2026 Rules • 100% Local Browser Execution
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            ${route.h1 || '2026 De Minimis Tariff & Landed Cost Calculator'}
          </h1>
          <p class="text-base text-slate-600 leading-relaxed mb-6 font-normal">
            ${route.subtitle || 'Calculate landed unit economics under Section 321 de minimis suspension, Section 301 China tariffs, and post-de minimis postal clearance fees.'}
          </p>

          <article class="space-y-6 border-t border-slate-100 pt-6">
            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">US Tariff Exclusion Changes &amp; HTS Chapters 84 and 85</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Under updated U.S. customs regulations and trade enforcement actions under 19 U.S.C. § 1321, commercial parcels subject to Section 301 trade remedies no longer qualify for the historic $800 duty-free de minimis exemption. For consumer electronics, mobile accessories, audio hardware, and PCBs classified under Harmonized Tariff Schedule (HTS) Chapter 84 and Chapter 85, direct-from-China shipments now incur mandatory base MFN duties, Section 301 List 3/4A tariffs (7.5%–25%), and carrier postal handling fees.
              </p>
            </section>

            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">Country of Origin Diversification: China vs. Vietnam vs. Mexico vs. India</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Section 301 tariffs apply specifically to merchandise originating from China. Shifting assembly or packaging to partner countries dramatically alters landed cost structures:
              </p>
              <div class="overflow-x-auto border border-slate-200 rounded-xl my-4">
                <table class="w-full text-xs text-left border-collapse">
                  <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <tr>
                      <th class="p-3">Country of Origin</th>
                      <th class="p-3">Base MFN Duty</th>
                      <th class="p-3">Section 301 Surcharge</th>
                      <th class="p-3">2026 Trade Layer</th>
                      <th class="p-3">Trade Agreement Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-mono">
                    <tr>
                      <td class="p-3 font-sans font-bold">China (CN)</td>
                      <td class="p-3">Category Standard</td>
                      <td class="p-3 font-bold text-[#110E1B]">7.5% – 25.0%</td>
                      <td class="p-3 font-bold text-[#110E1B]">12.5% (HTS 9903.05.31)</td>
                      <td class="p-3 font-sans">Full Section 301 Scope</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">Vietnam (VN)</td>
                      <td class="p-3">Category Standard</td>
                      <td class="p-3 text-[#110E1B]">0.0%</td>
                      <td class="p-3 text-[#110E1B]">0.0%</td>
                      <td class="p-3 font-sans">MFN Partner (0% S301)</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">Mexico (MX)</td>
                      <td class="p-3 text-[#110E1B]">0.0% (USMCA)</td>
                      <td class="p-3 text-[#110E1B]">0.0%</td>
                      <td class="p-3 text-[#110E1B]">0.0%</td>
                      <td class="p-3 font-sans">Duty-Free USMCA Qualifying</td>
                    </tr>
                    <tr>
                      <td class="p-3 font-sans font-bold">India (IN)</td>
                      <td class="p-3">Category Standard</td>
                      <td class="p-3 text-[#110E1B]">0.0%</td>
                      <td class="p-3 text-[#110E1B]">0.0%</td>
                      <td class="p-3 font-sans">MFN Partner (0% S301)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">EU July 2026 Customs Reform on Low-Value Parcels (&lt;€150)</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                The European Union has introduced a parallel customs overhaul eliminating the €150 duty-free threshold on consumer consignments. Direct imports into EU member states now face a €3.00 flat customs duty per tariff subheading plus destination VAT (19%–27%) remitted through the Import One-Stop Shop (IOSS). Sellers shipping directly to European customers must collect VAT at checkout to ensure seamless customs clearance.
              </p>
            </section>

            <section>
              <h2 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">Direct Air Dropshipping vs. Domestic US 3PL Bulk Ocean Arbitrage</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                Air express freight ($6–$11 per parcel) compounded by postal clearance fees ($2.77–$5.00) severely degrades unit margins. Consolidating inventory into bulk ocean containers ($1.00–$1.80 per unit freight) and fulfilling via a domestic US 3PL ($5.00–$6.50 pick-and-pack) typically recaptures $2.50 to $6.00 in net profit per order while providing 2-to-4 day domestic delivery.
              </p>
            </section>
          </article>
        </section>

        <!-- FAQs Section -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="border-b border-slate-100 pb-3.5">
                <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Siloed Internal Links -->
        <section class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle">
          <h2 class="text-lg font-bold text-slate-900 mb-3">Related E-Commerce &amp; Fee Calculators</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${ecommerceSiblings.map(s => `
              <a href="${s.path}" class="p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors block text-left">
                <span class="font-bold text-slate-900 text-xs sm:text-sm block mb-1">${s.name}</span>
                <span class="text-xs text-slate-500 block">${s.desc}</span>
              </a>
            `).join('')}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}


function generateProgrammaticStaticContent(progConfig, route, allRoutes) {
  const parentCat = CATEGORIES_FULL.find((c) => c.slug === progConfig.categorySlug);
  const siblingTools = (parentCat ? parentCat.tools : [])
    .filter((t) => t.slug !== route.slug && t.status === "live");
  const pool = [...siblingTools, ...allRoutes].filter(
    (item) => item && item.slug && item.slug !== route.slug && INDEXABLE_KEEP_SLUGS.has(item.slug)
  );
  const bySlug = new Map();
  for (const item of pool) {
    if (!bySlug.has(item.slug)) bySlug.set(item.slug, item);
  }
  const preferred = (progConfig.relatedSlugs || [])
    .filter((s) => s !== route.slug && INDEXABLE_KEEP_SLUGS.has(s) && bySlug.has(s))
    .map((s) => bySlug.get(s));
  const fallbackPool = Array.from(bySlug.values()).filter((item) => !preferred.some((p) => p.slug === item.slug));
  const relatedTools = [...preferred, ...fallbackPool].slice(0, 6);
  const sourceRecord = OFFICIAL_SOURCES[route.slug];

  return `
    <div class="w-full min-h-screen bg-[#F7F5FC] text-[#110E1B] font-sans antialiased flex flex-col">
      ${getPrerenderHeader(route.path)}

      <main class="w-full max-w-[1120px] mx-auto px-6 sm:px-10 py-6 flex-1 flex flex-col gap-6">
        <!-- Breadcrumbs -->
        <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs text-stone-500">
          <a href="/" class="hover:text-stone-900 transition-colors">Home</a>
          <span class="text-stone-300">/</span>
          <a href="/" class="hover:text-stone-900 transition-colors">Seller Calculators</a>
          <span class="text-stone-300">/</span>
          <span class="text-stone-800 font-medium truncate">${progConfig.h1}</span>
        </nav>

        <!-- Header -->
        <section class="border-b border-stone-200/80 pb-4">
          <div class="flex items-center gap-2 mb-1.5">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200/70">
              2026 Verified Workbench
            </span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-900 border border-emerald-200/70">
              100% In-Browser Privacy
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 mb-2">
            ${progConfig.h1}
          </h1>
          <p class="text-sm sm:text-base text-stone-600 max-w-3xl leading-relaxed">
            ${progConfig.subtitle}
          </p>
        </section>

        <!-- Interactive Workbench Container -->
        <section class="bg-white rounded-[20px] border border-stone-200/80 shadow-xs p-5 sm:p-7">
          <div class="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
            <div>
              <h2 class="text-base font-bold text-stone-900">${route.shortTitle || progConfig.h1} — Default Inputs</h2>
              <p class="text-xs text-stone-500">${sourceRecord?.changeNote || progConfig.subtitle}</p>
            </div>
            <span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-stone-100 text-stone-800">
              ${progConfig.vertical.toUpperCase()} Engine
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-3 bg-stone-50/60 p-4 rounded-xl border border-stone-200/60">
              <span class="text-xs font-bold text-stone-700 uppercase tracking-wider block">Preset Configuration</span>
              ${Object.entries(progConfig.presetData).map(([key, val]) => `
                <div class="flex items-center justify-between text-xs py-1 border-b border-stone-200/40">
                  <span class="text-stone-600 font-medium">${key.replace(/([A-Z])/g, " $1").replace(/^./, str => str.toUpperCase())}</span>
                  <span class="font-mono text-stone-900 font-semibold">${typeof val === "boolean" ? (val ? "Active" : "Disabled") : val}</span>
                </div>
              `).join("")}
            </div>

            <div class="space-y-3 bg-emerald-50/40 p-4 rounded-xl border border-emerald-200/60">
              <span class="text-xs font-bold text-emerald-900 uppercase tracking-wider block">Client-Side ${progConfig.vertical} Execution</span>
              <p class="text-xs text-stone-600 leading-relaxed">
                ${route.workedExample?.platformFeeLabel ? `Active schedule: ${route.workedExample.platformFeeLabel}.` : progConfig.workedExample.scenarioTitle}
              </p>
              <div class="p-3 bg-white rounded-lg border border-emerald-200 text-xs font-mono text-emerald-800 font-bold">
                Verified ${sourceRecord?.verifiedDate || 'Dec 2026'} • Local Browser Runtime
              </div>
            </div>
          </div>
        </section>

        <!-- Mathematical Formulas & Variables -->
        <section class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 text-left">
          <h2 class="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-1">${progConfig.h1} — Formulas</h2>
          <p class="text-[12.5px] text-[#5E5B70] mb-5">
            Explicit equations applied inside the ${progConfig.vertical} calculator.
          </p>
          <div class="divide-y divide-[#DCD8EC]">
            ${progConfig.formulaBreakdown.map(f => `
              <div class="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div class="space-y-1 sm:max-w-xs">
                  <span class="font-bold text-[13.5px] text-[#110E1B]">${f.title}</span>
                  <p class="text-[12px] text-[#5E5B70] leading-relaxed">${f.explanation}</p>
                </div>
                <div class="sm:text-right font-mono text-[12.5px] text-[#6929EC] font-semibold break-all">
                  ${f.formula}
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Step-by-Step Worked Example -->
        <section class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 text-left">
          <h2 class="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-1">Worked Example: ${progConfig.workedExample.scenarioTitle}</h2>
          <p class="text-[12.5px] text-[#5E5B70] mb-5">Numerical walkthrough for ${progConfig.workedExample.scenarioTitle}.</p>
          <div class="divide-y divide-[#DCD8EC]">
            ${progConfig.workedExample.narrativeSteps.map(step => `
              <div class="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 text-[13px]">
                <div class="flex items-start gap-3">
                  <span class="font-mono text-[12.5px] font-bold text-[#86829A] tabular-nums mt-0.5">
                    ${String(step.stepNumber).padStart(2, '0')}
                  </span>
                  <div>
                    <span class="font-bold text-[#110E1B] block">${step.label}</span>
                    <span class="font-mono text-[12px] text-[#5E5B70]">${step.calculation}</span>
                  </div>
                </div>
                <span class="font-mono font-bold text-[#6929EC] text-[13px] shrink-0 text-right">
                  ${step.result}
                </span>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- 2026 Industry Benchmarks Table -->
        <section class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 overflow-x-auto text-left">
          <h2 class="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-1">${progConfig.h1} — 2026 Rate Schedule</h2>
          <p class="text-[12.5px] text-[#5E5B70] mb-5">${sourceRecord?.sourceName || progConfig.categoryName} reference schedule.</p>
          <div class="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
            <table class="w-full text-left text-[13px] border-collapse min-w-[500px]">
              <thead class="bg-[#FAF9FD] text-[#110E1B] font-mono text-[11px] uppercase font-bold tracking-wider border-b border-[#DCD8EC]">
                <tr>
                  ${progConfig.benchmarkTable.headers.map(h => `
                    <th class="py-2.5 px-3.5">${h}</th>
                  `).join("")}
                </tr>
              </thead>
              <tbody class="divide-y divide-[#DCD8EC]">
                ${progConfig.benchmarkTable.rows.map(row => `
                  <tr class="hover:bg-[#FAF9FD] transition-colors">
                    ${row.map((cell, idx) => `
                      <td class="py-2.5 px-3.5 ${idx === 0 ? "font-semibold text-[#110E1B]" : "text-[#3B374D]"}">${cell}</td>
                    `).join("")}
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>

        ${(sourceRecord || progConfig.regulatoryNotes) ? `
        <!-- Official 2026 Regulatory & Primary Source Verification -->
        <section class="bg-white rounded-[20px] border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] p-5 sm:p-7 text-left space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-[17px] sm:text-[18px] font-bold text-[#110E1B]">2026 Policy &amp; Primary Source Audit</h2>
            ${sourceRecord ? `<span class="font-mono text-[11px] font-semibold text-[#6929EC] bg-[#F5F2FD] px-2.5 py-1 rounded-full">Verified ${sourceRecord.verifiedDate}</span>` : ''}
          </div>
          ${progConfig.regulatoryNotes ? `<p class="text-[13px] sm:text-[13.5px] text-[#3B374D] leading-relaxed">${progConfig.regulatoryNotes}</p>` : ''}
          ${sourceRecord ? `
          <div class="pt-3 border-t border-[#EAE7F5] text-xs text-[#5E5B70] flex flex-wrap items-center justify-between gap-2">
            <span>
              Primary reference:
              ${sourceRecord.sourceUrl.startsWith('http')
                ? `<a href="${sourceRecord.sourceUrl}" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#110E1B] underline hover:text-[#6929EC]">${sourceRecord.sourceName}</a>`
                : `<a href="${sourceRecord.sourceUrl}" class="font-semibold text-[#110E1B] underline hover:text-[#6929EC]">${sourceRecord.sourceName}</a>`}
            </span>
            <span>Maintained by <a href="/about" class="font-semibold text-[#110E1B] underline hover:text-[#6929EC]">Muhammad Junaid</a></span>
          </div>` : ''}
        </section>` : ''}

        <!-- Niche FAQs -->
        <section class="bg-white rounded-[20px] border border-stone-200/80 shadow-xs p-5 sm:p-7">
          <h2 class="text-lg font-bold text-stone-900 mb-4">Frequently Asked Questions</h2>
          <div class="space-y-3.5">
            ${progConfig.faqs.map(faq => `
              <div class="border-b border-stone-100 pb-3">
                <h3 class="font-bold text-stone-900 text-sm mb-1">${faq.question}</h3>
                <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${faq.answer}</p>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Siloed Related Tools -->
        <section class="bg-white rounded-[20px] border border-stone-200/80 shadow-xs p-5 sm:p-7">
          <h2 class="text-lg font-bold text-stone-900 mb-3">Related ${progConfig.categoryName}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            ${relatedTools.map(s => `
              <a href="${s.path}" class="p-3.5 rounded-xl bg-stone-50/80 hover:bg-stone-100 border border-stone-200 transition-colors block text-left">
                <span class="font-bold text-stone-900 text-xs sm:text-sm block mb-1">${s.name || s.shortTitle || s.h1}</span>
                <span class="text-xs text-stone-500 block line-clamp-2">${s.shortDescription || s.description || s.subtitle || s.desc || ''}</span>
              </a>
            `).join("")}
          </div>
        </section>
      </main>

      ${getPrerenderFooter()}
    </div>
  `;
}

function toIsoDate(verifiedDate, fallback = '2026-12-04') {
  if (!verifiedDate) return fallback;
  const parsed = new Date(`${verifiedDate} UTC`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString().split('T')[0];
}

async function runPrerender() {
  const routesModule = await import('../src/config/routesData.js');
  const ALL_ROUTES = routesModule.ALL_ROUTES;

  console.log(`--- STARTING MULTI-PAGE STATIC PRERENDERING (${ALL_ROUTES.length} PRIMARY ROUTES) ---`);

  if (!fs.existsSync(distDir)) {
    console.error('dist directory does not exist! Please run vite build first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(path.resolve(distDir, 'index.html'), 'utf-8');

  console.log(`Found ${ALL_ROUTES.length} routes to pre-render.`);

  const sitemapUrls = [];

  for (const route of ALL_ROUTES) {
    const slug = route.slug;
    if (!INDEXABLE_KEEP_SLUGS.has(slug)) {
      continue;
    }
    const isHome = slug === '';
    const routeUrl = isHome ? 'https://swiftkithub.com/' : `https://swiftkithub.com/${slug}`;
    const toolObj = CENTRAL_REGISTRY_TOOLS.find((t) => t.slug === slug || t.path === `/${slug}`);
    sitemapUrls.push(routeUrl);

    // Build FAQPage schema
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": route.faqs.map(f => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": f.answer
        }
      }))
    };

    // Software Application Schema (with brand variations, regional coverage & direct canonical URL)
    const parentCat = CATEGORIES_FULL.find((c) =>
      c.tools.some((t) => t.path === route.path || t.slug === route.slug)
    );
    const isMarketing = parentCat?.slug === 'marketing-advertising-calculators';
    const isCommerce = parentCat?.slug === 'ecommerce-shopify-calculators';

    const softwareSchema = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": toolObj?.name || route.h1,
      "alternateName": isHome
        ? [
            "SwiftKitHub",
            "Swift Kit Hub",
            "SwiftKit Hub",
            "Swift KitHub",
            "SwiftKit"
          ]
        : [
            toolObj?.name || route.h1,
            `${toolObj?.name || route.h1} — SwiftKitHub`,
            route.shortTitle || toolObj?.name
          ].filter(Boolean),
      "url": routeUrl,
      "dateModified": toIsoDate(OFFICIAL_SOURCES[slug]?.verifiedDate, '2026-12-04'),
      "operatingSystem": "All",
      "applicationCategory": (isMarketing || isCommerce) ? "BusinessApplication" : "UtilitiesApplication",
      "browserRequirements": "Requires JavaScript. 100% client-side execution.",
      "featureList": [
        "100% client-side execution",
        "Zero server data logging",
        "2026 verified calculation standards",
        "Stateless shareable URL permalinks",
        "Multi-currency support (USD, GBP, EUR, CAD, AUD)"
      ],
      "areaServed": ["US", "GB", "EU", "CA", "AU", "Global"],
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      }
    };

    // Organization + WebSite + Direct Tool ItemList Schema for Knowledge Graph & Direct URL Ranking
    const orgAndSiteSchema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": "https://swiftkithub.com/#website",
          "url": "https://swiftkithub.com/",
          "name": "SwiftKitHub",
          "alternateName": [
            "SwiftKit Hub",
            "swiftkithub",
            "swiftkithub.com"
          ],
          "description": "Free client-side e-commerce fee, US de minimis & EU tariff, payment gateway, ROAS, and payout audit calculators for online sellers.",
          "publisher": { "@id": "https://swiftkithub.com/#organization" }
        },
        {
          "@type": "Organization",
          "@id": "https://swiftkithub.com/#organization",
          "name": "SwiftKitHub",
          "alternateName": "SwiftKit Hub",
          "url": "https://swiftkithub.com/",
          "logo": "https://swiftkithub.com/logo.png",
          "areaServed": ["United States", "United Kingdom", "European Union", "Canada", "Australia", "Global"]
        },
        ...(isHome
          ? [
              {
                "@type": "ItemList",
                "name": "SwiftKitHub E-Commerce & Seller Fee Calculators",
                "itemListElement": ALL_ROUTES.filter(r => r.slug && INDEXABLE_KEEP_SLUGS.has(r.slug) && r.category !== 'legal').map((r, i) => ({
                  "@type": "ListItem",
                  "position": i + 1,
                  "name": r.targetKeyword || r.h1,
                  "description": r.metaDescription,
                  "url": `https://swiftkithub.com/${r.slug}`
                }))
              }
            ]
          : [
              {
                "@type": "BreadcrumbList",
                "itemListElement": [
                  { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://swiftkithub.com/" },
                  { "@type": "ListItem", "position": 2, "name": toolObj?.name || route.shortTitle || route.h1, "item": routeUrl }
                ]
              }
            ])
      ]
    };

    // Build HowTo Schema if workedExample is present
    let howToSchema = null;
    if (route.workedExample && Array.isArray(route.workedExample.narrativeSteps) && route.workedExample.narrativeSteps.length > 0) {
      howToSchema = {
        "@context": "https://schema.org",
        "@type": "HowTo",
        "name": `How to Calculate ${route.shortTitle || route.h1}`,
        "description": route.workedExample.headline || route.metaDescription,
        "step": route.workedExample.narrativeSteps.map((stepItem, idx) => {
          const stepName = typeof stepItem === 'string' ? stepItem.split(':')[0] : (stepItem.step || `Step ${idx + 1}`);
          const stepText = typeof stepItem === 'string' ? stepItem : `${stepItem.step || ''}: ${stepItem.math || ''}. ${stepItem.explanation || ''}`.trim();
          return {
            "@type": "HowToStep",
            "position": idx + 1,
            "name": stepName,
            "text": stepText
          };
        })
      };
    }

    // Construct rich indexable HTML matching the actual component mounted on this route
    const staticContent = isHome
      ? generateHomeStaticContent(route)
      : slug === 'tools'
      ? generateToolsDirectoryStaticContent(route)
      : slug === 'about'
      ? generateAboutStaticContent(route)
      : slug === 'privacy-policy'
      ? generatePrivacyStaticContent(route)
      : slug === 'terms-of-service'
      ? generateTermsStaticContent(route)
      : slug === 'contact'
      ? generateContactStaticContent(route)
      : slug === 'compare-platform-fees'
      ? generateComparePlatformFeesStaticContent(route, ALL_ROUTES)
      : slug === 'ecommerce-formulas-guide'
      ? generateEcommerceFormulasGuideStaticContent(route, ALL_ROUTES)
      : slug === 'utm-link-builder'
      ? generateUtmLinkBuilderStaticContent(route, ALL_ROUTES)
      : (slug === 'us-cbp-de-minimis-800-suspension-calculator' || slug === 'de-minimis-tariff-dropshipping-calculator')
      ? generateDeMinimisTariffStaticContent(route, ALL_ROUTES)
      : slug === 'etsy-fee-calculator'
      ? generateEtsyFeeStaticContent(route, ALL_ROUTES)
      : slug === 'shopify-fee-calculator'
      ? generateShopifyFeeStaticContent(route, ALL_ROUTES)
      : slug === 'amazon-fba-low-inventory-fee-calculator'
      ? generateAmazonFbaStaticContent(route, ALL_ROUTES)
      : slug === 'paypal-fee-calculator'
      ? generatePaypalFeeStaticContent(route, ALL_ROUTES)
      : slug === 'stripe-fee-calculator'
      ? generateStripeFeeStaticContent(route, ALL_ROUTES)
      : slug === 'tiktok-shop-fee-calculator-us'
      ? generateTikTokUsStaticContent(route, ALL_ROUTES)
      : slug === 'tiktok-shop-fee-calculator-uk'
      ? generateTikTokUkStaticContent(route, ALL_ROUTES)
      : PROGRAMMATIC_ROUTES.find((p) => p.slug === slug)
      ? generateProgrammaticStaticContent(PROGRAMMATIC_ROUTES.find((p) => p.slug === slug), route, ALL_ROUTES)
      : generateCalculatorStaticContent(route, ALL_ROUTES);

    // Construct the customized HTML
    let routeHtml = baseHtml;

    // Replace Title
    routeHtml = routeHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${route.title}</title>`);

    // Replace Meta Description
    routeHtml = routeHtml.replace(/<meta name="description" content="[\s\S]*?" \/>/i, `<meta name="description" content="${route.metaDescription}" />`);

    // Replace Canonical
    routeHtml = routeHtml.replace(/<link rel="canonical" href="[\s\S]*?" \/>/i, `<link rel="canonical" href="${routeUrl}" />`);

    // Replace Robots Meta (Phase 1: index, follow on keep routes; noindex, follow on off-niche)
    const isKeepRoute = INDEXABLE_KEEP_SLUGS.has(slug);
    if (!isKeepRoute) {
      routeHtml = routeHtml.replace(/<meta name="robots" content="[\s\S]*?" \/>/i, '<meta name="robots" content="noindex, follow" />');
    } else {
      routeHtml = routeHtml.replace(/<meta name="robots" content="[\s\S]*?" \/>/i, '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />');
    }

    // Replace OpenGraph & Twitter tags
    const ogImageFilename = isHome ? 'default.png' : `${slug}.png`;
    const ogImageUrl = `https://swiftkithub.com/og/${ogImageFilename}`;
    routeHtml = routeHtml.replace(/<meta property="og:title" content="[\s\S]*?" \/>/i, `<meta property="og:title" content="${route.title}" />`);
    routeHtml = routeHtml.replace(/<meta property="og:description" content="[\s\S]*?" \/>/i, `<meta property="og:description" content="${route.metaDescription}" />`);
    routeHtml = routeHtml.replace(/<meta property="og:image" content="[\s\S]*?" \/>/i, `<meta property="og:image" content="${ogImageUrl}" />`);

    // Clean any existing JSON-LD schemas from previous runs
    routeHtml = routeHtml.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

    // Inject JSON-LD schemas (omit SoftwareApplication on noindexed routes)
    const jsonLdBlock = `
    ${isKeepRoute ? `
    <script type="application/ld+json">
    ${JSON.stringify(softwareSchema, null, 2)}
    </script>` : ''}
    <script type="application/ld+json">
    ${JSON.stringify(faqSchema, null, 2)}
    </script>
    <script type="application/ld+json">
    ${JSON.stringify(orgAndSiteSchema, null, 2)}
    </script>
    ${howToSchema ? `
    <script type="application/ld+json">
    ${JSON.stringify(howToSchema, null, 2)}
    </script>` : ''}
    `;
    routeHtml = routeHtml.replace('</head>', `${jsonLdBlock}\n</head>`);

    // Inject pre-rendered static content into #root
    if (routeHtml.includes('<div id="root"></div>')) {
      routeHtml = routeHtml.replace('<div id="root"></div>', `<div id="root">${staticContent}</div>`);
    } else if (routeHtml.includes('<div id="root">')) {
      // If root already has content, replace everything up to </body>
      const rootOpen = '<div id="root">';
      const rootIdx = routeHtml.indexOf(rootOpen);
      const bodyCloseIdx = routeHtml.indexOf('</body>', rootIdx);
      if (rootIdx !== -1 && bodyCloseIdx !== -1) {
        routeHtml = routeHtml.substring(0, rootIdx) + `<div id="root">${staticContent}</div>\n  ` + routeHtml.substring(bodyCloseIdx);
      }
    }

    // Write file
    if (isHome) {
      fs.writeFileSync(path.resolve(distDir, 'index.html'), routeHtml, 'utf-8');
      console.log(`✓ Rendered / (index.html)`);
    } else {
      const targetSubdir = path.resolve(distDir, slug);
      if (!fs.existsSync(targetSubdir)) {
        fs.mkdirSync(targetSubdir, { recursive: true });
      }
      fs.writeFileSync(path.resolve(targetSubdir, 'index.html'), routeHtml, 'utf-8');

      const flatHtmlPath = path.resolve(distDir, `${slug}.html`);
      const flatHtmlDir = path.dirname(flatHtmlPath);
      if (!fs.existsSync(flatHtmlDir)) {
        fs.mkdirSync(flatHtmlDir, { recursive: true });
      }
      fs.writeFileSync(flatHtmlPath, routeHtml, 'utf-8');
      console.log(`✓ Rendered /${slug} (${slug}/index.html & ${slug}.html)`);
    }
  }

  // Pre-render Category Hub Pages only when included in INDEXABLE_CATEGORY_SLUGS
  for (const cat of CATEGORIES_FULL) {
    const isKeepCategory = INDEXABLE_CATEGORY_SLUGS.has(cat.slug);
    if (!isKeepCategory) {
      continue;
    }
    const catUrl = `https://swiftkithub.com/category/${cat.slug}`;
    sitemapUrls.push(catUrl);

    const catTools = cat.tools;
    const staticContent = generateCategoryStaticContent(cat, catTools);
    const catFaqs = getCategoryFaqs(cat);

    // JSON-LD Schemas for Category Hub Page
    const catCollectionSchema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${catUrl}#collection`,
      "name": `${cat.name} — Free 2026 Online Tools`,
      "description": cat.description,
      "url": catUrl,
      "isPartOf": { "@id": "https://swiftkithub.com/#website" }
    };

    const catBreadcrumbsSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://swiftkithub.com/" },
        { "@type": "ListItem", "position": 2, "name": cat.name, "item": catUrl }
      ]
    };

    const catItemListSchema = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `${cat.name} Online Tools`,
      "description": `Complete directory of all ${catTools.length} utilities in the ${cat.name} suite on SwiftKitHub.`,
      "numberOfItems": catTools.length,
      "itemListElement": catTools.map((t, idx) => ({
        "@type": "ListItem",
        "position": idx + 1,
        "name": t.name,
        "description": t.description,
        "url": `https://swiftkithub.com${t.path}`
      }))
    };

    const catFaqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": catFaqs.map((f) => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": f.answer
        }
      }))
    };

    const catOrgAndSiteSchema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://swiftkithub.com/#organization",
          "name": "SwiftKitHub",
          "alternateName": [
            "Swift Kit Hub",
            "SwiftKit Hub",
            "Swift KitHub",
            "SwiftKit",
            "Swift Kit Tools",
            "SwiftKit Calculators",
            "Swift Hub Calculators",
            "SwifKitHub",
            "SwiftKithub"
          ],
          "url": "https://swiftkithub.com/",
          "areaServed": ["United States", "United Kingdom", "European Union", "Canada", "Australia", "Global"]
        },
        {
          "@type": "WebSite",
          "@id": "https://swiftkithub.com/#website",
          "url": "https://swiftkithub.com/",
          "name": "Swift Kit Hub",
          "alternateName": ["SwiftKitHub", "SwiftKit Hub", "SwiftKit"],
          "publisher": { "@id": "https://swiftkithub.com/#organization" }
        }
      ]
    };

    let catHtml = baseHtml;
    catHtml = catHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${cat.name} — Free 2026 Online Tools | SwiftKitHub</title>`);
    catHtml = catHtml.replace(/<meta name="description" content="[\s\S]*?" \/>/i, `<meta name="description" content="${cat.description} Explore ${catTools.length} in-browser utilities on SwiftKitHub with zero data logging." />`);
    catHtml = catHtml.replace(/<link rel="canonical" href="[\s\S]*?" \/>/i, `<link rel="canonical" href="${catUrl}" />`);
    if (isKeepCategory) {
      catHtml = catHtml.replace(/<meta name="robots" content="[\s\S]*?" \/>/i, '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />');
    } else {
      catHtml = catHtml.replace(/<meta name="robots" content="[\s\S]*?" \/>/i, '<meta name="robots" content="noindex, follow" />');
    }

    // Clean existing JSON-LD scripts
    catHtml = catHtml.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

    // Inject JSON-LD schemas
    const jsonLdBlock = `
    <script type="application/ld+json">
    ${JSON.stringify(catCollectionSchema, null, 2)}
    </script>
    <script type="application/ld+json">
    ${JSON.stringify(catBreadcrumbsSchema, null, 2)}
    </script>
    <script type="application/ld+json">
    ${JSON.stringify(catItemListSchema, null, 2)}
    </script>
    <script type="application/ld+json">
    ${JSON.stringify(catFaqSchema, null, 2)}
    </script>
    <script type="application/ld+json">
    ${JSON.stringify(catOrgAndSiteSchema, null, 2)}
    </script>
    `;
    catHtml = catHtml.replace('</head>', `${jsonLdBlock}\n</head>`);

    // Inject static content into #root
    if (catHtml.includes('<div id="root"></div>')) {
      catHtml = catHtml.replace('<div id="root"></div>', `<div id="root">${staticContent}</div>`);
    } else if (catHtml.includes('<div id="root">')) {
      const rootOpen = '<div id="root">';
      const rootIdx = catHtml.indexOf(rootOpen);
      const bodyCloseIdx = catHtml.indexOf('</body>', rootIdx);
      if (rootIdx !== -1 && bodyCloseIdx !== -1) {
        catHtml = catHtml.substring(0, rootIdx) + `<div id="root">${staticContent}</div>\n  ` + catHtml.substring(bodyCloseIdx);
      }
    }

    const catSubdir = path.resolve(distDir, 'category', cat.slug);
    if (!fs.existsSync(catSubdir)) {
      fs.mkdirSync(catSubdir, { recursive: true });
    }
    fs.writeFileSync(path.resolve(catSubdir, 'index.html'), catHtml, 'utf-8');
    console.log(`✓ Rendered /category/${cat.slug} (Complete HTML, ${catTools.length} tools, JSON-LD Schemas)`);
  }

  // Note: /popular and /new are retired (410 Gone via vercel.json); no static HTML emitted.

  // Pre-render Standalone 404.html (for dist/404.html and public/404.html)
  // Ensures <meta name="robots" content="noindex, nofollow" />, 404 title, and semantic fallback markup
  let notFoundHtml = baseHtml;

  // Replace Title
  notFoundHtml = notFoundHtml.replace(/<title>[\s\S]*?<\/title>/i, '<title>404: Page Not Found | SwiftKitHub</title>');

  // Ensure <meta name="robots" content="noindex, nofollow" />
  if (notFoundHtml.includes('<meta name="robots"')) {
    notFoundHtml = notFoundHtml.replace(/<meta name="robots" content="[\s\S]*?" \/>/i, '<meta name="robots" content="noindex, nofollow" />');
  } else {
    notFoundHtml = notFoundHtml.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n</head>');
  }

  // Update Description
  if (notFoundHtml.includes('<meta name="description"')) {
    notFoundHtml = notFoundHtml.replace(
      /<meta name="description" content="[\s\S]*?" \/>/i,
      '<meta name="description" content="This page has moved or been retired on SwiftKitHub. Explore our free client-side e-commerce fee, tariff, and profit calculators." />'
    );
  }

  // Set canonical to 404
  if (notFoundHtml.includes('<link rel="canonical"')) {
    notFoundHtml = notFoundHtml.replace(/<link rel="canonical" href="[\s\S]*?" \/>/i, '<link rel="canonical" href="https://swiftkithub.com/404" />');
  }

  // Clean JSON-LD schemas
  notFoundHtml = notFoundHtml.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

  const notFoundMarkup = `
    <div class="min-h-screen flex flex-col bg-[#F7F5FC] text-[#110E1B] font-sans antialiased">
      <header class="border-b border-[#110E1B]/[0.06] bg-[#F7F5FC] sticky top-0 z-30">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="/" class="inline-flex items-center gap-2.5 shrink-0" aria-label="SwiftKitHub Home">
            <img src="/brand-mark.png" alt="" width="41" height="36" class="h-8 w-auto object-contain shrink-0 select-none" />
            <img src="/brand-wordmark.png" alt="SwiftKitHub" width="149" height="22" class="h-[19px] w-auto object-contain shrink-0 select-none" />
          </a>
          <nav class="flex items-center gap-4 text-sm font-medium text-slate-600">
            <a href="/" class="hover:text-slate-900">Calculators</a>
            <a href="/about" class="hover:text-slate-900">Methodology</a>
          </nav>
        </div>
      </header>

      <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center" role="main" aria-labelledby="fallback-404-title">
        <div class="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 mb-4">
          <span>Error 404</span>
        </div>
        <h1 id="fallback-404-title" class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">
          404: Page Not Found
        </h1>
        <p class="text-slate-600 text-base max-w-xl mx-auto mb-7 leading-relaxed">
          The requested page does not exist or has been retired as part of our e-commerce focus. Pick a seller fee or tariff calculator below or return home.
        </p>

        <div class="flex flex-wrap items-center justify-center gap-3 mb-12">
          <a href="/" class="inline-flex items-center px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold">
            Return to All Seller Calculators
          </a>
        </div>

        <section aria-label="Popular Tools Fallback" class="text-left pt-8 border-t border-slate-200">
          <h2 class="text-base font-bold text-slate-900 mb-4">Core Seller &amp; Tariff Calculators</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <a href="/us-cbp-de-minimis-800-suspension-calculator" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block mb-1">2026 Tariffs</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">US CBP De Minimis ($800) Tariff</span>
              <span class="text-xs text-slate-500 block">Ad valorem &amp; per-item landed duty after Section 321 suspension.</span>
            </a>
            <a href="/eu-3-euro-low-value-parcel-duty-ioss" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block mb-1">2026 Tariffs</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">EU €3 Parcel &amp; IOSS Duty</span>
              <span class="text-xs text-slate-500 block">EU fixed customs duty and IOSS VAT for low-value parcels.</span>
            </a>
            <a href="/etsy-fee-calculator" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">Marketplace</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">Etsy Seller Fee Calculator</span>
              <span class="text-xs text-slate-500 block">Listing, 6.5% transaction, payment processing, and Offsite Ads.</span>
            </a>
            <a href="/shopify-fee-calculator" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">Storefront</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">Shopify Fee Calculator</span>
              <span class="text-xs text-slate-500 block">Compare Basic, Grow, Advanced &amp; Plus rates with third-party surcharges.</span>
            </a>
            <a href="/tiktok-shop-fee-calculator-us" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">Social Commerce</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">TikTok Shop US Fee Calculator</span>
              <span class="text-xs text-slate-500 block">Commission, FBT shipping, and creator affiliate payouts.</span>
            </a>
            <a href="/product-margin-calculator" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">Unit Economics</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">Product Margin Calculator</span>
              <span class="text-xs text-slate-500 block">Compute gross and net profit margins across cost tiers.</span>
            </a>
            <a href="/break-even-roas-calculator" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">Ad Economics</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">Break-Even ROAS Calculator</span>
              <span class="text-xs text-slate-500 block">Calculate required ROAS floor before launching ad spend.</span>
            </a>
            <a href="/payout-statement-auditor" class="p-4 rounded-lg border border-slate-200 hover:border-slate-300 bg-white block">
              <span class="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block mb-1">Reconciliation</span>
              <span class="text-sm font-bold text-slate-900 block mb-1">Payout Statement Auditor</span>
              <span class="text-xs text-slate-500 block">Audit merchant payout CSV exports locally in your browser.</span>
            </a>
          </div>
        </section>
      </main>

      <footer class="border-t border-slate-200 py-8 bg-white text-center text-xs text-slate-500">
        <p>© 2026 SwiftKitHub. Client-Side E-Commerce Fee &amp; Tariff Calculators.</p>
      </footer>
    </div>
  `;

  if (notFoundHtml.includes('<div id="root"></div>')) {
    notFoundHtml = notFoundHtml.replace('<div id="root"></div>', `<div id="root">${notFoundMarkup}</div>`);
  } else if (notFoundHtml.includes('<div id="root">')) {
    const rootOpen = '<div id="root">';
    const rootIdx = notFoundHtml.indexOf(rootOpen);
    const bodyCloseIdx = notFoundHtml.indexOf('</body>', rootIdx);
    if (rootIdx !== -1 && bodyCloseIdx !== -1) {
      notFoundHtml = notFoundHtml.substring(0, rootIdx) + `<div id="root">${notFoundMarkup}</div>\n  ` + notFoundHtml.substring(bodyCloseIdx);
    }
  }

  fs.writeFileSync(path.resolve(distDir, '404.html'), notFoundHtml, 'utf-8');
  fs.writeFileSync(path.resolve(rootDir, 'public/404.html'), notFoundHtml, 'utf-8');
  console.log('✓ Generated dist/404.html and public/404.html (Standalone 404 Shell with noindex and popular tools)');

  // Generate Canonical XML Sitemap with strict hierarchy & lastmod
  const today = new Date().toISOString().split('T')[0];
  const sitemapEntries = [];

  // 1. Homepage (priority 1.0, daily)
  sitemapEntries.push({
    url: 'https://swiftkithub.com/',
    lastmod: today,
    changefreq: 'daily',
    priority: '1.0'
  });

  // 2. Keep Category Hub Pages only (priority 0.8, weekly)
  for (const cat of CATEGORIES_FULL) {
    if (!INDEXABLE_CATEGORY_SLUGS.has(cat.slug)) continue;
    sitemapEntries.push({
      url: `https://swiftkithub.com/category/${cat.slug}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.8'
    });
  }

  // 3. Core Guide & Trust Pages (priority 0.6, monthly)
  const trustAndGuideSlugs = new Set([
    'compare-platform-fees',
    'ecommerce-formulas-guide',
    'about',
    'privacy-policy',
    'terms-of-service',
    'contact'
  ]);

  // 4. Phase 1 Keep Seller Tool & Trust Pages (priority 0.9 / 0.6)
  for (const route of ALL_ROUTES) {
    const slug = route.slug;
    if (!slug) continue; // home handled above
    if (slug === 'popular' || slug === 'new') continue; // non-canonical filter routes excluded
    if (NOINDEX_SCRAPER_TRAP_SLUGS.has(slug)) continue;
    if (!INDEXABLE_KEEP_SLUGS.has(slug)) continue; // Phase 1: exclude noindexed off-niche routes

    if (trustAndGuideSlugs.has(slug) || route.category === 'legal') {
      sitemapEntries.push({
        url: `https://swiftkithub.com/${slug}`,
        lastmod: today,
        changefreq: 'monthly',
        priority: '0.6'
      });
      continue;
    }

    const toolObj = CENTRAL_REGISTRY_TOOLS.find((t) => t.slug === slug || t.path === `/${slug}`);
    if (toolObj && toolObj.status !== 'live') {
      continue; // Exclude coming soon / in-development tools
    }

    sitemapEntries.push({
      url: `https://swiftkithub.com/${slug}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.9'
    });
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map((e) => `  <url>
    <loc>${e.url}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.resolve(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`✓ Generated dist/sitemap.xml and public/sitemap.xml (${sitemapEntries.length} canonical URLs)`);

  // Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /

# Canonical XML Sitemap
Sitemap: https://swiftkithub.com/sitemap.xml
`;
  fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf-8');
  fs.writeFileSync(path.resolve(rootDir, 'public/robots.txt'), robotsTxt, 'utf-8');
  console.log('✓ Generated dist/robots.txt and public/robots.txt');

  // Copy or generate llms.txt in dist
  const publicLlmsPath = path.resolve(__dirname, '../public/llms.txt');
  if (fs.existsSync(publicLlmsPath)) {
    fs.copyFileSync(publicLlmsPath, path.resolve(distDir, 'llms.txt'));
    console.log('✓ Generated dist/llms.txt');
  }

  console.log(`\n--- ALL ${ALL_ROUTES.length} STATIC ROUTES PRE-RENDERED SUCCESSFULLY ---`);
}

runPrerender().catch(err => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
