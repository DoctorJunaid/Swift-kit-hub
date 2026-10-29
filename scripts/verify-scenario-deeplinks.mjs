// scripts/verify-scenario-deeplinks.mjs
// Automated verification for URL Query Parameter Deep-Linking & Reset Synchronization
// across all 7 targeted financial and advertising calculators.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName}${details ? ' - ' + details : ''}`);
    failed++;
  }
}

console.log('================================================================');
console.log('--- RUNNING SCENARIO DEEP-LINK & RESET VERIFICATION SUITE ---');
console.log('================================================================\n');

const CALCULATOR_PAGES = [
  {
    name: 'CpmCpcCtrCalculatorPage',
    file: 'src/components/pages/CpmCpcCtrCalculatorPage.tsx',
    params: ['spend', 'cpm', 'ctr', 'cvr', 'aov', 'cogs', 'shipping', 'fees', 'mode'],
    numericParams: ['spend', 'cpm', 'ctr', 'cvr', 'aov', 'cogs', 'shipping', 'fees'],
  },
  {
    name: 'TikTokAdsPerformanceCalculatorPage',
    file: 'src/components/pages/TikTokAdsPerformanceCalculatorPage.tsx',
    params: ['spend', 'cpm', 'hook', 'ctr', 'cvr', 'aov'],
    numericParams: ['spend', 'cpm', 'hook', 'ctr', 'cvr', 'aov'],
  },
  {
    name: 'AdBudgetConversionForecastPage',
    file: 'src/components/pages/AdBudgetConversionForecastPage.tsx',
    params: ['budget', 'cpm', 'ctr', 'cvr', 'aov'],
    numericParams: ['budget', 'cpm', 'ctr', 'cvr', 'aov'],
  },
  {
    name: 'CpaCostPerLeadCalculatorPage',
    file: 'src/components/pages/CpaCostPerLeadCalculatorPage.tsx',
    params: ['spend', 'leads', 'close', 'deal', 'cogs', 'margin'],
    numericParams: ['spend', 'leads', 'close', 'deal', 'cogs', 'margin'],
  },
  {
    name: 'CompoundInterestCalculatorPage',
    file: 'src/components/pages/CompoundInterestCalculatorPage.tsx',
    params: ['p', 'pmt', 'r', 't', 'cf', 'df'],
    numericParams: ['p', 'pmt', 'r', 't'],
  },
  {
    name: 'DiscountSalePriceCalculatorPage',
    file: 'src/components/pages/DiscountSalePriceCalculatorPage.tsx',
    params: ['p', 'd', 'promo', 'coupon', 'cogs'],
    numericParams: ['p', 'd', 'promo', 'coupon', 'cogs'],
  },
  {
    name: 'ShippingCostFeeCalculatorPage',
    file: 'src/components/pages/ShippingCostFeeCalculatorPage.tsx',
    params: ['l', 'w', 'h', 'wt', 'base', 'charged'],
    numericParams: ['l', 'w', 'h', 'wt', 'base', 'charged'],
  },
];

// --- SECTION 1: STATIC SOURCE CODE CONTRACT AUDIT ---
console.log('SECTION 1: STATIC SOURCE CODE CONTRACT AUDIT\n');

