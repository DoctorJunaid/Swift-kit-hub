// scripts/verify-math.mjs
// Automated Mathematical & Edge-Case Unit Tests for E-Commerce Calculator Engines

function round2(num) {
  if (num === 0 || isNaN(num) || !isFinite(num)) return 0;
  const sign = num < 0 ? -1 : 1;
  const abs = Math.abs(num);
  return sign * Number(Math.round(Number(abs + 'e2')) + 'e-2');
}

function calculateOrderMetrics(inputs) {
  const price = Math.max(0, Number(inputs.price) || 0);
  const shippingCharged = Math.max(0, Number(inputs.shippingCharged) || 0);
  const discount = Math.min(price, Math.max(0, Number(inputs.discount) || 0));
  const cogs = Math.max(0, Number(inputs.cogs) || 0);
  const shippingCost = Math.max(0, Number(inputs.shippingCost) || 0);
  const referralFeePercent = Math.max(0, Number(inputs.referralFeePercent) || 0);
  const listingFeeFixed = Math.max(0, Number(inputs.listingFeeFixed) || 0);
  const processingFeePercent = Math.max(0, Number(inputs.processingFeePercent) || 0);
  const processingFeeFixed = Math.max(0, Number(inputs.processingFeeFixed) || 0);
  const affiliatePercent = Math.max(0, Number(inputs.affiliatePercent) || 0);
  const offsiteAdsPercent = Math.max(0, Number(inputs.offsiteAdsPercent) || 0);
  const surchargePercent = Math.max(0, Number(inputs.surchargePercent) || 0);
  const refundRatePercent = Math.max(0, Math.min(100, Number(inputs.refundRatePercent) || 0));
  const adSpendCpa = Math.max(0, Number(inputs.adSpendCpa) || 0);
  const additionalCostFixed = Math.max(0, Number(inputs.additionalCostFixed) || 0);

  const rawNetProductPrice = Number((price - discount).toFixed(4));
  const rawGrossRevenue = Number((rawNetProductPrice + shippingCharged).toFixed(4));

  const rawReferralFee = Number((rawGrossRevenue * (referralFeePercent / 100) + listingFeeFixed).toFixed(4));
  const rawProcessingFee = Number((rawGrossRevenue * (processingFeePercent / 100) + processingFeeFixed).toFixed(4));
  const rawAffiliateFee = Number((rawNetProductPrice * (affiliatePercent / 100)).toFixed(4));
  const totalSurchargeRate = offsiteAdsPercent + surchargePercent;
  const rawSurchargeFee = Number((rawGrossRevenue * (totalSurchargeRate / 100)).toFixed(4));
  const rawTotalPlatformFees = Number((rawReferralFee + rawProcessingFee + rawAffiliateFee + rawSurchargeFee).toFixed(4));

  const rawRefundDragCost = Number((rawGrossRevenue * (refundRatePercent / 100)).toFixed(4));
  const rawTotalFulfillmentCost = Number((cogs + shippingCost + additionalCostFixed + rawRefundDragCost).toFixed(4));

  const rawGrossProfitBeforeAds = Number((rawGrossRevenue - rawTotalFulfillmentCost - rawTotalPlatformFees).toFixed(4));
  const isProfitableBeforeAds = rawGrossProfitBeforeAds > 0;

  let breakEvenRoas = null;
  if (isProfitableBeforeAds && rawGrossRevenue > 0) {
    breakEvenRoas = round2(rawGrossRevenue / rawGrossProfitBeforeAds);
  }

  const rawNetProfit = Number((rawGrossProfitBeforeAds - adSpendCpa).toFixed(4));
  const netMarginPercent = rawGrossRevenue > 0 ? round2((rawNetProfit / rawGrossRevenue) * 100) : 0;
  const actualRoas = adSpendCpa > 0 && rawGrossRevenue > 0 ? round2(rawGrossRevenue / adSpendCpa) : null;

  const netProductPrice = round2(rawNetProductPrice);
  const grossRevenue = round2(rawGrossRevenue);
  const referralFee = round2(rawReferralFee);
  const processingFee = round2(rawProcessingFee);
  const affiliateFee = round2(rawAffiliateFee);
  const surchargeFee = round2(rawSurchargeFee);
  const totalPlatformFees = round2(rawTotalPlatformFees);
  const effectiveTakeRatePercent = grossRevenue > 0 ? round2((rawTotalPlatformFees / rawGrossRevenue) * 100) : 0;
  const totalFulfillmentCost = round2(rawTotalFulfillmentCost);
  const grossProfitBeforeAds = round2(grossRevenue - totalFulfillmentCost - totalPlatformFees);
  const netProfit = round2(rawNetProfit);

  return {
    grossRevenue,
    netProductPrice,
    referralFee,
    processingFee,
    affiliateFee,
    surchargeFee,
    totalPlatformFees,
    effectiveTakeRatePercent,
    totalFulfillmentCost,
    grossProfitBeforeAds,
    rawGrossProfitBeforeAds,
    breakEvenRoas,
    isProfitableBeforeAds,
    netProfit,
    rawNetProfit,
    netMarginPercent,
    actualRoas
  };
}

