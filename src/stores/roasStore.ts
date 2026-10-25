// src/stores/roasStore.ts
export * from './roasStore.js';

export type CalculationMode = 'unit-order' | 'total-campaign';

export interface BusinessModelPreset {
  id: string;
  name: string;
  shortName: string;
  feePercent: number;
  feeFixed: number;
  refundPercent: number;
  scope: string;
  lastAudited: string;
  includedFees: string;
  excludedFees: string;
  sourceUrl: string;
}

export interface SampleDataPreset {
  id: string;
  name: string;
  shortTag: string;
  aov: number;
  cpa: number;
  cogs: number;
  ship: number;
  modelId?: string;
}

export interface RoasInputs {
  aov: number;
  cpa: number;
  cogs: number;
  ship: number;
  feePercent: number;
  feeFixed: number;
  refundPercent: number;
  targetMarginPercent: number;
  referralPercent: number;
  customFixedFee: number;
  mode: CalculationMode;
  totalRevenue: number;
  totalAdSpend: number;
  totalOrders: number;
  monthlyAdSpendBudget: number;
  activeModelPresetId: string;
  activeSampleDataId: string;
}

export interface RoasDerivedOutputs {
  effectiveAov: number;
  effectiveCpa: number;
  feeAmount: number;
  refundDrag: number;
  totalFulfillment: number;
  totalPlatformFees: number;
  effectiveTakeRatePercent: number;
  contributionMargin: number;
  isProfitableBeforeAds: boolean;
  breakEvenRoas: number | null;
  currentRoas: number | null;
  netProfitPerOrder: number;
  netMarginPercent: number | null;
  currentPoas: number | null;
  profitStatus: 'profitable' | 'warning' | 'loss';
  profitStatusLabel: string;
  targetNetProfitPerUnit: number;
  targetCpa: number | null;
  targetRoas: number | null;
  isTargetAchievable: boolean;
  targetUnachievableReason?: string;
  breakdown: {
    cogsPercent: number;
    platformFeesPercent: number;
    adSpendPercent: number;
    netProfitPercent: number;
  };
}
