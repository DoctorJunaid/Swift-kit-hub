// scripts/verify-math.mjs
// Automated Mathematical & Edge-Case Unit Tests for E-Commerce Calculator Engines

import {
  round2,
  formatCurrency,
  formatMultiplier,
  calculateOrderMetrics,
  calculateReverseInvoice,
  calculateTargetProfitMetrics,
  generateSensitivityMatrix,
  simulateMonthlyScale,
  getAdVerdict,
  calculateProductMarginMetrics,
  calculateMetaAdsMetrics,
  calculateCpmFunnelMetrics,
  calculateCpaMetrics,
  calculateAdBudgetForecastMetrics,
  calculateTikTokAdsMetrics,
  calculatePercentageMetrics,
  calculateDiscountMetrics,
  calculateAgeMetrics,
  calculateDateDifferenceMetrics,
  calculateUnitConversion,
  calculateTipMetrics,
  calculateCompoundInterestMetrics,
  calculateShippingCostMetrics,
  calculateDiscountSalePriceMetrics,
  simulateTargetProfitScale,
  calculateAovMetrics,
  calculateReversePriceForTargetNetProfit,
  calculateDeMinimisTariffMetrics,
  calculateTikTokSampleRoiMetrics,
  calculateMorComparisonMetrics,
  calculateStanVsBeaconsMetrics,
  calculateSkoolVsKajabiMetrics,
  calculateAmazonFbaLowInventoryMetrics,
  calculateTemuLocalSellerMetrics,
  calculateWhatnotFeeMetrics,
  calculateDropshippingBreakEvenRoas,
  calculateTargetRoasPoasMetrics,
  calculateTikTokUkVatProfit,
  calculateDropshippingMarkupPrice,
  calculateTikTokAverageViews,
  calculateShortsRetentionMetrics,
  calculateMorMigrationComparison,
  calculateEuParcelDutyMetrics,
  calculatePaypalMerchantFees,
  calculateStripeMerchantFees,
  calculateTikTokUsProfit,
  calculateTikTokUkDetailedMetrics,
} from '../src/utils/calculatorMath.js';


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
assert(formatCurrency(33.605, '$', 3) === '$33.605', 'Format Currency: 33.605 with 3 decimals formats as $33.605', '$33.605', formatCurrency(33.605, '$', 3));
assert(formatCurrency(33.60, '$', 2) === '$33.60', 'Format Currency: 33.60 with 2 decimals formats as $33.60', '$33.60', formatCurrency(33.60, '$', 2));
assert(formatCurrency(-4.395, '$', 2) === '-$4.40', 'Format Currency: -4.395 with 2 decimals formats as -$4.40', '-$4.40', formatCurrency(-4.395, '$', 2));

// Test 18: Regression Scenario A — Normal Scenario ($55 Price, $14 COGS, $5.50 Shipping, 2.9%+$0.30, $38 CPA)
assert(roasLoss.currentPoas === 0.88, 'Scenario A: Canonical currentPoas (33.605 / 38) == 0.88x', 0.88, roasLoss.currentPoas);
assert(formatMultiplier(roasLoss.currentPoas) === '0.88x', 'Scenario A: Formatted currentPoas == 0.88x across all components', '0.88x', formatMultiplier(roasLoss.currentPoas));
assert(roasBenchmark.currentPoas === 2.24, 'Scenario A ($15 CPA): Canonical currentPoas (33.605 / 15) == 2.24x', 2.24, roasBenchmark.currentPoas);

// Test 19: Regression Scenario B — Negative-Contribution Scenario ($558 Price, $543 COGS, $66 Ship, 2.9%+$0.30, $21.50 CPA)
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

assert(negScenario.processingFee === 16.48, 'Scenario B: Processing fee == $16.48 (558 * 0.029 + 0.30)', 16.48, negScenario.processingFee);
assert(negScenario.grossProfitBeforeAds === -67.48, 'Scenario B: Gross profit before ads == -$67.48', -67.48, negScenario.grossProfitBeforeAds);
assert(negScenario.isProfitableBeforeAds === false, 'Scenario B: isProfitableBeforeAds is false', false, negScenario.isProfitableBeforeAds);
assert(negScenario.breakEvenRoas === null, 'Scenario B: Break-Even ROAS is null (N/A)', null, negScenario.breakEvenRoas);
assert(negScenario.actualRoas === 25.95, 'Scenario B: Actual ROAS is 25.95x ($558 / $21.50)', 25.95, negScenario.actualRoas);
assert(negScenario.currentPoas === -3.14, 'Scenario B: Canonical currentPoas (-67.482 / 21.50) == -3.14x', -3.14, negScenario.currentPoas);
assert(negScenario.netProfit === -88.98, 'Scenario B: Net profit is -$88.98 per order', -88.98, negScenario.netProfit);

// Scenario B Target Profit Handling & Disabled Simulator Gate
const negTarget = calculateTargetProfitMetrics(558.00, negScenario.grossProfitBeforeAds, 15);
assert(negTarget.isAchievable === false, 'Scenario B Target: isAchievable is false', false, negTarget.isAchievable);
assert(negTarget.targetAllowableCpa === null, 'Scenario B Target: targetAllowableCpa is null (not clamped to $0.00)', null, negTarget.targetAllowableCpa);
assert(negTarget.targetRoas === null, 'Scenario B Target: targetRoas is null (N/A)', null, negTarget.targetRoas);
assert(typeof negTarget.unachievableReason === 'string', 'Scenario B Target: unachievableReason is provided', true, typeof negTarget.unachievableReason === 'string');

// Verify Monthly Scale Simulator is disabled (null) when targetRoas is unattainable
const negTargetSimulation = negTarget.isAchievable && negTarget.targetRoas !== null
  ? simulateMonthlyScale(5000, 558.00, negScenario.rawGrossProfitBeforeAds, negTarget.targetRoas)
  : null;
assert(negTargetSimulation === null, 'Scenario B Simulator Gate: Target-based monthly simulation is disabled (null) when targetRoas is unattainable', null, negTargetSimulation);

// Scenario B Sensitivity Matrix
const negMatrix = generateSensitivityMatrix(558.00, negScenario.grossProfitBeforeAds, negScenario.breakEvenRoas);
assert(negMatrix.length === 0, 'Scenario B Matrix: returns empty array (honest empty state, no stale tiers)', 0, negMatrix.length);

// Scenario B Direct simulateMonthlyScale defense-in-depth check
const negSim = simulateMonthlyScale(5000, 558.00, negScenario.rawGrossProfitBeforeAds, 25.95);
assert(negSim.estimatedOrders === 233, 'Scenario B Direct Simulator: 233 estimated orders', 233, negSim.estimatedOrders);
assert(negSim.projectedGrossRevenue === 130014.00, 'Scenario B Direct Simulator: Projected revenue == $130,014.00', 130014.00, negSim.projectedGrossRevenue);
assert(negSim.projectedGrossProfitBeforeAds === -15723.31, 'Scenario B Direct Simulator: Projected gross profit is -$15,723.31 (unclamped)', -15723.31, negSim.projectedGrossProfitBeforeAds);
assert(negSim.projectedNetProfit === -20723.31, 'Scenario B Direct Simulator: Projected net loss is -$20,723.31 (-15723.31 - 5000)', -20723.31, negSim.projectedNetProfit);
assert(negSim.status === 'kill', 'Scenario B Direct Simulator: status is kill', 'kill', negSim.status);
assert(negSim.statusLabel.startsWith('Structurally Unprofitable'), 'Scenario B Direct Simulator: statusLabel flags structural unprofitability', true, negSim.statusLabel.startsWith('Structurally Unprofitable'));

// Scenario B Ad Rule Verdict
const negVerdict = getAdVerdict(21.50, negScenario.grossProfitBeforeAds, negTarget.targetAllowableCpa);
assert(negVerdict.status === 'kill', 'Scenario B Verdict: status is kill', 'kill', negVerdict.status);
assert(negVerdict.badgeText.includes('NEGATIVE PRE-AD CONTRIBUTION'), 'Scenario B Verdict: badgeText indicates negative pre-ad contribution', true, negVerdict.badgeText.includes('NEGATIVE PRE-AD CONTRIBUTION'));

// Test 20: Regression Scenario C — Zero-Contribution Scenario ($50 Price, $50 COGS, $0 Ship, $0 Fee, $0 CPA)
const zeroScenario = calculateOrderMetrics({
  price: 50.00, shippingCharged: 0, discount: 0, cogs: 50.00, shippingCost: 0,
  referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 0, processingFeeFixed: 0,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
});
assert(zeroScenario.grossProfitBeforeAds === 0.00, 'Scenario C: Gross profit before ads == $0.00', 0.00, zeroScenario.grossProfitBeforeAds);
assert(zeroScenario.isProfitableBeforeAds === false, 'Scenario C: isProfitableBeforeAds is false', false, zeroScenario.isProfitableBeforeAds);
assert(zeroScenario.breakEvenRoas === null, 'Scenario C: Break-Even ROAS is null (N/A)', null, zeroScenario.breakEvenRoas);
assert(zeroScenario.actualRoas === null, 'Scenario C: Current ROAS is null (N/A) when CPA is $0', null, zeroScenario.actualRoas);
assert(zeroScenario.currentPoas === null, 'Scenario C: Current POAS is null (N/A) when CPA is $0', null, zeroScenario.currentPoas);
assert(formatMultiplier(zeroScenario.actualRoas) === 'N/A', 'Scenario C: formatMultiplier(actualRoas) == N/A', 'N/A', formatMultiplier(zeroScenario.actualRoas));
assert(formatMultiplier(zeroScenario.currentPoas) === 'N/A', 'Scenario C: formatMultiplier(currentPoas) == N/A', 'N/A', formatMultiplier(zeroScenario.currentPoas));

const zeroTarget = calculateTargetProfitMetrics(50.00, zeroScenario.grossProfitBeforeAds, 15);
assert(zeroTarget.isAchievable === false, 'Scenario C Target: isAchievable is false', false, zeroTarget.isAchievable);
assert(zeroTarget.targetAllowableCpa === null, 'Scenario C Target: targetAllowableCpa is null (N/A)', null, zeroTarget.targetAllowableCpa);
assert(zeroTarget.targetRoas === null, 'Scenario C Target: targetRoas is null (N/A)', null, zeroTarget.targetRoas);

const zeroVerdict = getAdVerdict(0, zeroScenario.grossProfitBeforeAds, zeroTarget.targetAllowableCpa);
assert(zeroVerdict.status === 'kill', 'Scenario C Verdict: status is kill', 'kill', zeroVerdict.status);
assert(zeroVerdict.badgeText.includes('ZERO PRE-AD CONTRIBUTION'), 'Scenario C Verdict: badgeText indicates zero pre-ad contribution', true, zeroVerdict.badgeText.includes('ZERO PRE-AD CONTRIBUTION'));
assert(!zeroVerdict.recommendation.includes('-$0.00'), 'Scenario C Verdict: recommendation does NOT format zero as -$0.00', false, zeroVerdict.recommendation.includes('-$0.00'));

const zeroMatrix = generateSensitivityMatrix(50.00, zeroScenario.grossProfitBeforeAds, zeroScenario.breakEvenRoas);
assert(zeroMatrix.length === 0, 'Scenario C Matrix: returns empty array', 0, zeroMatrix.length);

// Test 21: Regression Scenario D — Shipping Input Integrity & Canonical POAS Consistency
// Verify that $5.50 shipping is preserved without coercion and that $9,000 shipping never produces conflicting POAS values
const shipIntegrity550 = calculateOrderMetrics({
  price: 55.00, shippingCharged: 0, discount: 0, cogs: 14.00, shippingCost: 5.50,
  referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 2.9, processingFeeFixed: 0.30,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 15.00
});
assert(shipIntegrity550.totalFulfillmentCost === 19.50, 'Scenario D ($5.50 Shipping): Total fulfillment ($14 COGS + $5.50 Ship) == $19.50', 19.50, shipIntegrity550.totalFulfillmentCost);

const shipExtreme9000 = calculateOrderMetrics({
  price: 55.00, shippingCharged: 0, discount: 0, cogs: 14.00, shippingCost: 9000.00,
  referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 2.9, processingFeeFixed: 0.30,
  affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 53.00
});
assert(shipExtreme9000.currentPoas === -169.07, 'Scenario D ($9,000 Shipping, $53 CPA): Single canonical currentPoas (-8960.895 / 53) == -169.07x everywhere', -169.07, shipExtreme9000.currentPoas);
const shipExtremeTarget = calculateTargetProfitMetrics(55.00, shipExtreme9000.grossProfitBeforeAds, 20);
assert(shipExtremeTarget.targetRoas === null, 'Scenario D ($9,000 Shipping): Target ROAS is null (unattainable), preventing simulator fallback POAS (-170.26x)', null, shipExtremeTarget.targetRoas);

// Test 22: Product Margin & Markup Calculator Validation Suite
// Mode 1: Cost & Price ($40 Cost, $100 Price)
const marginMode1 = calculateProductMarginMetrics({
  mode: 'cost-and-price',
  cost: 40.00,
  price: 100.00
});
assert(marginMode1.grossProfit === 60.00, 'Product Margin Mode 1: Gross Profit == $60.00', 60.00, marginMode1.grossProfit);
assert(marginMode1.grossMarginPercent === 60.00, 'Product Margin Mode 1: Gross Margin == 60.00%', 60.00, marginMode1.grossMarginPercent);
assert(marginMode1.markupPercent === 150.00, 'Product Margin Mode 1: Markup == 150.00%', 150.00, marginMode1.markupPercent);

// Mode 2: Cost & Target Margin ($25 Cost, 40% Target Margin)
const marginMode2 = calculateProductMarginMetrics({
  mode: 'cost-and-margin',
  cost: 25.00,
  targetMargin: 40.0
});
assert(marginMode2.price === 41.67, 'Product Margin Mode 2: Required Price == $41.67 ($25 / (1 - 0.40))', 41.67, marginMode2.price);
assert(marginMode2.grossProfit === 16.67, 'Product Margin Mode 2: Gross Profit == $16.67', 16.67, marginMode2.grossProfit);
assert(marginMode2.grossMarginPercent === 40.00, 'Product Margin Mode 2: Gross Margin == 40.00%', 40.00, marginMode2.grossMarginPercent);
assert(marginMode2.markupPercent === 66.67, 'Product Margin Mode 2: Markup == 66.67%', 66.67, marginMode2.markupPercent);

// Mode 3: Cost & Target Markup ($50 Cost, 50% Target Markup)
const marginMode3 = calculateProductMarginMetrics({
  mode: 'cost-and-markup',
  cost: 50.00,
  targetMarkup: 50.0
});
assert(marginMode3.price === 75.00, 'Product Margin Mode 3: Required Price == $75.00 ($50 * 1.50)', 75.00, marginMode3.price);
assert(marginMode3.grossProfit === 25.00, 'Product Margin Mode 3: Gross Profit == $25.00', 25.00, marginMode3.grossProfit);
assert(marginMode3.grossMarginPercent === 33.33, 'Product Margin Mode 3: 50% Markup yields 33.33% Margin', 33.33, marginMode3.grossMarginPercent);

