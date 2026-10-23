// scripts/verify-input-browser.mjs
// Browser-level regression test for the calculator's numeric input → React state → calculation path.
// Drives a real Chrome instance over the DevTools Protocol (real keystrokes, focus, Tab, programmatic
// value assignment, URL params, and Reset) and asserts that the visible input value and every
// dependent output section agree.
//
// Prerequisites:
//   1. Dev server or preview running (default: http://localhost:3000)
//   2. Chrome with remote debugging (default: http://localhost:9222), e.g.
//        google-chrome --headless=new --remote-debugging-port=9222 about:blank
// Usage:
//   npm run test:input
//   CALC_URL=http://localhost:4173/roas-calculator CDP_URL=http://localhost:9222 npm run test:input
// Requires Node >= 22, or Node 20 with --experimental-websocket (the npm script passes the flag).

const CALC_URL = process.env.CALC_URL || 'http://localhost:3000/roas-calculator';
const CDP_URL = process.env.CDP_URL || 'http://localhost:9222';

let passed = 0;
let failed = 0;
const check = (cond, name, expected, actual) => {
  if (cond) { console.log(`\x1b[32m✔ PASS\x1b[0m: ${name}`); passed++; }
  else { console.error(`\x1b[31m✖ FAIL\x1b[0m: ${name}\n   Expected: ${JSON.stringify(expected)}\n   Actual:   ${JSON.stringify(actual)}`); failed++; }
};

