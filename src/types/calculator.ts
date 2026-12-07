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

// --- 2026 High-Demand Calculators Types ---

export interface DeMinimisTariffInputs {
  factoryCogs: number;
  airShippingCost: number;
  baseHtsDutyPercent: number;
  section301DutyPercent: number;
  postalEntryFee: number;
  retailPrice: number;
  oceanFreightPerUnit?: number;
  domestic3plFulfillment?: number;
}

export interface DeMinimisTariffOutputs {
  customsValue: number;
  baseHtsDuty: number;
  section301Duty: number;
  totalTariffDuty: number;
  effectiveDutyRatePercent: number;
  postalEntryFee: number;
  totalLandedCostAir: number;
  pre2026LandedCostAir: number;
  dutyCostIncreaseDollar: number;
  dutyCostIncreasePercent: number;
  airNetProfit: number;
  airNetMarginPercent: number;
  bulkCustomsDuty: number;
  bulkTotalLandedCost: number;
  bulkNetProfit: number;
  bulkNetMarginPercent: number;
  costSavingsPerUnit3pl: number;
  recommendedFulfillmentStrategy: 'direct-air' | 'local-3pl';
  breakEvenRetailPriceAir: number;
}

export interface TikTokSampleRoiInputs {
  sampleUnitCogs: number;
  samplePostage: number;
  samplesSent: number;
  creatorPostRatePercent: number;
  retailPrice: number;
  unitCogs: number;
  unitShipping: number;
  tikTokShopFeePercent?: number;
  affiliateCommissionPercent: number;
  expectedViewsPerVideo: number;
  videoConversionRatePercent: number;
}

export interface TikTokSampleRoiOutputs {
  totalSampleCostOutlay: number;
  costPerSampleSent: number;
  postedVideosCount: number;
  ghostedCreatorsCount: number;
  ghostingRatePercent: number;
  effectiveCostPerPostedVideo: number;
  projectedTotalViews: number;
  projectedOrders: number;
  projectedGmv: number;
  totalAffiliateCommission: number;
  totalTikTokFees: number;
  totalFulfillmentCost: number;
  netCampaignProfit: number;
  campaignRoiPercent: number;
  breakEvenOrdersNeeded: number;
  breakEvenViewsPerVideo: number;
  profitPerSentSample: number;
  campaignVerdict: 'profitable' | 'subsidized' | 'loss';
}

export interface MorProviderMetrics {
  name: string;
  basePercentFee: number;
  baseFixedFee: number;
  surchargesAmount: number;
  payoutFeesAmount: number;
  totalFeesAmount: number;
  effectiveTakeRatePercent: number;
  monthlyNetPayout: number;
  annualNetPayout: number;
}

export interface MorComparisonInputs {
  monthlyMrr: number;
  averageTicketPrice: number;
  internationalCardPercent: number;
  paypalCheckoutPercent: number;
  monthlyPayoutsCount?: number;
}

export interface MorComparisonOutputs {
  monthlyTransactions: number;
  polar: MorProviderMetrics;
  lemonSqueezy: MorProviderMetrics;
  paddle: MorProviderMetrics;
  bestProvider: string;
  polarVsLemonAnnualSavings: number;
  polarVsPaddleAnnualSavings: number;
}

export interface StanVsBeaconsInputs {
  monthlySalesRevenue: number;
  averageOrderValue: number;
  stanTier: 'creator' | 'pro';
  beaconsTier: 'free' | 'vip';
  stripePercent?: number;
  stripeFixed?: number;
}

export interface StanVsBeaconsOutputs {
  monthlyOrders: number;
  stanSubscriptionFee: number;
  stanPlatformTransactionFee: number;
  stanStripeFees: number;
  stanTotalCost: number;
  stanNetPayout: number;
  stanEffectiveTakeRatePercent: number;
  beaconsSubscriptionFee: number;
  beaconsPlatformTransactionFee: number;
  beaconsStripeFees: number;
  beaconsTotalCost: number;
  beaconsNetPayout: number;
  beaconsEffectiveTakeRatePercent: number;
  monthlyDifference: number;
  annualDifference: number;
  crossoverMonthlyRevenue: number;
  cheaperPlatform: 'stan' | 'beacons';
}