// Mode 4: Full Unit Economics with Shipping, Processing, Ad Spend & Overhead
const marginComprehensive = calculateProductMarginMetrics({
  mode: 'cost-and-price',
  cost: 30.00,
  price: 80.00,
  shippingCost: 5.00,
  packagingCost: 2.00,
  processingFeePercent: 2.9,
  processingFeeFixed: 0.30,
  marketingCost: 15.00,
  monthlyOverhead: 5000.00,
  monthlyUnits: 500
});
assert(marginComprehensive.processingFee === 2.62, 'Product Margin Comprehensive: Processing fee ($80 * 2.9% + $0.30) == $2.62', 2.62, marginComprehensive.processingFee);
assert(marginComprehensive.totalVariableCost === 54.62, 'Product Margin Comprehensive: Total variable cost ($30 + $5 + $2 + $2.62 + $15) == $54.62', 54.62, marginComprehensive.totalVariableCost);
assert(marginComprehensive.netProfit === 25.38, 'Product Margin Comprehensive: Net profit ($80 - $54.62) == $25.38', 25.38, marginComprehensive.netProfit);
assert(marginComprehensive.netMarginPercent === 31.73, 'Product Margin Comprehensive: Net margin (25.38 / 80) == 31.73%', 31.73, marginComprehensive.netMarginPercent);
assert(marginComprehensive.unitOverhead === 10.00, 'Product Margin Comprehensive: Unit overhead ($5000 / 500 units) == $10.00', 10.00, marginComprehensive.unitOverhead);
assert(marginComprehensive.operatingProfitPerUnit === 15.38, 'Product Margin Comprehensive: Operating profit per unit ($25.38 - $10.00) == $15.38', 15.38, marginComprehensive.operatingProfitPerUnit);
assert(marginComprehensive.breakEvenUnits === 198, 'Product Margin Comprehensive: Break-even units (ceil($5000 / $25.38)) == 198 units', 198, marginComprehensive.breakEvenUnits);

// Mode 5: Negative Contribution Break-Even Safety
const marginLoss = calculateProductMarginMetrics({
  mode: 'cost-and-price',
  cost: 60.00,
  price: 50.00,
  monthlyOverhead: 2000.00
});
assert(marginLoss.netProfit === -10.00, 'Product Margin Loss: Net profit is negative (-$10.00)', -10.00, marginLoss.netProfit);
assert(marginLoss.breakEvenUnits === null, 'Product Margin Loss: Break-even units is null for negative contribution', null, marginLoss.breakEvenUnits);

// Test 23: Meta Ads Profit & ROAS Calculator Validation Suite
const metaTest1 = calculateMetaAdsMetrics({
  mode: 'budget-metrics',
  adSpend: 1500.00,
  cpm: 25.00,
  ctrPercent: 2.00,
  cvrPercent: 2.50,
  aov: 70.00,
  cogsPerUnit: 18.00,
  shippingFulfillment: 6.00,
  processingFeePercent: 2.9,
  processingFeeFixed: 0.30,
  refundRatePercent: 4.0,
  agencyManagementFee: 0,
  targetNetMarginPercent: 20.0,
  attributionDiscountPercent: 10.0
});

assert(metaTest1.impressions === 60000, 'Meta Ads: 60,000 Impressions from $1,500 at $25 CPM', 60000, metaTest1.impressions);
assert(metaTest1.clicks === 1200, 'Meta Ads: 1,200 Clicks at 2.0% CTR', 1200, metaTest1.clicks);
assert(metaTest1.cpc === 1.25, 'Meta Ads: $1.25 CPC ($1500 / 1200 clicks)', 1.25, metaTest1.cpc);
assert(metaTest1.orders === 30, 'Meta Ads: 30 Reported Purchases at 2.5% CVR', 30, metaTest1.orders);
assert(metaTest1.cpa === 50.00, 'Meta Ads: $50.00 In-Platform CPA ($1500 / 30 orders)', 50.00, metaTest1.cpa);
assert(metaTest1.realizedOrders === 27, 'Meta Ads: 27 Realized Purchases (10% attribution discount)', 27, metaTest1.realizedOrders);
assert(metaTest1.grossRevenue === 2100.00, 'Meta Ads: $2,100 Reported Revenue', 2100.00, metaTest1.grossRevenue);
assert(metaTest1.realizedGrossRevenue === 1890.00, 'Meta Ads: $1,890 Realized Revenue', 1890.00, metaTest1.realizedGrossRevenue);
assert(metaTest1.inPlatformRoas === 1.40, 'Meta Ads: 1.40x Reported ROAS ($2100 / $1500)', 1.40, metaTest1.inPlatformRoas);
assert(metaTest1.realizedRoas === 1.26, 'Meta Ads: 1.26x Realized ROAS ($1890 / $1500)', 1.26, metaTest1.realizedRoas);
assert(metaTest1.breakEvenCpa > 0, 'Meta Ads: Break-Even CPA is positive', true, metaTest1.breakEvenCpa > 0);
assert(metaTest1.breakEvenRoas > 1.0, 'Meta Ads: Break-Even ROAS is calculated correctly', true, metaTest1.breakEvenRoas > 1.0);

// Test 24: CPM, CPC, CTR & Media Funnel Simulator Validation Suite
const cpmTest1 = calculateCpmFunnelMetrics({
  mode: 'forward-rates',
  adSpend: 2000.00,
  cpm: 20.00,
  ctrPercent: 2.00,
  cvrPercent: 5.00,
  aov: 60.00,
  cogsPerOrder: 15.00,
  shippingPerOrder: 5.00,
  feesPerOrder: 2.04
});

assert(cpmTest1.impressions === 100000, 'CPM Funnel: 100,000 Impressions at $20 CPM ($2,000 Spend)', 100000, cpmTest1.impressions);
assert(cpmTest1.clicks === 2000, 'CPM Funnel: 2,000 Clicks at 2.0% CTR', 2000, cpmTest1.clicks);
assert(cpmTest1.cpc === 1.00, 'CPM Funnel: $1.00 CPC ($2,000 / 2,000 clicks)', 1.00, cpmTest1.cpc);
assert(cpmTest1.orders === 100, 'CPM Funnel: 100 Orders at 5.0% CVR', 100, cpmTest1.orders);
assert(cpmTest1.cpa === 20.00, 'CPM Funnel: $20.00 CPA ($2,000 / 100 orders)', 20.00, cpmTest1.cpa);
assert(cpmTest1.revenue === 6000.00, 'CPM Funnel: $6,000.00 Revenue (100 orders * $60 AOV)', 6000.00, cpmTest1.revenue);
assert(cpmTest1.roas === 3.00, 'CPM Funnel: 3.00x ROAS ($6,000 / $2,000)', 3.00, cpmTest1.roas);
assert(cpmTest1.totalCogs === 2204.00, 'CPM Funnel: $2,204 Total COGS + Fulfillment + Fees', 2204.00, cpmTest1.totalCogs);
assert(cpmTest1.netProfit === 1796.00, 'CPM Funnel: $1,796.00 Net Cash Profit ($6,000 - $2,204 - $2,000)', 1796.00, cpmTest1.netProfit);
assert(cpmTest1.profitStatus === 'healthy', 'CPM Funnel: Profit status is healthy', 'healthy', cpmTest1.profitStatus);

// Test 24b: Diagnostic Counts Mode (Audit of actual existing campaign)
const cpmTest2 = calculateCpmFunnelMetrics({
  mode: 'diagnostic-counts',
  adSpend: 1500.00,
  cpm: 0,
  ctrPercent: 0,
  cvrPercent: 0,
  directImpressions: 60000,
  directClicks: 1200,
  directOrders: 30,
  aov: 70.00,
  cogsPerOrder: 20.00
});

assert(cpmTest2.cpm === 25.00, 'CPM Audit: $25.00 CPM ($1,500 / 60k * 1000)', 25.00, cpmTest2.cpm);
assert(cpmTest2.ctrPercent === 2.00, 'CPM Audit: 2.00% CTR (1,200 / 60,000)', 2.00, cpmTest2.ctrPercent);
assert(cpmTest2.cpc === 1.25, 'CPM Audit: $1.25 CPC ($1,500 / 1,200)', 1.25, cpmTest2.cpc);
assert(cpmTest2.cvrPercent === 2.50, 'CPM Audit: 2.50% CVR (30 / 1,200)', 2.50, cpmTest2.cvrPercent);
assert(cpmTest2.cpa === 50.00, 'CPM Audit: $50.00 CPA ($1,500 / 30)', 50.00, cpmTest2.cpa);
assert(cpmTest2.roas === 1.40, 'CPM Audit: 1.40x ROAS ($2,100 / $1,500)', 1.40, cpmTest2.roas);

// Test 24c: Zero boundary safety (0 NaN, 0 Infinity)
const cpmZero = calculateCpmFunnelMetrics({
  mode: 'forward-rates',
  adSpend: 0,
  cpm: 0,
  ctrPercent: 0,
  cvrPercent: 0,
  aov: 0
});
assert(cpmZero.cpc === 0, 'Zero CPC is 0, not NaN', 0, cpmZero.cpc);
assert(cpmZero.cpa === 0, 'Zero CPA is 0, not NaN', 0, cpmZero.cpa);
assert(cpmZero.roas === null, 'Zero ROAS is null', null, cpmZero.roas);

// Test 25: CPA & Cost-Per-Lead Calculator Engine
const cpaTest1 = calculateCpaMetrics({
  adSpend: 5000,
  leads: 85,
  closeRate: 8.5,
  dealValue: 3500,
  cogsPerCustomer: 450,
  targetMargin: 35.0,
});
assert(cpaTest1.cpl === 58.82, 'CPA/CPL: CPL == $58.82 ($5000 / 85)', 58.82, cpaTest1.cpl);
assert(cpaTest1.cpa === 692.04, 'CPA/CPL: CPA == $692.04 ($5000 / 7.225 closed deals)', 692.04, cpaTest1.cpa);
assert(cpaTest1.breakEvenCpa === 3050.00, 'CPA/CPL: Break-Even CPA == $3,050.00 ($3500 - $450)', 3050.00, cpaTest1.breakEvenCpa);
assert(cpaTest1.breakEvenCpl === 259.25, 'CPA/CPL: Break-Even CPL == $259.25 ($3050 * 8.5%)', 259.25, cpaTest1.breakEvenCpl);
assert(cpaTest1.targetAllowableCpa === 1825.00, 'CPA/CPL: Target Allowable CPA == $1,825.00 ($3050 - 35% margin)', 1825.00, cpaTest1.targetAllowableCpa);
assert(cpaTest1.targetAllowableCpl === 155.13, 'CPA/CPL: Target Allowable CPL == $155.13 ($1825 * 8.5%)', 155.13, cpaTest1.targetAllowableCpl);
assert(cpaTest1.netProfit === 17036.25, 'CPA/CPL: Net Cash Profit == $17,036.25', 17036.25, cpaTest1.netProfit);
assert(cpaTest1.roas === 5.06, 'CPA/CPL: ROAS == 5.06x ($25,287.50 / $5,000)', 5.06, cpaTest1.roas);

// Test 26: Ad Budget & Conversion Forecast Engine
const forecastTest1 = calculateAdBudgetForecastMetrics({
  monthlyBudget: 10000,
  cpm: 22.0,
  ctr: 1.85,
  cvr: 2.20,
  aov: 75.0,
  grossMarginPercent: 65.0,
  fixedAgencyFee: 1500,
});
assert(forecastTest1.impressions === 454545, 'Forecast: 454,545 Impressions ($10k / $22 * 1000)', 454545, forecastTest1.impressions);
assert(forecastTest1.clicks === 8409, 'Forecast: 8,409 Clicks (454545 * 1.85%)', 8409, forecastTest1.clicks);
assert(forecastTest1.cpc === 1.19, 'Forecast: $1.19 CPC ($10,000 / 8,409)', 1.19, forecastTest1.cpc);
assert(forecastTest1.orders === 185, 'Forecast: 185 Conversions (8409 * 2.20%)', 185, forecastTest1.orders);
assert(forecastTest1.cpa === 54.05, 'Forecast: $54.05 CPA ($10,000 / 185)', 54.05, forecastTest1.cpa);
assert(forecastTest1.grossRevenue === 13875.00, 'Forecast: $13,875.00 Revenue (185 * $75)', 13875.00, forecastTest1.grossRevenue);
assert(forecastTest1.breakEvenRoas === 1.54, 'Forecast: 1.54x Break-Even ROAS (1 / 0.65)', 1.54, forecastTest1.breakEvenRoas);
assert(forecastTest1.breakEvenOrders === 236, 'Forecast: 236 Break-Even Orders ($11,500 / $48.75 contribution)', 236, forecastTest1.breakEvenOrders);
assert(forecastTest1.netOperatingProfit === -2481.25, 'Forecast: -$2,481.25 Net Profit ($9018.75 - $11,500)', -2481.25, forecastTest1.netOperatingProfit);

// Test 27: TikTok Ads Performance Engine
const tiktokTest1 = calculateTikTokAdsMetrics({
  adSpend: 1500,
  cpm: 18.0,
  hookRate: 38.0,
  ctr: 2.40,
  cvr: 2.80,
  aov: 58.0,
  cogs: 14.0,
  shipping: 5.0,
  feePercent: 2.9,
  feeFixed: 0.30,
  attributionHaircut: 15.0,
});
assert(tiktokTest1.impressions === 83333, 'TikTok: 83,333 Impressions ($1500 / $18 * 1000)', 83333, tiktokTest1.impressions);
assert(tiktokTest1.hookViews === 31667, 'TikTok: 31,667 2-Sec Hook Views (83333 * 38%)', 31667, tiktokTest1.hookViews);
assert(tiktokTest1.clicks === 2000, 'TikTok: 2,000 Clicks (83333 * 2.40%)', 2000, tiktokTest1.clicks);
assert(tiktokTest1.cpc === 0.75, 'TikTok: $0.75 CPC ($1500 / 2000)', 0.75, tiktokTest1.cpc);
assert(tiktokTest1.reportedOrders === 56, 'TikTok: 56 Reported Orders (2000 * 2.8%)', 56, tiktokTest1.reportedOrders);
assert(tiktokTest1.reportedCpa === 26.79, 'TikTok: $26.79 Reported CPA ($1500 / 56)', 26.79, tiktokTest1.reportedCpa);
assert(tiktokTest1.realizedOrders === 48, 'TikTok: 48 Realized Orders (56 * 0.85 haircut)', 48, tiktokTest1.realizedOrders);
assert(tiktokTest1.realizedCpa === 31.25, 'TikTok: $31.25 Realized CPA ($1500 / 48)', 31.25, tiktokTest1.realizedCpa);
assert(tiktokTest1.realizedRoas === 1.86, 'TikTok: 1.86x Realized ROAS ($2784 / $1500)', 1.86, tiktokTest1.realizedRoas);
assert(tiktokTest1.breakEvenCpa === 37.02, 'TikTok: $37.02 Break-Even CPA ($58 - $20.98 variable costs)', 37.02, tiktokTest1.breakEvenCpa);
assert(tiktokTest1.breakEvenRoas === 1.57, 'TikTok: 1.57x Break-Even ROAS ($58 / $37.02)', 1.57, tiktokTest1.breakEvenRoas);
assert(tiktokTest1.netRealizedProfit === 276.86, 'TikTok: $276.86 Realized Cash Profit', 276.86, tiktokTest1.netRealizedProfit);

