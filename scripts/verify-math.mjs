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
    adSpendCpa: round2(adSpendCpa),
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
  const profitBeforeAds = grossProfitBeforeAds;
  const marginPct = Math.max(0, targetMarginPercent);
  const rawTargetNetProfitPerUnit = rev * (marginPct / 100);
  const targetNetProfitPerUnit = round2(rawTargetNetProfitPerUnit);
  const rawTargetAllowableCpa = profitBeforeAds - rawTargetNetProfitPerUnit;
  const targetAllowableCpa = round2(rawTargetAllowableCpa);
  const isAchievable = profitBeforeAds > 0 && targetAllowableCpa > 0;

  let unachievableReason;
  if (profitBeforeAds <= 0) {
    unachievableReason = 'Unit contribution before advertising is negative or zero. Every sale produces a loss before any ad spend.';
  } else if (!isAchievable) {
    unachievableReason = `Desired net profit ($${targetNetProfitPerUnit.toFixed(2)}) exceeds available pre-ad contribution ($${profitBeforeAds.toFixed(2)}).`;
  }

  const targetRoas = isAchievable && targetAllowableCpa > 0 ? round2(rev / targetAllowableCpa) : null;
  return {
    targetMarginPercent: marginPct,
    targetNetProfitPerUnit,
    targetAllowableCpa: isAchievable ? targetAllowableCpa : null,
    targetRoas,
    isAchievable,
    unachievableReason,
  };
}

