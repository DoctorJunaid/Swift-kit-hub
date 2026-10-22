import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-mobile-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9266',
    '--disable-gpu',
    '--window-size=390,844',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:5173/'
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9266/json', (res) => {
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
    console.error('Failed to connect to Chrome port 9266');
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
  await new Promise(r => setTimeout(r, 2000));

  // Click Hamburger
  const clickRes = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const btn = document.querySelector('button[aria-label="Toggle navigation menu"]');
        if (btn) {
          btn.click();
          return 'clicked';
        }
        return 'not found';
      })()
    `
  });
  console.log('Hamburger click result:', clickRes.result?.value);
  await new Promise(r => setTimeout(r, 800));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_mobile_nav_drawer_open.png',
      Buffer.from(shot.result.data, 'base64')
    );
    console.log('Saved screenshot_mobile_nav_drawer_open.png');
  }

  // Also test clicking a category to see drilldown
  const drillRes = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const catBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent && b.textContent.includes('Marketing'));
        if (catBtns.length > 0) {
          catBtns[0].click();
          return 'category clicked';
        }
        return 'category not found';
      })()
    `
  });
  console.log('Category drilldown click:', drillRes.result?.value);
  await new Promise(r => setTimeout(r, 800));

  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  if (shot2.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_mobile_nav_drilldown.png',
      Buffer.from(shot2.result.data, 'base64')
    );
    console.log('Saved screenshot_mobile_nav_drilldown.png');
  }

  ws.close();
  chrome.kill();
}

run().catch(console.error);