// Test 28: Percentage Calculator Engine
const pctOf = calculatePercentageMetrics({ mode: 'percentage-of', val1: 15, val2: 80 });
assert(pctOf.primaryResult === 12.00, 'Percentage Mode 1: 15% of 80 == 12.00', 12.00, pctOf.primaryResult);

const isWhatPct = calculatePercentageMetrics({ mode: 'is-what-percentage', val1: 25, val2: 200 });
assert(isWhatPct.primaryResult === 12.50, 'Percentage Mode 2: 25 is 12.50% of 200', 12.50, isWhatPct.primaryResult);

const pctInc = calculatePercentageMetrics({ mode: 'increase-decrease', val1: 50, val2: 75 });
assert(pctInc.primaryResult === 50.00, 'Percentage Mode 3: From 50 to 75 is +50.00%', 50.00, pctInc.primaryResult);

const pctDec = calculatePercentageMetrics({ mode: 'increase-decrease', val1: 80, val2: 60 });
assert(pctDec.primaryResult === -25.00, 'Percentage Mode 3: From 80 to 60 is -25.00%', -25.00, pctDec.primaryResult);

const pctDiff = calculatePercentageMetrics({ mode: 'percentage-difference', val1: 10, val2: 15 });
assert(pctDiff.primaryResult === 40.00, 'Percentage Mode 4: Percentage Difference between 10 and 15 is 40.00%', 40.00, pctDiff.primaryResult);

// Test 29: Discount & Sales Tax Calculator Engine
const singleDisc = calculateDiscountMetrics({
  originalPrice: 100,
  discountPercent: 25,
  taxRatePercent: 8,
});
assert(singleDisc.discountedSubtotal === 75.00, 'Discount: $100 with 25% off == $75.00', 75.00, singleDisc.discountedSubtotal);
assert(singleDisc.taxAmount === 6.00, 'Discount: 8% tax on $75 == $6.00', 6.00, singleDisc.taxAmount);
assert(singleDisc.finalTotal === 81.00, 'Discount: Final total == $81.00', 81.00, singleDisc.finalTotal);

// Stacked Double Discount (30% + additional 20% on $200 with 8% tax)
const stackedDisc = calculateDiscountMetrics({
  originalPrice: 200,
  discountPercent: 30,
  additionalDiscountPercent: 20,
  taxRatePercent: 8,
});
assert(stackedDisc.primarySavings === 60.00, 'Stacked: Primary cut == $60.00', 60.00, stackedDisc.primarySavings);
assert(stackedDisc.secondarySavings === 28.00, 'Stacked: Secondary cut on $140 == $28.00 (20%)', 28.00, stackedDisc.secondarySavings);
assert(stackedDisc.discountedSubtotal === 112.00, 'Stacked: Subtotal == $112.00 (not $100)', 112.00, stackedDisc.discountedSubtotal);
assert(stackedDisc.effectiveDiscountPercent === 44.00, 'Stacked: Effective discount is 44.00% (not 50%)', 44.00, stackedDisc.effectiveDiscountPercent);
assert(stackedDisc.finalTotal === 120.96, 'Stacked: Final cost with 8% tax == $120.96', 120.96, stackedDisc.finalTotal);

// Reverse Discount Mode
const revDisc = calculateDiscountMetrics({
  mode: 'reverse-discount',
  paidDiscountedPrice: 84.00,
  discountPercent: 20,
});
assert(revDisc.originalPrice === 105.00, 'Reverse Discount: $84 after 20% off was originally $105.00', 105.00, revDisc.originalPrice);
assert(revDisc.totalSavings === 21.00, 'Reverse Discount: Total savings == $21.00', 21.00, revDisc.totalSavings);

// Test 30: Age & Birthday Calculator Engine
const age1 = calculateAgeMetrics({
  birthDateString: '2000-01-01',
  targetDateString: '2026-01-01',
});
assert(age1.years === 26, 'Age: Born 2000-01-01 on 2026-01-01 is 26 years old', 26, age1.years);
assert(age1.months === 0, 'Age: Exactly 0 months', 0, age1.months);
assert(age1.days === 0, 'Age: Exactly 0 days', 0, age1.days);
assert(age1.isLeapYearBorn === true, 'Age: 2000 is a leap year', true, age1.isLeapYearBorn);

// Test 31: Date Difference Calculator Engine
const dateDiff = calculateDateDifferenceMetrics({
  startDateString: '2026-01-01',
  endDateString: '2026-01-14',
  includeEndDate: true,
  customHolidays: 1,
});
assert(dateDiff.totalDays === 14, 'Date Diff: 14 total days inclusive', 14, dateDiff.totalDays);
assert(dateDiff.weekendDays === 4, 'Date Diff: 4 weekend days in 2 full weeks', 4, dateDiff.weekendDays);
assert(dateDiff.workingDays === 9, 'Date Diff: 9 effective working days (10 - 1 holiday)', 9, dateDiff.workingDays);

// Test 32: Universal Unit Converter Engine
const kmToMiles = calculateUnitConversion({ category: 'length', value: 10, fromUnit: 'km', toUnit: 'mile' });
assert(kmToMiles.roundedResult === 6.2137, 'Unit: 10 km == ~6.2137 miles', 6.2137, kmToMiles.roundedResult);

const tempCtoF = calculateUnitConversion({ category: 'temperature', value: 37, fromUnit: 'C', toUnit: 'F' });
assert(tempCtoF.result === 98.60, 'Unit: 37°C == 98.6°F', 98.60, tempCtoF.result);

const gbToMb = calculateUnitConversion({ category: 'digital', value: 2, fromUnit: 'GB', toUnit: 'MB' });
assert(gbToMb.roundedResult === 2048, 'Unit: 2 GB == 2048 MB in binary standard', 2048, gbToMb.roundedResult);

// Test 33: Tip & Bill Splitter Calculator Engine
const tipSplit = calculateTipMetrics({
  billSubtotal: 100.00,
  taxRatePercent: 8.0,
  tipPercent: 20.0,
  numberOfPeople: 4,
  tippingBasis: 'pre-tax',
  roundOption: 'none',
});
assert(tipSplit.taxAmount === 8.00, 'Tip: Tax == $8.00', 8.00, tipSplit.taxAmount);
assert(tipSplit.tipAmount === 20.00, 'Tip: 20% on pre-tax $100 == $20.00', 20.00, tipSplit.tipAmount);
assert(tipSplit.grandTotal === 128.00, 'Tip: Grand total == $128.00', 128.00, tipSplit.grandTotal);
assert(tipSplit.perPersonTotal === 32.00, 'Tip: Per person total == $32.00 ($128 / 4)', 32.00, tipSplit.perPersonTotal);

// Test 34: Compound Interest Calculator Engine
const compound1 = calculateCompoundInterestMetrics({
  initialPrincipal: 1000,
  regularDeposit: 100,
  depositFrequency: 'monthly',
  annualInterestRate: 10.0,
  years: 5,
  compoundingFrequency: 'monthly',
  depositTiming: 'end',
});
assert(compound1.totalPrincipalInvested === 7000.00, 'Compound: $1000 + (60 * $100) == $7000 invested', 7000.00, compound1.totalPrincipalInvested);
assert(compound1.futureValue > 9000, 'Compound: Future value grows past $9000', true, compound1.futureValue > 9000);
assert(compound1.totalInterestEarned > 2000, 'Compound: Interest earned exceeds $2000', true, compound1.totalInterestEarned > 2000);
assert(compound1.schedule.length === 5, 'Compound: Schedule has exactly 5 annual milestones', 5, compound1.schedule.length);






// Test 35: Shipping Cost & Fee Calculator Engine
const ship1 = calculateShippingCostMetrics({
  length: 12,
  width: 9,
  height: 4,
  actualWeightLbs: 2.5,
  dimDivisor: 139,
  baseRate: 9.80,
  fuelSurchargePercent: 0,
  residentialSurcharge: 0,
  boxPackagingCost: 1.50,
  customerShippingCharged: 0,
  productPrice: 65.00,
  productCogs: 18.00,
});
assert(ship1.cubicInches === 432, 'Shipping: Cubic Volume == 432 cu in', 432, ship1.cubicInches);
assert(ship1.dimWeightLbs === 3.11, 'Shipping: Dimensional Weight == 3.11 lbs', 3.11, ship1.dimWeightLbs);
assert(ship1.billableWeightLbs === 3.11, 'Shipping: Billable Weight == 3.11 lbs', 3.11, ship1.billableWeightLbs);
assert(ship1.isDimWeightHeavier === true, 'Shipping: Dim weight dominates scale weight', true, ship1.isDimWeightHeavier);
assert(ship1.totalLandedFulfillmentCost === 11.30, 'Shipping: Total Landed Fulfillment == $11.30', 11.30, ship1.totalLandedFulfillmentCost);
assert(ship1.shippingProfitLoss === -11.30, 'Shipping: Free shipping deficit == -$11.30', -11.30, ship1.shippingProfitLoss);
assert(ship1.netOrderProfit === 33.52, 'Shipping: Net Order Profit == $33.52', 33.52, ship1.netOrderProfit);
assert(ship1.netMarginPercent === 51.57, 'Shipping: Net Order Margin == 51.57%', 51.57, ship1.netMarginPercent);

// Test 36: Discount & Sale-Price Calculator Engine
const sale1 = calculateDiscountSalePriceMetrics({
  originalPrice: 85.00,
  discountPercent: 20,
  additionalPromoPercent: 0,
  fixedCoupon: 0,
  taxRatePercent: 8.25,
  cogs: 25.00,
  fulfillmentCost: 6.50,
});
assert(sale1.primarySavings === 17.00, 'Sale: 20% Markdown on $85 == $17.00', 17.00, sale1.primarySavings);
assert(sale1.discountedPrice === 68.00, 'Sale: Discounted Price == $68.00', 68.00, sale1.discountedPrice);
assert(sale1.taxAmount === 5.61, 'Sale: Tax on $68 at 8.25% == $5.61', 5.61, sale1.taxAmount);
assert(sale1.finalCustomerPrice === 73.61, 'Sale: Final Customer Total == $73.61', 73.61, sale1.finalCustomerPrice);
assert(sale1.originalGrossProfit === 53.50, 'Sale: Original Gross Profit == $53.50', 53.50, sale1.originalGrossProfit);
assert(sale1.discountedGrossProfit === 36.50, 'Sale: Discounted Gross Profit == $36.50', 36.50, sale1.discountedGrossProfit);
assert(sale1.profitDifference === -17.00, 'Sale: Profit Reduction == -$17.00', -17.00, sale1.profitDifference);
assert(sale1.volumeMultiplierRequired === 1.47, 'Sale: Volume Multiplier Required == 1.47x', 1.47, sale1.volumeMultiplierRequired);
assert(sale1.volumeLiftPercentRequired === 46.58, 'Sale: Volume Lift Percent Required == +46.58%', 46.58, sale1.volumeLiftPercentRequired);

// Test 37: Target Profit Scale Simulation
const targetProfitSim = simulateTargetProfitScale(5000, 55, 33.605, 15.50);
assert(targetProfitSim.isAchievable === true, 'Target Profit: Achievable with positive net/order', true, targetProfitSim.isAchievable);
assert(targetProfitSim.requiredOrders === 277, 'Target Profit: Required Orders == 277', 277, targetProfitSim.requiredOrders);
assert(targetProfitSim.requiredMonthlySpend === 4293.50, 'Target Profit: Required Monthly Spend == $4,293.50', 4293.50, targetProfitSim.requiredMonthlySpend);
assert(targetProfitSim.projectedGrossRevenue === 15235.00, 'Target Profit: Projected GMV == $15,235.00', 15235.00, targetProfitSim.projectedGrossRevenue);
assert(targetProfitSim.projectedNetProfit === 5015.09, 'Target Profit: Projected Net Profit == $5,015.09', 5015.09, targetProfitSim.projectedNetProfit);

// Loss or unachievable scenario:
const targetProfitLoss = simulateTargetProfitScale(5000, 55, 33.605, 38.00);
assert(targetProfitLoss.isAchievable === false, 'Target Profit: Unachievable with negative unit net profit', false, targetProfitLoss.isAchievable);
assert(targetProfitLoss.requiredOrders === 0, 'Target Profit: Zero orders for loss scenario', 0, targetProfitLoss.requiredOrders);

// Test 38: Average Order Value (AOV) & Cart Lift Engine
const aovTest = calculateAovMetrics({
  totalRevenue: 50000,
  totalOrders: 1000,
  grossMarginPercent: 65,
  targetAdSpendCpa: 22,
  freeShippingThreshold: 65,
  thresholdAdoptionPercent: 15,
  upsellPrice: 18,
  upsellTakeRatePercent: 20,
  upsellCogs: 4,
  bundlePrice: 85,
  bundleTakeRatePercent: 12,
});
assert(aovTest.baselineAov === 50.00, 'AOV: Baseline AOV == $50.00', 50.00, aovTest.baselineAov);
assert(aovTest.baselineGrossProfit === 32.50, 'AOV: Baseline Gross Profit == $32.50', 32.50, aovTest.baselineGrossProfit);
assert(aovTest.baselineNetContribution === 10.50, 'AOV: Baseline Net Contribution == $10.50', 10.50, aovTest.baselineNetContribution);
assert(aovTest.baselineBreakEvenRoas === 1.54, 'AOV: Baseline Break-Even ROAS == 1.54x', 1.54, aovTest.baselineBreakEvenRoas);
assert(aovTest.recommendedThreshold === 65.00, 'AOV: Recommended Threshold == $65.00', 65.00, aovTest.recommendedThreshold);
assert(aovTest.thresholdLiftPerOrder === 1.69, 'AOV: Threshold Lift Per Order == $1.69', 1.69, aovTest.thresholdLiftPerOrder);
assert(aovTest.upsellRevenuePerOrder === 3.60, 'AOV: Upsell Revenue Per Order == $3.60', 3.60, aovTest.upsellRevenuePerOrder);
assert(aovTest.upsellProfitPerOrder === 2.80, 'AOV: Upsell Profit Per Order == $2.80', 2.80, aovTest.upsellProfitPerOrder);
assert(aovTest.bundleIncrementalPerOrder === 4.20, 'AOV: Bundle Incremental Per Order == $4.20', 4.20, aovTest.bundleIncrementalPerOrder);
assert(aovTest.projectedAov === 59.49, 'AOV: Projected AOV == $59.49', 59.49, aovTest.projectedAov);
assert(aovTest.aovDollarLift === 9.49, 'AOV: AOV Dollar Lift == +$9.49', 9.49, aovTest.aovDollarLift);
assert(aovTest.aovPercentLift === 18.98, 'AOV: AOV Percent Lift == +18.98%', 18.98, aovTest.aovPercentLift);
assert(aovTest.projectedGrossRevenue === 59490.00, 'AOV: Projected Gross Revenue == $59,490.00', 59490.00, aovTest.projectedGrossRevenue);
assert(aovTest.incrementalRevenue === 9490.00, 'AOV: Incremental Revenue == +$9,490.00', 9490.00, aovTest.incrementalRevenue);
assert(aovTest.allowableCac === 28.63, 'AOV: Allowable CAC Expands to $28.63', 28.63, aovTest.allowableCac);
assert(aovTest.allowableCacExpansion === 6.63, 'AOV: Allowable CAC Expansion == +$6.63', 6.63, aovTest.allowableCacExpansion);
assert(aovTest.allowableCacLiftPercent === 30.14, 'AOV: Allowable CAC Lift Percent == +30.14%', 30.14, aovTest.allowableCacLiftPercent);

