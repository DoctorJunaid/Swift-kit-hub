// src/stores/roasStore.ts
// Single Source of Truth for ROAS & Unit Economics Workbench (TypeScript)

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
  marketingRoiPercent: number | null;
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

export const BUSINESS_MODEL_PRESETS: BusinessModelPreset[] = [
  {
    id: 'shopify-dtc',
    name: 'Shopify Payments DTC',
    shortName: 'Shopify DTC',
    feePercent: 2.9,
    feeFixed: 0.30,
    refundPercent: 2.0,
    scope: 'Shopify Basic standard domestic card processing schedule.',
    lastAudited: 'October 2026',
    includedFees: 'Online credit card processing (2.9% + $0.30), checkout merchant chargeback reserve.',
    excludedFees: 'Shopify monthly SaaS subscription ($39/mo), custom third-party gateway fee (2.0% if not using Shopify Payments).',
    sourceUrl: '/shopify-fee-calculator',
  },
  {
    id: 'tiktok-shop-us',
    name: 'TikTok Shop US Merchant',
    shortName: 'TikTok US',
    feePercent: 6.0,
    feeFixed: 0.00,
    refundPercent: 2.5,
    scope: 'TikTok Shop US standardized merchant referral commission rate.',
    lastAudited: 'October 2026',
    includedFees: 'Standard merchant referral fee (6.0% standard tier), in-app marketplace checkout.',
    excludedFees: 'FBT (Fulfilled by TikTok) storage & shipping weight handling tiers, creator affiliate rev-share (custom 10-20%).',
    sourceUrl: '/tiktok-shop-fee-calculator-us',
  },
  {
    id: 'amazon-fba',
    name: 'Amazon FBA Seller',
    shortName: 'Amazon FBA',
    feePercent: 15.0,
    feeFixed: 0.00,
    refundPercent: 3.5,
    scope: 'Amazon standard marketplace referral fee across standard consumer categories.',
    lastAudited: 'October 2026',
    includedFees: 'Standard 15% category referral commission, customer payment processing.',
    excludedFees: 'FBA pick & pack per-unit weight fees, monthly professional seller subscription ($39.99/mo), aged inventory surcharges.',
    sourceUrl: '/compare-platform-fees',
  },
  {
    id: 'saas-digital',
    name: 'Digital / Info / SaaS (Stripe)',
    shortName: 'Digital SaaS',
    feePercent: 2.9,
    feeFixed: 0.30,
    refundPercent: 1.0,
    scope: 'Direct Stripe gateway processing for zero-marginal-cost digital products and subscriptions.',
    lastAudited: 'October 2026',
    includedFees: 'Stripe domestic card fee (2.9% + $0.30), automated payout reconciliation.',
    excludedFees: 'International cards (+1.5%), currency conversion spread (+1%), billing invoice automation (0.5%).',
    sourceUrl: '/stripe-fee-calculator',
  },
  {
    id: 'dropshipping',
    name: 'Dropshipping Direct',
    shortName: 'Dropshipping',
    feePercent: 2.9,
    feeFixed: 0.30,
    refundPercent: 5.0,
    scope: 'High-refund overseas direct fulfillment dropshipping unit economics model.',
    lastAudited: 'October 2026',
    includedFees: 'Payment gateway fee, currency processing margin buffer.',
    excludedFees: 'Extended delivery customer return disputes, chargeback claim penalties ($15 per inquiry).',
    sourceUrl: '/dropshipping-profit-calculator',
  },
];

