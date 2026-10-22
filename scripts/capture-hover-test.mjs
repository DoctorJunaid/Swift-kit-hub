import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-hov-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--disable-gpu',
    '--window-size=1440,900',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:5173/'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9229/json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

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
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  // Wait 1.5 seconds for complete hydration
  await new Promise(r => setTimeout(r, 1500));

  // 1. Screenshot clean navbar (announcement bar removed)
  const defaultNavResult = await send('Page.captureScreenshot', { format: 'png' });
  if (defaultNavResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_navbar_no_banner.png',
      Buffer.from(defaultNavResult.result.data, 'base64')
    );
    console.log('Saved screenshot_navbar_no_banner.png');
  }

  // 2. Open "Solutions" Mega-Menu
  await send('Runtime.evaluate', {
    expression: `
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Solutions'));
      if (btn) btn.click();
    `
  });

  await new Promise(r => setTimeout(r, 500));

  // 3. Hover over Card 1 (Simulate mouse movement over Card 1 center)
  // Let's get Card 1 bounding box
  const card1RectRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `
      (() => {
        const links = Array.from(document.querySelectorAll('a[href="/"]'));
        const card1 = links.find(l => l.querySelector('h3') && l.querySelector('h3').textContent.includes('Break-Even ROAS'));
        if (card1) {
          const r = card1.getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }
        return null;
      })()
    `
  });

  const card1Pos = card1RectRes.result?.result?.value;
  if (card1Pos) {
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: card1Pos.x,
      y: card1Pos.y
    });
    await new Promise(r => setTimeout(r, 300));

    const card1HoverResult = await send('Page.captureScreenshot', { format: 'png' });
    if (card1HoverResult.result?.data) {
      fs.writeFileSync(
        '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_card1_hover_white.png',
        Buffer.from(card1HoverResult.result.data, 'base64')
      );
      console.log('Saved screenshot_card1_hover_white.png');
    }
  }

  // 4. Hover over Card 2 (Marketplace Fees)
  const card2RectRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `
      (() => {
        const h3 = Array.from(document.querySelectorAll('h3')).find(h => h.textContent.includes('Marketplace Fees'));
        if (h3) {
          const card2 = h3.closest('a');
          const r = card2.getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }
        return null;
      })()
    `
  });

  const card2Pos = card2RectRes.result?.result?.value;
  if (card2Pos) {
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: card2Pos.x,
      y: card2Pos.y
    });
    await new Promise(r => setTimeout(r, 300));

    const card2HoverResult = await send('Page.captureScreenshot', { format: 'png' });
    if (card2HoverResult.result?.data) {
      fs.writeFileSync(
        '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_card2_hover_green.png',
        Buffer.from(card2HoverResult.result.data, 'base64')
      );
      console.log('Saved screenshot_card2_hover_green.png');
    }
  }

  ws.close();
  chrome.kill();
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (e) {}
  console.log('All hover tests captured successfully.');
}

run().catch(console.error);