// Test 39: Reverse "Solve for Target Net Profit" Engine (TikTok Shop Scenario)
// Target: $15.00 cash profit per unit
// Inputs: referral 6%, affiliate 15%, processing 2.9% + $0.30, cogs $10, shipping $5, adSpend $12
const reverseTest = calculateReversePriceForTargetNetProfit(15.00, {
  price: 0,
  shippingCharged: 0,
  discount: 0,
  cogs: 10.0,
  shippingCost: 5.0,
  referralFeePercent: 6.0,
  listingFeeFixed: 0,
  processingFeePercent: 2.9,
  processingFeeFixed: 0.30,
  affiliatePercent: 15.0,
  offsiteAdsPercent: 0,
  surchargePercent: 0,
  refundRatePercent: 0,
  adSpendCpa: 12.0,
  additionalCostFixed: 0,
});

assert(reverseTest.isAchievable === true, 'Reverse Solve: Solvable scenario marked achievable', true, reverseTest.isAchievable);
assert(reverseTest.requiredRetailPrice === 55.58, 'Reverse Solve: Required Retail Price solves to $55.58', 55.58, reverseTest.requiredRetailPrice);
assert(reverseTest.actualNetProfit === 15.00, 'Reverse Solve: Verification achieves exact $15.00 net cash profit', 15.00, reverseTest.actualNetProfit);
assert(reverseTest.combinedFeeRatePercent === 23.90, 'Reverse Solve: Combined fee rate == 23.90%', 23.90, reverseTest.combinedFeeRatePercent);

// Test 40: Reverse Solve Impossible Fee Scenario (>100% combined fee)
const reverseImpossible = calculateReversePriceForTargetNetProfit(20.00, {
  price: 0,
  shippingCharged: 0,
  discount: 0,
  cogs: 10.0,
  shippingCost: 5.0,
  referralFeePercent: 50.0,
  listingFeeFixed: 0,
  processingFeePercent: 30.0,
  processingFeeFixed: 0,
  affiliatePercent: 25.0, // 50 + 30 + 25 = 105% fees
  offsiteAdsPercent: 0,
  surchargePercent: 0,
  refundRatePercent: 0,
  adSpendCpa: 5.0,
});
assert(reverseImpossible.isAchievable === false, 'Reverse Solve: >100% fee correctly flagged unachievable', false, reverseImpossible.isAchievable);

// ============================================================================
// 2026 HIGH-DEMAND, ULTRA-LOW-COMPETITION CALCULATOR SUITE TESTS
// ============================================================================

// 1. De Minimis & Section 301 Tariff Landed Cost Calculator
const deMinimisTest = calculateDeMinimisTariffMetrics({
  factoryCogs: 15.00,
  airShippingCost: 6.50,
  baseHtsDutyPercent: 16.5,
  section301DutyPercent: 7.5,
  postalEntryFee: 3.00,
  retailPrice: 45.00,
  oceanFreightPerUnit: 1.20,
  domestic3plFulfillment: 5.50,
});
assert(deMinimisTest.customsValue === 15.00, 'De Minimis: Customs Value FOB == $15.00', 15.00, deMinimisTest.customsValue);
assert(deMinimisTest.baseHtsDuty === 2.48, 'De Minimis: Base HTS 16.5% on $15 == $2.48', 2.48, deMinimisTest.baseHtsDuty);
assert(deMinimisTest.section301Duty === 1.13, 'De Minimis: Sec 301 7.5% on $15 == $1.13', 1.13, deMinimisTest.section301Duty);
assert(deMinimisTest.totalTariffDuty === 3.61, 'De Minimis: Total Tariff & Duties == $3.61', 3.61, deMinimisTest.totalTariffDuty);
assert(deMinimisTest.totalLandedCostAir === 28.11, 'De Minimis: Total Landed Air Cost == $28.11 (15 + 6.5 + 3.61 + 3)', 28.11, deMinimisTest.totalLandedCostAir);
assert(deMinimisTest.pre2026LandedCostAir === 21.50, 'De Minimis: Pre-2026 Duty-Free Cost == $21.50', 21.50, deMinimisTest.pre2026LandedCostAir);
assert(deMinimisTest.dutyCostIncreaseDollar === 6.61, 'De Minimis: Landed Cost Jump == +$6.61/unit', 6.61, deMinimisTest.dutyCostIncreaseDollar);
assert(deMinimisTest.bulkTotalLandedCost === 25.31, 'De Minimis: Bulk 3PL Ocean Landed Cost == $25.31 (15 + 1.2 + 3.61 + 5.5)', 25.31, deMinimisTest.bulkTotalLandedCost);
assert(deMinimisTest.costSavingsPerUnit3pl === 2.80, 'De Minimis: 3PL Ocean Saves $2.80/unit over direct air dropship', 2.80, deMinimisTest.costSavingsPerUnit3pl);
assert(deMinimisTest.recommendedFulfillmentStrategy === 'local-3pl', 'De Minimis: Recommends local-3pl strategy', 'local-3pl', deMinimisTest.recommendedFulfillmentStrategy);

// 2. TikTok Shop Affiliate Sample ROI & Ghosting Calculator
const ttSampleTest = calculateTikTokSampleRoiMetrics({
  sampleUnitCogs: 8.00,
  samplePostage: 4.50,
  samplesSent: 100,
  creatorPostRatePercent: 40,
  retailPrice: 35.00,
  unitCogs: 8.00,
  unitShipping: 4.50,
  tikTokShopFeePercent: 8.0,
  affiliateCommissionPercent: 15.0,
  expectedViewsPerVideo: 5000,
  videoConversionRatePercent: 0.15,
});
assert(ttSampleTest.totalSampleCostOutlay === 1250.00, 'TikTok Sample: 100 samples at $12.50 == $1,250 outlay', 1250.00, ttSampleTest.totalSampleCostOutlay);
assert(ttSampleTest.postedVideosCount === 40, 'TikTok Sample: 40% post rate == 40 videos posted', 40, ttSampleTest.postedVideosCount);
assert(ttSampleTest.ghostedCreatorsCount === 60, 'TikTok Sample: 60 creators ghosted', 60, ttSampleTest.ghostedCreatorsCount);
assert(ttSampleTest.effectiveCostPerPostedVideo === 31.25, 'TikTok Sample: Effective cost per video == $31.25 ($1250 / 40)', 31.25, ttSampleTest.effectiveCostPerPostedVideo);
assert(ttSampleTest.projectedTotalViews === 200000, 'TikTok Sample: 40 videos * 5k views == 200,000 views', 200000, ttSampleTest.projectedTotalViews);
assert(ttSampleTest.projectedOrders === 300, 'TikTok Sample: 200k views * 0.15% == 300 orders', 300, ttSampleTest.projectedOrders);
assert(ttSampleTest.projectedGmv === 10500.00, 'TikTok Sample: 300 * $35 == $10,500 GMV', 10500.00, ttSampleTest.projectedGmv);
assert(ttSampleTest.netCampaignProfit > 0, 'TikTok Sample: Net campaign profit is positive', true, ttSampleTest.netCampaignProfit > 0);
assert(ttSampleTest.campaignVerdict === 'profitable', 'TikTok Sample: Campaign verdict is profitable', 'profitable', ttSampleTest.campaignVerdict);

// 3. Polar.sh vs Lemon Squeezy vs Paddle MoR Comparator
const morTest = calculateMorComparisonMetrics({
  monthlyMrr: 10000.00,
  averageTicketPrice: 29.00,
  internationalCardPercent: 35,
  paypalCheckoutPercent: 20,
  monthlyPayoutsCount: 2,
});
assert(morTest.monthlyTransactions === 345, 'MoR: $10,000 / $29 == 345 txns', 345, morTest.monthlyTransactions);
assert(morTest.polar.totalFeesAmount === 538.00, 'MoR: Polar total fees == $538 ($400 + $138)', 538.00, morTest.polar.totalFeesAmount);
assert(morTest.lemonSqueezy.totalFeesAmount === 756.00, 'MoR: Lemon Squeezy total fees == $756 ($500 + $172.50 + $82.50 + $1)', 756.00, morTest.lemonSqueezy.totalFeesAmount);
assert(morTest.bestProvider === 'Polar.sh', 'MoR: Polar.sh is best provider for net take-home', 'Polar.sh', morTest.bestProvider);
assert(morTest.polarVsLemonAnnualSavings === 2616.00, 'MoR: Polar saves $2,616/year over Lemon Squeezy ($218/mo * 12)', 2616.00, morTest.polarVsLemonAnnualSavings);

// 4. Stan Store vs Beacons Break-Even Calculator
const stanTest = calculateStanVsBeaconsMetrics({
  monthlySalesRevenue: 1500.00,
  averageOrderValue: 35.00,
  stanTier: 'creator',
  beaconsTier: 'vip',
});
assert(stanTest.stanSubscriptionFee === 29.00, 'Stan vs Beacons: Stan Creator is $29/mo', 29.00, stanTest.stanSubscriptionFee);
assert(stanTest.beaconsSubscriptionFee === 10.00, 'Stan vs Beacons: Beacons VIP is $10/mo', 10.00, stanTest.beaconsSubscriptionFee);
assert(stanTest.beaconsPlatformTransactionFee === 135.00, 'Stan vs Beacons: 9% on $1,500 == $135.00', 135.00, stanTest.beaconsPlatformTransactionFee);
assert(stanTest.crossoverMonthlyRevenue === 211.11, 'Stan vs Beacons: Crossover point == $211.11/mo', 211.11, stanTest.crossoverMonthlyRevenue);
assert(stanTest.cheaperPlatform === 'stan', 'Stan vs Beacons: Stan is cheaper at $1,500/mo', 'stan', stanTest.cheaperPlatform);
assert(stanTest.monthlyDifference === 116.00, 'Stan vs Beacons: Stan saves $116.00/mo ($135 - $19)', 116.00, stanTest.monthlyDifference);

// 5. Skool vs Circle vs Kajabi Total Cost Calculator
const skoolTest = calculateSkoolVsKajabiMetrics({
  memberCount: 50,
  monthlyPricePerMember: 49.00,
  skoolPlan: 'hobby',
});
assert(skoolTest.monthlyMrr === 2450.00, 'Skool vs Kajabi: 50 * $49 == $2,450 MRR', 2450.00, skoolTest.monthlyMrr);
assert(skoolTest.skoolFixedFee === 9.00, 'Skool vs Kajabi: Skool Hobby fee == $9/mo', 9.00, skoolTest.skoolFixedFee);
assert(skoolTest.skoolTransactionFee === 245.00, 'Skool vs Kajabi: Skool Hobby 10% fee == $245.00', 245.00, skoolTest.skoolTransactionFee);
assert(skoolTest.skoolHobbyToProCrossoverMrr === 1267.61, 'Skool vs Kajabi: Hobby to Pro crossover == $1,267.61 MRR', 1267.61, skoolTest.skoolHobbyToProCrossoverMrr);

// 6. Amazon FBA 2026 Low-Inventory & Inbound Placement Calculator
const amazonFbaTest = calculateAmazonFbaLowInventoryMetrics({
  monthlyUnitsSold: 500,
  sizeTier: 'large_standard_under_3lb',
  daysOfSupplyBracket: 'under_14',
  inboundStrategy: 'minimal_single',
  productPrice: 29.99,
  standardFbaFee: 3.75,
});
assert(amazonFbaTest.lowInventoryFeePerUnit === 0.97, 'Amazon FBA: Low inventory penalty == $0.97/unit', 0.97, amazonFbaTest.lowInventoryFeePerUnit);
assert(amazonFbaTest.inboundPlacementFeePerUnit === 0.42, 'Amazon FBA: Inbound placement fee == $0.42/unit', 0.42, amazonFbaTest.inboundPlacementFeePerUnit);
assert(amazonFbaTest.totalNew2026FeesPerUnit === 1.39, 'Amazon FBA: Combined new 2026 fee drag == $1.39/unit', 1.39, amazonFbaTest.totalNew2026FeesPerUnit);
assert(amazonFbaTest.totalMonthly2026FeeDrag === 695.00, 'Amazon FBA: Monthly fee drag on 500 units == $695.00', 695.00, amazonFbaTest.totalMonthly2026FeeDrag);
assert(amazonFbaTest.isPenaltyExempt === false, 'Amazon FBA: Not exempt with under 14 days supply', false, amazonFbaTest.isPenaltyExempt);

// 7. Temu Local Seller Profit & VAT Calculator
const temuTest = calculateTemuLocalSellerMetrics({
  region: 'UK',
  sellingPrice: 22.00,
  factoryCogs: 5.00,
  bulkFreightPerUnit: 1.20,
  dutyRatePercent: 6.5,
  isUkVatRegistered: false,
  domesticFulfillmentCost: 3.50,
  temuCommissionPercent: 5.0,
  amazonPriceCeiling: 28.00,
});
assert(temuTest.importDutyAmount === 0.33, 'Temu Local: 6.5% duty on £5 == £0.33', 0.33, temuTest.importDutyAmount);
assert(temuTest.landedCostToWarehouse === 6.53, 'Temu Local: Landed cost to UK warehouse == £6.53', 6.53, temuTest.landedCostToWarehouse);
assert(temuTest.ukVatAmount === 1.31, 'Temu Local: 20% UK import VAT == £1.31', 1.31, temuTest.ukVatAmount);
assert(temuTest.temuPlatformFee === 1.10, 'Temu Local: 5% platform fee on £22 == £1.10', 1.10, temuTest.temuPlatformFee);
assert(temuTest.netProfitPerUnit === 9.56, 'Temu Local: Net profit per unit == £9.56 (£22 - 6.53 - 1.31 - 3.50 - 1.10)', 9.56, temuTest.netProfitPerUnit);
assert(temuTest.netMarginPercent === 43.45, 'Temu Local: Net margin == 43.45%', 43.45, temuTest.netMarginPercent);

// 8. Whatnot Live Stream Break-Even & Category Fee Calculator
const whatnotTest = calculateWhatnotFeeMetrics({
  category: 'standard',
  sellingPrice: 40.00,
  itemCogs: 15.00,
  shippingMode: 'buyer_paid',
  sellerShippingCost: 0,
  giveawaysCount: 3,
  giveawayItemCost: 5.00,
  giveawayShippingCost: 4.00,
  totalLotsSoldInStream: 25,
});
assert(whatnotTest.commissionPercent === 8.0, 'Whatnot: Standard category commission == 8.0%', 8.0, whatnotTest.commissionPercent);
assert(whatnotTest.commissionFee === 3.20, 'Whatnot: 8% on $40 == $3.20', 3.20, whatnotTest.commissionFee);
assert(whatnotTest.paymentProcessingFee === 1.46, 'Whatnot: 2.9% + $0.30 on $40 == $1.46', 1.46, whatnotTest.paymentProcessingFee);
assert(whatnotTest.totalWhatnotFees === 4.66, 'Whatnot: Total fees == $4.66', 4.66, whatnotTest.totalWhatnotFees);
assert(whatnotTest.giveawayTotalCost === 27.00, 'Whatnot: 3 giveaways * ($5 + $4) == $27.00', 27.00, whatnotTest.giveawayTotalCost);
assert(whatnotTest.giveawayCostPerSale === 1.08, 'Whatnot: Giveaway drag per sale == $1.08 ($27 / 25)', 1.08, whatnotTest.giveawayCostPerSale);
assert(whatnotTest.finalNetProfitPerItem === 19.26, 'Whatnot: Net profit per item == $19.26 ($40 - 15 - 4.66 - 1.08)', 19.26, whatnotTest.finalNetProfitPerItem);
assert(whatnotTest.finalNetMarginPercent === 48.15, 'Whatnot: Net margin == 48.15%', 48.15, whatnotTest.finalNetMarginPercent);
assert(whatnotTest.breakEvenAuctionStartBid === 18.38, 'Whatnot: Break-even auction start bid == $18.38', 18.38, whatnotTest.breakEvenAuctionStartBid);