const target = await (await fetch(`${CDP_URL}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let seq = 0;
const pending = new Map();
ws.addEventListener('message', ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise(res => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const evaluate = async expression => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500));
  return r.result?.result?.value;
};
const pressKey = async (key, code, vk, modifiers = 0) => {
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, modifiers });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers });
};
const typeText = async text => {
  for (const ch of text) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch, unmodifiedText: ch });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
    await sleep(25);
  }
};
const selectAll = () => pressKey('a', 'KeyA', 65, process.platform === 'darwin' ? 4 : 2);

const HELPERS = `
  window.__field = label => { const l=[...document.querySelectorAll('label')].find(x=>x.textContent.includes(label)); let n=l.parentElement; while(n && !n.querySelector('input')) n=n.parentElement; return n.querySelector('input'); };
  window.__setNative = (el, v) => { el.value = v; };
  window.__snap = () => {
    const text = document.body.innerText;
    const row = label => { const s=[...document.querySelectorAll('span')].find(x=>x.textContent.trim()===label); return s ? s.parentElement.parentElement.textContent.replace(/\\s+/g,' ') : ''; };
    return {
      ship: __field('Shipping & Packaging').value,
      cpa: __field('Ad Spend / CPA').value,
      search: location.search,
      receiptShipping: (row('Shipping & Fulfillment').match(/Shipping & Fulfillment(-?\\$[\\d,.]+)/) || [])[1] || null,
      text,
    };
  };
  true;`;

const load = async url => {
  await send('Storage.clearDataForOrigin', { origin: new URL(url).origin, storageTypes: 'all' });
  await send('Page.navigate', { url });
  await sleep(3500);
  await evaluate(HELPERS);
};
const snap = () => evaluate('__snap()');
const focusShip = () => evaluate(`(() => { const i=__field('Shipping & Packaging'); i.scrollIntoView({block:'center'}); i.focus(); return document.activeElement===i; })()`);
const setCpa = v => evaluate(`(() => { const i=__field('Ad Spend / CPA'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'${v}'); i.dispatchEvent(new Event('input',{bubbles:true})); return i.value; })()`);

// Asserts every dependent output for the baseline: $55 price, $14 COGS, $5.50 shipping, 2.9% + $0.30, $40 CPA.
// Exact values: fee 1.895, contribution 33.605, net -6.395, margin -11.627%, ROAS 1.375, POAS 0.840125, BE ROAS 1.6367.
// Displayed values follow the established 2-decimal half-up policy.
const assertBaseline40 = (s, tag) => {
  check(s.ship === '5.50' || s.ship === '5.5', `${tag}: shipping input displays 5.50`, '5.50', s.ship);
  check(s.receiptShipping === '-$5.50', `${tag}: cost breakdown uses $5.50 shipping`, '-$5.50', s.receiptShipping);
  check(!s.text.includes('212.00'), `${tag}: no stale $212.00 anywhere on page`, false, s.text.includes('212.00'));
  check(s.text.includes('$1.90'), `${tag}: processing fee $1.90 (1.895 exact)`, true, s.text.includes('$1.90'));
  check(s.text.includes('$33.60'), `${tag}: contribution before ads / max CPA $33.60 (33.605 exact)`, true, s.text.includes('$33.60'));
  check(s.text.includes('-$6.40'), `${tag}: net profit -$6.40 (-6.395 exact)`, true, s.text.includes('-$6.40'));
  check(s.text.includes('-11.63%'), `${tag}: net margin -11.63%`, true, s.text.includes('-11.63%'));
  check(s.text.includes('1.38x'), `${tag}: current ROAS 1.38x (1.375 exact)`, true, s.text.includes('1.38x'));
  check(s.text.includes('0.84x'), `${tag}: current POAS 0.84x (0.8401 exact)`, true, s.text.includes('0.84x'));
  check(s.text.includes('1.64x'), `${tag}: break-even ROAS 1.64x`, true, s.text.includes('1.64x'));
  check(!s.text.includes('-$172.90') && !s.text.includes('-$212.90'), `${tag}: stale -$172.90 / -$212.90 absent`, false, s.text.includes('-$172.90') || s.text.includes('-$212.90'));
  // Downstream sections derived from the $33.605 contribution (independent of CPA):
  check(s.text.includes('$26.83') && s.text.includes('$6.77'), `${tag}: sensitivity matrix Moderate Scale row ($26.83 CPA / $6.77 profit)`, true, s.text.includes('$26.83') && s.text.includes('$6.77'));
  check(s.text.includes('$22.60') && s.text.includes('2.43x'), `${tag}: target metrics @ 20% margin (Target CPA $22.60 / Target ROAS 2.43x)`, true, s.text.includes('$22.60') && s.text.includes('2.43x'));
  check(s.text.includes('$12,155.00') && s.text.includes('$2,426.71'), `${tag}: monthly simulator ($12,155.00 revenue / $2,426.71 net @ $5k)`, true, s.text.includes('$12,155.00') && s.text.includes('$2,426.71'));
};

try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');

  console.log(`--- BROWSER INPUT REGRESSION SUITE (${CALC_URL}) ---`);

  // 1. Clean session, no query params, cleared storage
  await load(CALC_URL);
  let s = await snap();
  check(s.search === '', '1. Clean load has no query parameters', '', s.search);
  check(s.ship === '5.5', '1. Clean load shipping input == 5.5 (route default)', '5.5', s.ship);
  check(s.receiptShipping === '-$5.50', '1. Clean load cost breakdown shipping == -$5.50', '-$5.50', s.receiptShipping);

  await setCpa('40'); await sleep(200);
  s = await snap();
  check(s.cpa === '40', '1. CPA slider set to $40', '40', s.cpa);
  assertBaseline40(s, '1. Clean baseline @ $40 CPA');

  // 2. Real keystrokes: clear field, type 5.50, Tab
  await focusShip(); await selectAll(); await pressKey('Backspace', 'Backspace', 8); await sleep(150);
  s = await snap();
  check(s.ship === '', '2. Cleared field stays empty mid-edit (no forced "0")', '', s.ship);
  await typeText('5.50'); await sleep(150);
  s = await snap();
  check(s.ship === '5.50', '2. Typing "5.50" keeps trailing zero while focused', '5.50', s.ship);
  check(s.receiptShipping === '-$5.50', '2. Calculations receive 5.50 while focused', '-$5.50', s.receiptShipping);
  await pressKey('Tab', 'Tab', 9); await sleep(250);
  assertBaseline40(await snap(), '2. After Tab');

  // 3. Overwrite with 212 via keystrokes — display and calculations must both show 212
  await focusShip(); await selectAll(); await typeText('212'); await pressKey('Tab', 'Tab', 9); await sleep(250);
  s = await snap();
  check(s.ship === '212' && s.receiptShipping === '-$212.00', '3. Typed 212: input and breakdown agree on $212.00', ['212', '-$212.00'], [s.ship, s.receiptShipping]);
  check(s.text.includes('-$172.90') && s.text.includes('-$212.90'), '3. Typed 212: contribution -$172.90 and net -$212.90 (consistent)', true, s.text.includes('-$172.90') && s.text.includes('-$212.90'));

  // 4. REPORTED BUG: value assigned programmatically (autofill / extensions / automation) + input event.
  //    React's onChange value tracker suppresses this; previously the field showed 5.50 while calculations kept 212.
  await focusShip();
  await evaluate(`(() => { const i=__field('Shipping & Packaging'); i.value='5.50'; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); return i.value; })()`);
  await sleep(250);
  s = await snap();
  check(s.ship === '5.50' && s.receiptShipping === '-$5.50', '4. Programmatic value + input event: display and calculations agree (5.50)', ['5.50', '-$5.50'], [s.ship, s.receiptShipping]);
  await pressKey('Tab', 'Tab', 9); await sleep(250);
  assertBaseline40(await snap(), '4. Programmatic set after Tab');

  // 5. Value assigned with NO event at all, then blur — blur must reconcile from the DOM
  await focusShip(); await selectAll(); await typeText('212'); await sleep(150);
  await evaluate(`(() => { const i=__field('Shipping & Packaging'); i.value='5.50'; return i.value; })()`);
  await pressKey('Tab', 'Tab', 9); await sleep(250);
  assertBaseline40(await snap(), '5. Silent DOM assignment reconciled on blur');

  // 6. URL parameter path: ?ship_cost=212 is honoured consistently, and Reset restores route defaults + clears URL
  await load(`${CALC_URL}?ship_cost=212`);
  s = await snap();
  check(s.ship === '212' && s.receiptShipping === '-$212.00', '6. ?ship_cost=212: input and breakdown agree on 212 (no silent mismatch)', ['212', '-$212.00'], [s.ship, s.receiptShipping]);
  await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Custom Price')); b && b.click(); return !!b; })()`);
  await sleep(300);
  const resetFound = await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Reset to Official/i.test(x.textContent)); if(!b) return false; b.click(); return true; })()`);
  await sleep(300);
  s = await snap();
  check(resetFound, '6. Reset button found', true, resetFound);
  check(s.search === '', '6. Reset clears URL query parameters', '', s.search);
  check(s.ship === '5.5' && s.receiptShipping === '-$5.50', '6. Reset restores shipping 5.50 in input and calculations', ['5.5', '-$5.50'], [s.ship, s.receiptShipping]);
  await setCpa('40'); await sleep(200);
  assertBaseline40(await snap(), '6. After Reset @ $40 CPA');
} catch (err) {
  console.error('\x1b[31mSuite aborted:\x1b[0m', err.message);
  failed++;
} finally {
  await send('Target.closeTarget', { targetId: target.id }).catch(() => {});
  ws.close();
}

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
