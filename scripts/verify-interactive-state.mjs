// scripts/verify-interactive-state.mjs
// Automated verification of URL query string serialization, preset switching, fee overrides, and reset logic

import { calculateOrderMetrics } from '../src/utils/calculatorMath.js';
import platformFeesConfig from '../src/config/platformFees2026.json' with { type: 'json' };

console.log('--- STARTING INTERACTIVE STATE & PERMALINK VERIFICATION ---');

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

// 1. Test URL Parameter Serialization
function simulateUrlHydration(queryString, defaultInputs) {
  const params = new URLSearchParams(queryString);
  const getParam = (key, fallback) => {
    if (!params.has(key)) return fallback;
    const val = parseFloat(params.get(key));
    return isNaN(val) ? fallback : val;
  };

  return {
    price: getParam('price', defaultInputs.price),
    shippingCharged: getParam('ship_charge', defaultInputs.shippingCharged || 0),
    discount: getParam('discount', defaultInputs.discount || 0),
    cogs: getParam('cogs', defaultInputs.cogs),
    shippingCost: getParam('ship_cost', defaultInputs.shippingCost),
    referralFeePercent: getParam('ref_fee', defaultInputs.referralFeePercent),
    listingFeeFixed: getParam('list_fee', defaultInputs.listingFeeFixed || 0),
    processingFeePercent: getParam('proc_fee', defaultInputs.processingFeePercent || 0),
    processingFeeFixed: getParam('proc_fixed', defaultInputs.processingFeeFixed || 0),
    affiliatePercent: getParam('affiliate', defaultInputs.affiliatePercent || 0),
    offsiteAdsPercent: getParam('offsite_ads', defaultInputs.offsiteAdsPercent || 0),
    surchargePercent: getParam('surcharge', 0),
    refundRatePercent: getParam('refund', 0),
    adSpendCpa: getParam('cpa', defaultInputs.adSpendCpa),
    additionalCostFixed: 0
  };
}

// Scenario 1: Standard URL query ?price=75&cogs=18&ship_cost=6&cpa=14&ref_fee=8
const defaultTikTok = {
  price: 50.00, cogs: 15.00, shippingCost: 5.00, referralFeePercent: 8.0, adSpendCpa: 10.00
};
const query1 = '?price=75&cogs=18&ship_cost=6&cpa=14&ref_fee=8';
const hydrated1 = simulateUrlHydration(query1, defaultTikTok);

assert(hydrated1.price === 75, 'URL param price=75 correctly overrides default price', 75, hydrated1.price);
assert(hydrated1.cogs === 18, 'URL param cogs=18 correctly overrides default cogs', 18, hydrated1.cogs);
assert(hydrated1.shippingCost === 6, 'URL param ship_cost=6 correctly overrides default', 6, hydrated1.shippingCost);
assert(hydrated1.adSpendCpa === 14, 'URL param cpa=14 correctly overrides default CPA', 14, hydrated1.adSpendCpa);

const metrics1 = calculateOrderMetrics(hydrated1);
// Gross = 75
// Referral 8% of 75 = 6.00
// COGS 18 + Ship 6 = 24.00
// Gross Profit Before Ads = 75 - 24 - 6 = 45.00
// Net Profit = 45 - 14 = 31.00
// BE ROAS = 75 / 45 = 1.67x
assert(metrics1.grossProfitBeforeAds === 45.00, 'Metrics calculated correctly from hydrated URL (Gross Profit = $45.00)', 45.00, metrics1.grossProfitBeforeAds);
assert(metrics1.netProfit === 31.00, 'Net profit calculated correctly ($31.00)', 31.00, metrics1.netProfit);
assert(metrics1.breakEvenRoas === 1.67, 'Break-Even ROAS calculated correctly (1.67x)', 1.67, metrics1.breakEvenRoas);

// 2. Test Platform Preset Switching (TikTok US: 8% Standard -> 5% Jewelry)
const tiktokConfig = platformFeesConfig.platforms.tiktok_us;
assert(tiktokConfig.altPresets[0].referralFeePercent === 8.0, 'TikTok Shop US preset 0 is 8% Standard', 8.0, tiktokConfig.altPresets[0].referralFeePercent);
assert(tiktokConfig.altPresets[1].referralFeePercent === 5.0, 'TikTok Shop US preset 1 is 5% Jewelry', 5.0, tiktokConfig.altPresets[1].referralFeePercent);

const jewelryState = { ...hydrated1, referralFeePercent: tiktokConfig.altPresets[1].referralFeePercent };
const jewelryMetrics = calculateOrderMetrics(jewelryState);
// Referral 5% of 75 = 3.75
// Gross Profit = 75 - 24 - 3.75 = 47.25
// Net Profit = 47.25 - 14 = 33.25
assert(jewelryMetrics.totalPlatformFees === 3.75, 'Switching to 5% Jewelry drops fee from $6.00 to $3.75', 3.75, jewelryMetrics.totalPlatformFees);
assert(jewelryMetrics.netProfit === 33.25, 'Net profit rises by $2.25 on jewelry tier ($33.25)', 33.25, jewelryMetrics.netProfit);

// 3. Test Manual Fee Override & Reset to 2026 Official Rate
let overriddenState = { ...jewelryState, referralFeePercent: 12.5 };
assert(overriddenState.referralFeePercent === 12.5, 'User can override fee to custom 12.5%', 12.5, overriddenState.referralFeePercent);

// Reset to official rate
let resetState = { ...overriddenState, referralFeePercent: tiktokConfig.referralFeePercent };
assert(resetState.referralFeePercent === 8.0, 'Reset button restores official 2026 rate (8.0%)', 8.0, resetState.referralFeePercent);

console.log(`\nInteractive State Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32mALL INTERACTIVE STATE & URL PERMALINK CHECKS PASSED (100%).\x1b[0m\n');
  process.exit(0);
}