// =========================================================================
// 2026 FLAGSHIP CALCULATION ENGINE VERIFICATION
// =========================================================================
import {
  calculateCodRtoMetrics,
  calculateTikTokGmvMaxVsMetaMetrics,
  calculateWcagApcaContrastMetrics,
  calculateShortsTikTokRpmMetrics,
  calculateUnitEconomicsWaterfallMetrics,
  calculateEtsyFeeMetrics,
  solveEtsyPriceForTargetProfit,
  calculateShopifyFeeMetrics,
  solveShopifyPriceForTargetProfit,
} from '../src/utils/calculatorMath.js';

console.log('\n--- VERIFYING 2026 FLAGSHIP WORKBENCH MATH ENGINES ---');

// 1. COD & RTO Profit Simulator Test
const codTest = calculateCodRtoMetrics({
  totalOrders: 1000,
  sellingPrice: 45.00,
  cogs: 12.00,
  prepaidSharePercent: 30, // 300 prepaid, 700 COD
  codDeliverySuccessPercent: 75, // 525 delivered, 175 RTO
  prepaidDeliverySuccessPercent: 96, // 288 delivered, 12 returned
  forwardShippingCost: 4.50,
  reverseShippingCost: 3.50,
  codFeePercent: 1.5,
  codFeeFixed: 0.50,
  gatewayFeePercent: 2.5,
  gatewayFeeFixed: 0.30,
  damageRatePercent: 10,
  adSpendPerOrder: 14.00,
});

assert(codTest.totalDeliveredOrders === 813, 'COD Test: Total delivered orders == 813');
assert(codTest.totalRtoOrders === 187, 'COD Test: Total RTO orders == 187');
assert(codTest.deliveredRevenue === 36585.00, 'COD Test: Delivered revenue == $36,585.00');
assert(codTest.lostRtoRevenue === 8415.00, 'COD Test: Lost RTO revenue == $8,415.00');
assert(codTest.forwardShippingTotal === 4500.00, 'COD Test: Forward shipping total == $4,500.00');
assert(codTest.returnShippingTotal === 654.50, 'COD Test: Return shipping total == $654.50');
assert(codTest.totalAdSpend === 14000.00, 'COD Test: Total ad spend == $14,000.00');
assert(codTest.realizedRoas === 2.61, 'COD Test: Realized ROAS == 2.61x');
assert(codTest.phantomRoas === 3.21, 'COD Test: Phantom ROAS == 3.21x');
assert(codTest.netProfit > 0, 'COD Test: Campaign is cash accretive');

// 2. TikTok GMV Max vs Meta Ads Test
const gmvTest = calculateTikTokGmvMaxVsMetaMetrics({
  adBudget: 10000,
  aov: 48.00,
  cogs: 12.00,
  metaCpm: 18.50,
  metaCtr: 1.6,
  metaCvr: 2.8,
  metaGatewayPercent: 2.9,
  metaGatewayFixed: 0.30,
  tiktokCpm: 12.00,
  tiktokCtr: 2.1,
  tiktokShopCvr: 4.2,
  tiktokPlatformPercent: 8.0,
  tiktokAffiliatePercent: 12.0,
  freeSamplesCount: 30,
  sampleShippingCost: 5.00,
  promoSubsidyPerUnit: 1.50,
});

assert(gmvTest.meta.impressions === 540541, 'GMV Test: Meta impressions == 540,541');
assert(gmvTest.meta.clicks === 8649, 'GMV Test: Meta clicks == 8,649');
assert(gmvTest.meta.orders === 242, 'GMV Test: Meta orders == 242');
assert(gmvTest.tiktok.impressions === 833333, 'GMV Test: TikTok impressions == 833,333');
assert(gmvTest.tiktok.clicks === 17500, 'GMV Test: TikTok clicks == 17,500');
assert(gmvTest.tiktok.orders === 735, 'GMV Test: TikTok orders == 735');
assert(gmvTest.winner === 'tiktok', 'GMV Test: TikTok Shop GMV Max wins on lower CPM & native CVR');

// 3. WCAG & APCA Contrast Test
const wcagBlackOnWhite = calculateWcagApcaContrastMetrics('#000000', '#FFFFFF');
assert(wcagBlackOnWhite.contrastRatio === 21.00, 'WCAG Test: Black on white contrast == 21.00:1');
assert(wcagBlackOnWhite.wcagAaNormal === true, 'WCAG Test: Black on white passes AA Normal');
assert(wcagBlackOnWhite.wcagAaaNormal === true, 'WCAG Test: Black on white passes AAA Normal');

const wcagGrayOnWhite = calculateWcagApcaContrastMetrics('#475569', '#FFFFFF');
assert(wcagGrayOnWhite.contrastRatio >= 7.0, 'WCAG Test: Slate 600 on white passes AAA (>= 7.0:1)');
assert(wcagGrayOnWhite.wcagAaNormal === true, 'WCAG Test: Slate 600 on white passes AA');

const wcagFailTest = calculateWcagApcaContrastMetrics('#94A3B8', '#FFFFFF');
assert(wcagFailTest.wcagAaNormal === false, 'WCAG Test: Light gray fails AA Normal (< 4.5:1)');

// 4. YouTube Shorts vs TikTok RPM Test
const rpmTest = calculateShortsTikTokRpmMetrics({
  monthlyViews: 2500000,
  tier1Percent: 65,
  videoLengthMode: 'over60s',
  qualifiedViewsPercent: 60,
  watchTimePercent: 75,
  searchMultiplierPercent: 25,
  sponsorshipsMonthly: 2000,
  affiliateMonthly: 800,
});

assert(rpmTest.qualifiedViews === 1500000, 'RPM Test: Qualified views == 1,500,000');
assert(rpmTest.tiktokRpm > rpmTest.shortsRpm, 'RPM Test: TikTok 60s+ RPM higher than Shorts RPM');
assert(rpmTest.tiktokRewardsEarnings > rpmTest.shortsEarnings, 'RPM Test: TikTok rewards earnings higher than Shorts pool');
assert(rpmTest.earningsMultiplier > 1.0, 'RPM Test: Earnings multiplier > 1.0x');

// 5. Unit Economics Waterfall Test
const waterfallTest = calculateUnitEconomicsWaterfallMetrics({
  grossSales: 85.00,
  discountPercent: 10,
  cogs: 18.00,
  fulfillmentCost: 6.50,
  gatewayFeePercent: 2.9,
  gatewayFeeFixed: 0.30,
  adSpendCpa: 32.00,
  returnRatePercent: 8,
  operatingOverhead: 7.00,
});

assert(waterfallTest.discountAmount === 8.50, 'Waterfall: Discount == $8.50');
assert(waterfallTest.netSales === 76.50, 'Waterfall: Net sales == $76.50');
assert(waterfallTest.cogsAmount === 18.00, 'Waterfall: COGS == $18.00');
assert(waterfallTest.grossProfit === 58.50, 'Waterfall: Gross profit == $58.50');
assert(waterfallTest.postFulfillmentProfit === 52.00, 'Waterfall: Post-fulfillment == $52.00');
assert(waterfallTest.waterfallSteps.length === 9, 'Waterfall: Generates 9 discrete P&L stages');



// --- VERIFYING WAVE 2 GSC-DRIVEN LONG-TAIL MATH ENGINES ---

// 1. Dropshipping Break-Even ROAS Test
const dropRoas = calculateDropshippingBreakEvenRoas(45.00, 14.00, 6.50, 2.9, 0.30, 5.0, 15.00);
assert(dropRoas.grossRevenue === 45.00, "Drop ROAS: Gross Revenue == $45.00");
assert(dropRoas.gatewayFee === 1.61, "Drop ROAS: Gateway Fee (2.9% + $0.30) == $1.61");
assert(dropRoas.refundLoss === 2.25, "Drop ROAS: 5% Refund Loss == $2.25");
assert(dropRoas.totalCostBeforeAds === 24.36, "Drop ROAS: Total Cost Before Ads == $24.36");
assert(dropRoas.netContributionBeforeAds === 20.64, "Drop ROAS: Net Contribution Before Ads == $20.64");
assert(dropRoas.breakEvenRoas === 2.18, "Drop ROAS: Break-Even ROAS (45 / 20.64) == 2.18x");
assert(dropRoas.maxCpaFloor === 20.64, "Drop ROAS: Max CPA floor == $20.64");
assert(dropRoas.currentNetProfit === 5.64, "Drop ROAS: Net profit @ $15 CPA == $5.64");
assert(dropRoas.currentNetMarginPercent === 12.53, "Drop ROAS: Net margin % == 12.53%");

// 2. Target ROAS & POAS Test
const targetRoas = calculateTargetRoasPoasMetrics(75.00, 18.00, 7.50, 20, 22.00);
assert(targetRoas.targetAov === 75.00, "Target ROAS: AOV == $75.00");
assert(targetRoas.targetNetMarginDollar === 15.00, "Target ROAS: 20% target margin == $15.00");
assert(targetRoas.maxAllowableAdSpend === 34.50, "Target ROAS: Max allowable ad spend == $34.50");
assert(targetRoas.targetRoasBidCap === 2.17, "Target ROAS: Required Target ROAS bid cap == 2.17x");
assert(targetRoas.grossProfitBeforeAds === 49.50, "Target ROAS: Gross profit before ads == $49.50");
assert(targetRoas.breakEvenRoasFloor === 1.52, "Target ROAS: Break-even ROAS floor == 1.52x");
assert(targetRoas.realizedPoas === 2.25, "Target ROAS: Realized POAS (49.50 / 22) == 2.25x");

// 3. TikTok UK VAT Profit Test
const ukVat = calculateTikTokUkVatProfit(36.00, 9.50, 2.50, true, 9.0, 10.0);
assert(ukVat.retailPriceIncVat === 36.00, "TikTok UK VAT: Retail Price == £36.00");
assert(ukVat.outputVat === 6.00, "TikTok UK VAT: 20% Standard Output VAT == £6.00");
assert(ukVat.netRevenueExVat === 30.00, "TikTok UK VAT: Net Revenue Ex VAT == £30.00");
assert(ukVat.tiktokReferralFee === 3.24, "TikTok UK VAT: 9% Referral Fee == £3.24");
assert(ukVat.tiktokAffiliateFee === 3.60, "TikTok UK VAT: 10% Affiliate Commission == £3.60");
assert(ukVat.totalMarketplaceFees === 6.84, "TikTok UK VAT: Combined Marketplace Cuts == £6.84");
assert(ukVat.totalLandedCost === 12.00, "TikTok UK VAT: Total Landed COGS + Shipping == £12.00");
assert(ukVat.netProfit === 11.16, "TikTok UK VAT: Net Profit == £11.16");
assert(ukVat.netMarginPercent === 31.00, "TikTok UK VAT: Net Margin == 31.00%");

// 4. Dropshipping Markup & Pricing Test
const markup = calculateDropshippingMarkupPrice(12.50, 25, 18.00, 2.9, 0.30);
assert(markup.targetSellingPrice === 42.72, "Dropshipping Markup: Recommended Target Price == $42.72");
assert(markup.compareAtAnchorPrice === 68.35, "Dropshipping Markup: Perceived Anchor Price == $68.35");
assert(markup.markupMultiple === 3.42, "Dropshipping Markup: Markup Multiple == 3.42x");
assert(markup.netProfitDollars === 10.68, "Dropshipping Markup: Net Profit Dollars @ 25% == $10.68");
assert(markup.breakEvenFloorPrice === 31.72, "Dropshipping Markup: Break-Even Floor Price == $31.72");

// 5. TikTok Average Views Test
const avgViews = calculateTikTokAverageViews([1200, 2500, 1800, 15000, 3100, 2900, 4200], 1850);
assert(avgViews.meanViews === 4386, "TikTok Avg Views: Mean Views == 4,386");
assert(avgViews.medianViews === 2900, "TikTok Avg Views: Median Views == 2,900");
assert(avgViews.viralOutlierMultiplier === 5.17, "TikTok Avg Views: Outlier Multiplier == 5.17x");
assert(avgViews.averageEngagementRatePercent === 6.03, "TikTok Avg Views: Weighted ER == 6.03%");

// 6. YouTube Shorts Retention Test
const shorts = calculateShortsRetentionMetrics(50000, 76.5, 115.0, 3200, 240, 480);
assert(shorts.algorithmVerdict === "Strong Viral Loop", "Shorts Retention: Verdict == Strong Viral Loop (>72%)");
assert(shorts.totalEngagements === 3920, "Shorts Retention: Total Engagements == 3,920");
assert(shorts.engagementsPer1kViews === 78.4, "Shorts Retention: Engagements per 1k == 78.4");
assert(shorts.retentionScore === 91.9, "Shorts Retention: Retention Score == 91.9");

// 17. Flagship 2026 Etsy Seller Fee & Profit Calculator
const etsyStd = calculateEtsyFeeMetrics({
  region: 'US',
  itemPrice: 45,
  shippingCharged: 5,
  giftWrapCharged: 0,
  discountPercent: 0,
  quantity: 1,
  isDigitalItem: false,
  unitMaterialCost: 12,
  laborMinutesPerUnit: 0,
  hourlyLaborRate: 0,
  sellerShippingCost: 4.5,
  offsiteAdsTier: 'none',
  etsyAdsSpendPerOrder: 8,
  currencyConversionEnabled: false,
  etsyPlusEnabled: false,
});
assert(etsyStd.grossBuyerCheckout === 50, "Etsy US Standard: Gross Buyer Checkout == $50.00");
assert(etsyStd.listingFeeTotal === 0.20, "Etsy US Standard: Listing Fee == $0.20");
assert(etsyStd.transactionFeeTotal === 3.25, "Etsy US Standard: 6.5% Transaction Fee == $3.25");
assert(etsyStd.transactionFeeOnItem === 2.92 && etsyStd.transactionFeeOnShipping === 0.33, "Etsy US Standard: Item ($2.92) + Ship ($0.33) Tx Fee == $3.25");
assert(etsyStd.processingFeeTotal === 1.75, "Etsy US Standard: US Payments Processing (3% + $0.25) == $1.75");
assert(etsyStd.totalEtsyFees === 5.20, "Etsy US Standard: Total Etsy Fees == $5.20");
assert(etsyStd.profitBeforeAds === 28.30, "Etsy US Standard: Profit Before Ads == $28.30");
assert(etsyStd.netProfit === 20.30, "Etsy US Standard: Net Profit After $8 Ads == $20.30");

