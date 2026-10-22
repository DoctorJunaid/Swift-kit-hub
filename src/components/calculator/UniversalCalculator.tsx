import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import platformFeesConfig from '../../config/platformFees2026.json';
import { CalculatorInputs, PlatformConfig } from '../../types/calculator';
import { calculateOrderMetrics, generateSensitivityMatrix, formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';
import { TikTokIcon, ShopifyIcon, EtsyIcon, StripeIcon } from '../brand/PlatformLogos';
import { ReceiptDock } from './ReceiptDock';
import { StackedBreakdownBar } from './StackedBreakdownBar';
import { SensitivityMatrixTable } from './SensitivityMatrixTable';
import { BreakEvenAdvancedEngine } from './BreakEvenAdvancedEngine';
import { BreakEvenSeoDeepDive } from './BreakEvenSeoDeepDive';
import { RoasCalculatorSeoSection } from './RoasCalculatorSeoSection';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import { RotateCcw, Link2, Copy, Check, Share2, ChevronDown, ChevronUp, Sliders, ArrowUpRight, ArrowRight, Target } from 'lucide-react';

interface UniversalCalculatorProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const UniversalCalculator: React.FC<UniversalCalculatorProps> = ({
  route,
  currencySymbol = '$'
}) => {
  // Get platform configuration if applicable
  const platformConfig: PlatformConfig | undefined = route.platformKey
    ? (platformFeesConfig.platforms as Record<string, any>)[route.platformKey]
    : undefined;

  // Initial values merged from URL query or defaults
  const initialInputs: CalculatorInputs = useMemo(() => {
    let urlParams: URLSearchParams | null = null;
    if (typeof window !== 'undefined') {
      urlParams = new URLSearchParams(window.location.search);
    }

    const getParam = (key: string, fallback: number) => {
      if (!urlParams || !urlParams.has(key)) return fallback;
      const val = parseFloat(urlParams.get(key) || '');
      return isNaN(val) ? fallback : val;
    };

    const d = route.defaultInputs || {};
    const p = platformConfig;

    return {
      price: getParam('price', d.price ?? 49.99),
      shippingCharged: getParam('ship_charge', d.shippingCharged ?? 0),
      discount: getParam('discount', d.discount ?? 0),
      cogs: getParam('cogs', d.cogs ?? 12.00),
      shippingCost: getParam('ship_cost', d.shippingCost ?? 5.00),
      referralFeePercent: getParam('ref_fee', p ? p.referralFeePercent : (d.referralFeePercent ?? 8.0)),
      listingFeeFixed: getParam('list_fee', p ? p.listingFeeFixed : (d.listingFeeFixed ?? 0)),
      processingFeePercent: getParam('proc_fee', p ? p.processingFeePercent : (d.processingFeePercent ?? 2.9)),
      processingFeeFixed: getParam('proc_fixed', p ? p.processingFeeFixed : (d.processingFeeFixed ?? 0.30)),
      affiliatePercent: getParam('affiliate', p?.defaultAffiliatePercent ?? (d.affiliatePercent ?? 0)),
      offsiteAdsPercent: getParam('offsite_ads', p?.defaultOffsiteAdsPercent ?? (d.offsiteAdsPercent ?? 0)),
      surchargePercent: getParam('surcharge', d.surchargePercent ?? 0),
      refundRatePercent: getParam('refund', d.refundRatePercent ?? 0),
      adSpendCpa: getParam('cpa', d.adSpendCpa ?? 10.00),
      additionalCostFixed: 0,
    };
  }, [route, platformConfig]);

  const [inputs, setInputs] = useState<CalculatorInputs>(initialInputs);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('default');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Sync state if initialInputs changes
  useEffect(() => {
    setInputs(initialInputs);
  }, [initialInputs]);

  // Derived outputs
  const outputs = useMemo(() => calculateOrderMetrics(inputs), [inputs]);
  const sensitivityRows = useMemo(
    () => generateSensitivityMatrix(outputs.grossRevenue, outputs.grossProfitBeforeAds, outputs.breakEvenRoas),
    [outputs]
  );

  const isBreakEvenTool = route.slug === 'break-even-roas-calculator' || route.slug === 'roas-calculator' || route.slug === 'dropshipping-profit-calculator';

  const handleApplyPresetInputs = (presetInputs: Partial<CalculatorInputs>) => {
    setInputs(prev => ({
      ...prev,
      ...presetInputs
    }));
  };

  // Track calculator usage with debounce
  useEffect(() => {
    debouncedTrackCalculation('calculator_used', {
      tool_slug: route.slug,
      net_margin_pct: outputs.netMarginPercent,
      price: inputs.price,
    });
  }, [inputs, outputs.netMarginPercent, route.slug]);

  // Handle Input Changes
  const handleInputChange = (field: keyof CalculatorInputs, value: number) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Reset to 2026 Official Rate
  const handleResetToOfficial = () => {
    if (platformConfig) {
      setInputs(prev => ({
        ...prev,
        referralFeePercent: platformConfig.referralFeePercent,
        listingFeeFixed: platformConfig.listingFeeFixed,
        processingFeePercent: platformConfig.processingFeePercent,
        processingFeeFixed: platformConfig.processingFeeFixed,
        affiliatePercent: platformConfig.defaultAffiliatePercent || 0,
        offsiteAdsPercent: platformConfig.defaultOffsiteAdsPercent || 0,
        surchargePercent: 0,
      }));
      setSelectedPresetId('default');
      trackEvent('preset_switched', { tool_slug: route.slug, preset_name: 'official_reset' });
    } else {
      setInputs(initialInputs);
    }
  };

  // Select Alt Preset
  const handleSelectPreset = (preset: any) => {
    setSelectedPresetId(preset.id);
    setInputs(prev => ({
      ...prev,
      referralFeePercent: preset.referralFeePercent ?? prev.referralFeePercent,
      processingFeePercent: preset.processingFeePercent ?? prev.processingFeePercent,
      processingFeeFixed: preset.processingFeeFixed ?? prev.processingFeeFixed,
    }));
    trackEvent('preset_switched', { tool_slug: route.slug, preset_name: preset.id });
  };

  // Copy Permalink with query parameters
  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('price', inputs.price.toString());
    url.searchParams.set('cogs', inputs.cogs.toString());
    url.searchParams.set('ship_cost', inputs.shippingCost.toString());
    url.searchParams.set('cpa', inputs.adSpendCpa.toString());
    url.searchParams.set('ref_fee', inputs.referralFeePercent.toString());

    window.history.replaceState({}, '', url.toString());
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);

    trackEvent('scenario_shared', { tool_slug: route.slug, share_type: 'url' });
  };

  // Copy Text Summary for Slack/Discord
  const handleCopySummary = () => {
    const summary = `📊 E-Commerce Profit & ROAS Breakdown (${route.targetKeyword})
Price: ${formatCurrency(inputs.price, currencySymbol)} | Landed Cost: ${formatCurrency(inputs.cogs + inputs.shippingCost, currencySymbol)} | Ad CPA: ${formatCurrency(inputs.adSpendCpa, currencySymbol)}
Net Profit: ${formatCurrency(outputs.netProfit, currencySymbol)} (${formatPercent(outputs.netMarginPercent)})
Break-Even ROAS: ${formatMultiplier(outputs.breakEvenRoas)} | Max Allowable CPA: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}
Platform Fees (Effective): ${formatCurrency(outputs.totalPlatformFees, currencySymbol)} (${formatPercent(outputs.effectiveTakeRatePercent)})`;

    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);

    trackEvent('scenario_shared', { tool_slug: route.slug, share_type: 'summary' });
  };

  const platformDisplayName = platformConfig?.name || route.targetKeyword;
  const landedTotal = inputs.cogs + inputs.shippingCost;

  // Comparison competitors for the right columns (Exact HYFIN layout from Image 4)
  const competitors = [
    {
      name: 'Shopify',
      logo: <ShopifyIcon className="w-5 h-5 text-emerald-600" />,
      rateDisplay: '2.9% + $0.30',
      fee: (inputs.price * 0.029) + 0.30,
      net: inputs.price - ((inputs.price * 0.029) + 0.30) - landedTotal - inputs.adSpendCpa,
      slug: 'shopify-fee-calculator'
    },
    {
      name: 'Etsy',
      logo: <EtsyIcon className="w-5 h-5 text-orange-600" />,
      rateDisplay: '6.5% + 3% + $0.45',
      fee: 0.20 + (inputs.price * 0.065) + (inputs.price * 0.03) + 0.25,
      net: inputs.price - (0.20 + (inputs.price * 0.065) + (inputs.price * 0.03) + 0.25) - landedTotal - inputs.adSpendCpa,
      slug: 'etsy-fee-calculator'
    },
    {
      name: 'Stripe',
      logo: <StripeIcon className="w-5 h-5 text-slate-800" />,
      rateDisplay: '2.9% + $0.30',
      fee: (inputs.price * 0.029) + 0.30,
      net: inputs.price - ((inputs.price * 0.029) + 0.30) - landedTotal - inputs.adSpendCpa,
      slug: 'stripe-fee-calculator'
    }
  ];

  return (
    <div className="relative">
      {/* MASTER CALCULATOR CARD (Component Reference Design: Elevated, crisp border, 0 slop) */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm max-w-6xl mx-auto">
        
        {/* TOP INPUT BAR (Compact, high-density 4-Column Layout: Sourcing & Shipping separated) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pb-3.5 border-b border-slate-100">
          {/* Input 1: Retail Price */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-500 font-medium mb-1 font-sans">
              $ Retail Price
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-light text-sm">
                {currencySymbol}
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={inputs.price}
                onChange={e => handleInputChange('price', parseFloat(e.target.value) || 0)}
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200/90 rounded-lg text-base font-normal text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 tabular-nums transition-colors"
              />
            </div>
          </div>

          {/* Input 2: Product Sourcing Cost */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-500 font-medium mb-1 font-sans">
              $ Product Sourcing (COGS)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-light text-sm">
                {currencySymbol}
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={inputs.cogs}
                onChange={e => handleInputChange('cogs', parseFloat(e.target.value) || 0)}
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200/90 rounded-lg text-base font-normal text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 tabular-nums transition-colors"
              />
            </div>
          </div>

          {/* Input 3: Shipping & Fulfillment */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-500 font-medium mb-1 font-sans">
              $ Shipping & Packaging
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-light text-sm">
                {currencySymbol}
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={inputs.shippingCost}
                onChange={e => handleInputChange('shippingCost', parseFloat(e.target.value) || 0)}
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200/90 rounded-lg text-base font-normal text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 tabular-nums transition-colors"
              />
            </div>
          </div>

          {/* Input 4: Target Ad Spend (CPA) with Sleek Slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] uppercase tracking-wider text-slate-500 font-medium font-sans">
                Ad Spend / CPA
              </label>
              <span className="text-sm font-semibold text-slate-800 tabular-nums">
                {formatCurrency(inputs.adSpendCpa, currencySymbol)}
              </span>
            </div>
            <div className="pt-1.5">
              <input
                type="range"
                min="0"
                max={Math.max(60, Math.round(inputs.price * 0.8))}
                step="0.5"
                value={inputs.adSpendCpa}
                onChange={e => handleInputChange('adSpendCpa', parseFloat(e.target.value) || 0)}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#F97316]"
              />
            </div>
          </div>
        </div>

        {/* 
          MAIN COMPARISON & PROFIT DISPLAY 
          (Compact 2-Pane Split: Optimized for 100vh fold fit) 
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-3.5 items-start">
          
          {/* LEFT HERO CARD (Highlighted Winner / Platform Net Profit) */}
          <div className="lg:col-span-5 bg-[#F8F9FA] rounded-xl p-3.5 sm:p-4 border border-slate-200/80 flex flex-col justify-between">
            <div>
              {/* Header with Platform Name & Preset Dropdown */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 font-sans">
                  {platformDisplayName}
                </span>

                {platformConfig?.altPresets && platformConfig.altPresets.length > 0 ? (
                  <div className="relative">
                    <select
                      value={selectedPresetId}
                      onChange={e => {
                        const preset = platformConfig.altPresets?.find(p => p.id === e.target.value);
                        if (preset) handleSelectPreset(preset);
                      }}
                      className="text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-md px-2 py-0.5 focus:outline-none cursor-pointer shadow-xs"
                    >
                      {platformConfig.altPresets.map(p => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="text-[11px] font-normal text-slate-500 tabular-nums bg-white px-2 py-0.5 rounded-md border border-slate-200/80">
                    {inputs.referralFeePercent}% Rate
                  </span>
                )}
              </div>

              {/* Sub-header Columns */}
              <div className="flex justify-between text-[10px] font-medium text-slate-400 uppercase tracking-wider pt-2 pb-0.5">
                <span>Fee / Cost Item</span>
                <span>Deduction</span>
              </div>

              {/* Table Rows with Hairlines — 100% Transparent Reconciled Math */}
              <div className="divide-y divide-slate-200/60 text-xs sm:text-sm text-slate-600 font-sans">
                <div className="py-1.5 flex justify-between items-center">
                  <span className="font-normal">Gross Retail Revenue</span>
                  <span className="font-medium text-slate-900 tabular-nums text-xs sm:text-sm">
                    +{formatCurrency(outputs.grossRevenue, currencySymbol)}
                  </span>
                </div>

                <div className="py-1.5 flex justify-between items-center">
                  <span className="font-normal">Product Sourcing (COGS)</span>
                  <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                    -{formatCurrency(inputs.cogs, currencySymbol)}
                  </span>
                </div>

                {inputs.shippingCost > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Shipping & Fulfillment</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(inputs.shippingCost, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.referralFee > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Marketplace Referral Fee ({inputs.referralFeePercent}%)</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(outputs.referralFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.processingFee > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Payment Processing ({inputs.processingFeePercent}% + {formatCurrency(inputs.processingFeeFixed, currencySymbol)})</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(outputs.processingFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.affiliateFee > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Affiliate Commission ({inputs.affiliatePercent}%)</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(outputs.affiliateFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.surchargeFee > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Regulatory / Offsite Surcharge</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(outputs.surchargeFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.refundDragCost > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Refund Reserve ({inputs.refundRatePercent}%)</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(outputs.refundDragCost, currencySymbol)}
                    </span>
                  </div>
                )}

                {inputs.adSpendCpa > 0 && (
                  <div className="py-1.5 flex justify-between items-center">
                    <span className="font-normal">Target Ad Spend (CPA)</span>
                    <span className="text-rose-600 font-medium tabular-nums text-xs sm:text-sm">
                      -{formatCurrency(inputs.adSpendCpa, currencySymbol)}
                    </span>
                  </div>
                )}

                <div className="py-1.5 flex justify-between items-center text-slate-400">
                  <div>
                    <span className="font-normal text-slate-500">
                      {outputs.referralFee > 0 || outputs.affiliateFee > 0 ? 'Effective Platform Fee' : 'Effective Processing Fee'}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-light">
                      Effective % of revenue, including {formatCurrency(inputs.processingFeeFixed, currencySymbol)} fixed fee
                    </span>
                  </div>
                  <span className="tabular-nums font-normal text-slate-600 text-xs">
                    {formatPercent(outputs.effectiveTakeRatePercent)} ({formatCurrency(outputs.totalPlatformFees, currencySymbol)})
                  </span>
                </div>
              </div>

              {/* Big Focal Callout (Net Profit Display) */}
              <div className="mt-3.5 pt-3 border-t border-slate-200/70 text-center">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-0.5 font-sans">
                  Modeled Net Profit
                </div>
                <div className="flex items-baseline justify-center space-x-1.5">
                  <span className={`text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${
                    outputs.profitStatus === 'profitable' ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {outputs.netProfit >= 0 ? '+' : ''}{formatCurrency(outputs.netProfit, currencySymbol)}
                  </span>
                  <span className="text-xs font-normal text-slate-400">/ order</span>
                </div>
                <div className="text-[11px] text-slate-500 font-normal mt-0.5">
                  {formatPercent(outputs.netMarginPercent)} Margin • {formatMultiplier(outputs.breakEvenRoas)} BE ROAS
                </div>

                {/* Warm Orange CTA Button */}
                <button
                  onClick={handleCopyLink}
                  className="w-full mt-2.5 py-2 px-3 bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-medium rounded-lg shadow-xs transition-all flex items-center justify-center space-x-1.5 active:scale-95"
                >
                  <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Share This Scenario'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-2.5 pt-2 text-[10px] text-slate-400 text-center font-normal border-t border-slate-200/50 space-y-1">
              <div>Deterministic client-side calculation based on documented platform fee terms.</div>
              {(platformConfig as any)?.sourceUrl && (platformConfig as any)?.officialSource && (
                <div>
                  <a
                    href={(platformConfig as any).sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 underline transition-colors"
                  >
                    <span>Official Source: {(platformConfig as any).officialSource}</span>
                    <ArrowUpRight className="w-2.5 h-2.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMNS: Specialized Cockpit for Break-Even ROAS, or Platform Comparison Table */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            {isBreakEvenTool ? (
              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                  <div className="flex items-center space-x-2">
                    <div className="p-1 rounded-md bg-slate-900 text-white">
                      <Target className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 font-sans">Unit Economics & Ad Guardrails</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Real-time floor & contribution metrics</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    Guardrails Active
                  </span>
                </div>

                {/* 4 KPI Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5 py-2.5">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mb-0.5">
                      Contribution Margin
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                      {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {formatPercent(outputs.grossRevenue > 0 ? (outputs.grossProfitBeforeAds / outputs.grossRevenue) * 100 : 0)} of retail price
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mb-0.5">
                      Break-Even ROAS Floor
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                      {formatMultiplier(outputs.breakEvenRoas)}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      $0 net profit baseline
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mb-0.5">
                      Kill Point CPA
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                      {outputs.grossProfitBeforeAds > 0 ? (
                        formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)
                      ) : (
                        <span className="text-crimson-600 text-sm font-semibold">No viable CPA</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {outputs.grossProfitBeforeAds > 0
                        ? 'Max allowable ad cost per sale'
                        : `Loss pre-ads: -${formatCurrency(Math.abs(outputs.grossProfitBeforeAds), currencySymbol)}`}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mb-0.5">
                      POAS (Contribution Margin ÷ Ad Spend)
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                      {outputs.grossProfitBeforeAds <= 0 ? 'N/A' : (inputs.adSpendCpa > 0 ? (outputs.grossProfitBeforeAds / inputs.adSpendCpa).toFixed(2) + 'x' : 'N/A')}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 font-light">
                      {outputs.grossProfitBeforeAds <= 0
                        ? 'Negative pre-ad contribution'
                        : inputs.adSpendCpa > 0 && outputs.grossProfitBeforeAds >= inputs.adSpendCpa
                        ? '≥1.0x (Contribution exceeds ad spend)'
                        : '<1.0x (Ad spend exceeds contribution)'}
                    </div>
                  </div>
                </div>

                {/* Mini Unit Economics Waterfall Bar */}
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
                  <div className="flex justify-between items-center mb-1 text-xs font-medium text-slate-700">
                    <span>Per-Unit Dollar Allocation</span>
                    <span className="tabular-nums font-semibold text-slate-900">{formatCurrency(outputs.grossRevenue, currencySymbol)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden flex">
                    <div style={{ width: `${outputs.breakdown.cogsPercent}%` }} className="bg-slate-400" title="Product & Ship" />
                    <div style={{ width: `${outputs.breakdown.platformFeesPercent}%` }} className="bg-amber-400" title="Platform & Fees" />
                    <div style={{ width: `${outputs.breakdown.adSpendPercent}%` }} className="bg-rose-400" title="Ad CPA" />
                    <div style={{ width: `${Math.max(0, outputs.breakdown.netProfitPercent)}%` }} className="bg-emerald-500" title="Net Profit" />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> COGS ({outputs.breakdown.cogsPercent.toFixed(0)}%)</span>
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Fees ({outputs.breakdown.platformFeesPercent.toFixed(0)}%)</span>
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Ads ({outputs.breakdown.adSpendPercent.toFixed(0)}%)</span>
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Net ({outputs.breakdown.netProfitPercent.toFixed(0)}%)</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Header Row with Brand Logos */}
                <div className="grid grid-cols-3 gap-3 pb-2.5 border-b border-slate-200">
                  {competitors.map(c => (
                    <div key={c.name} className="flex items-center space-x-1.5">
                      <div className="p-1 rounded-md bg-slate-50 border border-slate-200/70">
                        {c.logo}
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-slate-800 font-sans">{c.name}</span>
                    </div>
                  ))}
                </div>

                {/* Rows with Horizontal Hairlines */}
                <div className="divide-y divide-slate-100">
                  {/* Row 1: Published Rate */}
                  <div className="py-2 grid grid-cols-3 gap-3 text-slate-500 font-light text-xs">
                    {competitors.map(c => (
                      <div key={c.name} className="tabular-nums">{c.rateDisplay}</div>
                    ))}
                  </div>

                  {/* Row 2: Estimated Fee Amount */}
                  <div className="py-2 grid grid-cols-3 gap-3 text-slate-500">
                    {competitors.map(c => (
                      <div key={c.name}>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-sans mb-0.5">Fees:</span>
                        <span className="text-slate-800 font-medium text-xs sm:text-sm tabular-nums">{formatCurrency(c.fee, currencySymbol)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Row 3: Net Profit on this platform */}
                  <div className="py-2 grid grid-cols-3 gap-3">
                    {competitors.map(c => (
                      <div key={c.name}>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-sans mb-0.5">Net Profit:</span>
                        <span className={`text-sm sm:text-base font-semibold tracking-tight tabular-nums ${c.net > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {formatCurrency(c.net, currencySymbol)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Row 4: Net Margin */}
                  <div className="py-2 grid grid-cols-3 gap-3 text-slate-600">
                    {competitors.map(c => {
                      const margin = (c.net / inputs.price) * 100;
                      return (
                        <div key={c.name}>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-sans mb-0.5">Margin:</span>
                          <span className="font-normal text-xs tabular-nums text-slate-700">{formatPercent(margin)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Options Row */}
            <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-normal text-slate-500 font-sans">
                Need custom fee overrides or discounts?
              </span>
              <button
                type="button"
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-xs"
              >
                {isAdvancedOpen ? 'Close Settings' : 'Custom Price & Fees'}
              </button>
            </div>

            {/* Expandable Custom Rates Panel */}
            {isAdvancedOpen && (
              <div className="mt-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-sm space-y-4 animate-fadeIn">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1 text-xs">Buyer Shipping Charged ({currencySymbol})</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={inputs.shippingCharged}
                      onChange={e => handleInputChange('shippingCharged', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 shadow-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-medium mb-1 text-xs">Coupon / Discount ({currencySymbol})</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={inputs.discount}
                      onChange={e => handleInputChange('discount', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 shadow-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1 text-xs">Return / Refund Allowance (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={inputs.refundRatePercent}
                      onChange={e => handleInputChange('refundRatePercent', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 shadow-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-medium mb-1 text-xs">Custom Referral Fee Override (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={inputs.referralFeePercent}
                      onChange={e => handleInputChange('referralFeePercent', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 shadow-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleResetToOfficial}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center space-x-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Official 2026 Rates</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM CARD FOOTER ("Share with Others [Share]") */}
        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-center space-x-2 text-xs text-slate-500 font-normal">
          <span>Share with Others</span>
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 font-medium hover:bg-slate-50 shadow-xs text-xs"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* 
        BREAK-EVEN TARGET ROAS CUSHION, SCALE SIMULATOR & AD VERDICT
        (High-demand power features for media buyers & founders)
      */}
      {isBreakEvenTool && (
        <BreakEvenAdvancedEngine
          inputs={inputs}
          outputs={outputs}
          currencySymbol={currencySymbol}
          onApplyPreset={handleApplyPresetInputs}
        />
      )}

      {/* 
        IMAGE 3 SECTION: 
        PHYSICAL RECEIPT IN WHITE DOCK & "SET IT UP ONCE IT RUNS ON ITS OWN"
      */}
      <ReceiptDock
        inputs={inputs}
        outputs={outputs}
        platformName={platformDisplayName}
        currencySymbol={currencySymbol}
      />

      {/* REVENUE ALLOCATION PROGRESS BAR */}
      <div className="max-w-6xl mx-auto my-6 sm:my-8">
        <StackedBreakdownBar outputs={outputs} currencySymbol={currencySymbol} />
      </div>

      {/* SCALING MATRIX TABLE */}
      <div className="max-w-6xl mx-auto my-6 sm:my-8">
        <SensitivityMatrixTable rows={sensitivityRows} currencySymbol={currencySymbol} />
      </div>

      {/* 
        EXPANDED CONVERSATIONAL SEO DEEP DIVE & METRIC DIFFS
        (Human, authentic, practical, authoritative guide for media buyers)
      */}
      {route.slug === 'break-even-roas-calculator' && (
        <BreakEvenSeoDeepDive
          price={inputs.price}
          cogs={inputs.cogs}
          shippingCost={inputs.shippingCost}
          cpa={inputs.adSpendCpa}
          breakEvenRoas={outputs.breakEvenRoas}
          grossProfitBeforeAds={outputs.grossProfitBeforeAds}
          currencySymbol={currencySymbol}
        />
      )}

      {/* 
        ROAS & AD PROFIT CALCULATOR DEDICATED SEO & METRIC DIFFS SECTION
        (Authentic, non-copied founder/media buyer deep dive & 2026 benchmarks)
      */}
      {route.slug === 'roas-calculator' && (
        <RoasCalculatorSeoSection
          price={inputs.price}
          cogs={inputs.cogs}
          shippingCost={inputs.shippingCost}
          processingFee={outputs.totalPlatformFees}
          cpa={inputs.adSpendCpa}
          breakEvenRoas={outputs.breakEvenRoas}
          grossProfitBeforeAds={outputs.grossProfitBeforeAds}
          netProfit={outputs.netProfit}
          netMarginPercent={outputs.netMarginPercent}
          currencySymbol={currencySymbol}
          outputs={outputs}
          inputs={inputs}
        />
      )}

      {/* MOBILE BOTTOM PROFIT BAR */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 p-3 shadow-lg flex items-center justify-between text-slate-900">
        <div>
          <div className="text-[10px] uppercase font-medium text-slate-400 font-sans">Net Profit</div>
          <div className={`text-base font-medium tabular-nums ${
            outputs.profitStatus === 'profitable' ? 'text-emerald-600' : 'text-rose-600'
          }`}>
            {outputs.netProfit >= 0 ? '+' : ''}{formatCurrency(outputs.netProfit, currencySymbol)} ({formatPercent(outputs.netMarginPercent)})
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] uppercase font-medium text-slate-400 font-sans">BE ROAS</div>
          <div className="text-base font-normal tabular-nums text-slate-800">
            {formatMultiplier(outputs.breakEvenRoas)}
          </div>
        </div>

        <button
          onClick={handleCopyLink}
          className="px-4 py-1.5 bg-[#F97316] text-white rounded-lg text-xs font-medium shadow-xs"
        >
          {copiedLink ? 'Copied' : 'Share'}
        </button>
      </div>
    </div>
  );
};
