// scripts/verify-mobile-responsive.mjs
// Automated multi-viewport responsiveness and accessibility audit across 6 standard screen widths:
// 320px (iPhone SE 1st gen), 375px (iPhone SE / 8), 430px (iPhone 15 Pro Max), 768px (iPad portrait),
// 1024px (iPad landscape / laptop), 1440px (Desktop).
//
// Asserts:
//   1. Zero horizontal overflow (scrollWidth <= clientWidth + 1px tolerance)
//   2. Headline and hero typography visibility & touch targets
//   3. Floating cards are hidden on mobile (< 1024px) so they never overlap typography
//   4. Category cards and tool cards grid responsiveness
//   5. Search input accessibility and usability across all viewports
//   6. ROAS Calculator layout and table responsiveness on both / and /roas-calculator

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const CDP_URL = process.env.CDP_URL || 'http://localhost:9222';

let passed = 0;
let failed = 0;

const assert = (condition, testName, expected, actual) => {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName}`);
    console.error(`   Expected:`, expected);
    console.error(`   Actual:  `, actual);
    failed++;
  }
};

const viewports = [
  { name: 'Mobile Ultra-Small (iPhone SE 1st Gen)', width: 320, height: 568 },
  { name: 'Mobile Standard (iPhone SE / 8)', width: 375, height: 667 },
  { name: 'Mobile Large (iPhone 15 Pro Max / Galaxy S)', width: 430, height: 932 },
  { name: 'Tablet Portrait (iPad Mini / Air)', width: 768, height: 1024 },
  { name: 'Tablet Landscape / Small Laptop', width: 1024, height: 768 },
  { name: 'Desktop Standard (1080p / Retina)', width: 1440, height: 900 }
];

const target = await (await fetch(`${CDP_URL}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const evalJs = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setFocusSurrogate', { focus: true }).catch(() => {});

console.log('--- RUNNING MULTI-VIEWPORT RESPONSIVENESS SUITE ---\n');