const etsyCap = calculateEtsyFeeMetrics({
  region: 'US',
  itemPrice: 1000,
  shippingCharged: 0,
  quantity: 1,
  offsiteAdsTier: 'mandatory_12',
  unitMaterialCost: 300,
});
assert(etsyCap.offsiteAdsCapApplied === true, "Etsy Offsite Ads: $100 cap triggered on $1,000 order @ 12%");
assert(etsyCap.offsiteAdsFeeTotal === 100, "Etsy Offsite Ads: Fee capped at $100.00 (not $120.00)");

const etsyQty3 = calculateEtsyFeeMetrics({
  region: 'US',
  itemPrice: 25,
  shippingCharged: 0,
  quantity: 3,
  unitMaterialCost: 8,
});
assert(etsyQty3.listingFeeTotal === 0.60, "Etsy Multi-Quantity (3x): Auto-Renew Listing Fee == $0.60");

const etsyUk = calculateEtsyFeeMetrics({
  region: 'UK',
  itemPrice: 40,
  shippingCharged: 5,
  quantity: 1,
  unitMaterialCost: 10,
});
assert(etsyUk.appliedRates.regulatoryFeePct === 0.48, "Etsy UK Region: Regulatory Operating Fee Rate == 0.48%");
assert(etsyUk.regulatoryFeeTotal === 0.22, "Etsy UK Region: Regulatory Operating Fee on £45 == £0.22");

const etsyCa = calculateEtsyFeeMetrics({
  region: 'CA',
  itemPrice: 45,
  shippingCharged: 5,
  quantity: 1,
  unitMaterialCost: 10,
});
assert(etsyCa.appliedRates.regulatoryFeePct === 0.50, "Etsy CA Region: Regulatory Operating Fee Rate == 0.50%");
assert(etsyCa.regulatoryFeeTotal === 0.25, "Etsy CA Region: Regulatory Operating Fee on CA$50 == CA$0.25");

const etsyEu = calculateEtsyFeeMetrics({
  region: 'EU',
  itemPrice: 45,
  shippingCharged: 5,
  quantity: 1,
  unitMaterialCost: 10,
});
assert(etsyEu.appliedRates.regulatoryFeePct === 1.14, "Etsy EU Region (France Default): Regulatory Operating Fee Rate == 1.14%");
assert(etsyEu.regulatoryFeeTotal === 0.57, "Etsy EU Region: Regulatory Operating Fee on €50 == €0.57");

const etsyReverse = solveEtsyPriceForTargetProfit(20, {
  region: 'US',
  itemPrice: 45,
  shippingCharged: 5,
  quantity: 1,
  unitMaterialCost: 12,
  sellerShippingCost: 4.5,
  etsyAdsSpendPerOrder: 8,
});
assert(etsyReverse.isAchievable === true, "Etsy Reverse Pricing: Target $20 Net Profit achievable");
assert(Math.abs(etsyReverse.resultingMetrics.netProfit - 20) <= 0.02, "Etsy Reverse Pricing: Solved price yields $20.00 (+/- $0.02) net profit");

// 18. Flagship 2026 Shopify Fee & Plan Upgrade Calculator
const shopifyBasic = calculateShopifyFeeMetrics({
  planId: 'basic',
  billingCycle: 'monthly',
  gatewayMode: 'shopify_payments',
  itemPrice: 65,
  shippingCharged: 0,
  discountPercent: 0,
  cogs: 18,
  sellerShippingCost: 6,
  adSpendCpa: 16,
  refundRatePercent: 1.5,
  monthlyOrders: 200,
  monthlyAppsCost: 0,
  isInternationalCard: false,
  isCurrencyConversion: false,
});
assert(shopifyBasic.grossOrderTotal === 65, "Shopify Basic: Gross Order == $65.00");
assert(shopifyBasic.cardProcessingFee === 2.18, "Shopify Basic: Card Processing (2.9% + $0.30) == $2.18");
assert(shopifyBasic.thirdPartyPenaltyFee === 0, "Shopify Basic: 0% 3rd-party surcharge with Shopify Payments");
assert(shopifyBasic.profitBeforeAdsAndSaas === 37.84, "Shopify Basic: Pre-ad Unit Profit == $37.84");
assert(shopifyBasic.netProfitPerOrder === 21.64, "Shopify Basic: Net Profit/Order incl. amortized SaaS == $21.64");
assert(shopifyBasic.planComparison[1].upgradeBreakEvenGmv === 33000, "Shopify Basic -> Grow (Monthly): Upgrade Break-Even GMV == $33,000/mo");
assert(shopifyBasic.planComparison[2].upgradeBreakEvenGmv === 147000, "Shopify Grow -> Advanced (Monthly): Upgrade Break-Even GMV == $147,000/mo");
assert(shopifyBasic.planComparison[3].upgradeBreakEvenGmv === 760400, "Shopify Advanced -> Plus (Monthly): Upgrade Break-Even GMV == $760,400/mo");

const shopifyAnnual = calculateShopifyFeeMetrics({
  planId: 'basic',
  billingCycle: 'annual',
  gatewayMode: 'shopify_payments',
  pricingRegion: 'us_standard',
  itemPrice: 100,
  shippingCharged: 0,
  discountPercent: 0,
  cogs: 25,
  sellerShippingCost: 7,
  adSpendCpa: 20,
  refundRatePercent: 1.5,
  monthlyOrders: 300,
  monthlyAppsCost: 50,
  isInternationalCard: false,
  isCurrencyConversion: false,
});
assert(shopifyAnnual.planComparison[1].upgradeBreakEvenGmv === 25000, "Shopify Basic -> Grow (Annual): Upgrade Break-Even GMV == $25,000/mo");
assert(shopifyAnnual.recommendedPlanId === 'grow', "Shopify $30k/mo GMV (Annual): Optimal Plan == Grow");

const shopifyScale = calculateShopifyFeeMetrics({
  planId: 'basic',
  billingCycle: 'monthly',
  gatewayMode: 'shopify_payments',
  pricingRegion: 'us_standard',
  itemPrice: 100,
  shippingCharged: 0,
  discountPercent: 0,
  cogs: 25,
  sellerShippingCost: 7,
  adSpendCpa: 20,
  refundRatePercent: 1.5,
  monthlyOrders: 400,
  monthlyAppsCost: 50,
  isInternationalCard: false,
  isCurrencyConversion: false,
});
assert(shopifyScale.recommendedPlanId === 'grow', "Shopify $40k/mo GMV (Monthly): Optimal Plan == Grow");

const shopify3p = calculateShopifyFeeMetrics({
  planId: 'basic',
  billingCycle: 'monthly',
  gatewayMode: 'external_stripe',
  pricingRegion: 'us_standard',
  itemPrice: 100,
  shippingCharged: 0,
  discountPercent: 0,
  cogs: 30,
  sellerShippingCost: 5,
  adSpendCpa: 15,
  refundRatePercent: 0,
  monthlyOrders: 100,
  monthlyAppsCost: 0,
  isInternationalCard: true,
  isCurrencyConversion: true,
});
assert(shopify3p.thirdPartyPenaltyFee === 2.00, "Shopify 3rd-Party Gateway (Basic): 2.0% penalty == $2.00");
assert(shopify3p.internationalCardFee === 1.00 && shopify3p.currencyConversionFee === 1.50, "Shopify US Cross-Border: +1.0% Intl ($1.00) + 1.5% gross FX ($1.50)");
assert(shopify3p.totalTransactionFeesPerOrder === 7.70, "Shopify US 3P + Intl + FX Total Processing == $7.70");

const shopify3pIntl = calculateShopifyFeeMetrics({
  planId: 'basic',
  billingCycle: 'monthly',
  gatewayMode: 'external_stripe',
  pricingRegion: 'international',
  itemPrice: 100,
  shippingCharged: 0,
  discountPercent: 0,
  cogs: 30,
  sellerShippingCost: 5,
  adSpendCpa: 15,
  refundRatePercent: 0,
  monthlyOrders: 100,
  monthlyAppsCost: 0,
  isInternationalCard: true,
  isCurrencyConversion: true,
});
assert(shopify3pIntl.currencyConversionFee === 2.00, "Shopify Non-US Store FX: 2.0% gross FX == $2.00");
assert(shopify3pIntl.totalTransactionFeesPerOrder === 8.20, "Shopify Non-US 3P + Intl + FX Total Processing == $8.20");

const shopifyReverse = solveShopifyPriceForTargetProfit(25, {
  planId: 'basic',
  billingCycle: 'monthly',
  gatewayMode: 'shopify_payments',
  itemPrice: 65,
  shippingCharged: 0,
  discountPercent: 0,
  cogs: 18,
  sellerShippingCost: 6,
  adSpendCpa: 16,
  refundRatePercent: 1.5,
  monthlyOrders: 200,
  monthlyAppsCost: 0,
  isInternationalCard: false,
  isCurrencyConversion: false,
});
assert(shopifyReverse.isAchievable === true, "Shopify Reverse Pricing: Target $25 Net Profit achievable");
assert(Math.abs(shopifyReverse.resultingMetrics.netProfitPerOrder - 25) <= 0.02, "Shopify Reverse Pricing: Solved price yields $25.00 (+/- $0.02) net profit");

// Test: 2026 MoR Migration Comparison (Stripe Direct vs Stripe Managed Payments vs Polar.sh vs Lemon Squeezy)
const mor10k = calculateMorMigrationComparison({
  productPrice: 50,
  monthlyOrders: 200,
  intlPercent: 30,
  monthlyTaxSoftwareCpa: 250,
  enableStripeTax: true,
  polarPlan: 'auto',
});
assert(mor10k.gross === 10000.00, "MoR $10k MRR: Gross GMV == $10,000.00", 10000, mor10k.gross);
assert(mor10k.stripeCardFees === 395.00, "MoR $10k MRR: Stripe Card Fees == $395.00", 395, mor10k.stripeCardFees);
assert(mor10k.stripeDirectTotalCost === 695.00, "MoR $10k MRR: Stripe Direct Total == $695.00", 695, mor10k.stripeDirectTotalCost);
assert(mor10k.stripeDirectNet === 9305.00, "MoR $10k MRR: Stripe Direct Net == $9,305.00", 9305, mor10k.stripeDirectNet);
assert(mor10k.polarSelected.id === 'pro', "MoR $10k MRR: Polar Auto selects Pro ($20/mo + 3.8% + $0.40)", 'pro', mor10k.polarSelected.id);
assert(mor10k.polarSelected.totalCost === 525.00, "MoR $10k MRR: Polar Pro Total == $525.00", 525, mor10k.polarSelected.totalCost);
assert(mor10k.polarSelected.netPayout === 9475.00, "MoR $10k MRR: Polar Pro Net == $9,475.00", 9475, mor10k.polarSelected.netPayout);
assert(mor10k.stripeManagedPromoFee === 545.00, "MoR $10k MRR: Stripe Managed Promo (1.5%) Total == $545.00", 545, mor10k.stripeManagedPromoFee);
assert(mor10k.stripeManagedPromoNet === 9455.00, "MoR $10k MRR: Stripe Managed Promo Net == $9,455.00", 9455, mor10k.stripeManagedPromoNet);
assert(mor10k.stripeManagedStdFee === 745.00, "MoR $10k MRR: Stripe Managed Standard (3.5%) Total == $745.00", 745, mor10k.stripeManagedStdFee);
assert(mor10k.lemonTotalCost === 645.00, "MoR $10k MRR: Lemon Squeezy Legacy Total == $645.00", 645, mor10k.lemonTotalCost);
assert(mor10k.gumroadTotalCost === 1450.00, "MoR $10k MRR: Gumroad Direct Total == $1,450.00", 1450, mor10k.gumroadTotalCost);

const morSmall = calculateMorMigrationComparison({
  productPrice: 25,
  monthlyOrders: 20,
  intlPercent: 0,
  monthlyTaxSoftwareCpa: 0,
  enableStripeTax: false,
  polarPlan: 'auto',
});
assert(morSmall.polarSelected.id === 'starter', "MoR $500 MRR: Polar Auto selects Starter ($0/mo + 5% + $0.50)", 'starter', morSmall.polarSelected.id);
assert(morSmall.polarSelected.totalCost === 35.00, "MoR $500 MRR: Polar Starter Total == $35.00 (beats Pro $47.00)", 35, morSmall.polarSelected.totalCost);

// Test: 2026 EU Customs Reform (€3 Duty + €2 Union Handling Fee + IOSS VAT)
const euDe1Line = calculateEuParcelDutyMetrics({
  intrinsicGoodsValue: 14,
  shippingCost: 6,
  distinctTariffLines: 1,
  euVatRatePercent: 19,
  isIossRegistered: true,
  carrierDduFee: 6.0,
  includeUnionHandlingFee: true,
  retailPriceIncVat: 45,
  productCogs: 14,
});
assert(euDe1Line.euFlatCustomsDuty === 3.00, "EU DE 1-Line: Flat Duty == €3.00", 3, euDe1Line.euFlatCustomsDuty);
assert(euDe1Line.euUnionHandlingFee === 2.00, "EU DE 1-Line: Union Handling Fee == €2.00", 2, euDe1Line.euUnionHandlingFee);
assert(euDe1Line.vatTaxableBase === 25.00, "EU DE 1-Line: VAT Taxable Base == €25.00", 25, euDe1Line.vatTaxableBase);
assert(euDe1Line.importVatAmount === 4.75, "EU DE 1-Line: 19% Import VAT == €4.75", 4.75, euDe1Line.importVatAmount);
assert(euDe1Line.totalLandedCost === 29.75, "EU DE 1-Line: Total Landed Cost == €29.75", 29.75, euDe1Line.totalLandedCost);
assert(euDe1Line.preReformLandedCost === 23.80, "EU DE 1-Line: Pre-Reform Landed Cost == €23.80", 23.8, euDe1Line.preReformLandedCost);
assert(euDe1Line.reformCostIncrease === 5.95, "EU DE 1-Line: Reform Cost Jump == +€5.95", 5.95, euDe1Line.reformCostIncrease);

const euDe3Lines = calculateEuParcelDutyMetrics({
  intrinsicGoodsValue: 30,
  shippingCost: 6,
  distinctTariffLines: 3,
  euVatRatePercent: 19,
  isIossRegistered: true,
  carrierDduFee: 6.0,
  includeUnionHandlingFee: true,
  retailPriceIncVat: 89,
  productCogs: 30,
});
assert(euDe3Lines.euFlatCustomsDuty === 9.00, "EU DE 3-Lines: Flat Duty == €9.00", 9, euDe3Lines.euFlatCustomsDuty);
assert(euDe3Lines.euUnionHandlingFee === 6.00, "EU DE 3-Lines: Union Handling Fee == €6.00", 6, euDe3Lines.euUnionHandlingFee);
assert(euDe3Lines.vatTaxableBase === 51.00, "EU DE 3-Lines: VAT Taxable Base == €51.00", 51, euDe3Lines.vatTaxableBase);
assert(euDe3Lines.importVatAmount === 9.69, "EU DE 3-Lines: 19% Import VAT == €9.69", 9.69, euDe3Lines.importVatAmount);
assert(euDe3Lines.totalLandedCost === 60.69, "EU DE 3-Lines: Total Landed Cost == €60.69", 60.69, euDe3Lines.totalLandedCost);
assert(euDe3Lines.reformCostIncrease === 17.85, "EU DE 3-Lines: Reform Cost Jump == +€17.85", 17.85, euDe3Lines.reformCostIncrease);
assert(euDe3Lines.nonRefundableReturnRisk === 6.00, "EU DE 3-Lines: Non-Refundable Return Risk == €6.00", 6, euDe3Lines.nonRefundableReturnRisk);

