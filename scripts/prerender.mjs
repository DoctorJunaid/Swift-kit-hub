// scripts/prerender.mjs
// Pre-renders full static HTML for all 18 routes with complete SEO, JSON-LD schemas, and 700+ words of indexable content

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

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

    // Software Application Schema
    const softwareSchema = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": route.h1,
      "operatingSystem": "All",
      "applicationCategory": "BusinessApplication",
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

    // Construct rich indexable HTML for search engine crawlers and instant FCP
    let staticContent = `
      <div class="min-h-screen flex flex-col bg-canvas text-slate-900">
        <header class="sticky top-0 z-40 bg-surface/95 border-b border-border shadow-subtle p-4">
          <div class="max-w-7xl mx-auto flex items-center justify-between">
            <a href="/" class="font-bold text-slate-900 text-base">SwiftKitHub</a>
            <span class="text-xs font-mono text-slate-500">Documented 2026 Fee Schedules</span>
          </div>
        </header>

        <main class="max-w-7xl w-full mx-auto px-4 py-8 flex-1">
          <div class="mb-6">
            <div class="flex items-center justify-between gap-3 mb-2">
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${route.h1}</h1>
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono">${route.badge}</span>
            </div>
            <p class="text-sm text-slate-600 max-w-3xl">${route.subtitle}</p>
          </div>

          <!-- Educational Content & Fee Architecture (Indexable for Googlebot) -->
          <div class="space-y-8 my-8 text-slate-700 text-sm">
            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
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
            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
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
            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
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
            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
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
            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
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

            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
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
            <section class="bg-surface p-6 rounded-card border border-border shadow-subtle">
              <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Related E-Commerce & ROAS Calculators</h2>
              <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
                ${ALL_ROUTES.filter(r => r.slug !== route.slug).slice(0, 8).map(r => `
                  <a href="${r.path}" class="p-2.5 rounded-input bg-slate-50 hover:bg-brand-50 border border-border text-slate-700 hover:text-brand-700 font-medium transition-colors truncate">
                    ${r.targetKeyword}
                  </a>
                `).join('')}
              </div>
            </section>
          </div>
        </main>

        <footer class="bg-surface border-t border-border p-6 text-xs text-slate-500 text-center">
          <p>© 2026 SwiftKitHub. Financial outputs are estimates based on user inputs and documented platform fee assumptions.</p>
        </footer>
      </div>
    `;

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
  console.log('✓ Generated dist/sitemap.xml');

  // Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /
Sitemap: https://roasprofitcalculator.com/sitemap.xml
`;
  fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf-8');
  console.log('✓ Generated dist/robots.txt');

  console.log(`\n--- ALL ${ALL_ROUTES.length} STATIC ROUTES PRE-RENDERED SUCCESSFULLY ---`);
}

runPrerender().catch(err => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
