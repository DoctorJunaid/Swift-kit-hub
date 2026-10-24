import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';

const PORT = 3000;
const artifactDir = '/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a';

async function runSession(viewport, actions) {
  const tmpDir = `${os.tmpdir()}/chrome-cpm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const debugPort = 9310 + Math.floor(Math.random() * 50);

  const chrome = spawn('google-chrome', [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--disable-gpu',
    `--window-size=${viewport.width},${viewport.height}`,
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}/cpm-cpc-ctr-calculator`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 30; attempt++) {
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
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 2,
    mobile: viewport.width < 768,
  });

  // Give time for layout
  await new Promise(r => setTimeout(r, 2000));

  await actions(send);

  ws.close();
  chrome.kill();
}

async function main() {
  console.log('1. Capturing desktop 1440x900...');
  await runSession({ width: 1440, height: 900 }, async (send) => {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'cpm_workbench_1440x900.png'), Buffer.from(shot.data, 'base64'));
    console.log('Saved cpm_workbench_1440x900.png');

    await send('Runtime.evaluate', {
      expression: 'window.scrollTo({ top: 650, behavior: "instant" })'
    });
    await new Promise(r => setTimeout(r, 600));
    const tabsShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'cpm_workbench_tabs.png'), Buffer.from(tabsShot.data, 'base64'));
    console.log('Saved cpm_workbench_tabs.png');
  });

  console.log('2. Capturing mobile 390x844...');
  await runSession({ width: 390, height: 844 }, async (send) => {
    const topShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'cpm_workbench_390x844.png'), Buffer.from(topShot.data, 'base64'));
    console.log('Saved cpm_workbench_390x844.png');

    // Scroll down to trigger sticky HUD
    await send('Runtime.evaluate', {
      expression: 'window.scrollTo({ top: 500, behavior: "instant" })'
    });
    await new Promise(r => setTimeout(r, 800));
    const scrollShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'cpm_workbench_390x844_scrolled.png'), Buffer.from(scrollShot.data, 'base64'));
    console.log('Saved cpm_workbench_390x844_scrolled.png');
  });

  console.log('All screenshots completed successfully!');
}

main().catch(console.error);