const euFrDdu = calculateEuParcelDutyMetrics({
  intrinsicGoodsValue: 20,
  shippingCost: 5,
  distinctTariffLines: 1,
  euVatRatePercent: 20,
  isIossRegistered: false,
  carrierDduFee: 5.0,
  includeUnionHandlingFee: true,
});
assert(euFrDdu.carrierDduBrokerageFee === 5.00, "EU FR DDU: Carrier Clearance Fee == €5.00", 5, euFrDdu.carrierDduBrokerageFee);
assert(euFrDdu.totalLandedCost === 41.00, "EU FR DDU: Total Landed Cost == €41.00", 41, euFrDdu.totalLandedCost);

const euOver150 = calculateEuParcelDutyMetrics({
  intrinsicGoodsValue: 200,
  shippingCost: 15,
  distinctTariffLines: 1,
  euVatRatePercent: 19,
  isIossRegistered: true,
  carrierDduFee: 6.0,
  includeUnionHandlingFee: true,
  over150TaricDutyPercent: 4.0,
});
assert(euOver150.isIossEligible === false, "EU >€150: IOSS Ineligible above €150", false, euOver150.isIossEligible);
assert(euOver150.euFlatCustomsDuty === 8.00, "EU >€150: Standard 4% TARIC Duty == €8.00", 8, euOver150.euFlatCustomsDuty);
assert(euOver150.euUnionHandlingFee === 2.00, "EU >€150: €2 Union Handling Fee still applies", 2, euOver150.euUnionHandlingFee);
assert(euOver150.carrierDduBrokerageFee === 6.00, "EU >€150: Carrier brokerage fee applied when >€150", 6, euOver150.carrierDduBrokerageFee);
assert(euOver150.totalLandedCost === 273.75, "EU >€150: Total Landed Cost == €273.75", 273.75, euOver150.totalLandedCost);

// 14. Amazon FBA 2026 3–20 lb, Bulky & Q4 Peak + 3.5% Fuel + 3PL Prep Tests
const fbaOver3lbUnder14 = calculateAmazonFbaLowInventoryMetrics({
  monthlyUnitsSold: 200,
  sizeTier: 'large_standard_over_3lb',
  daysOfSupplyBracket: 'under_14',
  inboundStrategy: 'amazon_optimized',
  productPrice: 55.00,
  standardFbaFee: 5.40,
});
assert(fbaOver3lbUnder14.lowInventoryFeePerUnit === 1.11, "Amazon FBA 3–20 lb (<14d): Low-inventory == $1.11/unit", 1.11, fbaOver3lbUnder14.lowInventoryFeePerUnit);

const fbaOver3lbMid = calculateAmazonFbaLowInventoryMetrics({
  monthlyUnitsSold: 200,
  sizeTier: 'large_standard_over_3lb',
  daysOfSupplyBracket: '14_to_20',
  inboundStrategy: 'amazon_optimized',
  productPrice: 55.00,
  standardFbaFee: 5.40,
});
assert(fbaOver3lbMid.lowInventoryFeePerUnit === 0.87, "Amazon FBA 3–20 lb (14–20d): Low-inventory == $0.87/unit", 0.87, fbaOver3lbMid.lowInventoryFeePerUnit);

const fbaOver3lbMinor = calculateAmazonFbaLowInventoryMetrics({
  monthlyUnitsSold: 200,
  sizeTier: 'large_standard_over_3lb',
  daysOfSupplyBracket: '21_to_27',
  inboundStrategy: 'amazon_optimized',
  productPrice: 55.00,
  standardFbaFee: 5.40,
});
assert(fbaOver3lbMinor.lowInventoryFeePerUnit === 0.47, "Amazon FBA 3–20 lb (21–27d): Low-inventory == $0.47/unit", 0.47, fbaOver3lbMinor.lowInventoryFeePerUnit);

const fbaBulkyUnder14 = calculateAmazonFbaLowInventoryMetrics({
  monthlyUnitsSold: 100,
  sizeTier: 'large_bulky',
  daysOfSupplyBracket: 'under_14',
  inboundStrategy: 'minimal_single',
  productPrice: 89.00,
  standardFbaFee: 9.50,
});
assert(fbaBulkyUnder14.lowInventoryFeePerUnit === 1.85, "Amazon FBA Bulky (<14d): Low-inventory == $1.85/unit", 1.85, fbaBulkyUnder14.lowInventoryFeePerUnit);
assert(fbaBulkyUnder14.avoidableSurchargesPerUnit === 4.01, "Amazon FBA Bulky (<14d + Single Split): Avoidable == $4.01/unit", 4.01, fbaBulkyUnder14.avoidableSurchargesPerUnit);

const fbaPeakFuelPrep = calculateAmazonFbaLowInventoryMetrics({
  monthlyUnitsSold: 500,
  sizeTier: 'large_standard_under_3lb',
  daysOfSupplyBracket: 'under_14',
  inboundStrategy: 'minimal_single',
  productPrice: 29.99,
  standardFbaFee: 3.75,
  includeFuelSurcharge: true,
  isHolidayPeak: true,
  thirdPartyPrepFeePerUnit: 0.50,
});
assert(fbaPeakFuelPrep.holidayPeakSurchargePerUnit === 0.32, "Amazon FBA Q4 Peak: Holiday peak delta == $0.32/unit", 0.32, fbaPeakFuelPrep.holidayPeakSurchargePerUnit);
assert(fbaPeakFuelPrep.effectiveFulfillmentBasePerUnit === 4.07, "Amazon FBA Q4 Peak: Effective fulfillment base == $4.07/unit", 4.07, fbaPeakFuelPrep.effectiveFulfillmentBasePerUnit);
assert(fbaPeakFuelPrep.fuelSurchargePerUnit === 0.14, "Amazon FBA Fuel: 3.5% fuel surcharge on $4.07 == $0.14/unit", 0.14, fbaPeakFuelPrep.fuelSurchargePerUnit);
assert(fbaPeakFuelPrep.avoidableSurchargesPerUnit === 1.39, "Amazon FBA: Avoidable surcharges == $1.39/unit", 1.39, fbaPeakFuelPrep.avoidableSurchargesPerUnit);
assert(fbaPeakFuelPrep.structuralSurchargesPerUnit === 0.96, "Amazon FBA: Structural 2026 surcharges == $0.96/unit", 0.96, fbaPeakFuelPrep.structuralSurchargesPerUnit);
assert(fbaPeakFuelPrep.totalNew2026FeesPerUnit === 2.35, "Amazon FBA: Combined 2026 fee drag == $2.35/unit", 2.35, fbaPeakFuelPrep.totalNew2026FeesPerUnit);
assert(fbaPeakFuelPrep.totalFbaFeesPerUnit === 6.10, "Amazon FBA: Total landed FBA fee == $6.10/unit", 6.10, fbaPeakFuelPrep.totalFbaFeesPerUnit);
assert(fbaPeakFuelPrep.monthlyAvoidableSurcharges === 695.00, "Amazon FBA: Monthly avoidable surcharges == $695.00", 695.00, fbaPeakFuelPrep.monthlyAvoidableSurcharges);
assert(fbaPeakFuelPrep.totalMonthly2026FeeDrag === 1175.00, "Amazon FBA: Total monthly 2026 fee drag == $1,175.00", 1175.00, fbaPeakFuelPrep.totalMonthly2026FeeDrag);

// 15. PayPal 2026 Commercial Merchant Fee & Reverse Invoice Tests
const ppStandard80 = calculatePaypalMerchantFees({
  mode: 'standard',
  amount: 80,
  channel: 'checkout_standard',
});
assert(ppStandard80.totalFees === 3.28, "PayPal $80 US Checkout: Total fee == $3.28", 3.28, ppStandard80.totalFees);
assert(ppStandard80.netDeposit === 76.72, "PayPal $80 US Checkout: Net deposit == $76.72", 76.72, ppStandard80.netDeposit);

const ppReverse500 = calculatePaypalMerchantFees({
  mode: 'reverse',
  targetNet: 500,
  channel: 'checkout_standard',
});
assert(ppReverse500.requiredGross === 518.59, "PayPal Reverse $500 Net: Required gross == $518.59", 518.59, ppReverse500.requiredGross);
assert(ppReverse500.totalFees === 18.59, "PayPal Reverse $500 Net: Fee recovered == $18.59", 18.59, ppReverse500.totalFees);
assert(ppReverse500.netDeposit === 500.00, "PayPal Reverse $500 Net: Net deposit == $500.00", 500.00, ppReverse500.netDeposit);

const ppIntlFx150 = calculatePaypalMerchantFees({
  mode: 'standard',
  amount: 150,
  channel: 'checkout_standard',
  isCrossBorder: true,
  isCurrencyConversion: true,
});
assert(ppIntlFx150.totalFees === 12.48, "PayPal $150 Intl + 3% FX: Total fee == $12.48", 12.48, ppIntlFx150.totalFees);
assert(ppIntlFx150.netDeposit === 137.52, "PayPal $150 Intl + 3% FX: Net deposit == $137.52", 137.52, ppIntlFx150.netDeposit);

const ppCrypto150 = calculatePaypalMerchantFees({
  mode: 'standard',
  amount: 150,
  channel: 'pay_with_crypto',
  isCrossBorder: true,
  isCurrencyConversion: true,
});
assert(ppCrypto150.crossBorderFee === 0, "PayPal Pay with Crypto: Cross-border surcharge waived == $0.00", 0, ppCrypto150.crossBorderFee);
assert(ppCrypto150.fxFee === 0, "PayPal Pay with Crypto: FX spread waived == $0.00", 0, ppCrypto150.fxFee);
assert(ppCrypto150.totalFees === 1.49, "PayPal Pay with Crypto $150: 0.99% fee == $1.49", 1.49, ppCrypto150.totalFees);
assert(ppCrypto150.netDeposit === 148.51, "PayPal Pay with Crypto $150: Net deposit == $148.51", 148.51, ppCrypto150.netDeposit);
assert(round2(ppIntlFx150.totalFees - ppCrypto150.totalFees) === 10.99, "PayPal Pay with Crypto saves $10.99 vs Cross-Border FX on $150", 10.99, round2(ppIntlFx150.totalFees - ppCrypto150.totalFees));

const ppPayLater120 = calculatePaypalMerchantFees({ mode: 'standard', amount: 120, channel: 'pay_later' });
assert(ppPayLater120.totalFees === 6.48, "PayPal Pay Later $120: 4.99% + $0.49 == $6.48", 6.48, ppPayLater120.totalFees);

const ppQr35 = calculatePaypalMerchantFees({ mode: 'standard', amount: 35, channel: 'qr_code' });
assert(ppQr35.totalFees === 0.89, "PayPal QR $35: 2.29% + $0.09 == $0.89", 0.89, ppQr35.totalFees);

const ppMicro6 = calculatePaypalMerchantFees({ mode: 'standard', amount: 6, channel: 'micropayments' });
assert(ppMicro6.totalFees === 0.39, "PayPal Micropayments $6: 4.99% + $0.09 == $0.39", 0.39, ppMicro6.totalFees);

const ppStdCards100 = calculatePaypalMerchantFees({ mode: 'standard', amount: 100, channel: 'standard_cards' });
assert(ppStdCards100.totalFees === 3.48, "PayPal Standard Cards $100: 2.99% + $0.49 == $3.48", 3.48, ppStdCards100.totalFees);

const ppInstantLowRev = calculatePaypalMerchantFees({
  mode: 'reverse',
  targetNet: 20,
  channel: 'checkout_standard',
  isInstantTransfer: true,
});
assert(ppInstantLowRev.requiredGross === 21.75, "PayPal Reverse $20 + Instant Min Cap ($0.50): Gross == $21.75", 21.75, ppInstantLowRev.requiredGross);
assert(ppInstantLowRev.instantTransferFee === 0.50, "PayPal Reverse $20 + Instant Min Cap: Instant fee == $0.50", 0.50, ppInstantLowRev.instantTransferFee);

const ppInstantMidRev = calculatePaypalMerchantFees({
  mode: 'reverse',
  targetNet: 200,
  channel: 'checkout_standard',
  isInstantTransfer: true,
});
assert(ppInstantMidRev.requiredGross === 210.90, "PayPal Reverse $200 + Instant (1.5%): Gross == $210.90", 210.90, ppInstantMidRev.requiredGross);

const ppInstantHighRev = calculatePaypalMerchantFees({
  mode: 'reverse',
  targetNet: 2000,
  channel: 'checkout_standard',
  isInstantTransfer: true,
});
assert(ppInstantHighRev.requiredGross === 2088.37, "PayPal Reverse $2000 + Instant Max Cap ($15): Gross == $2088.37", 2088.37, ppInstantHighRev.requiredGross);
assert(ppInstantHighRev.instantTransferFee === 15.00, "PayPal Reverse $2000 + Instant Max Cap: Instant fee == $15.00", 15.00, ppInstantHighRev.instantTransferFee);

// 22. 2026 Stripe US Merchant Fee & Reverse Invoice Suite
const stripeCard100 = calculateStripeMerchantFees({ mode: 'standard', amount: 100, rail: 'card_online' });
assert(stripeCard100.totalFees === 3.20, "Stripe Online Card $100: Total fee == $3.20", 3.20, stripeCard100.totalFees);
assert(stripeCard100.netDeposit === 96.80, "Stripe Online Card $100: Net deposit == $96.80", 96.80, stripeCard100.netDeposit);

const stripeManual100 = calculateStripeMerchantFees({ mode: 'standard', amount: 100, rail: 'card_manual' });
assert(stripeManual100.totalFees === 3.70, "Stripe Manual Keyed $100: 3.4% + $0.30 == $3.70", 3.70, stripeManual100.totalFees);
assert(stripeManual100.netDeposit === 96.30, "Stripe Manual Keyed $100: Net == $96.30", 96.30, stripeManual100.netDeposit);

const stripeTerminal60 = calculateStripeMerchantFees({ mode: 'standard', amount: 60, rail: 'terminal_in_person' });
assert(stripeTerminal60.totalFees === 1.67, "Stripe Terminal $60: 2.7% + $0.05 == $1.67", 1.67, stripeTerminal60.totalFees);
assert(stripeTerminal60.netDeposit === 58.33, "Stripe Terminal $60: Net == $58.33", 58.33, stripeTerminal60.netDeposit);

const stripeAch500 = calculateStripeMerchantFees({ mode: 'standard', amount: 500, rail: 'ach_direct_debit' });
assert(stripeAch500.totalFees === 4.00 && stripeAch500.achCapApplied === false, "Stripe ACH $500 (Uncapped): 0.8% == $4.00", 4.00, stripeAch500.totalFees);

const stripeAch2500 = calculateStripeMerchantFees({ mode: 'standard', amount: 2500, rail: 'ach_direct_debit' });
assert(stripeAch2500.totalFees === 5.00 && stripeAch2500.achCapApplied === true, "Stripe ACH $2,500 (Capped): $5.00 cap active", 5.00, stripeAch2500.totalFees);
assert(stripeAch2500.netDeposit === 2495.00, "Stripe ACH $2,500: Net == $2,495.00", 2495.00, stripeAch2500.netDeposit);

