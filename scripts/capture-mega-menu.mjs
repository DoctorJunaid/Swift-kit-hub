import { spawn } from 'child_process';
import http from 'http';

async function run() {
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1280,900',
    'http://localhost:5173/'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  // Get websocket debugger url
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

  // Connect via simple CDP WebSocket using Node's native or standard ws if available, or simpler: just use Runtime.evaluate
  // Since we don't have 'ws' package, we can trigger the hover directly via curl to CDP HTTP endpoints!
  console.log('Target found:', pageTarget.webSocketDebuggerUrl);
  chrome.kill();
}

run().catch(console.error);
