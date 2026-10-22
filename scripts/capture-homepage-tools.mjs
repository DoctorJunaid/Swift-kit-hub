import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');
const PORT = 4192;
const artifactDir = '/home/cause/.gemini/antigravity/brain/d9a294dd-515d-4686-b821-be64b342cae9';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let reqPath = decodeURIComponent(req.url.split('?')[0]);
  if (reqPath === '/') reqPath = '/index.html';

  let filePath = path.join(distDir, reqPath);

  if (!fs.existsSync(filePath)) {
    if (fs.existsSync(filePath + '.html')) {
      filePath = filePath + '.html';
    } else if (fs.existsSync(path.join(filePath, 'index.html'))) {
      filePath = path.join(filePath, 'index.html');
    } else {
      filePath = path.join(distDir, 'index.html');
    }
  } else if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    const data = fs.readFileSync(filePath);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
  } catch (err) {
    res.writeHead(404);
    res.end('Not Found');
  }
});

async function main() {
  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`Server listening on port ${PORT}`);

  const tmpDir = `${os.tmpdir()}/chrome-tools-hp-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9252',
    '--disable-gpu',
    '--window-size=1440,1200',
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:${PORT}/`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9252/json', (res) => {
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
    server.close();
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

  // 1. Screenshot Default "Categories" view
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  const shot1Path = path.join(artifactDir, 'screenshot_homepage_categories_default.png');
  fs.writeFileSync(shot1Path, Buffer.from(shot1.result.data, 'base64'));
  console.log(`Saved screenshot 1 to: ${shot1Path}`);

  // 2. Click the second pill ("Marketing & Ads")
  const clickMkt = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const allButtons = Array.from(document.querySelectorAll('button'));
        const mktButton = allButtons.find(b => b.textContent && b.textContent.includes('Marketing & Ads'));
        if (mktButton) {
          mktButton.click();
          return 'clicked MKT';
        }
        return 'MKT not found';
      })()
    `,
    returnByValue: true
  });
  console.log('Click MKT result:', clickMkt.result.value);

  await new Promise(r => setTimeout(r, 600));

  // Screenshot 2: Marketing & Ads tool cards
  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  const shot2Path = path.join(artifactDir, 'screenshot_homepage_category_selected_tools.png');
  fs.writeFileSync(shot2Path, Buffer.from(shot2.result.data, 'base64'));
  console.log(`Saved screenshot 2 to: ${shot2Path}`);

  // 3. Click "Live Tools Only" button
  const clickLive = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const allButtons = Array.from(document.querySelectorAll('button'));
        const liveBtn = allButtons.find(b => b.textContent && b.textContent.includes('Live Tools Only'));
        if (liveBtn) {
          liveBtn.click();
          return 'clicked Live';
        }
        return 'Live not found';
      })()
    `,
    returnByValue: true
  });
  console.log('Click Live result:', clickLive.result.value);

  await new Promise(r => setTimeout(r, 600));

  // Screenshot 3: Live tools filter active
  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  const shot3Path = path.join(artifactDir, 'screenshot_homepage_live_filter.png');
  fs.writeFileSync(shot3Path, Buffer.from(shot3.result.data, 'base64'));
  console.log(`Saved screenshot 3 to: ${shot3Path}`);

  ws.close();
  chrome.kill();
  server.close();
  console.log('Finished capturing all verification screenshots!');
}

main().catch(console.error);