export const SAMPLE_DATA_PRESETS: SampleDataPreset[] = [
  {
    id: 'dtc-high',
    name: 'Shopify DTC',
    shortTag: '$65 AOV · $24 CPA',
    aov: 65.00,
    cpa: 24.00,
    cogs: 13.00,
    ship: 5.00,
    modelId: 'shopify-dtc',
  },
  {
    id: 'tiktok-viral',
    name: 'TikTok Shop',
    shortTag: '$32 AOV · $12 CPA',
    aov: 32.00,
    cpa: 12.00,
    cogs: 8.00,
    ship: 3.50,
    modelId: 'tiktok-shop-us',
  },
  {
    id: 'amazon-fba',
    name: 'Amazon FBA',
    shortTag: '$58 AOV · $18 CPA',
    aov: 58.00,
    cpa: 18.00,
    cogs: 14.50,
    ship: 4.50,
    modelId: 'amazon-fba',
  },
  {
    id: 'saas-digital',
    name: 'Digital SaaS',
    shortTag: '$49 AOV · $15 CPA',
    aov: 49.00,
    cpa: 15.00,
    cogs: 2.00,
    ship: 0.00,
    modelId: 'saas-digital',
  },
  {
    id: 'dropship-direct',
    name: 'Dropshipping',
    shortTag: '$29 AOV · $14 CPA',
    aov: 29.00,
    cpa: 14.00,
    cogs: 9.00,
    ship: 3.50,
    modelId: 'dropshipping',
  },
  {
    id: 'beauty',
    name: 'Beauty & Skincare',
    shortTag: '$54 AOV · $22 CPA',
    aov: 54.00,
    cpa: 22.00,
    cogs: 9.50,
    ship: 4.80,
    modelId: 'shopify-dtc',
  },
  {
    id: 'fashion',
    name: 'Apparel & Fashion',
    shortTag: '$75 AOV · $30 CPA',
    aov: 75.00,
    cpa: 30.00,
    cogs: 21.00,
    ship: 6.50,
    modelId: 'shopify-dtc',
  },
  {
    id: 'supplements',
    name: 'Health Supplements',
    shortTag: '$84 AOV · $36 CPA',
    aov: 84.00,
    cpa: 36.00,
    cogs: 16.00,
    ship: 6.00,
    modelId: 'shopify-dtc',
  },
  {
    id: 'electronics',
    name: 'Consumer Tech',
    shortTag: '$129 AOV · $45 CPA',
    aov: 129.00,
    cpa: 45.00,
    cogs: 52.00,
    ship: 7.50,
    modelId: 'amazon-fba',
  },
];

export const DEFAULT_ROAS_INPUTS: RoasInputs = {
  aov: 55.00,
  cpa: 38.00,
  cogs: 14.00,
  ship: 5.50,
  feePercent: 2.9,
  feeFixed: 0.30,
  refundPercent: 0.0,
  targetMarginPercent: 20.0,
  referralPercent: 0.0,
  customFixedFee: 0.0,

  mode: 'unit-order',
  totalRevenue: 15000.00,
  totalAdSpend: 5000.00,
  totalOrders: 250,

  monthlyAdSpendBudget: 5000.00,
  activeModelPresetId: 'shopify-dtc',
  activeSampleDataId: 'default',
};