function calculateReverseInvoice(targetNetPayout, processingFeePercent, processingFeeFixed, additionalFeePercent = 0) {
  const net = Math.max(0, targetNetPayout);
  const fixed = Math.max(0, processingFeeFixed);
  const rate = (processingFeePercent + additionalFeePercent) / 100;
  if (rate >= 1) return { targetGrossToInvoice: 0, totalFeeDeducted: 0, effectiveFeePercent: 100 };
  const targetGross = round2((net + fixed) / (1 - rate));
  const fee = round2(targetGross - net);
  const effectivePct = targetGross > 0 ? round2((fee / targetGross) * 100) : 0;
  return { targetGrossToInvoice: targetGross, totalFeeDeducted: fee, effectiveFeePercent: effectivePct };
}

function calculateTargetProfitMetrics(grossRevenue, grossProfitBeforeAds, targetMarginPercent) {
  const rev = Math.max(0, grossRevenue);
  const profitBeforeAds = Math.max(0, grossProfitBeforeAds);
  const marginPct = Math.max(0, targetMarginPercent);
  const rawTargetNetProfitPerUnit = rev * (marginPct / 100);
  const targetNetProfitPerUnit = round2(rawTargetNetProfitPerUnit);
  const rawTargetAllowableCpa = profitBeforeAds - rawTargetNetProfitPerUnit;
  const targetAllowableCpa = round2(rawTargetAllowableCpa);
  const isAchievable = rawTargetAllowableCpa > 0;
  const targetRoas = isAchievable && rawTargetAllowableCpa > 0 ? round2(rev / rawTargetAllowableCpa) : null;
  return { targetMarginPercent: marginPct, targetNetProfitPerUnit, targetAllowableCpa: Math.max(0, targetAllowableCpa), targetRoas, isAchievable };
}

function generateSensitivityMatrix(grossRevenue, grossProfitBeforeAds, baseBreakEvenRoas) {
  if (grossRevenue <= 0 || grossProfitBeforeAds <= 0) {
    return [{ scenarioName: 'Unprofitable Floor', simulatedRoas: 1.0, impliedCpa: grossRevenue, netProfit: round2(grossProfitBeforeAds - grossRevenue), netMarginPercent: -100, status: 'loss' }];
  }
  const be = baseBreakEvenRoas || (grossRevenue / grossProfitBeforeAds);
  const scenarios = [
    { name: 'Below Break-Even', roas: round2(Math.max(1.0, be * 0.75)) },
    { name: 'Break-Even Floor', roas: round2(be) },
    { name: 'Moderate Scale', roas: round2(be * 1.25) },
    { name: 'Target Scale', roas: round2(be * 1.6) },
    { name: 'High Efficiency', roas: round2(be * 2.2) },
  ];
  return scenarios.map(sc => {
    let impliedCpa, netProfit, netMarginPercent, status = 'loss';
    if (sc.name === 'Break-Even Floor') {
      impliedCpa = round2(grossProfitBeforeAds);
      netProfit = 0.00;
      netMarginPercent = 0.00;
      status = 'break-even';
    } else {
      impliedCpa = sc.roas > 0 ? round2(grossRevenue / sc.roas) : grossRevenue;
      netProfit = round2(grossProfitBeforeAds - impliedCpa);
      netMarginPercent = round2((netProfit / grossRevenue) * 100);
      if (Math.abs(netProfit) < 0.05) status = 'break-even';
      else if (netProfit > 0) status = 'profitable';
    }
    return { scenarioName: sc.name, simulatedRoas: sc.roas, impliedCpa, netProfit, netMarginPercent, status };
  });
}

