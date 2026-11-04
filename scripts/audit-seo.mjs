// scripts/audit-seo.mjs
// Automated Technical SEO, Siloing, Breadcrumb, and Compliance Quality Gate

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';
import { ALL_ROUTES } from '../src/config/routesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

// Load categories & tools using esbuild
const catSource = fs.readFileSync(path.resolve(rootDir, 'src/config/categories.ts'), 'utf-8');
const catTranspiled = esbuild.transformSync(catSource, { loader: 'ts', format: 'cjs' }).code;
const catModule = { exports: {} };
const runCat = new Function('module', 'exports', catTranspiled);
runCat(catModule, catModule.exports);
const { CATEGORIES, ALL_TOOLS } = catModule.exports;

const NOINDEX_SCRAPER_TRAP_SLUGS = new Set([
  'unit-converter',
  'tip-calculator',
  'age-calculator',
  'percentage-calculator',
  'random-number-generator',
  'lorem-ipsum-generator',
  'discount-calculator',
]);

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName} - ${details}`);
    failed++;
  }
}

console.log('--- STARTING COMPLETE TECHNICAL SEO & ARCHITECTURE QUALITY GATE ---');

// 1. Audit sitemap.xml and robots.txt
const sitemapPath = path.resolve(distDir, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'dist/sitemap.xml exists');
if (fs.existsSync(sitemapPath)) {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf-8');
  assert(sitemapContent.includes('<urlset') && sitemapContent.includes('https://swiftkithub.com/'), 'sitemap.xml contains valid XML and root URL');

  // Verify all 10 Category Hubs are present in sitemap
  for (const cat of CATEGORIES) {
    assert(sitemapContent.includes(`https://swiftkithub.com/category/${cat.slug}`), `sitemap.xml includes category: /category/${cat.slug}`);
  }

  // Verify non-canonical routes are excluded
  assert(!sitemapContent.includes('https://swiftkithub.com/popular'), 'sitemap.xml strictly excludes non-canonical /popular route');
  assert(!sitemapContent.includes('https://swiftkithub.com/new'), 'sitemap.xml strictly excludes non-canonical /new route');

  // Verify generic SERP-widget & scraper trap routes are excluded from sitemap (Step 1.3)
  for (const trapSlug of NOINDEX_SCRAPER_TRAP_SLUGS) {
    assert(!sitemapContent.includes(`https://swiftkithub.com/${trapSlug}`), `sitemap.xml strictly excludes scraper trap: /${trapSlug}`);
  }

  // Verify priority hierarchy
  assert(sitemapContent.includes('<priority>1.0</priority>'), 'sitemap.xml contains 1.0 priority for root homepage');
  assert(sitemapContent.includes('<priority>0.8</priority>'), 'sitemap.xml contains 0.8 priority for category suites');
  assert(sitemapContent.includes('<priority>0.9</priority>'), 'sitemap.xml contains 0.9 priority for live tools');
  assert(sitemapContent.includes('<priority>0.6</priority>'), 'sitemap.xml contains 0.6 priority for trust & legal guides');

  // Verify ISO 8601 YYYY-MM-DD lastmod
  const lastmodMatches = sitemapContent.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g);
  assert(lastmodMatches && lastmodMatches.length > 0, 'sitemap.xml contains valid ISO 8601 <lastmod> dates');
}

const robotsPath = path.resolve(distDir, 'robots.txt');
assert(fs.existsSync(robotsPath), 'dist/robots.txt exists');
if (fs.existsSync(robotsPath)) {
  const robotsContent = fs.readFileSync(robotsPath, 'utf-8');
  assert(robotsContent.includes('Allow: /') && robotsContent.includes('Sitemap: https://swiftkithub.com/sitemap.xml'), 'robots.txt allows crawlers and points to canonical sitemap.xml');
}

// Sets to check uniqueness across primary routes
const titlesSeen = new Set();
const descriptionsSeen = new Set();
const canonicalsSeen = new Set();