// Pure calculation selector with zero NaN guarantees
export function computeRoasDerived(inputs: RoasInputs): RoasDerivedOutputs {
  let effectiveAov = inputs.aov;
  let effectiveCpa = inputs.cpa;

  if (inputs.mode === 'total-campaign') {
    const orders = inputs.totalOrders > 0 ? inputs.totalOrders : 1;
    effectiveAov = inputs.totalRevenue > 0 ? inputs.totalRevenue / orders : 0;
    effectiveCpa = inputs.totalAdSpend > 0 ? inputs.totalAdSpend / orders : 0;
  }

  const aov = Math.max(0, isFinite(effectiveAov) ? effectiveAov : 0);
  const cpa = Math.max(0, isFinite(effectiveCpa) ? effectiveCpa : 0);
  const cogs = Math.max(0, isFinite(inputs.cogs) ? inputs.cogs : 0);
  const ship = Math.max(0, isFinite(inputs.ship) ? inputs.ship : 0);
  const feePct = Math.max(0, isFinite(inputs.feePercent) ? inputs.feePercent : 0);
  const feeFixed = Math.max(0, isFinite(inputs.feeFixed) ? inputs.feeFixed : 0);
  const referralPct = Math.max(0, isFinite(inputs.referralPercent) ? inputs.referralPercent : 0);
  const customFixed = Math.max(0, isFinite(inputs.customFixedFee) ? inputs.customFixedFee : 0);
  const refundPct = Math.max(0, isFinite(inputs.refundPercent) ? inputs.refundPercent : 0);
  const targetMarginPct = Math.max(0, isFinite(inputs.targetMarginPercent) ? inputs.targetMarginPercent : 20.0);

  const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

  // 1. Platform Fees
  const gatewayFee = r2(aov * (feePct / 100) + feeFixed);
  const referralFee = r2(aov * (referralPct / 100));
  const totalPlatformFees = r2(gatewayFee + referralFee + customFixed);
  const effectiveTakeRatePercent = aov > 0 ? r2((totalPlatformFees / aov) * 100) : 0;

  // 2. Fulfillment & Returns
  const totalFulfillment = r2(cogs + ship);
  const refundDrag = r2(aov * (refundPct / 100));

  // 3. Contribution Margin (Pre-Ads) = Kill-Point CPA Floor
  const rawCm = aov - totalFulfillment - totalPlatformFees - refundDrag;
  const contributionMargin = r2(rawCm);
  const isProfitableBeforeAds = contributionMargin > 0;

  // 4. Break-Even ROAS
  const breakEvenRoas = isProfitableBeforeAds ? r2(aov / contributionMargin) : null;

  // 5. Current ROAS
  const currentRoas = cpa > 0 && aov > 0 ? r2(aov / cpa) : null;

  // 6. Net Profit Per Order & Net Margin
  const netProfitPerOrder = r2(contributionMargin - cpa);
  const netMarginPercent = aov > 0 ? r2((netProfitPerOrder / aov) * 100) : null;

  // 7. True POAS & Marketing ROI %
  const currentPoas = cpa > 0 ? r2(contributionMargin / cpa) : null;
  const marketingRoiPercent = cpa > 0 ? r2((netProfitPerOrder / cpa) * 100) : null;

  // 8. Profit Status
  let profitStatus: 'profitable' | 'warning' | 'loss' = 'loss';
  let profitStatusLabel = 'Loss (Sub-Break-Even)';

  if (!isProfitableBeforeAds) {
    profitStatus = 'loss';
    profitStatusLabel = 'Structural Loss (Pre-Ads)';
  } else if (netProfitPerOrder > 0) {
    if (netMarginPercent !== null && netMarginPercent >= 15.0) {
      profitStatus = 'profitable';
      profitStatusLabel = 'Profitable Campaign';
    } else {
      profitStatus = 'warning';
      profitStatusLabel = 'Tight Margin';
    }
  } else if (Math.abs(netProfitPerOrder) < 0.05) {
    profitStatus = 'warning';
    profitStatusLabel = 'Exact Break-Even Floor';
  } else {
    profitStatus = 'loss';
    profitStatusLabel = 'Loss (Sub-Break-Even)';
  }

  // 9. Target Margin Calculations
  const targetNetProfitPerUnit = r2(aov * (targetMarginPct / 100));
  const rawTargetCpa = contributionMargin - targetNetProfitPerUnit;
  const targetCpa = rawTargetCpa > 0 && isProfitableBeforeAds ? r2(rawTargetCpa) : null;
  const targetRoas = targetCpa !== null && targetCpa > 0 && aov > 0 ? r2(aov / targetCpa) : null;
  const isTargetAchievable = isProfitableBeforeAds && targetCpa !== null && targetCpa > 0;

  let targetUnachievableReason: string | undefined;
  if (!isProfitableBeforeAds) {
    targetUnachievableReason = 'Pre-ad contribution is zero or negative. Unit economics are structurally unprofitable.';
  } else if (!isTargetAchievable) {
    targetUnachievableReason = `Target profit of $${targetNetProfitPerUnit.toFixed(2)} exceeds total pre-ad margin of $${contributionMargin.toFixed(2)}.`;
  }

  // 10. Stacked Cost Breakdown Percentages
  let cogsPercent = 0;
  let platformFeesPercent = 0;
  let adSpendPercent = 0;
  let netProfitPercent = 0;

  if (aov > 0) {
    cogsPercent = r2((totalFulfillment / aov) * 100);
    platformFeesPercent = r2((totalPlatformFees / aov) * 100);
    adSpendPercent = r2((cpa / aov) * 100);
    netProfitPercent = r2((netProfitPerOrder / aov) * 100);
  }

  return {
    effectiveAov: aov,
    effectiveCpa: cpa,
    feeAmount: gatewayFee,
    refundDrag,
    totalFulfillment,
    totalPlatformFees,
    effectiveTakeRatePercent,
    contributionMargin,
    isProfitableBeforeAds,
    breakEvenRoas,
    currentRoas,
    netProfitPerOrder,
    netMarginPercent,
    currentPoas,
    marketingRoiPercent,
    profitStatus,
    profitStatusLabel,
    targetNetProfitPerUnit,
    targetCpa,
    targetRoas,
    isTargetAchievable,
    targetUnachievableReason,
    breakdown: {
      cogsPercent,
      platformFeesPercent,
      adSpendPercent,
      netProfitPercent,
    },
  };
}