export interface SkoolVsKajabiInputs {
  memberCount: number;
  monthlyPricePerMember: number;
  skoolPlan?: 'hobby' | 'pro';
  circlePlan?: 'basic' | 'pro';
  kajabiPlan?: 'basic';
}

export interface SkoolVsKajabiOutputs {
  monthlyMrr: number;
  annualGmv: number;
  skoolFixedFee: number;
  skoolTransactionFee: number;
  skoolTotalCost: number;
  skoolNetKeepMonthly: number;
  skoolNetKeepAnnual: number;
  skoolEffectiveFeePercent: number;
  circleFixedFee: number;
  circleTransactionFee: number;
  circleStripeFee: number;
  circleTotalCost: number;
  circleNetKeepMonthly: number;
  circleNetKeepAnnual: number;
  circleEffectiveFeePercent: number;
  kajabiFixedFee: number;
  kajabiStripeFee: number;
  kajabiTotalCost: number;
  kajabiNetKeepMonthly: number;
  kajabiNetKeepAnnual: number;
  kajabiEffectiveFeePercent: number;
  bestPlatformForScale: 'skool' | 'circle' | 'kajabi';
  skoolHobbyToProCrossoverMrr: number;
  skoolVsKajabiMonthlySavings: number;
}

export interface AmazonFbaLowInventoryInputs {
  monthlyUnitsSold: number;
  sizeTier: 'small_standard' | 'large_standard_under_3lb' | 'large_standard_over_3lb' | 'large_bulky';
  daysOfSupplyBracket: 'under_14' | '14_to_20' | '21_to_27' | '28_plus';
  inboundStrategy: 'amazon_optimized' | 'partial_split' | 'minimal_single';
  productPrice: number;
  standardFbaFee: number;
  cogs?: number;
  includeFuelSurcharge?: boolean;
  isHolidayPeak?: boolean;
  thirdPartyPrepFeePerUnit?: number;
}

export interface AmazonFbaLowInventoryOutputs {
  lowInventoryFeePerUnit: number;
  inboundPlacementFeePerUnit: number;
  holidayPeakSurchargePerUnit: number;
  effectiveFulfillmentBasePerUnit: number;
  fuelSurchargePerUnit: number;
  thirdPartyPrepFeePerUnit: number;
  avoidableSurchargesPerUnit: number;
  structuralSurchargesPerUnit: number;
  totalNew2026FeesPerUnit: number;
  totalFbaFeesPerUnit: number;
  monthlyLowInventoryPenalty: number;
  monthlyInboundPlacementCost: number;
  monthlyAvoidableSurcharges: number;
  monthlyPeakSurcharge: number;
  monthlyFuelSurcharge: number;
  monthlyPrepCost: number;
  totalMonthly2026FeeDrag: number;
  annualFeeDrag: number;
  marginErosionPercent: number;
  daysToAvoidPenalty: number;
  reorderTargetUnitsToExempt: number;
  isPenaltyExempt: boolean;
}

export interface TemuLocalSellerInputs {
  region: 'US' | 'UK';
  sellingPrice: number;
  factoryCogs: number;
  bulkFreightPerUnit: number;
  dutyRatePercent: number;
  ukImportVatPercent?: number;
  isUkVatRegistered?: boolean;
  domesticFulfillmentCost: number;
  temuCommissionPercent: number;
  amazonPriceCeiling?: number;
}

export interface TemuLocalSellerOutputs {
  customsValue: number;
  importDutyAmount: number;
  landedCostToWarehouse: number;
  ukVatAmount: number;
  effectiveVatCost: number;
  temuPlatformFee: number;
  domesticFulfillmentCost: number;
  totalCostPerUnit: number;
  netProfitPerUnit: number;
  netMarginPercent: number;
  breakEvenPrice: number;
  amazonPriceCeiling: number;
  priceAdvantageDollar: number;
  priceAdvantagePercent: number;
  status: 'highly-profitable' | 'competitive' | 'unprofitable';
}

