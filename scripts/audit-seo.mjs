// scripts/audit-seo.mjs
// Option A Technical SEO & Pure-Focus 18-Page Architecture Quality Gate

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';
import { ALL_ROUTES } from '../src/config/routesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const catSource = fs.readFileSync(path.resolve(rootDir, 'src/config/categories.ts'), 'utf-8');
const catTranspiled = esbuild.transformSync(catSource, { loader: 'ts', format: 'cjs' }).code;
const catModule = { exports: {} };
new Function('module', 'exports', catTranspiled)(catModule, catModule.exports);
const { CATEGORIES } = catModule.exports;

const INDEXABLE_KEEP_SLUGS = new Set([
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

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName}${details ? ' - ' + details : ''}`);
    failed++;
  }
}

console.log('--- STARTING OPTION A 18-PAGE SEO QUALITY GATE ---');

// 1. Audit sitemap.xml and robots.txt
const sitemapPath = path.resolve(distDir, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'dist/sitemap.xml exists');
if (fs.existsSync(sitemapPath)) {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf-8');
  assert(
    sitemapContent.includes('<urlset') && sitemapContent.includes('https://swiftkithub.com/'),
    'sitemap.xml contains valid XML and root URL'
  );

  const locMatches = sitemapContent.match(/<loc>(.*?)<\/loc>/g) || [];
  assert(
    locMatches.length === 18,
    `sitemap.xml contains exact 18 canonical URLs (found ${locMatches.length})`
  );

  assert(
    !sitemapContent.includes('https://swiftkithub.com/category/'),
    'sitemap.xml excludes retired /category/* URLs'
  );
  assert(!sitemapContent.includes('https://swiftkithub.com/tools'), 'sitemap.xml excludes /tools');
  assert(!sitemapContent.includes('https://swiftkithub.com/popular'), 'sitemap.xml excludes /popular');
  assert(!sitemapContent.includes('https://swiftkithub.com/new'), 'sitemap.xml excludes /new');

  for (const slug of INDEXABLE_KEEP_SLUGS) {
    const expectedUrl = slug === '' ? 'https://swiftkithub.com/' : `https://swiftkithub.com/${slug}`;
    assert(sitemapContent.includes(`<loc>${expectedUrl}</loc>`), `sitemap.xml includes ${expectedUrl}`);
  }

  for (const r of ALL_ROUTES) {
    if (!r.slug || INDEXABLE_KEEP_SLUGS.has(r.slug)) continue;
    assert(
      !sitemapContent.includes(`<loc>https://swiftkithub.com/${r.slug}</loc>`),
      `sitemap.xml excludes retired/redirected slug /${r.slug}`
    );
  }
}

const robotsPath = path.resolve(distDir, 'robots.txt');
assert(fs.existsSync(robotsPath), 'dist/robots.txt exists');
if (fs.existsSync(robotsPath)) {
  const robotsContent = fs.readFileSync(robotsPath, 'utf-8');
  assert(
    robotsContent.includes('Allow: /') && robotsContent.includes('Sitemap: https://swiftkithub.com/sitemap.xml'),
    'robots.txt allows crawlers and points to sitemap.xml'
  );
}

// 2. Audit every route: keep routes exist and pass checks; retired/redirected routes are absent from dist
const titlesSeen = new Set();
const descriptionsSeen = new Set();
const canonicalsSeen = new Set();

