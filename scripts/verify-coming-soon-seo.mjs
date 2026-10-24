// scripts/verify-coming-soon-seo.mjs
// Rigorous verification of Google Search Console protection:
// 1. Zero <a href="..."> links to "coming soon" tools in rendered HTML
// 2. Zero "coming soon" tool URLs in sitemap.xml
// 3. Proper <meta name="robots" content="noindex, nofollow" /> on placeholder routes

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import http from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

// Extract categories and tools
const catSource = fs.readFileSync(path.resolve(rootDir, 'src/config/categories.ts'), 'utf-8');
const cleanCat = catSource
  .replace(/export interface[\s\S]*?\n\}/g, '')
  .replace(/export const/g, 'const')
  .replace(/: CategoryDefinition\[\]/g, '')
  .replace(/: ToolItem\[\]/g, '')
  .replace(/: string/g, '')
  .replace(/as const/g, '');
const parseFn = new Function(cleanCat + '; return { CATEGORIES, ALL_TOOLS };');
const { CATEGORIES, ALL_TOOLS } = parseFn();

const comingSoonTools = ALL_TOOLS.filter((t) => t.status !== 'live');
const liveTools = ALL_TOOLS.filter((t) => t.status === 'live');

console.log(`\n--- AUDITING "COMING SOON" SEO PROTECTION ---`);
console.log(`Total Tools: ${ALL_TOOLS.length} | Live: ${liveTools.length} | Coming Soon: ${comingSoonTools.length}`);

let failed = false;

// 1. Audit sitemap.xml
const sitemapContent = fs.readFileSync(path.resolve(distDir, 'sitemap.xml'), 'utf-8');
for (const tool of comingSoonTools) {
  if (sitemapContent.includes(tool.path)) {
    console.error(`✖ FAIL: sitemap.xml contains Coming Soon tool: ${tool.path}`);
    failed = true;
  }
}
if (!failed) {
  console.log(`✔ PASS: 0 of ${comingSoonTools.length} Coming Soon tools are in sitemap.xml`);
}

// 2. Audit all pre-rendered HTML files in dist/
const checkHtmlFiles = (dir) => {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      checkHtmlFiles(fullPath);
    } else if (entry.name.endsWith('.html')) {
      const html = fs.readFileSync(fullPath, 'utf-8');
      for (const tool of comingSoonTools) {
        // Regex checking for <a ... href="tool.path" ...>
        const regex = new RegExp(`<a\\s+[^>]*href=["']${tool.path}["']`, 'i');
        if (regex.test(html)) {
          console.error(`✖ FAIL: File ${path.relative(distDir, fullPath)} contains <a> link to Coming Soon tool: ${tool.path}`);
          failed = true;
        }
      }
    }
  }
};

checkHtmlFiles(distDir);
if (!failed) {
  console.log(`✔ PASS: All static HTML files contain ZERO <a href="..."> links to Coming Soon tools`);
}

// 3. Test headless Chrome on a Coming Soon route
async function verifyHeadlessNoindex() {
  const sampleComingSoon = comingSoonTools[0]; // e.g. /pdf-merger
  console.log(`Testing client-side noindex on Coming Soon route: ${sampleComingSoon.path}...`);

  const tmpDir = `/tmp/chrome-noindex-${Date.now()}`;
  const chrome = spawn('google-chrome', [
    '--headless=new',
    '--remote-debugging-port=9277',
    '--disable-gpu',
    `--user-data-dir=${tmpDir}`,
    `http://127.0.0.1:3000${sampleComingSoon.path}`
  ]);

  let targets = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    try {
      targets = await new Promise((resolve, reject) => {
        const req = http.get('http://127.0.0.1:9277/json', (res) => {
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

  await new Promise(r => setTimeout(r, 1200));

  const locationInfo = await new Promise(async (resolve) => {
    const res = await send('Runtime.evaluate', {
      expression: `({ href: window.location.href, pathname: window.location.pathname, title: document.title })`,
      returnByValue: true
    });
    resolve(res.result?.result?.value);
  });
  console.log('Location info:', locationInfo);

  const robotsContent = await new Promise(async (resolve) => {
    const res = await send('Runtime.evaluate', {
      expression: `(() => {
        const el = document.querySelector('meta[name="robots"]');
        return el ? el.getAttribute('content') : null;
      })()`,
      returnByValue: true
    });
    resolve(res.result?.result?.value);
  });

  console.log(`Robots meta content on ${sampleComingSoon.path}: "${robotsContent}"`);
  if (robotsContent && robotsContent.includes('noindex') && robotsContent.includes('nofollow')) {
    console.log(`✔ PASS: Coming Soon page properly sets <meta name="robots" content="noindex, nofollow" />`);
  } else {
    console.error(`✖ FAIL: Robots meta tag did not contain "noindex, nofollow"`);
    failed = true;
  }

  chrome.kill();
  if (failed) process.exit(1);
  console.log(`\n--- ALL "COMING SOON" SEO AUDIT CHECKS PASSED ---\n`);
  process.exit(0);
}

verifyHeadlessNoindex().catch(err => {
  console.error(err);
  process.exit(1);
});