function simulateMonthlyScale(monthlyAdSpend, grossRevenuePerOrder, grossProfitBeforeAdsPerOrder, simulatedRoas) {
  const spend = Math.max(0, monthlyAdSpend);
  const revPerOrder = Math.max(0.01, grossRevenuePerOrder);
  const profitBeforeAdsPerOrder = Math.max(0, grossProfitBeforeAdsPerOrder);
  const roas = Math.max(0.1, simulatedRoas);
  const rawRevenue = spend * roas;
  const estimatedOrders = Math.max(0, Math.round(rawRevenue / revPerOrder));
  const rawGrossRevenue = estimatedOrders * revPerOrder;
  const projectedGrossRevenue = round2(rawGrossRevenue);
  const rawGrossProfitBeforeAds = Number((estimatedOrders * profitBeforeAdsPerOrder).toFixed(4));
  const projectedGrossProfitBeforeAds = round2(rawGrossProfitBeforeAds);
  const rawNetProfit = Number((rawGrossProfitBeforeAds - spend).toFixed(4));
  const projectedNetProfit = round2(rawNetProfit);
  const projectedNetMarginPercent = rawGrossRevenue > 0 ? round2((rawNetProfit / rawGrossRevenue) * 100) : 0;
  const poas = spend > 0 ? round2(rawGrossProfitBeforeAds / spend) : 0;
  let status = 'kill';
  if (poas >= 1.35) status = 'scale';
  else if (poas >= 1.0) status = 'caution';
  return { monthlyAdSpend: spend, simulatedRoas: roas, estimatedOrders, projectedGrossRevenue, projectedGrossProfitBeforeAds, projectedNetProfit, projectedNetMarginPercent, poas, status };
}

let passed = 0;
let failed = 0;

