import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-v4-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9235',
    '--disable-gpu',
    '--window-size=1440,900',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:4180/'
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9235/json', (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => resolve(JSON.parse(data)));
        });
        req.on('error', reject);
        req.setTimeout(1000, () => { req.destroy(); reject(new Error('timeout')); });
      });
      if (targets && targets.length > 0) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  if (!targets) {
    console.error('Failed to connect to Chrome remote debugging port 9235');
    chrome.kill();
    return;
  }

  const pageTarget = targets.find(t => t.type === 'page');
  if (!pageTarget) {
    console.error('No page target found');
    chrome.kill();
    return;
  }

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

  const send = (method, params = {}) => {
    return new Promise((resolve) => {
      const id = idCounter++;
      callbacks.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  };

  await new Promise((resolve) => ws.onopen = resolve);

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  await new Promise(r => setTimeout(r, 1000));

  // 1. Screenshot of the 100vh Hero Section
  const heroResult = await send('Page.captureScreenshot', { format: 'png' });
  if (heroResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_new_hero_100vh.png',
      Buffer.from(heroResult.result.data, 'base64')
    );
    console.log('Saved screenshot_new_hero_100vh.png');
  }

  // 2. Scroll to the Suites Catalog section and screenshot the redesigned cards
  await send('Runtime.evaluate', {
    expression: `
      const el = document.getElementById('suites-catalog');
      if (el) el.scrollIntoView();
    `
  });
  await new Promise(r => setTimeout(r, 800));

  const cardsResult = await send('Page.captureScreenshot', { format: 'png' });
  if (cardsResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_redesigned_cards.png',
      Buffer.from(cardsResult.result.data, 'base64')
    );
    console.log('Saved screenshot_redesigned_cards.png');
  }

  // 3. Scroll to the footer and screenshot the green footer with proper colored logo
  await send('Runtime.evaluate', {
    expression: `
      const f = document.querySelector('footer');
      if (f) f.scrollIntoView();
    `
  });
  await new Promise(r => setTimeout(r, 800));

  const footerResult = await send('Page.captureScreenshot', { format: 'png' });
  if (footerResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_new_green_footer.png',
      Buffer.from(footerResult.result.data, 'base64')
    );
    console.log('Saved screenshot_new_green_footer.png');
  }

  ws.close();
  chrome.kill();
  console.log('All homepage v4 screenshots captured successfully.');
}

run().catch(console.error);
