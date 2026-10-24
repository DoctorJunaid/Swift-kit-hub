import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';

const PORT = 3000;
const artifactDir = '/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a';

async function main() {
  const tmpDir = `${os.tmpdir()}/chrome-user-fixes-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9265',
    '--disable-gpu',
    '--window-size=390,844',
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}/roas-calculator`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9265/json', (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => resolve(JSON.parse(data)));
        });
        req.on('error', reject);
        req.setTimeout(1000, () => { req.destroy(); reject(new Error('timeout')); });
      });
      if (targets && targets.length > 0) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 400));
    }
  }

  if (!targets) {
    console.error('Failed to connect to Chrome debugging port');
    chrome.kill();
    return;
  }

  const pageTarget = targets.find(t => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  let idCounter = 1;
  const callbacks = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && callbacks.has(msg.id)) {
      callbacks.get(msg.id)(msg);
      callbacks.delete(msg.id);
    }
  };

  const send = (method, params = {}) => new Promise((resolve) => {
    const id = idCounter++;
    callbacks.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await new Promise(r => ws.onopen = r);

  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });

  // Wait for React hydration
  await new Promise(r => setTimeout(r, 1500));

  console.log('--- VERIFYING USER FIXES ---');

  // Helper to evaluate JS in browser
  const evalJs = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (res.result?.exceptionDetails) {
      console.error('JS Eval Exception:', res.result.exceptionDetails);
    }
    return res.result?.result?.value;
  };

  // Helper to capture screenshot
  const captureScreenshot = async (filename) => {
    const res = await send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.result.data, 'base64');
    const outPath = path.join(artifactDir, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved screenshot: ${filename}`);
  };

  // 1. Initial State Screenshot (scroll = 0)
  await captureScreenshot('mobile_hud_top.png');

  // 2. Check no status dot exists in ResultHero
  const dotExists = await evalJs(`Boolean(document.querySelector('.rounded-full.w-2.h-2'))`);
  console.log('Dot in ResultHero exists:', dotExists);
  if (!dotExists) {
    console.log('✔ PASS: Status dot successfully removed from ResultHero');
  } else {
    console.error('✖ FAIL: Status dot still found in ResultHero');
  }

  // 3. Check "Thin Margin Cushion" text
  const hasMarginCushion = await evalJs(`document.body.innerText.includes('Thin Margin Cushion') || document.body.innerText.includes('Target Margin Cushion')`);
  console.log('Contains Margin Cushion:', hasMarginCushion);
  if (!hasMarginCushion) {
    console.log('✔ PASS: "Margin Cushion" text completely removed');
  } else {
    console.error('✖ FAIL: "Margin Cushion" text found in page');
  }

  // 4. Test clicking Fee Model pills
  const buttonTexts = await evalJs(`Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim()).filter(Boolean)`);
  console.log('Button texts on page:', buttonTexts);

  const initialActive = await evalJs(`(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Shopify DTC'));
    return btn ? btn.className : 'NOT_FOUND';
  })()`);
  console.log('Initial Shopify DTC className:', initialActive);
  console.log('Initial Shopify DTC active:', initialActive ? initialActive.includes('text-[#FFC21A]') : false);

  // Click "TikTok US" fee model pill
  const clickResult = await evalJs(`(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('TikTok US'));
    if (!btn) return 'NOT_FOUND';
    btn.click();
    return 'CLICKED';
  })()`);
  console.log('Click TikTok US result:', clickResult);

  // Wait for React state update
  await new Promise(r => setTimeout(r, 600));

  const tiktokActive = await evalJs(`(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('TikTok US'));
    return btn?.className || '';
  })()`);
  const isTiktokActive = tiktokActive.includes('text-[#FFC21A]');
  console.log('TikTok US active after click:', isTiktokActive);
  if (isTiktokActive) {
    console.log('✔ PASS: Fee model pill is fully clickable and updates active state');
  } else {
    console.error('✖ FAIL: Fee model pill did not become active');
  }

  await captureScreenshot('mobile_fee_model_clicked.png');

  // 5. Test Scroll Hide Animation for ResultHud
  console.log('Testing mobile ResultHud hide on scroll down...');
  await evalJs(`window.scrollTo({ top: 350, behavior: 'smooth' })`);
  await new Promise(r => setTimeout(r, 800));

  const hudClassesScrolledDown = await evalJs(`(() => {
    const hud = document.querySelector('.sticky.top-\\\\[56px\\\\]') || document.querySelector('.sticky[class*="top-"]');
    return hud?.className || '';
  })()`);
  console.log('HUD classes after scroll down:', hudClassesScrolledDown);
  const isHudHidden = hudClassesScrolledDown.includes('-translate-y-full') || hudClassesScrolledDown.includes('opacity-0');
  if (isHudHidden) {
    console.log('✔ PASS: ResultHud animated UP out of view (-translate-y-full opacity-0)');
  } else {
    console.error('✖ FAIL: ResultHud did not hide on scroll down');
  }
  await captureScreenshot('mobile_hud_scrolled.png');

  // 6. Test Scroll Reveal Animation for ResultHud
  console.log('Testing mobile ResultHud reveal on scroll back up...');
  await evalJs(`window.scrollTo({ top: 0, behavior: 'smooth' })`);
  await new Promise(r => setTimeout(r, 800));

  const hudClassesScrolledUp = await evalJs(`(() => {
    const hud = document.querySelector('.sticky.top-\\\\[56px\\\\]') || document.querySelector('.sticky[class*="top-"]');
    return hud?.className || '';
  })()`);
  console.log('HUD classes after scroll back up:', hudClassesScrolledUp);
  const isHudRevealed = hudClassesScrolledUp.includes('translate-y-0') && hudClassesScrolledUp.includes('opacity-100');
  if (isHudRevealed) {
    console.log('✔ PASS: ResultHud animated DOWN back into view (translate-y-0 opacity-100)');
  } else {
    console.error('✖ FAIL: ResultHud did not reveal on scroll up');
  }
  await captureScreenshot('mobile_hud_scrolled_back.png');

  console.log('--- ALL CHECKS COMPLETED ---');
  chrome.kill();
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