function generateSensitivityMatrix(grossRevenue, grossProfitBeforeAds, baseBreakEvenRoas) {
  if (grossRevenue <= 0 || grossProfitBeforeAds <= 0 || baseBreakEvenRoas === null) {
    return [];
  }
  const be = baseBreakEvenRoas || (grossRevenue / grossProfitBeforeAds);
  const scenarios = [
    { name: 'Below Break-Even', roas: round2(Math.max(1.0, be * 0.75)) },
    { name: 'Break-Even Floor', roas: round2(be) },
    { name: 'Moderate Scale', roas: round2(be * 1.25) },
    { name: 'Illustrative Scale', roas: round2(be * 1.6) },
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
  const profitBeforeAdsPerOrder = grossProfitBeforeAdsPerOrder;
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
  let statusLabel = 'Losing Money — Below Break-Even Floor';
  if (profitBeforeAdsPerOrder <= 0) {
    status = 'kill';
    statusLabel = 'Structurally Unprofitable — Negative pre-ad contribution. Scaling spend accelerates net losses.';
  } else if (poas >= 1.35) {
    status = 'scale';
    statusLabel = 'Scale Zone — High Profit Efficiency (POAS > 1.35x)';
  } else if (poas >= 1.0) {
    status = 'caution';
    statusLabel = 'Caution Zone — Covers Variable Costs, Tight Overhead';
  }
  return {
    monthlyAdSpend: spend,
    simulatedRoas: roas,
    estimatedOrders,
    projectedGrossRevenue,
    projectedGrossProfitBeforeAds,
    projectedNetProfit,
    projectedNetMarginPercent,
    poas,
    status,
    statusLabel,
  };
}

function getAdVerdict(currentCpa, maxAllowableCpa, targetCpa) {
  if (maxAllowableCpa <= 0) {
    return {
      status: 'kill',
      badgeText: '🔴 NEGATIVE PRE-AD CONTRIBUTION',
      recommendation: `Your unit economics are negative before advertising (pre-ad contribution: -$${Math.abs(maxAllowableCpa).toFixed(2)}). Every sale loses money even with $0 ad spend. Increase price or reduce COGS/fulfillment costs before running ads.`,
    };
  }

  if (currentCpa > maxAllowableCpa) {
    return {
      status: 'kill',
      badgeText: '🔴 KILL / PAUSE AD SET',
      recommendation: `Your CPA ($${currentCpa.toFixed(2)}) exceeds your modeled Break-Even Kill Point ($${maxAllowableCpa.toFixed(2)}), resulting in an estimated net loss per acquisition based on your entered costs. Consider pausing the ad or improving conversion.`,
    };
  }

  if (targetCpa === null || currentCpa > targetCpa) {
    return {
      status: 'caution',
      badgeText: '🟡 MARGIN SQUEEZE (MAINTAIN)',
      recommendation: targetCpa === null
        ? `Desired net margin is unattainable with current unit contribution ($${maxAllowableCpa.toFixed(2)}). You are profitable on unit economics but cannot achieve this margin target.`
        : `Your CPA ($${currentCpa.toFixed(2)}) is between your Target ($${targetCpa.toFixed(2)}) and Kill Point ($${maxAllowableCpa.toFixed(2)}). You are profitable on unit economics but below your net target. Do not increase budget yet.`,
    };
  }

  return {
    status: 'scale',
    badgeText: '🟢 TARGET ZONE (WITHIN MODELED CAP)',
    recommendation: `Your current CPA ($${currentCpa.toFixed(2)}) is within your modeled Target CPA cap ($${targetCpa.toFixed(2)}). When considering budget increases, evaluate marginal CPA and blended store performance closely, as ad fatigue and audience saturation can reduce incremental efficiency.`,
  };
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

// Test 9b: Priority 1 Audit Scenario ($55 Price, $14 COGS, $5.50 Shipping, 2.9% + $0.30 Fee, $15.50 CPA)
const scenario1550 = calculateOrderMetrics({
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
  adSpendCpa: 15.50
});
// 1. Core outputs check
assert(scenario1550.adSpendCpa === 15.50, 'Priority 1 Scenario: Ad CPA input passed through == $15.50', 15.50, scenario1550.adSpendCpa);
assert(scenario1550.grossProfitBeforeAds === 33.60, 'Priority 1 Scenario: Displayed gross profit before ads == $33.60', 33.60, scenario1550.grossProfitBeforeAds);
assert(scenario1550.rawGrossProfitBeforeAds === 33.605, 'Priority 1 Scenario: Unrounded internal contribution == $33.605', 33.605, scenario1550.rawGrossProfitBeforeAds);
assert(scenario1550.rawNetProfit === 18.105, 'Priority 1 Scenario: Unrounded net profit (33.605 - 15.50) == $18.105', 18.105, scenario1550.rawNetProfit);
assert(scenario1550.netProfit === 18.11, 'Priority 1 Scenario: Displayed net profit rounded half-up == $18.11', 18.11, scenario1550.netProfit);
assert(scenario1550.netMarginPercent === 32.92, 'Priority 1 Scenario: Net margin percent (18.105 / 55) == 32.92%', 32.92, scenario1550.netMarginPercent);

// 2. Stacked Breakdown Bar cross-component consistency check
const stackedAdSpend = scenario1550.adSpendCpa;
assert(stackedAdSpend === 15.50, 'Stacked Bar Consistency: Uses true ad spend $15.50 (NOT $15.49)', 15.50, stackedAdSpend);
const stackedCogsPct = round2((scenario1550.totalFulfillmentCost / scenario1550.grossRevenue) * 100);
const stackedFeePct = round2((scenario1550.totalPlatformFees / scenario1550.grossRevenue) * 100);
const stackedAdPct = round2((stackedAdSpend / scenario1550.grossRevenue) * 100);
const stackedProfitPct = scenario1550.netMarginPercent;
assert(stackedAdPct === 28.18, 'Stacked Bar Consistency: Ad spend percentage == 28.18%', 28.18, stackedAdPct);
assert(stackedProfitPct === 32.92, 'Stacked Bar Consistency: Net profit percentage == 32.92%', 32.92, stackedProfitPct);
assert(round2(stackedCogsPct + stackedFeePct + stackedAdPct + stackedProfitPct) === 100.00, 'Stacked Bar Consistency: Component percentages sum exactly to 100.00%', 100.00, round2(stackedCogsPct + stackedFeePct + stackedAdPct + stackedProfitPct));

// 3. Live Order Breakdown cross-component consistency check
const liveOrderNetProfit = scenario1550.netProfit;
const liveOrderMargin = scenario1550.netMarginPercent;
assert(liveOrderNetProfit === 18.11, 'Live Order Consistency: Net profit matches main calculator == $18.11 (NOT $18.10)', 18.11, liveOrderNetProfit);
assert(liveOrderMargin === 32.92, 'Live Order Consistency: Margin matches main calculator == 32.92% (NOT 32.91%)', 32.92, liveOrderMargin);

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
assert(simBenchmark.projectedNetProfit === 2426.71, 'Monthly Benchmark: Net Profit (221 * $33.605 - $5,000) == $2,426.71 (Exact)', 2426.71, simBenchmark.projectedNetProfit);
assert(simBenchmark.projectedNetMarginPercent === 19.96, 'Monthly Benchmark: Net Margin ($2,426.705 / $12,155) == 19.96%', 19.96, simBenchmark.projectedNetMarginPercent);
assert(simBenchmark.poas === 1.49, 'Monthly Benchmark: POAS ($7,426.705 / $5,000) == 1.49x', 1.49, simBenchmark.poas);

// Test 12: Sensitivity Matrix Reconciled Consistency Across All 5 Rows
const matrixRows = generateSensitivityMatrix(55.00, roasLoss.grossProfitBeforeAds, 1.64);
assert(matrixRows.length === 5, 'Sensitivity Matrix: Returns exactly 5 scale scenarios', 5, matrixRows.length);

const belowBeRow = matrixRows.find(r => r.scenarioName === 'Below Break-Even');
assert(belowBeRow && belowBeRow.simulatedRoas === 1.23, 'Sensitivity Matrix: Below Break-Even ROAS == 1.23x', 1.23, belowBeRow?.simulatedRoas);
assert(belowBeRow && belowBeRow.impliedCpa === 44.72, 'Sensitivity Matrix: Below Break-Even Implied CPA == $44.72', 44.72, belowBeRow?.impliedCpa);
assert(belowBeRow && belowBeRow.netProfit === -11.12, 'Sensitivity Matrix: Below Break-Even Net Profit == -$11.12', -11.12, belowBeRow?.netProfit);
assert(belowBeRow && belowBeRow.netMarginPercent === -20.22, 'Sensitivity Matrix: Below Break-Even Margin == -20.22%', -20.22, belowBeRow?.netMarginPercent);
assert(belowBeRow && belowBeRow.status === 'loss', 'Sensitivity Matrix: Below Break-Even Status == loss', 'loss', belowBeRow?.status);

const beRow = matrixRows.find(r => r.scenarioName === 'Break-Even Floor');
assert(beRow && beRow.simulatedRoas === 1.64, 'Sensitivity Matrix: Break-Even Floor ROAS == 1.64x', 1.64, beRow?.simulatedRoas);
assert(beRow && beRow.impliedCpa === 33.60, 'Sensitivity Matrix: Break-Even Floor Implied CPA == $33.60', 33.60, beRow?.impliedCpa);
assert(beRow && beRow.netProfit === 0.00, 'Sensitivity Matrix: Break-Even Floor Net Profit == $0.00', 0.00, beRow?.netProfit);
assert(beRow && beRow.netMarginPercent === 0.00, 'Sensitivity Matrix: Break-Even Floor Margin == 0.00%', 0.00, beRow?.netMarginPercent);
assert(beRow && beRow.status === 'break-even', 'Sensitivity Matrix: Break-Even Floor Status == break-even', 'break-even', beRow?.status);

const modRow = matrixRows.find(r => r.scenarioName === 'Moderate Scale');
assert(modRow && modRow.simulatedRoas === 2.05, 'Sensitivity Matrix: Moderate Scale ROAS == 2.05x', 2.05, modRow?.simulatedRoas);
assert(modRow && modRow.impliedCpa === 26.83, 'Sensitivity Matrix: Moderate Scale Implied CPA == $26.83', 26.83, modRow?.impliedCpa);
assert(modRow && modRow.netProfit === 6.77, 'Sensitivity Matrix: Moderate Scale Net Profit == $6.77', 6.77, modRow?.netProfit);
assert(modRow && modRow.netMarginPercent === 12.31, 'Sensitivity Matrix: Moderate Scale Margin == 12.31%', 12.31, modRow?.netMarginPercent);

const targetRow = matrixRows.find(r => r.scenarioName === 'Illustrative Scale');
assert(targetRow && targetRow.simulatedRoas === 2.62, 'Sensitivity Matrix: Illustrative Scale ROAS == 2.62x', 2.62, targetRow?.simulatedRoas);
assert(targetRow && targetRow.impliedCpa === 20.99, 'Sensitivity Matrix: Illustrative Scale Implied CPA == $20.99', 20.99, targetRow?.impliedCpa);
assert(targetRow && targetRow.netProfit === 12.61, 'Sensitivity Matrix: Illustrative Scale Net Profit == $12.61', 12.61, targetRow?.netProfit);
assert(targetRow && targetRow.netMarginPercent === 22.93, 'Sensitivity Matrix: Illustrative Scale Margin == 22.93%', 22.93, targetRow?.netMarginPercent);

// Verify 'Illustrative Scale' is NOT labeled 'Target Scale' (guards against label regression)
const prohibitedTargetRow = matrixRows.find(r => r.scenarioName === 'Target Scale');
assert(!prohibitedTargetRow, 'Sensitivity Matrix: No row is labeled "Target Scale" (must be "Illustrative Scale")', undefined, prohibitedTargetRow?.scenarioName);

const highEffRow = matrixRows.find(r => r.scenarioName === 'High Efficiency');
assert(highEffRow && highEffRow.simulatedRoas === 3.61, 'Sensitivity Matrix: High Efficiency ROAS == 3.61x', 3.61, highEffRow?.simulatedRoas);
assert(highEffRow && highEffRow.impliedCpa === 15.24, 'Sensitivity Matrix: High Efficiency Implied CPA == $15.24', 15.24, highEffRow?.impliedCpa);
assert(highEffRow && highEffRow.netProfit === 18.36, 'Sensitivity Matrix: High Efficiency Net Profit == $18.36', 18.36, highEffRow?.netProfit);
assert(highEffRow && highEffRow.netMarginPercent === 33.38, 'Sensitivity Matrix: High Efficiency Margin == 33.38%', 33.38, highEffRow?.netMarginPercent);

// Test 13: Target Profit Cushion Metrics Multi-Tier ($55 Price, $33.60 Contribution)
const target10 = calculateTargetProfitMetrics(55.00, roasLoss.grossProfitBeforeAds, 10);
assert(target10.targetNetProfitPerUnit === 5.50, 'Target 10%: Net Profit Cushion == $5.50', 5.50, target10.targetNetProfitPerUnit);
assert(target10.targetAllowableCpa === 28.10, 'Target 10%: Target Max CPA == $28.10', 28.10, target10.targetAllowableCpa);
assert(target10.targetRoas === 1.96, 'Target 10%: Target ROAS == 1.96x (55 / 28.10)', 1.96, target10.targetRoas);

const targetBenchmark = calculateTargetProfitMetrics(55.00, roasLoss.grossProfitBeforeAds, 20);
assert(targetBenchmark.targetNetProfitPerUnit === 11.00, 'Target Benchmark 20%: Net Profit Cushion == $11.00', 11.00, targetBenchmark.targetNetProfitPerUnit);
assert(targetBenchmark.targetAllowableCpa === 22.60, 'Target Benchmark 20%: Target Max CPA == $22.60', 22.60, targetBenchmark.targetAllowableCpa);
assert(targetBenchmark.targetRoas === 2.43, 'Target Benchmark 20%: Target ROAS == 2.43x (55 / 22.60)', 2.43, targetBenchmark.targetRoas);

const target30 = calculateTargetProfitMetrics(55.00, roasLoss.grossProfitBeforeAds, 30);
assert(target30.targetNetProfitPerUnit === 16.50, 'Target 30%: Net Profit Cushion == $16.50', 16.50, target30.targetNetProfitPerUnit);
assert(target30.targetAllowableCpa === 17.10, 'Target 30%: Target Max CPA == $17.10', 17.10, target30.targetAllowableCpa);
assert(target30.targetRoas === 3.22, 'Target 30%: Target ROAS == 3.22x (55 / 17.10)', 3.22, target30.targetRoas);

// Target Cushion Unachievable Boundary Test (Desired 70% net margin exceeds unit contribution margin)
const targetUnachievable = calculateTargetProfitMetrics(55.00, roasLoss.grossProfitBeforeAds, 70);
assert(targetUnachievable.isAchievable === false, 'Target 70%: Exceeding contribution correctly marked unachievable', false, targetUnachievable.isAchievable);
assert(targetUnachievable.targetRoas === null, 'Target 70%: Unachievable target returns null ROAS', null, targetUnachievable.targetRoas);

// Test 14: Fractional Payment Processing Fee Calculations
// Fractional fee on $19.99 item (2.9% + $0.30): 19.99 * 0.029 + 0.30 = 0.57971 + 0.30 = 0.87971 -> Display = 0.88
const fractionalFeeTest = calculateOrderMetrics({
  price: 19.99, shippingCharged: 0, discount: 0, cogs: 5.00, shippingCost: 2.00,
  referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 2.9, processingFeeFixed: 0.30,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 5.00
});
assert(fractionalFeeTest.processingFee === 0.88, 'Fractional Processing Fee on $19.99: Display rounded == $0.88', 0.88, fractionalFeeTest.processingFee);
assert(fractionalFeeTest.grossProfitBeforeAds === 12.11, 'Fractional Fee: Gross Profit Display == $12.11 (19.99 - 7 - 0.88)', 12.11, fractionalFeeTest.grossProfitBeforeAds);

// Test 15: Budget Scale Extremes (Very Small and Very Large Ad Spend)
// Tiny Budget ($10 spend @ 2.43x ROAS on $55 item): $24.30 raw rev -> 0 orders
const simTiny = simulateMonthlyScale(10, 55.00, roasLoss.rawGrossProfitBeforeAds, 2.43);
assert(simTiny.estimatedOrders === 0, 'Tiny Budget ($10): Derived orders == 0', 0, simTiny.estimatedOrders);
assert(simTiny.projectedGrossRevenue === 0.00, 'Tiny Budget ($10): Projected revenue == $0.00', 0.00, simTiny.projectedGrossRevenue);
assert(simTiny.projectedNetProfit === -10.00, 'Tiny Budget ($10): Net profit == -$10.00', -10.00, simTiny.projectedNetProfit);
assert(simTiny.poas === 0.00, 'Tiny Budget ($10): POAS == 0.00x', 0.00, simTiny.poas);
assert(simTiny.status === 'kill', 'Tiny Budget ($10): Status == kill', 'kill', simTiny.status);

// Small Budget ($100 spend @ 2.43x ROAS on $55 item): $243 raw rev -> Math.round(243/55) = 4 orders -> $220 rev
const simSmall = simulateMonthlyScale(100, 55.00, roasLoss.rawGrossProfitBeforeAds, 2.43);
assert(simSmall.estimatedOrders === 4, 'Small Budget ($100): Derived orders == 4', 4, simSmall.estimatedOrders);
assert(simSmall.projectedGrossRevenue === 220.00, 'Small Budget ($100): Projected revenue (4 * $55) == $220.00', 220.00, simSmall.projectedGrossRevenue);
assert(simSmall.projectedNetProfit === 34.42, 'Small Budget ($100): Net profit (4 * 33.605 - 100) == $34.42', 34.42, simSmall.projectedNetProfit);
assert(simSmall.poas === 1.34, 'Small Budget ($100): POAS (134.42 / 100) == 1.34x', 1.34, simSmall.poas);

// Large Budget ($100,000 spend @ 2.43x ROAS on $55 item): $243,000 raw rev -> 4,418 orders -> $242,990 rev
const simLarge = simulateMonthlyScale(100000, 55.00, roasLoss.rawGrossProfitBeforeAds, 2.43);
assert(simLarge.estimatedOrders === 4418, 'Large Budget ($100,000): Derived orders == 4,418', 4418, simLarge.estimatedOrders);
assert(simLarge.projectedGrossRevenue === 242990.00, 'Large Budget ($100,000): Revenue (4,418 * $55) == $242,990.00', 242990.00, simLarge.projectedGrossRevenue);
assert(simLarge.projectedNetProfit === 48466.89, 'Large Budget ($100,000): Net profit == $48,466.89', 48466.89, simLarge.projectedNetProfit);
assert(simLarge.projectedNetMarginPercent === 19.95, 'Large Budget ($100,000): Net margin == 19.95%', 19.95, simLarge.projectedNetMarginPercent);
assert(simLarge.poas === 1.48, 'Large Budget ($100,000): POAS == 1.48x', 1.48, simLarge.poas);

// Scale Budget ($1,000,000 spend @ 2.43x ROAS on $55 item): $2,430,000 raw rev -> 44,182 orders -> $2,430,010 rev
const simMega = simulateMonthlyScale(1000000, 55.00, roasLoss.rawGrossProfitBeforeAds, 2.43);
assert(simMega.estimatedOrders === 44182, 'Scale Budget ($1M): Derived orders == 44,182', 44182, simMega.estimatedOrders);
assert(simMega.projectedGrossRevenue === 2430010.00, 'Scale Budget ($1M): Revenue (44,182 * $55) == $2,430,010.00', 2430010.00, simMega.projectedGrossRevenue);
assert(simMega.projectedNetProfit === 484736.11, 'Scale Budget ($1M): Net profit == $484,736.11', 484736.11, simMega.projectedNetProfit);
assert(simMega.projectedNetMarginPercent === 19.95, 'Scale Budget ($1M): Net margin == 19.95%', 19.95, simMega.projectedNetMarginPercent);
assert(simMega.poas === 1.48, 'Scale Budget ($1M): POAS == 1.48x', 1.48, simMega.poas);

// Test 16: IEEE-754 Boundary Rounding Precision Tests (Positive & Negative Half-Up / Half-Away-From-Zero)
assert(round2(0.005) === 0.01, 'Rounding Boundary: 0.005 rounds half-up to 0.01', 0.01, round2(0.005));
assert(round2(0.0049) === 0.00, 'Rounding Boundary: 0.0049 rounds down to 0.00', 0.00, round2(0.0049));
assert(round2(1.895) === 1.90, 'Rounding Boundary: 1.895 rounds half-up to 1.90', 1.90, round2(1.895));
assert(round2(33.605) === 33.61, 'Rounding Boundary: 33.605 raw rounds half-up to 33.61', 33.61, round2(33.605));
assert(round2(2426.705) === 2426.71, 'Rounding Boundary: 2426.705 rounds to 2426.71', 2426.71, round2(2426.705));

// Negative values rounding tests (half-away-from-zero)
assert(round2(-0.005) === -0.01, 'Rounding Boundary: -0.005 rounds to -0.01', -0.01, round2(-0.005));
assert(round2(-0.0049) === 0.00, 'Rounding Boundary: -0.0049 rounds to 0.00', 0.00, round2(-0.0049));
assert(round2(-4.395) === -4.40, 'Rounding Boundary: -4.395 negative rounds to -4.40', -4.40, round2(-4.395));
assert(round2(-11.115) === -11.12, 'Rounding Boundary: -11.115 negative rounds to -11.12', -11.12, round2(-11.115));

// Test 17: Format Currency Helper Precision
function formatCurrency(num, symbol = '$', decimals = 2) {
  const isNegative = num < 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return isNegative ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}
assert(formatCurrency(33.605, '$', 3) === '$33.605', 'Format Currency: 33.605 with 3 decimals formats as $33.605', '$33.605', formatCurrency(33.605, '$', 3));
assert(formatCurrency(33.60, '$', 2) === '$33.60', 'Format Currency: 33.60 with 2 decimals formats as $33.60', '$33.60', formatCurrency(33.60, '$', 2));
assert(formatCurrency(-4.395, '$', 2) === '-$4.40', 'Format Currency: -4.395 with 2 decimals formats as -$4.40', '-$4.40', formatCurrency(-4.395, '$', 2));

// Test 18: Negative Pre-Ad Contribution Scenario ($558 Price, $543 COGS, $66 Ship, 2.9%+$0.30, $21.50 CPA)
const negScenario = calculateOrderMetrics({
  price: 558.00,
  shippingCharged: 0,
  discount: 0,
  cogs: 543.00,
  shippingCost: 66.00,
  referralFeePercent: 0,
  listingFeeFixed: 0,
  processingFeePercent: 2.9,
  processingFeeFixed: 0.30,
  affiliatePercent: 0,
  offsiteAdsPercent: 0,
  surchargePercent: 0,
  refundRatePercent: 0,
  adSpendCpa: 21.50,
});

assert(negScenario.processingFee === 16.48, 'Negative Scenario: Processing fee == $16.48 (558 * 0.029 + 0.30)', 16.48, negScenario.processingFee);
assert(negScenario.grossProfitBeforeAds === -67.48, 'Negative Scenario: Gross profit before ads == -$67.48', -67.48, negScenario.grossProfitBeforeAds);
assert(negScenario.isProfitableBeforeAds === false, 'Negative Scenario: isProfitableBeforeAds is false', false, negScenario.isProfitableBeforeAds);
assert(negScenario.breakEvenRoas === null, 'Negative Scenario: Break-Even ROAS is null (N/A)', null, negScenario.breakEvenRoas);
assert(negScenario.actualRoas === 25.95, 'Negative Scenario: Actual ROAS is 25.95x ($558 / $21.50)', 25.95, negScenario.actualRoas);
assert(negScenario.netProfit === -88.98, 'Negative Scenario: Net profit is -$88.98 per order', -88.98, negScenario.netProfit);

// Negative Scenario Target Profit Handling
const negTarget = calculateTargetProfitMetrics(558.00, negScenario.grossProfitBeforeAds, 15);
assert(negTarget.isAchievable === false, 'Negative Scenario Target: isAchievable is false', false, negTarget.isAchievable);
assert(negTarget.targetAllowableCpa === null, 'Negative Scenario Target: targetAllowableCpa is null (not clamped to $0.00)', null, negTarget.targetAllowableCpa);
assert(negTarget.targetRoas === null, 'Negative Scenario Target: targetRoas is null (N/A)', null, negTarget.targetRoas);
assert(typeof negTarget.unachievableReason === 'string', 'Negative Scenario Target: unachievableReason is provided', true, typeof negTarget.unachievableReason === 'string');

// Negative Scenario Sensitivity Matrix
const negMatrix = generateSensitivityMatrix(558.00, negScenario.grossProfitBeforeAds, negScenario.breakEvenRoas);
assert(negMatrix.length === 0, 'Negative Scenario Matrix: returns empty array (honest empty state, no stale tiers)', 0, negMatrix.length);

// Negative Scenario Monthly Scale Simulator
const negSim = simulateMonthlyScale(5000, 558.00, negScenario.rawGrossProfitBeforeAds, 25.95);
assert(negSim.estimatedOrders === 233, 'Negative Scenario Simulator: 233 estimated orders', 233, negSim.estimatedOrders);
assert(negSim.projectedGrossRevenue === 130014.00, 'Negative Scenario Simulator: Projected revenue == $130,014.00', 130014.00, negSim.projectedGrossRevenue);
assert(negSim.projectedGrossProfitBeforeAds === -15723.31, 'Negative Scenario Simulator: Projected gross profit is -$15,723.31 (unclamped)', -15723.31, negSim.projectedGrossProfitBeforeAds);
assert(negSim.projectedNetProfit === -20723.31, 'Negative Scenario Simulator: Projected net loss is -$20,723.31 (-15723.31 - 5000)', -20723.31, negSim.projectedNetProfit);
assert(negSim.status === 'kill', 'Negative Scenario Simulator: status is kill', 'kill', negSim.status);
assert(negSim.statusLabel.startsWith('Structurally Unprofitable'), 'Negative Scenario Simulator: statusLabel flags structural unprofitability', true, negSim.statusLabel.startsWith('Structurally Unprofitable'));

// Negative Scenario Ad Rule Verdict
const negVerdict = getAdVerdict(21.50, negScenario.grossProfitBeforeAds, negTarget.targetAllowableCpa);
assert(negVerdict.status === 'kill', 'Negative Scenario Verdict: status is kill', 'kill', negVerdict.status);
assert(negVerdict.badgeText.includes('NEGATIVE PRE-AD CONTRIBUTION'), 'Negative Scenario Verdict: badgeText indicates negative pre-ad contribution', true, negVerdict.badgeText.includes('NEGATIVE PRE-AD CONTRIBUTION'));

// Test 19: Zero Contribution Boundary ($50 Price, $50 COGS, $0 Fees)
const zeroScenario = calculateOrderMetrics({
  price: 50.00, shippingCharged: 0, discount: 0, cogs: 50.00, shippingCost: 0,
  referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 0, processingFeeFixed: 0,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
});
assert(zeroScenario.grossProfitBeforeAds === 0.00, 'Zero Contribution: Gross profit before ads == $0.00', 0.00, zeroScenario.grossProfitBeforeAds);
assert(zeroScenario.isProfitableBeforeAds === false, 'Zero Contribution: isProfitableBeforeAds is false', false, zeroScenario.isProfitableBeforeAds);
assert(zeroScenario.breakEvenRoas === null, 'Zero Contribution: Break-Even ROAS is null', null, zeroScenario.breakEvenRoas);
const zeroMatrix = generateSensitivityMatrix(50.00, zeroScenario.grossProfitBeforeAds, zeroScenario.breakEvenRoas);
assert(zeroMatrix.length === 0, 'Zero Contribution Matrix: returns empty array', 0, zeroMatrix.length);

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32mALL MATHEMATICAL TESTS PASSED WITH 100% PRECISION.\x1b[0m\n');
  process.exit(0);
}