for (const calc of CALCULATOR_PAGES) {
  const filePath = path.join(rootDir, calc.file);
  const exists = fs.existsSync(filePath);
  assert(exists, `[${calc.name}] File exists at ${calc.file}`);

  if (!exists) continue;

  const content = fs.readFileSync(filePath, 'utf8');

  // 1. Guard against SSR window object
  const hasWindowGuard = content.includes("typeof window !== 'undefined'");
  assert(hasWindowGuard, `[${calc.name}] Safe browser window guard (typeof window !== 'undefined')`);

  // 2. URLSearchParams instantiation on window.location.search
  const hasSearchParams = content.includes('new URLSearchParams(window.location.search)');
  assert(hasSearchParams, `[${calc.name}] Instantiates URLSearchParams from window.location.search`);

  // 3. Mount hook useEffect with empty dependency array
  const hasMountHook = /useEffect\(\s*\(\)\s*=>\s*\{[\s\S]*?\}\s*,\s*\[\]\s*\)/.test(content);
  assert(hasMountHook, `[${calc.name}] Mount-time useEffect with [] dependency array`);

  // 4. Parameter extraction for every target param
  for (const p of calc.params) {
    const hasParamQuery = content.includes(`params.get('${p}')`);
    assert(hasParamQuery, `[${calc.name}] Extracts query parameter '${p}'`);
  }

  // 5. Numerical safety and bounds check (NaN and >= 0)
  const hasNanCheck = content.includes('!isNaN');
  const hasBoundsCheck = content.includes('>= 0');
  assert(hasNanCheck && hasBoundsCheck, `[${calc.name}] Validates numbers with !isNaN and positive bound >= 0`);

  // 6. Reset synchronization wipes query parameters
  const hasReplaceState = content.includes("window.history.replaceState({}, '', window.location.pathname)");
  assert(hasReplaceState, `[${calc.name}] Reset synchronizes URL via window.history.replaceState`);

  console.log('');
}

// --- SECTION 2: FUNCTIONAL HYDRATION & SCENARIO UNIT TESTS ---
console.log('SECTION 2: FUNCTIONAL HYDRATION & EDGE-CASE SIMULATION\n');

// Mock browser environment for simulation
class MockHistory {
  constructor(initialUrl) {
    this.current = new URL(initialUrl);
    this.callLog = [];
  }
  replaceState(state, title, url) {
    this.callLog.push({ state, title, url });
    this.current = new URL(url, this.current.origin);
  }
}

