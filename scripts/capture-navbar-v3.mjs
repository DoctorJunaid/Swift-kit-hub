import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

async function run() {
  const tmpDir = `${os.tmpdir()}/chrome-v3-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9227',
    '--disable-gpu',
    '--window-size=1440,900',
    `--user-data-dir=${tmpDir}`,
    'http://localhost:5173/'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9227/json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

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
  await send('Input.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  await new Promise(r => setTimeout(r, 1000));

  // 1. Screenshot Default Header
  const headerDefaultResult = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: 1440, height: 260, scale: 1 }
  });
  if (headerDefaultResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_header_v3_default.png',
      Buffer.from(headerDefaultResult.result.data, 'base64')
    );
    console.log('Saved screenshot_header_v3_default.png');
  }

  // 2. Open Currency Dropdown ONLY
  await send('Runtime.evaluate', {
    expression: `
      const currencyBtn = document.querySelector('button[aria-label="Select Currency"]');
      if (currencyBtn) currencyBtn.click();
    `
  });
  await new Promise(r => setTimeout(r, 500));

  const currencyResult = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 800, y: 0, width: 640, height: 550, scale: 1 }
  });
  if (currencyResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_currency_dropdown_v3.png',
      Buffer.from(currencyResult.result.data, 'base64')
    );
    console.log('Saved screenshot_currency_dropdown_v3.png');
  }

  // 3. Close currency dropdown & Open Solutions Mega-Menu ONLY
  await send('Runtime.evaluate', {
    expression: `
      document.body.click();
      const buttons = Array.from(document.querySelectorAll('nav button'));
      const solutionsBtn = buttons.find(b => b.textContent && b.textContent.includes('Solutions'));
      if (solutionsBtn) solutionsBtn.click();
    `
  });
  await new Promise(r => setTimeout(r, 600));

  const megaMenuResult = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: 1440, height: 600, scale: 1 }
  });
  if (megaMenuResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_megamenu_v3.png',
      Buffer.from(megaMenuResult.result.data, 'base64')
    );
    console.log('Saved screenshot_megamenu_v3.png');
  }

  // 4. Hover over Card 2 in Solutions Mega-Menu
  const card2Pos = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `
      (() => {
        const cards = Array.from(document.querySelectorAll('.grid.grid-cols-4 a'));
        if (cards[1]) {
          const rect = cards[1].getBoundingClientRect();
          return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        }
        return null;
      })()
    `
  });

  if (card2Pos.result?.value) {
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: card2Pos.result.value.x,
      y: card2Pos.result.value.y
    });
    await new Promise(r => setTimeout(r, 400));

    const hoverResult = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: 1440, height: 600, scale: 1 }
    });
    if (hoverResult.result?.data) {
      fs.writeFileSync(
        '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_megamenu_hover_green.png',
        Buffer.from(hoverResult.result.data, 'base64')
      );
      console.log('Saved screenshot_megamenu_hover_green.png');
    }
  }

  ws.close();
  chrome.kill();
  console.log('Finished capturing all clean screenshots.');
}

run().catch(console.error);
