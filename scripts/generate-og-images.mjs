// scripts/generate-og-images.mjs
// Generates high-contrast, Swiss-grid OpenGraph 1200x630 social preview images for all 18 routes

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { ALL_ROUTES } from '../src/config/routesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicOgDir = path.resolve(rootDir, 'public', 'og');
const distOgDir = path.resolve(rootDir, 'dist', 'og');
const tempDir = path.resolve(rootDir, '.og-temp');

if (!fs.existsSync(publicOgDir)) fs.mkdirSync(publicOgDir, { recursive: true });
if (!fs.existsSync(distOgDir)) fs.mkdirSync(distOgDir, { recursive: true });
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

console.log('--- GENERATING OPEN GRAPH ASSETS (1200x630) ---');

function createOgHtml(route) {
  const isHome = route.slug === '';
  const title = route.h1 || route.title;
  const subtitle = route.subtitle || route.metaDescription;
  const badge = route.badge || 'Verified Oct 2026 Official Fee Schedule';
  
  const metric1Label = route.workedExample ? 'Break-Even ROAS' : 'Simulation Engine';
  const metric1Val = route.workedExample ? `${route.workedExample.breakEvenRoas.toFixed(2)}x` : '100% Client-Side';

  const metric2Label = route.workedExample ? 'Sample Net Margin' : '2026 Schedule';
  const metric2Val = route.workedExample ? `${route.workedExample.netMargin.toFixed(1)}%` : 'Verified Active';

  const metric3Label = route.workedExample ? 'Target Floor' : 'Privacy';
  const metric3Val = route.workedExample ? 'Zero Loss Margin' : '0ms • Zero Tracking';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1200px;
      height: 630px;
      background: #090D16;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #F8FAFC;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 64px;
      overflow: hidden;
      border: 1px solid #1E293B;
    }
    .grid-bg {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background-image: 
        linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
      background-size: 40px 40px;
      pointer-events: none;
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
      gap: 12px;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #FFFFFF;
    }
    .brand-icon {
      width: 38px;
      height: 38px;
      background: #0F172A;
      border: 1px solid #334155;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: monospace;
      font-size: 20px;
      color: #38BDF8;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 6px 14px;
      background: rgba(15, 23, 42, 0.8);
      border: 1px solid #334155;
      border-radius: 9999px;
      font-family: "JetBrains Mono", monospace;
      font-size: 13px;
      font-weight: 600;
      color: #10B981;
    }
    .badge-dot {
      width: 8px;
      height: 8px;
      background: #10B981;
      border-radius: 50%;
      margin-right: 8px;
    }
    .content {
      position: relative;
      z-index: 10;
      margin-top: 10px;
    }
    .title {
      font-size: 44px;
      line-height: 1.15;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #FFFFFF;
      max-width: 1000px;
      margin-bottom: 16px;
    }
    .subtitle {
      font-size: 20px;
      line-height: 1.4;
      color: #94A3B8;
      max-width: 900px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      position: relative;
      z-index: 10;
    }
    .metric-card {
      background: #0F172A;
      border: 1px solid #1E293B;
      border-radius: 10px;
      padding: 18px 24px;
    }
    .metric-label {
      font-size: 12px;
      font-weight: 600;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 6px;
    }
    .metric-val {
      font-family: "JetBrains Mono", monospace;
      font-size: 26px;
      font-weight: 700;
      color: #F8FAFC;
    }
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid #1E293B;
      padding-top: 16px;
      font-size: 13px;
      color: #64748B;
      position: relative;
      z-index: 10;
    }
    .url {
      font-family: "JetBrains Mono", monospace;
      color: #38BDF8;
    }
  </style>
</head>
<body>
  <div class="grid-bg"></div>
  
  <div class="header">
    <div class="brand">
      <div class="brand-icon">Σ</div>
      <span>ROAS & Profit OS</span>
    </div>
    <div class="badge">
      <div class="badge-dot"></div>
      ${badge}
    </div>
  </div>

  <div class="content">
    <h1 class="title">${title}</h1>
    <p class="subtitle">${subtitle}</p>
  </div>

  <div class="metrics-grid">
    <div class="metric-card">
      <div class="metric-label">${metric1Label}</div>
      <div class="metric-val" style="color: #38BDF8;">${metric1Val}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${metric2Label}</div>
      <div class="metric-val" style="color: #10B981;">${metric2Val}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${metric3Label}</div>
      <div class="metric-val" style="color: #F59E0B;">${metric3Val}</div>
    </div>
  </div>

  <div class="footer">
    <span>Instant Client-Side Financial Simulation • Zero Latency</span>
    <span class="url">roasprofitcalculator.com/${route.slug}</span>
  </div>
</body>
</html>`;
}

for (const route of ALL_ROUTES) {
  const filename = route.slug === '' ? 'default.png' : `${route.slug}.png`;
  const tempHtmlPath = path.resolve(tempDir, `${route.slug || 'home'}.html`);
  const publicImgPath = path.resolve(publicOgDir, filename);
  const distImgPath = path.resolve(distOgDir, filename);

  fs.writeFileSync(tempHtmlPath, createOgHtml(route), 'utf-8');

  try {
    execSync(
      `google-chrome --headless --disable-gpu --no-sandbox --window-size=1200,630 --hide-scrollbars --screenshot="${publicImgPath}" "file://${tempHtmlPath}"`,
      { stdio: 'ignore' }
    );
    // Duplicate to dist/og
    fs.copyFileSync(publicImgPath, distImgPath);
    console.log(`✓ Generated OG image: ${filename}`);
  } catch (err) {
    console.error(`Failed to generate ${filename}:`, err);
  }
}

// Also make home.png alias
fs.copyFileSync(path.resolve(publicOgDir, 'default.png'), path.resolve(publicOgDir, 'home.png'));
fs.copyFileSync(path.resolve(distOgDir, 'default.png'), path.resolve(distOgDir, 'home.png'));

// Clean temp directory
fs.rmSync(tempDir, { recursive: true, force: true });

console.log('All 18+ OG images generated successfully in public/og/ and dist/og/.');
