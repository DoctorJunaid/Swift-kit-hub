import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-cards-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9238',
    '--disable-gpu',
    '--window-size=1440,1100',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:4180/'
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9238/json', (res) => {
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
    console.error('Failed to connect to Chrome remote debugging port 9238');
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
    height: 1100,
    deviceScaleFactor: 1,
    mobile: false
  });

  await new Promise(r => setTimeout(r, 1000));

  // 1. Scroll to row 1 & 2
  await send('Runtime.evaluate', {
    expression: `
      const el = document.getElementById('suites-catalog');
      if (el) el.scrollIntoView();
    `
  });
  await new Promise(r => setTimeout(r, 800));

  const row1Result = await send('Page.captureScreenshot', { format: 'png' });
  if (row1Result.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_cards_row1.png',
      Buffer.from(row1Result.result.data, 'base64')
    );
    console.log('Saved screenshot_cards_row1.png');
  }

  // 2. Scroll to row 2 & 3
  await send('Runtime.evaluate', {
    expression: `window.scrollBy(0, 950);`
  });
  await new Promise(r => setTimeout(r, 800));

  const row2Result = await send('Page.captureScreenshot', { format: 'png' });
  if (row2Result.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_cards_row2_and_3.png',
      Buffer.from(row2Result.result.data, 'base64')
    );
    console.log('Saved screenshot_cards_row2_and_3.png');
  }

  // 3. Scroll to row 3 & 4 (Social media, everyday, text, generators)
  await send('Runtime.evaluate', {
    expression: `window.scrollBy(0, 650);`
  });
  await new Promise(r => setTimeout(r, 800));

  const row3Result = await send('Page.captureScreenshot', { format: 'png' });
  if (row3Result.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_cards_row3_and_4.png',
      Buffer.from(row3Result.result.data, 'base64')
    );
    console.log('Saved screenshot_cards_row3_and_4.png');
  }

  // 4. Scroll to bottom row (Social media full, everyday, text, generators)
  await send('Runtime.evaluate', {
    expression: `window.scrollBy(0, 500);`
  });
  await new Promise(r => setTimeout(r, 800));

  const row4Result = await send('Page.captureScreenshot', { format: 'png' });
  if (row4Result.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_cards_bottom_row.png',
      Buffer.from(row4Result.result.data, 'base64')
    );
    console.log('Saved screenshot_cards_bottom_row.png');
  }

  ws.close();
  chrome.kill();
  console.log('Done!');
}

run().catch(console.error);