for (const route of ALL_ROUTES) {
  const isHome = route.slug === '';
  const flatFile = isHome
    ? path.resolve(distDir, 'index.html')
    : path.resolve(distDir, `${route.slug}.html`);

  if (!INDEXABLE_KEEP_SLUGS.has(route.slug)) {
    const dirFile = path.resolve(distDir, route.slug, 'index.html');
    assert(
      !fs.existsSync(flatFile) && !fs.existsSync(dirFile),
      `Retired/redirected route ${route.path} does NOT emit static HTML in dist/`
    );
    continue;
  }

  assert(fs.existsSync(flatFile), `Keep route HTML exists: ${route.path}`);
  if (!fs.existsSync(flatFile)) continue;

  const html = fs.readFileSync(flatFile, 'utf-8');

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert(titleMatch && titleMatch[1].trim().length > 10, `Route ${route.path} has valid <title>`);
  if (titleMatch) {
    const title = titleMatch[1].trim();
    assert(!titlesSeen.has(title), `Route ${route.path} has UNIQUE <title>`);
    titlesSeen.add(title);
  }

  const descMatch = html.match(/<meta name="description" content="([\s\S]*?)" \/>/i);
  assert(descMatch && descMatch[1].trim().length > 50, `Route ${route.path} has valid meta description`);
  if (descMatch) {
    const desc = descMatch[1].trim();
    assert(!descriptionsSeen.has(desc), `Route ${route.path} has UNIQUE meta description`);
    descriptionsSeen.add(desc);
  }

  const canonicalMatch = html.match(/<link rel="canonical" href="([\s\S]*?)" \/>/i);
  assert(
    canonicalMatch && canonicalMatch[1].trim().startsWith('https://swiftkithub.com'),
    `Route ${route.path} has absolute canonical tag`
  );
  if (canonicalMatch) {
    const canon = canonicalMatch[1].trim();
    assert(!canonicalsSeen.has(canon), `Route ${route.path} has UNIQUE canonical URL`);
    canonicalsSeen.add(canon);
  }

  assert(
    html.includes('<meta name="robots" content="index, follow'),
    `Keep route ${route.path} has index, follow meta tag`
  );

  const h1Matches = html.match(/<h1[\s\S]*?>[\s\S]*?<\/h1>/gi);
  assert(h1Matches && h1Matches.length === 1, `Route ${route.path} has exactly 1 <h1> tag`);

  assert(
    html.includes('"@type": "SoftwareApplication"'),
    `Keep route ${route.path} contains SoftwareApplication JSON-LD`
  );
  assert(
    html.includes('"@type": "FAQPage"'),
    `Keep route ${route.path} contains FAQPage JSON-LD`
  );

  const jsonLdBlocks = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi) || [];
  let allValid = true;
  for (const block of jsonLdBlocks) {
    try {
      JSON.parse(block.replace(/<\/?script[^>]*>/gi, '').trim());
    } catch (err) {
      allValid = false;
      console.error(`Invalid JSON-LD in ${route.path}:`, err.message);
    }
  }
  assert(allValid, `All JSON-LD schemas in ${route.path} parse cleanly`);

  assert(
    !html.includes('online free no login'),
    `Route ${route.path} has zero "online free no login" spam`
  );

  if (isHome) {
    const listItems = (html.match(/"@type":\s*"ListItem"/g) || []).length;
    assert(listItems <= 20, `Homepage JSON-LD ItemList is focused (${listItems} ListItems <= 20)`);
    assert(!html.includes('href="/tools"'), 'Homepage contains zero links to retired /tools');
    assert(!html.includes('href="/category/'), 'Homepage contains zero links to retired /category/*');
  } else {
    assert(html.includes('aria-label="Breadcrumb"'), `Route ${route.path} has semantic Breadcrumb nav`);
    assert(html.includes('"@type": "BreadcrumbList"'), `Route ${route.path} has BreadcrumbList schema`);
  }

  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = textOnly.split(' ').filter((w) => w.length > 0).length;
  assert(wordCount >= 200, `Route ${route.path} has healthy content depth (${wordCount} words >= 200)`);
}

// 3. Assert retired category hubs and filter routes do not exist in dist/
console.log('\n--- AUDITING RETIRED ROUTES ABSENCE FROM DIST ---');
for (const cat of CATEGORIES) {
  const catFilePath = path.resolve(distDir, 'category', cat.slug, 'index.html');
  assert(!fs.existsSync(catFilePath), `Retired category hub omitted from dist: /category/${cat.slug}`);
}
for (const retired of ['tools', 'popular', 'new']) {
  assert(
    !fs.existsSync(path.resolve(distDir, `${retired}.html`)) &&
      !fs.existsSync(path.resolve(distDir, retired, 'index.html')),
    `Retired route /${retired} omitted from dist/`
  );
}

console.log(`\nQuality Gate Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32m100% OPTION A PURE-FOCUS 18-PAGE SEO AUDIT PASSED WITH ZERO ERRORS.\x1b[0m\n');
  process.exit(0);
}
