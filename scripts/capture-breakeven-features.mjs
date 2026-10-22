import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';

const PORT = 3000;
const artifactDir = '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9';

async function main() {
  const tmpDir = `${os.tmpdir()}/chrome-be-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9277',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}/break-even-roas-calculator`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9277/json', (res) => {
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
    if (callbacks.has(msg.id)) {
      const cb = callbacks.get(msg.id);
      callbacks.delete(msg.id);
      cb(msg);
    }
  };

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = idCounter++;
    callbacks.set(id, (msg) => {
      if (msg.error) reject(msg.error);
      else resolve(msg.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('DOM.enable');

  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1.5,
    mobile: false
  });

  await new Promise(r => setTimeout(r, 2000));

  // 1. Top Section (Master Card + 1-Click Presets)
  const topShot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactDir, 'screenshot_breakeven_top_card.png'), Buffer.from(topShot.data, 'base64'));
  console.log('Saved screenshot_breakeven_top_card.png');

  // 2. Scroll to Target Profit Cushion & Kill-Point Ad Rule
  await send('Runtime.evaluate', {
    expression: 'window.scrollTo({ top: 480, behavior: "instant" })'
  });
  await new Promise(r => setTimeout(r, 800));

  const cushionShot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactDir, 'screenshot_breakeven_cushion_and_rule.png'), Buffer.from(cushionShot.data, 'base64'));
  console.log('Saved screenshot_breakeven_cushion_and_rule.png');

  // 3. Scroll to Reverse Ad Budget Scale Simulator & Partner Stack
  await send('Runtime.evaluate', {
    expression: 'window.scrollTo({ top: 1050, behavior: "instant" })'
  });
  await new Promise(r => setTimeout(r, 800));

  const scaleShot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactDir, 'screenshot_breakeven_scale_simulator.png'), Buffer.from(scaleShot.data, 'base64'));
  console.log('Saved screenshot_breakeven_scale_simulator.png');

  ws.close();
  chrome.kill();
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
