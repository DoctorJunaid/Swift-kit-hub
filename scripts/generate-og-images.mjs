// scripts/generate-og-images.mjs
// Generates 1200x630 OpenGraph social preview images for the 18 canonical SwiftKitHub routes

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import esbuild from 'esbuild';
import { ALL_ROUTES } from '../src/config/routesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicOgDir = path.resolve(rootDir, 'public', 'og');
const distOgDir = path.resolve(rootDir, 'dist', 'og');
const tempDir = path.resolve(rootDir, '.og-temp');

const slugSource = fs.readFileSync(path.resolve(rootDir, 'src/config/indexableSlugs.ts'), 'utf-8');
const slugTranspiled = esbuild.transformSync(slugSource, { loader: 'ts', format: 'cjs' }).code;
const slugModule = { exports: {} };
new Function('module', 'exports', slugTranspiled)(slugModule, slugModule.exports);
const { INDEXABLE_KEEP_SLUGS } = slugModule.exports;

const markDataUri =
  'data:image/png;base64,' +
  fs.readFileSync(path.resolve(rootDir, 'public', 'brand-mark.png')).toString('base64');
const wordmarkDataUri =
  'data:image/png;base64,' +
  fs.readFileSync(path.resolve(rootDir, 'public', 'brand-wordmark.png')).toString('base64');

fs.mkdirSync(publicOgDir, { recursive: true });
fs.mkdirSync(distOgDir, { recursive: true });
fs.mkdirSync(tempDir, { recursive: true });

console.log('--- GENERATING OPEN GRAPH ASSETS (1200x630) ---');

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createOgHtml(route) {
  const title = escHtml(route.h1 || route.title);
  const subtitle = escHtml(route.subtitle || route.metaDescription);
  const badge = escHtml(route.badge || '2027 Verified Seller Schedule');

  const metric1Label = route.workedExample ? 'Break-Even ROAS' : 'Privacy Architecture';
  const metric1Val = route.workedExample
    ? `${route.workedExample.breakEvenRoas.toFixed(2)}x`
    : '100% Local';

  const metric2Label = route.workedExample ? 'Sample Net Margin' : 'Fee Schedules';
  const metric2Val = route.workedExample
    ? `${route.workedExample.netMargin.toFixed(1)}%`
    : '2027 Audited';

  const metric3Label = route.workedExample ? 'Benchmark Floor' : 'Server Uploads';
  const metric3Val = route.workedExample ? 'Profit Verified' : 'Zero Telemetry';

  const routePath = route.slug ? `swiftkithub.com/${route.slug}` : 'swiftkithub.com';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1200px;
      height: 630px;
      background: #F7F5FC;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #110E1B;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 56px 64px;
      overflow: hidden;
      position: relative;
    }
    .accent-bar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 8px;
      background: linear-gradient(90deg, #6929EC 0%, #0EA5E9 55%, #00CBA9 100%);
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      z-index: 10;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand-mark {
      height: 44px;
      width: auto;
      display: block;
    }
    .brand-wordmark {
      height: 28px;
      width: auto;
      display: block;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: #FFFFFF;
      border: 1px solid #DDD6F3;
      border-radius: 9999px;
      font-size: 14px;
      font-weight: 600;
      color: #6929EC;
    }
    .badge-dot {
      width: 8px;
      height: 8px;
      background: #12B76A;
      border-radius: 50%;
    }
    .content {
      position: relative;
      z-index: 10;
      margin-top: 8px;
    }
    .title {
      font-size: 46px;
      line-height: 1.14;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: #110E1B;
      max-width: 1020px;
      margin-bottom: 16px;
    }
    .subtitle {
      font-size: 20px;
      line-height: 1.45;
      color: #5E5B70;
      max-width: 940px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      position: relative;
      z-index: 10;
    }
    .metric-card {
      background: #FFFFFF;
      border: 1px solid rgba(17, 14, 27, 0.07);
      border-radius: 18px;
      padding: 20px 24px;
      box-shadow: 0 4px 16px rgba(17, 14, 27, 0.04);
    }
    .metric-card.primary {
      background: #6929EC;
      border-color: #6929EC;
    }
    .metric-label {
      font-size: 13px;
      font-weight: 600;
      color: #78748A;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 6px;
    }
    .metric-card.primary .metric-label {
      color: rgba(255, 255, 255, 0.78);
    }
    .metric-val {
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #110E1B;
    }
    .metric-card.primary .metric-val {
      color: #FFFFFF;
    }
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid #EAE7F5;
      padding-top: 16px;
      font-size: 14px;
      color: #5E5B70;
      position: relative;
      z-index: 10;
    }
    .url {
      font-weight: 600;
      color: #6929EC;
    }
  </style>
</head>
<body>
  <div class="accent-bar"></div>

  <div class="header">
    <div class="brand">
      <img class="brand-mark" src="${markDataUri}" alt="" />
      <img class="brand-wordmark" src="${wordmarkDataUri}" alt="SwiftKitHub" />
    </div>
    <div class="badge">
      <div class="badge-dot"></div>
      <span>${badge}</span>
    </div>
  </div>

  <div class="content">
    <h1 class="title">${title}</h1>
    <p class="subtitle">${subtitle}</p>
  </div>

  <div class="metrics-grid">
    <div class="metric-card primary">
      <div class="metric-label">${metric1Label}</div>
      <div class="metric-val">${metric1Val}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${metric2Label}</div>
      <div class="metric-val" style="color: #059669;">${metric2Val}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${metric3Label}</div>
      <div class="metric-val">${metric3Val}</div>
    </div>
  </div>

  <div class="footer">
    <span>Instant Client-Side E-Commerce Financial Calculations</span>
    <span class="url">${routePath}</span>
  </div>
</body>
</html>`;
}

const activeRoutes = ALL_ROUTES.filter((r) => INDEXABLE_KEEP_SLUGS.has(r.slug));

for (const route of activeRoutes) {
  const filename = route.slug === '' ? 'default.png' : `${route.slug}.png`;
  const tempHtmlPath = path.resolve(tempDir, `${route.slug || 'home'}.html`);
  const publicImgPath = path.resolve(publicOgDir, filename);
  const distImgPath = path.resolve(distOgDir, filename);

  fs.writeFileSync(tempHtmlPath, createOgHtml(route), 'utf-8');

  execSync(
    `google-chrome --headless --disable-gpu --no-sandbox --window-size=1200,630 --hide-scrollbars --screenshot="${publicImgPath}" "file://${tempHtmlPath}"`,
    { stdio: 'pipe' }
  );
  fs.copyFileSync(publicImgPath, distImgPath);
  console.log(`✓ Generated OG image: ${filename}`);
}

fs.copyFileSync(path.resolve(publicOgDir, 'default.png'), path.resolve(publicOgDir, 'home.png'));
fs.copyFileSync(path.resolve(distOgDir, 'default.png'), path.resolve(distOgDir, 'home.png'));

fs.rmSync(tempDir, { recursive: true, force: true });

console.log(`Generated ${activeRoutes.length} active OG images (+ home.png) in public/og/ and dist/og/.`);
