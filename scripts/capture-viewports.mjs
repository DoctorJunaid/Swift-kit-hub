// scripts/capture-viewports.mjs
import fs from 'fs';
import path from 'path';

const CDP_URL = 'http://localhost:9222';
const CALC_URL = 'http://localhost:3000/roas-calculator';
const ARTIFACTS_DIR = '/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a';

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900, mobile: false, scale: 1 },
  { name: '1366x768', width: 1366, height: 768, mobile: false, scale: 1 },
  { name: '1024x768', width: 1024, height: 768, mobile: false, scale: 1 },
  { name: '820x1180', width: 820, height: 1180, mobile: true, scale: 2 },
  { name: '390x844', width: 390, height: 844, mobile: true, scale: 3 },
  { name: '360x740', width: 360, height: 740, mobile: true, scale: 3 },
];

async function capture() {
  const target = await (await fetch(`${CDP_URL}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);

  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });

  const send = (method, params = {}) =>
    new Promise((res) => {
      const id = ++seq;
      pending.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  await send('Page.enable');
  await send('DOM.enable');

  console.log(`Navigating to ${CALC_URL}...`);
  await send('Page.navigate', { url: CALC_URL });
  await sleep(1500);

  for (const vp of VIEWPORTS) {
    console.log(`Setting viewport ${vp.name} (${vp.width}x${vp.height})...`);

    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.scale,
      mobile: vp.mobile,
    });

    await sleep(600);

    const screenshotRes = await send('Page.captureScreenshot', {
      format: 'png',
      clip: {
        x: 0,
        y: 0,
        width: vp.width,
        height: vp.height,
        scale: 1,
      },
    });

    const buffer = Buffer.from(screenshotRes.result.data, 'base64');
    const outPath = path.join(ARTIFACTS_DIR, `workbench_${vp.name}.png`);
    fs.writeFileSync(outPath, buffer);
    console.log(`✓ Saved ${outPath} (${buffer.length} bytes)`);
  }

  await send('Page.close');
  ws.close();
  console.log('All viewports captured successfully!');
}

capture().catch((err) => {
  console.error('Capture failed:', err);
  process.exit(1);
});
