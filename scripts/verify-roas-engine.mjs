// scripts/verify-roas-engine.mjs
import { computeRoasDerived, DEFAULT_ROAS_INPUTS, formatCurrencySafe, formatMultiplierSafe, formatPercentSafe } from '../src/stores/roasStore.js';

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName} - ${details}`);
    failed++;
  }
}

console.log('--- STARTING ROAS SELECTORS & ZERO-NAN FIXTURE AUDIT ---');

// 1. Section 9 Specification Verification Fixture
// Inputs: AOV 55, COGS 14, Ship 5.5, Fee 2.9% + $0.30 (= $1.90), Refund 0, CPA 38, Target margin 20%
const fixture = computeRoasDerived({
  ...DEFAULT_ROAS_INPUTS,
  aov: 55.00,
  cogs: 14.00,
  ship: 5.50,
  feePercent: 2.9,
  feeFixed: 0.30,
  refundPercent: 0.0,
  cpa: 38.00,
  targetMarginPercent: 20.0,
});

assert(fixture.contributionMargin === 33.60, 'Fixture: cm == 33.60', `got ${fixture.contributionMargin}`);
assert(fixture.breakEvenRoas === 1.64, 'Fixture: BE-ROAS == 1.64x', `got ${fixture.breakEvenRoas}`);
assert(fixture.currentRoas === 1.45, 'Fixture: Current ROAS == 1.45x', `got ${fixture.currentRoas}`);
assert(fixture.netProfitPerOrder === -4.40, 'Fixture: Net/order == -$4.40', `got ${fixture.netProfitPerOrder}`);
assert(fixture.currentPoas === 0.88, 'Fixture: POAS == 0.88x', `got ${fixture.currentPoas}`);
assert(fixture.targetCpa === 22.60, 'Fixture: Target CPA == $22.60', `got ${fixture.targetCpa}`);
assert(fixture.targetRoas === 2.43, 'Fixture: Target ROAS == 2.43x', `got ${fixture.targetRoas}`);
assert(fixture.netMarginPercent === -8.00, 'Fixture: Net margin percent == -8.00%', `got ${fixture.netMarginPercent}`);
assert(fixture.marketingRoiPercent === -11.58, 'Fixture: Marketing ROI == -11.58%', `got ${fixture.marketingRoiPercent}`);
assert(fixture.profitStatus === 'loss', 'Fixture: Profit status == loss', `got ${fixture.profitStatus}`);

// 2. Target CPA & Zero $NaN Verification
assert(!isNaN(fixture.targetCpa), 'Target CPA is NOT NaN');
assert(formatCurrencySafe(fixture.targetCpa) === '$22.60', 'formatCurrencySafe(targetCpa) == $22.60');
assert(!formatCurrencySafe(fixture.targetCpa).includes('NaN'), 'No $NaN in Target CPA display');

// 3. Edge Case: Zero CPA
const zeroCpa = computeRoasDerived({
  ...DEFAULT_ROAS_INPUTS,
  aov: 55.00,
  cpa: 0,
});
assert(zeroCpa.currentRoas === null, 'Zero CPA: currentRoas is null (not Infinity)');
assert(zeroCpa.currentPoas === null, 'Zero CPA: currentPoas is null (not Infinity)');
assert(zeroCpa.marketingRoiPercent === null, 'Zero CPA: marketingRoiPercent is null');
assert(formatMultiplierSafe(zeroCpa.currentRoas) === '—', 'Zero CPA renders as "—" without NaN/Infinity');

// 4. Edge Case: Zero AOV
const zeroAov = computeRoasDerived({
  ...DEFAULT_ROAS_INPUTS,
  aov: 0,
  cpa: 10,
});
assert(zeroAov.breakEvenRoas === null, 'Zero AOV: breakEvenRoas is null');
assert(zeroAov.netMarginPercent === null, 'Zero AOV: netMarginPercent is null');
assert(formatPercentSafe(zeroAov.netMarginPercent) === '—', 'Zero AOV margin renders as "—" without NaN');

// 5. Edge Case: Negative Pre-Ad Contribution (COGS > AOV)
const negativeCm = computeRoasDerived({
  ...DEFAULT_ROAS_INPUTS,
  aov: 50.00,
  cogs: 60.00,
  ship: 10.00,
  cpa: 15.00,
});
assert(negativeCm.contributionMargin < 0, 'Negative CM correctly identified');
assert(negativeCm.isProfitableBeforeAds === false, 'isProfitableBeforeAds is false');
assert(negativeCm.breakEvenRoas === null, 'BreakEvenRoas is null for negative CM');
assert(negativeCm.targetCpa === null, 'Target CPA is null for negative CM');
assert(negativeCm.targetRoas === null, 'Target ROAS is null for negative CM');
assert(formatCurrencySafe(negativeCm.targetCpa) === '—', 'Unachievable Target CPA renders as "—" with reason');

// 6. Edge Case: Target Margin >= 100%
const highMargin = computeRoasDerived({
  ...DEFAULT_ROAS_INPUTS,
  aov: 55.00,
  targetMarginPercent: 120.0,
});
assert(highMargin.targetCpa === null && highMargin.isTargetAchievable === false, 'Target margin >= 100% is safely handled without error');

console.log(`\nAudit Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
console.log('\x1b[32m100% STORE & SELECTORS PRECISION VERIFIED (ZERO-NAN).\x1b[0m\n');
