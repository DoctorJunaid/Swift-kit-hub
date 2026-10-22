export interface CalculatorInputs {
  price: number;
  shippingCharged: number;
  discount: number;
  cogs: number;
  shippingCost: number;
  referralFeePercent: number;
  listingFeeFixed: number;
  processingFeePercent: number;
  processingFeeFixed: number;
  affiliatePercent: number;
  offsiteAdsPercent: number;
  surchargePercent: number;
  refundRatePercent: number;
  adSpendCpa: number;
  additionalCostFixed?: number;
}

export interface CalculatorOutputs {
  grossRevenue: number;
  netProductPrice: number;
  referralFee: number;
  processingFee: number;
  affiliateFee: number;
  surchargeFee: number;
  totalPlatformFees: number;
  effectiveTakeRatePercent: number;
  refundDragCost: number;
  totalFulfillmentCost: number;
  grossProfitBeforeAds: number; // Max Allowable CPA (rounded for display)
  rawGrossProfitBeforeAds: number; // Unrounded internal precision for downstream simulations
  breakEvenRoas: number | null; // null if grossProfitBeforeAds <= 0
  isProfitableBeforeAds: boolean;
  adSpendCpa: number; // Input Ad CPA passed to preserve cross-component consistency
  netProfit: number; // Rounded for display
  rawNetProfit: number; // Unrounded internal precision
  netMarginPercent: number;
  actualRoas: number | null;
  currentPoas: number | null;
  profitStatus: 'profitable' | 'warning' | 'loss';
  profitStatusLabel: string;
  // Breakdown percentages of Gross Revenue
  breakdown: {
    cogsPercent: number;
    platformFeesPercent: number;
    adSpendPercent: number;
    netProfitPercent: number;
  };
}

export interface SensitivityRow {
  scenarioName: string;
  simulatedRoas: number;
  impliedCpa: number;
  netProfit: number;
  netMarginPercent: number;
  status: 'profitable' | 'break-even' | 'loss';
}

export interface PlatformConfig {
  name: string;
  slug: string;
  currency: string;
  currencySymbol: string;
  referralFeePercent: number;
  listingFeeFixed: number;
  processingFeePercent: number;
  processingFeeFixed: number;
  altPresets?: Array<{
    id: string;
    label: string;
    referralFeePercent?: number;
    processingFeePercent?: number;
    processingFeeFixed?: number;
    thirdPartyFeePercent?: number;
  }>;
  offsiteAdsOptions?: number[];
  defaultOffsiteAdsPercent?: number;
  defaultAffiliatePercent?: number;
  internationalSurchargePercent?: number;
  currencyConversionSurchargePercent?: number;
  paypalSurchargePercent?: number;
  discoverFeePercent?: number;
  hasReverseMode?: boolean;
  hasFbtOption?: boolean;
  fbtFeeDefault?: number;
  hasVatToggle?: boolean;
  defaultVatPercent?: number;
  hasThirdPartyGatewayToggle?: boolean;
  notes: string;
  sourceUrl: string;
}
