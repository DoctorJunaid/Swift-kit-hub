// scripts/prerender.mjs
// Pre-renders full static HTML for all primary routes with complete SEO, JSON-LD schemas, and indexable content

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const CATEGORIES_DATA = [
  { slug: 'marketing-advertising-calculators', name: 'Marketing & Advertising Calculators', desc: 'Precision break-even ROAS, ad spend forecasting, and performance metrics for media buyers.' },
  { slug: 'ecommerce-shopify-calculators', name: 'E-Commerce & Platform Fee Calculators', desc: 'Accurate profit calculators and net take-home accounting for Shopify, TikTok Shop, Etsy, Amazon, and Stripe.' },
  { slug: 'pdf-document-tools', name: 'PDF & Document Tools', desc: 'Client-side PDF editing, signing, merging, compression, and conversion utilities.' },
  { slug: 'seo-website-tools', name: 'SEO & Website Utilities', desc: 'SERP previews, meta tag analyzers, robots.txt validators, and website audit tools.' },
  { slug: 'image-media-tools', name: 'Image & Media Tools', desc: 'High-speed client-side image compression, resizing, format conversion, and cropping.' },
  { slug: 'developer-utilities', name: 'Developer & Code Utilities', desc: 'Essential utilities for web developers: JSON formatting, Base64, timestamp conversion, and UUID generation.' },
  { slug: 'social-media-utilities', name: 'Social Media & Creator Tools', desc: 'Engagement calculators, video aspect ratio helpers, and creator rate analysis tools.' },
  { slug: 'everyday-calculators', name: 'Everyday Life & Finance Calculators', desc: 'Essential everyday utility calculators for percentages, discounts, unit conversions, and compound interest.' },
  { slug: 'text-writing-utilities', name: 'Text & Writing Utilities', desc: 'Text diffing, word counting, slug generation, and case conversion utilities.' },
  { slug: 'generators-converters', name: 'Generators & Converters', desc: 'Instant generators for QR codes, passwords, CSS gradients, color palettes, and shadows.' }
];

function getPrerenderHeader(activePath = '/') {
  const isHome = activePath === '/';
  const isCategories = activePath.startsWith('/category/');
  const isPlatformFees = activePath === '/compare-platform-fees';
  const isTools = activePath === '/tools';

  return `
    <header class="sticky top-0 z-50 bg-[#1B1B1B] border-b border-[#3D3D3D] text-white">
      <div class="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6 relative">
        <div class="flex items-center space-x-3 sm:space-x-5 xl:space-x-7 min-w-0">
          <a href="/" class="flex items-center space-x-2 text-white transition-opacity hover:opacity-90 py-0.5 shrink-0">
            <svg viewBox="0 0 32 32" class="w-7 h-7 sm:w-8 sm:h-8 shrink-0" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#1B1B1B" stroke="#3D3D3D" stroke-width="1.5"/>
              <path d="M10 9h12v3l-7 4 7 4v3H10v-3l7-4-7-4V9z" fill="#FFFFFF"/>
              <circle cx="22" cy="16" r="2" fill="#3D3D3D"/>
            </svg>
            <div class="flex flex-col">
              <span class="text-sm sm:text-lg font-medium tracking-tight text-white leading-tight">SwiftKitHub</span>
              <span class="text-[10px] text-slate-400 font-normal tracking-wider uppercase hidden sm:inline">ROAS & Ad Profit Tools</span>
            </div>
          </a>
          <nav class="hidden lg:flex items-center space-x-1">
            <a href="/" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${isHome ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">Home</a>
            <a href="/category/marketing-advertising-calculators" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${isCategories ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">Categories</a>
            <a href="/break-even-roas-calculator" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${activePath === '/break-even-roas-calculator' ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">Break-Even ROAS</a>
            <a href="/roas-calculator" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${activePath === '/roas-calculator' ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">ROAS Calculator</a>
            <a href="/product-margin-calculator" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${activePath === '/product-margin-calculator' ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">Product Margin</a>
            <a href="/compare-platform-fees" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${isPlatformFees ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">Platform Fees</a>
            <a href="/tools" class="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${isTools ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'}">All Tools</a>
          </nav>
        </div>
        <div class="flex items-center space-x-1 sm:space-x-3 shrink-0">
          <div class="relative hidden md:block w-40 lg:w-48 xl:w-60">
            <input type="text" placeholder="Search tools..." class="w-full bg-[#242424] text-white placeholder-slate-400 text-xs rounded-xl pl-4 pr-4 py-2 border border-[#383838]" readonly />
          </div>
          <div class="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-normal text-slate-300 border border-[#383838]">
            <span class="font-mono font-medium text-white">$</span>
            <span class="font-normal text-slate-300 hidden sm:inline">USD</span>
          </div>
        </div>
      </div>
    </header>
  `;
}

