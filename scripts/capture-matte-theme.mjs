import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-matte-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9246',
    '--disable-gpu',
    '--window-size=1440,1100',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:5173/'
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9246/json', (res) => {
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
    console.error('Failed to connect to Chrome remote debugging port 9246');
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

  await send('Page.navigate', { url: 'http://localhost:5173/' });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Screenshot Desktop Header & Hero
  const headerShot = await send('Page.captureScreenshot', { format: 'png' });
  if (headerShot.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_matte_desktop_header.png',
      Buffer.from(headerShot.result.data, 'base64')
    );
    console.log('Saved screenshot_matte_desktop_header.png');
  }

  // 2. Open Categories Mega Menu
  await send('Runtime.evaluate', {
    expression: `
      const buttons = Array.from(document.querySelectorAll('button'));
      const catBtn = buttons.find(b => b.textContent && b.textContent.includes('Categories'));
      if (catBtn) catBtn.click();
    `
  });
  await new Promise(r => setTimeout(r, 600));

  const megaMenuShot = await send('Page.captureScreenshot', { format: 'png' });
  if (megaMenuShot.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_matte_megamenu.png',
      Buffer.from(megaMenuShot.result.data, 'base64')
    );
    console.log('Saved screenshot_matte_megamenu.png');
  }

  // 3. Close Mega Menu & Scroll to Footer
  await send('Runtime.evaluate', {
    expression: `
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      window.scrollTo(0, document.body.scrollHeight);
    `
  });
  await new Promise(r => setTimeout(r, 1500));

  const footerShot = await send('Page.captureScreenshot', { format: 'png' });
  if (footerShot.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_matte_footer.png',
      Buffer.from(footerShot.result.data, 'base64')
    );
    console.log('Saved screenshot_matte_footer.png');
  }

  ws.close();
  chrome.kill();
}

run().catch(console.error);
