// scripts/audit-seo.mjs
// Automated Technical SEO & AdSense Compliance Audit across all 18 built HTML files

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ALL_ROUTES } from '../src/config/routesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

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

console.log('--- STARTING TECHNICAL SEO & ADSENSE COMPLIANCE AUDIT ---');

// 1. Audit sitemap.xml and robots.txt
const sitemapPath = path.resolve(distDir, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'dist/sitemap.xml exists');
if (fs.existsSync(sitemapPath)) {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf-8');
  assert(sitemapContent.includes('<urlset') && sitemapContent.includes('https://roasprofitcalculator.com/'), 'sitemap.xml contains valid XML and root URL');
  assert(ALL_ROUTES.every(r => sitemapContent.includes(r.slug ? `https://roasprofitcalculator.com/${r.slug}` : 'https://roasprofitcalculator.com/')), `sitemap.xml lists all ${ALL_ROUTES.length} canonical URLs`);
}

const robotsPath = path.resolve(distDir, 'robots.txt');
assert(fs.existsSync(robotsPath), 'dist/robots.txt exists');
if (fs.existsSync(robotsPath)) {
  const robotsContent = fs.readFileSync(robotsPath, 'utf-8');
  assert(robotsContent.includes('Allow: /') && robotsContent.includes('Sitemap:'), 'robots.txt allows crawlers and points to sitemap.xml');
}

// Sets to check uniqueness across all 18 pages
const titlesSeen = new Set();
const descriptionsSeen = new Set();
const canonicalsSeen = new Set();

for (const route of ALL_ROUTES) {
  const isHome = route.slug === '';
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
  assert(canonicalMatch && canonicalMatch[1].trim().startsWith('https://roasprofitcalculator.com'), `Route ${route.path} has absolute canonical tag`);
  if (canonicalMatch) {
    const canon = canonicalMatch[1].trim();
    assert(!canonicalsSeen.has(canon), `Route ${route.path} has UNIQUE canonical URL`);
    canonicalsSeen.add(canon);
  }

  // H1 audit (single H1 per page)
  const h1Matches = html.match(/<h1[\s\S]*?>[\s\S]*?<\/h1>/gi);
  assert(h1Matches && h1Matches.length === 1, `Route ${route.path} has exactly 1 <h1> tag`);

  // JSON-LD structured schemas
  assert(html.includes('"@type": "SoftwareApplication"'), `Route ${route.path} contains SoftwareApplication JSON-LD schema`);
  assert(html.includes('"@type": "FAQPage"'), `Route ${route.path} contains FAQPage JSON-LD schema`);

  // Word count audit (minimum 650 words on calculator pages, 400+ on legal/contact pages)
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const wordCount = textOnly.split(' ').filter(w => w.length > 0).length;
  const isLegal = route.category === 'legal';
  const minWords = isLegal ? 450 : 650;

  assert(wordCount >= minWords, `Route ${route.path} meets content depth requirement: ${wordCount} words (min ${minWords})`);
}

console.log(`\nAudit Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log(`\x1b[32m100% TECHNICAL SEO & ADSENSE COMPLIANCE VERIFIED ACROSS ALL ${ALL_ROUTES.length} ROUTES.\x1b[0m\n`);
  process.exit(0);
}