export class RoasStore {
  private listeners: Set<() => void>;
  private debounceTimer: ReturnType<typeof setTimeout> | null;
  public state: RoasInputs;
  public derived: RoasDerivedOutputs;

  constructor() {
    this.listeners = new Set();
    this.debounceTimer = null;
    this.state = this.loadInitialState();
    this.derived = computeRoasDerived(this.state);
  }

  loadInitialState(): RoasInputs {
    const base: RoasInputs = { ...DEFAULT_ROAS_INPUTS };
    if (typeof window === 'undefined') return base;

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('price')) base.aov = parseFloat(params.get('price')!) || base.aov;
      if (params.get('cpa')) base.cpa = parseFloat(params.get('cpa')!) || base.cpa;
      if (params.get('cogs')) base.cogs = parseFloat(params.get('cogs')!) || base.cogs;
      const ship = params.get('ship_cost') || params.get('shipping');
      if (ship) base.ship = parseFloat(ship) || base.ship;
      if (params.get('refund')) base.refundPercent = parseFloat(params.get('refund')!) || base.refundPercent;
      if (params.get('fee_pct')) base.feePercent = parseFloat(params.get('fee_pct')!) || base.feePercent;
      if (params.get('fee_fix')) base.feeFixed = parseFloat(params.get('fee_fix')!) || base.feeFixed;
      if (params.get('targetMargin')) base.targetMarginPercent = parseFloat(params.get('targetMargin')!) || base.targetMarginPercent;
      if (params.get('mode')) base.mode = (params.get('mode') as CalculationMode) || base.mode;
      if (params.get('preset')) base.activeModelPresetId = params.get('preset')!;