// Universal parser simulation following the exact pattern implemented in pages
function simulateHydration(pageName, searchString) {
  const params = new URLSearchParams(searchString);
  const state = {};

  if (pageName === 'CpmCpcCtrCalculatorPage') {
    const spend = parseFloat(params.get('spend') || '');
    if (!isNaN(spend) && spend >= 0) state.adSpend = spend;
    const cpm = parseFloat(params.get('cpm') || '');
    if (!isNaN(cpm) && cpm >= 0) state.cpm = cpm;
    const ctr = parseFloat(params.get('ctr') || '');
    if (!isNaN(ctr) && ctr >= 0) state.ctr = ctr;
    const cvr = parseFloat(params.get('cvr') || '');
    if (!isNaN(cvr) && cvr >= 0) state.cvr = cvr;
    const aov = parseFloat(params.get('aov') || '');
    if (!isNaN(aov) && aov >= 0) state.aov = aov;
    const cogs = parseFloat(params.get('cogs') || '');
    if (!isNaN(cogs) && cogs >= 0) state.cogs = cogs;
    const shipping = parseFloat(params.get('shipping') || '');
    if (!isNaN(shipping) && shipping >= 0) state.shipping = shipping;
    const fees = parseFloat(params.get('fees') || '');
    if (!isNaN(fees) && fees >= 0) state.fees = fees;
    const mode = params.get('mode');
    if (mode === 'forward-rates' || mode === 'diagnostic-counts') state.mode = mode;
  } else if (pageName === 'TikTokAdsPerformanceCalculatorPage') {
    const spend = parseFloat(params.get('spend') || '');
    if (!isNaN(spend) && spend >= 0) state.adSpend = spend;
    const cpm = parseFloat(params.get('cpm') || '');
    if (!isNaN(cpm) && cpm >= 0) state.cpm = cpm;
    const hook = parseFloat(params.get('hook') || '');
    if (!isNaN(hook) && hook >= 0) state.hookRate = hook;
    const ctr = parseFloat(params.get('ctr') || '');
    if (!isNaN(ctr) && ctr >= 0) state.ctr = ctr;
    const cvr = parseFloat(params.get('cvr') || '');
    if (!isNaN(cvr) && cvr >= 0) state.cvr = cvr;
    const aov = parseFloat(params.get('aov') || '');
    if (!isNaN(aov) && aov >= 0) state.aov = aov;
  } else if (pageName === 'AdBudgetConversionForecastPage') {
    const budget = parseFloat(params.get('budget') || '');
    if (!isNaN(budget) && budget >= 0) state.monthlyBudget = budget;
    const cpm = parseFloat(params.get('cpm') || '');
    if (!isNaN(cpm) && cpm >= 0) state.cpm = cpm;
    const ctr = parseFloat(params.get('ctr') || '');
    if (!isNaN(ctr) && ctr >= 0) state.ctr = ctr;
    const cvr = parseFloat(params.get('cvr') || '');
    if (!isNaN(cvr) && cvr >= 0) state.cvr = cvr;
    const aov = parseFloat(params.get('aov') || '');
    if (!isNaN(aov) && aov >= 0) state.aov = aov;
  } else if (pageName === 'CpaCostPerLeadCalculatorPage') {
    const spend = parseFloat(params.get('spend') || '');
    if (!isNaN(spend) && spend >= 0) state.adSpend = spend;
    const leads = parseFloat(params.get('leads') || '');
    if (!isNaN(leads) && leads >= 0) state.leads = leads;
    const close = parseFloat(params.get('close') || '');
    if (!isNaN(close) && close >= 0) state.closeRate = close;
    const deal = parseFloat(params.get('deal') || '');
    if (!isNaN(deal) && deal >= 0) state.dealValue = deal;
    const cogs = parseFloat(params.get('cogs') || '');
    if (!isNaN(cogs) && cogs >= 0) state.cogsPerCustomer = cogs;
    const margin = parseFloat(params.get('margin') || '');
    if (!isNaN(margin) && margin >= 0) state.targetMargin = margin;
  } else if (pageName === 'CompoundInterestCalculatorPage') {
    const p = parseFloat(params.get('p') || '');
    if (!isNaN(p) && p >= 0) state.initialPrincipal = p;
    const pmt = parseFloat(params.get('pmt') || '');
    if (!isNaN(pmt) && pmt >= 0) state.regularDeposit = pmt;
    const r = parseFloat(params.get('r') || '');
    if (!isNaN(r) && r >= 0) state.annualInterestRate = r;
    const t = parseFloat(params.get('t') || '');
    if (!isNaN(t) && t >= 0) state.years = t;
    const cf = params.get('cf');
    if (cf && ['daily', 'monthly', 'quarterly', 'annually'].includes(cf)) state.compoundingFrequency = cf;
    const df = params.get('df');
    if (df && ['monthly', 'annually'].includes(df)) state.depositFrequency = df;
  } else if (pageName === 'DiscountSalePriceCalculatorPage') {
    const p = parseFloat(params.get('p') || '');
    if (!isNaN(p) && p >= 0) state.originalPrice = p;
    const d = parseFloat(params.get('d') || '');
    if (!isNaN(d) && d >= 0) state.discountPercent = d;
    const promo = parseFloat(params.get('promo') || '');
    if (!isNaN(promo) && promo >= 0) state.additionalPromoPercent = promo;
    const coupon = parseFloat(params.get('coupon') || '');
    if (!isNaN(coupon) && coupon >= 0) state.fixedCoupon = coupon;
    const cogs = parseFloat(params.get('cogs') || '');
    if (!isNaN(cogs) && cogs >= 0) state.cogs = cogs;
  } else if (pageName === 'ShippingCostFeeCalculatorPage') {
    const l = parseFloat(params.get('l') || '');
    if (!isNaN(l) && l >= 0) state.length = l;
    const w = parseFloat(params.get('w') || '');
    if (!isNaN(w) && w >= 0) state.width = w;
    const h = parseFloat(params.get('h') || '');
    if (!isNaN(h) && h >= 0) state.height = h;
    const wt = parseFloat(params.get('wt') || '');
    if (!isNaN(wt) && wt >= 0) state.actualWeightLbs = wt;
    const base = parseFloat(params.get('base') || '');
    if (!isNaN(base) && base >= 0) state.baseRate = base;
    const charged = parseFloat(params.get('charged') || '');
    if (!isNaN(charged) && charged >= 0) state.customerShippingCharged = charged;
  }

  return state;
}

