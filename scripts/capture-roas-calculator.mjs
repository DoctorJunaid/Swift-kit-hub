import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';

const PORT = 3000;
const artifactDir = '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9';

async function main() {
  const tmpDir = `${os.tmpdir()}/chrome-roas-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9288',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}/roas-calculator`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9288/json', (res) => {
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
    if (callbacks.has(msg.id)) {
      const cb = callbacks.get(msg.id);
      callbacks.delete(msg.id);
      cb(msg);
    }
  };

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = idCounter++;
    callbacks.set(id, (msg) => {
      if (msg.error) reject(msg.error);
      else resolve(msg.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('DOM.enable');

  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1.5,
    mobile: false
  });

  // Explicitly navigate to roas-calculator
  console.log('Navigating to http://127.0.0.1:3000/roas-calculator...');
  await send('Page.navigate', { url: 'http://127.0.0.1:3000/roas-calculator' });

  // Wait for React app to mount and render
  await new Promise(r => setTimeout(r, 2500));

  const loc = await send('Runtime.evaluate', { expression: 'window.location.href' });
  console.log('Current URL in Chrome:', loc.result.value);

  async function snap(name, scrollY = 0) {
    if (scrollY > 0) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo({ top: ${scrollY}, behavior: 'instant' })`
      });
      await new Promise(r => setTimeout(r, 600));
    }
    const res = await send('Page.captureScreenshot', { format: 'png' });
    const filePath = `${artifactDir}/${name}.png`;
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'));
    console.log(`Saved screenshot: ${filePath}`);
  }

  // 1. Top card and cockpit
  await snap('roas_calc_top_cockpit', 0);

  // 2. Cushion slider & ad rule & scale simulator
  await snap('roas_calc_advanced_engine', 850);

  // 3. Receipt dock and sensitivity matrix
  await snap('roas_calc_receipt_matrix', 1700);

  // 4. Hero editorial & metric diffs
  await snap('roas_calc_editorial_diffs', 3000);

  // 5. Industry benchmarks matrix & dollar allocation
  await snap('roas_calc_benchmarks_matrix', 3800);

  // 6. Dollar allocation breakdown
  await snap('roas_calc_dollar_allocation', 4600);

  // 8. Why #1 matte cards full view
  await snap('roas_calc_cards_in_view', 5600);

  // 9. Real-world FAQs full view
  await snap('roas_calc_faqs_in_view', 6400);

  // 10. FAQs bottom view
  await snap('roas_calc_faqs_bottom', 7100);

  ws.close();
  chrome.kill();
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
