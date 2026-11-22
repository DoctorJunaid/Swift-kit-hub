import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import {
  SHOPIFY_PLANS,
  SHOPIFY_REGIONAL_PRICING,
  ShopifyPlanId,
  ShopifyBillingCycle,
  ShopifyGatewayMode,
  ShopifyPricingRegion,
  ShopifyFeeInputs,
  calculateShopifyFeeMetrics,
  solveShopifyPriceForTargetProfit,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  Store,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Check,
  Copy,
  Download,
  Share2,
  RotateCcw,
  TrendingUp,
  ShieldAlert,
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
    label: 'DTC Apparel ($65)',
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
    label: 'Scaling Brand ($95)',
    planId: 'grow',
    billingCycle: 'annual',
    gatewayMode: 'shopify_payments',
    itemPrice: 95,
    shippingCharged: 5,
    discountPercent: 0,
    cogs: 24,
    sellerShippingCost: 8,
    adSpendCpa: 22,
    refundRatePercent: 2.0,
    monthlyOrders: 350,
    monthlyAppsCost: 120,
    isInternationalCard: false,
    isCurrencyConversion: false,
  },
  {
    id: 'high-ticket',
    label: 'High Ticket ($240)',
    planId: 'advanced',
    billingCycle: 'annual',
    gatewayMode: 'shopify_payments',
    itemPrice: 240,
    shippingCharged: 0,
    discountPercent: 0,
    cogs: 70,
    sellerShippingCost: 15,
    adSpendCpa: 55,
    refundRatePercent: 1.0,
    monthlyOrders: 500,
    monthlyAppsCost: 250,
    isInternationalCard: false,
    isCurrencyConversion: false,
  },
];

const PLAN_IDS: ShopifyPlanId[] = ['basic', 'grow', 'advanced', 'plus'];

function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  className?: string;
}

/**
 * Resilient NumericInput component that:
 * 1. Auto-selects contents on focus so typing immediately replaces (no "01" bug).
 * 2. Allows field to be empty while typing without forcing back to 0.
 * 3. Strips unnecessary leading zeroes gracefully on blur.
 */
