import assert from 'assert';

console.log('=== CPM, CPC, CTR & Funnel Mathematical Verification ===');

// Mathematical formulas:
// 1. Spend = (Impressions * CPM) / 1000
// 2. CPM = (Spend / Impressions) * 1000
// 3. Impressions = (Spend * 1000) / CPM = Clicks / (CTR / 100)
// 4. Clicks = Impressions * (CTR / 100) = Spend / CPC
// 5. CTR% = (Clicks / Impressions) * 100
// 6. CPC = Spend / Clicks = (CPM / 1000) / (CTR / 100) = CPM / (10 * CTR)
// 7. Orders/Leads = Clicks * (CVR / 100)
// 8. CVR% = (Orders / Clicks) * 100
// 9. CPA = Spend / Orders = CPC / (CVR / 100)
// 10. Revenue = Orders * AOV
// 11. ROAS = Revenue / Spend = (Orders * AOV) / Spend = (AOV * CVR / 100) / CPC
// 12. Net Profit = Revenue - (COGS + Shipping + Fees) - Spend

function calculateFunnel({
  adSpend,
  impressions,
  cpm,
  clicks,
  ctrPercent,
  cpc,
  cvrPercent,
  orders,
  aov = 0,
  cogsPerOrder = 0,
  shippingPerOrder = 0,
  otherCostPerOrder = 0,
}) {
  // Safe parsing helper
  const num = (v) => (typeof v === 'number' && !isNaN(v) && isFinite(v) ? v : 0);

  const spend = num(adSpend);
  const impr = num(impressions);
  const calcCpm = impr > 0 ? (spend / impr) * 1000 : (num(cpm) > 0 ? num(cpm) : 0);
  
  // Clicks and CTR
  const clk = num(clicks) > 0 ? num(clicks) : (impr > 0 && num(ctrPercent) > 0 ? impr * (num(ctrPercent) / 100) : (spend > 0 && num(cpc) > 0 ? spend / num(cpc) : 0));
  const calcCtr = impr > 0 ? (clk / impr) * 100 : (num(ctrPercent) > 0 ? num(ctrPercent) : 0);
  const calcCpc = clk > 0 ? spend / clk : (num(cpc) > 0 ? num(cpc) : 0);

  // Conversion rate and Orders
  const ord = num(orders) > 0 ? num(orders) : (clk > 0 && num(cvrPercent) > 0 ? clk * (num(cvrPercent) / 100) : 0);
  const calcCvr = clk > 0 ? (ord / clk) * 100 : (num(cvrPercent) > 0 ? num(cvrPercent) : 0);
  const calcCpa = ord > 0 ? spend / ord : 0;

  // E-commerce economics if AOV > 0
  const orderAov = num(aov);
  const revenue = ord * orderAov;
  const roas = spend > 0 ? revenue / spend : 0;
  const totalCostOfGoods = ord * (num(cogsPerOrder) + num(shippingPerOrder) + num(otherCostPerOrder));
  const netProfit = revenue - totalCostOfGoods - spend;
  const netMarginPercent = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  return {
    spend,
    impressions: impr,
    cpm: calcCpm,
    clicks: Math.round(clk * 100) / 100,
    ctrPercent: Math.round(calcCtr * 1000) / 1000,
    cpc: Math.round(calcCpc * 100) / 100,
    orders: Math.round(ord * 100) / 100,
    cvrPercent: Math.round(calcCvr * 1000) / 1000,
    cpa: Math.round(calcCpa * 100) / 100,
    revenue: Math.round(revenue * 100) / 100,
    roas: Math.round(roas * 100) / 100,
    netProfit: Math.round(netProfit * 100) / 100,
    netMarginPercent: Math.round(netMarginPercent * 100) / 100,
  };
}

// Case 1: Standard E-commerce Media Plan from routesData worked example
// 100,000 Impressions at $20.00 CPM = $2,000 Spend
// CTR = 2.0% -> Clicks = 2,000, CPC = $1.00
// CVR = 5.0% -> Orders = 100, CPA = $20.00
// AOV = $60.00 -> Revenue = $6,000, ROAS = 3.00x
const res1 = calculateFunnel({
  adSpend: 2000,
  impressions: 100000,
  ctrPercent: 2.0,
  cvrPercent: 5.0,
  aov: 60,
  cogsPerOrder: 15,
  shippingPerOrder: 5,
  otherCostPerOrder: 2.04
});

console.log('Test 1 (Worked Example Verification):');
console.log('  Calculated CPM:', res1.cpm, 'Expected: 20.00');
console.log('  Calculated Clicks:', res1.clicks, 'Expected: 2000');
console.log('  Calculated CPC:', res1.cpc, 'Expected: 1.00');
console.log('  Calculated Orders:', res1.orders, 'Expected: 100');
console.log('  Calculated CPA:', res1.cpa, 'Expected: 20.00');
console.log('  Calculated ROAS:', res1.roas, 'Expected: 3.00');
console.log('  Calculated Net Profit:', res1.netProfit, 'Expected: 1796.00');

assert.strictEqual(res1.cpm, 20);
assert.strictEqual(res1.clicks, 2000);
assert.strictEqual(res1.cpc, 1.00);
assert.strictEqual(res1.orders, 100);
assert.strictEqual(res1.cpa, 20.00);
assert.strictEqual(res1.roas, 3.00);

// Case 2: Boundary test - all zeros (must never produce NaN or Infinity)
const resZero = calculateFunnel({
  adSpend: 0,
  impressions: 0,
  cpm: 0,
  clicks: 0,
  ctrPercent: 0,
  cpc: 0,
  cvrPercent: 0,
  orders: 0
});

console.log('\nTest 2 (Zero Input Safety):');
console.log('  Zero input results:', resZero);
for (const [key, val] of Object.entries(resZero)) {
  assert(!isNaN(val), `${key} is NaN`);
  assert(isFinite(val), `${key} is not finite`);
}
console.log('  Zero-safety passed: 0 NaN, 0 Infinity.');

// Case 3: High CPC B2B scenario (LinkedIn $45 CPM, 0.6% CTR, 8% CVR, $500 AOV)
const resB2B = calculateFunnel({
  adSpend: 4500,
  impressions: 100000,
  ctrPercent: 0.6,
  cvrPercent: 8.0,
  aov: 500,
  cogsPerOrder: 50
});
console.log('\nTest 3 (B2B High Ticket LinkedIn Scenario):');
console.log('  Clicks:', resB2B.clicks, '(Expected 600)');
console.log('  CPC: $' + resB2B.cpc, '(Expected $7.50)');
console.log('  Orders (Leads):', resB2B.orders, '(Expected 48)');
console.log('  CPA: $' + resB2B.cpa, '(Expected $93.75)');
console.log('  ROAS:', resB2B.roas + 'x', '(Expected 5.33x)');
assert.strictEqual(resB2B.clicks, 600);
assert.strictEqual(resB2B.cpc, 7.50);
assert.strictEqual(resB2B.orders, 48);
assert.strictEqual(resB2B.cpa, 93.75);
assert.strictEqual(resB2B.roas, 5.33);

console.log('\nAll mathematical assertions passed 100%!');
