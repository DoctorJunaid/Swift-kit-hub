import { CalculatorInputs, CalculatorOutputs, SensitivityRow } from '../types/calculator';

/**
 * Universal E-Commerce & ROAS Mathematical Engine
 * Built to satisfy all IEEE-754 precision & zero-division safeguards
 * specified in rq.md
 */

export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(num: number, symbol: string = '$'): string {
  const isNegative = num < 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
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

  // 1. Gross Order Revenue (G) = (Price - Discount) + Shipping Charged
  const netProductPrice = round2(price - discount);
  const grossRevenue = round2(netProductPrice + shippingCharged);

  // 2. Fees breakdown
  // Referral fee applied to gross revenue + fixed listing fee
  const referralFee = round2(grossRevenue * (referralFeePercent / 100) + listingFeeFixed);

  // Payment processing fee applied to gross revenue + fixed processing fee
  const processingFee = round2(grossRevenue * (processingFeePercent / 100) + processingFeeFixed);

  // Creator Affiliate Commission calculated on net product price (P - D)
  const affiliateFee = round2(netProductPrice * (affiliatePercent / 100));

  // Offsite ad or international/surcharge fee on gross revenue
  const totalSurchargeRate = offsiteAdsPercent + surchargePercent;
  const surchargeFee = round2(grossRevenue * (totalSurchargeRate / 100));

  // Total Platform Fees
  const totalPlatformFees = round2(
    referralFee + processingFee + affiliateFee + surchargeFee
  );

  // Effective Take-Rate %
  const effectiveTakeRatePercent =
    grossRevenue > 0 ? round2((totalPlatformFees / grossRevenue) * 100) : 0;

  // 3. Fulfillment & Product Costs (including refund drag allowance)
  const refundDragCost = round2(grossRevenue * (refundRatePercent / 100));
  const totalFulfillmentCost = round2(
    cogs + shippingCost + additionalCostFixed + refundDragCost
  );

  // 4. Gross Profit Before Ads (Pi_gross / Max Allowable CPA)
  const grossProfitBeforeAds = round2(
    grossRevenue - totalFulfillmentCost - totalPlatformFees
  );

  const isProfitableBeforeAds = grossProfitBeforeAds > 0;

  // 5. Break-Even ROAS = Gross Revenue / Gross Profit Before Ads
  let breakEvenRoas: number | null = null;
  if (isProfitableBeforeAds && grossRevenue > 0) {
    breakEvenRoas = round2(grossRevenue / grossProfitBeforeAds);
  }

  // 6. Net Profit After Ad Spend (Pi_net)
  const netProfit = round2(grossProfitBeforeAds - adSpendCpa);

  // 7. Net Profit Margin %
  const netMarginPercent =
    grossRevenue > 0 ? round2((netProfit / grossRevenue) * 100) : 0;

  // 8. Actual Campaign ROAS
  const actualRoas =
    adSpendCpa > 0 && grossRevenue > 0
      ? round2(grossRevenue / adSpendCpa)
      : null;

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
    breakEvenRoas,
    isProfitableBeforeAds,
    netProfit,
    netMarginPercent,
    actualRoas,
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
  if (grossRevenue <= 0 || grossProfitBeforeAds <= 0) {
    return [
      {
        scenarioName: 'Unprofitable Floor',
        simulatedRoas: 1.0,
        impliedCpa: grossRevenue,
        netProfit: round2(grossProfitBeforeAds - grossRevenue),
        netMarginPercent: -100,
        status: 'loss',
      },
    ];
  }

  const be = baseBreakEvenRoas || (grossRevenue / grossProfitBeforeAds);
  const belowBe = round2(Math.max(1.0, be * 0.75));
  const moderate = round2(be * 1.25);
  const target = round2(be * 1.6);
  const highEfficiency = round2(be * 2.2);

  const scenarios = [
    { name: 'Below Break-Even', roas: belowBe },
    { name: 'Break-Even Floor', roas: round2(be) },
    { name: 'Moderate Scale', roas: moderate },
    { name: 'Target Scale', roas: target },
    { name: 'High Efficiency', roas: highEfficiency },
  ];

  return scenarios.map((sc) => {
    const impliedCpa = sc.roas > 0 ? round2(grossRevenue / sc.roas) : grossRevenue;
    const netProfit = round2(grossProfitBeforeAds - impliedCpa);
    const netMarginPercent = round2((netProfit / grossRevenue) * 100);
    
    let status: 'profitable' | 'break-even' | 'loss' = 'loss';
    if (Math.abs(netProfit) < 0.05) {
      status = 'break-even';
    } else if (netProfit > 0) {
      status = 'profitable';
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
