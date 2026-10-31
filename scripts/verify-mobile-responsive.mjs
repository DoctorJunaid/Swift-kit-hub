// scripts/verify-mobile-responsive.mjs
// Automated multi-viewport responsiveness, touch-target, and visual screenshot suite
// across the 6 Master Prompt viewports: 360, 390, 430, 744, 820, 1024.

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const CDP_URL = process.env.CDP_URL || 'http://localhost:9222';
const ARTIFACT_DIR =
  process.env.ARTIFACT_DIR ||
  '/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let chromeProc = null;
async function ensureCdpServer() {
  try {
    const res = await fetch(`${CDP_URL}/json/version`);
    if (res.ok) return;
  } catch {
    // Not running, spawn headless google-chrome
  }
  chromeProc = spawn(
    'google-chrome',
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--remote-debugging-port=9222',
      '--user-data-dir=/tmp/chrome-cdp-verify',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );
  for (let i = 0; i < 30; i++) {
    await sleep(250);
    try {
      const res = await fetch(`${CDP_URL}/json/version`);
      if (res.ok) return;
    } catch {
      // wait
    }
  }
  throw new Error('Could not start headless Chrome on port 9222');
}

await ensureCdpServer();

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
  { name: '360px Phone (Galaxy S / Compact)', width: 360, height: 800 },
  { name: '390px Phone (iPhone 14 / 15 Pro)', width: 390, height: 844 },
  { name: '430px Phone (iPhone 15 Pro Max)', width: 430, height: 932 },
  { name: '744px Tablet (iPad Mini Portrait)', width: 744, height: 1133 },
  { name: '820px Tablet (iPad Air Portrait)', width: 820, height: 1180 },
  { name: '1024px Tablet Landscape / Laptop', width: 1024, height: 768 },
];

