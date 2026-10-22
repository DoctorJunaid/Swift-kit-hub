import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-hover-verify-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9240',
    '--disable-gpu',
    '--window-size=1440,1100',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:4180/'
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9240/json', (res) => {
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
    console.error('Failed to connect to Chrome remote debugging port 9240');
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

  // Scroll to suites-catalog
  await send('Runtime.evaluate', {
    expression: `
      const el = document.getElementById('suites-catalog');
      if (el) el.scrollIntoView();
    `
  });
  await new Promise(r => setTimeout(r, 800));

  // Get first card (Marketing & Ads) coordinates
  const card1Pos = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `
      (() => {
        const card = document.querySelector('article');
        if (card) {
          const r = card.getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }
        return null;
      })()
    `
  });

  if (card1Pos.result?.result?.value) {
    const { x, y } = card1Pos.result.result.value;
    // Dispatch mouse move over Card 1
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x,
      y
    });
    console.log(`Dispatched mouse move to Card 1: x=${x}, y=${y}`);
    await new Promise(r => setTimeout(r, 600));

    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    if (shot1.result?.data) {
      fs.writeFileSync(
        '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_hover_marketing_card.png',
        Buffer.from(shot1.result.data, 'base64')
      );
      console.log('Saved screenshot_hover_marketing_card.png');
    }
  }

  // Get second card (E-Commerce) coordinates
  const card2Pos = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `
      (() => {
        const cards = document.querySelectorAll('article');
        if (cards[1]) {
          const r = cards[1].getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }
        return null;
      })()
    `
  });

  if (card2Pos.result?.result?.value) {
    const { x, y } = card2Pos.result.result.value;
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x,
      y
    });
    console.log(`Dispatched mouse move to Card 2: x=${x}, y=${y}`);
    await new Promise(r => setTimeout(r, 600));

    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    if (shot2.result?.data) {
      fs.writeFileSync(
        '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_hover_ecommerce_card.png',
        Buffer.from(shot2.result.data, 'base64')
      );
      console.log('Saved screenshot_hover_ecommerce_card.png');
    }
  }

  ws.close();
  chrome.kill();
  console.log('Hover verification complete!');
}

run().catch(console.error);
