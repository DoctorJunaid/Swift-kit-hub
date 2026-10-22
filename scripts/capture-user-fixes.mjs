import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';

const PORT = 3000;
const artifactDir = '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9';

async function main() {
  const tmpDir = `${os.tmpdir()}/chrome-fixes-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9260',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}/`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9260/json', (res) => {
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

  // Wait for React hydration
  await new Promise(r => setTimeout(r, 2000));

  // Scroll to #suites-catalog
  await send('Runtime.evaluate', {
    expression: `
      const el = document.getElementById('suites-catalog');
      if (el) {
        el.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    `
  });

  await new Promise(r => setTimeout(r, 600));

  // Helper to scroll to catalog
  const scrollToCatalog = () => send('Runtime.evaluate', {
    expression: `
      (() => {
        const el = document.getElementById('suites-catalog');
        if (el) {
          const rect = el.getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + rect.top - 20, behavior: 'instant' });
        }
      })()
    `
  });

  // 1. Click "Generic Generators & Converters" pill (Image 1 fix verification)
  await scrollToCatalog();
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const btn = Array.from(document.querySelectorAll('#suites-catalog button')).find(b => b.textContent && (b.textContent.includes('Generators') || b.textContent.includes('Converters')));
        if (btn) btn.click();
      })()
    `
  });

  await new Promise(r => setTimeout(r, 800));
  await scrollToCatalog();

  // Capture Screenshot 1: Generic Generators & Converters with custom relevant tool icons
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  const shot1Path = path.join(artifactDir, 'screenshot_generators_relevant_icons.png');
  fs.writeFileSync(shot1Path, Buffer.from(shot1.result.data, 'base64'));
  console.log(`Saved screenshot 1 to: ${shot1Path}`);

  // 2. Click "Marketing & Ads" pill (Squarish & reduced height cards verification)
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const btn = Array.from(document.querySelectorAll('#suites-catalog button')).find(b => b.textContent && b.textContent.includes('Marketing & Ads'));
        if (btn) btn.click();
      })()
    `
  });

  await new Promise(r => setTimeout(r, 800));
  await scrollToCatalog();

  // Capture Screenshot 2: Marketing & Ads Squarish Cards
  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  const shot2Path = path.join(artifactDir, 'screenshot_marketing_squarish.png');
  fs.writeFileSync(shot2Path, Buffer.from(shot2.result.data, 'base64'));
  console.log(`Saved screenshot 2 to: ${shot2Path}`);

  // 3. Click "Social Media Utilities" pill (Image 2 fix verification: no black banner, no live/full buttons, no pill icons)
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const btn = Array.from(document.querySelectorAll('#suites-catalog button')).find(b => b.textContent && b.textContent.includes('Social Media'));
        if (btn) btn.click();
      })()
    `
  });

  await new Promise(r => setTimeout(r, 800));
  await scrollToCatalog();

  // Capture Screenshot 3: Social Media Utilities clean view
  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  const shot3Path = path.join(artifactDir, 'screenshot_social_media_clean_view.png');
  fs.writeFileSync(shot3Path, Buffer.from(shot3.result.data, 'base64'));
  console.log(`Saved screenshot 3 to: ${shot3Path}`);

  ws.close();
  chrome.kill();
  console.log('Capture complete!');
}

main().catch(console.error);