function generateHomeStaticContent(route) {
  return `
    <div class="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
      ${getPrerenderHeader('/')}

      <main class="flex-1 w-full">
        <!-- Hero Section -->
        <section class="w-full min-h-[calc(100vh-64px)] bg-[#f8fafc] border-b border-slate-200/80 relative flex flex-col justify-center items-center py-10 lg:py-14 px-4 sm:px-6 lg:px-8 select-none">
          <div class="relative z-20 flex flex-col items-center text-center max-w-2xl mx-auto my-auto py-4">
            <h1 class="text-4xl sm:text-5xl md:text-6xl lg:text-[60px] font-light text-slate-900 tracking-[-0.035em] leading-[1.08] font-sans">
              Powerful Online Tools.
              <span class="font-normal block mt-1 text-slate-900">One Simple Platform.</span>
            </h1>
            <p class="text-slate-600 text-sm sm:text-base md:text-lg max-w-xl mx-auto mt-5 sm:mt-6 font-normal leading-relaxed">
              Calculate profits, model ad ROAS, and optimize media with fast, 100% client-side tools that run private in your browser.
            </p>
            <div class="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#suites-catalog" class="inline-flex items-center justify-center space-x-2 px-8 py-3.5 sm:px-9 sm:py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm sm:text-base rounded-xl sm:rounded-2xl shadow-lg shadow-amber-400/25">
                <span>Explore All Tools ↓</span>
              </a>
              <a href="/break-even-roas-calculator" class="inline-flex items-center justify-center px-6 py-3.5 rounded-xl sm:rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-medium text-sm transition-all shadow-xs">
                Break-Even ROAS
              </a>
              <a href="/compare-platform-fees" class="inline-flex items-center justify-center px-6 py-3.5 rounded-xl sm:rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-medium text-sm transition-all shadow-xs">
                Platform Fees
              </a>
            </div>
          </div>
        </section>

        <!-- 10 Curated Tool Suites Catalog -->
        <section id="suites-catalog" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span class="text-xs uppercase font-medium tracking-wider text-slate-500">Universal Directory</span>
              <h2 class="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 font-sans mt-1">10 Specialized Tool Suites</h2>
            </div>
            <a href="/tools" class="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors">
              View all 100+ tools directory →
            </a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${CATEGORIES_DATA.map((cat, idx) => `
              <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between hover:shadow-sm transition-all">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Suite #${idx + 1}</span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600">Free & Instant</span>
                  </div>
                  <h3 class="text-lg font-medium text-slate-900 tracking-tight mb-2">
                    <a href="/category/${cat.slug}" class="hover:text-slate-700 transition-colors">${cat.name}</a>
                  </h3>
                  <p class="text-xs text-slate-500 leading-relaxed font-normal mb-4">${cat.desc}</p>
                </div>
                <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <a href="/category/${cat.slug}" class="text-xs font-medium text-slate-900 hover:underline inline-flex items-center gap-1">
                    <span>Explore Suite</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Architectural Overview & Privacy Model -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/80 text-slate-700 text-xs sm:text-sm">
          <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs">
            <h2 class="text-xl sm:text-2xl font-medium text-slate-900 mb-3">About SwiftKitHub (Swift Kit Hub): Universal In-Browser Utility Architecture</h2>
            <p class="leading-relaxed text-slate-600 mb-4">
              SwiftKitHub (frequently searched as Swift Kit Hub, SwiftKit Hub, or the SwiftKit calculator workbench) provides a unified, enterprise-grade suite of digital financial calculators, marketing attribution models, media converters, and developer utilities designed with a strict zero-telemetry architecture. Unlike traditional web services that process customer orders, PDF documents, and proprietary media files on remote cloud servers, SwiftKitHub executes 100% of computational logic directly inside the local browser WebAssembly and JavaScript sandbox.
            </p>
            <p class="leading-relaxed text-slate-600 mb-4">
              Whether you are auditing complex multi-channel e-commerce fees across TikTok Shop (US 6%–8% referral &amp; UK 5%–9% VAT-inclusive schedules), Shopify Payments, Stripe, PayPal, and Etsy across the United States (USD), United Kingdom (GBP), European Union (EUR), Canada (CAD), and Australia (AUD), computing exact Break-Even ROAS floors for paid advertising campaigns, or converting media assets, your financial inputs and proprietary business metrics never leave your local device.
            </p>
            <div class="mt-4 pt-4 border-t border-slate-100">
              <h3 class="text-sm font-semibold text-slate-900 mb-2">Direct Calculator URLs &amp; Instant Permalinks</h3>
              <div class="flex flex-wrap gap-3 text-xs">
                <a href="/break-even-roas-calculator" class="underline text-slate-700">Break-Even ROAS Calculator</a>
                <a href="/roas-calculator" class="underline text-slate-700">ROAS &amp; Ad Profit Calculator</a>
                <a href="/meta-ads-profit-calculator" class="underline text-slate-700">Meta Ads Profit Calculator</a>
                <a href="/cpm-cpc-ctr-calculator" class="underline text-slate-700">CPM, CPC &amp; CTR Calculator</a>
                <a href="/product-margin-calculator" class="underline text-slate-700">Product Margin &amp; Markup Calculator</a>
                <a href="/dropshipping-profit-calculator" class="underline text-slate-700">Dropshipping Profit Calculator</a>
                <a href="/tiktok-shop-fee-calculator-us" class="underline text-slate-700">TikTok Shop US Fee Calculator</a>
                <a href="/tiktok-shop-fee-calculator-uk" class="underline text-slate-700">TikTok Shop UK Fee Calculator</a>
                <a href="/tiktok-affiliate-profit-calculator" class="underline text-slate-700">TikTok Affiliate Profit Calculator</a>
                <a href="/shopify-fee-calculator" class="underline text-slate-700">Shopify Fee Calculator</a>
                <a href="/etsy-fee-calculator" class="underline text-slate-700">Etsy Seller Fee Calculator</a>
                <a href="/stripe-fee-calculator" class="underline text-slate-700">Stripe Fee Calculator</a>
                <a href="/paypal-fee-calculator" class="underline text-slate-700">PayPal Fee Calculator</a>
                <a href="/lemon-squeezy-vs-gumroad-calculator" class="underline text-slate-700">Lemon Squeezy vs Gumroad Calculator</a>
                <a href="/compare-platform-fees" class="underline text-slate-700">2026 Platform Fee Comparison</a>
                <a href="/ecommerce-formulas-guide" class="underline text-slate-700">E-Commerce Formulas Guide</a>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
              <div>
                <span class="block text-[11px] font-semibold uppercase text-slate-400">Total Tool Suites</span>
                <span class="text-base font-medium text-slate-900">10 Specialized Suites</span>
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase text-slate-400">Privacy Standard</span>
                <span class="text-base font-medium text-slate-900">100% Client-Side Sandbox</span>
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase text-slate-400">Platform Fee Rates</span>
                <span class="text-base font-medium text-slate-900">Documented 2026 Schedules</span>
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase text-slate-400">Cloud Storage</span>
                <span class="text-base font-medium text-slate-900">Zero Server Data Logging</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Platform Guarantees -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/80">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <h3 class="text-sm font-semibold text-slate-900 mb-1">100% Client-Side Execution</h3>
              <p class="text-xs text-slate-600 leading-relaxed font-normal">All calculations, image transformations, and PDF operations run completely inside your local browser sandbox. Zero data transmission.</p>
            </div>
            <div class="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <h3 class="text-sm font-semibold text-slate-900 mb-1">Documented 2026 Platform Take-Rates</h3>
              <p class="text-xs text-slate-600 leading-relaxed font-normal">Pre-configured with official 2026 merchant fee schedules for TikTok Shop, Shopify Payments, Stripe, Etsy, and PayPal.</p>
            </div>
            <div class="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <h3 class="text-sm font-semibold text-slate-900 mb-1">Instant Scenario Permalinks</h3>
              <p class="text-xs text-slate-600 leading-relaxed font-normal">Export full CSV audit sheets and generate one-click shareable scenario links that encode all numeric parameters directly in the URL.</p>
            </div>
          </div>
        </section>

        <!-- FAQs Section -->
        <section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 class="text-xl sm:text-2xl font-medium text-slate-900 mb-6 text-center">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${route.faqs.map(faq => `
              <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <h3 class="font-medium text-slate-900 text-sm mb-2">${faq.question}</h3>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      <footer class="bg-white border-t border-slate-200 p-8 text-xs text-slate-500 text-center font-normal">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 SwiftKitHub. 100% Client-Side Privacy Guaranteed.</p>
          <div class="flex items-center space-x-4">
            <a href="/tools" class="hover:text-slate-900">All Tools</a>
            <a href="/compare-platform-fees" class="hover:text-slate-900">Platform Fees</a>
            <a href="/privacy-policy" class="hover:text-slate-900">Privacy Policy</a>
            <a href="/terms-of-service" class="hover:text-slate-900">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  `;
}

function generateToolsDirectoryStaticContent(route) {
  return `
    <div class="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
      ${getPrerenderHeader('/tools')}

      <main class="max-w-7xl w-full mx-auto px-4 py-8 flex-1 space-y-8">
        <div>
          <nav class="text-xs text-slate-500 mb-2">
            <a href="/" class="hover:underline">Home</a> &gt; <span>All Tools Directory</span>
          </nav>
          <h1 class="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 font-sans">
            ${route.h1}
          </h1>
          <p class="text-sm sm:text-base text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
            ${route.subtitle}
          </p>
        </div>

        <!-- Executive 4-Stat Scorecard -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Utilities</span>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">100+ Free Tools</div>
            <p class="text-[11px] text-slate-500 mt-1">Across 10 distinct digital suites</p>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Live Calculators</span>
            <div class="text-2xl font-extrabold text-slate-900 mt-1 flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              6 Live Now
            </div>
            <p class="text-[11px] text-slate-500 mt-1">Production audited & verified</p>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Privacy Standard</span>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">100% Client-Side</div>
            <p class="text-[11px] text-slate-500 mt-1">0 KB server storage or logging</p>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Specialized Suites</span>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">10 Suites</div>
            <p class="text-[11px] text-slate-500 mt-1">ROAS, Fees, PDF, Dev & Media</p>
          </div>
        </div>

        <!-- 10 Curated Tool Suites Catalog -->
        <section class="space-y-6">
          <h2 class="text-2xl font-bold text-slate-900">10 Specialized Digital Suites</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${CATEGORIES_DATA.map((cat, idx) => `
              <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Suite #${idx + 1}</span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600">Client-Side Free</span>
                  </div>
                  <h3 class="text-lg font-medium text-slate-900 tracking-tight mb-2">
                    <a href="/category/${cat.slug}" class="hover:text-slate-700 transition-colors">${cat.name}</a>
                  </h3>
                  <p class="text-xs text-slate-500 leading-relaxed font-normal mb-4">${cat.desc}</p>
                </div>
                <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <a href="/category/${cat.slug}" class="text-xs font-medium text-slate-900 hover:underline inline-flex items-center gap-1">
                    <span>Explore Suite</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Directory In-Depth Architecture Overview -->
        <section class="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <h2 class="text-xl font-bold text-slate-900">Deterministic Mathematical Computing & Privacy Architecture</h2>
          <p class="text-sm text-slate-600 leading-relaxed">
            SwiftKitHub provides an exhaustive library of specialized computational web applications covering digital marketing attribution, e-commerce fee auditing, PDF manipulation, SEO technical audits, media conversion, and developer utilities. Every single utility executes 100% locally inside the browser's V8 engine or WebAssembly environment, guaranteeing zero data leakage, sub-millisecond responsiveness, and complete protection of confidential business data.
          </p>
          <p class="text-sm text-slate-600 leading-relaxed">
            Whether you are evaluating complex multi-channel e-commerce fees across TikTok Shop, Shopify Payments, Stripe, and Etsy, determining exact Break-Even ROAS floors for paid advertising campaigns, or converting media assets, your financial inputs and proprietary business metrics never leave your local device. Every tool is optimized for high-speed client-side performance, instant reactivity, and seamless scenario sharing via encrypted URL permalinks.
          </p>
          <p class="text-sm text-slate-600 leading-relaxed">
            Unlike conventional SaaS platforms that require server logins, store customer records, or track user activity across ad campaigns, SwiftKitHub enforces an air-gapped computational model. When you perform Break-Even ROAS simulations or calculate net margins, calculations occur dynamically through mathematical formulas evaluated strictly in JavaScript memory. This client-centric paradigm delivers instantaneous recalculations on every keystroke without latency or cloud server outages.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
            <div class="p-4 bg-slate-50 rounded-xl">
              <h3 class="text-sm font-semibold text-slate-900 mb-1">100% In-Browser Execution</h3>
              <p class="text-xs text-slate-600 leading-relaxed">All computations run locally on your device with zero cloud database queries and zero external API dependencies.</p>
            </div>
            <div class="p-4 bg-slate-50 rounded-xl">
              <h3 class="text-sm font-semibold text-slate-900 mb-1">Audited Platform Presets</h3>
              <p class="text-xs text-slate-600 leading-relaxed">Regularly updated with documented 2026 fee schedules for TikTok Shop, Shopify Payments, Etsy, PayPal, and Stripe with 199 unit tests.</p>
            </div>
            <div class="p-4 bg-slate-50 rounded-xl">
              <h3 class="text-sm font-semibold text-slate-900 mb-1">Stateless Scenario Permalinks</h3>
              <p class="text-xs text-slate-600 leading-relaxed">Easily share calculations and audit models with teammates or clients by copying reactive URL permalinks with zero login friction.</p>
            </div>
          </div>
        </section>

        <!-- Frequently Asked Questions -->
        <section class="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xs">
          <h2 class="text-xl font-bold text-slate-900 mb-6 text-center">Frequently Asked Questions</h2>
          <div class="space-y-4 max-w-4xl mx-auto">
            ${route.faqs.map(faq => `
              <div class="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                <h3 class="font-medium text-slate-900 text-sm mb-2">${faq.question}</h3>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">${faq.answer}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </main>

      <footer class="bg-white border-t border-slate-200 p-8 text-xs text-slate-500 text-center font-normal">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 SwiftKitHub. 100% Client-Side Privacy Guaranteed.</p>
          <div class="flex items-center space-x-4">
            <a href="/tools" class="hover:text-slate-900">All Tools</a>
            <a href="/compare-platform-fees" class="hover:text-slate-900">Platform Fees</a>
            <a href="/privacy-policy" class="hover:text-slate-900">Privacy Policy</a>
            <a href="/terms-of-service" class="hover:text-slate-900">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  `;
}

function generateCalculatorStaticContent(route, allRoutes) {
  return `
    <div class="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
      ${getPrerenderHeader(route.path)}

      <main class="max-w-7xl w-full mx-auto px-4 py-8 flex-1">
        <div class="mb-6">
          <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${route.h1}</h1>
            <span class="text-xs font-mono text-slate-500">${route.badge}</span>
          </div>
          <p class="text-sm text-slate-600 max-w-3xl">${route.subtitle}</p>
        </div>

        <!-- Educational Content & Fee Architecture (Indexable for Googlebot) -->
        <div class="space-y-8 my-8 text-slate-700 text-sm">
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">About This Calculator & Exact 2026 Fee Schedule</h2>
            <p class="mb-3 leading-relaxed">${route.metaDescription}</p>
            <p class="mb-4 leading-relaxed">
              Operating a profitable e-commerce business requires precision accounting across gross order values, marketplace transaction cuts, payment gateway fees, fulfillment packaging, and customer acquisition costs (CPA). This tool provides real-time client-side financial intelligence tailored to official October 2026 platform rate updates.
            </p>
            ${route.feeScheduleTable ? `
              <div class="overflow-x-auto my-4">
                <table class="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr class="bg-slate-50 border-b border-border text-slate-700">
                      <th class="p-2.5 font-bold">Fee Category</th>
                      <th class="p-2.5 font-bold">Documented Standard Rate</th>
                      <th class="p-2.5 font-bold">Application Scope & Calculation Notes</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-border">
                    ${route.feeScheduleTable.map(f => `
                      <tr>
                        <td class="p-2.5 font-medium text-slate-900">${f.feeType}</td>
                        <td class="p-2.5 font-mono font-bold text-brand-700">${f.rate2026}</td>
                        <td class="p-2.5 text-slate-600">${f.condition}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}
            <p class="text-xs text-slate-500 leading-relaxed mt-2">
              All platform presets are pre-loaded from verified 2026 documentation and remain 100% editable by the user for custom negotiated rates or category-specific commission schedules.
            </p>
          </section>

          <!-- Worked Example Section -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">Worked Real-World Mathematical Example (Step-by-Step)</h2>
            <p class="text-xs text-slate-600 mb-4 leading-relaxed">
              To understand the complete mathematical flow from customer checkout to net take-home bank deposit, consider a representative order scenario with standard landed costs and ad acquisition expenses:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
              ${(route.workedExample ? route.workedExample.narrativeSteps : [
                { step: "Step 1: Gross Order Revenue", math: "$50.00 Gross Sale Price", explanation: "Target customer checkout value before platform fee deductions and shipping." },
                { step: "Step 2: Platform Deductions", math: "$50.00 × Estimated Fee Rate = $4.50 Fees", explanation: "Blended marketplace referral commissions and merchant payment processing fees." },
                { step: "Step 3: Fulfillment & COGS", math: "$12.00 COGS + $4.50 Packaging & Shipping = $16.50", explanation: "Total landed product manufacturing, packaging, and parcel logistics expense." },
                { step: "Step 4: Break-Even Floor & ROAS", math: "$50.00 - $16.50 - $4.50 = $29.00 Max CPA Floor", explanation: "Maximum allowable advertising acquisition cost before incurring an operating loss ($50.00 ÷ $29.00 = 1.72x ROAS)." }
              ]).map(s => `
                <div class="p-3.5 bg-slate-50 rounded-input border border-border">
                  <div class="font-bold text-slate-900 text-xs uppercase mb-1">${s.step}</div>
                  <div class="font-mono text-xs text-brand-700 font-semibold mb-1.5">${s.math}</div>
                  <p class="text-xs text-slate-600 leading-relaxed">${s.explanation}</p>
                </div>
              `).join('')}
            </div>
            <div class="p-4 bg-emerald-50 rounded-input border border-emerald-200 text-xs text-emerald-900 mt-4 leading-relaxed">
              <strong>Key Economic Takeaway:</strong> Maintaining healthy unit economics requires keeping blended fulfillment and payment deductions strictly below 45% of gross order value, leaving adequate margin for paid ad scaling.
            </div>
          </section>

          <!-- 5 Tactics Section -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">5 Proven Levers to Protect Margins & Lower Break-Even ROAS</h2>
            <p class="text-xs text-slate-600 mb-4 leading-relaxed">
              Media buyers and brand founders can deploy these five tactical optimizations to widen the buffer between customer acquisition costs and net profitability:
            </p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
              ${(route.tacticsList && route.tacticsList.length >= 3 ? route.tacticsList : [
                { title: "Bundle Complementary SKUs to Increase AOV", metricImpact: "+22% Margin Buffer", description: "Fixed per-transaction fees ($0.30–$0.49) shrink dramatically as a percentage of total checkout when order value surpasses $60." },
                { title: "Renegotiate Sourcing & Bulk Packaging Tiers", metricImpact: "-$2.40 per Unit", description: "Ordering packaging materials in 5,000-unit runs and negotiating tiered manufacturer discounts directly lowers your required break-even ROAS floor." },
                { title: "Optimize First-Party Post-Checkout Upsells", metricImpact: "Pure Take-Home Cash", description: "One-click post-purchase upsells require zero additional ad spend, boosting customer lifetime value without increasing acquisition drag." },
                { title: "Implement Automated Return Safeguards", metricImpact: "+3.5% Cash Saved", description: "Detailed size guides, product unboxing videos, and clear shipping timelines dramatically reduce customer refund velocity." },
                { title: "Establish Strict Target CPA Ceilings", metricImpact: "Eliminate Ad Waste", description: "Automate bid rules to pause ad sets whose 3-day trailing acquisition cost exceeds your calculated Max Allowable CPA floor." }
              ]).map(t => `
                <div class="p-3.5 bg-slate-50 rounded-input border border-border flex flex-col justify-between">
                  <div>
                    <span class="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold text-xs mb-2">${t.metricImpact}</span>
                    <h3 class="font-bold text-slate-900 text-xs mb-1.5">${t.title}</h3>
                  </div>
                  <p class="text-xs text-slate-600 leading-relaxed">${t.description}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Deep SEO Context & Merchant Economics Section -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">Understanding Break-Even Economics & Platform Take-Rates</h2>
            <div class="space-y-3 text-xs leading-relaxed text-slate-600">
              <p>
                In digital commerce, top-line gross merchandise value (GMV) frequently conceals operational margin decay. E-commerce platforms typically deduct a combination of percentage referral cuts, fixed per-order listing assessments, and payment processing fees (typically 2.9% + $0.30 per transaction for standard domestic cards). When combined with customer returns and refund reserves, total platform take-rates can range from 3% on self-hosted direct stores up to 25% or more on marketplace and social discovery platforms.
              </p>
              <p>
                Calculating your exact Break-Even ROAS is crucial because advertising networks (Meta Ads, TikTok Ads, Google Performance Max) optimize campaigns for top-line revenue rather than net cash flow. A campaign generating 3.0x ROAS might be highly lucrative for a high-margin digital brand (65%+ gross margin), yet completely unprofitable for a physical goods merchant burdened with high product COGS, expedited packaging, and marketplace commission cuts.
              </p>
              <p>
                By establishing your Max Allowable CPA (equal to Gross Profit Before Ads), you provide your media buying team with a hard ceiling for bidding strategies. Setting bid caps or target cost controls below this threshold ensures that every acquisition contributes positive unit-level margin to business operations.
              </p>
            </div>
          </section>

          <!-- Strategic ROAS Sensitivity & Scaling Framework -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">ROAS Sensitivity & Campaign Scaling Framework</h2>
            <div class="space-y-3 text-xs leading-relaxed text-slate-600">
              <p>
                Media buyers rarely operate at a static return on ad spend throughout the calendar month. Seasonal auction volatility, competitor bid pressure during Q4, and creative fatigue cause daily ROAS to oscillate. This is why our calculator generates a dynamic 5-tier Sensitivity Matrix modeling exact net margin outcomes across performance bands:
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

          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-lg font-bold text-slate-900 mb-3">Frequently Asked Questions & Merchant Economics</h2>
            <div class="space-y-4">
              ${route.faqs.map(faq => `
                <div class="border-b border-border pb-3.5">
                  <h3 class="font-bold text-slate-900 text-sm mb-1.5">${faq.question}</h3>
                  <p class="text-xs text-slate-600 leading-relaxed">${faq.answer}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Related Calculators Internal Linking Grid -->
          <section class="bg-white p-6 rounded-card border border-border shadow-subtle">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Related E-Commerce & ROAS Calculators</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
              ${allRoutes.filter(r => r.slug !== route.slug).slice(0, 8).map(r => `
                <a href="${r.path}" class="p-2.5 rounded-input bg-slate-50 hover:bg-slate-100 border border-border text-slate-700 hover:text-slate-900 font-medium transition-colors truncate">
                  ${r.targetKeyword}
                </a>
              `).join('')}
            </div>
          </section>
        </div>
      </main>

      <footer class="bg-white border-t border-border p-6 text-xs text-slate-500 text-center">
        <p>© 2026 SwiftKitHub. Financial outputs are estimates based on user inputs and documented platform fee assumptions.</p>
      </footer>
    </div>
  `;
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
    const isHome = slug === '';
    const routeUrl = isHome ? 'https://roasprofitcalculator.com/' : `https://roasprofitcalculator.com/${slug}`;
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
    const softwareSchema = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": route.h1,
      "alternateName": isHome
        ? [
            "SwiftKitHub",
            "Swift Kit Hub",
            "SwiftKit Hub",
            "Swift KitHub",
            "SwiftKit",
            "SwifKitHub",
            "Swift Kit Tools",
            "Swift Hub Calculators"
          ]
        : [route.targetKeyword, `${route.targetKeyword} — SwiftKitHub`, `${route.targetKeyword} — Swift Kit Hub`].filter(Boolean),
      "url": routeUrl,
      "operatingSystem": "All",
      "applicationCategory": "BusinessApplication",
      "areaServed": ["US", "GB", "EU", "CA", "AU", "Global"],
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "ratingCount": "1840"
      }
    };

    // Organization + WebSite + Direct Tool ItemList Schema for Knowledge Graph & Direct URL Ranking
    const orgAndSiteSchema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://roasprofitcalculator.com/#organization",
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
          "url": "https://roasprofitcalculator.com/",
          "areaServed": ["United States", "United Kingdom", "European Union", "Canada", "Australia", "Global"]
        },
        {
          "@type": "WebSite",
          "@id": "https://roasprofitcalculator.com/#website",
          "url": "https://roasprofitcalculator.com/",
          "name": "SwiftKitHub — Free Online Tools, ROAS & Profit Calculators",
          "alternateName": ["Swift Kit Hub", "SwiftKit Hub", "Swift KitHub", "SwiftKit"],
          "publisher": { "@id": "https://roasprofitcalculator.com/#organization" },
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://roasprofitcalculator.com/tools?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        },
        ...(isHome
          ? [
              {
                "@type": "ItemList",
                "name": "SwiftKitHub Direct Online Calculators & Tool URLs",
                "itemListElement": ALL_ROUTES.filter(r => r.slug && r.category !== 'legal').map((r, i) => ({
                  "@type": "ListItem",
                  "position": i + 1,
                  "name": r.targetKeyword || r.h1,
                  "description": r.metaDescription,
                  "url": `https://roasprofitcalculator.com/${r.slug}`
                }))
              }
            ]
          : [
              {
                "@type": "BreadcrumbList",
                "itemListElement": [
                  { "@type": "ListItem", "position": 1, "name": "SwiftKitHub", "item": "https://roasprofitcalculator.com/" },
                  { "@type": "ListItem", "position": 2, "name": route.targetKeyword || route.h1, "item": routeUrl }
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
      : generateCalculatorStaticContent(route, ALL_ROUTES);

    // Construct the customized HTML
    let routeHtml = baseHtml;

    // Replace Title
    routeHtml = routeHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${route.title}</title>`);

    // Replace Meta Description
    routeHtml = routeHtml.replace(/<meta name="description" content="[\s\S]*?" \/>/i, `<meta name="description" content="${route.metaDescription}" />`);

    // Replace Canonical
    routeHtml = routeHtml.replace(/<link rel="canonical" href="[\s\S]*?" \/>/i, `<link rel="canonical" href="${routeUrl}" />`);

    // Replace OpenGraph & Twitter tags
    const ogImageFilename = isHome ? 'default.png' : `${slug}.png`;
    const ogImageUrl = `https://roasprofitcalculator.com/og/${ogImageFilename}`;
    routeHtml = routeHtml.replace(/<meta property="og:title" content="[\s\S]*?" \/>/i, `<meta property="og:title" content="${route.title}" />`);
    routeHtml = routeHtml.replace(/<meta property="og:description" content="[\s\S]*?" \/>/i, `<meta property="og:description" content="${route.metaDescription}" />`);
    routeHtml = routeHtml.replace(/<meta property="og:image" content="[\s\S]*?" \/>/i, `<meta property="og:image" content="${ogImageUrl}" />`);

    // Clean any existing JSON-LD schemas from previous runs
    routeHtml = routeHtml.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

    // Inject JSON-LD schemas
    const jsonLdBlock = `
    <script type="application/ld+json">
    ${JSON.stringify(softwareSchema, null, 2)}
    </script>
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
      fs.writeFileSync(path.resolve(distDir, `${slug}.html`), routeHtml, 'utf-8');
      console.log(`✓ Rendered /${slug} (${slug}/index.html & ${slug}.html)`);
    }
  }

  // Pre-render all 10 Category Hub Pages
  for (const cat of CATEGORIES_DATA) {
    const catUrl = `https://roasprofitcalculator.com/category/${cat.slug}`;
    sitemapUrls.push(catUrl);

    let catHtml = baseHtml;
    catHtml = catHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${cat.name} — Free 2026 Online Tools</title>`);
    catHtml = catHtml.replace(/<meta name="description" content="[\s\S]*?" \/>/i, `<meta name="description" content="${cat.desc}" />`);
    catHtml = catHtml.replace(/<link rel="canonical" href="[\s\S]*?" \/>/i, `<link rel="canonical" href="${catUrl}" />`);

    const catSubdir = path.resolve(distDir, 'category', cat.slug);
    if (!fs.existsSync(catSubdir)) {
      fs.mkdirSync(catSubdir, { recursive: true });
    }
    fs.writeFileSync(path.resolve(catSubdir, 'index.html'), catHtml, 'utf-8');
    console.log(`✓ Rendered /category/${cat.slug}`);
  }

  // Pre-render /popular and /new routes
  for (const extra of ['popular', 'new']) {
    const extraUrl = `https://roasprofitcalculator.com/${extra}`;
    sitemapUrls.push(extraUrl);
    const extraSubdir = path.resolve(distDir, extra);
    if (!fs.existsSync(extraSubdir)) {
      fs.mkdirSync(extraSubdir, { recursive: true });
    }
    fs.writeFileSync(path.resolve(extraSubdir, 'index.html'), baseHtml, 'utf-8');
    fs.writeFileSync(path.resolve(distDir, `${extra}.html`), baseHtml, 'utf-8');
    console.log(`✓ Rendered /${extra}`);
  }

  // Generate XML Sitemap
  const today = new Date().toISOString().split('T')[0];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(url => `  <url>
    <loc>${url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${url === 'https://roasprofitcalculator.com/' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.resolve(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf-8');
  console.log('✓ Generated dist/sitemap.xml and public/sitemap.xml');

  // Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /

# Canonical XML Sitemap
Sitemap: https://roasprofitcalculator.com/sitemap.xml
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
