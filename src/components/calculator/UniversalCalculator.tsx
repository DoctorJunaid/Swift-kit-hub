import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import platformFeesConfig from '../../config/platformFees2026.json';
import { CalculatorInputs, PlatformConfig } from '../../types/calculator';
import { calculateOrderMetrics, generateSensitivityMatrix, formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';
import { TikTokIcon, ShopifyIcon, EtsyIcon, StripeIcon, GumroadIcon, LemonSqueezyIcon, PayPalIcon } from '../brand/PlatformLogos';
import { ReceiptDock } from './ReceiptDock';
import { StackedBreakdownBar } from './StackedBreakdownBar';
import { SensitivityMatrixTable } from './SensitivityMatrixTable';
import { BreakEvenAdvancedEngine } from './BreakEvenAdvancedEngine';
import { BreakEvenSeoDeepDive } from './BreakEvenSeoDeepDive';
import { RoasCalculatorSeoSection } from './RoasCalculatorSeoSection';
import { StickyResultBar } from '../mobile/MobilePrimitives';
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

  // Clean baseline defaults without URL overrides
  const baselineDefaults: CalculatorInputs = useMemo(() => {
    const d = route.defaultInputs || {};
    const p = platformConfig;
    return {
      price: d.price ?? 49.99,
      shippingCharged: d.shippingCharged ?? 0,
      discount: d.discount ?? 0,
      cogs: d.cogs ?? 12.00,
      shippingCost: d.shippingCost ?? 5.00,
      referralFeePercent: p ? p.referralFeePercent : (d.referralFeePercent ?? 8.0),
      listingFeeFixed: p ? p.listingFeeFixed : (d.listingFeeFixed ?? 0),
      processingFeePercent: p ? p.processingFeePercent : (d.processingFeePercent ?? 2.9),
      processingFeeFixed: p ? p.processingFeeFixed : (d.processingFeeFixed ?? 0.30),
      affiliatePercent: p?.defaultAffiliatePercent ?? (d.affiliatePercent ?? 0),
      offsiteAdsPercent: p?.defaultOffsiteAdsPercent ?? (d.offsiteAdsPercent ?? 0),
      surchargePercent: d.surchargePercent ?? 0,
      refundRatePercent: d.refundRatePercent ?? 0,
      adSpendCpa: d.adSpendCpa ?? 10.00,
      additionalCostFixed: 0,
    };
  }, [route, platformConfig]);

  // Initial values merged from URL query or defaults
  const initialInputs: CalculatorInputs = useMemo(() => {
    let urlParams: URLSearchParams | null = null;
    if (typeof window !== 'undefined') {
      urlParams = new URLSearchParams(window.location.search);
    }

    const getParam = (key: string, fallback: number) => {
      if (!urlParams || !urlParams.has(key)) return fallback;
      const val = parseFloat(urlParams.get(key) || '');
      return isNaN(val) || !isFinite(val) || val < 0 ? fallback : val;
    };

    return {
      price: getParam('price', baselineDefaults.price),
      shippingCharged: getParam('ship_charge', baselineDefaults.shippingCharged),
      discount: getParam('discount', baselineDefaults.discount),
      cogs: getParam('cogs', baselineDefaults.cogs),
      shippingCost: getParam('ship_cost', baselineDefaults.shippingCost),
      referralFeePercent: getParam('ref_fee', baselineDefaults.referralFeePercent),
      listingFeeFixed: getParam('list_fee', baselineDefaults.listingFeeFixed),
      processingFeePercent: getParam('proc_fee', baselineDefaults.processingFeePercent),
      processingFeeFixed: getParam('proc_fixed', baselineDefaults.processingFeeFixed),
      affiliatePercent: getParam('affiliate', baselineDefaults.affiliatePercent),
      offsiteAdsPercent: getParam('offsite_ads', baselineDefaults.offsiteAdsPercent),
      surchargePercent: getParam('surcharge', baselineDefaults.surchargePercent),
      refundRatePercent: getParam('refund', baselineDefaults.refundRatePercent),
      adSpendCpa: getParam('cpa', baselineDefaults.adSpendCpa),
      additionalCostFixed: 0,
    };
  }, [baselineDefaults]);

  const toRawMap = (inp: CalculatorInputs): Record<keyof CalculatorInputs, string> => ({
    price: String(inp.price),
    shippingCharged: String(inp.shippingCharged),
    discount: String(inp.discount),
    cogs: String(inp.cogs),
    shippingCost: String(inp.shippingCost),
    referralFeePercent: String(inp.referralFeePercent),
    listingFeeFixed: String(inp.listingFeeFixed),
    processingFeePercent: String(inp.processingFeePercent),
    processingFeeFixed: String(inp.processingFeeFixed),
    affiliatePercent: String(inp.affiliatePercent),
    offsiteAdsPercent: String(inp.offsiteAdsPercent),
    surchargePercent: String(inp.surchargePercent),
    refundRatePercent: String(inp.refundRatePercent),
    adSpendCpa: String(inp.adSpendCpa),
    additionalCostFixed: String(inp.additionalCostFixed ?? 0),
  });

  const [inputs, setInputs] = useState<CalculatorInputs>(initialInputs);
  const [rawInputs, setRawInputs] = useState<Record<keyof CalculatorInputs, string>>(() => toRawMap(initialInputs));
  const [selectedPresetId, setSelectedPresetId] = useState<string>('default');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Sync state if initialInputs changes
  useEffect(() => {
    setInputs(initialInputs);
    setRawInputs(toRawMap(initialInputs));
  }, [initialInputs]);

  // Derived outputs
  const outputs = useMemo(() => calculateOrderMetrics(inputs), [inputs]);
  const sensitivityRows = useMemo(
    () => generateSensitivityMatrix(outputs.grossRevenue, outputs.grossProfitBeforeAds, outputs.breakEvenRoas),
    [outputs]
  );

  const isBreakEvenTool = route.slug === 'break-even-roas-calculator' || route.slug === 'roas-calculator' || route.slug === 'dropshipping-profit-calculator';

  const handleApplyPresetInputs = (presetInputs: Partial<CalculatorInputs>) => {
    setInputs(prev => {
      const next = { ...prev, ...presetInputs };
      setRawInputs(toRawMap(next));
      return next;
    });
  };

  // Track calculator usage with debounce (privacy-preserving: only tool slug is recorded, zero sensitive financial figures)
  useEffect(() => {
    debouncedTrackCalculation('calculator_used', {
      tool_slug: route.slug,
    });
  }, [route.slug]);

  // Handle Numeric / Slider Input Changes
  const handleInputChange = (field: keyof CalculatorInputs, value: number) => {
    const cleanVal = isNaN(value) || !isFinite(value) || value < 0 ? 0 : value;
    setInputs(prev => ({ ...prev, [field]: cleanVal }));
    setRawInputs(prev => ({ ...prev, [field]: String(cleanVal) }));
  };

  // Handle Controlled Text/Number Input Changes without forcing "0" mid-edit
  const handleRawInputChange = (field: keyof CalculatorInputs, rawValue: string) => {
    setRawInputs(prev => ({ ...prev, [field]: rawValue }));
    if (rawValue.trim() === '') {
      setInputs(prev => ({ ...prev, [field]: 0 }));
      return;
    }
    const parsed = Number(rawValue);
    if (!isNaN(parsed) && isFinite(parsed) && parsed >= 0) {
      setInputs(prev => ({ ...prev, [field]: parsed }));
    }
  };

  // On blur, reconcile against the actual DOM value (source of truth for what the user sees).
  // React's onChange is suppressed when the DOM value is assigned programmatically
  // (browser autofill, extensions, automation tools), which previously left the field
  // displaying one value while calculations used a stale one.
  const handleInputBlur = (field: keyof CalculatorInputs, domValue: string) => {
    const raw = domValue ?? '';
    const parsed = Number(raw);
    if (raw.trim() === '' || isNaN(parsed) || !isFinite(parsed) || parsed < 0) {
      setRawInputs(prev => ({ ...prev, [field]: String(inputs[field] ?? 0) }));
      return;
    }
    setRawInputs(prev => ({ ...prev, [field]: raw }));
    setInputs(prev => (prev[field] === parsed ? prev : { ...prev, [field]: parsed }));
  };

  // Reset to 2026 Official Rate
  const handleResetToOfficial = () => {
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (platformConfig) {
      setInputs(prev => {
        const next: CalculatorInputs = {
          ...prev,
          referralFeePercent: platformConfig.referralFeePercent,
          listingFeeFixed: platformConfig.listingFeeFixed,
          processingFeePercent: platformConfig.processingFeePercent,
          processingFeeFixed: platformConfig.processingFeeFixed,
          affiliatePercent: platformConfig.defaultAffiliatePercent || 0,
          offsiteAdsPercent: platformConfig.defaultOffsiteAdsPercent || 0,
          surchargePercent: 0,
        };
        setRawInputs(toRawMap(next));
        return next;
      });
      setSelectedPresetId('default');
      trackEvent('preset_switched', { tool_slug: route.slug, preset_name: 'official_reset' });
    } else {
      setInputs(baselineDefaults);
      setRawInputs(toRawMap(baselineDefaults));
    }
  };

  // Select Alt Preset
  const handleSelectPreset = (preset: any) => {
    setSelectedPresetId(preset.id);
    setInputs(prev => {
      const next: CalculatorInputs = {
        ...prev,
        referralFeePercent: preset.referralFeePercent ?? prev.referralFeePercent,
        processingFeePercent: preset.processingFeePercent ?? prev.processingFeePercent,
        processingFeeFixed: preset.processingFeeFixed ?? prev.processingFeeFixed,
      };
      setRawInputs(toRawMap(next));
      return next;
    });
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
    const maxCpaText = outputs.grossProfitBeforeAds > 0
      ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)
      : `No viable CPA (pre-ad contribution: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)})`;
    const summary = `📊 E-Commerce Profit & ROAS Breakdown (${route.targetKeyword})
Price: ${formatCurrency(inputs.price, currencySymbol)} | Landed Cost: ${formatCurrency(inputs.cogs + inputs.shippingCost, currencySymbol)} | Ad CPA: ${formatCurrency(inputs.adSpendCpa, currencySymbol)}
Net Profit: ${formatCurrency(outputs.netProfit, currencySymbol)} (${formatPercent(outputs.netMarginPercent)})
Break-Even ROAS: ${formatMultiplier(outputs.breakEvenRoas)} | Max Allowable CPA: ${maxCpaText}
Platform Fees (Effective): ${formatCurrency(outputs.totalPlatformFees, currencySymbol)} (${formatPercent(outputs.effectiveTakeRatePercent)})`;

    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);

    trackEvent('scenario_shared', { tool_slug: route.slug, share_type: 'summary' });
  };

  const platformDisplayName = platformConfig?.name || route.targetKeyword;
  const landedTotal = inputs.cogs + inputs.shippingCost;

  // Dynamic competitor platforms: active platform is never compared to itself
  const competitors = useMemo(() => {
    const allPlatforms = [
      {
        id: 'shopify_us',
        name: 'Shopify',
        logo: <ShopifyIcon className="w-5 h-5 text-emerald-600" />,
        rateDisplay: '2.9% + $0.30',
        fee: (inputs.price * 0.029) + 0.30,
        net: inputs.price - ((inputs.price * 0.029) + 0.30) - landedTotal - inputs.adSpendCpa,
        slug: 'shopify-fee-calculator'
      },
      {
        id: 'tiktok_us',
        name: 'TikTok Shop',
        logo: <TikTokIcon className="w-5 h-5 text-slate-900" />,
        rateDisplay: '8.0% Standard',
        fee: inputs.price * 0.08,
        net: inputs.price - (inputs.price * 0.08) - landedTotal - inputs.adSpendCpa,
        slug: 'tiktok-shop-fee-calculator-us'
      },
      {
        id: 'etsy_us',
        name: 'Etsy',
        logo: <EtsyIcon className="w-5 h-5 text-orange-600" />,
        rateDisplay: '6.5% + 3% + $0.45',
        fee: 0.20 + (inputs.price * 0.065) + (inputs.price * 0.03) + 0.25,
        net: inputs.price - (0.20 + (inputs.price * 0.065) + (inputs.price * 0.03) + 0.25) - landedTotal - inputs.adSpendCpa,
        slug: 'etsy-fee-calculator'
      },
      {
        id: 'stripe_us',
        name: 'Stripe',
        logo: <StripeIcon className="w-5 h-5 text-slate-800" />,
        rateDisplay: '2.9% + $0.30',
        fee: (inputs.price * 0.029) + 0.30,
        net: inputs.price - ((inputs.price * 0.029) + 0.30) - landedTotal - inputs.adSpendCpa,
        slug: 'stripe-fee-calculator'
      },
      {
        id: 'paypal_us',
        name: 'PayPal',
        logo: <PayPalIcon className="w-5 h-5 text-blue-600" />,
        rateDisplay: '3.49% + $0.49',
        fee: (inputs.price * 0.0349) + 0.49,
        net: inputs.price - ((inputs.price * 0.0349) + 0.49) - landedTotal - inputs.adSpendCpa,
        slug: 'paypal-fee-calculator'
      },
      {
        id: 'lemon_squeezy',
        name: 'Lemon Squeezy',
        logo: <LemonSqueezyIcon className="w-5 h-5 text-amber-600" />,
        rateDisplay: '5.0% + $0.50',
        fee: (inputs.price * 0.05) + 0.50,
        net: inputs.price - ((inputs.price * 0.05) + 0.50) - landedTotal - inputs.adSpendCpa,
        slug: 'lemon-squeezy-vs-gumroad-calculator'
      },
      {
        id: 'gumroad',
        name: 'Gumroad',
        logo: <GumroadIcon className="w-5 h-5 text-pink-600" />,
        rateDisplay: '10.0% Flat',
        fee: (inputs.price * 0.10) + 0.50,
        net: inputs.price - ((inputs.price * 0.10) + 0.50) - landedTotal - inputs.adSpendCpa,
        slug: 'lemon-squeezy-vs-gumroad-calculator'
      }
    ];

    const filtered = allPlatforms.filter(p => p.id !== route.platformKey && p.slug !== route.slug);
    return filtered.slice(0, 3);
  }, [inputs.price, landedTotal, inputs.adSpendCpa, route.platformKey, route.slug]);

  return (
    <div className="relative">
      {/* MASTER CALCULATOR CARD (Clean, Thin Poppins Typography & Generous Spaceship-Style Spacing) */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-[var(--shadow-card)] max-w-6xl mx-auto">
        
        {/* TOP INPUT BAR (Clean 4-Column Layout with Large Readable Inputs) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pb-6 border-b border-slate-100">
          {/* Input 1: Retail Price */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 font-sans">
              Retail Price
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-light text-base">
                {currencySymbol}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={rawInputs.price}
                onChange={e => handleRawInputChange('price', e.target.value)}
                onInput={e => handleRawInputChange('price', e.currentTarget.value)}
                onBlur={e => handleInputBlur('price', e.currentTarget.value)}
                onWheel={e => e.currentTarget.blur()}
                className="w-full min-h-[48px] pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-base sm:text-lg font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FFC21A] focus:border-[#FFC21A] tabular-nums transition-colors"
              />
            </div>
          </div>

          {/* Input 2: Product Sourcing Cost */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 font-sans">
              Product Sourcing (COGS)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-light text-base">
                {currencySymbol}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={rawInputs.cogs}
                onChange={e => handleRawInputChange('cogs', e.target.value)}
                onInput={e => handleRawInputChange('cogs', e.currentTarget.value)}
                onBlur={e => handleInputBlur('cogs', e.currentTarget.value)}
                onWheel={e => e.currentTarget.blur()}
                className="w-full min-h-[48px] pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-base sm:text-lg font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FFC21A] focus:border-[#FFC21A] tabular-nums transition-colors"
              />
            </div>
          </div>

          {/* Input 3: Shipping & Fulfillment */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 font-sans">
              Shipping & Packaging
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-light text-base">
                {currencySymbol}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={rawInputs.shippingCost}
                onChange={e => handleRawInputChange('shippingCost', e.target.value)}
                onInput={e => handleRawInputChange('shippingCost', e.currentTarget.value)}
                onBlur={e => handleInputBlur('shippingCost', e.currentTarget.value)}
                onWheel={e => e.currentTarget.blur()}
                className="w-full min-h-[48px] pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-base sm:text-lg font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FFC21A] focus:border-[#FFC21A] tabular-nums transition-colors"
              />
            </div>
          </div>

          {/* Input 4: Target Ad Spend (CPA) with Sleek Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs sm:text-sm font-medium text-slate-700 font-sans">
                Ad Spend / CPA
              </label>
              <span className="text-base sm:text-lg font-semibold text-slate-900 tabular-nums">
                {formatCurrency(inputs.adSpendCpa, currencySymbol)}
              </span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="0"
                max={Math.max(60, Math.round(inputs.price * 0.8))}
                step="0.5"
                value={inputs.adSpendCpa}
                onChange={e => handleInputChange('adSpendCpa', parseFloat(e.target.value) || 0)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#111113]"
              />
            </div>
          </div>
        </div>

        {/* 
          MAIN COMPARISON & PROFIT DISPLAY 
          (Spacious 2-Pane Split: Clean, Thin, Elegant) 
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
          
          {/* LEFT HERO CARD (Highlighted Winner / Platform Net Profit) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 flex flex-col justify-between">
            <div>
              {/* Header with Platform Name & Preset Dropdown */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-sm sm:text-base font-semibold text-slate-900 font-sans">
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
                      className="text-xs font-normal text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer"
                    >
                      {platformConfig.altPresets.map(p => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="text-xs font-normal text-slate-600 tabular-nums bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {inputs.referralFeePercent}% Rate
                  </span>
                )}
              </div>

              {/* Sub-header Columns */}
              <div className="flex justify-between text-xs font-medium text-slate-400 uppercase tracking-wider pt-3 pb-1">
                <span>Fee / Cost Item</span>
                <span>Deduction</span>
              </div>

              {/* Table Rows with Hairlines — 100% Transparent Reconciled Math */}
              <div className="divide-y divide-slate-200/60 text-xs sm:text-sm text-slate-600 font-sans">
                <div className="py-2 flex justify-between items-center">
                  <span className="font-normal text-slate-700">Gross Retail Revenue</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    +{formatCurrency(outputs.grossRevenue, currencySymbol)}
                  </span>
                </div>

                <div className="py-2 flex justify-between items-center">
                  <span className="font-normal text-slate-700">Product Sourcing (COGS)</span>
                  <span className="text-rose-600 font-medium tabular-nums">
                    -{formatCurrency(inputs.cogs, currencySymbol)}
                  </span>
                </div>

                {inputs.shippingCost > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Shipping & Fulfillment</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(inputs.shippingCost, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.referralFee > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Marketplace Referral ({inputs.referralFeePercent}%)</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(outputs.referralFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.processingFee > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Payment Processing ({inputs.processingFeePercent}% + {formatCurrency(inputs.processingFeeFixed, currencySymbol)})</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(outputs.processingFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.affiliateFee > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Affiliate Commission ({inputs.affiliatePercent}%)</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(outputs.affiliateFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.surchargeFee > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Regulatory / Offsite Surcharge</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(outputs.surchargeFee, currencySymbol)}
                    </span>
                  </div>
                )}

                {outputs.refundDragCost > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Refund Reserve ({inputs.refundRatePercent}%)</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(outputs.refundDragCost, currencySymbol)}
                    </span>
                  </div>
                )}

                {inputs.adSpendCpa > 0 && (
                  <div className="py-2 flex justify-between items-center">
                    <span className="font-normal text-slate-700">Target Ad Spend (CPA)</span>
                    <span className="text-rose-600 font-medium tabular-nums">
                      -{formatCurrency(inputs.adSpendCpa, currencySymbol)}
                    </span>
                  </div>
                )}

                <div className="py-2 flex justify-between items-center text-slate-400">
                  <div>
                    <span className="font-normal text-slate-600">
                      {outputs.referralFee > 0 || outputs.affiliateFee > 0 ? 'Effective Platform Fee' : 'Effective Processing Fee'}
                    </span>
                    <span className="text-xs text-slate-400 block font-light">
                      Effective % of revenue, including {formatCurrency(inputs.processingFeeFixed, currencySymbol)} fixed fee
                    </span>
                  </div>
                  <span className="tabular-nums font-normal text-slate-700 text-xs sm:text-sm">
                    {formatPercent(outputs.effectiveTakeRatePercent)} ({formatCurrency(outputs.totalPlatformFees, currencySymbol)})
                  </span>
                </div>
              </div>

              {/* Big Focal Callout (Net Profit Display) */}
              <div className="mt-5 pt-4 border-t border-slate-200/80 text-center">
                <div className="text-xs uppercase tracking-wider text-slate-400 font-medium mb-1 font-sans">
                  Modeled Net Profit
                </div>
                <div className="flex items-baseline justify-center space-x-2">
                  <span className={`text-3xl sm:text-4xl font-normal sm:font-medium tracking-tight tabular-nums ${
                    outputs.profitStatus === 'profitable' ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {outputs.netProfit >= 0 ? '+' : ''}{formatCurrency(outputs.netProfit, currencySymbol)}
                  </span>
                  <span className="text-sm font-light text-slate-400">/ order</span>
                </div>
                <div className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
                  {formatPercent(outputs.netMarginPercent)} Margin / {formatMultiplier(outputs.breakEvenRoas)} BE ROAS
                </div>

                {/* Brand Yellow CTA Button */}
                <button
                  onClick={handleCopyLink}
                  className="w-full mt-4 py-3.5 px-4 bg-[#FFC21A] hover:bg-[#FFB300] text-[#111113] text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 active:scale-95 cursor-pointer font-sans"
                >
                  <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Share This Scenario'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 text-xs text-slate-400 text-center font-normal border-t border-slate-200/60 space-y-1.5">
              <div>Deterministic client-side calculation based on documented platform fee terms.</div>
              {(platformConfig as any)?.officialSource && (
                <div className="text-xs text-slate-400 font-mono">
                  Verified reference: {(platformConfig as any).officialSource}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMNS: Specialized Cockpit for Break-Even ROAS, or Platform Comparison Table */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            {isBreakEvenTool ? (
              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 rounded-lg bg-[#111113] text-[#FFC21A] shadow-xs">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-sm sm:text-base font-semibold text-slate-900 font-sans">Unit Economics & Ad Guardrails</span>
                      <span className="text-xs text-slate-400 block font-normal">Real-time floor & contribution metrics</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#111113] text-[#FFC21A] shadow-xs">
                    Guardrails Active
                  </span>
                </div>

                {/* 4 KPI Cards Grid (Spacious, Clear, Confident Numbers) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 py-4">
                  <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">
                      Contribution Margin
                    </div>
                    <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
                      {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-normal">
                      {formatPercent(outputs.grossRevenue > 0 ? (outputs.grossProfitBeforeAds / outputs.grossRevenue) * 100 : 0)} of retail price
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">
                      Break-Even ROAS Floor
                    </div>
                    <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
                      {formatMultiplier(outputs.breakEvenRoas)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-normal">
                      {outputs.breakEvenRoas !== null ? '$0 net profit baseline' : 'Undefined (pre-ad contribution ≤ $0)'}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">
                      Kill Point CPA
                    </div>
                    <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
                      {outputs.grossProfitBeforeAds > 0 ? (
                        formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)
                      ) : (
                        <span className="text-crimson-600 text-base font-semibold">No viable CPA</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-normal">
                      {outputs.grossProfitBeforeAds > 0
                        ? 'Max allowable ad cost per sale'
                        : `Pre-ad contribution: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}`}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">
                      Current POAS (Contribution / Ads)
                    </div>
                    <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
                      {formatMultiplier(outputs.currentPoas)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-light">
                      {outputs.currentPoas === null
                        ? 'Enter Ad CPA > $0 to calculate'
                        : outputs.grossProfitBeforeAds <= 0
                        ? 'Negative/zero pre-ad contribution'
                        : outputs.currentPoas >= 1.0
                        ? '≥1.0x (Contribution exceeds ad spend)'
                        : '<1.0x (Ad spend exceeds contribution)'}
                    </div>
                  </div>
                </div>

                {/* Mini Unit Economics Waterfall Bar (With Rectangular Swatches, Zero Cheap Dots) */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-600 shadow-2xs">
                  <div className="flex justify-between items-center mb-2 text-xs font-medium text-slate-700">
                    <span>Per-Unit Dollar Allocation</span>
                    <span className="tabular-nums font-semibold text-slate-900">{formatCurrency(outputs.grossRevenue, currencySymbol)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden flex">
                    <div style={{ width: `${outputs.breakdown.cogsPercent}%` }} className="bg-slate-400" title="Product & Ship" />
                    <div style={{ width: `${outputs.breakdown.platformFeesPercent}%` }} className="bg-amber-400" title="Platform & Fees" />
                    <div style={{ width: `${outputs.breakdown.adSpendPercent}%` }} className="bg-rose-400" title="Ad CPA" />
                    <div style={{ width: `${Math.max(0, outputs.breakdown.netProfitPercent)}%` }} className="bg-emerald-500" title="Net Profit" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-y-1.5 text-xs text-slate-500 mt-2.5">
                    <span className="flex items-center gap-1.5"><span className="w-3.5 h-1.5 rounded-xs bg-slate-400" /> COGS ({outputs.breakdown.cogsPercent.toFixed(0)}%)</span>
                    <span className="flex items-center gap-1.5"><span className="w-3.5 h-1.5 rounded-xs bg-amber-400" /> Fees ({outputs.breakdown.platformFeesPercent.toFixed(0)}%)</span>
                    <span className="flex items-center gap-1.5"><span className="w-3.5 h-1.5 rounded-xs bg-rose-400" /> Ads ({outputs.breakdown.adSpendPercent.toFixed(0)}%)</span>
                    <span className="flex items-center gap-1.5"><span className="w-3.5 h-1.5 rounded-xs bg-emerald-500" /> Net ({outputs.breakdown.netProfitPercent.toFixed(0)}%)</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Header Row with Brand Logos & Links */}
                <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-200">
                  {competitors.map(c => (
                    <a
                      key={c.name}
                      href={`/${c.slug}`}
                      className="flex items-center space-x-2 group hover:opacity-85 transition-opacity"
                      title={`Open ${c.name} Fee Calculator`}
                    >
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200 group-hover:border-[#FFC21A] transition-colors shrink-0 shadow-2xs">
                        {c.logo}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 font-sans group-hover:underline truncate">{c.name}</span>
                    </a>
                  ))}
                </div>

                {/* Rows with Horizontal Hairlines */}
                <div className="divide-y divide-slate-100">
                  {/* Row 1: Published Rate */}
                  <div className="py-2.5 grid grid-cols-3 gap-4 text-slate-500 font-normal text-xs sm:text-sm">
                    {competitors.map(c => (
                      <div key={c.name} className="tabular-nums">{c.rateDisplay}</div>
                    ))}
                  </div>

                  {/* Row 2: Estimated Fee Amount */}
                  <div className="py-2.5 grid grid-cols-3 gap-4 text-slate-500">
                    {competitors.map(c => (
                      <div key={c.name}>
                        <span className="text-xs uppercase tracking-wider text-slate-400 block font-sans mb-0.5">Fees:</span>
                        <span className="text-slate-800 font-medium text-sm sm:text-base tabular-nums">{formatCurrency(c.fee, currencySymbol)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Row 3: Net Profit on this platform */}
                  <div className="py-2.5 grid grid-cols-3 gap-4">
                    {competitors.map(c => (
                      <div key={c.name}>
                        <span className="text-xs uppercase tracking-wider text-slate-400 block font-sans mb-0.5">Net Profit:</span>
                        <span className={`text-base sm:text-lg font-semibold tracking-tight tabular-nums ${c.net > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {formatCurrency(c.net, currencySymbol)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Row 4: Net Margin */}
                  <div className="py-2.5 grid grid-cols-3 gap-4 text-slate-600">
                    {competitors.map(c => {
                      const margin = (c.net / inputs.price) * 100;
                      return (
                        <div key={c.name}>
                          <span className="text-xs uppercase tracking-wider text-slate-400 block font-sans mb-0.5">Margin:</span>
                          <span className="font-normal text-sm tabular-nums text-slate-700">{formatPercent(margin)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Options Row */}
            <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-normal text-slate-500 font-sans">
                Need custom fee overrides or discounts?
              </span>
              <button
                type="button"
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {isAdvancedOpen ? 'Close Settings' : 'Custom Price & Fees'}
              </button>
            </div>

            {/* Expandable Custom Rates Panel */}
            {isAdvancedOpen && (
              <div className="mt-4 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 text-sm space-y-4 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1.5 text-xs sm:text-sm">Buyer Shipping Charged ({currencySymbol})</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={rawInputs.shippingCharged}
                      onChange={e => handleRawInputChange('shippingCharged', e.target.value)}
                      onInput={e => handleRawInputChange('shippingCharged', e.currentTarget.value)}
                      onBlur={e => handleInputBlur('shippingCharged', e.currentTarget.value)}
                      onWheel={e => e.currentTarget.blur()}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1.5 text-xs sm:text-sm">Coupon / Discount ({currencySymbol})</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={rawInputs.discount}
                      onChange={e => handleRawInputChange('discount', e.target.value)}
                      onInput={e => handleRawInputChange('discount', e.currentTarget.value)}
                      onBlur={e => handleInputBlur('discount', e.currentTarget.value)}
                      onWheel={e => e.currentTarget.blur()}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1.5 text-xs sm:text-sm">Return / Refund Allowance (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={rawInputs.refundRatePercent}
                      onChange={e => handleRawInputChange('refundRatePercent', e.target.value)}
                      onInput={e => handleRawInputChange('refundRatePercent', e.currentTarget.value)}
                      onBlur={e => handleInputBlur('refundRatePercent', e.currentTarget.value)}
                      onWheel={e => e.currentTarget.blur()}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1.5 text-xs sm:text-sm">Custom Referral Fee Override (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={rawInputs.referralFeePercent}
                      onChange={e => handleRawInputChange('referralFeePercent', e.target.value)}
                      onInput={e => handleRawInputChange('referralFeePercent', e.currentTarget.value)}
                      onBlur={e => handleInputBlur('referralFeePercent', e.currentTarget.value)}
                      onWheel={e => e.currentTarget.blur()}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-normal tabular-nums text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleResetToOfficial}
                    className="text-xs sm:text-sm font-mono font-bold text-slate-700 hover:text-slate-950 flex items-center space-x-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset to Official 2026 Rates</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM CARD FOOTER ("Share with Others [Share]") */}
        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-center space-x-2 text-xs sm:text-sm text-slate-500 font-normal">
          <span>Share with Others</span>
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-50 shadow-2xs text-xs sm:text-sm cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-slate-400" />}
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

      {/* MOBILE STICKY RESULT BAR + BREAKDOWN SHEET */}
      <StickyResultBar
        primaryLabel="NET PROFIT"
        primaryValue={`${outputs.netProfit >= 0 ? '+' : ''}${formatCurrency(outputs.netProfit, currencySymbol)}`}
        statusLabel={`${formatPercent(outputs.netMarginPercent)} margin`}
        statusTone={outputs.profitStatus === 'profitable' ? 'healthy' : 'loss'}
        secondaryLabel="BE ROAS"
        secondaryValue={formatMultiplier(outputs.breakEvenRoas)}
        onCopySummary={handleCopySummary}
        onShareLink={handleCopyLink}
        onReset={handleResetToOfficial}
        breakdownRows={[
          {
            label: 'Gross Retail Revenue',
            value: `+${formatCurrency(outputs.grossRevenue, currencySymbol)}`,
          },
          {
            label: 'Product Sourcing (COGS)',
            value: `-${formatCurrency(inputs.cogs, currencySymbol)}`,
          },
          {
            label: 'Shipping & Packaging',
            value: `-${formatCurrency(inputs.shippingCost, currencySymbol)}`,
          },
          {
            label: `Platform & Payment Fees (${formatPercent(outputs.effectiveTakeRatePercent)})`,
            value: `-${formatCurrency(outputs.totalPlatformFees, currencySymbol)}`,
          },
          {
            label: 'Target Ad Spend (CPA)',
            value: `-${formatCurrency(inputs.adSpendCpa, currencySymbol)}`,
          },
          {
            label: 'Max Allowable CPA (Kill Point)',
            value:
              outputs.grossProfitBeforeAds > 0
                ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)
                : 'No viable CPA',
          },
          {
            label: 'Net Profit Per Order',
            value: `${outputs.netProfit >= 0 ? '+' : ''}${formatCurrency(outputs.netProfit, currencySymbol)} (${formatPercent(outputs.netMarginPercent)})`,
            highlight: true,
          },
        ]}
      />
    </div>
  );
};