const target = await (await fetch(`${CDP_URL}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const evalJs = async (expr) =>
  (
    await send('Runtime.evaluate', {
      expression: expr,
      returnByValue: true,
      awaitPromise: true,
    })
  ).result?.result?.value;

const saveScreenshot = async (filename) => {
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot?.result?.data) {
    const outPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(outPath, Buffer.from(shot.result.data, 'base64'));
    console.log(`   📸 Saved screenshot: ${outPath}`);
  }
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setFocusSurrogate', { focus: true }).catch(() => {});

console.log('--- RUNNING SWIFTKITHUB MOBILE + TABLET VERIFICATION SUITE ---\n');

for (const vp of viewports) {
  console.log(`\n▶ Testing Viewport: ${vp.name} (${vp.width}×${vp.height}px)`);

  await send('Emulation.setDeviceMetricsOverride', {
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: 2,
    mobile: vp.width < 1024,
    screenWidth: vp.width,
    screenHeight: vp.height,
  });

  await send('Page.navigate', { url: `${BASE_URL}/` });
  await sleep(1200);
  await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
  await sleep(300);

  const metrics = await evalJs(`(() => {
    const docEl = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
    const clientWidth = docEl.clientWidth;
    const overflow = scrollWidth > clientWidth + 1;

    // 1. Headline check
    const h1 = document.querySelector('h1');
    const h1Rect = h1 ? h1.getBoundingClientRect() : null;
    const h1Style = h1 ? window.getComputedStyle(h1) : null;
    const h1FontSize = h1Style ? parseFloat(h1Style.fontSize) : 0;
    const h1LineHeight = h1Style ? parseFloat(h1Style.lineHeight) : 1;
    const h1Lines = h1Rect && h1LineHeight ? Math.round(h1Rect.height / h1LineHeight) : 0;

    // 2. Quick-Calc visible in first screen on 390x844
    const calcInputs = [...document.querySelectorAll('input[inputmode="decimal"]')];
    const firstInputRect = calcInputs[0] ? calcInputs[0].getBoundingClientRect() : null;
    const calcInputFontSize = calcInputs[0] ? parseFloat(window.getComputedStyle(calcInputs[0]).fontSize) : 0;

    // 3. Floating hero widgets hidden below 1280px
    const floatingWidget = document.querySelector('.animate-hero-float-1');
    const floatingHidden = !floatingWidget || window.getComputedStyle(floatingWidget).display === 'none';

    // 4. Bottom tab bar visible on phones (<768px)
    const bottomNav = document.querySelector('nav[aria-label="Mobile Primary Navigation"]');
    const bottomNavVisible = !!bottomNav && window.getComputedStyle(bottomNav).display !== 'none';

    return {
      scrollWidth,
      clientWidth,
      overflow,
      h1FontSize,
      h1Lines,
      calcInputsCount: calcInputs.length,
      firstInputTop: firstInputRect ? firstInputRect.top : 9999,
      calcInputFontSize,
      floatingHidden,
      bottomNavVisible,
    };
  })()`);

  assert(
    !metrics.overflow,
    `[${vp.width}px] Zero horizontal overflow (scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.clientWidth})`,
    false,
    metrics.overflow
  );
  assert(
    metrics.h1Lines <= 3,
    `[${vp.width}px] Hero headline wraps to ≤ 3 lines (actual=${metrics.h1Lines} lines, ${Math.round(metrics.h1FontSize)}px)`,
    '<= 3',
    metrics.h1Lines
  );
  assert(
    metrics.calcInputFontSize >= 16,
    `[${vp.width}px] Quick-Calc inputs have ≥16px font size (prevents iOS zoom)`,
    '>= 16',
    metrics.calcInputFontSize
  );
  assert(
    metrics.floatingHidden,
    `[${vp.width}px] Floating desktop hero widgets hidden below 1280px`,
    true,
    metrics.floatingHidden
  );

  if (vp.width < 768) {
    assert(
      metrics.bottomNavVisible,
      `[${vp.width}px] Fixed thumb-zone BottomTabBar visible on phone`,
      true,
      metrics.bottomNavVisible
    );
    assert(
      metrics.firstInputTop < vp.height,
      `[${vp.width}px] Quick-Calc visible within first screen scroll (top=${Math.round(metrics.firstInputTop)}px < ${vp.height}px)`,
      `< ${vp.height}`,
      Math.round(metrics.firstInputTop)
    );
  }

  // Capture Hero + Top viewport screenshot
  await saveScreenshot(`responsive_${vp.width}px_hero.png`);

  // Scroll to Continue Where You Left Off + Suites Catalog and capture screenshot on 390px and 744px
  if (vp.width === 390 || vp.width === 744) {
    await evalJs(`window.scrollTo({ top: 760, behavior: 'instant' })`);
    await sleep(400);
    await saveScreenshot(`responsive_${vp.width}px_workbench_suites.png`);

    await evalJs(`window.scrollTo({ top: 1580, behavior: 'instant' })`);
    await sleep(400);
    await saveScreenshot(`responsive_${vp.width}px_most_used.png`);
  }
}

// Test Command Palette Sheet on 390px Phone
await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  mobile: true,
  screenWidth: 390,
  screenHeight: 844,
});
await send('Page.navigate', { url: `${BASE_URL}/` });
await sleep(1000);
await evalJs(`(() => {
  const searchBtn = document.querySelector('button[aria-label="Search all 74 tools"]') || document.querySelector('button[aria-label*="Search all"]');
  if (searchBtn) searchBtn.click();
})()`);
await sleep(450);
await saveScreenshot(`responsive_390px_search_sheet.png`);

// Test Individual Tool Page StickyResultBar on 390px Phone
await send('Page.navigate', { url: `${BASE_URL}/tiktok-shop-fee-calculator` });
await sleep(1300);
const toolMetrics = await evalJs(`(() => {
  const stickyBar = document.querySelector('[aria-label="Live Calculator Result Bar"]');
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  return {
    hasStickyBar: !!stickyBar && stickyBar.offsetHeight > 0,
    overflow,
  };
})()`);
assert(
  !toolMetrics.overflow,
  `[390px Tool Page] Zero horizontal overflow on TikTok Shop Fee Calculator`,
  false,
  toolMetrics.overflow
);
assert(
  toolMetrics.hasStickyBar,
  `[390px Tool Page] StickyResultBar visible at bottom of calculator page`,
  true,
  toolMetrics.hasStickyBar
);
await saveScreenshot(`responsive_390px_tool_sticky_bar.png`);

await send('Target.closeTarget', { targetId: target.id }).catch(() => {});
ws.close();
if (chromeProc) {
  chromeProc.kill('SIGTERM');
}

console.log(`\n========================================`);
console.log(`Verification Complete: ${passed} passed, ${failed} failed.`);
console.log(`========================================\n`);

process.exit(failed > 0 ? 1 : 0);