for (const route of ALL_ROUTES) {
  const isHome = route.slug === '';
  const expectedPath = isHome ? '/' : `/${route.slug}`;
  assert(route.path === expectedPath, `Route ${route.slug || 'home'} has synchronized path (${route.path} === ${expectedPath})`);

  const filePath = isHome ? path.resolve(distDir, 'index.html') : path.resolve(distDir, `${route.slug}.html`);

  assert(fs.existsSync(filePath), `HTML file exists for route: ${route.path} (${path.basename(filePath)})`);
  if (!fs.existsSync(filePath)) continue;

  const html = fs.readFileSync(filePath, 'utf-8');

  // Title audit
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert(titleMatch && titleMatch[1].trim().length > 10, `Route ${route.path} has valid <title>`);
  if (titleMatch) {
    const title = titleMatch[1].trim();
    assert(!titlesSeen.has(title), `Route ${route.path} has UNIQUE <title>`);
    titlesSeen.add(title);
  }

  // Meta description audit
  const descMatch = html.match(/<meta name="description" content="([\s\S]*?)" \/>/i);
  assert(descMatch && descMatch[1].trim().length > 50, `Route ${route.path} has valid meta description (>50 chars)`);
  if (descMatch) {
    const desc = descMatch[1].trim();
    assert(!descriptionsSeen.has(desc), `Route ${route.path} has UNIQUE meta description`);
    descriptionsSeen.add(desc);
  }

  // Canonical tag audit
  const canonicalMatch = html.match(/<link rel="canonical" href="([\s\S]*?)" \/>/i);
  assert(canonicalMatch && canonicalMatch[1].trim().startsWith('https://swiftkithub.com'), `Route ${route.path} has absolute canonical tag`);
  if (canonicalMatch) {
    const canon = canonicalMatch[1].trim();
    assert(!canonicalsSeen.has(canon), `Route ${route.path} has UNIQUE canonical URL`);
    canonicalsSeen.add(canon);
  }

  // Robots meta tag audit (Step 1.3: noindex on scraper traps, index on money pages)
  if (NOINDEX_SCRAPER_TRAP_SLUGS.has(route.slug)) {
    assert(html.includes('<meta name="robots" content="noindex, follow"'), `Scraper trap route ${route.path} has noindex, follow meta tag`);
  } else if (route.slug !== '404') {
    assert(html.includes('<meta name="robots" content="index, follow'), `Indexable route ${route.path} has index, follow meta tag`);
  }

  // H1 audit (single H1 per page)
  const h1Matches = html.match(/<h1[\s\S]*?>[\s\S]*?<\/h1>/gi);
  assert(h1Matches && h1Matches.length === 1, `Route ${route.path} has exactly 1 <h1> tag`);

  // JSON-LD structured schemas
  assert(html.includes('"@type": "SoftwareApplication"'), `Route ${route.path} contains SoftwareApplication JSON-LD schema`);
  assert(html.includes('"@type": "FAQPage"'), `Route ${route.path} contains FAQPage JSON-LD schema`);

  // Verify all JSON-LD blocks parse cleanly as valid JSON
  const jsonLdBlocks = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  if (jsonLdBlocks) {
    let allValid = true;
    for (const block of jsonLdBlocks) {
      const jsonContent = block.replace(/<\/?script[^>]*>/gi, '').trim();
      try {
        JSON.parse(jsonContent);
      } catch (err) {
        allValid = false;
        console.error(`Invalid JSON in ${route.path}:`, err.message);
      }
    }
    assert(allValid, `All JSON-LD schemas in route ${route.path} parse as valid JSON`);
  }

  // Zero keyword-stuffing leaks
  assert(!html.includes('online free no login'), `Route ${route.path} has ZERO occurrences of spammy "online free no login" string`);

  // Topical Siloing & Boilerplate Leak Checks
  const toolObj = ALL_TOOLS.find((t) => t.slug === route.slug);
  const isMarketingOrCommerce = toolObj
    ? toolObj.categorySlug === 'marketing-advertising-calculators' || toolObj.categorySlug === 'ecommerce-shopify-calculators'
    : route.category === 'marketing' || route.category === 'commerce';

  if (!isMarketingOrCommerce && route.slug !== '' && route.category !== 'legal' && route.slug !== 'tools') {
    assert(!html.includes('ROAS Optimization'), `Non-marketing route ${route.path} has ZERO ROAS Optimization boilerplate leaks`);
    assert(!html.includes('Meta Ads Profit Calculator'), `Non-marketing route ${route.path} has ZERO Meta Ads Profit Calculator leaks`);
    assert(!html.includes('2026 Platform Fee Ledger'), `Non-marketing route ${route.path} has ZERO Platform Fee Ledger leaks`);
    assert(!html.includes('Break-even ROAS is an operational floor'), `Non-marketing route ${route.path} has ZERO ROAS TL;DR leaks`);
    assert(!html.includes('True POAS (Profit On Ad Spend)'), `Non-marketing route ${route.path} has ZERO POAS leaks`);
    assert(!html.includes('Gateway fixed fees ($0.30–$0.49)'), `Non-marketing route ${route.path} has ZERO Gateway fee leaks`);
  }

  // Breadcrumb structure check on non-home pages
  if (!isHome && route.slug !== 'tools') {
    assert(html.includes('aria-label="Breadcrumb"'), `Route ${route.path} contains semantic <nav aria-label="Breadcrumb">`);
    assert(html.includes('"@type": "BreadcrumbList"'), `Route ${route.path} contains BreadcrumbList structured data`);
  }

  // Word count audit
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const wordCount = textOnly.split(' ').filter(w => w.length > 0).length;
  const isLegalOrGuide = route.category === 'legal' || route.category === 'guide' || route.slug === 'ecommerce-formulas-guide';
  const minWords = isLegalOrGuide ? 450 : 650;

  assert(wordCount >= minWords, `Route ${route.path} meets content depth requirement: ${wordCount} words (min ${minWords})`);
}

// Audit all 10 Category Hub Pages in dist/category/[slug]/index.html
console.log('\n--- AUDITING ALL 10 CATEGORY HUB PAGES ---');
for (const cat of CATEGORIES) {
  const catFilePath = path.resolve(distDir, 'category', cat.slug, 'index.html');
  assert(fs.existsSync(catFilePath), `Category hub HTML exists: /category/${cat.slug}`);
  if (!fs.existsSync(catFilePath)) continue;

  const catHtml = fs.readFileSync(catFilePath, 'utf-8');

  // Breadcrumb check (2 levels)
  assert(catHtml.includes('aria-label="Breadcrumb"'), `Category /category/${cat.slug} has semantic breadcrumb nav`);
  assert(catHtml.includes('"@type": "BreadcrumbList"'), `Category /category/${cat.slug} has BreadcrumbList schema`);

  // Verify non-marketing categories do not have ecommerce guide links
  if (cat.slug !== 'marketing-advertising-calculators' && cat.slug !== 'ecommerce-shopify-calculators') {
    assert(!catHtml.includes('/ecommerce-formulas-guide'), `Category /category/${cat.slug} does not link to ecommerce-formulas-guide`);
  }
}

console.log(`\nQuality Gate Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log(`\x1b[32m100% TECHNICAL SEO, SILOING, AND ADSENSE AUDIT PASSED WITH ZERO ERRORS.\x1b[0m\n`);
  process.exit(0);
}
