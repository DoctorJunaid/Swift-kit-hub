import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  SHOPIFY_PLANS,
  ShopifyPlanId,
  ShopifyBillingCycle,
  ShopifyGatewayMode,
  ShopifyFeeInputs,
  calculateShopifyFeeMetrics,
  solveShopifyPriceForTargetProfit,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  Store,
  CreditCard,
  ShieldAlert,
  Globe,
  TrendingUp,
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Share2,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';

interface ShopifyFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ShopifyPreset {
  id: string;
  label: string;
  planId: ShopifyPlanId;
  billingCycle: ShopifyBillingCycle;
  gatewayMode: ShopifyGatewayMode;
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
}

const SHOPIFY_PRESETS: ShopifyPreset[] = [
  {
    id: 'dtc-apparel',
    label: 'DTC Apparel ($65 AOV)',
    planId: 'basic',
    billingCycle: 'monthly',
    gatewayMode: 'shopify_payments',
    itemPrice: 65,
    shippingCharged: 0,
    discountPercent: 0,
    cogs: 18,
    sellerShippingCost: 6,
    adSpendCpa: 16,
    refundRatePercent: 1.5,
    monthlyOrders: 200,
    monthlyAppsCost: 45,
    isInternationalCard: false,
    isCurrencyConversion: false,
  },
  {
    id: 'scaling-brand',
    label: 'Scaling Brand ($30k/mo)',
    planId: 'basic',
    billingCycle: 'annual',
    gatewayMode: 'shopify_payments',
    itemPrice: 95,
    shippingCharged: 5,
    discountPercent: 0,
    cogs: 24,
    sellerShippingCost: 8,
    adSpendCpa: 22,
    refundRatePercent: 2.0,
    monthlyOrders: 300,
    monthlyAppsCost: 120,
    isInternationalCard: false,
    isCurrencyConversion: false,
  },
  {
    id: 'gateway-penalty',
    label: '3rd-Party Gateway Trap',
    planId: 'basic',
    billingCycle: 'monthly',
    gatewayMode: 'external_stripe',
    itemPrice: 80,
    shippingCharged: 0,
    discountPercent: 0,
    cogs: 22,
    sellerShippingCost: 7,
    adSpendCpa: 18,
    refundRatePercent: 1.5,
    monthlyOrders: 250,
    monthlyAppsCost: 60,
    isInternationalCard: false,
    isCurrencyConversion: false,
  },
  {
    id: 'cross-border',
    label: 'Cross-Border ($85 + FX)',
    planId: 'grow',
    billingCycle: 'annual',
    gatewayMode: 'shopify_payments',
    itemPrice: 85,
    shippingCharged: 12,
    discountPercent: 0,
    cogs: 25,
    sellerShippingCost: 14,
    adSpendCpa: 20,
    refundRatePercent: 2.5,
    monthlyOrders: 180,
    monthlyAppsCost: 85,
    isInternationalCard: true,
    isCurrencyConversion: true,
  },
];

const PLAN_IDS: ShopifyPlanId[] = ['basic', 'grow', 'advanced', 'plus'];