      if (!window.location.search) {
        const saved = localStorage.getItem('swiftkit_roas_inputs');
        if (saved) {
          const parsed = JSON.parse(saved);
          return { ...base, ...parsed };
        }
      }
    } catch {
      // Ignore
    }

    return base;
  }

  getState(): RoasInputs {
    return this.state;
  }

  getDerived(): RoasDerivedOutputs {
    return this.derived;
  }

  setInput<K extends keyof RoasInputs>(key: K, value: RoasInputs[K]): void {
    this.state = { ...this.state, [key]: value };
    this.derived = computeRoasDerived(this.state);
    this.notify();
    this.persistDebounced();
  }

  setMultipleInputs(partial: Partial<RoasInputs>): void {
    this.state = { ...this.state, ...partial };
    this.derived = computeRoasDerived(this.state);
    this.notify();
    this.persistDebounced();
  }

  applyBusinessModel(presetId: string | { id: string }): void {
    const id = typeof presetId === 'string' ? presetId : presetId?.id;
    const preset = BUSINESS_MODEL_PRESETS.find((p) => p.id === id);
    if (!preset) return;

    // Automatically synchronize the matching sample scenario to prevent pill/dropdown conflicts
    const matchingSample = SAMPLE_DATA_PRESETS.find((s) => s.modelId === preset.id);

    const update: Partial<RoasInputs> = {
      activeModelPresetId: preset.id,
      feePercent: preset.feePercent,
      feeFixed: preset.feeFixed,
      refundPercent: preset.refundPercent,
    };

    if (matchingSample) {
      update.activeSampleDataId = matchingSample.id;
      update.aov = matchingSample.aov;
      update.cpa = matchingSample.cpa;
      update.cogs = matchingSample.cogs;
      update.ship = matchingSample.ship;
    }

    this.setMultipleInputs(update);
  }

  applySampleData(sampleId: string | { id: string }): void {
    const id = typeof sampleId === 'string' ? sampleId : sampleId?.id;
    const sample = SAMPLE_DATA_PRESETS.find((s) => s.id === id);
    if (!sample) return;

    const update: Partial<RoasInputs> = {
      activeSampleDataId: sample.id,
      aov: sample.aov,
      cpa: sample.cpa,
      cogs: sample.cogs,
      ship: sample.ship,
    };

    // If sample has a mapped business model, synchronize the fee model pill immediately
    if (sample.modelId) {
      const model = BUSINESS_MODEL_PRESETS.find((p) => p.id === sample.modelId);
      if (model) {
        update.activeModelPresetId = model.id;
        update.feePercent = model.feePercent;
        update.feeFixed = model.feeFixed;
        update.refundPercent = model.refundPercent;
      }
    }

    this.setMultipleInputs(update);
  }

  resetToDefaults(): void {
    this.state = { ...DEFAULT_ROAS_INPUTS };
    this.derived = computeRoasDerived(this.state);
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('swiftkit_roas_inputs');
        window.history.replaceState({}, '', window.location.pathname);
      } catch {
        // Ignore
      }
    }
  }

  persistDebounced(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      if (typeof window === 'undefined') return;

      try {
        localStorage.setItem('swiftkit_roas_inputs', JSON.stringify(this.state));

        const url = new URL(window.location.href);
        url.searchParams.set('price', this.state.aov.toFixed(2));
        url.searchParams.set('cpa', this.state.cpa.toFixed(2));
        url.searchParams.set('cogs', this.state.cogs.toFixed(2));
        url.searchParams.set('ship_cost', this.state.ship.toFixed(2));
        if (this.state.refundPercent > 0) {
          url.searchParams.set('refund', this.state.refundPercent.toFixed(1));
        } else {
          url.searchParams.delete('refund');
        }
        if (this.state.targetMarginPercent !== 20.0) {
          url.searchParams.set('targetMargin', this.state.targetMarginPercent.toFixed(1));
        } else {
          url.searchParams.delete('targetMargin');
        }
        if (this.state.mode !== 'unit-order') {
          url.searchParams.set('mode', this.state.mode);
        } else {
          url.searchParams.delete('mode');
        }

        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore
      }
    }, 400);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(): void {
    this.listeners.forEach((listener) => {
      listener();
    });
  }
}

export const roasStore = new RoasStore();

export function formatOrDash(
  val: number | null | undefined,
  formatter: (n: number) => string,
  fallback: string = '—'
): string {
  if (val === null || val === undefined || !isFinite(val) || isNaN(val)) {
    return fallback;
  }
  return formatter(val);
}

export function formatCurrencySafe(val: number | null | undefined, symbol: string = '$'): string {
  return formatOrDash(val, (n) => {
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n).toFixed(2);
    return `${sign}${symbol}${abs}`;
  });
}

export function formatPercentSafe(val: number | null | undefined): string {
  return formatOrDash(val, (n) => `${n.toFixed(2)}%`);
}

export function formatMultiplierSafe(val: number | null | undefined): string {
  return formatOrDash(val, (n) => `${n.toFixed(2)}x`);
}
