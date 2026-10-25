import { CalculatorInputs, CalculatorOutputs, SensitivityRow } from '../types/calculator';

/**
 * Universal E-Commerce & ROAS Mathematical Engine
 * Built to satisfy all IEEE-754 precision & zero-division safeguards
 * specified in rq.md
 */

export function round2(num: number): number {
  if (num === 0 || isNaN(num) || !isFinite(num)) return 0;
  const sign = num < 0 ? -1 : 1;
  const abs = Math.abs(num);
  return sign * Number(Math.round(Number(abs + 'e2')) + 'e-2');
}

export function formatCurrency(num: number, symbol: string = '$', decimals: number = 2): string {
  const isNegative = num < 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return isNegative ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function formatPercent(num: number): string {
  return `${num.toFixed(2)}%`;
}

export function formatMultiplier(num: number | null): string {
  if (num === null || isNaN(num) || !isFinite(num)) {
    return 'N/A';
  }
  return `${num.toFixed(2)}x`;
}

export function calculateOrderMetrics(inputs: CalculatorInputs): CalculatorOutputs {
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

  // 1. Gross Order Revenue (G) = (Price - Discount) + Shipping Charged (internal unrounded)
  const rawNetProductPrice = Number((price - discount).toFixed(4));
  const rawGrossRevenue = Number((rawNetProductPrice + shippingCharged).toFixed(4));

  // 2. Fees breakdown (internal full precision)
  const rawReferralFee = Number((rawGrossRevenue * (referralFeePercent / 100) + listingFeeFixed).toFixed(4));
  const rawProcessingFee = Number((rawGrossRevenue * (processingFeePercent / 100) + processingFeeFixed).toFixed(4));
  const rawAffiliateFee = Number((rawNetProductPrice * (affiliatePercent / 100)).toFixed(4));
  const totalSurchargeRate = offsiteAdsPercent + surchargePercent;
  const rawSurchargeFee = Number((rawGrossRevenue * (totalSurchargeRate / 100)).toFixed(4));
  const rawTotalPlatformFees = Number((rawReferralFee + rawProcessingFee + rawAffiliateFee + rawSurchargeFee).toFixed(4));

  // 3. Fulfillment & Product Costs (including refund drag allowance)
  const rawRefundDragCost = Number((rawGrossRevenue * (refundRatePercent / 100)).toFixed(4));
  const rawTotalFulfillmentCost = Number((cogs + shippingCost + additionalCostFixed + rawRefundDragCost).toFixed(4));

  // 4. Gross Profit Before Ads (Pi_gross / Max Allowable CPA)
  const rawGrossProfitBeforeAds = Number((rawGrossRevenue - rawTotalFulfillmentCost - rawTotalPlatformFees).toFixed(4));
  const isProfitableBeforeAds = rawGrossProfitBeforeAds > 0;

  // 5. Break-Even ROAS = Gross Revenue / Gross Profit Before Ads
  let breakEvenRoas: number | null = null;
  if (isProfitableBeforeAds && rawGrossRevenue > 0) {
    breakEvenRoas = round2(rawGrossRevenue / rawGrossProfitBeforeAds);
  }

  // 6. Net Profit After Ad Spend (Pi_net)
  const rawNetProfit = Number((rawGrossProfitBeforeAds - adSpendCpa).toFixed(4));

  // 7. Net Profit Margin %
  const netMarginPercent =
    rawGrossRevenue > 0 ? round2((rawNetProfit / rawGrossRevenue) * 100) : 0;

  // 8. Actual Campaign ROAS
  const actualRoas =
    adSpendCpa > 0 && rawGrossRevenue > 0
      ? round2(rawGrossRevenue / adSpendCpa)
      : null;

  // 9. Canonical Single-Order POAS (Pre-Ad Contribution / Ad Spend CPA)
  const currentPoas =
    adSpendCpa > 0
      ? round2(rawGrossProfitBeforeAds / adSpendCpa)
      : null;

  // Display rounded values (round only for presentation)
  const netProductPrice = round2(rawNetProductPrice);
  const grossRevenue = round2(rawGrossRevenue);
  const referralFee = round2(rawReferralFee);
  const processingFee = round2(rawProcessingFee);
  const affiliateFee = round2(rawAffiliateFee);
  const surchargeFee = round2(rawSurchargeFee);
  const totalPlatformFees = round2(rawTotalPlatformFees);
  const effectiveTakeRatePercent =
    grossRevenue > 0 ? round2((rawTotalPlatformFees / rawGrossRevenue) * 100) : 0;
  const refundDragCost = round2(rawRefundDragCost);
  const totalFulfillmentCost = round2(rawTotalFulfillmentCost);
  // Reconciled display contribution guarantees grossRevenue - fulfillment - platformFees matches display items exactly
  const grossProfitBeforeAds = round2(grossRevenue - totalFulfillmentCost - totalPlatformFees);
  const netProfit = round2(rawNetProfit);

  // Profit Status Determination
  let profitStatus: 'profitable' | 'warning' | 'loss' = 'loss';
  let profitStatusLabel = 'Unprofitable — Loss Per Unit';

  if (netMarginPercent >= 15.0) {
    profitStatus = 'profitable';
    profitStatusLabel = 'Healthy Margin — Ready to Scale';
  } else if (netMarginPercent > 0) {
    profitStatus = 'warning';
    profitStatusLabel = 'Thin Margin — Vulnerable to Ad Cost Spikes';
  }

  // Breakdown Percentages of Gross Revenue
  let cogsPercent = 0;
  let platformFeesPercent = 0;
  let adSpendPercent = 0;
  let netProfitPercent = 0;

  if (grossRevenue > 0) {
    cogsPercent = Math.min(100, Math.max(0, round2((totalFulfillmentCost / grossRevenue) * 100)));
    platformFeesPercent = Math.min(100, Math.max(0, round2((totalPlatformFees / grossRevenue) * 100)));
    adSpendPercent = Math.min(100, Math.max(0, round2((adSpendCpa / grossRevenue) * 100)));
    netProfitPercent = round2((netProfit / grossRevenue) * 100);
  }

  return {
    grossRevenue,
    netProductPrice,
    referralFee,
    processingFee,
    affiliateFee,
    surchargeFee,
    totalPlatformFees,
    effectiveTakeRatePercent,
    refundDragCost,
    totalFulfillmentCost,
    grossProfitBeforeAds,
    rawGrossProfitBeforeAds,
    breakEvenRoas,
    isProfitableBeforeAds,
    adSpendCpa: round2(adSpendCpa),
    netProfit,
    rawNetProfit,
    netMarginPercent,
    actualRoas,
    currentPoas,
    profitStatus,
    profitStatusLabel,
    breakdown: {
      cogsPercent,
      platformFeesPercent,
      adSpendPercent,
      netProfitPercent,
    },
  };
}

/**
 * Generates the 5-tier ROAS Sensitivity Matrix
 */
export function generateSensitivityMatrix(
  grossRevenue: number,
  grossProfitBeforeAds: number,
  baseBreakEvenRoas: number | null
): SensitivityRow[] {
  if (grossRevenue <= 0 || grossProfitBeforeAds <= 0 || baseBreakEvenRoas === null) {
    return [];
  }

  const be = baseBreakEvenRoas || (grossRevenue / grossProfitBeforeAds);
  const belowBe = round2(Math.max(1.0, be * 0.75));
  const moderate = round2(be * 1.25);
  const target = round2(be * 1.6);
  const highEfficiency = round2(be * 2.2);

  // NOTE: All five tiers are fixed illustrative benchmarks (multiples of break-even ROAS).
  // 'Illustrative Scale' is NOT derived from the user's configured target margin slider —
  // it is a 1.6× break-even multiplier chosen as a representative profitable tier.
  const scenarios = [
    { name: 'Below Break-Even', roas: belowBe },
    { name: 'Break-Even Floor', roas: round2(be) },
    { name: 'Moderate Scale', roas: moderate },
    { name: 'Illustrative Scale', roas: target },
    { name: 'High Efficiency', roas: highEfficiency },
  ];

  return scenarios.map((sc) => {
    let impliedCpa: number;
    let netProfit: number;
    let netMarginPercent: number;
    let status: 'profitable' | 'break-even' | 'loss' = 'loss';

    if (sc.name === 'Break-Even Floor') {
      // Direct reconciliation with exact break-even floor definitions:
      // Break-even CPA equals gross profit before ads exactly, net profit equals $0.00
      impliedCpa = round2(grossProfitBeforeAds);
      netProfit = 0.00;
      netMarginPercent = 0.00;
      status = 'break-even';
    } else {
      impliedCpa = sc.roas > 0 ? round2(grossRevenue / sc.roas) : grossRevenue;
      netProfit = round2(grossProfitBeforeAds - impliedCpa);
      netMarginPercent = round2((netProfit / grossRevenue) * 100);

      if (Math.abs(netProfit) < 0.05) {
        status = 'break-even';
      } else if (netProfit > 0) {
        status = 'profitable';
      }
    }

    return {
      scenarioName: sc.name,
      simulatedRoas: sc.roas,
      impliedCpa,
      netProfit,
      netMarginPercent,
      status,
    };
  });
}

/**
 * Reverse Invoice Calculator (Stripe / PayPal)
 * Calculates target gross amount to invoice to receive net payout N
 * Target Gross = (N + Fixed Fee) / (1 - Percentage Rate)
 */
export function calculateReverseInvoice(
  targetNetPayout: number,
  processingFeePercent: number,
  processingFeeFixed: number,
  additionalFeePercent: number = 0
): { targetGrossToInvoice: number; totalFeeDeducted: number; effectiveFeePercent: number } {
  const net = Math.max(0, targetNetPayout);
  const fixed = Math.max(0, processingFeeFixed);
  const rate = (processingFeePercent + additionalFeePercent) / 100;

  if (rate >= 1) {
    return { targetGrossToInvoice: 0, totalFeeDeducted: 0, effectiveFeePercent: 100 };
  }

  const targetGross = round2((net + fixed) / (1 - rate));
  const fee = round2(targetGross - net);
  const effectivePct = targetGross > 0 ? round2((fee / targetGross) * 100) : 0;

  return {
    targetGrossToInvoice: targetGross,
    totalFeeDeducted: fee,
    effectiveFeePercent: effectivePct,
  };
}

/**
 * Media Buying CPM, CPC, CTR, Conversion Rate Engine
 */
export interface AdCampaignInputs {
  adSpend: number;
  impressions: number;
  clicks: number;
  orders: number;
  revenue: number;
}

export interface AdCampaignOutputs {
  cpm: number;
  cpc: number;
  ctr: number;
  conversionRate: number;
  cpa: number;
  aov: number;
  roas: number;
}

export function calculateAdCampaignMetrics(inputs: AdCampaignInputs): AdCampaignOutputs {
  const spend = Math.max(0, inputs.adSpend);
  const imp = Math.max(0, inputs.impressions);
  const clicks = Math.max(0, inputs.clicks);
  const orders = Math.max(0, inputs.orders);
  const rev = Math.max(0, inputs.revenue);

  const cpm = imp > 0 ? round2((spend / imp) * 1000) : 0;
  const cpc = clicks > 0 ? round2(spend / clicks) : 0;
  const ctr = imp > 0 ? round2((clicks / imp) * 100) : 0;
  const conversionRate = clicks > 0 ? round2((orders / clicks) * 100) : 0;
  const cpa = orders > 0 ? round2(spend / orders) : 0;
  const aov = orders > 0 ? round2(rev / orders) : 0;
  const roas = spend > 0 ? round2(rev / spend) : 0;

  return {
    cpm,
    cpc,
    ctr,
    conversionRate,
    cpa,
    aov,
    roas,
  };
}

/**
 * Media Funnel Diagnostics Engine (CPM, CPC, CTR, CVR, CPA, ROAS, Net Profit)
 * Supports bidirectional simulation: forward conversion modeling & campaign diagnostic audits.
 */
export type CpmFunnelCalculationMode = 'forward-rates' | 'diagnostic-counts';

export interface CpmFunnelInputs {
  mode: CpmFunnelCalculationMode;
  adSpend: number;
  cpm: number;
  ctrPercent: number;
  cvrPercent: number;
  directImpressions?: number;
  directClicks?: number;
  directOrders?: number;
  aov: number;
  cogsPerOrder?: number;
  shippingPerOrder?: number;
  feesPerOrder?: number;
  targetCpa?: number;
}

export interface CpmFunnelOutputs {
  adSpend: number;
  impressions: number;
  cpm: number;
  clicks: number;
  ctrPercent: number;
  cpc: number;
  orders: number;
  cvrPercent: number;
  cpa: number;
  aov: number;
  revenue: number;
  roas: number | null;
  totalCogs: number;
  grossProfitBeforeAds: number;
  netProfit: number;
  netMarginPercent: number;
  contributionMarginPerOrder: number;
  breakEvenRoas: number | null;
  maxAllowableCpa: number;
  cpaCushion: number;
  profitStatus: 'healthy' | 'tight' | 'loss';
  diagnosticInsight: {
    title: string;
    description: string;
    type: 'positive' | 'warning' | 'alert' | 'neutral';
    recommendation: string;
  };
}

export function calculateCpmFunnelMetrics(inputs: CpmFunnelInputs): CpmFunnelOutputs {
  const adSpend = Math.max(0, Number(inputs.adSpend) || 0);
  const aov = Math.max(0, Number(inputs.aov) || 0);
  const cogsPerOrder = Math.max(0, Number(inputs.cogsPerOrder) || 0);
  const shippingPerOrder = Math.max(0, Number(inputs.shippingPerOrder) || 0);
  const feesPerOrder = Math.max(0, Number(inputs.feesPerOrder) || 0);
  const totalUnitCost = cogsPerOrder + shippingPerOrder + feesPerOrder;
  const contributionMarginPerOrder = Math.max(0, aov - totalUnitCost);
  const maxAllowableCpa = contributionMarginPerOrder;
  const breakEvenRoas = contributionMarginPerOrder > 0 ? round2(aov / contributionMarginPerOrder) : null;

  let impressions = 0;
  let clicks = 0;
  let orders = 0;
  let cpm = 0;
  let ctrPercent = 0;
  let cvrPercent = 0;
  let cpc = 0;

  if (inputs.mode === 'diagnostic-counts') {
    impressions = Math.max(0, Math.round(Number(inputs.directImpressions) || 0));
    clicks = Math.max(0, Math.round(Number(inputs.directClicks) || 0));
    orders = Math.max(0, Math.round(Number(inputs.directOrders) || 0));

    cpm = impressions > 0 ? round2((adSpend / impressions) * 1000) : 0;
    ctrPercent = impressions > 0 ? round2((clicks / impressions) * 100) : 0;
    cpc = clicks > 0 ? round2(adSpend / clicks) : 0;
    cvrPercent = clicks > 0 ? round2((orders / clicks) * 100) : 0;
  } else {
    cpm = Math.max(0, Number(inputs.cpm) || 0);
    ctrPercent = Math.max(0, Number(inputs.ctrPercent) || 0);
    cvrPercent = Math.max(0, Number(inputs.cvrPercent) || 0);

    impressions = cpm > 0 ? Math.round((adSpend / cpm) * 1000) : 0;
    clicks = Math.round(impressions * (ctrPercent / 100));
    cpc = clicks > 0 ? round2(adSpend / clicks) : (cpm > 0 && ctrPercent > 0 ? round2(cpm / (10 * ctrPercent)) : 0);
    orders = Math.round(clicks * (cvrPercent / 100));
  }

  const cpa = orders > 0 ? round2(adSpend / orders) : (clicks > 0 && cvrPercent > 0 ? round2(cpc / (cvrPercent / 100)) : 0);
  const revenue = round2(orders * aov);
  const roas = adSpend > 0 ? round2(revenue / adSpend) : null;
  const totalCogs = round2(orders * totalUnitCost);
  const grossProfitBeforeAds = round2(revenue - totalCogs);
  const netProfit = round2(grossProfitBeforeAds - adSpend);
  const netMarginPercent = revenue > 0 ? round2((netProfit / revenue) * 100) : 0;
  const cpaCushion = round2(maxAllowableCpa - cpa);

  // Diagnostic Profit Status & Insight
  const isLoss = netProfit < 0 || (orders > 0 && cpa > maxAllowableCpa);
  const isTight = !isLoss && (cpaCushion < 5 || (breakEvenRoas !== null && roas !== null && roas < breakEvenRoas * 1.15));
  const profitStatus: 'healthy' | 'tight' | 'loss' = isLoss ? 'loss' : (isTight ? 'tight' : 'healthy');

  let diagnosticInsight: CpmFunnelOutputs['diagnosticInsight'];

  if (adSpend > 0 && impressions === 0) {
    diagnosticInsight = {
      title: 'Zero Impressions Recorded',
      description: 'Your campaign has spend allocated but zero impressions are being served.',
      type: 'alert',
      recommendation: 'Check ad approval status, billing restrictions, or loosen strict audience targeting rules.',
    };
  } else if (impressions > 0 && clicks === 0) {
    diagnosticInsight = {
      title: 'Creative Hook Fatigue (0 Clicks)',
      description: `Served ${impressions.toLocaleString()} views with zero link clicks. Creative hook has failed to capture attention.`,
      type: 'alert',
      recommendation: 'Redesign video hook in the first 3 seconds, sharpen thumbnail contrast, and test compelling offer text.',
    };
  } else if (clicks > 0 && orders === 0) {
    diagnosticInsight = {
      title: 'Landing Page Drop-Off (0 Conversions)',
      description: `Traffic generated ${clicks.toLocaleString()} clicks at $${cpc.toFixed(2)} CPC, but 0 users completed checkout.`,
      type: 'alert',
      recommendation: 'Audit mobile loading speed, review checkout form errors, and ensure landing page copy matches ad promise.',
    };
  } else if (isLoss) {
    diagnosticInsight = {
      title: 'Unprofitable Acquisition Drag',
      description: `Acquisition cost ($${cpa.toFixed(2)}) exceeds maximum allowable product margin ($${maxAllowableCpa.toFixed(2)}). Losing $${Math.abs(netProfit).toLocaleString()} overall.`,
      type: 'alert',
      recommendation: 'Increase AOV via product bundles, lift site CVR through checkout optimization, or lower auction CPM.',
    };
  } else if (ctrPercent < 1.0) {
    diagnosticInsight = {
      title: 'Below-Average Click-Through Rate',
      description: `CTR of ${ctrPercent.toFixed(2)}% is below the 1.5% e-commerce benchmark, inflating effective CPC to $${cpc.toFixed(2)}.`,
      type: 'warning',
      recommendation: 'Iterate video headlines, enhance visual contrast, and experiment with clear call-to-action overlays.',
    };
  } else if (cvrPercent < 1.5 && ctrPercent >= 1.5) {
    diagnosticInsight = {
      title: 'Strong Ads, Weak Store Conversion',
      description: `High click interest (${ctrPercent.toFixed(2)}% CTR), but on-site conversion (${cvrPercent.toFixed(2)}% CVR) lags behind benchmark.`,
      type: 'warning',
      recommendation: 'Add customer reviews, social proof, one-click Apple Pay/Shop Pay, and free shipping thresholds.',
    };
  } else {
    diagnosticInsight = {
      title: 'Scalable Funnel Unit Economics',
      description: `Healthy funnel delivering $${cpa.toFixed(2)} CPA with $${cpaCushion.toFixed(2)} profit cushion per order and ${netMarginPercent.toFixed(1)}% net margin.`,
      type: 'positive',
      recommendation: 'Safe to increase daily campaign spend by 15-20% weekly while watching for auction CPM saturation.',
    };
  }

  return {
    adSpend,
    impressions,
    cpm,
    clicks,
    ctrPercent,
    cpc,
    orders,
    cvrPercent,
    cpa,
    aov,
    revenue,
    roas,
    totalCogs,
    grossProfitBeforeAds,
    netProfit,
    netMarginPercent,
    contributionMarginPerOrder,
    breakEvenRoas,
    maxAllowableCpa,
    cpaCushion,
    profitStatus,
    diagnosticInsight,
  };
}

/**
 * Target Profit & ROAS Cushion Engine
 * Calculates Target ROAS and Target CPA needed to achieve a specific net profit margin.
 */
export interface TargetProfitOutputs {
  targetMarginPercent: number;
  targetNetProfitPerUnit: number;
  targetAllowableCpa: number | null;
  targetRoas: number | null;
  isAchievable: boolean;
  unachievableReason?: string;
}

export function calculateTargetProfitMetrics(
  grossRevenue: number,
  grossProfitBeforeAds: number,
  targetMarginPercent: number
): TargetProfitOutputs {
  const rev = Math.max(0, grossRevenue);
  const profitBeforeAds = grossProfitBeforeAds;
  const marginPct = Math.max(0, targetMarginPercent);

  const rawTargetNetProfitPerUnit = rev * (marginPct / 100);
  const targetNetProfitPerUnit = round2(rawTargetNetProfitPerUnit);
  const rawTargetAllowableCpa = profitBeforeAds - rawTargetNetProfitPerUnit;
  const targetAllowableCpa = round2(rawTargetAllowableCpa);
  const isAchievable = profitBeforeAds > 0 && targetAllowableCpa > 0;

  let unachievableReason: string | undefined;
  if (profitBeforeAds <= 0) {
    unachievableReason = 'Unit contribution before advertising is negative or zero. Every sale produces a loss before any ad spend.';
  } else if (!isAchievable) {
    unachievableReason = `Desired net profit (${formatCurrency(targetNetProfitPerUnit, '$')}) exceeds available pre-ad contribution (${formatCurrency(profitBeforeAds, '$')}).`;
  }

  const targetRoas = isAchievable && targetAllowableCpa > 0
    ? round2(rev / targetAllowableCpa)
    : null;

  return {
    targetMarginPercent: marginPct,
    targetNetProfitPerUnit,
    targetAllowableCpa: isAchievable ? targetAllowableCpa : null,
    targetRoas,
    isAchievable,
    unachievableReason,
  };
}

/**
 * Monthly Ad Spend & Revenue Scale Simulator
 * Projects sales volume, gross revenue, net profit dollars, and POAS at a given ROAS.
 */
export interface ScaleSimulationOutputs {
  monthlyAdSpend: number;
  simulatedRoas: number;
  estimatedOrders: number;
  projectedGrossRevenue: number;
  projectedGrossProfitBeforeAds: number;
  projectedNetProfit: number;
  projectedNetMarginPercent: number;
  poas: number; // Profit on Ad Spend: Gross Profit Before Ads / Ad Spend
  status: 'scale' | 'caution' | 'kill';
  statusLabel: string;
}

export function simulateMonthlyScale(
  monthlyAdSpend: number,
  grossRevenuePerOrder: number,
  grossProfitBeforeAdsPerOrder: number,
  simulatedRoas: number
): ScaleSimulationOutputs {
  const spend = Math.max(0, monthlyAdSpend);
  const revPerOrder = Math.max(0.01, grossRevenuePerOrder);
  const profitBeforeAdsPerOrder = grossProfitBeforeAdsPerOrder;
  const roas = Math.max(0.1, simulatedRoas);

  // Raw Revenue = Monthly Spend * ROAS
  const rawRevenue = spend * roas;

  // Estimated Orders = Projected Revenue / Revenue Per Order (rounded to whole integer orders)
  const estimatedOrders = Math.max(0, Math.round(rawRevenue / revPerOrder));

  // Projected Gross Revenue = Estimated Orders * Revenue Per Order (guarantees Orders * Price = Revenue exactly)
  const rawGrossRevenue = estimatedOrders * revPerOrder;
  const projectedGrossRevenue = round2(rawGrossRevenue);

  // Projected Gross Profit Before Ads = Estimated Orders * Profit Before Ads Per Order (internal full precision)
  const rawGrossProfitBeforeAds = Number((estimatedOrders * profitBeforeAdsPerOrder).toFixed(4));
  const projectedGrossProfitBeforeAds = round2(rawGrossProfitBeforeAds);

  // Projected Net Profit = Gross Profit Before Ads - Monthly Ad Spend (round only for display)
  const rawNetProfit = Number((rawGrossProfitBeforeAds - spend).toFixed(4));
  const projectedNetProfit = round2(rawNetProfit);

  // Projected Net Margin %
  const projectedNetMarginPercent = rawGrossRevenue > 0
    ? round2((rawNetProfit / rawGrossRevenue) * 100)
    : 0;

  // POAS = Gross Profit Before Ads / Ad Spend
  const poas = spend > 0 ? round2(rawGrossProfitBeforeAds / spend) : 0;

  let status: 'scale' | 'caution' | 'kill' = 'kill';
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

/**
 * Ad Campaign Traffic Light Rule
 * Actionable decision guidance based on live Meta / TikTok CPA vs Kill Point CPA
 */
export interface AdVerdictOutputs {
  status: 'kill' | 'caution' | 'scale';
  badgeText: string;
  recommendation: string;
}

export function getAdVerdict(
  currentCpa: number,
  maxAllowableCpa: number,
  targetCpa: number | null
): AdVerdictOutputs {
  if (maxAllowableCpa <= 0) {
    return {
      status: 'kill',
      badgeText: maxAllowableCpa < 0 ? '🔴 NEGATIVE PRE-AD CONTRIBUTION' : '🔴 ZERO PRE-AD CONTRIBUTION',
      recommendation: maxAllowableCpa < 0
        ? `Your unit economics are negative before advertising (pre-ad contribution: -$${Math.abs(maxAllowableCpa).toFixed(2)}). Every sale loses money even with $0 ad spend. Increase price or reduce COGS/fulfillment costs before running ads.`
        : `Your unit contribution before advertising is $0.00. There is zero margin available to pay for customer acquisition. Increase price or reduce COGS/fulfillment costs before running ads.`,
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

export interface MetaAdsInputs {
  mode?: 'budget-metrics' | 'direct-orders';
  adSpend: number;
  cpm: number;
  ctrPercent: number;
  cvrPercent: number;
  aov: number;
  cogsPerUnit: number;
  shippingFulfillment: number;
  processingFeePercent: number;
  processingFeeFixed: number;
  refundRatePercent: number;
  agencyManagementFee: number;
  targetNetMarginPercent: number;
  attributionDiscountPercent: number;
  directOrdersCount?: number;
}

export interface MetaAdsOutputs {
  impressions: number;
  clicks: number;
  cpc: number;
  rawCpc: number;
  orders: number;
  rawOrders: number;
  realizedOrders: number;
  rawRealizedOrders: number;
  cpa: number;
  rawCpa: number;
  realizedCpa: number;
  rawRealizedCpa: number;
  grossRevenue: number;
  rawGrossRevenue: number;
  realizedGrossRevenue: number;
  rawRealizedGrossRevenue: number;
  totalCogs: number;
  rawTotalCogs: number;
  totalShipping: number;
  rawTotalShipping: number;
  totalProcessingFees: number;
  rawTotalProcessingFees: number;
  totalRefundLoss: number;
  rawTotalRefundLoss: number;
  totalAdSpend: number;
  rawTotalAdSpend: number;
  totalOperatingCosts: number;
  rawTotalOperatingCosts: number;
  netProfit: number;
  rawNetProfit: number;
  netMarginPercent: number;
  rawNetMarginPercent: number;
  inPlatformRoas: number;
  rawInPlatformRoas: number;
  realizedRoas: number;
  rawRealizedRoas: number;
  poas: number;
  rawPoas: number;
  unitContributionBeforeAds: number;
  rawUnitContributionBeforeAds: number;
  breakEvenCpa: number;
  rawBreakEvenCpa: number;
  breakEvenRoas: number;
  rawBreakEvenRoas: number;
  targetMaxCpa: number | null;
  rawTargetMaxCpa: number | null;
  targetRoas: number | null;
  rawTargetRoas: number | null;
  scalingSafetyRatio: number;
}

export function calculateMetaAdsMetrics(inputs: MetaAdsInputs): MetaAdsOutputs {
  const mode = inputs.mode || 'budget-metrics';
  const adSpend = Math.max(0, Number(inputs.adSpend) || 0);
  const cpm = Math.max(0.01, Number(inputs.cpm) || 0);
  const ctrPercent = Math.max(0, Number(inputs.ctrPercent) || 0);
  const cvrPercent = Math.max(0, Number(inputs.cvrPercent) || 0);
  const aov = Math.max(0, Number(inputs.aov) || 0);
  const cogsPerUnit = Math.max(0, Number(inputs.cogsPerUnit) || 0);
  const shippingFulfillment = Math.max(0, Number(inputs.shippingFulfillment) || 0);
  const processingFeePercent = Math.max(0, Number(inputs.processingFeePercent) || 0);
  const processingFeeFixed = Math.max(0, Number(inputs.processingFeeFixed) || 0);
  const refundRatePercent = Math.max(0, Math.min(100, Number(inputs.refundRatePercent) || 0));
  const agencyManagementFee = Math.max(0, Number(inputs.agencyManagementFee) || 0);
  const targetNetMarginPercent = Math.max(0, Number(inputs.targetNetMarginPercent) || 0);
  const attributionDiscountPercent = Math.max(0, Math.min(90, Number(inputs.attributionDiscountPercent) || 0));

  let impressions = 0;
  let clicks = 0;
  let rawCpc = 0;
  let rawOrders = 0;

  if (mode === 'direct-orders') {
    rawOrders = Math.max(0, Number(inputs.directOrdersCount) || 0);
  } else {
    impressions = cpm > 0 ? Math.round((adSpend / cpm) * 1000) : 0;
    clicks = Math.round(impressions * (ctrPercent / 100));
    rawCpc = clicks > 0 ? Number((adSpend / clicks).toFixed(4)) : 0;
    rawOrders = Math.round(clicks * (cvrPercent / 100));
  }

  const rawCpa = rawOrders > 0 ? Number((adSpend / rawOrders).toFixed(4)) : 0;

  // Realized Orders accounting for phantom/view-through attribution discount
  const discountFactor = 1 - (attributionDiscountPercent / 100);
  const rawRealizedOrders = Number((rawOrders * discountFactor).toFixed(2));
  const realizedOrdersCount = Math.round(rawRealizedOrders);
  const rawRealizedCpa = realizedOrdersCount > 0 ? Number((adSpend / realizedOrdersCount).toFixed(4)) : 0;

  // Revenue
  const rawGrossRevenue = Number((rawOrders * aov).toFixed(4));
  const rawRealizedGrossRevenue = Number((realizedOrdersCount * aov).toFixed(4));

  // Unit Economics
  const rawProcessingFeePerUnit = Number(((aov * (processingFeePercent / 100)) + processingFeeFixed).toFixed(4));
  const rawRefundLossPerUnit = Number(((refundRatePercent / 100) * (shippingFulfillment + rawProcessingFeePerUnit + (cogsPerUnit * 0.25))).toFixed(4));
  const rawLandedCostPerUnit = Number((cogsPerUnit + shippingFulfillment + rawProcessingFeePerUnit + rawRefundLossPerUnit).toFixed(4));
  const rawUnitContributionBeforeAds = Number((aov - rawLandedCostPerUnit).toFixed(4));

  // Campaign Aggregates
  const rawTotalCogs = Number((realizedOrdersCount * cogsPerUnit).toFixed(4));
  const rawTotalShipping = Number((realizedOrdersCount * shippingFulfillment).toFixed(4));
  const rawTotalProcessingFees = Number((realizedOrdersCount * rawProcessingFeePerUnit).toFixed(4));
  const rawTotalRefundLoss = Number((realizedOrdersCount * rawRefundLossPerUnit).toFixed(4));
  const rawTotalAdSpend = Number((adSpend + agencyManagementFee).toFixed(4));
  const rawTotalOperatingCosts = Number((rawTotalCogs + rawTotalShipping + rawTotalProcessingFees + rawTotalRefundLoss + rawTotalAdSpend).toFixed(4));
  const rawNetProfit = Number((rawRealizedGrossRevenue - rawTotalOperatingCosts).toFixed(4));
  const rawNetMarginPercent = rawRealizedGrossRevenue > 0 ? Number(((rawNetProfit / rawRealizedGrossRevenue) * 100).toFixed(4)) : 0;

  // ROAS & POAS
  const rawInPlatformRoas = adSpend > 0 ? Number((rawGrossRevenue / adSpend).toFixed(4)) : 0;
  const rawRealizedRoas = adSpend > 0 ? Number((rawRealizedGrossRevenue / adSpend).toFixed(4)) : 0;
  const rawPoas = rawTotalAdSpend > 0 ? Number((rawNetProfit / rawTotalAdSpend).toFixed(4)) : 0;

  // Break-even & Target Caps
  const rawBreakEvenCpa = rawUnitContributionBeforeAds > 0 ? rawUnitContributionBeforeAds : 0;
  const rawBreakEvenRoas = (aov > 0 && rawBreakEvenCpa > 0) ? Number((aov / rawBreakEvenCpa).toFixed(4)) : 0;

  const targetProfitPerUnit = Number((aov * (targetNetMarginPercent / 100)).toFixed(4));
  const rawTargetMaxCpa = (rawUnitContributionBeforeAds - targetProfitPerUnit) > 0
    ? Number((rawUnitContributionBeforeAds - targetProfitPerUnit).toFixed(4))
    : null;
  const rawTargetRoas = (aov > 0 && rawTargetMaxCpa && rawTargetMaxCpa > 0)
    ? Number((aov / rawTargetMaxCpa).toFixed(4))
    : null;

  const scalingSafetyRatio = (rawBreakEvenCpa > 0 && rawRealizedCpa > 0)
    ? Number((rawBreakEvenCpa / rawRealizedCpa).toFixed(2))
    : 0;

  return {
    impressions,
    clicks,
    cpc: round2(rawCpc),
    rawCpc,
    orders: rawOrders,
    rawOrders,
    realizedOrders: realizedOrdersCount,
    rawRealizedOrders,
    cpa: round2(rawCpa),
    rawCpa,
    realizedCpa: round2(rawRealizedCpa),
    rawRealizedCpa,
    grossRevenue: round2(rawGrossRevenue),
    rawGrossRevenue,
    realizedGrossRevenue: round2(rawRealizedGrossRevenue),
    rawRealizedGrossRevenue,
    totalCogs: round2(rawTotalCogs),
    rawTotalCogs,
    totalShipping: round2(rawTotalShipping),
    rawTotalShipping,
    totalProcessingFees: round2(rawTotalProcessingFees),
    rawTotalProcessingFees,
    totalRefundLoss: round2(rawTotalRefundLoss),
    rawTotalRefundLoss,
    totalAdSpend: round2(rawTotalAdSpend),
    rawTotalAdSpend,
    totalOperatingCosts: round2(rawTotalOperatingCosts),
    rawTotalOperatingCosts,
    netProfit: round2(rawNetProfit),
    rawNetProfit,
    netMarginPercent: round2(rawNetMarginPercent),
    rawNetMarginPercent,
    inPlatformRoas: round2(rawInPlatformRoas),
    rawInPlatformRoas,
    realizedRoas: round2(rawRealizedRoas),
    rawRealizedRoas,
    poas: round2(rawPoas),
    rawPoas,
    unitContributionBeforeAds: round2(rawUnitContributionBeforeAds),
    rawUnitContributionBeforeAds,
    breakEvenCpa: round2(rawBreakEvenCpa),
    rawBreakEvenCpa,
    breakEvenRoas: round2(rawBreakEvenRoas),
    rawBreakEvenRoas,
    targetMaxCpa: rawTargetMaxCpa !== null ? round2(rawTargetMaxCpa) : null,
    rawTargetMaxCpa,
    targetRoas: rawTargetRoas !== null ? round2(rawTargetRoas) : null,
    rawTargetRoas,
    scalingSafetyRatio,
  };
}

export interface ProductMarginInputs {
  mode?: 'cost-and-price' | 'cost-and-margin' | 'cost-and-markup';
  cost: number;
  price?: number;
  targetMargin?: number;
  targetMarkup?: number;
  shippingCost?: number;
  packagingCost?: number;
  processingFeePercent?: number;
  processingFeeFixed?: number;
  marketingCost?: number;
  monthlyOverhead?: number;
  monthlyUnits?: number;
}

export interface ProductMarginOutputs {
  price: number;
  rawPrice: number;
  grossProfit: number;
  rawGrossProfit: number;
  grossMarginPercent: number;
  rawGrossMarginPercent: number;
  markupPercent: number;
  rawMarkupPercent: number;
  processingFee: number;
  rawProcessingFee: number;
  totalVariableCost: number;
  rawTotalVariableCost: number;
  netProfit: number;
  rawNetProfit: number;
  netMarginPercent: number;
  rawNetMarginPercent: number;
  unitOverhead: number;
  rawUnitOverhead: number;
  operatingProfitPerUnit: number;
  rawOperatingProfitPerUnit: number;
  projectedMonthlyRevenue: number;
  rawProjectedMonthlyRevenue: number;
  projectedMonthlyGrossProfit: number;
  rawProjectedMonthlyGrossProfit: number;
  projectedMonthlyNetProfit: number;
  rawProjectedMonthlyNetProfit: number;
  breakEvenUnits: number | null;
}

export function calculateProductMarginMetrics(inputs: ProductMarginInputs): ProductMarginOutputs {
  const mode = inputs.mode || 'cost-and-price';
  const cost = Math.max(0, Number(inputs.cost) || 0);
  let price = Math.max(0, Number(inputs.price) || 0);
  const targetMargin = Number(inputs.targetMargin) || 0;
  const targetMarkup = Number(inputs.targetMarkup) || 0;

  const shippingCost = Math.max(0, Number(inputs.shippingCost) || 0);
  const packagingCost = Math.max(0, Number(inputs.packagingCost) || 0);
  const processingFeePercent = Math.max(0, Number(inputs.processingFeePercent) || 0);
  const processingFeeFixed = Math.max(0, Number(inputs.processingFeeFixed) || 0);
  const marketingCost = Math.max(0, Number(inputs.marketingCost) || 0);
  const monthlyOverhead = Math.max(0, Number(inputs.monthlyOverhead) || 0);
  const monthlyUnits = Math.max(0, Number(inputs.monthlyUnits) || 0);

  if (mode === 'cost-and-margin') {
    if (targetMargin >= 100) {
      price = 0;
    } else {
      price = Number((cost / (1 - (targetMargin / 100))).toFixed(4));
    }
  } else if (mode === 'cost-and-markup') {
    price = Number((cost * (1 + (targetMarkup / 100))).toFixed(4));
  }

  const rawGrossProfit = Number((price - cost).toFixed(4));
  const rawGrossMarginPercent = price > 0 ? Number(((rawGrossProfit / price) * 100).toFixed(4)) : 0;
  const rawMarkupPercent = cost > 0 ? Number(((rawGrossProfit / cost) * 100).toFixed(4)) : 0;

  const rawProcessingFee = Number(((price * (processingFeePercent / 100)) + processingFeeFixed).toFixed(4));
  const rawTotalVariableCost = Number((cost + shippingCost + packagingCost + rawProcessingFee + marketingCost).toFixed(4));
  const rawNetProfit = Number((price - rawTotalVariableCost).toFixed(4));
  const rawNetMarginPercent = price > 0 ? Number(((rawNetProfit / price) * 100).toFixed(4)) : 0;

  const rawUnitOverhead = monthlyUnits > 0 ? Number((monthlyOverhead / monthlyUnits).toFixed(4)) : 0;
  const rawOperatingProfitPerUnit = Number((rawNetProfit - rawUnitOverhead).toFixed(4));
  const rawProjectedMonthlyRevenue = Number((price * monthlyUnits).toFixed(4));
  const rawProjectedMonthlyGrossProfit = Number((rawGrossProfit * monthlyUnits).toFixed(4));
  const rawProjectedMonthlyNetProfit = Number(((rawNetProfit * monthlyUnits) - monthlyOverhead).toFixed(4));

  let breakEvenUnits: number | null = null;
  if (monthlyOverhead > 0) {
    if (rawNetProfit > 0) {
      breakEvenUnits = Math.ceil(monthlyOverhead / rawNetProfit);
    } else {
      breakEvenUnits = null;
    }
  } else {
    breakEvenUnits = 0;
  }

  return {
    price: round2(price),
    rawPrice: price,
    grossProfit: round2(rawGrossProfit),
    rawGrossProfit,
    grossMarginPercent: round2(rawGrossMarginPercent),
    rawGrossMarginPercent,
    markupPercent: round2(rawMarkupPercent),
    rawMarkupPercent,
    processingFee: round2(rawProcessingFee),
    rawProcessingFee,
    totalVariableCost: round2(rawTotalVariableCost),
    rawTotalVariableCost,
    netProfit: round2(rawNetProfit),
    rawNetProfit,
    netMarginPercent: round2(rawNetMarginPercent),
    rawNetMarginPercent,
    unitOverhead: round2(rawUnitOverhead),
    rawUnitOverhead,
    operatingProfitPerUnit: round2(rawOperatingProfitPerUnit),
    rawOperatingProfitPerUnit,
    projectedMonthlyRevenue: round2(rawProjectedMonthlyRevenue),
    rawProjectedMonthlyRevenue,
    projectedMonthlyGrossProfit: round2(rawProjectedMonthlyGrossProfit),
    rawProjectedMonthlyGrossProfit,
    projectedMonthlyNetProfit: round2(rawProjectedMonthlyNetProfit),
    rawProjectedMonthlyNetProfit,
    breakEvenUnits,
  };
}

export interface ShippingCostInputs {
  length?: number;
  width?: number;
  height?: number;
  actualWeightLbs?: number;
  dimDivisor?: number;
  baseRate?: number;
  fuelSurchargePercent?: number;
  residentialSurcharge?: number;
  deliveryAreaSurcharge?: number;
  signatureFee?: number;
  boxPackagingCost?: number;
  customerShippingCharged?: number;
  productPrice?: number;
  productCogs?: number;
  paymentFeePercent?: number;
  paymentFeeFixed?: number;
}

export interface ShippingCostOutputs {
  cubicInches: number;
  dimWeightLbs: number;
  billableWeightLbs: number;
  isDimWeightHeavier: boolean;
  fuelSurchargeAmount: number;
  carrierPostageTotal: number;
  totalLandedFulfillmentCost: number;
  shippingProfitLoss: number;
  shippingCoveragePercent: number;
  grossOrderRevenue: number;
  processingFee: number;
  netOrderProfit: number;
  netMarginPercent: number;
  freeShippingBreakEvenBasket: number;
}

export function calculateShippingCostMetrics(inputs: ShippingCostInputs): ShippingCostOutputs {
  const length = Math.max(0.1, inputs.length ?? 12);
  const width = Math.max(0.1, inputs.width ?? 9);
  const height = Math.max(0.1, inputs.height ?? 4);
  const actualWeightLbs = Math.max(0.01, inputs.actualWeightLbs ?? 1.5);
  const dimDivisor = Math.max(1, inputs.dimDivisor ?? 139);

  const baseRate = Math.max(0, inputs.baseRate ?? 8.50);
  const fuelPercent = Math.max(0, inputs.fuelSurchargePercent ?? 12);
  const residentialSurcharge = Math.max(0, inputs.residentialSurcharge ?? 3.50);
  const deliveryAreaSurcharge = Math.max(0, inputs.deliveryAreaSurcharge ?? 0);
  const signatureFee = Math.max(0, inputs.signatureFee ?? 0);
  const boxPackagingCost = Math.max(0, inputs.boxPackagingCost ?? 1.50);

  const customerShippingCharged = Math.max(0, inputs.customerShippingCharged ?? 0);
  const productPrice = Math.max(0, inputs.productPrice ?? 55.00);
  const productCogs = Math.max(0, inputs.productCogs ?? 16.00);
  const paymentFeePercent = Math.max(0, inputs.paymentFeePercent ?? 2.9);
  const paymentFeeFixed = Math.max(0, inputs.paymentFeeFixed ?? 0.30);

  const cubicInches = round2(length * width * height);
  const rawDimWeight = (length * width * height) / dimDivisor;
  const dimWeightLbs = round2(rawDimWeight);
  const billableWeightLbs = round2(Math.max(actualWeightLbs, rawDimWeight));
  const isDimWeightHeavier = rawDimWeight > actualWeightLbs;

  const fuelSurchargeAmount = round2(baseRate * (fuelPercent / 100));
  const carrierPostageTotal = round2(baseRate + fuelSurchargeAmount + residentialSurcharge + deliveryAreaSurcharge + signatureFee);
  const totalLandedFulfillmentCost = round2(carrierPostageTotal + boxPackagingCost);

  const shippingProfitLoss = round2(customerShippingCharged - totalLandedFulfillmentCost);
  const shippingCoveragePercent = totalLandedFulfillmentCost > 0
    ? round2((customerShippingCharged / totalLandedFulfillmentCost) * 100)
    : 100;

  const grossOrderRevenue = round2(productPrice + customerShippingCharged);
  const processingFee = round2((grossOrderRevenue * (paymentFeePercent / 100)) + paymentFeeFixed);
  const netOrderProfit = round2(grossOrderRevenue - productCogs - totalLandedFulfillmentCost - processingFee);
  const netMarginPercent = grossOrderRevenue > 0 ? round2((netOrderProfit / grossOrderRevenue) * 100) : 0;

  // Free shipping break-even order value
  const productContributionMarginRate = productPrice > 0
    ? (productPrice - productCogs - ((productPrice * (paymentFeePercent / 100)) + paymentFeeFixed)) / productPrice
    : 0;
  const freeShippingBreakEvenBasket = productContributionMarginRate > 0
    ? round2(totalLandedFulfillmentCost / productContributionMarginRate)
    : 0;

  return {
    cubicInches,
    dimWeightLbs,
    billableWeightLbs,
    isDimWeightHeavier,
    fuelSurchargeAmount,
    carrierPostageTotal,
    totalLandedFulfillmentCost,
    shippingProfitLoss,
    shippingCoveragePercent,
    grossOrderRevenue,
    processingFee,
    netOrderProfit,
    netMarginPercent,
    freeShippingBreakEvenBasket,
  };
}

export interface DiscountSalePriceInputs {
  originalPrice?: number;
  discountPercent?: number;
  additionalPromoPercent?: number;
  fixedCoupon?: number;
  taxRatePercent?: number;
  cogs?: number;
  fulfillmentCost?: number;
}

export interface DiscountSalePriceOutputs {
  originalPrice: number;
  primarySavings: number;
  secondarySavings: number;
  fixedCouponSavings: number;
  discountedPrice: number;
  totalSavings: number;
  effectiveDiscountPercent: number;
  taxAmount: number;
  finalCustomerPrice: number;
  originalGrossProfit: number;
  originalGrossMarginPercent: number;
  discountedGrossProfit: number;
  discountedGrossMarginPercent: number;
  profitDifference: number;
  volumeMultiplierRequired: number | null;
  volumeLiftPercentRequired: number | null;
}

export function calculateDiscountSalePriceMetrics(inputs: DiscountSalePriceInputs): DiscountSalePriceOutputs {
  const originalPrice = Math.max(0, inputs.originalPrice ?? 80);
  const discountPercent = Math.max(0, Math.min(100, inputs.discountPercent ?? 20));
  const additionalPromoPercent = Math.max(0, Math.min(100, inputs.additionalPromoPercent ?? 0));
  const fixedCoupon = Math.max(0, inputs.fixedCoupon ?? 0);
  const taxRatePercent = Math.max(0, inputs.taxRatePercent ?? 8.0);
  const cogs = Math.max(0, inputs.cogs ?? 24);
  const fulfillmentCost = Math.max(0, inputs.fulfillmentCost ?? 6);

  const primarySavings = round2(originalPrice * (discountPercent / 100));
  const afterPrimary = Math.max(0, originalPrice - primarySavings);

  const secondarySavings = round2(afterPrimary * (additionalPromoPercent / 100));
  const afterSecondary = Math.max(0, afterPrimary - secondarySavings);

  const discountedPrice = round2(Math.max(0, afterSecondary - fixedCoupon));
  const totalSavings = round2(originalPrice - discountedPrice);
  const effectiveDiscountPercent = originalPrice > 0 ? round2((totalSavings / originalPrice) * 100) : 0;

  const taxAmount = round2(discountedPrice * (taxRatePercent / 100));
  const finalCustomerPrice = round2(discountedPrice + taxAmount);

  const originalGrossProfit = round2(originalPrice - cogs - fulfillmentCost);
  const originalGrossMarginPercent = originalPrice > 0 ? round2((originalGrossProfit / originalPrice) * 100) : 0;

  const discountedGrossProfit = round2(discountedPrice - cogs - fulfillmentCost);
  const discountedGrossMarginPercent = discountedPrice > 0 ? round2((discountedGrossProfit / discountedPrice) * 100) : 0;
  const profitDifference = round2(discountedGrossProfit - originalGrossProfit);

  let volumeMultiplierRequired: number | null = null;
  let volumeLiftPercentRequired: number | null = null;

  if (discountedGrossProfit > 0 && originalGrossProfit > 0) {
    const mult = originalGrossProfit / discountedGrossProfit;
    volumeMultiplierRequired = round2(mult);
    volumeLiftPercentRequired = round2((mult - 1) * 100);
  }

  return {
    originalPrice,
    primarySavings,
    secondarySavings,
    fixedCouponSavings: round2(fixedCoupon),
    discountedPrice,
    totalSavings,
    effectiveDiscountPercent,
    taxAmount,
    finalCustomerPrice,
    originalGrossProfit,
    originalGrossMarginPercent,
    discountedGrossProfit,
    discountedGrossMarginPercent,
    profitDifference,
    volumeMultiplierRequired,
    volumeLiftPercentRequired,
  };
}