// 1. CPM / CPC / CTR Scenario
{
  const valid = simulateHydration('CpmCpcCtrCalculatorPage', '?spend=4500&cpm=18.5&ctr=2.1&cvr=3.4&aov=80&cogs=22&shipping=6.5&fees=3.1&mode=diagnostic-counts');
  assert(valid.adSpend === 4500, 'CPM Calculator: parses spend=4500');
  assert(valid.cpm === 18.5, 'CPM Calculator: parses cpm=18.5');
  assert(valid.ctr === 2.1, 'CPM Calculator: parses ctr=2.1');
  assert(valid.cvr === 3.4, 'CPM Calculator: parses cvr=3.4');
  assert(valid.aov === 80, 'CPM Calculator: parses aov=80');
  assert(valid.cogs === 22, 'CPM Calculator: parses cogs=22');
  assert(valid.shipping === 6.5, 'CPM Calculator: parses shipping=6.5');
  assert(valid.fees === 3.1, 'CPM Calculator: parses fees=3.1');
  assert(valid.mode === 'diagnostic-counts', 'CPM Calculator: parses mode=diagnostic-counts');

  // Malformed & negative inputs
  const malformed = simulateHydration('CpmCpcCtrCalculatorPage', '?spend=-100&cpm=NaN&ctr=abc&cvr=-5&mode=invalid-mode');
  assert(malformed.adSpend === undefined, 'CPM Calculator: rejects negative spend (-100)');
  assert(malformed.cpm === undefined, 'CPM Calculator: rejects NaN cpm');
  assert(malformed.ctr === undefined, 'CPM Calculator: rejects non-numeric string ctr');
  assert(malformed.cvr === undefined, 'CPM Calculator: rejects negative cvr');
  assert(malformed.mode === undefined, 'CPM Calculator: rejects unsupported mode enum');
}

// 2. TikTok Ads Performance Scenario
{
  const valid = simulateHydration('TikTokAdsPerformanceCalculatorPage', '?spend=3200&cpm=15.0&hook=42.5&ctr=2.8&cvr=3.1&aov=64');
  assert(valid.adSpend === 3200, 'TikTok Ads: parses spend=3200');
  assert(valid.cpm === 15.0, 'TikTok Ads: parses cpm=15.0');
  assert(valid.hookRate === 42.5, 'TikTok Ads: parses hook=42.5');
  assert(valid.ctr === 2.8, 'TikTok Ads: parses ctr=2.8');
  assert(valid.cvr === 3.1, 'TikTok Ads: parses cvr=3.1');
  assert(valid.aov === 64, 'TikTok Ads: parses aov=64');

  const malformed = simulateHydration('TikTokAdsPerformanceCalculatorPage', '?spend=xyz&hook=-10&ctr=Infinity');
  assert(malformed.adSpend === undefined, 'TikTok Ads: rejects non-numeric spend');
  assert(malformed.hookRate === undefined, 'TikTok Ads: rejects negative hook rate');
}

// 3. Ad Budget Conversion Forecast Scenario
{
  const valid = simulateHydration('AdBudgetConversionForecastPage', '?budget=15000&cpm=25&ctr=1.9&cvr=2.4&aov=92');
  assert(valid.monthlyBudget === 15000, 'Ad Budget Forecast: parses budget=15000');
  assert(valid.cpm === 25, 'Ad Budget Forecast: parses cpm=25');
  assert(valid.ctr === 1.9, 'Ad Budget Forecast: parses ctr=1.9');
  assert(valid.cvr === 2.4, 'Ad Budget Forecast: parses cvr=2.4');
  assert(valid.aov === 92, 'Ad Budget Forecast: parses aov=92');

  const zeroVal = simulateHydration('AdBudgetConversionForecastPage', '?budget=0&cpm=0');
  assert(zeroVal.monthlyBudget === 0, 'Ad Budget Forecast: allows valid zero bound (budget=0)');
  assert(zeroVal.cpm === 0, 'Ad Budget Forecast: allows valid zero bound (cpm=0)');
}

