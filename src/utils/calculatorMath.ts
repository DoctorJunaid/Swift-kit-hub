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

export interface TargetProfitSimulationOutputs {
  targetMonthlyProfit: number;
  requiredOrders: number;
  requiredDailyOrders: number;
  requiredMonthlySpend: number;
  requiredDailySpend: number;
  projectedGrossRevenue: number;
  projectedNetProfit: number;
  projectedNetMarginPercent: number;
  impliedRoas: number | null;
  impliedPoas: number | null;
  isAchievable: boolean;
  unachievableReason?: string;
}

export function simulateTargetProfitScale(
  targetMonthlyProfit: number,
  grossRevenuePerOrder: number,
  contributionMarginPerOrder: number,
  effectiveCpa: number
): TargetProfitSimulationOutputs {
  const targetProfit = Math.max(0, targetMonthlyProfit);
  const aov = Math.max(0.01, grossRevenuePerOrder);
  const cpa = Math.max(0, effectiveCpa);
  const netProfitPerOrder = Number((contributionMarginPerOrder - cpa).toFixed(4));

  if (contributionMarginPerOrder <= 0) {
    return {
      targetMonthlyProfit: targetProfit,
      requiredOrders: 0,
      requiredDailyOrders: 0,
      requiredMonthlySpend: 0,
      requiredDailySpend: 0,
      projectedGrossRevenue: 0,
      projectedNetProfit: 0,
      projectedNetMarginPercent: 0,
      impliedRoas: null,
      impliedPoas: null,
      isAchievable: false,
      unachievableReason: 'Pre-ad contribution margin is zero or negative. Unit economics are structurally unprofitable.',
    };
  }

  if (netProfitPerOrder <= 0) {
    return {
      targetMonthlyProfit: targetProfit,
      requiredOrders: 0,
      requiredDailyOrders: 0,
      requiredMonthlySpend: 0,
      requiredDailySpend: 0,
      projectedGrossRevenue: 0,
      projectedNetProfit: 0,
      projectedNetMarginPercent: 0,
      impliedRoas: null,
      impliedPoas: null,
      isAchievable: false,
      unachievableReason:
        Math.abs(netProfitPerOrder) < 0.01
          ? 'Unit economics are at exact break-even ($0 profit/order). Scaling ad spend will not generate net profit.'
          : `Campaign is generating a net cash loss of -$${Math.abs(netProfitPerOrder).toFixed(2)} per order. Lower CPA below $${contributionMarginPerOrder.toFixed(2)} before setting profit goals.`,
    };
  }

  // Required whole customer orders to hit or exceed target profit
  const requiredOrders = Math.ceil(targetProfit / netProfitPerOrder);
  const requiredDailyOrders = round2(requiredOrders / 30);
  const requiredMonthlySpend = round2(requiredOrders * cpa);
  const requiredDailySpend = round2(requiredMonthlySpend / 30);
  const projectedGrossRevenue = round2(requiredOrders * aov);
  const rawGrossProfitBeforeAds = Number((requiredOrders * contributionMarginPerOrder).toFixed(4));
  const rawNetProfit = Number((rawGrossProfitBeforeAds - requiredMonthlySpend).toFixed(4));
  const projectedNetProfit = round2(rawNetProfit);
  const projectedNetMarginPercent = projectedGrossRevenue > 0
    ? round2((projectedNetProfit / projectedGrossRevenue) * 100)
    : 0;
  const impliedRoas = requiredMonthlySpend > 0 ? round2(projectedGrossRevenue / requiredMonthlySpend) : null;
  const impliedPoas = requiredMonthlySpend > 0 ? round2(rawGrossProfitBeforeAds / requiredMonthlySpend) : null;

  return {
    targetMonthlyProfit: targetProfit,
    requiredOrders,
    requiredDailyOrders,
    requiredMonthlySpend,
    requiredDailySpend,
    projectedGrossRevenue,
    projectedNetProfit,
    projectedNetMarginPercent,
    impliedRoas,
    impliedPoas,
    isAchievable: true,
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



/**
 * -------------------------------------------------------------
 * Supplementary Everyday & Marketing Mathematical Calculators
 * -------------------------------------------------------------
 */

export interface PercentageInputs {
  mode?: 'percentage-of' | 'is-what-percentage' | 'increase-decrease' | 'percentage-difference';
  val1?: number;
  val2?: number;
}

export interface PercentageOutputs {
  primaryResult: number;
  rawResult: number;
  sentence: string;
  difference: number;
  percentChange: number;
  multiplier: number;
}

export function calculatePercentageMetrics({
  mode = 'percentage-of',
  val1 = 0,
  val2 = 0,
}: PercentageInputs): PercentageOutputs {
  let primaryResult = 0;
  let sentence = '';
  let difference = 0;
  let percentChange = 0;
  let multiplier = 0;

  if (mode === 'percentage-of') {
    primaryResult = (val1 / 100) * val2;
    sentence = `${val1}% of ${val2} is ${round2(primaryResult)}`;
    multiplier = val1 / 100;
  } else if (mode === 'is-what-percentage') {
    primaryResult = val2 !== 0 ? (val1 / val2) * 100 : 0;
    sentence = `${val1} is ${round2(primaryResult)}% of ${val2}`;
    multiplier = val2 !== 0 ? val1 / val2 : 0;
  } else if (mode === 'increase-decrease') {
    difference = val2 - val1;
    percentChange = val1 !== 0 ? ((val2 - val1) / Math.abs(val1)) * 100 : 0;
    primaryResult = percentChange;
    const direction = percentChange >= 0 ? 'increase' : 'decrease';
    sentence = `From ${val1} to ${val2} is a ${Math.abs(round2(percentChange))}% ${direction}`;
    multiplier = val1 !== 0 ? val2 / val1 : 0;
  } else if (mode === 'percentage-difference') {
    difference = Math.abs(val1 - val2);
    const average = (Math.abs(val1) + Math.abs(val2)) / 2;
    primaryResult = average !== 0 ? (difference / average) * 100 : 0;
    sentence = `Difference between ${val1} and ${val2} is ${round2(primaryResult)}%`;
  }

  return {
    primaryResult: round2(primaryResult),
    rawResult: primaryResult,
    sentence,
    difference: round2(difference),
    percentChange: round2(percentChange),
    multiplier: Number(multiplier.toFixed(4)),
  };
}

export interface DiscountInputs {
  mode?: 'forward-discount' | 'reverse-discount';
  originalPrice?: number;
  discountPercent?: number;
  additionalDiscountPercent?: number;
  fixedCoupon?: number;
  taxRatePercent?: number;
  paidDiscountedPrice?: number;
}

export interface DiscountOutputs {
  originalPrice: number;
  primarySavings?: number;
  secondarySavings?: number;
  fixedCouponSavings?: number;
  discountedSubtotal: number;
  totalSavings: number;
  effectiveDiscountPercent: number;
  taxAmount: number;
  finalTotal: number;
}

export function calculateDiscountMetrics({
  mode = 'forward-discount',
  originalPrice = 0,
  discountPercent = 0,
  additionalDiscountPercent = 0,
  fixedCoupon = 0,
  taxRatePercent = 0,
  paidDiscountedPrice = 0,
}: DiscountInputs): DiscountOutputs {
  if (mode === 'reverse-discount') {
    const safeRate = Math.min(99.99, Math.max(0, discountPercent)) / 100;
    const computedOriginal = safeRate < 1 ? paidDiscountedPrice / (1 - safeRate) : paidDiscountedPrice;
    const totalSavings = computedOriginal - paidDiscountedPrice;
    return {
      originalPrice: round2(computedOriginal),
      discountedSubtotal: round2(paidDiscountedPrice),
      totalSavings: round2(totalSavings),
      effectiveDiscountPercent: round2(discountPercent),
      taxAmount: 0,
      finalTotal: round2(paidDiscountedPrice),
    };
  }

  const safeOriginal = Math.max(0, originalPrice);
  const primaryCut = safeOriginal * (Math.max(0, discountPercent) / 100);
  const priceAfterPrimary = Math.max(0, safeOriginal - primaryCut);

  const secondaryCut = priceAfterPrimary * (Math.max(0, additionalDiscountPercent) / 100);
  const priceAfterSecondary = Math.max(0, priceAfterPrimary - secondaryCut);

  const discountedSubtotal = Math.max(0, priceAfterSecondary - Math.max(0, fixedCoupon));
  const totalSavings = Math.max(0, safeOriginal - discountedSubtotal);
  const effectiveDiscountPercent = safeOriginal > 0 ? (totalSavings / safeOriginal) * 100 : 0;

  const taxAmount = discountedSubtotal * (Math.max(0, taxRatePercent) / 100);
  const finalTotal = discountedSubtotal + taxAmount;

  return {
    originalPrice: round2(safeOriginal),
    primarySavings: round2(primaryCut),
    secondarySavings: round2(secondaryCut),
    fixedCouponSavings: round2(fixedCoupon),
    discountedSubtotal: round2(discountedSubtotal),
    totalSavings: round2(totalSavings),
    effectiveDiscountPercent: round2(effectiveDiscountPercent),
    taxAmount: round2(taxAmount),
    finalTotal: round2(finalTotal),
  };
}

export interface AgeInputs {
  birthDateString?: string;
  targetDateString?: string;
}

export interface AgeOutputs {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalDays: number;
  totalWeeks: number;
  remainingDaysAfterWeeks?: number;
  totalHours: number;
  daysUntilNextBirthday: number;
  nextBirthdayAge: number;
  dayOfWeekBorn: string;
  dayOfWeekNextBirthday: string;
  isLeapYearBorn: boolean;
}

export function calculateAgeMetrics({
  birthDateString = '1995-05-15',
  targetDateString = new Date().toISOString().split('T')[0],
}: AgeInputs): AgeOutputs {
  const [bYear, bMonth, bDay] = birthDateString.split('-').map(Number);
  const [tYear, tMonth, tDay] = targetDateString.split('-').map(Number);

  const birthDate = new Date(bYear, bMonth - 1, bDay);
  const targetDate = new Date(tYear, tMonth - 1, tDay);

  if (isNaN(birthDate.getTime()) || isNaN(targetDate.getTime()) || birthDate > targetDate) {
    return {
      years: 0,
      months: 0,
      days: 0,
      totalMonths: 0,
      totalDays: 0,
      totalWeeks: 0,
      remainingDaysAfterWeeks: 0,
      totalHours: 0,
      daysUntilNextBirthday: 0,
      nextBirthdayAge: 0,
      dayOfWeekBorn: '',
      dayOfWeekNextBirthday: '',
      isLeapYearBorn: false,
    };
  }

  let years = tYear - bYear;
  let months = tMonth - bMonth;
  let days = tDay - bDay;

  if (days < 0) {
    months--;
    const prevMonthDays = new Date(tYear, tMonth - 1, 0).getDate();
    days += prevMonthDays;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const diffMs = targetDate.getTime() - birthDate.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;
  const totalHours = totalDays * 24;

  let nextBdayYear = tYear;
  let nextBday = new Date(nextBdayYear, bMonth - 1, bDay);
  if (nextBday < targetDate) {
    nextBdayYear++;
    nextBday = new Date(nextBdayYear, bMonth - 1, bDay);
  }
  const daysUntilNextBirthday = Math.round((nextBday.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24));
  const nextBirthdayAge = years + (daysUntilNextBirthday === 0 ? 0 : 1);

  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeekBorn = WEEKDAYS[birthDate.getDay()];
  const dayOfWeekNextBirthday = WEEKDAYS[nextBday.getDay()];
  const isLeapYearBorn = (bYear % 4 === 0 && bYear % 100 !== 0) || (bYear % 400 === 0);

  return {
    years,
    months,
    days,
    totalMonths: years * 12 + months,
    totalDays,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalHours,
    daysUntilNextBirthday,
    nextBirthdayAge,
    dayOfWeekBorn,
    dayOfWeekNextBirthday,
    isLeapYearBorn,
  };
}

export interface DateDifferenceInputs {
  startDateString?: string;
  endDateString?: string;
  includeEndDate?: boolean;
  customHolidays?: number;
}

export interface DateDifferenceOutputs {
  totalDays: number;
  workingDays: number;
  weekendDays: number;
  weeks: number;
  remainingDays: number;
  percentOfYear: number;
  isReversed?: boolean;
}

export function calculateDateDifferenceMetrics({
  startDateString = '2026-01-01',
  endDateString = '2026-12-31',
  includeEndDate = true,
  customHolidays = 0,
}: DateDifferenceInputs): DateDifferenceOutputs {
  const [sYear, sMonth, sDay] = startDateString.split('-').map(Number);
  const [eYear, eMonth, eDay] = endDateString.split('-').map(Number);

  const startDate = new Date(sYear, sMonth - 1, sDay);
  const endDate = new Date(eYear, eMonth - 1, eDay);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return {
      totalDays: 0,
      workingDays: 0,
      weekendDays: 0,
      weeks: 0,
      remainingDays: 0,
      percentOfYear: 0,
      isReversed: false,
    };
  }

  const isReversed = startDate > endDate;
  const fromDate = isReversed ? endDate : startDate;
  const toDate = isReversed ? startDate : endDate;

  let totalDays = Math.round((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24));
  if (includeEndDate) {
    totalDays += 1;
  }

  let workingDays = 0;
  let weekendDays = 0;
  const cur = new Date(fromDate);
  const endLimit = new Date(toDate);
  if (!includeEndDate) {
    endLimit.setDate(endLimit.getDate() - 1);
  }

  while (cur <= endLimit) {
    const day = cur.getDay();
    if (day === 0 || day === 6) {
      weekendDays++;
    } else {
      workingDays++;
    }
    cur.setDate(cur.getDate() + 1);
  }

  const effectiveWorkingDays = Math.max(0, workingDays - Math.max(0, customHolidays));
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  const percentOfYear = round2((totalDays / 365) * 100);

  return {
    totalDays,
    workingDays: effectiveWorkingDays,
    weekendDays,
    weeks,
    remainingDays,
    percentOfYear,
    isReversed,
  };
}

export const UNIT_FACTORS: Record<string, { base: string; rates: Record<string, number> }> = {
  length: {
    base: 'm',
    rates: {
      mm: 0.001,
      cm: 0.01,
      m: 1,
      km: 1000,
      inch: 0.0254,
      foot: 0.3048,
      yard: 0.9144,
      mile: 1609.344,
    },
  },
  weight: {
    base: 'kg',
    rates: {
      mg: 0.000001,
      g: 0.001,
      kg: 1,
      ton: 1000,
      oz: 0.028349523125,
      lb: 0.45359237,
      stone: 6.35029318,
    },
  },
  digital: {
    base: 'B',
    rates: {
      B: 1,
      KB: 1024,
      MB: 1024 ** 2,
      GB: 1024 ** 3,
      TB: 1024 ** 4,
      PB: 1024 ** 5,
    },
  },
  speed: {
    base: 'm/s',
    rates: {
      'm/s': 1,
      'km/h': 1 / 3.6,
      'mph': 0.44704,
      'knots': 0.514444,
    },
  },
  volume: {
    base: 'l',
    rates: {
      ml: 0.001,
      l: 1,
      floz: 0.0295735,
      cup: 0.236588,
      pint: 0.473176,
      quart: 0.946353,
      gallon: 3.78541,
    },
  },
  area: {
    base: 'm2',
    rates: {
      mm2: 0.000001,
      cm2: 0.0001,
      m2: 1,
      km2: 1000000,
      in2: 0.00064516,
      ft2: 0.09290304,
      yd2: 0.83612736,
      acre: 4046.8564224,
      hectare: 10000,
      mi2: 2589988.110336,
    },
  },
  time: {
    base: 's',
    rates: {
      ms: 0.001,
      s: 1,
      min: 60,
      hr: 3600,
      day: 86400,
      week: 604800,
      month: 2629746,
      year: 31556952,
    },
  },
  pressure: {
    base: 'pa',
    rates: {
      pa: 1,
      kpa: 1000,
      mpa: 1000000,
      bar: 100000,
      atm: 101325,
      psi: 6894.757293168,
      mmhg: 133.322387415,
      inhg: 3386.389,
    },
  },
  energy: {
    base: 'j',
    rates: {
      j: 1,
      kj: 1000,
      cal: 4.184,
      kcal: 4184,
      wh: 3600,
      kwh: 3600000,
      btu: 1055.05585262,
      ftlb: 1.3558179483,
      ev: 1.602176634e-19,
    },
  },
};

export interface UnitConversionInputs {
  category?: string;
  value?: number;
  fromUnit?: string;
  toUnit?: string;
}

export interface UnitConversionOutputs {
  result: number;
  roundedResult: number;
  formula: string;
}

export function calculateUnitConversion({
  category = 'length',
  value = 1,
  fromUnit = 'm',
  toUnit = 'km',
}: UnitConversionInputs): UnitConversionOutputs {
  if (category === 'temperature') {
    let inCelsius = value;
    if (fromUnit === 'F') inCelsius = (value - 32) * (5 / 9);
    else if (fromUnit === 'K') inCelsius = value - 273.15;

    let result = inCelsius;
    if (toUnit === 'F') result = inCelsius * (9 / 5) + 32;
    else if (toUnit === 'K') result = inCelsius + 273.15;

    return {
      result: Number(result.toFixed(4)),
      roundedResult: Number(result.toFixed(2)),
      formula: `${value}°${fromUnit} = ${Number(result.toFixed(2))}°${toUnit}`,
    };
  }

  const catData = UNIT_FACTORS[category] || UNIT_FACTORS.length;
  const fromRate = catData?.rates[fromUnit] ?? 1;
  const toRate = catData?.rates[toUnit] ?? 1;

  const inBase = value * fromRate;
  const converted = inBase / toRate;

  return {
    result: Number(converted.toFixed(6)),
    roundedResult: Number(converted.toFixed(4)),
    formula: `1 ${fromUnit} = ${Number((fromRate / toRate).toFixed(6))} ${toUnit}`,
  };
}

export interface TipInputs {
  billSubtotal?: number;
  taxRatePercent?: number;
  tipPercent?: number;
  numberOfPeople?: number;
  tippingBasis?: 'pre-tax' | 'post-tax';
  roundOption?: 'none' | 'round-up-total' | 'round-up-person';
}

export interface TipOutputs {
  subtotal: number;
  taxAmount: number;
  tipAmount: number;
  grandTotal: number;
  perPersonTotal: number;
  perPersonTip: number;
  perPersonSubtotal: number;
  perPersonTax: number;
  roundingAdjustment: number;
  effectiveTipPercent: number;
}

export function calculateTipMetrics({
  billSubtotal = 0,
  taxRatePercent = 0,
  tipPercent = 18,
  numberOfPeople = 1,
  tippingBasis = 'pre-tax',
  roundOption = 'none',
}: TipInputs): TipOutputs {
  const safeSubtotal = Math.max(0, billSubtotal);
  const taxAmount = safeSubtotal * (Math.max(0, taxRatePercent) / 100);
  const tipBase = tippingBasis === 'post-tax' ? safeSubtotal + taxAmount : safeSubtotal;

  const rawTipAmount = tipBase * (Math.max(0, tipPercent) / 100);
  let finalTipAmount = rawTipAmount;
  let finalGrandTotal = safeSubtotal + taxAmount + rawTipAmount;
  const safePeople = Math.max(1, numberOfPeople);

  let perPersonTotal = finalGrandTotal / safePeople;
  let perPersonTip = finalTipAmount / safePeople;
  let perPersonSubtotal = safeSubtotal / safePeople;
  let perPersonTax = taxAmount / safePeople;
  let roundingAdjustment = 0;

  if (roundOption === 'round-up-total') {
    const roundedTotal = Math.ceil(finalGrandTotal);
    roundingAdjustment = roundedTotal - finalGrandTotal;
    finalGrandTotal = roundedTotal;
    finalTipAmount = Math.max(0, finalGrandTotal - safeSubtotal - taxAmount);
    perPersonTotal = finalGrandTotal / safePeople;
    perPersonTip = finalTipAmount / safePeople;
  } else if (roundOption === 'round-up-person') {
    const roundedPerson = Math.ceil(perPersonTotal);
    const newTotal = roundedPerson * safePeople;
    roundingAdjustment = newTotal - finalGrandTotal;
    finalGrandTotal = newTotal;
    finalTipAmount = Math.max(0, finalGrandTotal - safeSubtotal - taxAmount);
    perPersonTotal = roundedPerson;
    perPersonTip = finalTipAmount / safePeople;
  }

  const effectiveTipPercent = tipBase > 0 ? (finalTipAmount / tipBase) * 100 : 0;

  return {
    subtotal: round2(safeSubtotal),
    taxAmount: round2(taxAmount),
    tipAmount: round2(finalTipAmount),
    grandTotal: round2(finalGrandTotal),
    perPersonTotal: round2(perPersonTotal),
    perPersonTip: round2(perPersonTip),
    perPersonSubtotal: round2(perPersonSubtotal),
    perPersonTax: round2(perPersonTax),
    roundingAdjustment: round2(roundingAdjustment),
    effectiveTipPercent: round2(effectiveTipPercent),
  };
}

export interface CompoundInterestScheduleRow {
  year: number;
  startBalance: number;
  depositsThisYear: number;
  interestEarnedThisYear: number;
  totalDepositsToDate: number;
  totalInterestToDate: number;
  endBalance: number;
}

export interface CompoundInterestInputs {
  initialPrincipal?: number;
  regularDeposit?: number;
  depositFrequency?: 'monthly' | 'annually';
  annualInterestRate?: number;
  years?: number;
  compoundingFrequency?: 'daily' | 'monthly' | 'quarterly' | 'annually';
  depositTiming?: 'end' | 'beginning';
}

export interface CompoundInterestOutputs {
  futureValue: number;
  totalPrincipalInvested: number;
  totalInterestEarned: number;
  investmentMultiplier: number;
  interestPercentageOfTotal: number;
  schedule: CompoundInterestScheduleRow[];
}

export function calculateCompoundInterestMetrics({
  initialPrincipal = 5000,
  regularDeposit = 500,
  depositFrequency = 'monthly',
  annualInterestRate = 8.0,
  years = 10,
  compoundingFrequency = 'monthly',
  depositTiming = 'end',
}: CompoundInterestInputs): CompoundInterestOutputs {
  const safePrincipal = Math.max(0, initialPrincipal);
  const safeDeposit = Math.max(0, regularDeposit);
  const safeRate = Math.max(0, annualInterestRate) / 100;
  const safeYears = Math.max(1, years);

  const freqMap: Record<string, number> = {
    daily: 365,
    monthly: 12,
    quarterly: 4,
    annually: 1,
  };
  const depPerYear = depositFrequency === 'annually' ? 1 : 12;

  const schedule: CompoundInterestScheduleRow[] = [];
  let currentBalance = safePrincipal;
  let totalDepositsToDate = safePrincipal;

  for (let y = 1; y <= safeYears; y++) {
    const startBalanceOfYear = currentBalance;
    let depositsThisYear = 0;
    let interestEarnedThisYear = 0;

    for (let m = 1; m <= 12; m++) {
      if (depPerYear === 12) {
        if (depositTiming === 'beginning') {
          currentBalance += safeDeposit;
          depositsThisYear += safeDeposit;
          totalDepositsToDate += safeDeposit;
        }
      } else if (depPerYear === 1 && m === 1) {
        if (depositTiming === 'beginning') {
          currentBalance += safeDeposit;
          depositsThisYear += safeDeposit;
          totalDepositsToDate += safeDeposit;
        }
      }

      const monthlyRate = safeRate / 12;
      const monthInterest = currentBalance * monthlyRate;
      currentBalance += monthInterest;
      interestEarnedThisYear += monthInterest;

      if (depPerYear === 12) {
        if (depositTiming === 'end') {
          currentBalance += safeDeposit;
          depositsThisYear += safeDeposit;
          totalDepositsToDate += safeDeposit;
        }
      } else if (depPerYear === 1 && m === 12) {
        if (depositTiming === 'end') {
          currentBalance += safeDeposit;
          depositsThisYear += safeDeposit;
          totalDepositsToDate += safeDeposit;
        }
      }
    }

    const totalInterestToDate = currentBalance - totalDepositsToDate;
    schedule.push({
      year: y,
      startBalance: round2(startBalanceOfYear),
      depositsThisYear: round2(depositsThisYear),
      interestEarnedThisYear: round2(interestEarnedThisYear),
      totalDepositsToDate: round2(totalDepositsToDate),
      totalInterestToDate: round2(Math.max(0, totalInterestToDate)),
      endBalance: round2(currentBalance),
    });
  }

  const finalFutureValue = currentBalance;
  const totalPrincipalInvested = totalDepositsToDate;
  const totalInterestEarned = Math.max(0, finalFutureValue - totalPrincipalInvested);
  const investmentMultiplier = totalPrincipalInvested > 0 ? finalFutureValue / totalPrincipalInvested : 0;
  const interestPercentageOfTotal = finalFutureValue > 0 ? (totalInterestEarned / finalFutureValue) * 100 : 0;

  return {
    futureValue: round2(finalFutureValue),
    totalPrincipalInvested: round2(totalPrincipalInvested),
    totalInterestEarned: round2(totalInterestEarned),
    investmentMultiplier: round2(investmentMultiplier),
    interestPercentageOfTotal: round2(interestPercentageOfTotal),
    schedule,
  };
}

export interface AovCalculatorInputs {
  totalRevenue?: number;
  totalOrders?: number;
  grossMarginPercent?: number;
  targetAdSpendCpa?: number;
  freeShippingThreshold?: number;
  thresholdAdoptionPercent?: number;
  upsellPrice?: number;
  upsellTakeRatePercent?: number;
  upsellCogs?: number;
  bundlePrice?: number;
  bundleTakeRatePercent?: number;
}

export interface AovCalculatorOutputs {
  baselineAov: number;
  baselineGrossProfit: number;
  baselineNetContribution: number;
  baselineBreakEvenRoas: number | null;
  recommendedThreshold: number;
  thresholdLiftPerOrder: number;
  upsellRevenuePerOrder: number;
  upsellProfitPerOrder: number;
  bundleIncrementalPerOrder: number;
  projectedAov: number;
  aovDollarLift: number;
  aovPercentLift: number;
  projectedGrossRevenue: number;
  incrementalRevenue: number;
  projectedGrossProfit: number;
  incrementalGrossProfit: number;
  allowableCac: number;
  allowableCacExpansion: number;
  allowableCacLiftPercent: number;
  projectedBreakEvenRoas: number | null;
  roasBufferImprovement: number;
}

export function calculateAovMetrics({
  totalRevenue = 50000,
  totalOrders = 1000,
  grossMarginPercent = 65,
  targetAdSpendCpa = 22,
  freeShippingThreshold = 65,
  thresholdAdoptionPercent = 15,
  upsellPrice = 18,
  upsellTakeRatePercent = 20,
  upsellCogs = 4,
  bundlePrice = 85,
  bundleTakeRatePercent = 12,
}: AovCalculatorInputs): AovCalculatorOutputs {
  const safeRevenue = Math.max(0, totalRevenue);
  const safeOrders = Math.max(1, totalOrders);
  const safeMargin = Math.min(100, Math.max(0, grossMarginPercent)) / 100;
  const safeCpa = Math.max(0, targetAdSpendCpa);

  // 1. Baseline Metrics
  const baselineAov = round2(safeRevenue / safeOrders);
  const baselineGrossProfit = round2(baselineAov * safeMargin);
  const baselineNetContribution = round2(baselineGrossProfit - safeCpa);
  const baselineBreakEvenRoas = baselineGrossProfit > 0 ? round2(baselineAov / baselineGrossProfit) : null;

  // 2. Recommended Threshold (typically 20-30% above baseline AOV, rounded to nearest $5)
  const recommendedThreshold = Math.max(5, Math.ceil((baselineAov * 1.25) / 5) * 5);

  // 3. Free Shipping Threshold Cart Lift
  let thresholdLiftPerOrder = 0;
  if (freeShippingThreshold > baselineAov) {
    const gap = freeShippingThreshold - baselineAov;
    const qualifyingBasketLift = gap * 0.75;
    thresholdLiftPerOrder = round2(qualifyingBasketLift * (Math.max(0, thresholdAdoptionPercent) / 100));
  }

  // 4. In-Cart / Post-Purchase Upsell Lift
  const safeUpsellPrice = Math.max(0, upsellPrice);
  const safeUpsellTakeRate = Math.min(100, Math.max(0, upsellTakeRatePercent)) / 100;
  const safeUpsellCogs = Math.max(0, upsellCogs);
  const upsellRevenuePerOrder = round2(safeUpsellPrice * safeUpsellTakeRate);
  const upsellProfitPerOrder = round2(Math.max(0, safeUpsellPrice - safeUpsellCogs) * safeUpsellTakeRate);

  // 5. Product Bundle / Multi-Pack Lift
  const safeBundlePrice = Math.max(0, bundlePrice);
  const safeBundleTakeRate = Math.min(100, Math.max(0, bundleTakeRatePercent)) / 100;
  let bundleIncrementalPerOrder = 0;
  if (safeBundlePrice > baselineAov) {
    bundleIncrementalPerOrder = round2((safeBundlePrice - baselineAov) * safeBundleTakeRate);
  }

  // 6. Projected Outputs
  const projectedAov = round2(baselineAov + thresholdLiftPerOrder + upsellRevenuePerOrder + bundleIncrementalPerOrder);
  const aovDollarLift = round2(projectedAov - baselineAov);
  const aovPercentLift = baselineAov > 0 ? round2((aovDollarLift / baselineAov) * 100) : 0;

  const projectedGrossRevenue = round2(projectedAov * safeOrders);
  const incrementalRevenue = round2(projectedGrossRevenue - safeRevenue);

  const incrementalGrossProfitPerOrder = Number(
    (
      thresholdLiftPerOrder * safeMargin +
      upsellProfitPerOrder +
      bundleIncrementalPerOrder * safeMargin
    ).toFixed(4)
  );

  const projectedGrossProfitPerOrder = round2(baselineGrossProfit + incrementalGrossProfitPerOrder);
  const incrementalGrossProfit = round2(incrementalGrossProfitPerOrder * safeOrders);
  const projectedGrossProfit = round2(baselineGrossProfit * safeOrders + incrementalGrossProfit);

  // 7. Allowable CAC Expansion
  const allowableCac = round2(safeCpa + incrementalGrossProfitPerOrder);
  const allowableCacExpansion = round2(incrementalGrossProfitPerOrder);
  const allowableCacLiftPercent = safeCpa > 0 ? round2((allowableCacExpansion / safeCpa) * 100) : 0;

  // 8. Projected Break-Even ROAS
  const projectedBreakEvenRoas = projectedGrossProfitPerOrder > 0 ? round2(projectedAov / projectedGrossProfitPerOrder) : null;
  const roasBufferImprovement = baselineBreakEvenRoas && projectedBreakEvenRoas ? round2(baselineBreakEvenRoas - projectedBreakEvenRoas) : 0;

  return {
    baselineAov,
    baselineGrossProfit,
    baselineNetContribution,
    baselineBreakEvenRoas,
    recommendedThreshold,
    thresholdLiftPerOrder,
    upsellRevenuePerOrder,
    upsellProfitPerOrder,
    bundleIncrementalPerOrder,
    projectedAov,
    aovDollarLift,
    aovPercentLift,
    projectedGrossRevenue,
    incrementalRevenue,
    projectedGrossProfit,
    incrementalGrossProfit,
    allowableCac,
    allowableCacExpansion,
    allowableCacLiftPercent,
    projectedBreakEvenRoas,
    roasBufferImprovement,
  };
}

// ============================================================================
// 2026 HIGH-DEMAND, ULTRA-LOW-COMPETITION CALCULATOR ENGINES
// ============================================================================

import {
  DeMinimisTariffInputs,
  DeMinimisTariffOutputs,
  TikTokSampleRoiInputs,
  TikTokSampleRoiOutputs,
  MorComparisonInputs,
  MorComparisonOutputs,
  StanVsBeaconsInputs,
  StanVsBeaconsOutputs,
  SkoolVsKajabiInputs,
  SkoolVsKajabiOutputs,
  AmazonFbaLowInventoryInputs,
  AmazonFbaLowInventoryOutputs,
  TemuLocalSellerInputs,
  TemuLocalSellerOutputs,
  WhatnotFeeInputs,
  WhatnotFeeOutputs,
  PaypalChannelId,
  PaypalMerchantFeeInputs,
  PaypalMerchantFeeOutputs,
  StripePaymentRail,
  StripeInvoicingTier,
  StripeMerchantFeeInputs,
  StripeMerchantFeeOutputs,
} from '../types/calculator';

/**
 * 1. US De Minimis & Section 301 Tariff Landed Cost Calculator Engine
 */
export function calculateDeMinimisTariffMetrics(inputs: DeMinimisTariffInputs): DeMinimisTariffOutputs {
  const factoryCogs = Math.max(0, Number(inputs.factoryCogs) || 0);
  const airShippingCost = Math.max(0, Number(inputs.airShippingCost) || 0);
  const baseHtsDutyPercent = Math.max(0, Number(inputs.baseHtsDutyPercent) || 0);
  const section301DutyPercent = Math.max(0, Number(inputs.section301DutyPercent) || 0);
  const postalEntryFee = Math.max(0, Number(inputs.postalEntryFee) || 0);
  const retailPrice = Math.max(0, Number(inputs.retailPrice) || 0);
  const oceanFreightPerUnit = Math.max(0, Number(inputs.oceanFreightPerUnit) || 1.50);
  const domestic3plFulfillment = Math.max(0, Number(inputs.domestic3plFulfillment) || 5.50);

  const customsValue = factoryCogs;
  const baseHtsDuty = round2(customsValue * (baseHtsDutyPercent / 100));
  const section301Duty = round2(customsValue * (section301DutyPercent / 100));
  const totalTariffDuty = round2(baseHtsDuty + section301Duty);
  const effectiveDutyRatePercent = customsValue > 0 ? round2((totalTariffDuty / customsValue) * 100) : 0;

  // Direct Air Dropship Landed Cost (Post-2026 de minimis elimination)
  const totalLandedCostAir = round2(factoryCogs + airShippingCost + totalTariffDuty + postalEntryFee);
  // Pre-2026 de minimis exemption ($800 duty-free)
  const pre2026LandedCostAir = round2(factoryCogs + airShippingCost);
  const dutyCostIncreaseDollar = round2(totalLandedCostAir - pre2026LandedCostAir);
  const dutyCostIncreasePercent = pre2026LandedCostAir > 0 ? round2((dutyCostIncreaseDollar / pre2026LandedCostAir) * 100) : 0;

  const airNetProfit = round2(retailPrice - totalLandedCostAir);
  const airNetMarginPercent = retailPrice > 0 ? round2((airNetProfit / retailPrice) * 100) : 0;

  // Local US 3PL Bulk Comparison
  const bulkCustomsDuty = totalTariffDuty;
  const bulkTotalLandedCost = round2(factoryCogs + oceanFreightPerUnit + bulkCustomsDuty + domestic3plFulfillment);
  const bulkNetProfit = round2(retailPrice - bulkTotalLandedCost);
  const bulkNetMarginPercent = retailPrice > 0 ? round2((bulkNetProfit / retailPrice) * 100) : 0;

  const costSavingsPerUnit3pl = round2(totalLandedCostAir - bulkTotalLandedCost);
  const recommendedFulfillmentStrategy: 'direct-air' | 'local-3pl' =
    bulkTotalLandedCost < totalLandedCostAir ? 'local-3pl' : 'direct-air';
  const breakEvenRetailPriceAir = totalLandedCostAir;

  return {
    customsValue,
    baseHtsDuty,
    section301Duty,
    totalTariffDuty,
    effectiveDutyRatePercent,
    postalEntryFee,
    totalLandedCostAir,
    pre2026LandedCostAir,
    dutyCostIncreaseDollar,
    dutyCostIncreasePercent,
    airNetProfit,
    airNetMarginPercent,
    bulkCustomsDuty,
    bulkTotalLandedCost,
    bulkNetProfit,
    bulkNetMarginPercent,
    costSavingsPerUnit3pl,
    recommendedFulfillmentStrategy,
    breakEvenRetailPriceAir,
  };
}

/**
 * 2. TikTok Shop Affiliate Sample ROI & Ghosting Calculator Engine
 */
export function calculateTikTokSampleRoiMetrics(inputs: TikTokSampleRoiInputs): TikTokSampleRoiOutputs {
  const sampleUnitCogs = Math.max(0, Number(inputs.sampleUnitCogs) || 0);
  const samplePostage = Math.max(0, Number(inputs.samplePostage) || 0);
  const samplesSent = Math.max(0, Math.floor(Number(inputs.samplesSent) || 0));
  const creatorPostRatePercent = Math.min(100, Math.max(0, Number(inputs.creatorPostRatePercent) || 0));
  const retailPrice = Math.max(0, Number(inputs.retailPrice) || 0);
  const unitCogs = Math.max(0, Number(inputs.unitCogs) || sampleUnitCogs);
  const unitShipping = Math.max(0, Number(inputs.unitShipping) || samplePostage);
  const tikTokShopFeePercent = Math.max(0, Number(inputs.tikTokShopFeePercent) || 8.0);
  const affiliateCommissionPercent = Math.max(0, Number(inputs.affiliateCommissionPercent) || 0);
  const expectedViewsPerVideo = Math.max(0, Number(inputs.expectedViewsPerVideo) || 0);
  const videoConversionRatePercent = Math.max(0, Number(inputs.videoConversionRatePercent) || 0);

  const costPerSampleSent = round2(sampleUnitCogs + samplePostage);
  const totalSampleCostOutlay = round2(samplesSent * costPerSampleSent);

  const postedVideosCount = Math.round((samplesSent * creatorPostRatePercent) / 100);
  const ghostedCreatorsCount = Math.max(0, samplesSent - postedVideosCount);
  const ghostingRatePercent = round2(100 - creatorPostRatePercent);

  const effectiveCostPerPostedVideo = postedVideosCount > 0 ? round2(totalSampleCostOutlay / postedVideosCount) : totalSampleCostOutlay;

  const projectedTotalViews = Math.round(postedVideosCount * expectedViewsPerVideo);
  const projectedOrders = Math.round((projectedTotalViews * (videoConversionRatePercent / 100)));
  const projectedGmv = round2(projectedOrders * retailPrice);

  const totalAffiliateCommission = round2(projectedGmv * (affiliateCommissionPercent / 100));
  const totalTikTokFees = round2(projectedGmv * (tikTokShopFeePercent / 100));
  const totalFulfillmentCost = round2(projectedOrders * (unitCogs + unitShipping));

  const netCampaignProfit = round2(projectedGmv - totalFulfillmentCost - totalTikTokFees - totalAffiliateCommission - totalSampleCostOutlay);
  const campaignRoiPercent = totalSampleCostOutlay > 0 ? round2((netCampaignProfit / totalSampleCostOutlay) * 100) : 0;

  const unitProfitBeforeSample = retailPrice - (unitCogs + unitShipping) - (retailPrice * (tikTokShopFeePercent / 100)) - (retailPrice * (affiliateCommissionPercent / 100));
  const breakEvenOrdersNeeded = unitProfitBeforeSample > 0 ? Math.ceil(totalSampleCostOutlay / unitProfitBeforeSample) : 0;

  const ordersPerView = (videoConversionRatePercent / 100);
  const totalViewsNeeded = (ordersPerView > 0 && unitProfitBeforeSample > 0) ? Math.ceil(breakEvenOrdersNeeded / ordersPerView) : 0;
  const breakEvenViewsPerVideo = postedVideosCount > 0 ? Math.ceil(totalViewsNeeded / postedVideosCount) : 0;

  const profitPerSentSample = samplesSent > 0 ? round2(netCampaignProfit / samplesSent) : 0;
  const campaignVerdict: 'profitable' | 'subsidized' | 'loss' =
    netCampaignProfit > 0 ? 'profitable' : netCampaignProfit >= -totalSampleCostOutlay * 0.5 ? 'subsidized' : 'loss';

  return {
    totalSampleCostOutlay,
    costPerSampleSent,
    postedVideosCount,
    ghostedCreatorsCount,
    ghostingRatePercent,
    effectiveCostPerPostedVideo,
    projectedTotalViews,
    projectedOrders,
    projectedGmv,
    totalAffiliateCommission,
    totalTikTokFees,
    totalFulfillmentCost,
    netCampaignProfit,
    campaignRoiPercent,
    breakEvenOrdersNeeded,
    breakEvenViewsPerVideo,
    profitPerSentSample,
    campaignVerdict,
  };
}

/**
 * 3. Polar.sh vs. Lemon Squeezy vs. Paddle MoR Comparator Engine
 */
export function calculateMorComparisonMetrics(inputs: MorComparisonInputs): MorComparisonOutputs {
  const monthlyMrr = Math.max(0, Number(inputs.monthlyMrr) || 0);
  const averageTicketPrice = Math.max(0.50, Number(inputs.averageTicketPrice) || 29.00);
  const internationalCardPercent = Math.min(100, Math.max(0, Number(inputs.internationalCardPercent) || 0));
  const paypalCheckoutPercent = Math.min(100, Math.max(0, Number(inputs.paypalCheckoutPercent) || 0));
  const monthlyPayoutsCount = Math.max(1, Math.floor(Number(inputs.monthlyPayoutsCount) || 2));

  const monthlyTransactions = Math.max(1, Math.round(monthlyMrr / averageTicketPrice));

  // Polar.sh: 4% + $0.40 flat
  const polarBasePercent = round2(monthlyMrr * 0.04);
  const polarBaseFixed = round2(monthlyTransactions * 0.40);
  const polarSurcharges = 0;
  const polarPayouts = 0;
  const polarTotalFees = round2(polarBasePercent + polarBaseFixed);
  const polarEffectiveTakeRate = monthlyMrr > 0 ? round2((polarTotalFees / monthlyMrr) * 100) : 0;
  const polarNetMonthly = round2(monthlyMrr - polarTotalFees);

  // Lemon Squeezy: 5% + $0.50 + 1.5% int'l + 1.5% PayPal + $0.50 payout
  const lemonBasePercent = round2(monthlyMrr * 0.05);
  const lemonBaseFixed = round2(monthlyTransactions * 0.50);
  const lemonIntlVolume = monthlyMrr * (internationalCardPercent / 100);
  const lemonPaypalVolume = monthlyMrr * (paypalCheckoutPercent / 100);
  const lemonSurcharges = round2((lemonIntlVolume * 0.015) + (lemonPaypalVolume * 0.015));
  const lemonPayouts = round2(monthlyPayoutsCount * 0.50);
  const lemonTotalFees = round2(lemonBasePercent + lemonBaseFixed + lemonSurcharges + lemonPayouts);
  const lemonEffectiveTakeRate = monthlyMrr > 0 ? round2((lemonTotalFees / monthlyMrr) * 100) : 0;
  const lemonNetMonthly = round2(monthlyMrr - lemonTotalFees);

  // Paddle: 5% + $0.50 + 1% int'l FX buffer
  const paddleBasePercent = round2(monthlyMrr * 0.05);
  const paddleBaseFixed = round2(monthlyTransactions * 0.50);
  const paddleSurcharges = round2(lemonIntlVolume * 0.01);
  const paddlePayouts = 0;
  const paddleTotalFees = round2(paddleBasePercent + paddleBaseFixed + paddleSurcharges + paddlePayouts);
  const paddleEffectiveTakeRate = monthlyMrr > 0 ? round2((paddleTotalFees / monthlyMrr) * 100) : 0;
  const paddleNetMonthly = round2(monthlyMrr - paddleTotalFees);

  const polarVsLemonAnnualSavings = round2((lemonTotalFees - polarTotalFees) * 12);
  const polarVsPaddleAnnualSavings = round2((paddleTotalFees - polarTotalFees) * 12);

  const bestProvider = polarNetMonthly >= lemonNetMonthly && polarNetMonthly >= paddleNetMonthly
    ? 'Polar.sh'
    : lemonNetMonthly >= paddleNetMonthly ? 'Lemon Squeezy' : 'Paddle';

  return {
    monthlyTransactions,
    polar: {
      name: 'Polar.sh',
      basePercentFee: polarBasePercent,
      baseFixedFee: polarBaseFixed,
      surchargesAmount: polarSurcharges,
      payoutFeesAmount: polarPayouts,
      totalFeesAmount: polarTotalFees,
      effectiveTakeRatePercent: polarEffectiveTakeRate,
      monthlyNetPayout: polarNetMonthly,
      annualNetPayout: round2(polarNetMonthly * 12),
    },
    lemonSqueezy: {
      name: 'Lemon Squeezy',
      basePercentFee: lemonBasePercent,
      baseFixedFee: lemonBaseFixed,
      surchargesAmount: lemonSurcharges,
      payoutFeesAmount: lemonPayouts,
      totalFeesAmount: lemonTotalFees,
      effectiveTakeRatePercent: lemonEffectiveTakeRate,
      monthlyNetPayout: lemonNetMonthly,
      annualNetPayout: round2(lemonNetMonthly * 12),
    },
    paddle: {
      name: 'Paddle',
      basePercentFee: paddleBasePercent,
      baseFixedFee: paddleBaseFixed,
      surchargesAmount: paddleSurcharges,
      payoutFeesAmount: paddlePayouts,
      totalFeesAmount: paddleTotalFees,
      effectiveTakeRatePercent: paddleEffectiveTakeRate,
      monthlyNetPayout: paddleNetMonthly,
      annualNetPayout: round2(paddleNetMonthly * 12),
    },
    bestProvider,
    polarVsLemonAnnualSavings,
    polarVsPaddleAnnualSavings,
  };
}

/**
 * 4. Stan Store vs. Beacons Creator Break-Even Calculator Engine
 */
export function calculateStanVsBeaconsMetrics(inputs: StanVsBeaconsInputs): StanVsBeaconsOutputs {
  const monthlySalesRevenue = Math.max(0, Number(inputs.monthlySalesRevenue) || 0);
  const averageOrderValue = Math.max(1.00, Number(inputs.averageOrderValue) || 35.00);
  const stanTier = inputs.stanTier === 'pro' ? 'pro' : 'creator';
  const beaconsTier = inputs.beaconsTier === 'vip' ? 'vip' : 'free';
  const stripePercent = inputs.stripePercent !== undefined ? Number(inputs.stripePercent) : 2.9;
  const stripeFixed = inputs.stripeFixed !== undefined ? Number(inputs.stripeFixed) : 0.30;

  const monthlyOrders = Math.max(1, Math.round(monthlySalesRevenue / averageOrderValue));

  const stanSubscriptionFee = stanTier === 'pro' ? 99.00 : 29.00;
  const stanPlatformTransactionFee = 0;
  const stanStripeFees = round2((monthlySalesRevenue * (stripePercent / 100)) + (monthlyOrders * stripeFixed));
  const stanTotalCost = round2(stanSubscriptionFee + stanPlatformTransactionFee + stanStripeFees);
  const stanNetPayout = round2(monthlySalesRevenue - stanTotalCost);
  const stanEffectiveTakeRatePercent = monthlySalesRevenue > 0 ? round2((stanTotalCost / monthlySalesRevenue) * 100) : 0;

  const beaconsSubscriptionFee = beaconsTier === 'vip' ? 10.00 : 0.00;
  const beaconsPlatformTransactionFee = round2(monthlySalesRevenue * 0.09);
  const beaconsStripeFees = round2((monthlySalesRevenue * (stripePercent / 100)) + (monthlyOrders * stripeFixed));
  const beaconsTotalCost = round2(beaconsSubscriptionFee + beaconsPlatformTransactionFee + beaconsStripeFees);
  const beaconsNetPayout = round2(monthlySalesRevenue - beaconsTotalCost);
  const beaconsEffectiveTakeRatePercent = monthlySalesRevenue > 0 ? round2((beaconsTotalCost / monthlySalesRevenue) * 100) : 0;

  const monthlyDifference = round2(stanNetPayout - beaconsNetPayout);
  const annualDifference = round2(monthlyDifference * 12);

  const crossoverMonthlyRevenue = round2((stanSubscriptionFee - beaconsSubscriptionFee) / 0.09);
  const cheaperPlatform: 'stan' | 'beacons' = monthlySalesRevenue >= crossoverMonthlyRevenue ? 'stan' : 'beacons';

  return {
    monthlyOrders,
    stanSubscriptionFee,
    stanPlatformTransactionFee,
    stanStripeFees,
    stanTotalCost,
    stanNetPayout,
    stanEffectiveTakeRatePercent,
    beaconsSubscriptionFee,
    beaconsPlatformTransactionFee,
    beaconsStripeFees,
    beaconsTotalCost,
    beaconsNetPayout,
    beaconsEffectiveTakeRatePercent,
    monthlyDifference,
    annualDifference,
    crossoverMonthlyRevenue,
    cheaperPlatform,
  };
}

/**
 * 5. Skool vs. Circle vs. Kajabi Total Cost Calculator Engine
 */
export function calculateSkoolVsKajabiMetrics(inputs: SkoolVsKajabiInputs): SkoolVsKajabiOutputs {
  const memberCount = Math.max(0, Math.floor(Number(inputs.memberCount) || 0));
  const monthlyPricePerMember = Math.max(0, Number(inputs.monthlyPricePerMember) || 0);
  const skoolPlan = inputs.skoolPlan === 'hobby' ? 'hobby' : 'pro';
  const circlePlan = inputs.circlePlan === 'pro' ? 'pro' : 'basic';

  const monthlyMrr = round2(memberCount * monthlyPricePerMember);
  const annualGmv = round2(monthlyMrr * 12);

  const skoolFixedFee = skoolPlan === 'hobby' ? 9.00 : 99.00;
  const skoolTransactionFee = skoolPlan === 'hobby'
    ? round2(monthlyMrr * 0.10)
    : round2((monthlyMrr * 0.029) + (memberCount * 0.30));
  const skoolTotalCost = round2(skoolFixedFee + skoolTransactionFee);
  const skoolNetKeepMonthly = round2(monthlyMrr - skoolTotalCost);
  const skoolNetKeepAnnual = round2(skoolNetKeepMonthly * 12);
  const skoolEffectiveFeePercent = monthlyMrr > 0 ? round2((skoolTotalCost / monthlyMrr) * 100) : 0;

  const circleFixedFee = circlePlan === 'pro' ? 199.00 : 99.00;
  const circleTxPercent = circlePlan === 'pro' ? 0.01 : 0.02;
  const circleTransactionFee = round2(monthlyMrr * circleTxPercent);
  const circleStripeFee = round2((monthlyMrr * 0.029) + (memberCount * 0.30));
  const circleTotalCost = round2(circleFixedFee + circleTransactionFee + circleStripeFee);
  const circleNetKeepMonthly = round2(monthlyMrr - circleTotalCost);
  const circleNetKeepAnnual = round2(circleNetKeepMonthly * 12);
  const circleEffectiveFeePercent = monthlyMrr > 0 ? round2((circleTotalCost / monthlyMrr) * 100) : 0;

  const kajabiFixedFee = 149.00;
  const kajabiStripeFee = round2((monthlyMrr * 0.029) + (memberCount * 0.30));
  const kajabiTotalCost = round2(kajabiFixedFee + kajabiStripeFee);
  const kajabiNetKeepMonthly = round2(monthlyMrr - kajabiTotalCost);
  const kajabiNetKeepAnnual = round2(kajabiNetKeepMonthly * 12);
  const kajabiEffectiveFeePercent = monthlyMrr > 0 ? round2((kajabiTotalCost / monthlyMrr) * 100) : 0;

  const skoolHobbyToProCrossoverMrr = round2((99 - 9) / (0.10 - 0.029));

  let bestPlatformForScale: 'skool' | 'circle' | 'kajabi' = 'skool';
  if (kajabiNetKeepMonthly >= skoolNetKeepMonthly && kajabiNetKeepMonthly >= circleNetKeepMonthly) {
    bestPlatformForScale = 'kajabi';
  } else if (circleNetKeepMonthly >= skoolNetKeepMonthly) {
    bestPlatformForScale = 'circle';
  }

  const skoolVsKajabiMonthlySavings = round2(skoolNetKeepMonthly - kajabiNetKeepMonthly);

  return {
    monthlyMrr,
    annualGmv,
    skoolFixedFee,
    skoolTransactionFee,
    skoolTotalCost,
    skoolNetKeepMonthly,
    skoolNetKeepAnnual,
    skoolEffectiveFeePercent,
    circleFixedFee,
    circleTransactionFee,
    circleStripeFee,
    circleTotalCost,
    circleNetKeepMonthly,
    circleNetKeepAnnual,
    circleEffectiveFeePercent,
    kajabiFixedFee,
    kajabiStripeFee,
    kajabiTotalCost,
    kajabiNetKeepMonthly,
    kajabiNetKeepAnnual,
    kajabiEffectiveFeePercent,
    bestPlatformForScale,
    skoolHobbyToProCrossoverMrr,
    skoolVsKajabiMonthlySavings,
  };
}

/**
 * 6. Amazon FBA 2026 Low-Inventory, 3.5% Fuel, Peak & Inbound Placement Calculator Engine
 */
export function calculateAmazonFbaLowInventoryMetrics(inputs: AmazonFbaLowInventoryInputs): AmazonFbaLowInventoryOutputs {
  const monthlyUnitsSold = Math.max(0, Math.floor(Number(inputs.monthlyUnitsSold) || 0));
  const productPrice = Math.max(0, Number(inputs.productPrice) || 0);
  const standardFbaFee = Math.max(0, Number(inputs.standardFbaFee) || 0);
  const sizeTier = inputs.sizeTier || 'large_standard_under_3lb';
  const daysOfSupplyBracket = inputs.daysOfSupplyBracket || 'under_14';
  const inboundStrategy = inputs.inboundStrategy || 'minimal_single';
  const includeFuelSurcharge = Boolean(inputs.includeFuelSurcharge);
  const isHolidayPeak = Boolean(inputs.isHolidayPeak);
  const thirdPartyPrepFeePerUnit = round2(Math.max(0, Number(inputs.thirdPartyPrepFeePerUnit) || 0));

  const lowInventorySchedule: Record<string, Record<string, number>> = {
    under_14: {
      small_standard: 0.89,
      large_standard_under_3lb: 0.97,
      large_standard_over_3lb: 1.11,
      large_bulky: 1.85,
    },
    '14_to_20': {
      small_standard: 0.63,
      large_standard_under_3lb: 0.70,
      large_standard_over_3lb: 0.87,
      large_bulky: 1.25,
    },
    '21_to_27': {
      small_standard: 0.32,
      large_standard_under_3lb: 0.36,
      large_standard_over_3lb: 0.47,
      large_bulky: 0.65,
    },
  };
  const bracketRates = lowInventorySchedule[daysOfSupplyBracket];
  const lowInventoryFeePerUnit = bracketRates
    ? (bracketRates[sizeTier] ?? bracketRates.large_standard_under_3lb)
    : 0.00;

  let inboundPlacementFeePerUnit = 0;
  if (inboundStrategy === 'amazon_optimized') {
    inboundPlacementFeePerUnit = 0.00;
  } else if (inboundStrategy === 'partial_split') {
    inboundPlacementFeePerUnit = sizeTier === 'small_standard' ? 0.12 : sizeTier === 'large_bulky' ? 0.68 : 0.20;
  } else {
    inboundPlacementFeePerUnit = sizeTier === 'small_standard' ? 0.21 : sizeTier === 'large_bulky' ? 2.16 : 0.42;
  }

  const holidayPeakDeltas: Record<string, number> = {
    small_standard: 0.19,
    large_standard_under_3lb: 0.32,
    large_standard_over_3lb: 0.39,
    large_bulky: 1.04,
  };
  const holidayPeakSurchargePerUnit = isHolidayPeak
    ? (holidayPeakDeltas[sizeTier] ?? 0.32)
    : 0.00;
  const effectiveFulfillmentBasePerUnit = round2(standardFbaFee + holidayPeakSurchargePerUnit);
  const fuelSurchargePerUnit = includeFuelSurcharge
    ? round2(effectiveFulfillmentBasePerUnit * 0.035)
    : 0.00;

  const avoidableSurchargesPerUnit = round2(lowInventoryFeePerUnit + inboundPlacementFeePerUnit);
  const structuralSurchargesPerUnit = round2(
    holidayPeakSurchargePerUnit + fuelSurchargePerUnit + thirdPartyPrepFeePerUnit
  );
  const totalNew2026FeesPerUnit = round2(avoidableSurchargesPerUnit + structuralSurchargesPerUnit);
  const totalFbaFeesPerUnit = round2(standardFbaFee + totalNew2026FeesPerUnit);

  const monthlyLowInventoryPenalty = round2(monthlyUnitsSold * lowInventoryFeePerUnit);
  const monthlyInboundPlacementCost = round2(monthlyUnitsSold * inboundPlacementFeePerUnit);
  const monthlyAvoidableSurcharges = round2(monthlyUnitsSold * avoidableSurchargesPerUnit);
  const monthlyPeakSurcharge = round2(monthlyUnitsSold * holidayPeakSurchargePerUnit);
  const monthlyFuelSurcharge = round2(monthlyUnitsSold * fuelSurchargePerUnit);
  const monthlyPrepCost = round2(monthlyUnitsSold * thirdPartyPrepFeePerUnit);
  const totalMonthly2026FeeDrag = round2(monthlyUnitsSold * totalNew2026FeesPerUnit);
  const annualFeeDrag = round2(totalMonthly2026FeeDrag * 12);

  const marginErosionPercent = productPrice > 0 ? round2((totalNew2026FeesPerUnit / productPrice) * 100) : 0;
  const isPenaltyExempt = daysOfSupplyBracket === '28_plus';
  const daysToAvoidPenalty = 28;
  const dailyRunRate = monthlyUnitsSold / 30;
  const reorderTargetUnitsToExempt = Math.ceil(dailyRunRate * 35);

  return {
    lowInventoryFeePerUnit,
    inboundPlacementFeePerUnit,
    holidayPeakSurchargePerUnit,
    effectiveFulfillmentBasePerUnit,
    fuelSurchargePerUnit,
    thirdPartyPrepFeePerUnit,
    avoidableSurchargesPerUnit,
    structuralSurchargesPerUnit,
    totalNew2026FeesPerUnit,
    totalFbaFeesPerUnit,
    monthlyLowInventoryPenalty,
    monthlyInboundPlacementCost,
    monthlyAvoidableSurcharges,
    monthlyPeakSurcharge,
    monthlyFuelSurcharge,
    monthlyPrepCost,
    totalMonthly2026FeeDrag,
    annualFeeDrag,
    marginErosionPercent,
    daysToAvoidPenalty,
    reorderTargetUnitsToExempt,
    isPenaltyExempt,
  };
}

/**
 * 7. Temu Local Seller (US & UK) Profit & VAT Calculator Engine
 */
export function calculateTemuLocalSellerMetrics(inputs: TemuLocalSellerInputs): TemuLocalSellerOutputs {
  const region = inputs.region || 'US';
  const sellingPrice = Math.max(0, Number(inputs.sellingPrice) || 0);
  const factoryCogs = Math.max(0, Number(inputs.factoryCogs) || 0);
  const bulkFreightPerUnit = Math.max(0, Number(inputs.bulkFreightPerUnit) || 0);
  const dutyRatePercent = Math.max(0, Number(inputs.dutyRatePercent) || 0);
  const domesticFulfillmentCost = Math.max(0, Number(inputs.domesticFulfillmentCost) || 0);
  const temuCommissionPercent = Math.max(0, Number(inputs.temuCommissionPercent) || 5.0);
  const amazonPriceCeiling = Math.max(0, Number(inputs.amazonPriceCeiling) || round2(sellingPrice * 1.25));

  const customsValue = factoryCogs;
  const importDutyAmount = round2(customsValue * (dutyRatePercent / 100));
  const landedCostToWarehouse = round2(factoryCogs + bulkFreightPerUnit + importDutyAmount);

  let ukVatAmount = 0;
  let effectiveVatCost = 0;
  if (region === 'UK') {
    const vatBase = customsValue + bulkFreightPerUnit + importDutyAmount;
    ukVatAmount = round2(vatBase * 0.20);
    effectiveVatCost = inputs.isUkVatRegistered ? 0 : ukVatAmount;
  }

  const temuPlatformFee = round2(sellingPrice * (temuCommissionPercent / 100));
  const totalCostPerUnit = round2(landedCostToWarehouse + effectiveVatCost + domesticFulfillmentCost + temuPlatformFee);
  const netProfitPerUnit = round2(sellingPrice - totalCostPerUnit);
  const netMarginPercent = sellingPrice > 0 ? round2((netProfitPerUnit / sellingPrice) * 100) : 0;
  const breakEvenPrice = totalCostPerUnit;

  const priceAdvantageDollar = round2(amazonPriceCeiling - sellingPrice);
  const priceAdvantagePercent = amazonPriceCeiling > 0 ? round2((priceAdvantageDollar / amazonPriceCeiling) * 100) : 0;

  const status: 'highly-profitable' | 'competitive' | 'unprofitable' =
    netMarginPercent >= 20 ? 'highly-profitable' : netMarginPercent > 0 ? 'competitive' : 'unprofitable';

  return {
    customsValue,
    importDutyAmount,
    landedCostToWarehouse,
    ukVatAmount,
    effectiveVatCost,
    temuPlatformFee,
    domesticFulfillmentCost,
    totalCostPerUnit,
    netProfitPerUnit,
    netMarginPercent,
    breakEvenPrice,
    amazonPriceCeiling,
    priceAdvantageDollar,
    priceAdvantagePercent,
    status,
  };
}

/**
 * 8. Whatnot Live Stream Break-Even & Category Fee Calculator Engine
 */
export function calculateWhatnotFeeMetrics(inputs: WhatnotFeeInputs): WhatnotFeeOutputs {
  const sellingPrice = Math.max(0, Number(inputs.sellingPrice) || 0);
  const itemCogs = Math.max(0, Number(inputs.itemCogs) || 0);
  const category = inputs.category || 'standard';
  const shippingMode = inputs.shippingMode || 'buyer_paid';
  const sellerShippingCost = shippingMode === 'seller_subsidized' ? Math.max(0, Number(inputs.sellerShippingCost) || 0) : 0;

  const giveawaysCount = Math.max(0, Math.floor(Number(inputs.giveawaysCount) || 0));
  const giveawayItemCost = Math.max(0, Number(inputs.giveawayItemCost) || 0);
  const giveawayShippingCost = Math.max(0, Number(inputs.giveawayShippingCost) || 0);
  const totalLotsSoldInStream = Math.max(1, Math.floor(Number(inputs.totalLotsSoldInStream) || 20));

  let standardRate = 8.0;
  if (category === 'coins_bullion') standardRate = 4.0;
  else if (category === 'electronics') standardRate = 5.0;

  let commissionFee = 0;
  let highValueDiscountApplied = false;
  if (sellingPrice > 1500) {
    highValueDiscountApplied = true;
    const baseCut = 1500 * (standardRate / 100);
    const excessCut = (sellingPrice - 1500) * 0.01;
    commissionFee = round2(baseCut + excessCut);
  } else {
    commissionFee = round2(sellingPrice * (standardRate / 100));
  }

  const paymentProcessingFee = round2((sellingPrice * 0.029) + 0.30);
  const totalWhatnotFees = round2(commissionFee + paymentProcessingFee);

  const netPayoutBeforeGiveaways = round2(sellingPrice - totalWhatnotFees - sellerShippingCost);

  const giveawayTotalCost = round2(giveawaysCount * (giveawayItemCost + giveawayShippingCost));
  const giveawayCostPerSale = round2(giveawayTotalCost / totalLotsSoldInStream);

  const totalSellerCostPerOrder = round2(itemCogs + sellerShippingCost + totalWhatnotFees + giveawayCostPerSale);
  const finalNetProfitPerItem = round2(sellingPrice - totalSellerCostPerOrder);
  const finalNetMarginPercent = sellingPrice > 0 ? round2((finalNetProfitPerItem / sellingPrice) * 100) : 0;

  const fixedBurden = itemCogs + sellerShippingCost + giveawayCostPerSale + 0.30;
  const variableKeptRate = 1 - (standardRate / 100) - 0.029;
  const breakEvenAuctionStartBid = variableKeptRate > 0 ? round2(fixedBurden / variableKeptRate) : 0;

  return {
    commissionPercent: standardRate,
    commissionFee,
    highValueDiscountApplied,
    paymentProcessingFee,
    totalWhatnotFees,
    netPayoutBeforeGiveaways,
    giveawayTotalCost,
    giveawayCostPerSale,
    totalSellerCostPerOrder,
    finalNetProfitPerItem,
    finalNetMarginPercent,
    breakEvenAuctionStartBid,
  };
}


/**
 * Reverse "Solve for Target Net Profit" Engine
 * Given a desired target net cash profit per unit and fee structure,
 * algebraically back-solves the exact retail price required to achieve it.
 */
export interface ReversePriceResult {
  targetNetProfit: number;
  requiredRetailPrice: number;
  requiredGrossRevenue: number;
  totalPlatformFees: number;
  totalFulfillmentCost: number;
  totalMarketingCost: number;
  actualNetProfit: number;
  netMarginPercent: number;
  breakEvenRoas: number | null;
  combinedFeeRatePercent: number;
  isAchievable: boolean;
  unachievableReason?: string;
}

export function calculateReversePriceForTargetNetProfit(
  targetNetProfit: number,
  inputs: CalculatorInputs
): ReversePriceResult {
  const target = Math.max(0, Number(targetNetProfit) || 0);
  const discount = Math.max(0, Number(inputs.discount) || 0);
  const shippingCharged = Math.max(0, Number(inputs.shippingCharged) || 0);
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

  // Rate of fees applied to Gross Revenue (P - D + S_charge)
  const rateGross = (referralFeePercent + processingFeePercent + offsiteAdsPercent + surchargePercent + refundRatePercent) / 100;
  // Rate of fees applied to Net Product Price (P - D)
  const rateAffiliate = affiliatePercent / 100;
  const combinedFeeRate = rateGross + rateAffiliate;
  const combinedFeeRatePercent = round2(combinedFeeRate * 100);

  // Fixed costs: listing, processing fixed, cogs, shipping cost, additional, ad CPA
  const totalFixedCosts = listingFeeFixed + processingFeeFixed + cogs + shippingCost + additionalCostFixed + adSpendCpa;

  if (combinedFeeRate >= 1) {
    return {
      targetNetProfit: target,
      requiredRetailPrice: 0,
      requiredGrossRevenue: 0,
      totalPlatformFees: 0,
      totalFulfillmentCost: round2(cogs + shippingCost + additionalCostFixed),
      totalMarketingCost: round2(adSpendCpa),
      actualNetProfit: 0,
      netMarginPercent: 0,
      breakEvenRoas: null,
      combinedFeeRatePercent,
      isAchievable: false,
      unachievableReason: `Combined percentage fees (${combinedFeeRatePercent}%) absorb 100% or more of revenue, making this net profit mathematically unachievable.`,
    };
  }

  // Formula:
  // Net Profit = (X + S_charge)*(1 - rateGross) - X*rateAffiliate - totalFixedCosts
  // Target = X*(1 - combinedFeeRate) + S_charge*(1 - rateGross) - totalFixedCosts
  // X = (Target + totalFixedCosts - S_charge*(1 - rateGross)) / (1 - combinedFeeRate)
  const rawX = (target + totalFixedCosts - (shippingCharged * (1 - rateGross))) / (1 - combinedFeeRate);
  const rawPrice = Math.max(0, rawX + discount);
  const requiredRetailPrice = round2(rawPrice);

  // Run full forward order metrics using this required retail price to guarantee perfect display reconciliation
  const outputs = calculateOrderMetrics({
    ...inputs,
    price: requiredRetailPrice,
  });

  return {
    targetNetProfit: target,
    requiredRetailPrice,
    requiredGrossRevenue: outputs.grossRevenue,
    totalPlatformFees: outputs.totalPlatformFees,
    totalFulfillmentCost: outputs.totalFulfillmentCost,
    totalMarketingCost: outputs.adSpendCpa,
    actualNetProfit: outputs.netProfit,
    netMarginPercent: outputs.netMarginPercent,
    breakEvenRoas: outputs.breakEvenRoas,
    combinedFeeRatePercent,
    isAchievable: true,
  };
}


// =========================================================================
// 2026 FLAGSHIP WORKBENCH CALCULATION ENGINES
// =========================================================================

export interface CodRtoInputs {
  totalOrders: number;
  sellingPrice: number;
  cogs: number;
  prepaidSharePercent: number;
  codDeliverySuccessPercent: number;
  prepaidDeliverySuccessPercent: number;
  forwardShippingCost: number;
  reverseShippingCost: number;
  codFeePercent: number;
  codFeeFixed: number;
  gatewayFeePercent: number;
  gatewayFeeFixed: number;
  damageRatePercent: number;
  adSpendPerOrder: number;
}

export interface CodRtoOutputs {
  codOrders: number;
  prepaidOrders: number;
  codDeliveredOrders: number;
  codRtoOrders: number;
  prepaidDeliveredOrders: number;
  prepaidReturnedOrders: number;
  totalDeliveredOrders: number;
  totalRtoOrders: number;
  deliveredRevenue: number;
  lostRtoRevenue: number;
  totalCogsDelivered: number;
  inventoryDamageLoss: number;
  forwardShippingTotal: number;
  returnShippingTotal: number;
  totalShippingCost: number;
  codFeesTotal: number;
  gatewayFeesTotal: number;
  totalAdSpend: number;
  totalDeductions: number;
  netProfit: number;
  netMarginPercent: number;
  profitPerDeliveredOrder: number;
  realizedRoas: number;
  phantomRoas: number;
  breakEvenRtoPercent: number;
}

export function calculateCodRtoMetrics(inputs: CodRtoInputs): CodRtoOutputs {
  const {
    totalOrders,
    sellingPrice,
    cogs,
    prepaidSharePercent,
    codDeliverySuccessPercent,
    prepaidDeliverySuccessPercent,
    forwardShippingCost,
    reverseShippingCost,
    codFeePercent,
    codFeeFixed,
    gatewayFeePercent,
    gatewayFeeFixed,
    damageRatePercent,
    adSpendPerOrder,
  } = inputs;

  const codSharePercent = Math.max(0, 100 - prepaidSharePercent);
  const codOrders = Math.round(totalOrders * (codSharePercent / 100));
  const prepaidOrders = Math.max(0, totalOrders - codOrders);

  const codDeliveredOrders = Math.round(codOrders * (codDeliverySuccessPercent / 100));
  const codRtoOrders = Math.max(0, codOrders - codDeliveredOrders);

  const prepaidDeliveredOrders = Math.round(prepaidOrders * (prepaidDeliverySuccessPercent / 100));
  const prepaidReturnedOrders = Math.max(0, prepaidOrders - prepaidDeliveredOrders);

  const totalDeliveredOrders = codDeliveredOrders + prepaidDeliveredOrders;
  const totalRtoOrders = codRtoOrders + prepaidReturnedOrders;

  const deliveredRevenue = round2(totalDeliveredOrders * sellingPrice);
  const lostRtoRevenue = round2(totalRtoOrders * sellingPrice);

  const totalCogsDelivered = round2(totalDeliveredOrders * cogs);
  const inventoryDamageLoss = round2(totalRtoOrders * (cogs * (damageRatePercent / 100)));

  const forwardShippingTotal = round2(totalOrders * forwardShippingCost);
  const returnShippingTotal = round2(totalRtoOrders * reverseShippingCost);
  const totalShippingCost = round2(forwardShippingTotal + returnShippingTotal);

  const codFeesTotal = round2(
    codDeliveredOrders * (sellingPrice * (codFeePercent / 100) + codFeeFixed)
  );
  const gatewayFeesTotal = round2(
    prepaidOrders * (sellingPrice * (gatewayFeePercent / 100) + gatewayFeeFixed)
  );

  const totalAdSpend = round2(totalOrders * adSpendPerOrder);

  const totalDeductions = round2(
    totalCogsDelivered +
      inventoryDamageLoss +
      totalShippingCost +
      codFeesTotal +
      gatewayFeesTotal +
      totalAdSpend
  );

  const netProfit = round2(deliveredRevenue - totalDeductions);
  const netMarginPercent =
    deliveredRevenue > 0 ? round2((netProfit / deliveredRevenue) * 100) : 0;
  const profitPerDeliveredOrder =
    totalDeliveredOrders > 0 ? round2(netProfit / totalDeliveredOrders) : 0;

  const realizedRoas = totalAdSpend > 0 ? round2(deliveredRevenue / totalAdSpend) : 0;
  const phantomRoas =
    totalAdSpend > 0 ? round2((totalOrders * sellingPrice) / totalAdSpend) : 0;

  const contributionPerDelivered =
    sellingPrice - cogs - forwardShippingCost - (sellingPrice * (codFeePercent / 100) + codFeeFixed);
  const drainPerRto =
    forwardShippingCost + reverseShippingCost + cogs * (damageRatePercent / 100);
  const breakEvenRtoRatio =
    contributionPerDelivered + drainPerRto > 0
      ? (contributionPerDelivered - (totalAdSpend / Math.max(1, totalOrders))) /
        (contributionPerDelivered + drainPerRto)
      : 0;
  const breakEvenRtoPercent = round2(Math.max(0, Math.min(100, (1 - breakEvenRtoRatio) * 100)));

  return {
    codOrders,
    prepaidOrders,
    codDeliveredOrders,
    codRtoOrders,
    prepaidDeliveredOrders,
    prepaidReturnedOrders,
    totalDeliveredOrders,
    totalRtoOrders,
    deliveredRevenue,
    lostRtoRevenue,
    totalCogsDelivered,
    inventoryDamageLoss,
    forwardShippingTotal,
    returnShippingTotal,
    totalShippingCost,
    codFeesTotal,
    gatewayFeesTotal,
    totalAdSpend,
    totalDeductions,
    netProfit,
    netMarginPercent,
    profitPerDeliveredOrder,
    realizedRoas,
    phantomRoas,
    breakEvenRtoPercent,
  };
}

export interface TikTokGmvMaxVsMetaInputs {
  adBudget: number;
  aov: number;
  cogs: number;
  metaCpm: number;
  metaCtr: number;
  metaCvr: number;
  metaGatewayPercent: number;
  metaGatewayFixed: number;
  tiktokCpm: number;
  tiktokCtr: number;
  tiktokShopCvr: number;
  tiktokPlatformPercent: number;
  tiktokAffiliatePercent: number;
  freeSamplesCount: number;
  sampleShippingCost: number;
  promoSubsidyPerUnit: number;
}

export interface TikTokGmvMaxVsMetaOutputs {
  meta: {
    impressions: number;
    clicks: number;
    orders: number;
    grossRevenue: number;
    cogsTotal: number;
    gatewayFees: number;
    netProfit: number;
    netMarginPercent: number;
    roas: number;
    cpa: number;
  };
  tiktok: {
    impressions: number;
    clicks: number;
    orders: number;
    grossRevenue: number;
    cogsTotal: number;
    platformFee: number;
    affiliateFee: number;
    sampleBurn: number;
    promoCredit: number;
    netProfit: number;
    netMarginPercent: number;
    roas: number;
    cpa: number;
  };
  profitDifference: number;
  winner: 'meta' | 'tiktok' | 'tie';
}

export function calculateTikTokGmvMaxVsMetaMetrics(
  inputs: TikTokGmvMaxVsMetaInputs
): TikTokGmvMaxVsMetaOutputs {
  const {
    adBudget,
    aov,
    cogs,
    metaCpm,
    metaCtr,
    metaCvr,
    metaGatewayPercent,
    metaGatewayFixed,
    tiktokCpm,
    tiktokCtr,
    tiktokShopCvr,
    tiktokPlatformPercent,
    tiktokAffiliatePercent,
    freeSamplesCount,
    sampleShippingCost,
    promoSubsidyPerUnit,
  } = inputs;

  // Meta Track
  const metaImpressions = metaCpm > 0 ? Math.round((adBudget / metaCpm) * 1000) : 0;
  const metaClicks = Math.round(metaImpressions * (metaCtr / 100));
  const metaOrders = Math.round(metaClicks * (metaCvr / 100));
  const metaGrossRevenue = round2(metaOrders * aov);
  const metaCogsTotal = round2(metaOrders * cogs);
  const metaGatewayFees = round2(
    metaOrders * (aov * (metaGatewayPercent / 100) + metaGatewayFixed)
  );
  const metaNetProfit = round2(metaGrossRevenue - metaCogsTotal - metaGatewayFees - adBudget);
  const metaNetMarginPercent =
    metaGrossRevenue > 0 ? round2((metaNetProfit / metaGrossRevenue) * 100) : 0;
  const metaRoas = adBudget > 0 ? round2(metaGrossRevenue / adBudget) : 0;
  const metaCpa = metaOrders > 0 ? round2(adBudget / metaOrders) : 0;

  // TikTok GMV Max Track
  const tiktokImpressions = tiktokCpm > 0 ? Math.round((adBudget / tiktokCpm) * 1000) : 0;
  const tiktokClicks = Math.round(tiktokImpressions * (tiktokCtr / 100));
  const tiktokOrders = Math.round(tiktokClicks * (tiktokShopCvr / 100));
  const tiktokGrossRevenue = round2(tiktokOrders * aov);
  const tiktokCogsTotal = round2(tiktokOrders * cogs);
  const tiktokPlatformFee = round2(tiktokGrossRevenue * (tiktokPlatformPercent / 100));
  const tiktokAffiliateFee = round2(tiktokGrossRevenue * (tiktokAffiliatePercent / 100));
  const tiktokSampleBurn = round2(freeSamplesCount * (cogs + sampleShippingCost));
  const tiktokPromoCredit = round2(tiktokOrders * promoSubsidyPerUnit);
  const tiktokNetProfit = round2(
    tiktokGrossRevenue +
      tiktokPromoCredit -
      tiktokCogsTotal -
      tiktokPlatformFee -
      tiktokAffiliateFee -
      tiktokSampleBurn -
      adBudget
  );
  const tiktokNetMarginPercent =
    tiktokGrossRevenue > 0 ? round2((tiktokNetProfit / tiktokGrossRevenue) * 100) : 0;
  const tiktokRoas = adBudget > 0 ? round2(tiktokGrossRevenue / adBudget) : 0;
  const tiktokCpa = tiktokOrders > 0 ? round2(adBudget / tiktokOrders) : 0;

  const profitDifference = round2(Math.abs(metaNetProfit - tiktokNetProfit));
  let winner: 'meta' | 'tiktok' | 'tie' = 'tie';
  if (tiktokNetProfit > metaNetProfit) winner = 'tiktok';
  else if (metaNetProfit > tiktokNetProfit) winner = 'meta';

  return {
    meta: {
      impressions: metaImpressions,
      clicks: metaClicks,
      orders: metaOrders,
      grossRevenue: metaGrossRevenue,
      cogsTotal: metaCogsTotal,
      gatewayFees: metaGatewayFees,
      netProfit: metaNetProfit,
      netMarginPercent: metaNetMarginPercent,
      roas: metaRoas,
      cpa: metaCpa,
    },
    tiktok: {
      impressions: tiktokImpressions,
      clicks: tiktokClicks,
      orders: tiktokOrders,
      grossRevenue: tiktokGrossRevenue,
      cogsTotal: tiktokCogsTotal,
      platformFee: tiktokPlatformFee,
      affiliateFee: tiktokAffiliateFee,
      sampleBurn: tiktokSampleBurn,
      promoCredit: tiktokPromoCredit,
      netProfit: tiktokNetProfit,
      netMarginPercent: tiktokNetMarginPercent,
      roas: tiktokRoas,
      cpa: tiktokCpa,
    },
    profitDifference,
    winner,
  };
}

export function parseHexColor(hex: string): [number, number, number] {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function calculateRelativeLuminance(r: number, g: number, b: number): number {
  const srgb = [r / 255, g / 255, b / 255].map((val) => {
    return val <= 0.04045 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export interface WcagApcaContrastOutputs {
  luminance1: number;
  luminance2: number;
  contrastRatio: number;
  wcagAaNormal: boolean;
  wcagAaLarge: boolean;
  wcagAaaNormal: boolean;
  wcagAaaLarge: boolean;
  wcagUiComponent: boolean;
  apcaScore: number;
  apcaTier: string;
}

export function calculateWcagApcaContrastMetrics(
  fgHex: string,
  bgHex: string
): WcagApcaContrastOutputs {
  const [r1, g1, b1] = parseHexColor(fgHex);
  const [r2, g2, b2] = parseHexColor(bgHex);

  const l1 = calculateRelativeLuminance(r1, g1, b1);
  const l2 = calculateRelativeLuminance(r2, g2, b2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const contrastRatio = round2((lighter + 0.05) / (darker + 0.05));

  const wcagAaNormal = contrastRatio >= 4.5;
  const wcagAaLarge = contrastRatio >= 3.0;
  const wcagAaaNormal = contrastRatio >= 7.0;
  const wcagAaaLarge = contrastRatio >= 4.5;
  const wcagUiComponent = contrastRatio >= 3.0;

  const yTxt = l1;
  const yBg = l2;
  let apcaScore = 0;
  if (Math.abs(yTxt - yBg) > 0.0005) {
    if (yBg > yTxt) {
      const sBg = Math.pow(yBg, 0.56);
      const sTxt = Math.pow(yTxt, 0.57);
      apcaScore = round2((sBg - sTxt) * 100);
    } else {
      const sBg = Math.pow(yBg, 0.65);
      const sTxt = Math.pow(yTxt, 0.62);
      apcaScore = round2((sBg - sTxt) * 100);
    }
  }

  let apcaTier = 'Prohibited (Insufficient Contrast)';
  const absScore = Math.abs(apcaScore);
  if (absScore >= 90) apcaTier = 'Lc 90+ • Preferred for Body Text (14px+)';
  else if (absScore >= 75) apcaTier = 'Lc 75+ • Content / Body Text (16px+)';
  else if (absScore >= 60) apcaTier = 'Lc 60+ • Sub-fluent & Large Headers (24px+)';
  else if (absScore >= 45) apcaTier = 'Lc 45+ • Spot Text & UI Elements (Large 32px+)';
  else if (absScore >= 30) apcaTier = 'Lc 30+ • Placeholder & Non-text Icons';

  return {
    luminance1: round2(l1),
    luminance2: round2(l2),
    contrastRatio,
    wcagAaNormal,
    wcagAaLarge,
    wcagAaaNormal,
    wcagAaaLarge,
    wcagUiComponent,
    apcaScore,
    apcaTier,
  };
}

export interface ShortsTikTokRpmInputs {
  monthlyViews: number;
  tier1Percent: number;
  videoLengthMode: 'under60s' | 'over60s';
  qualifiedViewsPercent: number;
  watchTimePercent: number;
  searchMultiplierPercent: number;
  sponsorshipsMonthly: number;
  affiliateMonthly: number;
}

export interface ShortsTikTokRpmOutputs {
  qualifiedViews: number;
  tiktokRpm: number;
  tiktokRewardsEarnings: number;
  shortsRpm: number;
  shortsEarnings: number;
  tiktokTotalEarnings: number;
  shortsTotalEarnings: number;
  earningsMultiplier: number;
  viewsRequiredFor1k: number;
  viewsRequiredFor5k: number;
  viewsRequiredFor10k: number;
}

export function calculateShortsTikTokRpmMetrics(
  inputs: ShortsTikTokRpmInputs
): ShortsTikTokRpmOutputs {
  const {
    monthlyViews,
    tier1Percent,
    videoLengthMode,
    qualifiedViewsPercent,
    watchTimePercent,
    searchMultiplierPercent,
    sponsorshipsMonthly,
    affiliateMonthly,
  } = inputs;

  const qualifiedViews = Math.round(monthlyViews * (qualifiedViewsPercent / 100));

  const baseShortsRpm = 0.05;
  const shortsTierMultiplier = 1 + (tier1Percent / 100) * 0.8;
  const shortsRpm = round2(baseShortsRpm * shortsTierMultiplier);
  const shortsEarnings = round2((qualifiedViews / 1000) * shortsRpm);

  let tiktokRpm = 0;
  if (videoLengthMode === 'over60s') {
    const baseTikTokRpm = 0.45;
    const tierMultiplier = 1 + (tier1Percent / 100) * 1.2;
    const retentionMultiplier = Math.max(0.6, watchTimePercent / 60);
    const searchMultiplier = 1 + (searchMultiplierPercent / 100) * 0.5;
    tiktokRpm = round2(baseTikTokRpm * tierMultiplier * retentionMultiplier * searchMultiplier);
  }
  const tiktokRewardsEarnings = round2((qualifiedViews / 1000) * tiktokRpm);

  const tiktokTotalEarnings = round2(tiktokRewardsEarnings + sponsorshipsMonthly + affiliateMonthly);
  const shortsTotalEarnings = round2(shortsEarnings + sponsorshipsMonthly + affiliateMonthly);

  const earningsMultiplier =
    shortsEarnings > 0 ? round2(tiktokRewardsEarnings / shortsEarnings) : round2(tiktokRpm / Math.max(0.01, shortsRpm));

  const blendedRpm = Math.max(0.01, videoLengthMode === 'over60s' ? tiktokRpm : shortsRpm);
  const viewsRequiredFor1k = Math.round((1000 / blendedRpm) * 1000);
  const viewsRequiredFor5k = Math.round((5000 / blendedRpm) * 1000);
  const viewsRequiredFor10k = Math.round((10000 / blendedRpm) * 1000);

  return {
    qualifiedViews,
    tiktokRpm,
    tiktokRewardsEarnings,
    shortsRpm,
    shortsEarnings,
    tiktokTotalEarnings,
    shortsTotalEarnings,
    earningsMultiplier,
    viewsRequiredFor1k,
    viewsRequiredFor5k,
    viewsRequiredFor10k,
  };
}

export interface UnitEconomicsWaterfallInputs {
  grossSales: number;
  discountPercent: number;
  cogs: number;
  fulfillmentCost: number;
  gatewayFeePercent: number;
  gatewayFeeFixed: number;
  adSpendCpa: number;
  returnRatePercent: number;
  operatingOverhead: number;
}

export interface WaterfallStep {
  name: string;
  category:
    | 'revenue'
    | 'discount'
    | 'cogs'
    | 'fulfillment'
    | 'payment'
    | 'marketing'
    | 'returns'
    | 'overhead'
    | 'profit';
  amount: number;
  runningTotal: number;
  percentOfGross: number;
  isDeduction: boolean;
}

export interface UnitEconomicsWaterfallOutputs {
  grossSales: number;
  discountAmount: number;
  netSales: number;
  cogsAmount: number;
  grossProfit: number;
  grossMarginPercent: number;
  fulfillmentAmount: number;
  postFulfillmentProfit: number;
  gatewayAmount: number;
  adSpendAmount: number;
  contributionMargin1: number;
  cm1Percent: number;
  returnDragAmount: number;
  contributionMargin2: number;
  cm2Percent: number;
  overheadAmount: number;
  netProfit: number;
  netMarginPercent: number;
  waterfallSteps: WaterfallStep[];
}

export function calculateUnitEconomicsWaterfallMetrics(
  inputs: UnitEconomicsWaterfallInputs
): UnitEconomicsWaterfallOutputs {
  const {
    grossSales,
    discountPercent,
    cogs,
    fulfillmentCost,
    gatewayFeePercent,
    gatewayFeeFixed,
    adSpendCpa,
    returnRatePercent,
    operatingOverhead,
  } = inputs;

  const discountAmount = round2(grossSales * (discountPercent / 100));
  const netSales = round2(grossSales - discountAmount);

  const cogsAmount = round2(cogs);
  const grossProfit = round2(netSales - cogsAmount);
  const grossMarginPercent = netSales > 0 ? round2((grossProfit / netSales) * 100) : 0;

  const fulfillmentAmount = round2(fulfillmentCost);
  const postFulfillmentProfit = round2(grossProfit - fulfillmentAmount);

  const gatewayAmount = round2(netSales * (gatewayFeePercent / 100) + gatewayFeeFixed);
  const adSpendAmount = round2(adSpendCpa);

  const contributionMargin1 = round2(postFulfillmentProfit - gatewayAmount - adSpendAmount);
  const cm1Percent = netSales > 0 ? round2((contributionMargin1 / netSales) * 100) : 0;

  const returnDragAmount = round2(netSales * (returnRatePercent / 100) * 0.5);
  const contributionMargin2 = round2(contributionMargin1 - returnDragAmount);
  const cm2Percent = netSales > 0 ? round2((contributionMargin2 / netSales) * 100) : 0;

  const overheadAmount = round2(operatingOverhead);
  const netProfit = round2(contributionMargin2 - overheadAmount);
  const netMarginPercent = grossSales > 0 ? round2((netProfit / grossSales) * 100) : 0;

  const waterfallSteps: WaterfallStep[] = [
    {
      name: 'Gross Retail Sales',
      category: 'revenue',
      amount: grossSales,
      runningTotal: grossSales,
      percentOfGross: 100,
      isDeduction: false,
    },
    {
      name: 'Discounts & Promos',
      category: 'discount',
      amount: discountAmount,
      runningTotal: netSales,
      percentOfGross: grossSales > 0 ? round2((discountAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Landed COGS',
      category: 'cogs',
      amount: cogsAmount,
      runningTotal: grossProfit,
      percentOfGross: grossSales > 0 ? round2((cogsAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Pick, Pack & 3PL',
      category: 'fulfillment',
      amount: fulfillmentAmount,
      runningTotal: postFulfillmentProfit,
      percentOfGross: grossSales > 0 ? round2((fulfillmentAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Merchant Gateway Fee',
      category: 'payment',
      amount: gatewayAmount,
      runningTotal: round2(postFulfillmentProfit - gatewayAmount),
      percentOfGross: grossSales > 0 ? round2((gatewayAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Ad Spend (CAC)',
      category: 'marketing',
      amount: adSpendAmount,
      runningTotal: contributionMargin1,
      percentOfGross: grossSales > 0 ? round2((adSpendAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Return & RTO Drag',
      category: 'returns',
      amount: returnDragAmount,
      runningTotal: contributionMargin2,
      percentOfGross: grossSales > 0 ? round2((returnDragAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Fixed OPEX Overhead',
      category: 'overhead',
      amount: overheadAmount,
      runningTotal: netProfit,
      percentOfGross: grossSales > 0 ? round2((overheadAmount / grossSales) * 100) : 0,
      isDeduction: true,
    },
    {
      name: 'Net Contribution Profit',
      category: 'profit',
      amount: netProfit,
      runningTotal: netProfit,
      percentOfGross: netMarginPercent,
      isDeduction: false,
    },
  ];

  return {
    grossSales,
    discountAmount,
    netSales,
    cogsAmount,
    grossProfit,
    grossMarginPercent,
    fulfillmentAmount,
    postFulfillmentProfit,
    gatewayAmount,
    adSpendAmount,
    contributionMargin1,
    cm1Percent,
    returnDragAmount,
    contributionMargin2,
    cm2Percent,
    overheadAmount,
    netProfit,
    netMarginPercent,
    waterfallSteps,
  };
}

// =========================================================================
// WAVE 2 GSC-DRIVEN LONG-TAIL MATH ENGINES
// =========================================================================

export interface DropshippingBreakEvenRoasResult {
  grossRevenue: number;
  gatewayFee: number;
  refundLoss: number;
  totalCostBeforeAds: number;
  netContributionBeforeAds: number;
  breakEvenRoas: number | null;
  maxCpaFloor: number;
  currentNetProfit: number;
  currentNetMarginPercent: number;
}

export function calculateDropshippingBreakEvenRoas(
  price: number,
  cogs: number,
  shipping: number,
  gatewayFeePct: number = 2.9,
  gatewayFixed: number = 0.30,
  refundDragPct: number = 5.0,
  currentAdCpa: number = 0
): DropshippingBreakEvenRoasResult {
  const grossRevenue = round2(price);
  const gatewayFee = round2(grossRevenue * (gatewayFeePct / 100) + gatewayFixed);
  const refundLoss = round2(grossRevenue * (refundDragPct / 100));
  const totalCostBeforeAds = round2(cogs + shipping + gatewayFee + refundLoss);
  const netContributionBeforeAds = round2(grossRevenue - totalCostBeforeAds);
  const breakEvenRoas = netContributionBeforeAds > 0 ? round2(grossRevenue / netContributionBeforeAds) : null;
  const maxCpaFloor = Math.max(0, netContributionBeforeAds);
  const currentNetProfit = round2(netContributionBeforeAds - currentAdCpa);
  const currentNetMarginPercent = grossRevenue > 0 ? round2((currentNetProfit / grossRevenue) * 100) : 0;

  return {
    grossRevenue,
    gatewayFee,
    refundLoss,
    totalCostBeforeAds,
    netContributionBeforeAds,
    breakEvenRoas,
    maxCpaFloor,
    currentNetProfit,
    currentNetMarginPercent,
  };
}

export interface TargetRoasPoasResult {
  targetAov: number;
  cogs: number;
  operatingExpenses: number;
  targetNetMarginDollar: number;
  maxAllowableAdSpend: number;
  targetRoasBidCap: number | null;
  grossProfitBeforeAds: number;
  breakEvenRoasFloor: number | null;
  realizedPoas: number | null;
}

export function calculateTargetRoasPoasMetrics(
  targetAov: number,
  cogs: number,
  operatingExpensesPerOrder: number,
  targetNetMarginPct: number,
  adSpendPerOrder: number
): TargetRoasPoasResult {
  const aov = round2(targetAov);
  const targetNetMarginDollar = round2(aov * (targetNetMarginPct / 100));
  const maxAllowableAdSpend = Math.max(0, round2(aov - cogs - operatingExpensesPerOrder - targetNetMarginDollar));
  const targetRoasBidCap = maxAllowableAdSpend > 0 ? round2(aov / maxAllowableAdSpend) : null;
  const grossProfitBeforeAds = round2(aov - cogs - operatingExpensesPerOrder);
  const breakEvenRoasFloor = grossProfitBeforeAds > 0 ? round2(aov / grossProfitBeforeAds) : null;
  const realizedPoas = adSpendPerOrder > 0 ? round2(grossProfitBeforeAds / adSpendPerOrder) : null;

  return {
    targetAov: aov,
    cogs,
    operatingExpenses: operatingExpensesPerOrder,
    targetNetMarginDollar,
    maxAllowableAdSpend,
    targetRoasBidCap,
    grossProfitBeforeAds,
    breakEvenRoasFloor,
    realizedPoas,
  };
}

export interface TikTokUkVatProfitResult {
  retailPriceIncVat: number;
  netRevenueExVat: number;
  outputVat: number;
  totalMarketplaceFees: number;
  tiktokReferralFee: number;
  tiktokAffiliateFee: number;
  totalLandedCost: number;
  netProfit: number;
  netMarginPercent: number;
}

export function calculateTikTokUkVatProfit(
  retailPriceIncVat: number,
  landedCostExVat: number,
  fbtShippingExVat: number = 2.50,
  isVatRegistered: boolean = true,
  referralFeePct: number = 9.0,
  affiliateCommissionPct: number = 10.0
): TikTokUkVatProfitResult {
  const price = round2(retailPriceIncVat);
  const outputVat = isVatRegistered ? round2(price - (price / 1.2)) : 0;
  const netRevenueExVat = isVatRegistered ? round2(price / 1.2) : price;
  const tiktokReferralFee = round2(price * (referralFeePct / 100));
  const tiktokAffiliateFee = round2(price * (affiliateCommissionPct / 100));
  const totalMarketplaceFees = round2(tiktokReferralFee + tiktokAffiliateFee);
  const totalLandedCost = round2(landedCostExVat + fbtShippingExVat);
  const netProfit = round2(netRevenueExVat - totalLandedCost - totalMarketplaceFees);
  const netMarginPercent = price > 0 ? round2((netProfit / price) * 100) : 0;

  return {
    retailPriceIncVat: price,
    netRevenueExVat,
    outputVat,
    totalMarketplaceFees,
    tiktokReferralFee,
    tiktokAffiliateFee,
    totalLandedCost,
    netProfit,
    netMarginPercent,
  };
}

export interface DropshippingMarkupPriceResult {
  targetSellingPrice: number;
  compareAtAnchorPrice: number;
  markupMultiple: number;
  netProfitDollars: number;
  breakEvenFloorPrice: number;
}

export function calculateDropshippingMarkupPrice(
  supplierLandedCost: number,
  desiredNetMarginPct: number = 25,
  expectedAdCpa: number = 18,
  platformFeePct: number = 2.9,
  platformFixed: number = 0.30
): DropshippingMarkupPriceResult {
  const marginFraction = (desiredNetMarginPct + platformFeePct) / 100;
  const targetSellingPrice = marginFraction < 1
    ? round2((supplierLandedCost + expectedAdCpa + platformFixed) / (1 - marginFraction))
    : round2((supplierLandedCost + expectedAdCpa + platformFixed) * 1.5);
  const compareAtAnchorPrice = round2(targetSellingPrice * 1.6);
  const markupMultiple = supplierLandedCost > 0 ? round2(targetSellingPrice / supplierLandedCost) : 0;
  const netProfitDollars = round2(targetSellingPrice * (desiredNetMarginPct / 100));
  const breakEvenFraction = platformFeePct / 100;
  const breakEvenFloorPrice = round2((supplierLandedCost + expectedAdCpa + platformFixed) / (1 - breakEvenFraction));

  return {
    targetSellingPrice,
    compareAtAnchorPrice,
    markupMultiple,
    netProfitDollars,
    breakEvenFloorPrice,
  };
}

export interface TikTokAverageViewsResult {
  meanViews: number;
  medianViews: number;
  viralOutlierMultiplier: number;
  averageEngagementRatePercent: number;
}

export function calculateTikTokAverageViews(
  viewsList: number[],
  totalEngagements: number = 0
): TikTokAverageViewsResult {
  const valid = viewsList.filter(v => typeof v === "number" && !isNaN(v) && v > 0);
  if (valid.length === 0) {
    return { meanViews: 0, medianViews: 0, viralOutlierMultiplier: 0, averageEngagementRatePercent: 0 };
  }
  const sumViews = valid.reduce((a, b) => a + b, 0);
  const meanViews = Math.round(sumViews / valid.length);
  const sorted = [...valid].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianViews = sorted.length % 2 !== 0 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  const maxViews = sorted[sorted.length - 1];
  const viralOutlierMultiplier = medianViews > 0 ? round2(maxViews / medianViews) : 1;
  const averageEngagementRatePercent = sumViews > 0 ? round2((totalEngagements / sumViews) * 100) : 0;

  return {
    meanViews,
    medianViews,
    viralOutlierMultiplier,
    averageEngagementRatePercent,
  };
}

export interface ShortsRetentionResult {
  algorithmVerdict: "Strong Viral Loop" | "Moderate Browse Reach" | "High Swipe-Away Risk";
  totalEngagements: number;
  engagementsPer1kViews: number;
  retentionScore: number;
}

export function calculateShortsRetentionMetrics(
  views: number,
  stayedToWatchPct: number,
  avgPercentageViewed: number,
  likes: number,
  comments: number,
  shares: number
): ShortsRetentionResult {
  const algorithmVerdict = stayedToWatchPct >= 72
    ? "Strong Viral Loop"
    : stayedToWatchPct >= 60
    ? "Moderate Browse Reach"
    : "High Swipe-Away Risk";
  const totalEngagements = likes + comments + shares;
  const engagementsPer1kViews = views > 0 ? round2((totalEngagements / views) * 1000) : 0;
  const retentionScore = round2((stayedToWatchPct * 0.6) + (Math.min(avgPercentageViewed, 150) * 0.4));

  return {
    algorithmVerdict,
    totalEngagements,
    engagementsPer1kViews,
    retentionScore,
  };
}

// =========================================================================
// ETSY SELLER FEE & PROFIT CALCULATOR ENGINE (2026 SCHEDULES)
// =========================================================================

export type EtsyRegionCode = 'US' | 'UK' | 'CA' | 'EU' | 'AU';
export type EtsyOffsiteAdsTier = 'none' | 'mandatory_12' | 'optional_15';

export interface EtsyRegionSchedule {
  code: EtsyRegionCode;
  label: string;
  shortLabel: string;
  currencySymbol: string;
  listingFeeUsd: number;
  listingFeeLocal: number;
  transactionFeePct: number;
  processingFeePct: number;
  processingFeeFixed: number;
  regulatoryFeePct: number;
  offsiteCapLocal: number;
  notes: string;
}

export const ETSY_REGION_SCHEDULES: Record<EtsyRegionCode, EtsyRegionSchedule> = {
  US: {
    code: 'US',
    label: 'United States (USD)',
    shortLabel: 'US ($)',
    currencySymbol: '$',
    listingFeeUsd: 0.20,
    listingFeeLocal: 0.20,
    transactionFeePct: 6.5,
    processingFeePct: 3.0,
    processingFeeFixed: 0.25,
    regulatoryFeePct: 0.0,
    offsiteCapLocal: 100.0,
    notes: 'US Etsy Payments: 3.0% + $0.25; 0% Regulatory Operating Fee; $100 Offsite Ads cap.',
  },
  UK: {
    code: 'UK',
    label: 'United Kingdom (GBP)',
    shortLabel: 'UK (£)',
    currencySymbol: '£',
    listingFeeUsd: 0.20,
    listingFeeLocal: 0.16,
    transactionFeePct: 6.5,
    processingFeePct: 4.0,
    processingFeeFixed: 0.20,
    regulatoryFeePct: 0.48,
    offsiteCapLocal: 80.0,
    notes: 'UK Etsy Payments: 4.0% + £0.20 + 0.48% UK Regulatory Operating Fee (June 2026); £80 Offsite Ads cap equivalent.',
  },
  CA: {
    code: 'CA',
    label: 'Canada (CAD)',
    shortLabel: 'CA (CA$)',
    currencySymbol: 'CA$',
    listingFeeUsd: 0.20,
    listingFeeLocal: 0.27,
    transactionFeePct: 6.5,
    processingFeePct: 3.0,
    processingFeeFixed: 0.25,
    regulatoryFeePct: 0.50,
    offsiteCapLocal: 135.0,
    notes: 'Canada Etsy Payments: 3.0% + CA$0.25 + 0.50% Regulatory Operating Fee; CA$0.27 (~$0.20 USD) listing fee.',
  },
  EU: {
    code: 'EU',
    label: 'European Union (EUR)',
    shortLabel: 'EU (€)',
    currencySymbol: '€',
    listingFeeUsd: 0.20,
    listingFeeLocal: 0.19,
    transactionFeePct: 6.5,
    processingFeePct: 4.0,
    processingFeeFixed: 0.30,
    regulatoryFeePct: 1.14,
    offsiteCapLocal: 95.0,
    notes: 'Eurozone Etsy Payments: 4.0% + €0.30 + Regulatory Operating Fee (June 2026: France 1.14% default, Spain 0.88%, Italy 0.80%, Hungary 1.97%).',
  },
  AU: {
    code: 'AU',
    label: 'Australia (AUD)',
    shortLabel: 'AU (A$)',
    currencySymbol: 'A$',
    listingFeeUsd: 0.20,
    listingFeeLocal: 0.30,
    transactionFeePct: 6.5,
    processingFeePct: 3.0,
    processingFeeFixed: 0.25,
    regulatoryFeePct: 0.0,
    offsiteCapLocal: 150.0,
    notes: 'Australia Etsy Payments: 3.0% + A$0.25; A$0.30 (~$0.20 USD) listing fee.',
  },
};

export interface EtsyFeeInputs {
  itemPrice: number;
  shippingCharged: number;
  giftWrapCharged?: number;
  discountPercent?: number;
  quantity?: number;
  isDigitalItem?: boolean;
  unitMaterialCost: number;
  laborMinutesPerUnit?: number;
  hourlyLaborRate?: number;
  sellerShippingCost: number;
  offsiteAdsTier: EtsyOffsiteAdsTier;
  etsyAdsSpendPerOrder?: number;
  currencyConversionEnabled?: boolean;
  etsyPlusEnabled?: boolean;
  region?: EtsyRegionCode;
  customTransactionFeePct?: number;
  customProcessingFeePct?: number;
  customProcessingFeeFixed?: number;
  customRegulatoryFeePct?: number;
  customListingFeeLocal?: number;
}

export interface EtsyCoreMetrics {
  region: EtsyRegionCode;
  currencySymbol: string;
  quantity: number;
  grossItemSubtotal: number;
  discountAmount: number;
  discountedItemTotal: number;
  shippingCharged: number;
  giftWrapCharged: number;
  grossBuyerCheckout: number;
  listingFeeTotal: number;
  transactionFeeOnItem: number;
  transactionFeeOnShipping: number;
  transactionFeeTotal: number;
  processingFeeTotal: number;
  regulatoryFeeTotal: number;
  currencyConversionFeeTotal: number;
  offsiteAdsRatePct: number;
  offsiteAdsFeeTotal: number;
  offsiteAdsCapApplied: boolean;
  totalEtsyFees: number;
  effectiveEtsyTakeRatePct: number;
  unitLaborCost: number;
  totalMaterialCost: number;
  totalLaborCost: number;
  totalProductAndLaborCost: number;
  sellerShippingCost: number;
  etsyAdsSpend: number;
  totalSellerCosts: number;
  profitBeforeAds: number;
  netProfit: number;
  netMarginPct: number;
  returnOnCostPct: number;
  breakEvenRoas: number | null;
  appliedRates: {
    listingFeePerUnit: number;
    transactionFeePct: number;
    processingFeePct: number;
    processingFeeFixed: number;
    regulatoryFeePct: number;
    currencyConversionPct: number;
    offsiteAdsCapLocal: number;
  };
}

export interface EtsyOffsiteStressRow {
  tier: EtsyOffsiteAdsTier;
  label: string;
  ratePct: number;
  offsiteFee: number;
  capApplied: boolean;
  totalFees: number;
  effectiveTakeRatePct: number;
  netProfit: number;
  netMarginPct: number;
  isProfitable: boolean;
  recommendedPriceToKeepSameProfit: number;
}

export interface EtsyFreeShippingOption {
  id: 'separate' | 'rolled_in' | 'absorbed';
  label: string;
  itemPrice: number;
  shippingCharged: number;
  grossBuyerCheckout: number;
  totalEtsyFees: number;
  netProfit: number;
  netMarginPct: number;
  profitDeltaVsSeparate: number;
  qualifiesForUsFreeShippingGuarantee: boolean;
}

export interface EtsyFeeOutputs extends EtsyCoreMetrics {
  breakEvenItemPrice: number;
  offsiteStressTest: EtsyOffsiteStressRow[];
  freeShippingComparison: EtsyFreeShippingOption[];
}

function computeEtsyCore(inputs: EtsyFeeInputs, itemPriceOverride?: number): EtsyCoreMetrics {
  const region: EtsyRegionCode =
    inputs.region && ETSY_REGION_SCHEDULES[inputs.region] ? inputs.region : 'US';
  const schedule = ETSY_REGION_SCHEDULES[region];

  const isDigital = Boolean(inputs.isDigitalItem);
  const quantity = Math.max(1, Math.round(Number(inputs.quantity) || 1));
  const unitPrice = Math.max(
    0,
    Number(itemPriceOverride !== undefined ? itemPriceOverride : inputs.itemPrice) || 0
  );
  const discountPct = Math.min(90, Math.max(0, Number(inputs.discountPercent) || 0));

  const grossItemSubtotal = round2(unitPrice * quantity);
  const discountAmount = round2(grossItemSubtotal * (discountPct / 100));
  const discountedItemTotal = round2(grossItemSubtotal - discountAmount);

  const shippingCharged = isDigital ? 0 : round2(Math.max(0, Number(inputs.shippingCharged) || 0));
  const giftWrapCharged = isDigital ? 0 : round2(Math.max(0, Number(inputs.giftWrapCharged) || 0));
  const grossBuyerCheckout = round2(discountedItemTotal + shippingCharged + giftWrapCharged);

  const baseListingFee =
    inputs.customListingFeeLocal !== undefined
      ? Math.max(0, Number(inputs.customListingFeeLocal) || 0)
      : schedule.listingFeeLocal;
  const listingFeePerUnit = inputs.etsyPlusEnabled
    ? round2(baseListingFee * 0.6)
    : round2(baseListingFee);

  const txPct =
    inputs.customTransactionFeePct !== undefined
      ? Math.max(0, Number(inputs.customTransactionFeePct) || 0)
      : schedule.transactionFeePct;
  const procPct =
    inputs.customProcessingFeePct !== undefined
      ? Math.max(0, Number(inputs.customProcessingFeePct) || 0)
      : schedule.processingFeePct;
  const procFixed =
    inputs.customProcessingFeeFixed !== undefined
      ? Math.max(0, Number(inputs.customProcessingFeeFixed) || 0)
      : schedule.processingFeeFixed;
  const regPct =
    inputs.customRegulatoryFeePct !== undefined
      ? Math.max(0, Number(inputs.customRegulatoryFeePct) || 0)
      : schedule.regulatoryFeePct;
  const fxPct = inputs.currencyConversionEnabled ? 2.5 : 0;

  const offsiteAdsRatePct =
    inputs.offsiteAdsTier === 'mandatory_12'
      ? 12.0
      : inputs.offsiteAdsTier === 'optional_15'
      ? 15.0
      : 0.0;

  const listingFeeTotal = grossBuyerCheckout > 0 ? round2(listingFeePerUnit * quantity) : 0;
  const transactionFeeTotal = round2(grossBuyerCheckout * (txPct / 100));
  const transactionFeeOnShipping = round2(shippingCharged * (txPct / 100));
  const transactionFeeOnItem = round2(transactionFeeTotal - transactionFeeOnShipping);

  const processingFeeTotal =
    grossBuyerCheckout > 0 ? round2(grossBuyerCheckout * (procPct / 100) + procFixed) : 0;
  const regulatoryFeeTotal = round2(grossBuyerCheckout * (regPct / 100));
  const currencyConversionFeeTotal = round2(grossBuyerCheckout * (fxPct / 100));

  const rawOffsiteFee = round2(grossBuyerCheckout * (offsiteAdsRatePct / 100));
  const offsiteAdsCapApplied = rawOffsiteFee > schedule.offsiteCapLocal && offsiteAdsRatePct > 0;
  const offsiteAdsFeeTotal = offsiteAdsCapApplied ? schedule.offsiteCapLocal : rawOffsiteFee;

  const totalEtsyFees = round2(
    listingFeeTotal +
      transactionFeeTotal +
      processingFeeTotal +
      regulatoryFeeTotal +
      currencyConversionFeeTotal +
      offsiteAdsFeeTotal
  );

  const effectiveEtsyTakeRatePct =
    grossBuyerCheckout > 0 ? round2((totalEtsyFees / grossBuyerCheckout) * 100) : 0;

  const unitMatCost = Math.max(0, Number(inputs.unitMaterialCost) || 0);
  const laborMins = Math.max(0, Number(inputs.laborMinutesPerUnit) || 0);
  const hourlyWage = Math.max(0, Number(inputs.hourlyLaborRate) || 0);
  const unitLaborCost = round2((laborMins / 60) * hourlyWage);

  const totalMaterialCost = round2(unitMatCost * quantity);
  const totalLaborCost = round2(unitLaborCost * quantity);
  const totalProductAndLaborCost = round2(totalMaterialCost + totalLaborCost);

  const sellerShippingCost = isDigital
    ? 0
    : round2(Math.max(0, Number(inputs.sellerShippingCost) || 0));
  const etsyAdsSpend = round2(Math.max(0, Number(inputs.etsyAdsSpendPerOrder) || 0));
  const totalSellerCosts = round2(totalProductAndLaborCost + sellerShippingCost + etsyAdsSpend);

  const profitBeforeAds = round2(
    grossBuyerCheckout - totalEtsyFees - totalProductAndLaborCost - sellerShippingCost
  );
  const netProfit = round2(grossBuyerCheckout - totalEtsyFees - totalSellerCosts);
  const netMarginPct = grossBuyerCheckout > 0 ? round2((netProfit / grossBuyerCheckout) * 100) : 0;
  const returnOnCostPct =
    totalSellerCosts > 0 ? round2((netProfit / totalSellerCosts) * 100) : 0;
  const breakEvenRoas =
    profitBeforeAds > 0 && grossBuyerCheckout > 0
      ? round2(grossBuyerCheckout / profitBeforeAds)
      : null;

  return {
    region,
    currencySymbol: schedule.currencySymbol,
    quantity,
    grossItemSubtotal,
    discountAmount,
    discountedItemTotal,
    shippingCharged,
    giftWrapCharged,
    grossBuyerCheckout,
    listingFeeTotal,
    transactionFeeOnItem,
    transactionFeeOnShipping,
    transactionFeeTotal,
    processingFeeTotal,
    regulatoryFeeTotal,
    currencyConversionFeeTotal,
    offsiteAdsRatePct,
    offsiteAdsFeeTotal,
    offsiteAdsCapApplied,
    totalEtsyFees,
    effectiveEtsyTakeRatePct,
    unitLaborCost,
    totalMaterialCost,
    totalLaborCost,
    totalProductAndLaborCost,
    sellerShippingCost,
    etsyAdsSpend,
    totalSellerCosts,
    profitBeforeAds,
    netProfit,
    netMarginPct,
    returnOnCostPct,
    breakEvenRoas,
    appliedRates: {
      listingFeePerUnit,
      transactionFeePct: txPct,
      processingFeePct: procPct,
      processingFeeFixed: procFixed,
      regulatoryFeePct: regPct,
      currencyConversionPct: fxPct,
      offsiteAdsCapLocal: schedule.offsiteCapLocal,
    },
  };
}

function solveItemPriceCentsForNetProfit(targetProfit: number, inputs: EtsyFeeInputs): { price: number; isAchievable: boolean } {
  const probeHigh = computeEtsyCore(inputs, 100000);
  if (probeHigh.netProfit < targetProfit) {
    return { price: 0, isAchievable: false };
  }

  let lo = 1; // min 0.01 so listing checkout > 0
  let hi = 10000000; // $100,000.00
  let best = hi;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const res = computeEtsyCore(inputs, mid / 100);
    if (res.netProfit >= targetProfit) {
      best = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }

  return { price: round2(best / 100), isAchievable: true };
}

export function solveEtsyPriceForTargetProfit(
  targetNetProfit: number,
  inputs: EtsyFeeInputs
): { requiredItemPrice: number; isAchievable: boolean; resultingMetrics: EtsyCoreMetrics } {
  const target = Number(targetNetProfit) || 0;
  const solved = solveItemPriceCentsForNetProfit(target, inputs);
  const resultingMetrics = computeEtsyCore(inputs, solved.isAchievable ? solved.price : inputs.itemPrice);
  return {
    requiredItemPrice: solved.price,
    isAchievable: solved.isAchievable,
    resultingMetrics,
  };
}

export function calculateEtsyFeeMetrics(inputs: EtsyFeeInputs): EtsyFeeOutputs {
  const core = computeEtsyCore(inputs);
  const breakEvenSolved = solveItemPriceCentsForNetProfit(0, inputs);

  const tierDefs: Array<{ tier: EtsyOffsiteAdsTier; label: string; ratePct: number }> = [
    { tier: 'none', label: 'Direct / Etsy Search (0%)', ratePct: 0 },
    { tier: 'mandatory_12', label: 'Offsite Ads — Mandatory >$10k (12%)', ratePct: 12 },
    { tier: 'optional_15', label: 'Offsite Ads — Standard <$10k (15%)', ratePct: 15 },
  ];

  const offsiteStressTest: EtsyOffsiteStressRow[] = tierDefs.map((t) => {
    const simInputs: EtsyFeeInputs = { ...inputs, offsiteAdsTier: t.tier };
    const sim = computeEtsyCore(simInputs);
    const rec = solveItemPriceCentsForNetProfit(core.netProfit, simInputs);
    return {
      tier: t.tier,
      label: t.label,
      ratePct: t.ratePct,
      offsiteFee: sim.offsiteAdsFeeTotal,
      capApplied: sim.offsiteAdsCapApplied,
      totalFees: sim.totalEtsyFees,
      effectiveTakeRatePct: sim.effectiveEtsyTakeRatePct,
      netProfit: sim.netProfit,
      netMarginPct: sim.netMarginPct,
      isProfitable: sim.netProfit > 0,
      recommendedPriceToKeepSameProfit: rec.isAchievable ? rec.price : inputs.itemPrice,
    };
  });

  // $35+ Free Shipping Guarantee Simulator
  const discountFraction = Math.min(90, Math.max(0, Number(inputs.discountPercent) || 0)) / 100;
  const keepRatio = 1 - discountFraction;
  const perUnitShippingRollIn =
    core.quantity > 0 && keepRatio > 0 ? core.shippingCharged / (core.quantity * keepRatio) : 0;
  const rolledItemPrice = round2(Math.max(0, Number(inputs.itemPrice) || 0) + perUnitShippingRollIn);

  const separateCore = core;
  const rolledCore = computeEtsyCore({
    ...inputs,
    itemPrice: rolledItemPrice,
    shippingCharged: 0,
  });
  const absorbedCore = computeEtsyCore({
    ...inputs,
    shippingCharged: 0,
  });

  const freeShippingComparison: EtsyFreeShippingOption[] = [
    {
      id: 'separate',
      label: 'Charge Shipping Separately',
      itemPrice: round2(Math.max(0, Number(inputs.itemPrice) || 0)),
      shippingCharged: separateCore.shippingCharged,
      grossBuyerCheckout: separateCore.grossBuyerCheckout,
      totalEtsyFees: separateCore.totalEtsyFees,
      netProfit: separateCore.netProfit,
      netMarginPct: separateCore.netMarginPct,
      profitDeltaVsSeparate: 0,
      qualifiesForUsFreeShippingGuarantee: !inputs.isDigitalItem && separateCore.shippingCharged === 0 && separateCore.grossBuyerCheckout >= 35,
    },
    {
      id: 'rolled_in',
      label: 'Free Shipping ($35+ Rolled-In Price)',
      itemPrice: rolledItemPrice,
      shippingCharged: 0,
      grossBuyerCheckout: rolledCore.grossBuyerCheckout,
      totalEtsyFees: rolledCore.totalEtsyFees,
      netProfit: rolledCore.netProfit,
      netMarginPct: rolledCore.netMarginPct,
      profitDeltaVsSeparate: round2(rolledCore.netProfit - separateCore.netProfit),
      qualifiesForUsFreeShippingGuarantee: !inputs.isDigitalItem && rolledCore.grossBuyerCheckout >= 35,
    },
    {
      id: 'absorbed',
      label: 'Free Shipping (Absorb Postage Yourself)',
      itemPrice: round2(Math.max(0, Number(inputs.itemPrice) || 0)),
      shippingCharged: 0,
      grossBuyerCheckout: absorbedCore.grossBuyerCheckout,
      totalEtsyFees: absorbedCore.totalEtsyFees,
      netProfit: absorbedCore.netProfit,
      netMarginPct: absorbedCore.netMarginPct,
      profitDeltaVsSeparate: round2(absorbedCore.netProfit - separateCore.netProfit),
      qualifiesForUsFreeShippingGuarantee: !inputs.isDigitalItem && absorbedCore.grossBuyerCheckout >= 35,
    },
  ];

  return {
    ...core,
    breakEvenItemPrice: breakEvenSolved.isAchievable ? breakEvenSolved.price : 0,
    offsiteStressTest,
    freeShippingComparison,
  };
}

// ============================================================================
// 2026 SHOPIFY FEE, GATEWAY PENALTY & PLAN UPGRADE CALCULATOR ENGINE
// ============================================================================

export type ShopifyPlanId = 'basic' | 'grow' | 'advanced' | 'plus';
export type ShopifyBillingCycle = 'monthly' | 'annual';
export type ShopifyGatewayMode = 'shopify_payments' | 'external_stripe' | 'external_paypal';

export interface ShopifyPlanSpec {
  id: ShopifyPlanId;
  name: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  cardRatePct: number;
  cardFixedFee: number;
  thirdPartyFeePct: number;
  posRatePct: number;
  summary: string;
}

export type ShopifyPricingRegion = 'us_standard' | 'international';

export const SHOPIFY_REGIONAL_PRICING: Record<
  ShopifyPricingRegion,
  Record<ShopifyPlanId, { monthlyPrice: number; annualMonthlyPrice: number }>
> = {
  us_standard: {
    basic: { monthlyPrice: 39, annualMonthlyPrice: 29 },
    grow: { monthlyPrice: 105, annualMonthlyPrice: 79 },
    advanced: { monthlyPrice: 399, annualMonthlyPrice: 299 },
    plus: { monthlyPrice: 2300, annualMonthlyPrice: 2300 },
  },
  international: {
    basic: { monthlyPrice: 25, annualMonthlyPrice: 22 },
    grow: { monthlyPrice: 65, annualMonthlyPrice: 58 },
    advanced: { monthlyPrice: 399, annualMonthlyPrice: 359 },
    plus: { monthlyPrice: 2300, annualMonthlyPrice: 2300 },
  },
};

export const SHOPIFY_PLANS: Record<ShopifyPlanId, ShopifyPlanSpec> = {
  basic: {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: 39,
    annualMonthlyPrice: 29,
    cardRatePct: 2.9,
    cardFixedFee: 0.3,
    thirdPartyFeePct: 2.0,
    posRatePct: 2.6,
    summary: 'For solo entrepreneurs',
  },
  grow: {
    id: 'grow',
    name: 'Grow',
    monthlyPrice: 105,
    annualMonthlyPrice: 79,
    cardRatePct: 2.7,
    cardFixedFee: 0.3,
    thirdPartyFeePct: 1.0,
    posRatePct: 2.5,
    summary: 'For small teams',
  },
  advanced: {
    id: 'advanced',
    name: 'Advanced',
    monthlyPrice: 399,
    annualMonthlyPrice: 299,
    cardRatePct: 2.5,
    cardFixedFee: 0.3,
    thirdPartyFeePct: 0.6,
    posRatePct: 2.4,
    summary: 'For global reach',
  },
  plus: {
    id: 'plus',
    name: 'Plus',
    monthlyPrice: 2300,
    annualMonthlyPrice: 2300,
    cardRatePct: 2.25,
    cardFixedFee: 0.3,
    thirdPartyFeePct: 0.2,
    posRatePct: 2.3,
    summary: 'For complex businesses',
  },
};

export interface ShopifyFeeInputs {
  planId: ShopifyPlanId;
  billingCycle: ShopifyBillingCycle;
  gatewayMode: ShopifyGatewayMode;
  pricingRegion?: ShopifyPricingRegion;
  customSubscriptionCost?: number;
  itemPrice: number;
  shippingCharged: number;
  discountPercent: number;
  cogs: number;
  sellerShippingCost: number;
  adSpendCpa: number;
  refundRatePercent: number;
  monthlyOrders: number;
  monthlyAppsCost: number;
  isInternationalCard: boolean;
  isCurrencyConversion: boolean;
  customCardRatePct?: number;
  customCardFixedFee?: number;
  customThirdPartyPct?: number;
}

export interface ShopifyCoreMetrics {
  planId: ShopifyPlanId;
  planName: string;
  grossOrderTotal: number;
  discountAmount: number;
  discountedItemPrice: number;
  shippingCharged: number;
  monthlySubscriptionCost: number;
  amortizedSubscriptionPerOrder: number;
  amortizedAppsPerOrder: number;
  cardProcessingRatePct: number;
  cardProcessingFixed: number;
  cardProcessingFee: number;
  thirdPartyPenaltyPct: number;
  thirdPartyPenaltyFee: number;
  internationalCardRatePct: number;
  currencyConversionRatePct: number;
  internationalCardFee: number;
  currencyConversionFee: number;
  totalTransactionFeesPerOrder: number;
  effectiveTransactionFeePct: number;
  refundDragCost: number;
  totalFulfillmentAndAdCost: number;
  profitBeforeAdsAndSaas: number;
  netProfitPerOrder: number;
  netMarginPct: number;
  breakEvenRoas: number | null;
  monthlyGmv: number;
  monthlyTransactionFees: number;
  monthlyTotalShopifyCost: number;
  monthlyNetProfit: number;
}

export interface ShopifyPlanComparisonRow {
  planId: ShopifyPlanId;
  planName: string;
  subscriptionCost: number;
  cardRatePct: number;
  thirdPartyPenaltyPct: number;
  monthlyProcessingAndPenaltyFees: number;
  totalMonthlyShopifyCost: number;
  monthlyNetProfit: number;
  isCurrentPlan: boolean;
  isCheapestPlan: boolean;
  monthlyDeltaVsCurrent: number;
  upgradeBreakEvenGmv: number | null;
}

export interface ShopifyGatewayComparisonRow {
  gatewayMode: ShopifyGatewayMode;
  label: string;
  gatewayRateLabel: string;
  thirdPartySurchargeFee: number;
  totalProcessingFee: number;
  netProfitPerOrder: number;
  monthlyExtraCostVsNative: number;
}

export interface ShopifyFeeOutputs extends ShopifyCoreMetrics {
  breakEvenItemPrice: number;
  recommendedPlanId: ShopifyPlanId;
  recommendedPlanName: string;
  recommendationType: 'upgrade' | 'downgrade' | 'optimal';
  potentialMonthlySavings: number;
  planComparison: ShopifyPlanComparisonRow[];
  gatewayComparison: ShopifyGatewayComparisonRow[];
}

function getGatewayBaseRates(
  plan: ShopifyPlanSpec,
  gatewayMode: ShopifyGatewayMode,
  customRatePct?: number,
  customFixed?: number
): { pct: number; fixed: number; thirdPartyEligible: boolean } {
  if (gatewayMode === 'shopify_payments') {
    return {
      pct: customRatePct !== undefined ? Math.max(0, Number(customRatePct) || 0) : plan.cardRatePct,
      fixed: customFixed !== undefined ? Math.max(0, Number(customFixed) || 0) : plan.cardFixedFee,
      thirdPartyEligible: false,
    };
  }
  if (gatewayMode === 'external_paypal') {
    return {
      pct: customRatePct !== undefined ? Math.max(0, Number(customRatePct) || 0) : 3.49,
      fixed: customFixed !== undefined ? Math.max(0, Number(customFixed) || 0) : 0.49,
      thirdPartyEligible: true,
    };
  }
  return {
    pct: customRatePct !== undefined ? Math.max(0, Number(customRatePct) || 0) : 2.9,
    fixed: customFixed !== undefined ? Math.max(0, Number(customFixed) || 0) : 0.3,
    thirdPartyEligible: true,
  };
}

function computeShopifyCore(inputs: ShopifyFeeInputs, itemPriceOverride?: number): ShopifyCoreMetrics {
  const plan = SHOPIFY_PLANS[inputs.planId] || SHOPIFY_PLANS.basic;
  const rawItemPrice = Math.max(0, Number(itemPriceOverride ?? inputs.itemPrice) || 0);
  const discountPct = Math.min(90, Math.max(0, Number(inputs.discountPercent) || 0));
  const discountAmount = round2(rawItemPrice * (discountPct / 100));
  const discountedItemPrice = round2(rawItemPrice - discountAmount);
  const shippingCharged = round2(Math.max(0, Number(inputs.shippingCharged) || 0));
  const grossOrderTotal = round2(discountedItemPrice + shippingCharged);

  const region = inputs.pricingRegion === 'international' ? 'international' : 'us_standard';
  const regionalSpec = SHOPIFY_REGIONAL_PRICING[region][inputs.planId] || SHOPIFY_REGIONAL_PRICING[region].basic;
  const monthlySubscriptionCost =
    inputs.customSubscriptionCost !== undefined && inputs.customSubscriptionCost !== null
      ? Math.max(0, Number(inputs.customSubscriptionCost) || 0)
      : inputs.billingCycle === 'annual'
      ? regionalSpec.annualMonthlyPrice
      : regionalSpec.monthlyPrice;
  const monthlyOrders = Math.max(1, Math.round(Number(inputs.monthlyOrders) || 1));
  const monthlyAppsCost = Math.max(0, Number(inputs.monthlyAppsCost) || 0);

  const amortizedSubscriptionPerOrder = round2(monthlySubscriptionCost / monthlyOrders);
  const amortizedAppsPerOrder = round2(monthlyAppsCost / monthlyOrders);

  const gateway = getGatewayBaseRates(
    plan,
    inputs.gatewayMode,
    inputs.customCardRatePct,
    inputs.customCardFixedFee
  );

  const cardProcessingFee =
    grossOrderTotal > 0 ? round2(grossOrderTotal * (gateway.pct / 100) + gateway.fixed) : 0;

  const thirdPartyPenaltyPct = gateway.thirdPartyEligible
    ? inputs.customThirdPartyPct !== undefined
      ? Math.max(0, Number(inputs.customThirdPartyPct) || 0)
      : plan.thirdPartyFeePct
    : 0;
  const thirdPartyPenaltyFee = round2(grossOrderTotal * (thirdPartyPenaltyPct / 100));

  const internationalCardRatePct = inputs.isInternationalCard ? 1.0 : 0;
  const currencyConversionRatePct = inputs.isCurrencyConversion
    ? region === 'international'
      ? 2.0
      : 1.5
    : 0;
  const internationalCardFee = inputs.isInternationalCard ? round2(grossOrderTotal * 0.01) : 0;
  const currencyConversionFee = inputs.isCurrencyConversion
    ? round2(grossOrderTotal * (currencyConversionRatePct / 100))
    : 0;

  const totalTransactionFeesPerOrder = round2(
    cardProcessingFee + thirdPartyPenaltyFee + internationalCardFee + currencyConversionFee
  );
  const effectiveTransactionFeePct =
    grossOrderTotal > 0 ? round2((totalTransactionFeesPerOrder / grossOrderTotal) * 100) : 0;

  const cogs = Math.max(0, Number(inputs.cogs) || 0);
  const sellerShippingCost = Math.max(0, Number(inputs.sellerShippingCost) || 0);
  const adSpendCpa = Math.max(0, Number(inputs.adSpendCpa) || 0);
  const refundRatePct = Math.min(50, Math.max(0, Number(inputs.refundRatePercent) || 0));
  const refundDragCost = round2(grossOrderTotal * (refundRatePct / 100));

  const totalFulfillmentAndAdCost = round2(cogs + sellerShippingCost + refundDragCost + adSpendCpa);
  const profitBeforeAdsAndSaas = round2(
    grossOrderTotal - totalTransactionFeesPerOrder - cogs - sellerShippingCost - refundDragCost
  );

  const netProfitPerOrder = round2(
    profitBeforeAdsAndSaas - adSpendCpa - amortizedSubscriptionPerOrder - amortizedAppsPerOrder
  );
  const netMarginPct =
    grossOrderTotal > 0 ? round2((netProfitPerOrder / grossOrderTotal) * 100) : 0;
  const breakEvenRoas =
    profitBeforeAdsAndSaas > 0 && grossOrderTotal > 0
      ? round2(grossOrderTotal / profitBeforeAdsAndSaas)
      : null;

  const monthlyGmv = round2(grossOrderTotal * monthlyOrders);
  const monthlyTransactionFees = round2(totalTransactionFeesPerOrder * monthlyOrders);
  const monthlyTotalShopifyCost = round2(monthlySubscriptionCost + monthlyTransactionFees);
  const monthlyNetProfit = round2(
    (profitBeforeAdsAndSaas - adSpendCpa) * monthlyOrders -
      monthlySubscriptionCost -
      monthlyAppsCost
  );

  return {
    planId: plan.id,
    planName: plan.name,
    grossOrderTotal,
    discountAmount,
    discountedItemPrice,
    shippingCharged,
    monthlySubscriptionCost,
    amortizedSubscriptionPerOrder,
    amortizedAppsPerOrder,
    cardProcessingRatePct: gateway.pct,
    cardProcessingFixed: gateway.fixed,
    cardProcessingFee,
    thirdPartyPenaltyPct,
    thirdPartyPenaltyFee,
    internationalCardRatePct,
    currencyConversionRatePct,
    internationalCardFee,
    currencyConversionFee,
    totalTransactionFeesPerOrder,
    effectiveTransactionFeePct,
    refundDragCost,
    totalFulfillmentAndAdCost,
    profitBeforeAdsAndSaas,
    netProfitPerOrder,
    netMarginPct,
    breakEvenRoas,
    monthlyGmv,
    monthlyTransactionFees,
    monthlyTotalShopifyCost,
    monthlyNetProfit,
  };
}

function solveShopifyItemPriceCentsForNetProfit(
  targetNetProfit: number,
  inputs: ShopifyFeeInputs
): { price: number; isAchievable: boolean } {
  const probeHigh = computeShopifyCore(inputs, 100000);
  if (probeHigh.netProfitPerOrder < targetNetProfit) {
    return { price: 0, isAchievable: false };
  }

  let lo = 1;
  let hi = 10000000;
  let best = hi;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const res = computeShopifyCore(inputs, mid / 100);
    if (res.netProfitPerOrder >= targetNetProfit) {
      best = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }

  return { price: round2(best / 100), isAchievable: true };
}

export function solveShopifyPriceForTargetProfit(
  targetNetProfit: number,
  inputs: ShopifyFeeInputs
): {
  requiredItemPrice: number;
  isAchievable: boolean;
  resultingMetrics: ShopifyCoreMetrics;
} {
  const target = Number(targetNetProfit) || 0;
  const solved = solveShopifyItemPriceCentsForNetProfit(target, inputs);
  const resultingMetrics = computeShopifyCore(
    inputs,
    solved.isAchievable ? solved.price : inputs.itemPrice
  );
  return {
    requiredItemPrice: solved.price,
    isAchievable: solved.isAchievable,
    resultingMetrics,
  };
}

export function calculateShopifyFeeMetrics(inputs: ShopifyFeeInputs): ShopifyFeeOutputs {
  const core = computeShopifyCore(inputs);
  const breakEvenSolved = solveShopifyItemPriceCentsForNetProfit(0, inputs);

  const planOrder: ShopifyPlanId[] = ['basic', 'grow', 'advanced', 'plus'];
  const rawPlanRows = planOrder.map((pid) => {
    const sim = computeShopifyCore({
      ...inputs,
      planId: pid,
      customSubscriptionCost: undefined,
      customCardRatePct: undefined,
      customCardFixedFee: undefined,
      customThirdPartyPct: undefined,
    });
    return sim;
  });

  let cheapestCost = Infinity;
  let cheapestId: ShopifyPlanId = core.planId;
  for (const row of rawPlanRows) {
    if (row.monthlyTotalShopifyCost < cheapestCost) {
      cheapestCost = row.monthlyTotalShopifyCost;
      cheapestId = row.planId;
    }
  }

  const currentPlanRow = rawPlanRows.find((r) => r.planId === core.planId) || core;

  const planComparison: ShopifyPlanComparisonRow[] = rawPlanRows.map((row, idx) => {
    const spec = SHOPIFY_PLANS[row.planId];
    let upgradeBreakEvenGmv: number | null = null;
    if (idx > 0) {
      const prevRow = rawPlanRows[idx - 1];
      const prevSpec = SHOPIFY_PLANS[prevRow.planId];
      const subDiff = row.monthlySubscriptionCost - prevRow.monthlySubscriptionCost;
      const rateDiffPct =
        inputs.gatewayMode === 'shopify_payments' || !inputs.gatewayMode
          ? prevSpec.cardRatePct - spec.cardRatePct
          : prevSpec.thirdPartyFeePct - spec.thirdPartyFeePct;
      if (subDiff > 0 && rateDiffPct > 0) {
        upgradeBreakEvenGmv = Math.round(subDiff / (rateDiffPct / 100));
      }
    }

    return {
      planId: row.planId,
      planName: row.planName,
      subscriptionCost: row.monthlySubscriptionCost,
      cardRatePct: row.cardProcessingRatePct,
      thirdPartyPenaltyPct: row.thirdPartyPenaltyPct,
      monthlyProcessingAndPenaltyFees: row.monthlyTransactionFees,
      totalMonthlyShopifyCost: row.monthlyTotalShopifyCost,
      monthlyNetProfit: row.monthlyNetProfit,
      isCurrentPlan: row.planId === core.planId,
      isCheapestPlan: row.planId === cheapestId,
      monthlyDeltaVsCurrent: round2(
        currentPlanRow.monthlyTotalShopifyCost - row.monthlyTotalShopifyCost
      ),
      upgradeBreakEvenGmv,
    };
  });

  const nativeCore = computeShopifyCore({
    ...inputs,
    gatewayMode: 'shopify_payments',
    customCardRatePct: undefined,
    customCardFixedFee: undefined,
    customThirdPartyPct: undefined,
  });

  const gatewayDefs: { mode: ShopifyGatewayMode; label: string; rateLabel: string }[] = [
    {
      mode: 'shopify_payments',
      label: 'Native Shopify Payments',
      rateLabel: `${SHOPIFY_PLANS[core.planId].cardRatePct}% + $0.30 (0% surcharge)`,
    },
    {
      mode: 'external_stripe',
      label: 'External Card Gateway (e.g. Stripe)',
      rateLabel: `2.90% + $0.30 + ${SHOPIFY_PLANS[core.planId].thirdPartyFeePct}% Shopify surcharge`,
    },
    {
      mode: 'external_paypal',
      label: 'External Checkout (e.g. PayPal)',
      rateLabel: `3.49% + $0.49 + ${SHOPIFY_PLANS[core.planId].thirdPartyFeePct}% Shopify surcharge`,
    },
  ];

  const monthlyOrders = Math.max(1, Math.round(Number(inputs.monthlyOrders) || 1));
  const gatewayComparison: ShopifyGatewayComparisonRow[] = gatewayDefs.map((g) => {
    const sim = computeShopifyCore({
      ...inputs,
      gatewayMode: g.mode,
      customCardRatePct: undefined,
      customCardFixedFee: undefined,
      customThirdPartyPct: undefined,
    });
    return {
      gatewayMode: g.mode,
      label: g.label,
      gatewayRateLabel: g.rateLabel,
      thirdPartySurchargeFee: sim.thirdPartyPenaltyFee,
      totalProcessingFee: sim.totalTransactionFeesPerOrder,
      netProfitPerOrder: sim.netProfitPerOrder,
      monthlyExtraCostVsNative: round2(
        (sim.totalTransactionFeesPerOrder - nativeCore.totalTransactionFeesPerOrder) * monthlyOrders
      ),
    };
  });

  const recommendedRow = planComparison.find((p) => p.isCheapestPlan) || planComparison[0];
  const currentPlanIdx = planOrder.indexOf(core.planId);
  const recommendedPlanIdx = planOrder.indexOf(recommendedRow.planId);
  const recommendationType: 'upgrade' | 'downgrade' | 'optimal' =
    recommendedPlanIdx > currentPlanIdx
      ? 'upgrade'
      : recommendedPlanIdx < currentPlanIdx
      ? 'downgrade'
      : 'optimal';

  return {
    ...core,
    breakEvenItemPrice: breakEvenSolved.isAchievable ? breakEvenSolved.price : 0,
    recommendedPlanId: recommendedRow.planId,
    recommendedPlanName: recommendedRow.planName,
    recommendationType,
    potentialMonthlySavings: Math.max(0, recommendedRow.monthlyDeltaVsCurrent),
    planComparison,
    gatewayComparison,
  };
}

export type PolarMorPlanId = 'auto' | 'starter' | 'pro' | 'growth' | 'scale' | 'early_member';

export interface MorMigrationInputs {
  productPrice: number;
  monthlyOrders: number;
  intlPercent: number;
  monthlyTaxSoftwareCpa: number;
  enableStripeTax: boolean;
  polarPlan?: PolarMorPlanId;
}

export interface PolarTierComparisonRow {
  id: Exclude<PolarMorPlanId, 'auto'>;
  name: string;
  monthlyFee: number;
  ratePct: number;
  fixedTx: number;
  txFees: number;
  intlSurcharge: number;
  totalCost: number;
  netPayout: number;
  effectiveRate: number;
}

export interface MorMigrationOutputs {
  gross: number;
  orders: number;
  intlPercent: number;
  stripeCardFees: number;
  stripeTaxFee: number;
  stripeDirectTotalCost: number;
  stripeDirectNet: number;
  stripeDirectEffectiveRate: number;
  stripeManagedPromoFee: number;
  stripeManagedPromoNet: number;
  stripeManagedPromoEffectiveRate: number;
  stripeManagedStdFee: number;
  stripeManagedStdNet: number;
  stripeManagedStdEffectiveRate: number;
  polarSelected: PolarTierComparisonRow;
  polarTiers: PolarTierComparisonRow[];
  polarEarlyMember: PolarTierComparisonRow;
  lemonTotalCost: number;
  lemonNet: number;
  lemonEffectiveRate: number;
  gumroadTotalCost: number;
  gumroadNet: number;
  gumroadEffectiveRate: number;
  bestActiveId: string;
  bestActiveName: string;
  bestActiveNet: number;
  annualSavingsVsLemonSqueezy: number;
  polarAnnualSavingsVsLemonSqueezy: number;
  stripeVsPolarBreakEvenGmv: number;
}

export const POLAR_MOR_TIERS_2026: Record<
  Exclude<PolarMorPlanId, 'auto'>,
  { id: Exclude<PolarMorPlanId, 'auto'>; name: string; monthlyFee: number; ratePct: number; fixedTx: number }
> = {
  starter: { id: 'starter', name: 'Polar Starter', monthlyFee: 0, ratePct: 5.0, fixedTx: 0.50 },
  pro: { id: 'pro', name: 'Polar Pro', monthlyFee: 20, ratePct: 3.8, fixedTx: 0.40 },
  growth: { id: 'growth', name: 'Polar Growth', monthlyFee: 100, ratePct: 3.6, fixedTx: 0.35 },
  scale: { id: 'scale', name: 'Polar Scale', monthlyFee: 400, ratePct: 3.4, fixedTx: 0.30 },
  early_member: { id: 'early_member', name: 'Polar Early Member (Grandfathered)', monthlyFee: 0, ratePct: 4.0, fixedTx: 0.40 },
};

export function calculateMorMigrationComparison(inputs: Partial<MorMigrationInputs> = {}): MorMigrationOutputs {
  const productPrice = Math.max(0, Number(inputs.productPrice) || 0);
  const orders = Math.max(0, Math.round(Number(inputs.monthlyOrders) || 0));
  const gross = round2(productPrice * orders);
  const intlPct = Math.max(0, Math.min(100, Number(inputs.intlPercent) || 0));
  const intlRatio = intlPct / 100;
  const domesticRatio = 1 - intlRatio;
  const monthlyTaxSoftwareCpa = Math.max(0, Number(inputs.monthlyTaxSoftwareCpa) || 0);
  const enableStripeTax = Boolean(inputs.enableStripeTax);
  const requestedPolarPlan: PolarMorPlanId = inputs.polarPlan || 'auto';

  const stripeCardFees = round2(
    (gross * domesticRatio * 0.029) + (gross * intlRatio * 0.044) + (orders * 0.30)
  );
  const stripeTaxFee = enableStripeTax ? round2(gross * 0.005) : 0;
  const stripeDirectTotalCost = round2(stripeCardFees + stripeTaxFee + monthlyTaxSoftwareCpa);
  const stripeDirectNet = round2(Math.max(0, gross - stripeDirectTotalCost));
  const stripeDirectEffectiveRate = gross > 0 ? round2((stripeDirectTotalCost / gross) * 100) : 0;

  const stripeManagedPromoFee = round2(stripeCardFees + gross * 0.015);
  const stripeManagedPromoNet = round2(Math.max(0, gross - stripeManagedPromoFee));
  const stripeManagedPromoEffectiveRate = gross > 0 ? round2((stripeManagedPromoFee / gross) * 100) : 0;

  const stripeManagedStdFee = round2(stripeCardFees + gross * 0.035);
  const stripeManagedStdNet = round2(Math.max(0, gross - stripeManagedStdFee));
  const stripeManagedStdEffectiveRate = gross > 0 ? round2((stripeManagedStdFee / gross) * 100) : 0;

  const polarIntlSurcharge = round2(gross * intlRatio * 0.015);
  const publicTierKeys: Array<'starter' | 'pro' | 'growth' | 'scale'> = ['starter', 'pro', 'growth', 'scale'];
  const buildPolarTier = (tierKey: Exclude<PolarMorPlanId, 'auto'>): PolarTierComparisonRow => {
    const t = POLAR_MOR_TIERS_2026[tierKey];
    const txFees = round2(gross * (t.ratePct / 100) + orders * t.fixedTx);
    const totalCost = round2(t.monthlyFee + txFees + polarIntlSurcharge);
    const netPayout = round2(Math.max(0, gross - totalCost));
    const effectiveRate = gross > 0 ? round2((totalCost / gross) * 100) : 0;
    return {
      ...t,
      txFees,
      intlSurcharge: polarIntlSurcharge,
      totalCost,
      netPayout,
      effectiveRate,
    };
  };

  const polarTiers = publicTierKeys.map(buildPolarTier);
  const polarEarlyMember = buildPolarTier('early_member');
  const autoOptimalTier = polarTiers.reduce((best, cur) =>
    cur.totalCost < best.totalCost ? cur : best
  , polarTiers[0]);

  const polarSelected =
    requestedPolarPlan === 'auto'
      ? autoOptimalTier
      : requestedPolarPlan === 'early_member'
      ? polarEarlyMember
      : polarTiers.find((t) => t.id === requestedPolarPlan) || autoOptimalTier;

  const lemonTotalCost = round2(gross * 0.05 + orders * 0.50 + polarIntlSurcharge);
  const lemonNet = round2(Math.max(0, gross - lemonTotalCost));
  const lemonEffectiveRate = gross > 0 ? round2((lemonTotalCost / gross) * 100) : 0;

  const gumroadTotalCost = round2(gross * 0.129 + orders * 0.80);
  const gumroadNet = round2(Math.max(0, gross - gumroadTotalCost));
  const gumroadEffectiveRate = gross > 0 ? round2((gumroadTotalCost / gross) * 100) : 0;

  const activeCandidates = [
    { id: 'polar', name: polarSelected.name, net: polarSelected.netPayout, cost: polarSelected.totalCost },
    { id: 'stripe_managed_promo', name: 'Stripe Managed (1.5% Promo)', net: stripeManagedPromoNet, cost: stripeManagedPromoFee },
    { id: 'stripe_direct', name: 'Stripe Direct', net: stripeDirectNet, cost: stripeDirectTotalCost },
  ];
  const bestActive = activeCandidates.reduce((best, cur) => (cur.net > best.net ? cur : best), activeCandidates[0]);

  const annualSavingsVsLemonSqueezy = round2((bestActive.net - lemonNet) * 12);
  const polarAnnualSavingsVsLemonSqueezy = round2((polarSelected.netPayout - lemonNet) * 12);

  const netFixedOverhead = monthlyTaxSoftwareCpa - polarSelected.monthlyFee;
  const stripeVarAdv =
    ((polarSelected.ratePct / 100) - (0.029 + (enableStripeTax ? 0.005 : 0))) +
    ((polarSelected.fixedTx - 0.30) / Math.max(1, productPrice));
  const stripeVsPolarBreakEvenGmv =
    netFixedOverhead > 0 && stripeVarAdv > 0 ? Math.round(netFixedOverhead / stripeVarAdv) : 0;

  return {
    gross,
    orders,
    intlPercent: intlPct,
    stripeCardFees,
    stripeTaxFee,
    stripeDirectTotalCost,
    stripeDirectNet,
    stripeDirectEffectiveRate,
    stripeManagedPromoFee,
    stripeManagedPromoNet,
    stripeManagedPromoEffectiveRate,
    stripeManagedStdFee,
    stripeManagedStdNet,
    stripeManagedStdEffectiveRate,
    polarSelected,
    polarTiers,
    polarEarlyMember,
    lemonTotalCost,
    lemonNet,
    lemonEffectiveRate,
    gumroadTotalCost,
    gumroadNet,
    gumroadEffectiveRate,
    bestActiveId: bestActive.id,
    bestActiveName: bestActive.name,
    bestActiveNet: bestActive.net,
    annualSavingsVsLemonSqueezy,
    polarAnnualSavingsVsLemonSqueezy,
    stripeVsPolarBreakEvenGmv,
  };
}

export interface EuParcelDutyInputs {
  intrinsicGoodsValue: number;
  shippingCost: number;
  distinctTariffLines?: number;
  euVatRatePercent?: number;
  isIossRegistered?: boolean;
  carrierDduFee?: number;
  includeUnionHandlingFee?: boolean;
  retailPriceIncVat?: number;
  productCogs?: number;
  over150TaricDutyPercent?: number;
}

export interface EuParcelDutyOutputs {
  intrinsicGoodsValue: number;
  shippingCost: number;
  distinctTariffLines: number;
  euVatRatePercent: number;
  isIossRegistered: boolean;
  isIossEligible: boolean;
  includeUnionHandlingFee: boolean;
  euFlatCustomsDuty: number;
  euUnionHandlingFee: number;
  combinedEuBorderLevies: number;
  carrierDduBrokerageFee: number;
  vatTaxableBase: number;
  importVatAmount: number;
  totalCustomsAndVat: number;
  totalLandedCost: number;
  preReformLandedCost: number;
  reformCostIncrease: number;
  netRevenueExVat: number;
  sellerOutputVat: number;
  sellerUnitNetProfit: number;
  sellerNetMarginPercent: number;
  nonRefundableReturnRisk: number;
}

export function calculateEuParcelDutyMetrics(inputs: Partial<EuParcelDutyInputs> = {}): EuParcelDutyOutputs {
  const intrinsicGoodsValue = Math.max(0, Number(inputs.intrinsicGoodsValue) || 0);
  const shippingCost = Math.max(0, Number(inputs.shippingCost) || 0);
  const distinctTariffLines = Math.max(1, Math.round(Number(inputs.distinctTariffLines) || 1));
  const euVatRatePercent = Math.max(0, Math.min(35, Number(inputs.euVatRatePercent ?? 19)));
  const isIossRegistered = inputs.isIossRegistered !== undefined ? Boolean(inputs.isIossRegistered) : true;
  const carrierDduFee = Math.max(0, Number(inputs.carrierDduFee ?? 6.0));
  const includeUnionHandlingFee = inputs.includeUnionHandlingFee !== undefined ? Boolean(inputs.includeUnionHandlingFee) : true;
  const retailPriceIncVat = Math.max(0, Number(inputs.retailPriceIncVat ?? 45.0));
  const productCogs = Math.max(0, Number(inputs.productCogs ?? intrinsicGoodsValue));
  const over150TaricDutyPercent = Math.max(0, Math.min(50, Number(inputs.over150TaricDutyPercent ?? 4.0)));

  const isIossEligible = intrinsicGoodsValue <= 150;
  const euFlatCustomsDuty = isIossEligible
    ? round2(distinctTariffLines * 3.0)
    : round2(intrinsicGoodsValue * (over150TaricDutyPercent / 100));
  const euUnionHandlingFee = includeUnionHandlingFee ? round2(distinctTariffLines * 2.0) : 0;
  const combinedEuBorderLevies = round2(euFlatCustomsDuty + euUnionHandlingFee);
  const carrierDduBrokerageFee = isIossRegistered && isIossEligible ? 0 : round2(carrierDduFee);

  const vatTaxableBase = round2(intrinsicGoodsValue + shippingCost + euFlatCustomsDuty + euUnionHandlingFee);
  const importVatAmount = round2(vatTaxableBase * (euVatRatePercent / 100));
  const totalCustomsAndVat = round2(euFlatCustomsDuty + euUnionHandlingFee + importVatAmount + carrierDduBrokerageFee);
  const totalLandedCost = round2(intrinsicGoodsValue + shippingCost + totalCustomsAndVat);

  const preReformDuty = isIossEligible ? 0 : euFlatCustomsDuty;
  const preReformVat = round2((intrinsicGoodsValue + shippingCost + preReformDuty) * (euVatRatePercent / 100));
  const preReformLandedCost = round2(intrinsicGoodsValue + shippingCost + preReformDuty + preReformVat + carrierDduBrokerageFee);
  const reformCostIncrease = round2(totalLandedCost - preReformLandedCost);

  const netRevenueExVat = round2(retailPriceIncVat / (1 + euVatRatePercent / 100));
  const sellerOutputVat = round2(retailPriceIncVat - netRevenueExVat);
  const sellerUnitNetProfit = round2(
    netRevenueExVat - productCogs - shippingCost - euFlatCustomsDuty - euUnionHandlingFee - carrierDduBrokerageFee
  );
  const sellerNetMarginPercent = retailPriceIncVat > 0 ? round2((sellerUnitNetProfit / retailPriceIncVat) * 100) : 0;
  const nonRefundableReturnRisk = euUnionHandlingFee;

  return {
    intrinsicGoodsValue: round2(intrinsicGoodsValue),
    shippingCost: round2(shippingCost),
    distinctTariffLines,
    euVatRatePercent: round2(euVatRatePercent),
    isIossRegistered,
    isIossEligible,
    includeUnionHandlingFee,
    euFlatCustomsDuty,
    euUnionHandlingFee,
    combinedEuBorderLevies,
    carrierDduBrokerageFee,
    vatTaxableBase,
    importVatAmount,
    totalCustomsAndVat,
    totalLandedCost,
    preReformLandedCost,
    reformCostIncrease,
    netRevenueExVat,
    sellerOutputVat,
    sellerUnitNetProfit,
    sellerNetMarginPercent,
    nonRefundableReturnRisk,
  };
}

/**
 * 2026 PayPal US Commercial Merchant Fee Schedule & Reverse Invoice Engine
 */
const PAYPAL_2026_CHANNEL_RATES: Record<PaypalChannelId, { percent: number; fixed: number }> = {
  checkout_standard: { percent: 3.49, fixed: 0.49 },
  standard_cards: { percent: 2.99, fixed: 0.49 },
  advanced_cards: { percent: 2.59, fixed: 0.49 },
  pay_later: { percent: 4.99, fixed: 0.49 },
  pay_with_crypto: { percent: 0.99, fixed: 0.00 },
  qr_code: { percent: 2.29, fixed: 0.09 },
  micropayments: { percent: 4.99, fixed: 0.09 },
  venmo: { percent: 3.49, fixed: 0.49 },
};

export function calculatePaypalMerchantFees(inputs: PaypalMerchantFeeInputs = {}): PaypalMerchantFeeOutputs {
  const mode: 'standard' | 'reverse' = inputs.mode === 'reverse' ? 'reverse' : 'standard';
  const requestedChannel = inputs.channel || 'checkout_standard';
  const channel: PaypalChannelId = PAYPAL_2026_CHANNEL_RATES[requestedChannel]
    ? requestedChannel
    : 'checkout_standard';
  const schedule = PAYPAL_2026_CHANNEL_RATES[channel];
  const isCrypto = channel === 'pay_with_crypto';

  const isCrossBorder = !isCrypto && Boolean(inputs.isCrossBorder);
  const isCurrencyConversion = !isCrypto && Boolean(inputs.isCurrencyConversion);
  const isInstantTransfer = Boolean(inputs.isInstantTransfer);
  const fxSpread = Math.max(0, Math.min(10, Number(inputs.fxSpreadPercent ?? 3.0)));
  const cogs = Math.max(0, Number(inputs.cogs) || 0);

  const channelRatePercent = schedule.percent;
  const fixedRate = schedule.fixed;
  const crossBorderRatePercent = isCrossBorder ? 1.50 : 0.00;
  const fxRatePercent = isCurrencyConversion ? fxSpread : 0.00;
  const totalPercentRate = round2(channelRatePercent + crossBorderRatePercent + fxRatePercent);

  let gross = 0;
  let requiredGross = 0;
  let channelPercentFee = 0;
  let crossBorderFee = 0;
  let fxFee = 0;
  let fixedFee = 0;
  let basePaypalFee = 0;
  let instantTransferFee = 0;
  let totalFees = 0;
  let netDeposit = 0;

  if (mode === 'reverse') {
    const targetNet = Math.max(0, Number(inputs.targetNet ?? inputs.amount ?? 0));
    if (targetNet > 0) {
      let requiredNetBeforeInstant = targetNet;
      if (isInstantTransfer) {
        if (targetNet <= 32.83) {
          requiredNetBeforeInstant = targetNet + 0.50;
        } else if (targetNet >= 985.00) {
          requiredNetBeforeInstant = targetNet + 15.00;
        } else {
          requiredNetBeforeInstant = targetNet / (1 - 0.015);
        }
      }
      const denom = Math.max(0.01, 1 - totalPercentRate / 100);
      gross = round2((requiredNetBeforeInstant + fixedRate) / denom);
      requiredGross = gross;

      channelPercentFee = round2(gross * (channelRatePercent / 100));
      crossBorderFee = round2(gross * (crossBorderRatePercent / 100));
      fxFee = round2(gross * (fxRatePercent / 100));
      fixedFee = fixedRate;
      basePaypalFee = round2(channelPercentFee + crossBorderFee + fxFee + fixedFee);

      const netBeforeInstant = Math.max(0, round2(gross - basePaypalFee));
      instantTransferFee = isInstantTransfer
        ? round2(Math.max(0, netBeforeInstant - targetNet))
        : 0;
      totalFees = round2(gross - targetNet);
      netDeposit = round2(targetNet);
    }
  } else {
    gross = round2(Math.max(0, Number(inputs.amount) || 0));
    requiredGross = gross;
    if (gross > 0) {
      channelPercentFee = round2(gross * (channelRatePercent / 100));
      crossBorderFee = round2(gross * (crossBorderRatePercent / 100));
      fxFee = round2(gross * (fxRatePercent / 100));
      fixedFee = fixedRate;
      basePaypalFee = round2(channelPercentFee + crossBorderFee + fxFee + fixedFee);

      const netBeforeInstant = Math.max(0, round2(gross - basePaypalFee));
      instantTransferFee =
        isInstantTransfer && netBeforeInstant > 0
          ? round2(Math.min(15.00, Math.max(0.50, round2(netBeforeInstant * 0.015))))
          : 0;
      totalFees = round2(basePaypalFee + instantTransferFee);
      netDeposit = round2(Math.max(0, gross - totalFees));
    }
  }

  const netProfitAfterCogs = round2(netDeposit - cogs);
  const effectiveFeePercent = gross > 0 ? round2((totalFees / gross) * 100) : 0;
  const netMarginPercent = gross > 0 ? round2((netProfitAfterCogs / gross) * 100) : 0;
  const stripeEquivalent = gross > 0 ? round2(gross * 0.029 + 0.30) : 0;
  const paypalVsStripeDiff = round2(totalFees - stripeEquivalent);

  return {
    mode,
    channel,
    channelRatePercent,
    fixedRate,
    crossBorderRatePercent,
    fxRatePercent,
    totalPercentRate,
    gross,
    requiredGross,
    channelPercentFee,
    crossBorderFee,
    fxFee,
    fixedFee,
    basePaypalFee,
    instantTransferFee,
    totalFees,
    netDeposit,
    netProfitAfterCogs,
    effectiveFeePercent,
    netMarginPercent,
    stripeEquivalent,
    paypalVsStripeDiff,
  };
}

/**
 * 2026 Stripe US Merchant Fee Schedule & Reverse Invoice Engine
 */
const STRIPE_2026_RAIL_RATES: Record<
  StripePaymentRail,
  { percent: number; fixed: number; cap: number | null; supportsIntlCard: boolean; supportsFx: boolean }
> = {
  card_online: { percent: 2.9, fixed: 0.30, cap: null, supportsIntlCard: true, supportsFx: true },
  card_manual: { percent: 3.4, fixed: 0.30, cap: null, supportsIntlCard: true, supportsFx: true },
  terminal_in_person: { percent: 2.7, fixed: 0.05, cap: null, supportsIntlCard: true, supportsFx: true },
  ach_direct_debit: { percent: 0.8, fixed: 0.00, cap: 5.00, supportsIntlCard: false, supportsFx: false },
  link_instant_bank: { percent: 2.6, fixed: 0.30, cap: null, supportsIntlCard: false, supportsFx: false },
};

export function calculateStripeMerchantFees(inputs: StripeMerchantFeeInputs = {}): StripeMerchantFeeOutputs {
  const mode: 'standard' | 'reverse' = inputs.mode === 'reverse' ? 'reverse' : 'standard';
  const requestedRail = inputs.rail || 'card_online';
  const rail: StripePaymentRail = STRIPE_2026_RAIL_RATES[requestedRail] ? requestedRail : 'card_online';
  const schedule = STRIPE_2026_RAIL_RATES[rail];

  const isInternationalCard = schedule.supportsIntlCard && Boolean(inputs.isInternationalCard);
  const isCurrencyConversion = schedule.supportsFx && Boolean(inputs.isCurrencyConversion);
  const enableBilling = Boolean(inputs.enableBilling);
  const enableTax = Boolean(inputs.enableTax);
  const invoicingTier: StripeInvoicingTier =
    inputs.invoicingTier === 'plus' || inputs.invoicingTier === 'starter'
      ? inputs.invoicingTier
      : 'none';
  const enableRadarTeams = Boolean(inputs.enableRadarTeams);
  const isInstantPayout = Boolean(inputs.isInstantPayout);
  const cogs = Math.max(0, Number(inputs.cogs) || 0);

  const railRatePercent = schedule.percent;
  const railFixedFee = schedule.fixed;
  const railCap = schedule.cap;
  const intlRatePercent = isInternationalCard ? 1.5 : 0.0;
  const fxRatePercent = isCurrencyConversion ? 1.0 : 0.0;
  const billingRatePercent = enableBilling ? 0.7 : 0.0;
  const taxRatePercent = enableTax ? 0.5 : 0.0;
  const invoicingRatePercent =
    invoicingTier === 'plus' ? 0.5 : invoicingTier === 'starter' ? 0.4 : 0.0;
  const radarFeeRate = enableRadarTeams ? 0.02 : 0.0;

  const addonPercentRate = round2(
    intlRatePercent + fxRatePercent + billingRatePercent + taxRatePercent + invoicingRatePercent
  );
  const totalPercentRate = round2(railRatePercent + addonPercentRate);
  const fixedRate = round2(railFixedFee + radarFeeRate);

  let gross = 0;
  let requiredGross = 0;
  let railPercentFee = 0;
  let intlFee = 0;
  let fxFee = 0;
  let billingFee = 0;
  let taxFee = 0;
  let invoicingFee = 0;
  let radarFee = 0;
  let appliedRailFixedFee = 0;
  let baseStripeFee = 0;
  let instantPayoutFee = 0;
  let totalFees = 0;
  let netDeposit = 0;

  const computeForwardComponents = (g: number) => {
    const rPct =
      railCap !== null
        ? round2(Math.min(railCap, g * (railRatePercent / 100)))
        : round2(g * (railRatePercent / 100));
    const iFee = round2(g * (intlRatePercent / 100));
    const fFee = round2(g * (fxRatePercent / 100));
    const bFee = round2(g * (billingRatePercent / 100));
    const tFee = round2(g * (taxRatePercent / 100));
    const invFee = round2(g * (invoicingRatePercent / 100));
    const radFee = radarFeeRate;
    const baseFee = round2(rPct + railFixedFee + iFee + fFee + bFee + tFee + invFee + radFee);
    return {
      rPct,
      iFee,
      fFee,
      bFee,
      tFee,
      invFee,
      radFee,
      baseFee,
    };
  };

  if (mode === 'reverse') {
    const targetNet = Math.max(0, Number(inputs.targetNet ?? inputs.amount ?? 0));
    if (targetNet > 0) {
      let requiredNetBeforeInstant = targetNet;
      if (isInstantPayout) {
        if (targetNet <= 32.83) {
          requiredNetBeforeInstant = targetNet + 0.50;
        } else {
          requiredNetBeforeInstant = targetNet / (1 - 0.015);
        }
      }

      if (railCap !== null) {
        const uncappedDenom = Math.max(0.01, 1 - totalPercentRate / 100);
        const uncappedCandidate = (requiredNetBeforeInstant + fixedRate) / uncappedDenom;
        if (uncappedCandidate < 625) {
          gross = round2(uncappedCandidate);
        } else {
          const cappedDenom = Math.max(0.01, 1 - addonPercentRate / 100);
          gross = round2((requiredNetBeforeInstant + fixedRate + railCap) / cappedDenom);
        }
      } else {
        const denom = Math.max(0.01, 1 - totalPercentRate / 100);
        gross = round2((requiredNetBeforeInstant + fixedRate) / denom);
      }

      requiredGross = gross;
      const comps = computeForwardComponents(gross);
      railPercentFee = comps.rPct;
      appliedRailFixedFee = railFixedFee;
      intlFee = comps.iFee;
      fxFee = comps.fFee;
      billingFee = comps.bFee;
      taxFee = comps.tFee;
      invoicingFee = comps.invFee;
      radarFee = comps.radFee;
      baseStripeFee = comps.baseFee;

      const netBeforeInstant = Math.max(0, round2(gross - baseStripeFee));
      instantPayoutFee = isInstantPayout
        ? round2(Math.max(0, netBeforeInstant - targetNet))
        : 0;
      totalFees = round2(gross - targetNet);
      netDeposit = round2(targetNet);
    }
  } else {
    gross = round2(Math.max(0, Number(inputs.amount) || 0));
    requiredGross = gross;
    if (gross > 0) {
      const comps = computeForwardComponents(gross);
      railPercentFee = comps.rPct;
      appliedRailFixedFee = railFixedFee;
      intlFee = comps.iFee;
      fxFee = comps.fFee;
      billingFee = comps.bFee;
      taxFee = comps.tFee;
      invoicingFee = comps.invFee;
      radarFee = comps.radFee;
      baseStripeFee = comps.baseFee;

      const netBeforeInstant = Math.max(0, round2(gross - baseStripeFee));
      instantPayoutFee =
        isInstantPayout && netBeforeInstant > 0
          ? round2(Math.max(0.50, round2(netBeforeInstant * 0.015)))
          : 0;
      totalFees = round2(baseStripeFee + instantPayoutFee);
      netDeposit = round2(Math.max(0, gross - totalFees));
    }
  }

  const achCapApplied = Boolean(railCap !== null && gross >= 625);
  const netProfitAfterCogs = round2(netDeposit - cogs);
  const effectiveFeePercent = gross > 0 ? round2((totalFees / gross) * 100) : 0;
  const netMarginPercent = gross > 0 ? round2((netProfitAfterCogs / gross) * 100) : 0;
  const achEquivalentFee = gross > 0 ? round2(Math.min(5.00, gross * 0.008)) : 0;
  const savingsWithAch = round2(Math.max(0, totalFees - achEquivalentFee));
  const paypalEquivalentFee = gross > 0 ? round2(gross * 0.0349 + 0.49) : 0;
  const stripeVsPaypalSavings = round2(paypalEquivalentFee - totalFees);

  return {
    mode,
    rail,
    railRatePercent,
    railFixedFee: appliedRailFixedFee,
    railCap,
    achCapApplied,
    intlRatePercent,
    fxRatePercent,
    billingRatePercent,
    taxRatePercent,
    invoicingRatePercent,
    radarFee,
    totalPercentRate,
    fixedRate,
    gross,
    requiredGross,
    railPercentFee,
    intlFee,
    fxFee,
    billingFee,
    taxFee,
    invoicingFee,
    baseStripeFee,
    instantPayoutFee,
    totalFees,
    netDeposit,
    netProfitAfterCogs,
    effectiveFeePercent,
    netMarginPercent,
    achEquivalentFee,
    savingsWithAch,
    paypalEquivalentFee,
    stripeVsPaypalSavings,
  };
}

export interface TikTokUsProfitInputs {
  price: number;
  shippingCharged?: number;
  sellerDiscount?: number;
  platformDiscount?: number;
  cogs?: number;
  shippingCost?: number;
  referralFeePercent?: number;
  highValueThreshold?: number;
  highValueExcessRatePercent?: number;
  affiliatePercent?: number;
  adSpendCpa?: number;
  refundRatePercent?: number;
  includeRefundAdminFee?: boolean;
  additionalCostFixed?: number;
}

export interface TikTokUsProfitOutputs {
  netItemPrice: number;
  grossRevenue: number;
  referralFeePercent: number;
  referralFee: number;
  highValueTierApplied: boolean;
  affiliateFee: number;
  refundAdminFeePerReturnedUnit: number;
  refundAdminCapApplied: boolean;
  expectedRefundAdminDrag: number;
  refundRevenueDrag: number;
  totalPlatformFees: number;
  effectiveTakeRatePercent: number;
  totalLandedCost: number;
  grossProfitBeforeAds: number;
  isProfitableBeforeAds: boolean;
  breakEvenRoas: number | null;
  adSpendCpa: number;
  netProfit: number;
  netMarginPercent: number;
  actualRoas: number | null;
  currentPoas: number | null;
  savingsVsLegacy8Pct: number;
  breakdown: {
    cogsPercent: number;
    platformFeesPercent: number;
    adSpendPercent: number;
    netProfitPercent: number;
  };
}

export function calculateTikTokUsProfit(inputs: TikTokUsProfitInputs): TikTokUsProfitOutputs {
  const price = Math.max(0, Number(inputs.price) || 0);
  const shippingCharged = Math.max(0, Number(inputs.shippingCharged) || 0);
  const sellerDiscount = Math.min(price, Math.max(0, Number(inputs.sellerDiscount) || 0));
  const platformDiscount = Math.max(0, Number(inputs.platformDiscount) || 0);
  const cogs = Math.max(0, Number(inputs.cogs) || 0);
  const shippingCost = Math.max(0, Number(inputs.shippingCost) || 0);
  const referralFeePercent = Math.max(0, Number(inputs.referralFeePercent ?? 6.0) || 0);
  const highValueThreshold = Math.max(0, Number(inputs.highValueThreshold) || 0);
  const highValueExcessRatePercent = Math.max(0, Number(inputs.highValueExcessRatePercent ?? 2.9) || 0);
  const affiliatePercent = Math.max(0, Number(inputs.affiliatePercent ?? 10.0) || 0);
  const adSpendCpa = Math.max(0, Number(inputs.adSpendCpa) || 0);
  const refundRatePercent = Math.max(0, Math.min(100, Number(inputs.refundRatePercent) || 0));
  const includeRefundAdminFee = inputs.includeRefundAdminFee !== false;
  const additionalCostFixed = Math.max(0, Number(inputs.additionalCostFixed) || 0);

  const netItemPrice = round2(Math.max(0, price - sellerDiscount));
  const grossRevenue = round2(netItemPrice + shippingCharged + platformDiscount);

  const highValueTierApplied = Boolean(highValueThreshold > 0 && grossRevenue > highValueThreshold);
  const referralFee = highValueTierApplied
    ? round2(
        highValueThreshold * (referralFeePercent / 100) +
          (grossRevenue - highValueThreshold) * (highValueExcessRatePercent / 100)
      )
    : round2(grossRevenue * (referralFeePercent / 100));

  const affiliateFee = round2(netItemPrice * (affiliatePercent / 100));
  const rawRefundAdmin = referralFee * 0.20;
  const refundAdminFeePerReturnedUnit = includeRefundAdminFee && referralFee > 0 ? round2(Math.min(5.00, rawRefundAdmin)) : 0;
  const refundAdminCapApplied = Boolean(includeRefundAdminFee && rawRefundAdmin >= 5.00);
  const expectedRefundAdminDrag = round2(refundAdminFeePerReturnedUnit * (refundRatePercent / 100));
  const refundRevenueDrag = round2(grossRevenue * (refundRatePercent / 100));

  const totalPlatformFees = round2(referralFee + affiliateFee + expectedRefundAdminDrag);
  const effectiveTakeRatePercent = grossRevenue > 0 ? round2((totalPlatformFees / grossRevenue) * 100) : 0;
  const totalLandedCost = round2(cogs + shippingCost + additionalCostFixed + refundRevenueDrag);
  const grossProfitBeforeAds = round2(grossRevenue - totalPlatformFees - totalLandedCost);
  const isProfitableBeforeAds = grossProfitBeforeAds > 0;
  const breakEvenRoas = isProfitableBeforeAds && grossRevenue > 0 ? round2(grossRevenue / grossProfitBeforeAds) : null;

  const netProfit = round2(grossProfitBeforeAds - adSpendCpa);
  const netMarginPercent = grossRevenue > 0 ? round2((netProfit / grossRevenue) * 100) : 0;
  const actualRoas = adSpendCpa > 0 && grossRevenue > 0 ? round2(grossRevenue / adSpendCpa) : null;
  const currentPoas = adSpendCpa > 0 ? round2(grossProfitBeforeAds / adSpendCpa) : null;
  const savingsVsLegacy8Pct = round2(Math.max(0, round2(grossRevenue * 0.08) - referralFee));

  let cogsPercent = 0;
  let platformFeesPercent = 0;
  let adSpendPercent = 0;
  let netProfitPercent = 0;
  if (grossRevenue > 0) {
    cogsPercent = Math.min(100, Math.max(0, round2((totalLandedCost / grossRevenue) * 100)));
    platformFeesPercent = Math.min(100, Math.max(0, round2((totalPlatformFees / grossRevenue) * 100)));
    adSpendPercent = Math.min(100, Math.max(0, round2((adSpendCpa / grossRevenue) * 100)));
    netProfitPercent = round2((netProfit / grossRevenue) * 100);
  }

  return {
    netItemPrice,
    grossRevenue,
    referralFeePercent,
    referralFee,
    highValueTierApplied,
    affiliateFee,
    refundAdminFeePerReturnedUnit,
    refundAdminCapApplied,
    expectedRefundAdminDrag,
    refundRevenueDrag,
    totalPlatformFees,
    effectiveTakeRatePercent,
    totalLandedCost,
    grossProfitBeforeAds,
    isProfitableBeforeAds,
    breakEvenRoas,
    adSpendCpa: round2(adSpendCpa),
    netProfit,
    netMarginPercent,
    actualRoas,
    currentPoas,
    savingsVsLegacy8Pct,
    breakdown: {
      cogsPercent,
      platformFeesPercent,
      adSpendPercent,
      netProfitPercent,
    },
  };
}

export type TikTokUkSellerType = 'uk_vat_registered' | 'uk_non_vat' | 'overseas_to_uk';

export interface TikTokUkDetailedInputs {
  retailPriceIncVat: number;
  customerShippingIncVat?: number;
  platformDiscount?: number;
  landedCostExVat?: number;
  fbtShippingExVat?: number;
  sellerType?: TikTokUkSellerType;
  referralFeePct?: number;
  affiliateCommissionPct?: number;
  reclaimCommissionInputVat?: boolean;
  adSpendCpa?: number;
  refundRatePercent?: number;
}

export interface TikTokUkDetailedOutputs {
  retailPriceIncVat: number;
  grossOrderIncVat: number;
  sellerType: TikTokUkSellerType;
  ompVatCollectedByTikTok: boolean;
  overseasAbove135ImportVat: boolean;
  vatAppliesAtCheckout: boolean;
  outputVat: number;
  netRevenueExVat: number;
  tiktokReferralFee: number;
  commissionInputVatReclaim: number;
  netCommissionAfterVatReclaim: number;
  tiktokAffiliateFee: number;
  totalMarketplaceFees: number;
  ukRefundAdminFee: number;
  refundShippingLoss: number;
  totalLandedCost: number;
  grossProfitBeforeAds: number;
  breakEvenRoas: number | null;
  adSpendCpa: number;
  netProfit: number;
  netMarginPercent: number;
}

export function calculateTikTokUkDetailedMetrics(inputs: TikTokUkDetailedInputs): TikTokUkDetailedOutputs {
  const retailPriceIncVat = round2(Math.max(0, Number(inputs.retailPriceIncVat) || 0));
  const customerShippingIncVat = round2(Math.max(0, Number(inputs.customerShippingIncVat) || 0));
  const platformDiscount = round2(Math.max(0, Number(inputs.platformDiscount) || 0));
  const landedCostExVat = round2(Math.max(0, Number(inputs.landedCostExVat) || 0));
  const fbtShippingExVat = round2(Math.max(0, Number(inputs.fbtShippingExVat ?? 2.50) || 0));
  const sellerType: TikTokUkSellerType =
    inputs.sellerType === 'uk_non_vat' || inputs.sellerType === 'overseas_to_uk'
      ? inputs.sellerType
      : 'uk_vat_registered';
  const referralFeePct = Math.max(0, Number(inputs.referralFeePct ?? 9.0) || 0);
  const affiliateCommissionPct = Math.max(0, Number(inputs.affiliateCommissionPct ?? 10.0) || 0);
  const reclaimCommissionInputVat = Boolean(inputs.reclaimCommissionInputVat);
  const adSpendCpa = round2(Math.max(0, Number(inputs.adSpendCpa) || 0));
  const refundRatePercent = Math.max(0, Math.min(100, Number(inputs.refundRatePercent) || 0));

  const grossOrderIncVat = round2(retailPriceIncVat + customerShippingIncVat + platformDiscount);
  const ompVatCollectedByTikTok = sellerType === 'overseas_to_uk' && retailPriceIncVat > 0 && retailPriceIncVat <= 135;
  const overseasAbove135ImportVat = sellerType === 'overseas_to_uk' && retailPriceIncVat > 135;
  const vatAppliesAtCheckout = sellerType === 'uk_vat_registered' || ompVatCollectedByTikTok;

  const outputVat = vatAppliesAtCheckout ? round2(grossOrderIncVat - grossOrderIncVat / 1.2) : 0;
  const netRevenueExVat = vatAppliesAtCheckout ? round2(grossOrderIncVat / 1.2) : grossOrderIncVat;
  const tiktokReferralFee = round2(grossOrderIncVat * (referralFeePct / 100));
  const commissionInputVatReclaim =
    sellerType === 'uk_vat_registered' && reclaimCommissionInputVat
      ? round2(tiktokReferralFee - tiktokReferralFee / 1.2)
      : 0;
  const netCommissionAfterVatReclaim = round2(tiktokReferralFee - commissionInputVatReclaim);
  const tiktokAffiliateFee = round2(retailPriceIncVat * (affiliateCommissionPct / 100));
  const totalMarketplaceFees = round2(netCommissionAfterVatReclaim + tiktokAffiliateFee);

  const ukRefundAdminFee = 0;
  const refundShippingLoss = round2(fbtShippingExVat * (refundRatePercent / 100));
  const totalLandedCost = round2(landedCostExVat + fbtShippingExVat + refundShippingLoss);
  const grossProfitBeforeAds = round2(netRevenueExVat - totalLandedCost - totalMarketplaceFees);
  const breakEvenRoas =
    grossProfitBeforeAds > 0 && grossOrderIncVat > 0 ? round2(grossOrderIncVat / grossProfitBeforeAds) : null;
  const netProfit = round2(grossProfitBeforeAds - adSpendCpa);
  const netMarginPercent = grossOrderIncVat > 0 ? round2((netProfit / grossOrderIncVat) * 100) : 0;

  return {
    retailPriceIncVat,
    grossOrderIncVat,
    sellerType,
    ompVatCollectedByTikTok,
    overseasAbove135ImportVat,
    vatAppliesAtCheckout,
    outputVat,
    netRevenueExVat,
    tiktokReferralFee,
    commissionInputVatReclaim,
    netCommissionAfterVatReclaim,
    tiktokAffiliateFee,
    totalMarketplaceFees,
    ukRefundAdminFee,
    refundShippingLoss,
    totalLandedCost,
    grossProfitBeforeAds,
    breakEvenRoas,
    adSpendCpa,
    netProfit,
    netMarginPercent,
  };
}