export interface WhatnotFeeInputs {
  category: 'standard' | 'electronics' | 'coins_bullion' | 'trading_cards' | 'vintage';
  sellingPrice: number;
  itemCogs: number;
  shippingMode: 'buyer_paid' | 'seller_subsidized';
  sellerShippingCost: number;
  giveawaysCount: number;
  giveawayItemCost: number;
  giveawayShippingCost: number;
  totalLotsSoldInStream: number;
}

export interface WhatnotFeeOutputs {
  commissionPercent: number;
  commissionFee: number;
  highValueDiscountApplied: boolean;
  paymentProcessingFee: number;
  totalWhatnotFees: number;
  netPayoutBeforeGiveaways: number;
  giveawayTotalCost: number;
  giveawayCostPerSale: number;
  totalSellerCostPerOrder: number;
  finalNetProfitPerItem: number;
  finalNetMarginPercent: number;
  breakEvenAuctionStartBid: number;
}

export type PaypalChannelId =
  | 'checkout_standard'
  | 'standard_cards'
  | 'advanced_cards'
  | 'pay_later'
  | 'pay_with_crypto'
  | 'qr_code'
  | 'micropayments'
  | 'venmo';

export interface PaypalMerchantFeeInputs {
  mode?: 'standard' | 'reverse';
  amount?: number;
  targetNet?: number;
  channel?: PaypalChannelId;
  isCrossBorder?: boolean;
  isCurrencyConversion?: boolean;
  fxSpreadPercent?: number;
  isInstantTransfer?: boolean;
  cogs?: number;
}

export interface PaypalMerchantFeeOutputs {
  mode: 'standard' | 'reverse';
  channel: PaypalChannelId;
  channelRatePercent: number;
  fixedRate: number;
  crossBorderRatePercent: number;
  fxRatePercent: number;
  totalPercentRate: number;
  gross: number;
  requiredGross: number;
  channelPercentFee: number;
  crossBorderFee: number;
  fxFee: number;
  fixedFee: number;
  basePaypalFee: number;
  instantTransferFee: number;
  totalFees: number;
  netDeposit: number;
  netProfitAfterCogs: number;
  effectiveFeePercent: number;
  netMarginPercent: number;
  stripeEquivalent: number;
  paypalVsStripeDiff: number;
}

export type StripePaymentRail =
  | 'card_online'
  | 'card_manual'
  | 'terminal_in_person'
  | 'ach_direct_debit'
  | 'link_instant_bank';

export type StripeInvoicingTier = 'none' | 'starter' | 'plus';

export interface StripeMerchantFeeInputs {
  mode?: 'standard' | 'reverse';
  amount?: number;
  targetNet?: number;
  rail?: StripePaymentRail;
  isInternationalCard?: boolean;
  isCurrencyConversion?: boolean;
  enableBilling?: boolean;
  enableTax?: boolean;
  invoicingTier?: StripeInvoicingTier;
  enableRadarTeams?: boolean;
  isInstantPayout?: boolean;
  cogs?: number;
}

export interface StripeMerchantFeeOutputs {
  mode: 'standard' | 'reverse';
  rail: StripePaymentRail;
  railRatePercent: number;
  railFixedFee: number;
  railCap: number | null;
  achCapApplied: boolean;
  intlRatePercent: number;
  fxRatePercent: number;
  billingRatePercent: number;
  taxRatePercent: number;
  invoicingRatePercent: number;
  radarFee: number;
  totalPercentRate: number;
  fixedRate: number;
  gross: number;
  requiredGross: number;
  railPercentFee: number;
  intlFee: number;
  fxFee: number;
  billingFee: number;
  taxFee: number;
  invoicingFee: number;
  baseStripeFee: number;
  instantPayoutFee: number;
  totalFees: number;
  netDeposit: number;
  netProfitAfterCogs: number;
  effectiveFeePercent: number;
  netMarginPercent: number;
  achEquivalentFee: number;
  savingsWithAch: number;
  paypalEquivalentFee: number;
  stripeVsPaypalSavings: number;
}