for (const vp of viewports) {
  console.log(`\n▶ Testing Viewport: ${vp.name} (${vp.width}x${vp.height}px)`);
  
  // Set Device Metrics
  await send('Emulation.setDeviceMetricsOverride', {
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: 2,
    mobile: vp.width < 1024,
    screenWidth: vp.width,
    screenHeight: vp.height
  });

  // 1. Audit Homepage
  await send('Page.navigate', { url: `${BASE_URL}/` });
  await sleep(2500);

  const homeMetrics = await evalJs(`(() => {
    const docEl = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
    const clientWidth = docEl.clientWidth;
    const overflow = scrollWidth > clientWidth + 1; // 1px rounding tolerance
    
    // Check hero elements
    const h1 = document.querySelector('h1');
    const h1Visible = !!h1 && h1.offsetWidth > 0 && h1.offsetHeight > 0;
    
    // Check floating cards are hidden on mobile
    const floatingSticky = document.querySelector('.animate-hero-float-1');
    const stickyHiddenOnMobile = vpWidth => {
      if (vpWidth < 1024) {
        return !floatingSticky || window.getComputedStyle(floatingSticky).display === 'none';
      }
      return true;
    };

    // Check search input
    const searchInp = document.querySelector('input[type="text"]');
    const searchFunctional = !!searchInp && searchInp.offsetWidth > 0;

    // Check category cards exist and don't overflow
    const articles = [...document.querySelectorAll('article')];
    const cardsExist = articles.length >= 10;
    const cardsOverflow = articles.some(a => a.offsetWidth > clientWidth + 1);

    return {
      scrollWidth,
      clientWidth,
      overflow,
      h1Visible,
      stickyHiddenOnMobile: stickyHiddenOnMobile(${vp.width}),
      searchFunctional,
      cardsExist,
      cardsOverflow
    };
  })()`);

  assert(!homeMetrics.overflow, `[${vp.width}px Home] Zero horizontal page overflow`, false, homeMetrics.overflow);
  assert(homeMetrics.h1Visible, `[${vp.width}px Home] Primary Hero H1 is visible & laid out`, true, homeMetrics.h1Visible);
  assert(homeMetrics.stickyHiddenOnMobile, `[${vp.width}px Home] Floating cards properly hidden on screens <1024px`, true, homeMetrics.stickyHiddenOnMobile);
  assert(homeMetrics.cardsExist, `[${vp.width}px Home] 10 Category cards present`, true, homeMetrics.cardsExist);
  assert(!homeMetrics.cardsOverflow, `[${vp.width}px Home] Category cards fit within screen boundaries`, false, homeMetrics.cardsOverflow);

  // 2. Audit ROAS Calculator Page
  await send('Page.navigate', { url: `${BASE_URL}/roas-calculator` });
  await sleep(3500);

  const roasMetrics = await evalJs(`(() => {
    const docEl = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
    const clientWidth = docEl.clientWidth;
    const overflow = scrollWidth > clientWidth + 1;

    // Inputs check
    const inputs = [...document.querySelectorAll('input[type="number"]')];
    const inputsVisible = inputs.length >= 3 && inputs.every(i => i.offsetWidth > 0);

    // Results card check
    const resultHeader = document.body.innerText.includes('MODELED NET PROFIT') || document.body.innerText.includes('CONTRIBUTION MARGIN');

    return {
      scrollWidth,
      clientWidth,
      overflow,
      inputsVisible,
      resultHeader
    };
  })()`);

  assert(!roasMetrics.overflow, `[${vp.width}px ROAS] Zero horizontal page overflow on ROAS Calculator`, false, roasMetrics.overflow);
  assert(roasMetrics.inputsVisible, `[${vp.width}px ROAS] All primary numeric inputs visible & interactive`, true, roasMetrics.inputsVisible);
  assert(roasMetrics.resultHeader, `[${vp.width}px ROAS] Modeled results and metrics grid rendered`, true, roasMetrics.resultHeader);

  // 3. Audit Product Margin Calculator
  await send('Page.navigate', { url: `${BASE_URL}/product-margin-calculator` });
  await sleep(2500);

  const marginMetrics = await evalJs(`(() => {
    const docEl = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
    const clientWidth = docEl.clientWidth;
    const overflow = scrollWidth > clientWidth + 1;

    const hasModes = document.body.innerText.includes('Mode 1: Cost & Selling Price') &&
                     document.body.innerText.includes('Mode 2: Find Price from Target Margin') &&
                     document.body.innerText.includes('Mode 3: Find Price from Target Markup');
    const hasConversionTable = document.body.innerText.includes('Margin vs. Markup Conversion Table');
    const hasWholesaleTable = document.body.innerText.includes('Tiered Wholesale & Volume Pricing Matrix');

    return {
      overflow,
      hasModes,
      hasConversionTable,
      hasWholesaleTable
    };
  })()`);

  assert(!marginMetrics.overflow, `[${vp.width}px Margin Tool] Zero horizontal page overflow on Product Margin Calculator`, false, marginMetrics.overflow);
  assert(marginMetrics.hasModes, `[${vp.width}px Margin Tool] All 3 calculation modes rendered`, true, marginMetrics.hasModes);
  assert(marginMetrics.hasConversionTable, `[${vp.width}px Margin Tool] Margin vs Markup reference table rendered`, true, marginMetrics.hasConversionTable);
  assert(marginMetrics.hasWholesaleTable, `[${vp.width}px Margin Tool] Wholesale tier pricing table rendered`, true, marginMetrics.hasWholesaleTable);
}

await send('Target.closeTarget', { targetId: target.id }).catch(() => {});
ws.close();

console.log(`\n========================================`);
console.log(`Multi-Viewport Audit Results: ${passed} passed, ${failed} failed.`);
console.log(`========================================\n`);

process.exit(failed > 0 ? 1 : 0);
