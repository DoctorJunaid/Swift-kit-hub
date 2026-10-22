import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';

async function run() {
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1280,900',
    'http://localhost:5173/'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  // Get debugger endpoint
  const targets = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json', (res) => {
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
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  // 1. Click "All 10 Suites" nav button
  const clickNavRes = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `
      (() => {
        const buttons = Array.from(document.querySelectorAll('nav button'));
        const suitesBtn = buttons.find(b => b.textContent && b.textContent.includes('All 10 Suites'));
        if (suitesBtn) {
          suitesBtn.click();
          return 'Clicked All 10 Suites, activeMenu element count: ' + document.querySelectorAll('.max-w-7xl').length;
        }
        return 'Button not found. Found buttons: ' + buttons.map(b => b.textContent.trim()).join(' | ');
      })()
    `
  });
  console.log('Nav button click result:', clickNavRes.result?.value);

  await new Promise(r => setTimeout(r, 600));

  // Take screenshot of Mega-Menu
  const megaMenuResult = await send('Page.captureScreenshot', { format: 'png' });
  if (megaMenuResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_megamenu_expanded.png',
      Buffer.from(megaMenuResult.result.data, 'base64')
    );
    console.log('Saved screenshot_megamenu_expanded.png');
  }

  // 2. Click "Currency Dropdown" button
  await send('Runtime.evaluate', {
    expression: `
      // Close megamenu first
      document.body.click();
      const currencyBtn = document.querySelector('button[aria-label="Select Currency"]');
      if (currencyBtn) currencyBtn.click();
    `
  });

  await new Promise(r => setTimeout(r, 600));

  // Take screenshot of Currency Dropdown
  const currencyResult = await send('Page.captureScreenshot', { format: 'png' });
  if (currencyResult.result?.data) {
    fs.writeFileSync(
      '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9/screenshot_currency_dropdown.png',
      Buffer.from(currencyResult.result.data, 'base64')
    );
    console.log('Saved screenshot_currency_dropdown.png');
  }

  ws.close();
  chrome.kill();
  console.log('All screenshots captured successfully.');
}

run().catch(console.error);
