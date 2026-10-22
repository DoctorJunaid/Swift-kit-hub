import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-cat-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9240',
    '--disable-gpu',
    '--window-size=1440,1100',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:5173/category/image-media-tools'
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
    console.error('Failed to connect to Chrome port 9240');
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

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Page.navigate', { url: 'http://localhost:5173/' });
  await new Promise(r => setTimeout(r, 2000));

  await send('Runtime.evaluate', { expression: 'document.getElementById("architecture-heading").scrollIntoView();' });
  await new Promise(r => setTimeout(r, 600));

  const screenshot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(
    '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_trust_pillars_proper.png',
    Buffer.from(screenshot.result.data, 'base64')
  );
  console.log('Trust pillars screenshot saved');

  ws.close();
  chrome.kill();
}

run().catch(console.error);