export const ShopifyFeeCalculatorPage: React.FC<ShopifyFeeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const readParamNumber = (key: string, fallback: number): number => {
    if (!initialParams || !initialParams.has(key)) return fallback;
    const n = parseFloat(initialParams.get(key) || '');
    return isNaN(n) || !isFinite(n) || n < 0 ? fallback : n;
  };

  const readParamPlan = (): ShopifyPlanId => {
    const p = (initialParams?.get('plan') || 'basic').toLowerCase();
    return p === 'grow' || p === 'advanced' || p === 'plus' ? p : 'basic';
  };

  const readParamGateway = (): ShopifyGatewayMode => {
    const g = (initialParams?.get('gw') || 'shopify_payments').toLowerCase();
    return g === 'external_stripe' || g === 'external_paypal' ? g : 'shopify_payments';
  };

  const [activePresetId, setActivePresetId] = useState<string>('dtc-apparel');
  const [planId, setPlanId] = useState<ShopifyPlanId>(readParamPlan);
  const [billingCycle, setBillingCycle] = useState<ShopifyBillingCycle>(() =>
    initialParams?.get('bill') === 'annual' ? 'annual' : 'monthly'
  );
  const [gatewayMode, setGatewayMode] = useState<ShopifyGatewayMode>(readParamGateway);

  const [itemPrice, setItemPrice] = useState<number>(() => readParamNumber('price', 65));
  const [shippingCharged, setShippingCharged] = useState<number>(() =>
    readParamNumber('ship_charge', 0)
  );
  const [discountPercent, setDiscountPercent] = useState<number>(() =>
    readParamNumber('disc', 0)
  );
  const [cogs, setCogs] = useState<number>(() => readParamNumber('cogs', 18));
  const [sellerShippingCost, setSellerShippingCost] = useState<number>(() =>
    readParamNumber('ship_cost', 6)
  );
  const [adSpendCpa, setAdSpendCpa] = useState<number>(() => readParamNumber('cpa', 16));
  const [refundRatePercent, setRefundRatePercent] = useState<number>(() =>
    readParamNumber('refund', 1.5)
  );
  const [monthlyOrders, setMonthlyOrders] = useState<number>(() =>
    Math.max(1, Math.round(readParamNumber('orders', 200)))
  );
  const [monthlyAppsCost, setMonthlyAppsCost] = useState<number>(() =>
    readParamNumber('apps', 45)
  );
  const [isInternationalCard, setIsInternationalCard] = useState<boolean>(
    () => initialParams?.get('intl') === '1'
  );
  const [isCurrencyConversion, setIsCurrencyConversion] = useState<boolean>(
    () => initialParams?.get('fx') === '1'
  );

  // Custom overrides
  const [showCustomRates, setShowCustomRates] = useState<boolean>(false);
  const [useCustomRates, setUseCustomRates] = useState<boolean>(false);
  const [customCardRatePct, setCustomCardRatePct] = useState<number>(
    SHOPIFY_PLANS[planId].cardRatePct
  );
  const [customCardFixedFee, setCustomCardFixedFee] = useState<number>(
    SHOPIFY_PLANS[planId].cardFixedFee
  );
  const [customThirdPartyPct, setCustomThirdPartyPct] = useState<number>(
    SHOPIFY_PLANS[planId].thirdPartyFeePct
  );

  // Modes & tabs
  const [pricingMode, setPricingMode] = useState<'forward' | 'reverse'>('forward');
  const [targetNetProfit, setTargetNetProfit] = useState<number>(25);
  const [activeTab, setActiveTab] = useState<'plans' | 'gateway' | 'crossborder'>('plans');
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const { isVisible: showStickyHud } = useStickyHudScroll();

  const handlePlanChange = (nextPlan: ShopifyPlanId) => {
    setPlanId(nextPlan);
    setCustomCardRatePct(SHOPIFY_PLANS[nextPlan].cardRatePct);
    setCustomCardFixedFee(SHOPIFY_PLANS[nextPlan].cardFixedFee);
    setCustomThirdPartyPct(SHOPIFY_PLANS[nextPlan].thirdPartyFeePct);
    trackEvent('shopify_plan_change', { plan: nextPlan });
  };

  const applyPreset = (preset: ShopifyPreset) => {
    setActivePresetId(preset.id);
    setPlanId(preset.planId);
    setBillingCycle(preset.billingCycle);
    setGatewayMode(preset.gatewayMode);
    setItemPrice(preset.itemPrice);
    setShippingCharged(preset.shippingCharged);
    setDiscountPercent(preset.discountPercent);
    setCogs(preset.cogs);
    setSellerShippingCost(preset.sellerShippingCost);
    setAdSpendCpa(preset.adSpendCpa);
    setRefundRatePercent(preset.refundRatePercent);
    setMonthlyOrders(preset.monthlyOrders);
    setMonthlyAppsCost(preset.monthlyAppsCost);
    setIsInternationalCard(preset.isInternationalCard);
    setIsCurrencyConversion(preset.isCurrencyConversion);
    setUseCustomRates(false);
    setCustomCardRatePct(SHOPIFY_PLANS[preset.planId].cardRatePct);
    setCustomCardFixedFee(SHOPIFY_PLANS[preset.planId].cardFixedFee);
    setCustomThirdPartyPct(SHOPIFY_PLANS[preset.planId].thirdPartyFeePct);
    trackEvent('shopify_preset_click', { preset_id: preset.id });
  };

  const handleReset = () => {
    applyPreset(SHOPIFY_PRESETS[0]);
    setPricingMode('forward');
    setTargetNetProfit(25);
  };

  const inputs: ShopifyFeeInputs = useMemo(
    () => ({
      planId,
      billingCycle,
      gatewayMode,
      itemPrice,
      shippingCharged,
      discountPercent,
      cogs,
      sellerShippingCost,
      adSpendCpa,
      refundRatePercent,
      monthlyOrders,
      monthlyAppsCost,
      isInternationalCard,
      isCurrencyConversion,
      customCardRatePct: useCustomRates ? customCardRatePct : undefined,
      customCardFixedFee: useCustomRates ? customCardFixedFee : undefined,
      customThirdPartyPct: useCustomRates ? customThirdPartyPct : undefined,
    }),
    [
      planId,
      billingCycle,
      gatewayMode,
      itemPrice,
      shippingCharged,
      discountPercent,
      cogs,
      sellerShippingCost,
      adSpendCpa,
      refundRatePercent,
      monthlyOrders,
      monthlyAppsCost,
      isInternationalCard,
      isCurrencyConversion,
      useCustomRates,
      customCardRatePct,
      customCardFixedFee,
      customThirdPartyPct,
    ]
  );

  const metrics = useMemo(() => calculateShopifyFeeMetrics(inputs), [inputs]);
  const reverseSolution = useMemo(
    () => solveShopifyPriceForTargetProfit(targetNetProfit, inputs),
    [targetNetProfit, inputs]
  );

  const crossBorderMatrix = useMemo(() => {
    const scenarios = [
      { label: 'Domestic Card (Base)', intl: false, fx: false },
      { label: 'International Card (+1.5%)', intl: true, fx: false },
      { label: 'International + Markets FX (+3.5%)', intl: true, fx: true },
    ];
    return scenarios.map((s) => {
      const res = calculateShopifyFeeMetrics({
        ...inputs,
        isInternationalCard: s.intl,
        isCurrencyConversion: s.fx,
      });
      return {
        ...s,
        feesPerOrder: res.totalTransactionFeesPerOrder,
        effectivePct: res.effectiveTransactionFeePct,
        netProfitPerOrder: res.netProfitPerOrder,
        netMarginPct: res.netMarginPct,
      };
    });
  }, [inputs]);

  useEffect(() => {
    debouncedTrackCalculation('shopify-fee-calculator', {
      plan: planId,
      gateway: gatewayMode,
      gross_order: metrics.grossOrderTotal,
      net_profit: metrics.netProfitPerOrder,
    });
  }, [planId, gatewayMode, metrics.grossOrderTotal, metrics.netProfitPerOrder]);

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('plan', planId);
    params.set('bill', billingCycle);
    params.set('gw', gatewayMode);
    params.set('price', String(itemPrice));
    if (shippingCharged > 0) params.set('ship_charge', String(shippingCharged));
    if (discountPercent > 0) params.set('disc', String(discountPercent));
    params.set('cogs', String(cogs));
    params.set('ship_cost', String(sellerShippingCost));
    params.set('cpa', String(adSpendCpa));
    params.set('refund', String(refundRatePercent));
    params.set('orders', String(monthlyOrders));
    if (monthlyAppsCost > 0) params.set('apps', String(monthlyAppsCost));
    if (isInternationalCard) params.set('intl', '1');
    if (isCurrencyConversion) params.set('fx', '1');

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('share_permalink', { tool: 'shopify-fee-calculator' });
  };

  const handleCopySummary = () => {
    const lines = [
      `Shopify Fee & Profit Audit (${SHOPIFY_PLANS[planId].name} • ${billingCycle})`,
      `Gross Order Total: ${formatCurrency(metrics.grossOrderTotal, currencySymbol)}`,
      `Card Processing (${metrics.cardProcessingRatePct}% + ${formatCurrency(metrics.cardProcessingFixed, currencySymbol)}): -${formatCurrency(metrics.cardProcessingFee, currencySymbol)}`,
      metrics.thirdPartyPenaltyFee > 0
        ? `3rd-Party Gateway Surcharge (${metrics.thirdPartyPenaltyPct}%): -${formatCurrency(metrics.thirdPartyPenaltyFee, currencySymbol)}`
        : null,
      metrics.internationalCardFee > 0
        ? `International Card (+1.5%): -${formatCurrency(metrics.internationalCardFee, currencySymbol)}`
        : null,
      metrics.currencyConversionFee > 0
        ? `Currency Conversion (+2.0%): -${formatCurrency(metrics.currencyConversionFee, currencySymbol)}`
        : null,
      `Total Transaction Fees: -${formatCurrency(metrics.totalTransactionFeesPerOrder, currencySymbol)} (${formatPercent(metrics.effectiveTransactionFeePct)})`,
      `COGS + Shipping + Refund Drag: -${formatCurrency(cogs + sellerShippingCost + metrics.refundDragCost, currencySymbol)}`,
      `Ad Spend (CPA): -${formatCurrency(adSpendCpa, currencySymbol)}`,
      `Amortized Plan + Apps: -${formatCurrency(metrics.amortizedSubscriptionPerOrder + metrics.amortizedAppsPerOrder, currencySymbol)}`,
      `Net Profit / Order: ${formatCurrency(metrics.netProfitPerOrder, currencySymbol)} (${formatPercent(metrics.netMarginPct)})`,
      `Monthly GMV (${monthlyOrders} orders): ${formatCurrency(metrics.monthlyGmv, currencySymbol)}`,
      `Monthly Net Profit: ${formatCurrency(metrics.monthlyNetProfit, currencySymbol)}`,
      `Optimal Plan: ${metrics.recommendedPlanName}${metrics.potentialMonthlySavings > 0 ? ` (saves ${formatCurrency(metrics.potentialMonthlySavings, currencySymbol)}/mo)` : ''}`,
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    trackEvent('copy_summary', { tool: 'shopify-fee-calculator' });
  };

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Per Order', 'Monthly (' + monthlyOrders + ' orders)'],
      ['Gross Order Total', metrics.grossOrderTotal.toFixed(2), metrics.monthlyGmv.toFixed(2)],
      ['Card Processing Fee', (-metrics.cardProcessingFee).toFixed(2), (-(metrics.cardProcessingFee * monthlyOrders)).toFixed(2)],
      ['3rd-Party Gateway Surcharge', (-metrics.thirdPartyPenaltyFee).toFixed(2), (-(metrics.thirdPartyPenaltyFee * monthlyOrders)).toFixed(2)],
      ['International Card Fee', (-metrics.internationalCardFee).toFixed(2), (-(metrics.internationalCardFee * monthlyOrders)).toFixed(2)],
      ['Currency Conversion Fee', (-metrics.currencyConversionFee).toFixed(2), (-(metrics.currencyConversionFee * monthlyOrders)).toFixed(2)],
      ['Product COGS', (-cogs).toFixed(2), (-(cogs * monthlyOrders)).toFixed(2)],
      ['Shipping Label Cost', (-sellerShippingCost).toFixed(2), (-(sellerShippingCost * monthlyOrders)).toFixed(2)],
      ['Refund Rate Drag', (-metrics.refundDragCost).toFixed(2), (-(metrics.refundDragCost * monthlyOrders)).toFixed(2)],
      ['Ad Spend (CPA)', (-adSpendCpa).toFixed(2), (-(adSpendCpa * monthlyOrders)).toFixed(2)],
      ['Shopify Subscription', (-metrics.amortizedSubscriptionPerOrder).toFixed(2), (-metrics.monthlySubscriptionCost).toFixed(2)],
      ['Shopify Apps Overhead', (-metrics.amortizedAppsPerOrder).toFixed(2), (-monthlyAppsCost).toFixed(2)],
      ['Net Profit', metrics.netProfitPerOrder.toFixed(2), metrics.monthlyNetProfit.toFixed(2)],
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopify-profit-audit-${planId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    trackEvent('export_csv', { tool: 'shopify-fee-calculator' });
  };

  const stickyHud = showStickyHud ? (
    <div className="bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <Store className="w-4 h-4 text-emerald-600" />
          <span>{SHOPIFY_PLANS[planId].name} Plan</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 tabular-nums">
          <div>
            <span className="text-slate-500 mr-1.5">Order:</span>
            <strong className="text-slate-900">
              {formatCurrency(metrics.grossOrderTotal, currencySymbol)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500 mr-1.5">Shopify Cut:</span>
            <strong className="text-rose-700">
              -{formatCurrency(metrics.totalTransactionFeesPerOrder, currencySymbol)} (
              {formatPercent(metrics.effectiveTransactionFeePct)})
            </strong>
          </div>
          <div>
            <span className="text-slate-500 mr-1.5">Net / Order:</span>
            <strong className={metrics.netProfitPerOrder >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
              {formatCurrency(metrics.netProfitPerOrder, currencySymbol)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500 mr-1.5">Best Plan:</span>
            <strong className="text-slate-900">{metrics.recommendedPlanName}</strong>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">
          Presets:
        </span>
        {SHOPIFY_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleReset}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset
      </button>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-6">
      {/* Plan & Billing */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Store className="w-4 h-4 text-emerald-600" />
            1. Shopify Plan &amp; Billing
          </h2>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                billingCycle === 'annual'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Annual (-25%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PLAN_IDS.map((pid) => {
            const spec = SHOPIFY_PLANS[pid];
            const selected = planId === pid;
            const price = billingCycle === 'annual' ? spec.annualMonthlyPrice : spec.monthlyPrice;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => handlePlanChange(pid)}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{spec.name}</div>
                <div className="text-xs text-slate-600 tabular-nums mt-0.5">
                  {formatCurrency(price, currencySymbol)}/mo
                </div>
                <div className="text-[11px] font-medium text-emerald-700 tabular-nums mt-0.5">
                  {spec.cardRatePct}% + $0.30
                </div>
              </button>
            );
          })}
        </div>

        {/* Forward / Reverse Mode */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
            <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
            Calculation Mode
          </span>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => setPricingMode('forward')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                pricingMode === 'forward'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Forward Profit
            </button>
            <button
              type="button"
              onClick={() => setPricingMode('reverse')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                pricingMode === 'reverse'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reverse Target Price
            </button>
          </div>
        </div>
      </div>

      {/* Order & Pricing Inputs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-emerald-600" />
          2. Order Revenue &amp; Costs
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pricingMode === 'reverse' ? (
            <NumberField
              id="shopify-target-profit"
              label="Target Net Profit / Order"
              value={targetNetProfit}
              onChange={setTargetNetProfit}
              prefix={currencySymbol}
              step={1}
              min={0}
              helpText="Desired net profit after all Shopify fees, COGS, shipping, ads & SaaS"
            />
          ) : (
            <NumberField
              id="shopify-item-price"
              label="Product Selling Price"
              value={itemPrice}
              onChange={setItemPrice}
              prefix={currencySymbol}
              step={1}
              min={0}
            />
          )}

          <NumberField
            id="shopify-shipping-charged"
            label="Shipping Charged to Buyer"
            value={shippingCharged}
            onChange={setShippingCharged}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Set 0 if offering Free Shipping"
          />

          <NumberField
            id="shopify-discount-pct"
            label="Promo / Discount Code"
            value={discountPercent}
            onChange={setDiscountPercent}
            suffix="%"
            step={1}
            min={0}
            max={90}
          />

          <NumberField
            id="shopify-cogs"
            label="Product COGS"
            value={cogs}
            onChange={setCogs}
            prefix={currencySymbol}
            step={0.5}
            min={0}
          />

          <NumberField
            id="shopify-seller-ship"
            label="Actual Shipping Label Cost"
            value={sellerShippingCost}
            onChange={setSellerShippingCost}
            prefix={currencySymbol}
            step={0.5}
            min={0}
          />

          <NumberField
            id="shopify-ad-cpa"
            label="Blended Ad Spend (CPA)"
            value={adSpendCpa}
            onChange={setAdSpendCpa}
            prefix={currencySymbol}
            step={0.5}
            min={0}
          />

          <NumberField
            id="shopify-refund-pct"
            label="Refund / Return Drag"
            value={refundRatePercent}
            onChange={setRefundRatePercent}
            suffix="%"
            step={0.5}
            min={0}
            max={50}
          />

          <NumberField
            id="shopify-monthly-orders"
            label="Monthly Order Volume"
            value={monthlyOrders}
            onChange={(v) => setMonthlyOrders(Math.max(1, Math.round(v)))}
            step={10}
            min={1}
            helpText="Used to compute plan upgrade break-even"
          />
        </div>
      </div>

      {/* Payment Gateway & Cross-Border */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-600" />
          3. Gateway, Apps &amp; Cross-Border Fees
        </h2>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Payment Processor</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'shopify_payments' as const, label: 'Shopify Payments', sub: '0% penalty' },
              {
                id: 'external_stripe' as const,
                label: 'External Gateway',
                sub: `+${SHOPIFY_PLANS[planId].thirdPartyFeePct}% surcharge`,
              },
              {
                id: 'external_paypal' as const,
                label: 'External PayPal',
                sub: `3.49% + ${SHOPIFY_PLANS[planId].thirdPartyFeePct}%`,
              },
            ].map((gw) => (
              <button
                key={gw.id}
                type="button"
                onClick={() => setGatewayMode(gw.id)}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  gatewayMode === gw.id
                    ? 'border-emerald-600 bg-emerald-50/70 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold">{gw.label}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{gw.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            id="shopify-apps-cost"
            label="Monthly Apps Stack Cost"
            value={monthlyAppsCost}
            onChange={setMonthlyAppsCost}
            prefix={currencySymbol}
            step={5}
            min={0}
          />
          <div className="flex flex-col justify-end gap-2 pb-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isInternationalCard}
                onChange={(e) => setIsInternationalCard(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              International Card (+1.5%)
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isCurrencyConversion}
                onChange={(e) => setIsCurrencyConversion(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Currency Conversion (+2.0%)
            </label>
          </div>
        </div>

        {/* Custom Overrides */}
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowCustomRates(!showCustomRates)}
            className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 py-1"
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Custom Negotiated Rates (Optional)
            </span>
            {showCustomRates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showCustomRates && (
            <div className="mt-3 space-y-3 pt-3 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useCustomRates}
                  onChange={(e) => setUseCustomRates(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Override default plan card &amp; surcharge percentages
              </label>
              <div className="grid grid-cols-3 gap-3">
                <NumberField
                  id="shopify-custom-pct"
                  label="Card %"
                  value={customCardRatePct}
                  onChange={(v) => {
                    setUseCustomRates(true);
                    setCustomCardRatePct(v);
                  }}
                  suffix="%"
                  step={0.05}
                  min={0}
                />
                <NumberField
                  id="shopify-custom-fixed"
                  label="Fixed Fee"
                  value={customCardFixedFee}
                  onChange={(v) => {
                    setUseCustomRates(true);
                    setCustomCardFixedFee(v);
                  }}
                  prefix={currencySymbol}
                  step={0.05}
                  min={0}
                />
                <NumberField
                  id="shopify-custom-3p"
                  label="3rd-Party %"
                  value={customThirdPartyPct}
                  onChange={(v) => {
                    setUseCustomRates(true);
                    setCustomThirdPartyPct(v);
                  }}
                  suffix="%"
                  step={0.1}
                  min={0}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-5">
      {pricingMode === 'reverse' && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Reverse Target Price Solution
            </div>
            {reverseSolution.isAchievable ? (
              <div className="mt-1 text-sm text-emerald-950">
                List item at{' '}
                <strong className="text-lg font-extrabold tabular-nums">
                  {formatCurrency(reverseSolution.requiredItemPrice, currencySymbol)}
                </strong>{' '}
                to net{' '}
                <strong className="tabular-nums">
                  {formatCurrency(targetNetProfit, currencySymbol)}
                </strong>{' '}
                per order.
              </div>
            ) : (
              <div className="mt-1 text-sm text-rose-700 font-medium">
                Target net profit is unreachable with current fee/cost ratios.
              </div>
            )}
          </div>
          {reverseSolution.isAchievable && (
            <button
              type="button"
              onClick={() => {
                setItemPrice(reverseSolution.requiredItemPrice);
                setPricingMode('forward');
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
            >
              Apply Price
            </button>
          )}
        </div>
      )}

      {/* KPI Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <KpiTile
          label="Net Profit / Order"
          value={formatCurrency(metrics.netProfitPerOrder, currencySymbol)}
          subnote={`${formatPercent(metrics.netMarginPct)} net margin (incl. SaaS & apps)`}
          theme={metrics.netProfitPerOrder >= 0 ? 'emerald' : 'rose'}
          tooltipText="Net profit after Shopify transaction fees, COGS, shipping, refund drag, ad CPA, and amortized plan + apps."
        />
        <KpiTile
          label="Total Shopify Cut / Order"
          value={formatCurrency(metrics.totalTransactionFeesPerOrder, currencySymbol)}
          subnote={`${formatPercent(metrics.effectiveTransactionFeePct)} effective fee rate`}
          theme="rose"
          tooltipText="Includes card processing, 3rd-party gateway penalty (if active), and international/FX surcharges."
        />
        <KpiTile
          label="Monthly Store Net Profit"
          value={formatCurrency(metrics.monthlyNetProfit, currencySymbol)}
          subnote={`On ${formatCurrency(metrics.monthlyGmv, currencySymbol)}/mo GMV (${monthlyOrders} orders)`}
          theme={metrics.monthlyNetProfit >= 0 ? 'blue' : 'rose'}
        />
        <KpiTile
          label="Optimal Plan Verdict"
          value={metrics.recommendedPlanName}
          subnote={
            metrics.potentialMonthlySavings > 0
              ? `Saves ${formatCurrency(metrics.potentialMonthlySavings, currencySymbol)}/mo vs ${metrics.planName}`
              : `${metrics.planName} is optimal at this GMV`
          }
          theme={metrics.potentialMonthlySavings > 0 ? 'amber' : 'emerald'}
        />
      </div>

      {/* Itemized Statement */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">Itemized Order &amp; Monthly Ledger</h3>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Break-Even ROAS: {metrics.breakEvenRoas ? `${metrics.breakEvenRoas.toFixed(2)}x` : 'N/A'} • Break-Even Price:{' '}
            {formatCurrency(metrics.breakEvenItemPrice, currencySymbol)}
          </span>
        </div>

        <dl className="mt-3 space-y-2 text-sm tabular-nums">
          <div className="flex justify-between text-slate-700">
            <dt>Gross Order Total (After Discount + Shipping)</dt>
            <dd className="font-semibold text-slate-900">
              {formatCurrency(metrics.grossOrderTotal, currencySymbol)}
            </dd>
          </div>
          <div className="flex justify-between text-slate-600">
            <dt>
              Card Processing ({metrics.cardProcessingRatePct}% +{' '}
              {formatCurrency(metrics.cardProcessingFixed, currencySymbol)})
            </dt>
            <dd className="text-rose-700">-{formatCurrency(metrics.cardProcessingFee, currencySymbol)}</dd>
          </div>
          {metrics.thirdPartyPenaltyFee > 0 && (
            <div className="flex justify-between text-amber-800 bg-amber-50/70 px-2 py-1 rounded">
              <dt>3rd-Party Gateway Surcharge ({metrics.thirdPartyPenaltyPct}%)</dt>
              <dd className="font-semibold">-{formatCurrency(metrics.thirdPartyPenaltyFee, currencySymbol)}</dd>
            </div>
          )}
          {metrics.internationalCardFee > 0 && (
            <div className="flex justify-between text-slate-600">
              <dt>International Card Surcharge (+1.5%)</dt>
              <dd className="text-rose-700">-{formatCurrency(metrics.internationalCardFee, currencySymbol)}</dd>
            </div>
          )}
          {metrics.currencyConversionFee > 0 && (
            <div className="flex justify-between text-slate-600">
              <dt>Currency Conversion Fee (+2.0%)</dt>
              <dd className="text-rose-700">-{formatCurrency(metrics.currencyConversionFee, currencySymbol)}</dd>
            </div>
          )}
          <div className="flex justify-between text-slate-600 border-t border-slate-100 pt-2">
            <dt>Product COGS + Shipping Label</dt>
            <dd>-{formatCurrency(cogs + sellerShippingCost, currencySymbol)}</dd>
          </div>
          <div className="flex justify-between text-slate-600">
            <dt>Refund / Return Drag ({refundRatePercent}%)</dt>
            <dd>-{formatCurrency(metrics.refundDragCost, currencySymbol)}</dd>
          </div>
          <div className="flex justify-between text-slate-600">
            <dt>Ad Spend (CPA)</dt>
            <dd>-{formatCurrency(adSpendCpa, currencySymbol)}</dd>
          </div>
          <div className="flex justify-between text-slate-600">
            <dt>
              Amortized Plan ({formatCurrency(metrics.monthlySubscriptionCost, currencySymbol)}/mo) + Apps (
              {formatCurrency(monthlyAppsCost, currencySymbol)}/mo)
            </dt>
            <dd>
              -{formatCurrency(metrics.amortizedSubscriptionPerOrder + metrics.amortizedAppsPerOrder, currencySymbol)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2.5 font-bold text-base">
            <dt className="text-slate-900">Net Profit / Order</dt>
            <dd className={metrics.netProfitPerOrder >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
              {formatCurrency(metrics.netProfitPerOrder, currencySymbol)} ({formatPercent(metrics.netMarginPct)})
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSummary ? 'Copied' : 'Copy Audit'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? 'Link Copied' : 'Share Scenario'}
          </button>
        </div>
      </div>
    </div>
  );

  const analysisTabs = (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-4 pt-3 gap-2">
        {[
          { id: 'plans' as const, label: 'Plan Upgrade Break-Even', icon: TrendingUp },
          { id: 'gateway' as const, label: 'Gateway Penalty Audit', icon: ShieldAlert },
          { id: 'crossborder' as const, label: 'Cross-Border & FX Matrix', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
                active
                  ? 'border-emerald-600 text-emerald-800 bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-5 sm:p-6">
        {activeTab === 'plans' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-600">
                Comparing all 4 Shopify plans at your exact monthly volume:{' '}
                <strong className="text-slate-900 tabular-nums">
                  {formatCurrency(metrics.monthlyGmv, currencySymbol)}/mo
                </strong>{' '}
                ({monthlyOrders} orders, {billingCycle} billing).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Plan</th>
                    <th className="py-2.5 pr-4 font-semibold">Subscription</th>
                    <th className="py-2.5 pr-4 font-semibold">Card / 3rd-Party</th>
                    <th className="py-2.5 pr-4 font-semibold">Monthly Fees</th>
                    <th className="py-2.5 pr-4 font-semibold">Total Shopify Cost</th>
                    <th className="py-2.5 pr-4 font-semibold">Upgrade Break-Even GMV</th>
                    <th className="py-2.5 font-semibold">Monthly Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.planComparison.map((row) => (
                    <tr
                      key={row.planId}
                      className={row.isCheapestPlan ? 'bg-emerald-50/50' : ''}
                    >
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span>{row.planName}</span>
                          {row.isCheapestPlan && (
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                              Cheapest
                            </span>
                          )}
                          {row.isCurrentPlan && (
                            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-800">
                              Selected
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {formatCurrency(row.subscriptionCost, currencySymbol)}/mo
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {row.cardRatePct}%{row.thirdPartyPenaltyPct > 0 ? ` + ${row.thirdPartyPenaltyPct}%` : ''}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {formatCurrency(row.monthlyProcessingAndPenaltyFees, currencySymbol)}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {formatCurrency(row.totalMonthlyShopifyCost, currencySymbol)}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {row.upgradeBreakEvenGmv
                          ? `${formatCurrency(row.upgradeBreakEvenGmv, currencySymbol)}/mo`
                          : 'Baseline'}
                      </td>
                      <td
                        className={`py-3 font-bold ${
                          row.monthlyNetProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {formatCurrency(row.monthlyNetProfit, currencySymbol)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'gateway' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Using an external payment gateway instead of native Shopify Payments adds a{' '}
              <strong className="text-slate-900">
                {SHOPIFY_PLANS[planId].thirdPartyFeePct}% surcharge
              </strong>{' '}
              on {SHOPIFY_PLANS[planId].name} on top of external processor fees.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Processor Setup</th>
                    <th className="py-2.5 pr-4 font-semibold">Combined Rate</th>
                    <th className="py-2.5 pr-4 font-semibold">3rd-Party Penalty / Order</th>
                    <th className="py-2.5 pr-4 font-semibold">Total Processing / Order</th>
                    <th className="py-2.5 font-semibold">Extra Monthly Drag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.gatewayComparison.map((row) => (
                    <tr key={row.gatewayMode}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{row.label}</td>
                      <td className="py-3 pr-4 text-slate-600">{row.gatewayRateLabel}</td>
                      <td className="py-3 pr-4 text-amber-800">
                        {formatCurrency(row.thirdPartySurchargeFee, currencySymbol)}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {formatCurrency(row.totalProcessingFee, currencySymbol)}
                      </td>
                      <td className="py-3 font-bold text-rose-700">
                        {row.monthlyExtraCostVsNative > 0
                          ? `+${formatCurrency(row.monthlyExtraCostVsNative, currencySymbol)}/mo`
                          : '$0.00 (Baseline)'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'crossborder' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Cross-border Shopify Payments orders incur +1.5% for international cards and +2.0% when converting currencies via Shopify Markets.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
              {crossBorderMatrix.map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                >
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {item.label}
                  </div>
                  <div className="text-xl font-extrabold text-slate-900">
                    {formatCurrency(item.feesPerOrder, currencySymbol)}{' '}
                    <span className="text-xs font-medium text-slate-500">
                      ({formatPercent(item.effectivePct)})
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    Net Profit / Order:{' '}
                    <strong
                      className={item.netProfitPerOrder >= 0 ? 'text-emerald-700' : 'text-rose-700'}
                    >
                      {formatCurrency(item.netProfitPerOrder, currencySymbol)} (
                      {formatPercent(item.netMarginPct)})
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const guideSection = (
    <div className="space-y-10">
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          2026 Shopify Plan Rates &amp; Upgrade Break-Even Reference
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Exact monthly/annual subscription fees, Shopify Payments online card rates, third-party gateway penalties, and the monthly GMV where upgrading becomes net-positive.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Plan</th>
                <th className="py-2.5 pr-4 font-semibold">Monthly / Annual</th>
                <th className="py-2.5 pr-4 font-semibold">Shopify Payments</th>
                <th className="py-2.5 pr-4 font-semibold">3rd-Party Fee</th>
                <th className="py-2.5 font-semibold">Upgrade Break-Even (Monthly Billing)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 pr-4 font-semibold text-slate-900">Basic</td>
                <td className="py-3 pr-4">$39/mo ($29/mo annual)</td>
                <td className="py-3 pr-4">2.9% + $0.30</td>
                <td className="py-3 pr-4">2.0%</td>
                <td className="py-3">Starting tier</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-slate-900">Grow (Shopify)</td>
                <td className="py-3 pr-4">$105/mo ($79/mo annual)</td>
                <td className="py-3 pr-4">2.6% + $0.30</td>
                <td className="py-3 pr-4">1.0%</td>
                <td className="py-3">$22,000/mo GMV ($6,600/mo if 3rd-party)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-slate-900">Advanced</td>
                <td className="py-3 pr-4">$399/mo ($299/mo annual)</td>
                <td className="py-3 pr-4">2.4% + $0.30</td>
                <td className="py-3 pr-4">0.6%</td>
                <td className="py-3">$147,000/mo GMV ($73,500/mo if 3rd-party)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-slate-900">Shopify Plus</td>
                <td className="py-3 pr-4">$2,300/mo</td>
                <td className="py-3 pr-4">~2.15% + $0.30</td>
                <td className="py-3 pr-4">0.2%</td>
                <td className="py-3">$760,400/mo GMV</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <BentoSeoSection route={route} />
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={currencySymbol}
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleShare}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      guideSection={guideSection}
    />
  );
};