function assert(condition, testName, expected, actual) {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName}`);
    console.error(`   Expected:`, expected);
    console.error(`   Actual:  `, actual);
    failed++;
  }
}

console.log('--- RUNNING MATHEMATICAL VALIDATION SUITE ---');

// Test 1: Official TikTok US Test Case from rq.md
const tiktokUs = calculateOrderMetrics({
  price: 50.00,
  shippingCharged: 0.00,
  discount: 0.00,
  cogs: 15.00,
  shippingCost: 5.00,
  referralFeePercent: 8.0,
  listingFeeFixed: 0.00,
  processingFeePercent: 0.0,
  processingFeeFixed: 0.00,
  affiliatePercent: 10.0,
  offsiteAdsPercent: 0.0,
  surchargePercent: 0.0,
  refundRatePercent: 0.0,
  adSpendCpa: 10.00
});

assert(tiktokUs.grossProfitBeforeAds === 21.00, 'TikTok US: Gross Profit Before Ads == $21.00', 21.00, tiktokUs.grossProfitBeforeAds);
assert(tiktokUs.breakEvenRoas === 2.38, 'TikTok US: Break-Even ROAS == 2.38x', 2.38, tiktokUs.breakEvenRoas);
assert(tiktokUs.netProfit === 11.00, 'TikTok US: Net Profit == $11.00', 11.00, tiktokUs.netProfit);
assert(tiktokUs.netMarginPercent === 22.00, 'TikTok US: Net Margin == 22.00%', 22.00, tiktokUs.netMarginPercent);
assert(tiktokUs.totalPlatformFees === 9.00, 'TikTok US: Platform Fees == $9.00 ($4 referral + $5 affiliate)', 9.00, tiktokUs.totalPlatformFees);

// Test 2: Etsy Marketplace Test Case
const etsy = calculateOrderMetrics({
  price: 40.00,
  shippingCharged: 5.00,
  discount: 0.00,
  cogs: 10.00,
  shippingCost: 4.00,
  referralFeePercent: 6.5,
  listingFeeFixed: 0.20,
  processingFeePercent: 3.0,
  processingFeeFixed: 0.25,
  affiliatePercent: 0.0,
  offsiteAdsPercent: 0.0,
  surchargePercent: 0.0,
  refundRatePercent: 0.0,
  adSpendCpa: 8.00
});
// Gross = 45.00
// Referral: 45 * 0.065 + 0.20 = 2.925 + 0.20 = 3.125 -> 3.13
// Processing: 45 * 0.03 + 0.25 = 1.35 + 0.25 = 1.60
// Total fees = 3.13 + 1.60 = 4.73
assert(etsy.grossRevenue === 45.00, 'Etsy: Gross Revenue == $45.00', 45.00, etsy.grossRevenue);
assert(etsy.totalPlatformFees === 4.73, 'Etsy: Total Platform Fees == $4.73', 4.73, etsy.totalPlatformFees);
assert(etsy.grossProfitBeforeAds === 26.27, 'Etsy: Gross Profit Before Ads == $26.27 (45 - 14 - 4.73)', 26.27, etsy.grossProfitBeforeAds);
assert(etsy.breakEvenRoas === 1.71, 'Etsy: Break-Even ROAS == 1.71x', 1.71, etsy.breakEvenRoas);

// Test 3: Stripe Reverse Invoice Mode
const stripeReverse = calculateReverseInvoice(1000.00, 2.9, 0.30, 0.0);
// Target Gross = (1000 + 0.30) / (1 - 0.029) = 1000.30 / 0.971 = 1030.175... -> 1030.18
assert(stripeReverse.targetGrossToInvoice === 1030.18, 'Stripe Reverse Invoice: Target gross == $1030.18', 1030.18, stripeReverse.targetGrossToInvoice);
assert(stripeReverse.totalFeeDeducted === 30.18, 'Stripe Reverse Invoice: Total fee deducted == $30.18', 30.18, stripeReverse.totalFeeDeducted);

// Test 4: Lemon Squeezy vs Gumroad Comparison on $50
const lemon = calculateOrderMetrics({
  price: 50.00, shippingCharged: 0, discount: 0, cogs: 0, shippingCost: 0,
  referralFeePercent: 5.0, listingFeeFixed: 0.50, processingFeePercent: 0, processingFeeFixed: 0,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
});
// 50 * 0.05 + 0.50 = 2.50 + 0.50 = 3.00. Net = 47.00
const gumroad = calculateOrderMetrics({
  price: 50.00, shippingCharged: 0, discount: 0, cogs: 0, shippingCost: 0,
  referralFeePercent: 10.0, listingFeeFixed: 0.50, processingFeePercent: 2.9, processingFeeFixed: 0.30,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
});
// 50 * 0.10 + 0.50 = 5.50; processing: 50 * 0.029 + 0.30 = 1.45 + 0.30 = 1.75. Total = 7.25. Net = 42.75
assert(lemon.totalPlatformFees === 3.00, 'Lemon Squeezy on $50: Fees == $3.00', 3.00, lemon.totalPlatformFees);
assert(gumroad.totalPlatformFees === 7.25, 'Gumroad on $50: Fees == $7.25', 7.25, gumroad.totalPlatformFees);
assert(round2(lemon.netProfit - gumroad.netProfit) === 4.25, 'Lemon Squeezy saves $4.25 over Gumroad on $50 item', 4.25, round2(lemon.netProfit - gumroad.netProfit));

// Test 5: Edge Case Zero Division Protection
const zeroPrice = calculateOrderMetrics({
  price: 0, shippingCharged: 0, discount: 0, cogs: 0, shippingCost: 0,
  referralFeePercent: 8, listingFeeFixed: 0, processingFeePercent: 0, processingFeeFixed: 0,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
});
assert(zeroPrice.breakEvenRoas === null, 'Price = 0 handles break-even ROAS without NaN/Infinity', null, zeroPrice.breakEvenRoas);
assert(zeroPrice.netMarginPercent === 0, 'Price = 0 handles margin as 0% without NaN', 0, zeroPrice.netMarginPercent);
assert(!isNaN(zeroPrice.netProfit), 'Price = 0 netProfit is not NaN', true, !isNaN(zeroPrice.netProfit));

// Test 6: Edge Case Extreme Fee (99%) and COGS > Price
const lossProduct = calculateOrderMetrics({
  price: 20, shippingCharged: 0, discount: 0, cogs: 30, shippingCost: 5,
  referralFeePercent: 99, listingFeeFixed: 0, processingFeePercent: 0, processingFeeFixed: 0,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 10
});
assert(lossProduct.isProfitableBeforeAds === false, 'COGS > Price correctly identified as unprofitable before ads', false, lossProduct.isProfitableBeforeAds);
assert(lossProduct.breakEvenRoas === null, 'Unprofitable before ads returns null breakEvenRoas', null, lossProduct.breakEvenRoas);
assert(lossProduct.netProfit < 0, 'Net profit is negative for loss product', true, lossProduct.netProfit < 0);
assert(!isNaN(lossProduct.netMarginPercent) && isFinite(lossProduct.netMarginPercent), 'Net margin is finite number', true, isFinite(lossProduct.netMarginPercent));

// Test 7: Target ROAS & Cushion Validation
// $50 price, $25 profit before ads (BE ROAS = 2.0x). Target margin = 20% ($10 profit per unit).
// Target CPA = $25 - $10 = $15. Target ROAS = $50 / $15 = 3.33x.
const targetTest = calculateTargetProfitMetrics(50, 25, 20);
assert(targetTest.targetNetProfitPerUnit === 10, 'Target Profit 20% on $50 == $10.00', 10, targetTest.targetNetProfitPerUnit);
assert(targetTest.targetAllowableCpa === 15, 'Target CPA floor == $15.00', 15, targetTest.targetAllowableCpa);
assert(targetTest.targetRoas === 3.33, 'Target ROAS == 3.33x', 3.33, targetTest.targetRoas);
assert(targetTest.isAchievable === true, 'Target margin 20% is achievable', true, targetTest.isAchievable);

// Test 8: Monthly Budget Scale Simulator Validation
// $5,000 spend at 3.0x ROAS with $50 order rev and $25 gross profit before ads
// Revenue = $15,000, Orders = 300, Gross Profit = 300 * $25 = $7,500, Net Profit = $2,500, POAS = 1.5x
const simTest = simulateMonthlyScale(5000, 50, 25, 3.0);
assert(simTest.projectedGrossRevenue === 15000, 'Monthly Scale: Gross Revenue == $15,000', 15000, simTest.projectedGrossRevenue);
assert(simTest.estimatedOrders === 300, 'Monthly Scale: Estimated Orders == 300', 300, simTest.estimatedOrders);
assert(simTest.projectedNetProfit === 2500, 'Monthly Scale: Net Profit == $2,500', 2500, simTest.projectedNetProfit);
assert(simTest.poas === 1.5, 'Monthly Scale: POAS == 1.50x', 1.5, simTest.poas);
assert(simTest.status === 'scale', 'Monthly Scale: Status is scale zone', 'scale', simTest.status);

// Test 9: ROAS Calculator Reconciled Benchmark ($55 Price, $14 COGS, $5.50 Shipping, 2.9% + $0.30 Fee, $15 CPA)
const roasBenchmark = calculateOrderMetrics({
  price: 55.00,
  shippingCharged: 0.00,
  discount: 0.00,
  cogs: 14.00,
  shippingCost: 5.50,
  referralFeePercent: 0.0,
  listingFeeFixed: 0.00,
  processingFeePercent: 2.9,
  processingFeeFixed: 0.30,
  affiliatePercent: 0.0,
  offsiteAdsPercent: 0.0,
  surchargePercent: 0.0,
  refundRatePercent: 0.0,
  adSpendCpa: 15.00
});
// Gross = 55.00, Sourcing = 14.00, Shipping = 5.50, Processing = 1.895 -> Raw Contribution = 33.605 -> Display = 33.60
assert(roasBenchmark.grossProfitBeforeAds === 33.60, 'ROAS Benchmark: Contribution Margin == $33.60 (Display Rounded)', 33.60, roasBenchmark.grossProfitBeforeAds);
assert(roasBenchmark.rawGrossProfitBeforeAds === 33.605, 'ROAS Benchmark: Raw Internal Contribution == $33.605', 33.605, roasBenchmark.rawGrossProfitBeforeAds);
assert(roasBenchmark.breakEvenRoas === 1.64, 'ROAS Benchmark: Break-Even ROAS == 1.64x (55 / 33.605)', 1.64, roasBenchmark.breakEvenRoas);
assert(roasBenchmark.netProfit === 18.61, 'ROAS Benchmark: Net Profit @ $15 CPA == $18.61 (33.605 - 15 = 18.605 -> 18.61)', 18.61, roasBenchmark.netProfit);
assert(roasBenchmark.netMarginPercent === 33.83, 'ROAS Benchmark: Net Margin @ $15 CPA == 33.83% (18.605 / 55)', 33.83, roasBenchmark.netMarginPercent);

// Test 10: Baseline Loss Ad Spend Scenario ($38 CPA on $55 Item, $14 COGS, $5.50 Shipping)
const roasLoss = calculateOrderMetrics({
  price: 55.00,
  shippingCharged: 0.00,
  discount: 0.00,
  cogs: 14.00,
  shippingCost: 5.50,
  referralFeePercent: 0.0,
  listingFeeFixed: 0.00,
  processingFeePercent: 2.9,
  processingFeeFixed: 0.30,
  affiliatePercent: 0.0,
  offsiteAdsPercent: 0.0,
  surchargePercent: 0.0,
  refundRatePercent: 0.0,
  adSpendCpa: 38.00
});
// 55 - 14 - 5.50 - 1.895 - 38 = -4.395 -> Display = -4.40
assert(roasLoss.rawGrossProfitBeforeAds === 33.605, 'ROAS Loss Test: Exact Contribution Before Ads == 33.605', 33.605, roasLoss.rawGrossProfitBeforeAds);
assert(roasLoss.grossProfitBeforeAds === 33.60, 'ROAS Loss Test: Display Contribution == $33.60', 33.60, roasLoss.grossProfitBeforeAds);
assert(roasLoss.rawNetProfit === -4.395, 'ROAS Loss Test: Exact Raw Net Profit == -$4.395', -4.395, roasLoss.rawNetProfit);
assert(roasLoss.netProfit === -4.40, 'ROAS Loss Test: Display Net Loss @ $38 CPA == -$4.40', -4.40, roasLoss.netProfit);
assert(roasLoss.netMarginPercent === -7.99, 'ROAS Loss Test: Exact Net Margin @ $38 CPA == -7.99% (-4.395 / 55)', -7.99, roasLoss.netMarginPercent);
assert(roasLoss.breakEvenRoas === 1.64, 'ROAS Loss Test: Break-Even ROAS == 1.64x (55 / 33.605)', 1.64, roasLoss.breakEvenRoas);
assert(roasLoss.actualRoas === 1.45, 'ROAS Loss Test: Current ROAS == 1.45x', 1.45, roasLoss.actualRoas);

// Test 11: Monthly Scale Simulator Reconciled Benchmark (Full Precision 33.605 Contribution)
// $5,000 spend @ 2.43x ROAS on $55 item ($33.605 raw contribution):
// rawRevenue = $12,150 -> 221 orders -> 221 * $55 = $12,155 gross revenue
// 221 * $33.605 = $7,426.705 contribution - $5,000 spend = $2,426.705 net profit -> $2,426.71
const simBenchmark = simulateMonthlyScale(5000, 55.00, roasLoss.rawGrossProfitBeforeAds, 2.43);
assert(simBenchmark.estimatedOrders === 221, 'Monthly Benchmark: Required Orders == 221', 221, simBenchmark.estimatedOrders);
assert(simBenchmark.projectedGrossRevenue === 12155.00, 'Monthly Benchmark: Projected Revenue (221 * $55) == $12,155.00', 12155.00, simBenchmark.projectedGrossRevenue);
assert(simBenchmark.projectedNetProfit === 2426.71, 'Monthly Benchmark: Net Take-Home (221 * $33.605 - $5,000) == $2,426.71 (Exact)', 2426.71, simBenchmark.projectedNetProfit);
assert(simBenchmark.projectedNetMarginPercent === 19.96, 'Monthly Benchmark: Net Margin ($2,426.705 / $12,155) == 19.96%', 19.96, simBenchmark.projectedNetMarginPercent);
assert(simBenchmark.poas === 1.49, 'Monthly Benchmark: POAS ($7,426.705 / $5,000) == 1.49x', 1.49, simBenchmark.poas);

// Test 12: Sensitivity Matrix Break-Even Floor Reconciled CPA
const matrixRows = generateSensitivityMatrix(55.00, roasLoss.grossProfitBeforeAds, 1.64);
const beRow = matrixRows.find(r => r.scenarioName === 'Break-Even Floor');
assert(beRow && beRow.impliedCpa === 33.60, 'Sensitivity Matrix: Break-Even Floor Implied CPA == $33.60', 33.60, beRow?.impliedCpa);
assert(beRow && beRow.netProfit === 0.00, 'Sensitivity Matrix: Break-Even Floor Net Profit == $0.00', 0.00, beRow?.netProfit);

// Test 13: Target Profit Cushion Metrics Reconciled ($55 Price, $33.60 Contribution, 20% Margin)
const targetBenchmark = calculateTargetProfitMetrics(55.00, roasLoss.grossProfitBeforeAds, 20);
assert(targetBenchmark.targetNetProfitPerUnit === 11.00, 'Target Benchmark: Net Profit Cushion == $11.00', 11.00, targetBenchmark.targetNetProfitPerUnit);
assert(targetBenchmark.targetAllowableCpa === 22.60, 'Target Benchmark: Target Max CPA == $22.60', 22.60, targetBenchmark.targetAllowableCpa);
assert(targetBenchmark.targetRoas === 2.43, 'Target Benchmark: Target ROAS == 2.43x (55 / 22.60)', 2.43, targetBenchmark.targetRoas);

// Test 14: IEEE-754 Boundary Rounding Precision Tests
assert(round2(0.005) === 0.01, 'Rounding Boundary: 0.005 rounds half-up to 0.01', 0.01, round2(0.005));
assert(round2(0.0049) === 0.00, 'Rounding Boundary: 0.0049 rounds down to 0.00', 0.00, round2(0.0049));
assert(round2(1.895) === 1.90, 'Rounding Boundary: 1.895 rounds half-up to 1.90', 1.90, round2(1.895));
assert(round2(33.605) === 33.61, 'Rounding Boundary: 33.605 raw rounds half-up to 33.61', 33.61, round2(33.605));
assert(round2(-4.395) === -4.40, 'Rounding Boundary: -4.395 negative rounds to -4.40', -4.40, round2(-4.395));
assert(round2(2426.705) === 2426.71, 'Rounding Boundary: 2426.705 rounds to 2426.71', 2426.71, round2(2426.705));

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32mALL MATHEMATICAL TESTS PASSED WITH 100% PRECISION.\x1b[0m\n');
  process.exit(0);
}
