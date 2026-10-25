import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

const PORT = 3000;
const artifactDir = '/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a';

async function capture(urlPath, filename, width = 414, height = 846, scrollY = 0) {
  const tmpDir = `${os.tmpdir()}/chrome-everyday-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const debugPort = 9800 + Math.floor(Math.random() * 50);

  const chrome = spawn('google-chrome', [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--disable-gpu',
    `--window-size=${width},${height}`,
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}${urlPath}`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 35; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get(`http://127.0.0.1:${debugPort}/json`, (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => resolve(JSON.parse(data)));
        });
        req.on('error', reject);
        req.setTimeout(800, () => { req.destroy(); reject(new Error('timeout')); });
      });
      if (targets && targets.length > 0) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 200));
    }
  }

  const pageTarget = targets.find(t => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  let idCounter = 1;
  const callbacks = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (callbacks.has(msg.id)) {
      const cb = callbacks.get(msg.id);
      callbacks.delete(msg.id);
      if (msg.error) cb.reject(new Error(msg.error.message));
      else cb.resolve(msg.result);
    }
  };

  await new Promise(r => ws.onopen = r);
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = idCounter++;
    callbacks.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: width < 768
  });

  // Wait for React to render the workbench
  for (let w = 0; w < 30; w++) {
    const evalRes = await send('Runtime.evaluate', {
      expression: `Boolean(document.querySelector('h1') && (document.querySelector('input') || document.querySelector('table') || document.querySelector('[role="status"]')))`
    });
    if (evalRes?.result?.value) {
      break;
    }
    await new Promise(r => setTimeout(r, 300));
  }
  await new Promise(r => setTimeout(r, 1000));

  if (scrollY > 0) {
    await send('Runtime.evaluate', {
      expression: `window.scrollTo(0, ${scrollY});`
    });
    await new Promise(r => setTimeout(r, 800));
  }

  const screenshot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/${filename}`, Buffer.from(screenshot.data, 'base64'));
  console.log(`Saved screenshot: ${filename} (${width}x${height})`);

  ws.close();
  chrome.kill();
}

async function main() {
  console.log('Capturing verified screenshots for Everyday Calculators...');
  await capture('/percentage-calculator', 'verify_percentage_mobile.png', 414, 846);
  await capture('/discount-calculator', 'verify_discount_mobile.png', 414, 846);
  await capture('/compound-interest-calculator', 'verify_compound_mobile.png', 414, 846);
  await capture('/compound-interest-calculator', 'verify_compound_desktop.png', 1440, 900);
  await capture('/tools', 'verify_everyday_suite_live.png', 1200, 1000, 480);
  console.log('All screenshots captured successfully!');
}

main().catch(console.error);