const NumericInput: React.FC<NumericInputProps> = ({
  id,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  placeholder,
  className = '',
}) => {
  const [localVal, setLocalVal] = useState<string>(() =>
    value === 0 && placeholder ? '' : String(value)
  );
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!isFocusedRef.current) {
      setLocalVal(value === 0 && placeholder ? '' : String(value));
    }
  }, [value, placeholder]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    // Strip redundant leading zeroes when entering a number (e.g. '01' -> '1', '05' -> '5')
    if (raw.length > 1 && raw.startsWith('0') && !raw.startsWith('0.')) {
      raw = raw.replace(/^0+(?=\d)/, '');
    }
    setLocalVal(raw);

    if (raw === '' || raw === '.') {
      onChange(0);
      return;
    }

    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && isFinite(parsed)) {
      onChange(parsed);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    isFocusedRef.current = true;
    if (localVal === '0') {
      setLocalVal('');
    } else {
      e.target.select();
    }
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    if (localVal === '' || localVal === '.') {
      if (!placeholder) {
        setLocalVal(String(value));
      }
    } else {
      const parsed = parseFloat(localVal);
      if (!isNaN(parsed) && isFinite(parsed)) {
        setLocalVal(String(parsed));
        onChange(parsed);
      } else {
        setLocalVal(String(value));
      }
    }
  };

  return (
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      step={step}
      value={localVal}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      placeholder={placeholder}
      className={className}
    />
  );
};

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
  const [pricingRegion, setPricingRegion] = useState<ShopifyPricingRegion>(() => {
    if (initialParams?.get('region') === 'us') return 'us_standard';
    if (initialParams?.get('region') === 'intl') return 'international';
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.startsWith('America/') && !tz.includes('Sao_Paulo') && !tz.includes('Buenos_Aires')) {
        return 'us_standard';
      }
    } catch {}
    return 'international';
  });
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

  // Advanced section disclosure
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Custom rates overrides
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

  // Modes & view toggle
  const [pricingMode, setPricingMode] = useState<'forward' | 'reverse'>('forward');
  const [targetNetProfit, setTargetNetProfit] = useState<number>(25);
  const [viewMode, setViewMode] = useState<'single' | 'monthly'>('single');
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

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
    setViewMode('single');
  };

  const inputs: ShopifyFeeInputs = useMemo(
    () => ({
      planId,
      billingCycle,
      gatewayMode,
      pricingRegion,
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
      pricingRegion,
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

  const multiplier = viewMode === 'monthly' ? monthlyOrders : 1;
  const displayShopifyFee = metrics.totalTransactionFeesPerOrder * multiplier;
  const displayProductCosts = (cogs + sellerShippingCost + metrics.refundDragCost) * multiplier;
  const displayAdSpend = adSpendCpa * multiplier;
  const displayOverhead =
    viewMode === 'monthly'
      ? metrics.monthlySubscriptionCost + monthlyAppsCost
      : metrics.amortizedSubscriptionPerOrder + metrics.amortizedAppsPerOrder;
  const displayNet =
    viewMode === 'monthly' ? metrics.monthlyNetProfit : metrics.netProfitPerOrder;

  const stickyHud = (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#110E1B]/95 backdrop-blur-md text-white px-4 py-2.5 border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.35)] flex items-center justify-between">
      <div className="min-w-0 pr-2">
        <div className="text-[10.5px] text-[#A5A0B8] truncate">
          Net Profit ({viewMode === 'monthly' ? `${monthlyOrders} orders` : 'per order'}):
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-[17px] font-bold font-display text-white tabular-nums">
            {formatMoney(displayNet, currencySymbol)}
          </span>
          <span className="text-[11px] font-medium text-[#56D39A] tabular-nums">
            {formatPercent(metrics.netMarginPct)} margin
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('shop-item-price');
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el?.focus();
          }}
          className="px-2.5 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          Edit Inputs
        </button>
        <button
          type="button"
          onClick={handleCopySummary}
          className="px-2.5 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          {copiedSummary ? 'Copied' : 'Audit'}
        </button>
      </div>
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
    >
      <div className="space-y-10">
        {/* Decluttered Dual-Card Calculator matching Home Page with Hero POV */}
        <section aria-label="Shopify Profit & Fee Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Card: Clean Input Studio */}
            <div className="bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                {/* Mobile-Only Hero POV Result Banner (Clean High-Contrast Typography) */}
                <div className="lg:hidden rounded-[16px] bg-gradient-to-br from-[#6929EC] to-[#4F14C7] p-4 text-white shadow-[0_10px_24px_-6px_rgba(105,41,236,0.35)] mb-5">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/20">
                    <div className="text-[12.5px] text-white font-medium">
                      Net Profit ({viewMode === 'monthly' ? `${monthlyOrders} orders/mo` : 'per order'})
                    </div>
                    <div className="inline-flex rounded-[6px] bg-white/20 p-0.5 text-[11px] border border-white/25">
                      <button
                        type="button"
                        onClick={() => setViewMode('single')}
                        className={`px-2.5 py-0.5 rounded-[5px] transition-colors cursor-pointer ${
                          viewMode === 'single' ? 'bg-white text-[#6929EC] font-bold shadow-2xs' : 'text-white font-semibold'
                        }`}
                      >
                        Per order
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('monthly')}
                        className={`px-2.5 py-0.5 rounded-[5px] transition-colors cursor-pointer ${
                          viewMode === 'monthly' ? 'bg-white text-[#6929EC] font-bold shadow-2xs' : 'text-white font-semibold'
                        }`}
                      >
                        Monthly
                      </button>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 mt-2">
                    <div className="font-display text-[28px] sm:text-[32px] font-bold text-white tabular-nums tracking-tight">
                      <OdometerNumber value={formatMoney(displayNet, currencySymbol)} />
                    </div>
                    <div className="text-[13.5px] font-semibold text-white tabular-nums">
                      {formatPercent(metrics.netMarginPct)} margin
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-white/20 text-center">
                    <div>
                      <span className="text-white/90 block text-[11px] font-medium">Shopify Fee</span>
                      <span className="font-bold text-white block text-[13.5px] tabular-nums mt-0.5 truncate">
                        -{formatMoney(displayShopifyFee, currencySymbol)}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/90 block text-[11px] font-medium">COGS &amp; Ship</span>
                      <span className="font-bold text-white block text-[13.5px] tabular-nums mt-0.5 truncate">
                        -{formatMoney(displayProductCosts, currencySymbol)}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/90 block text-[11px] font-medium">Break-Even</span>
                      <span className="font-bold text-white block text-[13.5px] tabular-nums mt-0.5 truncate">
                        {metrics.breakEvenRoas ? `${metrics.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Header with Title & Quick Presets */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#110E1B] shrink-0" />
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                      Order &amp; Plan Parameters
                    </h2>
                  </div>

                  {/* Preset Selector */}
                  <div className="inline-flex items-center gap-1.5 flex-wrap">
                    {SHOPIFY_PRESETS.map((preset) => {
                      const active = activePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer border ${
                            active
                              ? 'bg-[#110E1B] text-white border-[#110E1B] shadow-2xs'
                              : 'bg-white text-[#2B273C] border-[#DCD8EC] hover:border-[#110E1B]/30 hover:bg-[#F9F8FD]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Plan, Region & Billing Selector */}
                <div className="mt-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                      Shopify Plan Tier
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Regional Pricing vs US Domestic Schedule Toggle */}
                      <div className="inline-flex rounded-[8px] bg-[#F3F3F6] p-0.5 border border-[#DCD8EC]">
                        <button
                          type="button"
                          onClick={() => setPricingRegion('international')}
                          className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer ${
                            pricingRegion === 'international'
                              ? 'bg-white text-[#110E1B] shadow-2xs'
                              : 'text-[#2B273C] hover:text-[#110E1B]'
                          }`}
                          title="Regional pricing for international stores ($22 / $58 / $359)"
                        >
                          Regional
                        </button>
                        <button
                          type="button"
                          onClick={() => setPricingRegion('us_standard')}
                          className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer ${
                            pricingRegion === 'us_standard'
                              ? 'bg-white text-[#110E1B] shadow-2xs'
                              : 'text-[#2B273C] hover:text-[#110E1B]'
                          }`}
                          title="US Domestic schedule ($29 / $79 / $299)"
                        >
                          US Domestic
                        </button>
                      </div>

                      {/* Billing Cycle Toggle */}
                      <div className="inline-flex rounded-[8px] bg-[#F3F3F6] p-0.5 border border-[#DCD8EC]">
                        <button
                          type="button"
                          onClick={() => setBillingCycle('monthly')}
                          className={`px-3 py-1 rounded-[6px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                            billingCycle === 'monthly'
                              ? 'bg-white text-[#110E1B] shadow-2xs'
                              : 'text-[#2B273C] hover:text-[#110E1B]'
                          }`}
                        >
                          Pay monthly
                        </button>
                        <button
                          type="button"
                          onClick={() => setBillingCycle('annual')}
                          className={`px-3 py-1 rounded-[6px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                            billingCycle === 'annual'
                              ? 'bg-white text-[#6929EC] shadow-2xs'
                              : 'text-[#2B273C] hover:text-[#110E1B]'
                          }`}
                        >
                          Pay yearly (-25%)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Desktop 4-Card Selector (High-Contrast Official Fall '26 Design) */}
                  <div className="hidden sm:grid sm:grid-cols-4 gap-2.5 mt-2">
                    {PLAN_IDS.map((pid) => {
                      const spec = SHOPIFY_PLANS[pid];
                      const regSpec = SHOPIFY_REGIONAL_PRICING[pricingRegion][pid];
                      const selected = planId === pid;
                      const price = billingCycle === 'annual' ? regSpec.annualMonthlyPrice : regSpec.monthlyPrice;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => handlePlanChange(pid)}
                          className={`p-3.5 rounded-[12px] text-left transition-all cursor-pointer flex flex-col justify-between ${
                            selected
                              ? 'border-2 border-[#6929EC] bg-[#F5F2FD] shadow-xs'
                              : 'border border-[#DCD8EC] bg-white hover:border-[#110E1B]/30 hover:bg-[#F9F8FD]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[15px] font-bold text-[#110E1B] leading-tight">{spec.name}</span>
                              {pid === 'plus' && <span className="text-[11px] text-[#4E4A60] font-medium">from</span>}
                            </div>
                            <div className="text-[16px] font-extrabold text-[#110E1B] tabular-nums mt-1">
                              {formatCurrency(price, currencySymbol)}<span className="text-[11.5px] font-medium text-[#2B273C]">/mo</span>
                            </div>
                            <div className="text-[12px] font-medium text-[#3B374D] mt-0.5 line-clamp-1">
                              {spec.summary}
                            </div>
                          </div>
                          <div className={`text-[12px] font-bold tabular-nums mt-2 pt-1.5 border-t border-[#DCD8EC] ${
                            selected ? 'text-[#5B1FD6]' : 'text-[#6929EC]'
                          }`}>
                            {spec.cardRatePct}% + $0.30
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Mobile Dropdown Plan Selector */}
                  <div className="sm:hidden relative mt-2">
                    <select
                      id="shop-plan-mobile"
                      value={planId}
                      onChange={(e) => handlePlanChange(e.target.value as ShopifyPlanId)}
                      className="w-full h-[46px] rounded-[10px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 pr-10 text-[14px] font-semibold text-[#110E1B] outline-none appearance-none focus:bg-white focus:ring-2 focus:ring-[#6929EC]/20 transition-colors"
                    >
                      {PLAN_IDS.map((pid) => {
                        const spec = SHOPIFY_PLANS[pid];
                        const regSpec = SHOPIFY_REGIONAL_PRICING[pricingRegion][pid];
                        const price = billingCycle === 'annual' ? regSpec.annualMonthlyPrice : regSpec.monthlyPrice;
                        return (
                          <option key={pid} value={pid}>
                            {spec.name} ({formatCurrency(price, currencySymbol)}/mo • {spec.summary} • {spec.cardRatePct}% + $0.30)
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#110E1B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  <div className="flex items-center justify-between text-[11.5px] text-[#4E4A60] pt-1 px-0.5">
                    <span>Fall &apos;26 Edition • Promo: $1/mo for 3 months</span>
                    <span className="font-semibold text-[#6929EC]">Pay yearly saves ~25%</span>
                  </div>
                </div>

                {/* Primary Roomy 2-Column Inputs */}
                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="shop-item-price" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      {pricingMode === 'reverse'
                        ? `Target Profit (${currencySymbol})`
                        : `Selling Price (${currencySymbol})`}
                    </label>
                    <NumericInput
                      id="shop-item-price"
                      value={pricingMode === 'reverse' ? targetNetProfit : itemPrice}
                      onChange={pricingMode === 'reverse' ? setTargetNetProfit : setItemPrice}
                      step={1}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="shop-cogs" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Product COGS ({currencySymbol})
                    </label>
                    <NumericInput
                      id="shop-cogs"
                      value={cogs}
                      onChange={setCogs}
                      step={1}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="shop-shipping" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Shipping Cost ({currencySymbol})
                    </label>
                    <NumericInput
                      id="shop-shipping"
                      value={sellerShippingCost}
                      onChange={setSellerShippingCost}
                      step={0.5}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="shop-cpa" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Ad CPA Spend ({currencySymbol})
                    </label>
                    <NumericInput
                      id="shop-cpa"
                      value={adSpendCpa}
                      onChange={setAdSpendCpa}
                      step={1}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="shop-orders" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Monthly Orders
                    </label>
                    <NumericInput
                      id="shop-orders"
                      min={1}
                      step={10}
                      value={monthlyOrders}
                      onChange={(v) => setMonthlyOrders(Math.max(1, Math.round(v)))}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="shop-ship-charge" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Buyer Shipping ({currencySymbol})
                    </label>
                    <NumericInput
                      id="shop-ship-charge"
                      step={0.5}
                      value={shippingCharged}
                      onChange={setShippingCharged}
                      placeholder="0.00 (Free)"
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Reverse Price Mode Notice (when active) */}
                {pricingMode === 'reverse' && (
                  <div className="mt-4 p-3.5 rounded-[12px] bg-[#F7F5FC] border border-[#6929EC]/20 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-[#6929EC] font-semibold">Reverse Target Price: </span>
                      {reverseSolution.isAchievable ? (
                        <span className="text-[#110E1B]">
                          List item at{' '}
                          <strong className="text-sm font-bold tabular-nums">
                            {formatCurrency(reverseSolution.requiredItemPrice, currencySymbol)}
                          </strong>{' '}
                          to net {formatCurrency(targetNetProfit, currencySymbol)}/order.
                        </span>
                      ) : (
                        <span className="text-rose-600 font-medium">
                          Target profit unreachable with current cost ratios.
                        </span>
                      )}
                    </div>
                    {reverseSolution.isAchievable && (
                      <button
                        type="button"
                        onClick={() => {
                          setItemPrice(reverseSolution.requiredItemPrice);
                          setPricingMode('forward');
                        }}
                        className="px-2.5 py-1 rounded-[6px] bg-[#6929EC] text-white text-[11px] font-medium cursor-pointer hover:bg-[#5B1FD6] transition-colors"
                      >
                        Apply Price
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Collapsible: Advanced Gateway & Overhead */}
              <div className="mt-5 pt-4 border-t border-[#110E1B]/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-between text-[13px] font-medium text-[#5E5B70] hover:text-[#110E1B] py-0.5 cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#86829A]" />
                    <span>Advanced Options (Gateways, Cross-Border &amp; Reverse Pricing)</span>
                  </span>
                  {showAdvanced ? (
                    <ChevronUp className="w-4 h-4 text-[#86829A]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#86829A]" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-4 pt-3 border-t border-[#110E1B]/[0.06] text-xs">
                    {/* Gateway Selector */}
                    <div>
                      <label className="block text-[12px] font-medium text-[#4C485F] mb-1.5">
                        Payment Processor Gateway
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          { id: 'shopify_payments' as const, label: 'Shopify Payments', sub: '0% fee penalty' },
                          {
                            id: 'external_stripe' as const,
                            label: 'External Gateway',
                            sub: `+${SHOPIFY_PLANS[planId].thirdPartyFeePct}% penalty`,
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
                            className={`p-2.5 rounded-[10px] border text-left transition-colors cursor-pointer ${
                              gatewayMode === gw.id
                                ? 'border-[#6929EC] bg-[#F7F5FC] text-[#110E1B]'
                                : 'border-[#110E1B]/[0.08] bg-[#F3F3F6]/40 text-[#5E5B70] hover:border-[#110E1B]/[0.15]'
                            }`}
                          >
                            <div className="font-semibold text-[#110E1B]">{gw.label}</div>
                            <div className="text-[11px] text-[#86829A] mt-0.5">{gw.sub}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Cross-Border Toggles */}
                    <div className="flex flex-wrap gap-4 pt-1">
                      <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isInternationalCard}
                          onChange={(e) => setIsInternationalCard(e.target.checked)}
                          className="w-4 h-4 rounded border-[#110E1B]/[0.20] accent-[#6929EC]"
                        />
                        <span>International card surcharge (+1.5%)</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isCurrencyConversion}
                          onChange={(e) => setIsCurrencyConversion(e.target.checked)}
                          className="w-4 h-4 rounded border-[#110E1B]/[0.20] accent-[#6929EC]"
                        />
                        <span>Currency conversion spread (+2.0%)</span>
                      </label>
                    </div>

                    {/* Secondary Numeric Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-medium text-[#4C485F] mb-1">
                          Monthly Apps Stack ({currencySymbol})
                        </label>
                        <NumericInput
                          id="shop-apps"
                          step={5}
                          value={monthlyAppsCost}
                          onChange={setMonthlyAppsCost}
                          className="w-full h-[40px] rounded-[8px] bg-[#F3F3F6] px-3 border-0 text-[14px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-1 focus:ring-[#6929EC]/30 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4C485F] mb-1">
                          Discount / Promo Code (%)
                        </label>
                        <NumericInput
                          id="shop-disc"
                          max={90}
                          step={1}
                          value={discountPercent}
                          onChange={setDiscountPercent}
                          className="w-full h-[40px] rounded-[8px] bg-[#F3F3F6] px-3 border-0 text-[14px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-1 focus:ring-[#6929EC]/30 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4C485F] mb-1">
                          Refund / Return Drag (%)
                        </label>
                        <NumericInput
                          id="shop-refund"
                          max={50}
                          step={0.5}
                          value={refundRatePercent}
                          onChange={setRefundRatePercent}
                          className="w-full h-[40px] rounded-[8px] bg-[#F3F3F6] px-3 border-0 text-[14px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-1 focus:ring-[#6929EC]/30 outline-none"
                        />
                      </div>
                    </div>

                    {/* Calculation Mode Toggle */}
                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#5E5B70]">Calculation Mode</span>
                      <div className="inline-flex rounded-[8px] bg-[#F3F3F6] p-0.5 border border-[#110E1B]/[0.06]">
                        <button
                          type="button"
                          onClick={() => setPricingMode('forward')}
                          className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium transition-colors cursor-pointer ${
                            pricingMode === 'forward'
                              ? 'bg-white text-[#110E1B] shadow-2xs font-semibold'
                              : 'text-[#5E5B70] hover:text-[#110E1B]'
                          }`}
                        >
                          Forward Profit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPricingMode('reverse')}
                          className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium transition-colors cursor-pointer ${
                            pricingMode === 'reverse'
                              ? 'bg-white text-[#6929EC] shadow-2xs font-semibold'
                              : 'text-[#5E5B70] hover:text-[#110E1B]'
                          }`}
                        >
                          Reverse Target Price
                        </button>
                      </div>
                    </div>

                    {/* Custom Rates Toggle */}
                    <div className="pt-2 border-t border-[#110E1B]/[0.06]">
                      <button
                        type="button"
                        onClick={() => setShowCustomRates(!showCustomRates)}
                        className="text-[11px] font-medium text-[#6929EC] hover:text-[#5B1FD6] cursor-pointer"
                      >
                        {showCustomRates ? '− Hide Negotiated Rate Overrides' : '+ Custom Negotiated Rates (Enterprise)'}
                      </button>

                      {showCustomRates && (
                        <div className="mt-2.5 space-y-2">
                          <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={useCustomRates}
                              onChange={(e) => setUseCustomRates(e.target.checked)}
                              className="w-3.5 h-3.5 rounded border-[#110E1B]/[0.20] accent-[#6929EC]"
                            />
                            <span>Enable custom fee overrides</span>
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] text-[#86829A]">Card %</label>
                              <NumericInput
                                id="shop-custom-card"
                                step={0.05}
                                value={customCardRatePct}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomCardRatePct(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#86829A]">Fixed ($)</label>
                              <NumericInput
                                id="shop-custom-fixed"
                                step={0.05}
                                value={customCardFixedFee}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomCardFixedFee(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#86829A]">3rd-Party %</label>
                              <NumericInput
                                id="shop-custom-3p"
                                step={0.1}
                                value={customThirdPartyPct}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomThirdPartyPct(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Card: Electric Violet Result Studio with Hero POV */}
            <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-white shrink-0" />
                    <h2 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.02em] text-white">
                      Profit Calculation Results
                    </h2>
                  </div>

                  <div className="inline-flex rounded-[8px] bg-white/20 p-0.5 border border-white/25">
                    <button
                      type="button"
                      onClick={() => setViewMode('single')}
                      className={`px-3 py-1 rounded-[6px] text-[11.5px] font-bold transition-colors cursor-pointer ${
                        viewMode === 'single'
                          ? 'bg-white text-[#6929EC] shadow-2xs'
                          : 'text-white hover:text-white'
                      }`}
                    >
                      Per order
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('monthly')}
                      className={`px-3 py-1 rounded-[6px] text-[11.5px] font-bold transition-colors cursor-pointer ${
                        viewMode === 'monthly'
                          ? 'bg-white text-[#6929EC] shadow-2xs'
                          : 'text-white hover:text-white'
                      }`}
                    >
                      Monthly store
                    </button>
                  </div>
                </div>

                {/* Hero Outcome Section (High Contrast, Bold Numbers) */}
                <div className="mt-6 pb-6 border-b border-white/20">
                  <div className="text-[13.5px] text-white font-medium">
                    Net Profit Retained ({viewMode === 'monthly' ? `${monthlyOrders} orders/mo` : 'per order'})
                  </div>
                  <div className="flex items-baseline justify-between gap-3 mt-1.5">
                    <div className="font-display text-[40px] sm:text-[46px] font-extrabold text-white tabular-nums tracking-tight leading-none">
                      <OdometerNumber value={formatMoney(displayNet, currencySymbol)} />
                    </div>
                    <div className="text-right">
                      <div className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums">
                        {formatPercent(metrics.netMarginPct)} margin
                      </div>
                    </div>
                  </div>

                  {/* 3 Metric Columns (High Contrast Typographic Alignment) */}
                  <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-white/20">
                    <div>
                      <span className="text-white text-[12.5px] font-medium block">Shopify Fee</span>
                      <span className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums mt-0.5 block truncate">
                        -{formatMoney(displayShopifyFee, currencySymbol)}
                      </span>
                      <span className="text-white/90 text-[11.5px] font-medium block mt-0.5">
                        {metrics.effectiveTransactionFeePct.toFixed(1)}% rate
                      </span>
                    </div>
                    <div>
                      <span className="text-white text-[12.5px] font-medium block">COGS &amp; Ship</span>
                      <span className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums mt-0.5 block truncate">
                        -{formatMoney(displayProductCosts, currencySymbol)}
                      </span>
                      <span className="text-white/90 text-[11.5px] font-medium block mt-0.5">
                        Product costs
                      </span>
                    </div>
                    <div>
                      <span className="text-white text-[12.5px] font-medium block">Break-Even</span>
                      <span className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums mt-0.5 block truncate">
                        {metrics.breakEvenRoas ? `${metrics.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                      </span>
                      <span className="text-white/90 text-[11.5px] font-medium block mt-0.5">
                        ROAS floor
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ruled Breakdown Rows (Pure High-Contrast White) */}
                <div className="divide-y divide-white/20 text-[14.5px]">
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">
                      Card processing &amp; fees
                    </span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      <OdometerNumber value={`-${formatMoney(displayShopifyFee, currencySymbol)}`} />
                    </span>
                  </div>

                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">
                      Product COGS &amp; fulfillment
                    </span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      <OdometerNumber value={`-${formatMoney(displayProductCosts, currencySymbol)}`} />
                    </span>
                  </div>

                  {displayAdSpend > 0 && (
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-white font-medium">Blended ad spend (CPA)</span>
                      <span className="text-[16px] font-bold text-white tabular-nums">
                        <OdometerNumber value={`-${formatMoney(displayAdSpend, currencySymbol)}`} />
                      </span>
                    </div>
                  )}

                  {displayOverhead > 0 && (
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-white font-medium">
                        Subscription &amp; apps
                      </span>
                      <span className="text-[16px] font-bold text-white tabular-nums">
                        <OdometerNumber value={`-${formatMoney(displayOverhead, currencySymbol)}`} />
                      </span>
                    </div>
                  )}

                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Break-even ROAS</span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      {metrics.breakEvenRoas ? `${metrics.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                    </span>
                  </div>

                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Recommended tier</span>
                    <span className="text-[14.5px] font-bold text-white text-right">
                      {metrics.potentialMonthlySavings > 0
                        ? `${metrics.recommendationType === 'downgrade' ? 'Switch to' : 'Upgrade to'} ${metrics.recommendedPlanName} (saves ${formatMoney(metrics.potentialMonthlySavings, currencySymbol)}/mo)`
                        : `${metrics.planName} is optimal`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons (High Contrast Solid White & Translucent) */}
              <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white hover:bg-slate-100 text-[#110E1B] text-xs font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5 text-[#110E1B]" />}
                  <span>{copiedSummary ? 'Copied' : 'Copy Audit'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-colors cursor-pointer border border-white/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-colors cursor-pointer border border-white/25"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer ml-auto border border-white/20"
                  title="Reset to defaults"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Plan Break-Even & Take-Rate Schedule */}
        <section aria-label="Shopify Plan Upgrade Analysis" className="w-full">
          <div className="bg-white border border-[#DCD8EC] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCD8EC]">
              <div>
                <h3 className="text-lg sm:text-[20px] font-display font-bold text-[#110E1B]">
                  Shopify Plan Upgrade Break-Even Schedule
                </h3>
                <p className="text-xs sm:text-sm text-[#3B374D] font-medium mt-0.5">
                  Simulated across all 4 tiers at your monthly volume of {monthlyOrders} orders ({formatCurrency(metrics.monthlyGmv, currencySymbol)} GMV).
                </p>
              </div>
              {metrics.potentialMonthlySavings > 0 && (
                <div className="text-sm font-bold text-[#5B1FD6]">
                  {metrics.recommendationType === 'downgrade' ? 'Switching' : 'Upgrading'} to {metrics.recommendedPlanName} saves {formatCurrency(metrics.potentialMonthlySavings, currencySymbol)}/mo
                </div>
              )}
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm sm:text-[14.5px] tabular-nums">
                <thead>
                  <tr className="border-b-2 border-[#DCD8EC] text-xs uppercase tracking-wider text-[#110E1B] font-bold">
                    <th className="py-3 pr-4 font-bold">Plan</th>
                    <th className="py-3 pr-4 font-bold">Subscription</th>
                    <th className="py-3 pr-4 font-bold">Card Rate</th>
                    <th className="py-3 pr-4 font-bold">Monthly Shopify Fees</th>
                    <th className="py-3 pr-4 font-bold">Upgrade Break-Even GMV</th>
                    <th className="py-3 font-bold text-right">Monthly Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8EC]/60">
                  {metrics.planComparison.map((row) => {
                    const isOptimal = row.isCheapestPlan;
                    return (
                      <tr
                        key={row.planId}
                        className={isOptimal ? 'bg-[#EDE8FB]/60' : ''}
                      >
                        <td className="py-3.5 pr-4 font-bold text-[#110E1B]">
                          <div className="flex items-center gap-2">
                            <span>{row.planName}</span>
                            {isOptimal && (
                              <span className="text-xs font-bold text-[#5B1FD6]">
                                • Optimal Tier
                              </span>
                            )}
                            {row.isCurrentPlan && !isOptimal && (
                              <span className="text-xs text-[#4E4A60] font-semibold">
                                • Selected
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {formatCurrency(row.subscriptionCost, currencySymbol)}/mo
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {row.cardRatePct}%{row.thirdPartyPenaltyPct > 0 ? ` + ${row.thirdPartyPenaltyPct}% 3P` : ''}
                        </td>
                        <td className="py-3 pr-4 font-bold text-[#110E1B]">
                          {formatCurrency(row.totalMonthlyShopifyCost, currencySymbol)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {row.upgradeBreakEvenGmv
                            ? `${formatCurrency(row.upgradeBreakEvenGmv, currencySymbol)}/mo`
                            : 'Baseline'}
                        </td>
                        <td
                          className={`py-3 font-bold text-right ${
                            row.monthlyNetProfit >= 0 ? 'text-[#059669]' : 'text-rose-600'
                          }`}
                        >
                          {formatCurrency(row.monthlyNetProfit, currencySymbol)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Gateway & Cross-Border Insight Bar (High Contrast) */}
            <div className="mt-5 pt-4 border-t border-[#DCD8EC] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#2B273C]">
              <div className="flex items-start gap-2.5 p-3 rounded-[12px] bg-[#FAF9FD] border border-[#DCD8EC]">
                <ShieldAlert className="w-4 h-4 text-[#6929EC] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#110E1B] font-bold">Third-Party Gateway Surcharge:</strong>{' '}
                  Shopify adds a {SHOPIFY_PLANS[planId].thirdPartyFeePct}% penalty fee on {SHOPIFY_PLANS[planId].name} when you bypass Shopify Payments with an external processor.
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-[12px] bg-[#FAF9FD] border border-[#DCD8EC]">
                <Store className="w-4 h-4 text-[#6929EC] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#110E1B] font-bold">Cross-Border Card Drag:</strong>{' '}
                  International cards incur +1.5% and currency conversion spreads via Shopify Markets incur +2.0% above standard domestic processing.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento SEO Section (Without duplicate Related Tools text block) */}
        <BentoSeoSection route={route} showRelatedLinks={false} />

        {/* Sibling Instruments Rail */}
        <RecommendedToolsRail currentSlug={route.slug} />
      </div>
    </ToolPageTemplate>
  );
};