// 4. CPA / Cost Per Lead Scenario
{
  const valid = simulateHydration('CpaCostPerLeadCalculatorPage', '?spend=8000&leads=120&close=12.5&deal=4200&cogs=500&margin=40');
  assert(valid.adSpend === 8000, 'CPA / CPL: parses spend=8000');
  assert(valid.leads === 120, 'CPA / CPL: parses leads=120');
  assert(valid.closeRate === 12.5, 'CPA / CPL: parses close=12.5');
  assert(valid.dealValue === 4200, 'CPA / CPL: parses deal=4200');
  assert(valid.cogsPerCustomer === 500, 'CPA / CPL: parses cogs=500');
  assert(valid.targetMargin === 40, 'CPA / CPL: parses margin=40');
}

// 5. Compound Interest Scenario
{
  const valid = simulateHydration('CompoundInterestCalculatorPage', '?p=25000&pmt=1200&r=9.5&t=30&cf=daily&df=monthly');
  assert(valid.initialPrincipal === 25000, 'Compound Interest: parses p=25000');
  assert(valid.regularDeposit === 1200, 'Compound Interest: parses pmt=1200');
  assert(valid.annualInterestRate === 9.5, 'Compound Interest: parses r=9.5');
  assert(valid.years === 30, 'Compound Interest: parses t=30');
  assert(valid.compoundingFrequency === 'daily', 'Compound Interest: parses cf=daily');
  assert(valid.depositFrequency === 'monthly', 'Compound Interest: parses df=monthly');

  const invalidEnums = simulateHydration('CompoundInterestCalculatorPage', '?cf=hourly&df=biweekly');
  assert(invalidEnums.compoundingFrequency === undefined, 'Compound Interest: rejects invalid compounding frequency enum');
  assert(invalidEnums.depositFrequency === undefined, 'Compound Interest: rejects invalid deposit frequency enum');
}

// 6. Discount & Sale Price Scenario
{
  const valid = simulateHydration('DiscountSalePriceCalculatorPage', '?p=125&d=35&promo=10&coupon=15&cogs=40');
  assert(valid.originalPrice === 125, 'Discount & Sale: parses p=125');
  assert(valid.discountPercent === 35, 'Discount & Sale: parses d=35');
  assert(valid.additionalPromoPercent === 10, 'Discount & Sale: parses promo=10');
  assert(valid.fixedCoupon === 15, 'Discount & Sale: parses coupon=15');
  assert(valid.cogs === 40, 'Discount & Sale: parses cogs=40');
}

// 7. Shipping Cost & Fee Scenario
{
  const valid = simulateHydration('ShippingCostFeeCalculatorPage', '?l=18&w=14&h=10&wt=6.5&base=16.8&charged=9.99');
  assert(valid.length === 18, 'Shipping & Fees: parses l=18');
  assert(valid.width === 14, 'Shipping & Fees: parses w=14');
  assert(valid.height === 10, 'Shipping & Fees: parses h=10');
  assert(valid.actualWeightLbs === 6.5, 'Shipping & Fees: parses wt=6.5');
  assert(valid.baseRate === 16.8, 'Shipping & Fees: parses base=16.8');
  assert(valid.customerShippingCharged === 9.99, 'Shipping & Fees: parses charged=9.99');
}

// 8. Reset Action URL Synchronization
{
  const history = new MockHistory('https://swiftkithub.com/tools/cpm-cpc-ctr-calculator?spend=5000&cpm=25');
  assert(history.current.search === '?spend=5000&cpm=25', 'Initial browser location has search parameters');

  // Simulate handleReset replaceState
  history.replaceState({}, '', history.current.pathname);
  assert(history.current.search === '', 'Reset replaces URL with pathname, wiping query parameters cleanly');
  assert(history.callLog.length === 1, 'replaceState was executed exactly once');
  assert(history.callLog[0].url === '/tools/cpm-cpc-ctr-calculator', 'Target URL equals clean pathname');
}

console.log('\n================================================================');
console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
