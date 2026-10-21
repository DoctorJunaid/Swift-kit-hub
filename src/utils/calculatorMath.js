// src/utils/calculatorMath.js
// Universal E-Commerce & ROAS Mathematical Engine

export function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(num, symbol = '$') {
  const isNegative = num < 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return isNegative ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function formatPercent(num) {
  return `${num.toFixed(2)}%`;
}

export function formatMultiplier(num) {
  if (num === null || isNaN(num) || !isFinite(num)) {
    return 'N/A';
  }
  return `${num.toFixed(2)}x`;
}

export function calculateOrderMetrics(inputs) {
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

  const netProductPrice = round2(price - discount);
  const grossRevenue = round2(netProductPrice + shippingCharged);

  const referralFee = round2(grossRevenue * (referralFeePercent / 100) + listingFeeFixed);
  const processingFee = round2(grossRevenue * (processingFeePercent / 100) + processingFeeFixed);
  const affiliateFee = round2(netProductPrice * (affiliatePercent / 100));
  const totalSurchargeRate = offsiteAdsPercent + surchargePercent;
  const surchargeFee = round2(grossRevenue * (totalSurchargeRate / 100));

  const totalPlatformFees = round2(referralFee + processingFee + affiliateFee + surchargeFee);
  const effectiveTakeRatePercent = grossRevenue > 0 ? round2((totalPlatformFees / grossRevenue) * 100) : 0;

  const refundDragCost = round2(grossRevenue * (refundRatePercent / 100));
  const totalFulfillmentCost = round2(cogs + shippingCost + additionalCostFixed + refundDragCost);

  const grossProfitBeforeAds = round2(grossRevenue - totalFulfillmentCost - totalPlatformFees);
  const isProfitableBeforeAds = grossProfitBeforeAds > 0;

  let breakEvenRoas = null;
  if (isProfitableBeforeAds && grossRevenue > 0) {
    breakEvenRoas = round2(grossRevenue / grossProfitBeforeAds);
  }

  const netProfit = round2(grossProfitBeforeAds - adSpendCpa);
  const netMarginPercent = grossRevenue > 0 ? round2((netProfit / grossRevenue) * 100) : 0;
  const actualRoas = adSpendCpa > 0 && grossRevenue > 0 ? round2(grossRevenue / adSpendCpa) : null;

  let profitStatus = 'loss';
  let profitStatusLabel = 'Unprofitable — Loss Per Unit';

  if (netMarginPercent >= 15.0) {
    profitStatus = 'profitable';
    profitStatusLabel = 'Healthy Margin — Ready to Scale';
  } else if (netMarginPercent > 0) {
    profitStatus = 'warning';
    profitStatusLabel = 'Thin Margin — Vulnerable to Ad Cost Spikes';
  }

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

export function generateSensitivityMatrix(grossRevenue, grossProfitBeforeAds, baseBreakEvenRoas) {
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
    
    let status = 'loss';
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