const stripeLink100 = calculateStripeMerchantFees({
  mode: 'standard',
  amount: 100,
  rail: 'link_instant_bank',
  isInternationalCard: true,
  isCurrencyConversion: true,
});
assert(stripeLink100.totalFees === 2.90 && stripeLink100.intlFee === 0 && stripeLink100.fxFee === 0, "Stripe Link Instant Bank $100: 2.6% + $0.30 == $2.90 (no card FX/intl)", 2.90, stripeLink100.totalFees);

const stripeSaasStack = calculateStripeMerchantFees({
  mode: 'standard',
  amount: 100,
  rail: 'card_online',
  isInternationalCard: true,
  isCurrencyConversion: true,
  enableBilling: true,
  enableTax: true,
  enableRadarTeams: true,
});
assert(stripeSaasStack.totalFees === 6.92, "Stripe Global SaaS $100 (Card+Intl+FX+Billing+Tax+Radar): Fee == $6.92", 6.92, stripeSaasStack.totalFees);
assert(stripeSaasStack.netDeposit === 93.08, "Stripe Global SaaS $100: Net == $93.08", 93.08, stripeSaasStack.netDeposit);

const stripeRevCard1000 = calculateStripeMerchantFees({ mode: 'reverse', targetNet: 1000, rail: 'card_online' });
assert(stripeRevCard1000.requiredGross === 1030.18 && stripeRevCard1000.totalFees === 30.18, "Stripe Reverse Card $1,000: Bill $1,030.18 (-$30.18)", 1030.18, stripeRevCard1000.requiredGross);

const stripeRevCard2500 = calculateStripeMerchantFees({ mode: 'reverse', targetNet: 2500, rail: 'card_online' });
assert(stripeRevCard2500.requiredGross === 2574.97 && stripeRevCard2500.savingsWithAch === 69.97, "Stripe Reverse Card $2,500: Bill $2,574.97 (ACH saves $69.97)", 2574.97, stripeRevCard2500.requiredGross);

const stripeRevAch500 = calculateStripeMerchantFees({ mode: 'reverse', targetNet: 500, rail: 'ach_direct_debit' });
assert(stripeRevAch500.requiredGross === 504.03 && stripeRevAch500.achCapApplied === false, "Stripe Reverse ACH $500 (Uncapped): Bill $504.03", 504.03, stripeRevAch500.requiredGross);

const stripeRevAch2500 = calculateStripeMerchantFees({ mode: 'reverse', targetNet: 2500, rail: 'ach_direct_debit' });
assert(stripeRevAch2500.requiredGross === 2505.00 && stripeRevAch2500.totalFees === 5.00 && stripeRevAch2500.achCapApplied === true, "Stripe Reverse ACH $2,500 (Capped): Bill $2,505.00 (-$5.00)", 2505.00, stripeRevAch2500.requiredGross);

const stripeRevInstantLow = calculateStripeMerchantFees({
  mode: 'reverse',
  targetNet: 20,
  rail: 'card_online',
  isInstantPayout: true,
});
assert(stripeRevInstantLow.requiredGross === 21.42 && stripeRevInstantLow.instantPayoutFee === 0.50, "Stripe Reverse $20 + Instant Min Floor ($0.50): Bill $21.42", 21.42, stripeRevInstantLow.requiredGross);

const stripeRevInstant1000 = calculateStripeMerchantFees({
  mode: 'reverse',
  targetNet: 1000,
  rail: 'card_online',
  isInstantPayout: true,
});
const stripeFwdRoundTrip = calculateStripeMerchantFees({
  mode: 'standard',
  amount: stripeRevInstant1000.requiredGross,
  rail: 'card_online',
  isInstantPayout: true,
});
assert(stripeRevInstant1000.netDeposit === 1000.00 && stripeRevInstant1000.instantPayoutFee > 0.50, "Stripe Reverse $1,000 + Instant (1.5%): Net == $1,000.00", 1000.00, stripeRevInstant1000.netDeposit);
assert(Math.abs(stripeFwdRoundTrip.netDeposit - 1000.00) <= 0.02, "Stripe Reverse $1,000 + Instant forward round-trip within $0.02", 1000.00, stripeFwdRoundTrip.netDeposit);

const stripeZero = calculateStripeMerchantFees({ mode: 'standard', amount: 0, rail: 'card_online' });
assert(stripeZero.gross === 0 && stripeZero.totalFees === 0, "Stripe $0 Boundary: 0 fees", 0, stripeZero.totalFees);

// 23. 2026 TikTok Shop US Fee & Refund Admin Suite
const ttUsStd = calculateTikTokUsProfit({
  price: 50,
  shippingCharged: 0,
  sellerDiscount: 0,
  platformDiscount: 0,
  cogs: 15,
  shippingCost: 5,
  referralFeePercent: 6.0,
  affiliatePercent: 10.0,
  adSpendCpa: 10,
  refundRatePercent: 0,
  includeRefundAdminFee: true,
});
assert(ttUsStd.referralFee === 3.00, "TikTok US $50 (6% std): Referral fee == $3.00", 3.00, ttUsStd.referralFee);
assert(ttUsStd.affiliateFee === 5.00, "TikTok US $50 (10% aff): Affiliate fee == $5.00", 5.00, ttUsStd.affiliateFee);
assert(ttUsStd.refundAdminFeePerReturnedUnit === 0.60, "TikTok US $50: 20% Refund Admin Fee == $0.60", 0.60, ttUsStd.refundAdminFeePerReturnedUnit);
assert(ttUsStd.totalPlatformFees === 8.00, "TikTok US $50 (0% ret): Total platform fees == $8.00", 8.00, ttUsStd.totalPlatformFees);
assert(ttUsStd.grossProfitBeforeAds === 22.00 && ttUsStd.breakEvenRoas === 2.27, "TikTok US $50: Pre-ad profit == $22.00 & BE ROAS == 2.27x", 22.00, ttUsStd.grossProfitBeforeAds);
assert(ttUsStd.netProfit === 12.00 && ttUsStd.netMarginPercent === 24.00 && ttUsStd.savingsVsLegacy8Pct === 1.00, "TikTok US $50: Net profit == $12.00 (24.00% margin, saves $1 vs 8%)", 12.00, ttUsStd.netProfit);

const ttUsShip = calculateTikTokUsProfit({
  price: 35,
  shippingCharged: 5,
  cogs: 8,
  shippingCost: 4.5,
  referralFeePercent: 6.0,
  affiliatePercent: 15.0,
  adSpendCpa: 0,
  refundRatePercent: 5,
  includeRefundAdminFee: true,
});
assert(ttUsShip.grossRevenue === 40.00 && ttUsShip.referralFee === 2.40, "TikTok US $35 + $5 Buyer Ship: Referral 6% applies to $40.00 == $2.40", 2.40, ttUsShip.referralFee);
assert(ttUsShip.affiliateFee === 5.25, "TikTok US $35 + $5 Buyer Ship: Affiliate 15% applies to $35 item only == $5.25", 5.25, ttUsShip.affiliateFee);
assert(ttUsShip.refundAdminFeePerReturnedUnit === 0.48 && ttUsShip.expectedRefundAdminDrag === 0.02, "TikTok US $35 + $5 Ship (5% ret): Refund admin $0.48/ret, drag $0.02", 0.02, ttUsShip.expectedRefundAdminDrag);
assert(ttUsShip.totalPlatformFees === 7.67 && ttUsShip.netProfit === 17.83, "TikTok US $35 + $5 Ship (5% ret): Fees == $7.67 & Net == $17.83", 17.83, ttUsShip.netProfit);

const ttUsCap = calculateTikTokUsProfit({
  price: 1200,
  referralFeePercent: 5.0,
  refundRatePercent: 10,
  includeRefundAdminFee: true,
});
assert(ttUsCap.referralFee === 60.00 && ttUsCap.refundAdminFeePerReturnedUnit === 5.00 && ttUsCap.refundAdminCapApplied === true && ttUsCap.expectedRefundAdminDrag === 0.50, "TikTok US $1,200 (5%): 20% Refund Admin Fee capped at $5.00/SKU ($0.50 @ 10% ret)", 5.00, ttUsCap.refundAdminFeePerReturnedUnit);

const ttUsLux = calculateTikTokUsProfit({
  price: 6000,
  referralFeePercent: 5.0,
  highValueThreshold: 4500,
  highValueExcessRatePercent: 2.9,
});
assert(ttUsLux.referralFee === 268.50 && ttUsLux.highValueTierApplied === true, "TikTok US $6,000 Luxury Tier (5% <= $4.5k, 2.9% excess): Referral == $268.50", 268.50, ttUsLux.referralFee);

const ttUsPromo = calculateTikTokUsProfit({
  price: 40,
  cogs: 10,
  shippingCost: 4,
  referralFeePercent: 3.0,
  affiliatePercent: 10.0,
  adSpendCpa: 6,
});
assert(ttUsPromo.referralFee === 1.20 && ttUsPromo.netProfit === 14.80 && ttUsPromo.breakEvenRoas === 1.92, "TikTok US $40 New Seller 3% Promo: Referral $1.20, Net $14.80, BE ROAS 1.92x", 14.80, ttUsPromo.netProfit);

const ttUsZero = calculateTikTokUsProfit({ price: 0 });
assert(ttUsZero.grossRevenue === 0 && ttUsZero.totalPlatformFees === 0 && ttUsZero.netMarginPercent === 0 && ttUsZero.breakEvenRoas === null, "TikTok US $0 Boundary: Zero fees & null ROAS", 0, ttUsZero.totalPlatformFees);

// 24. 2026 TikTok Shop UK VAT, OMP £135 & FBT Suite
const ttUkStd = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 36,
  landedCostExVat: 9.50,
  fbtShippingExVat: 2.50,
  sellerType: 'uk_vat_registered',
  referralFeePct: 9.0,
  affiliateCommissionPct: 10.0,
  reclaimCommissionInputVat: false,
});
assert(ttUkStd.outputVat === 6.00 && ttUkStd.netRevenueExVat === 30.00, "TikTok UK £36 VAT-Registered: Output VAT == £6.00 & Ex-VAT Rev == £30.00", 6.00, ttUkStd.outputVat);
assert(ttUkStd.tiktokReferralFee === 3.24 && ttUkStd.tiktokAffiliateFee === 3.60 && ttUkStd.ukRefundAdminFee === 0, "TikTok UK £36: 9% Commission == £3.24, 10% Aff == £3.60, Refund Admin == £0", 3.24, ttUkStd.tiktokReferralFee);
assert(ttUkStd.netProfit === 11.16 && ttUkStd.netMarginPercent === 31.00 && ttUkStd.breakEvenRoas === 3.23, "TikTok UK £36: Net Profit == £11.16 (31.00% margin, 3.23x BE ROAS)", 11.16, ttUkStd.netProfit);

const ttUkReclaim = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 36,
  landedCostExVat: 9.50,
  fbtShippingExVat: 2.50,
  sellerType: 'uk_vat_registered',
  referralFeePct: 9.0,
  affiliateCommissionPct: 10.0,
  reclaimCommissionInputVat: true,
});
assert(ttUkReclaim.commissionInputVatReclaim === 0.54 && ttUkReclaim.netCommissionAfterVatReclaim === 2.70, "TikTok UK £36 w/ Input VAT Reclaim: £0.54 reclaimed (£2.70 net commission)", 0.54, ttUkReclaim.commissionInputVatReclaim);
assert(ttUkReclaim.netProfit === 11.70 && ttUkReclaim.netMarginPercent === 32.50, "TikTok UK £36 w/ Input VAT Reclaim: Net Profit == £11.70 (32.50% margin)", 11.70, ttUkReclaim.netProfit);

const ttUkElec = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 75,
  landedCostExVat: 32,
  fbtShippingExVat: 3.50,
  sellerType: 'uk_vat_registered',
  referralFeePct: 5.0,
  affiliateCommissionPct: 8.0,
});
assert(ttUkElec.outputVat === 12.50 && ttUkElec.tiktokReferralFee === 3.75 && ttUkElec.netProfit === 17.25 && ttUkElec.netMarginPercent === 23.00, "TikTok UK £75 Electronics (5%): VAT £12.50, Fee £3.75, Net £17.25 (23.00%)", 17.25, ttUkElec.netProfit);

const ttUkSole = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 14.99,
  landedCostExVat: 3.20,
  fbtShippingExVat: 2.00,
  sellerType: 'uk_non_vat',
  referralFeePct: 9.0,
  affiliateCommissionPct: 12.0,
});
assert(ttUkSole.outputVat === 0 && ttUkSole.netRevenueExVat === 14.99 && ttUkSole.tiktokReferralFee === 1.35 && ttUkSole.tiktokAffiliateFee === 1.80 && ttUkSole.netProfit === 6.64, "TikTok UK £14.99 Non-VAT Sole Trader: £0 VAT & £6.64 net profit", 6.64, ttUkSole.netProfit);

const ttUkOmpUnder = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 60,
  landedCostExVat: 15,
  fbtShippingExVat: 4.00,
  sellerType: 'overseas_to_uk',
  referralFeePct: 9.0,
  affiliateCommissionPct: 10.0,
});
assert(ttUkOmpUnder.ompVatCollectedByTikTok === true && ttUkOmpUnder.outputVat === 10.00 && ttUkOmpUnder.netProfit === 19.60, "TikTok UK Overseas £60 (<= £135 OMP): TikTok collects £10.00 VAT, Net £19.60", 19.60, ttUkOmpUnder.netProfit);

const ttUkOmpOver = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 180,
  landedCostExVat: 70,
  fbtShippingExVat: 8.00,
  sellerType: 'overseas_to_uk',
  referralFeePct: 9.0,
  affiliateCommissionPct: 0,
});
assert(ttUkOmpOver.ompVatCollectedByTikTok === false && ttUkOmpOver.overseasAbove135ImportVat === true && ttUkOmpOver.outputVat === 0 && ttUkOmpOver.netProfit === 85.80, "TikTok UK Overseas £180 (> £135 Import VAT): £0 checkout VAT, Net £85.80", 85.80, ttUkOmpOver.netProfit);

const ttUkShipRet = calculateTikTokUkDetailedMetrics({
  retailPriceIncVat: 30,
  customerShippingIncVat: 3,
  landedCostExVat: 8,
  fbtShippingExVat: 3.00,
  sellerType: 'uk_vat_registered',
  referralFeePct: 9.0,
  affiliateCommissionPct: 0,
  refundRatePercent: 10,
});
assert(ttUkShipRet.grossOrderIncVat === 33.00 && ttUkShipRet.tiktokReferralFee === 2.97 && ttUkShipRet.refundShippingLoss === 0.30, "TikTok UK £30 + £3 Buyer Ship (10% ret): Gross £33, Fee £2.97, Postage loss £0.30", 2.97, ttUkShipRet.tiktokReferralFee);

const ttUkZero = calculateTikTokUkDetailedMetrics({ retailPriceIncVat: 0, fbtShippingExVat: 0 });
assert(ttUkZero.outputVat === 0 && ttUkZero.netProfit === 0 && ttUkZero.netMarginPercent === 0, "TikTok UK £0 Boundary: Zero VAT & zero net", 0, ttUkZero.netProfit);

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32mALL MATHEMATICAL TESTS PASSED WITH 100% PRECISION.\x1b[0m\n');
  process.exit(0);
}
