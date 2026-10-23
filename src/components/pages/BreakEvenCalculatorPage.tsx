import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import { BreakEvenSeoDeepDive } from '../calculator/BreakEvenSeoDeepDive';
import { BreakEvenAdvancedEngine } from '../calculator/BreakEvenAdvancedEngine';
import {
  calculateOrderMetrics,
  generateSensitivityMatrix,
  calculateTargetProfitMetrics,
  formatCurrency,
  formatPercent,
  formatMultiplier,
  round2
} from '../../utils/calculatorMath';
import {
  Copy,
  Check,
  RotateCcw,
  ArrowRight,
  TrendingUp,
  Target,
  ShieldCheck,
  Layers,
  ChevronDown,
  Sparkles,
  Scale,
  DollarSign,
  AlertOctagon,
  Percent
} from 'lucide-react';

interface BreakEvenCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol: string;
}

interface BreakEvenPreset {
  id: string;
  name: string;
  price: number;
  cogs: number;
  shipping: number;
  packaging: number;
  processingPercent: number;
  processingFixed: number;
  referralPercent: number;
  refundRate: number;
}

const BREAK_EVEN_PRESETS: BreakEvenPreset[] = [
  {
    id: 'dtc-standard',
    name: 'High-Margin DTC',
    price: 65.00,
    cogs: 13.00,
    shipping: 5.00,
    packaging: 1.50,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 2.0
  },
  {
    id: 'beauty-skincare',
    name: 'Beauty & Skincare',
    price: 54.00,
    cogs: 9.50,
    shipping: 4.80,
    packaging: 1.20,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 2.5
  },
  {
    id: 'apparel-fashion',
    name: 'Apparel & Fashion',
    price: 75.00,
    cogs: 21.00,
    shipping: 6.50,
    packaging: 1.50,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 15.0
  },
  {
    id: 'tiktok-shop-us',
    name: 'TikTok Shop US',
    price: 45.00,
    cogs: 12.00,
    shipping: 4.50,
    packaging: 1.00,
    processingPercent: 0,
    processingFixed: 0,
    referralPercent: 8.0,
    refundRate: 3.0
  },
  {
    id: 'electronics-tech',
    name: 'Consumer Electronics',
    price: 129.00,
    cogs: 58.00,
    shipping: 8.50,
    packaging: 2.50,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 5.0
  }
];

export const BreakEvenCalculatorPage: React.FC<BreakEvenCalculatorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const [activePreset, setActivePreset] = useState<string>('dtc-standard');

  // Core Inputs
  const defaultInputs = route.defaultInputs || {};
  const [rawPrice, setRawPrice] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('price');
      if (p) return p;
    }
    return (defaultInputs.price ?? 49.99).toString();
  });

  const [rawCogs, setRawCogs] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('cogs');
      if (p) return p;
    }
    return (defaultInputs.cogs ?? 12.00).toString();
  });

  const [rawShipping, setRawShipping] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const url = new URLSearchParams(window.location.search);
      const ship = url.get('shipping') || url.get('ship');
      if (ship) return ship;
    }
    return (defaultInputs.shippingCost ?? 5.00).toString();
  });

  const [rawPackaging, setRawPackaging] = useState<string>('1.50');

  const [rawProcessingPercent, setRawProcessingPercent] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('processingPct');
      if (p) return p;
    }
    return (defaultInputs.processingFeePercent ?? 2.9).toString();
  });

  const [rawProcessingFixed, setRawProcessingFixed] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('processingFixed');
      if (p) return p;
    }
    return (defaultInputs.processingFeeFixed ?? 0.30).toString();
  });

  const [rawReferralPercent, setRawReferralPercent] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('referralPct');
      if (p) return p;
    }
    return (defaultInputs.referralFeePercent ?? 0.0).toString();
  });

  const [rawRefundRate, setRawRefundRate] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('refundRate');
      if (p) return p;
    }
    return (defaultInputs.refundRatePercent ?? 2.0).toString();
  });

  // Optional target cushion
  const [showAdvancedSettings, setShowAdvancedSettings] = useState<boolean>(false);
  const [rawTargetMargin, setRawTargetMargin] = useState<string>('20.0');

  // UI state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedRule, setCopiedRule] = useState<boolean>(false);

  // Sync URL search parameters
  const updateUrlParam = (key: string, value: string) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (value) {
        url.searchParams.set(key, value);
      } else {
        url.searchParams.delete(key);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Preset Applier
  const handleApplyPreset = (preset: BreakEvenPreset) => {
    setActivePreset(preset.id);
    setRawPrice(preset.price.toFixed(2));
    setRawCogs(preset.cogs.toFixed(2));
    setRawShipping(preset.shipping.toFixed(2));
    setRawPackaging(preset.packaging.toFixed(2));
    setRawProcessingPercent(preset.processingPercent.toString());
    setRawProcessingFixed(preset.processingFixed.toFixed(2));
    setRawReferralPercent(preset.referralPercent.toString());
    setRawRefundRate(preset.refundRate.toString());

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('price', preset.price.toFixed(2));
      url.searchParams.set('cogs', preset.cogs.toFixed(2));
      url.searchParams.set('shipping', preset.shipping.toFixed(2));
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Reset to defaults
  const handleReset = () => {
    handleApplyPreset(BREAK_EVEN_PRESETS[0]);
    setShowAdvancedSettings(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Numerical inputs
  const numPrice = Math.max(0, parseFloat(rawPrice) || 0);
  const numCogs = Math.max(0, parseFloat(rawCogs) || 0);
  const numShipping = Math.max(0, parseFloat(rawShipping) || 0);
  const numPackaging = showAdvancedSettings ? Math.max(0, parseFloat(rawPackaging) || 0) : 0;
  const numProcessingPercent = Math.max(0, parseFloat(rawProcessingPercent) || 0);
  const numProcessingFixed = Math.max(0, parseFloat(rawProcessingFixed) || 0);
  const numReferralPercent = Math.max(0, parseFloat(rawReferralPercent) || 0);
  const numRefundRate = Math.max(0, Math.min(100, parseFloat(rawRefundRate) || 0));
  const numTargetMargin = Math.max(0, Math.min(99, parseFloat(rawTargetMargin) || 0));

  // Combined total fulfillment cost
  const effectiveFulfillmentCost = numShipping + numPackaging;

  // Real-time calculation outputs via standard math engine
  const outputs = useMemo(() => {
    return calculateOrderMetrics({
      price: numPrice,
      shippingCharged: 0,
      discount: 0,
      cogs: numCogs,
      shippingCost: effectiveFulfillmentCost,
      referralFeePercent: numReferralPercent,
      listingFeeFixed: 0,
      processingFeePercent: numProcessingPercent,
      processingFeeFixed: numProcessingFixed,
      affiliatePercent: 0,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: numRefundRate,
      adSpendCpa: 0, // In Break-Even calculation, CPA is 0 to isolate pure Pre-Ad Contribution
      additionalCostFixed: 0
    });
  }, [
    numPrice,
    numCogs,
    effectiveFulfillmentCost,
    numReferralPercent,
    numProcessingPercent,
    numProcessingFixed,
    numRefundRate
  ]);

  // Derived Target ROAS based on target cushion
  const targetCushionOutputs = useMemo(() => {
    return calculateTargetProfitMetrics(
      numPrice,
      outputs.rawGrossProfitBeforeAds,
      numTargetMargin
    );
  }, [numPrice, outputs.rawGrossProfitBeforeAds, numTargetMargin]);

  // 5-Tier Stop-Loss Sensitivity Matrix
  const sensitivityMatrix = useMemo(() => {
    return generateSensitivityMatrix(numPrice, outputs.rawGrossProfitBeforeAds);
  }, [numPrice, outputs.rawGrossProfitBeforeAds]);

  // Stop-Loss Rule Snippet
  const stopLossRuleText = useMemo(() => {
    const floor = outputs.breakEvenRoas !== null ? outputs.breakEvenRoas.toFixed(2) : 'N/A';
    const killCpa = outputs.grossProfitBeforeAds > 0 ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol) : '$0.00';
    return `IF 3-Day Trailing ROAS < ${floor}x AND Spend > ${killCpa} THEN PAUSE AD SET`;
  }, [outputs.breakEvenRoas, outputs.grossProfitBeforeAds, currencySymbol]);

  // Copy Summary
  const handleCopySummary = () => {
    const lines = [
      `🎯 Break-Even ROAS Floor Analysis (${route.h1})`,
      `• Selling Price: ${formatCurrency(numPrice, currencySymbol)}`,
      `• Landed COGS: ${formatCurrency(numCogs, currencySymbol)}`,
      `• Shipping & Packaging: ${formatCurrency(effectiveFulfillmentCost, currencySymbol)}`,
      `• Payment Processing: ${formatCurrency(outputs.processingFee, currencySymbol)} (${numProcessingPercent}% + ${formatCurrency(numProcessingFixed, currencySymbol)})`,
      `• Pre-Ad Contribution: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} (${numPrice > 0 ? ((outputs.grossProfitBeforeAds / numPrice) * 100).toFixed(1) : 0}%)`,
      `• Break-Even ROAS Floor: ${outputs.breakEvenRoas !== null ? `${outputs.breakEvenRoas.toFixed(2)}x` : 'N/A'}`,
      `• Kill-Point Max CPA: ${outputs.grossProfitBeforeAds > 0 ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol) : 'No viable CPA'}`,
      `• Automated Stop-Loss Rule: ${stopLossRuleText}`,
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  // Copy Rule
  const handleCopyRule = () => {
    navigator.clipboard.writeText(stopLossRuleText);
    setCopiedRule(true);
    setTimeout(() => setCopiedRule(false), 2000);
  };

  // Revenue Breakdown Percentages for Stacked Bar
  const revenueDenominator = Math.max(0.01, numPrice);
  const cogsPct = Math.min(100, (numCogs / revenueDenominator) * 100);
  const fulfillmentPct = Math.min(100, (effectiveFulfillmentCost / revenueDenominator) * 100);
  const feesPct = Math.min(100, (outputs.totalPlatformFees / revenueDenominator) * 100);
  const refundPct = Math.min(100, (outputs.refundDragCost / revenueDenominator) * 100);
  const contributionPct = outputs.grossProfitBeforeAds > 0 ? Math.min(100, (outputs.grossProfitBeforeAds / revenueDenominator) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* 1. Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Marketing & Advertising Calculators', path: '/category/marketing-advertising-calculators' },
          { label: route.targetKeyword || route.h1 }
        ]}
      />

      {/* 2. Top Header & Presets Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
        <div>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 font-sans">
            {route.h1}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
            {route.subtitle}
          </p>
        </div>

        {/* Industry Presets Selector */}
        <div className="flex items-center gap-2 self-start md:self-end w-full md:w-auto overflow-hidden">
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-2xl shadow-xs gap-1 flex-1 md:flex-initial overflow-x-auto scrollbar-none">
            {BREAK_EVEN_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white font-medium shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-normal'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleReset}
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all shadow-xs cursor-pointer shrink-0"
            title="Reset to defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. MASTER COCKPIT: INPUTS (7 COLS) & OUTPUTS (5 COLS) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_24px_-4px_rgba(15,23,42,0.06),0_4px_12px_rgba(0,0,0,0.02)] p-5 sm:p-6 lg:p-7">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ========================================================================= */}
          {/* LEFT COLUMN: INPUTS WORKSPACE (lg:col-span-7)                             */}
          {/* ========================================================================= */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                1. Unit Sourcing & Fulfillment Expenses
              </span>
              <span className="text-xs text-slate-400 font-normal">
                Per-Order Basis
              </span>
            </div>

            {/* Inputs Grid: 2 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              
              {/* Selling Price / AOV */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Retail Selling Price / AOV
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawPrice}
                    onChange={(e) => {
                      setRawPrice(e.target.value);
                      updateUrlParam('price', e.target.value);
                    }}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    placeholder="49.99"
                  />
                </div>
              </div>

              {/* Landed Product COGS */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Landed Product COGS
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawCogs}
                    onChange={(e) => {
                      setRawCogs(e.target.value);
                      updateUrlParam('cogs', e.target.value);
                    }}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    placeholder="12.00"
                  />
                </div>
              </div>

              {/* Delivery Shipping Cost */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Customer Shipping Cost
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawShipping}
                    onChange={(e) => {
                      setRawShipping(e.target.value);
                      updateUrlParam('shipping', e.target.value);
                    }}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    placeholder="5.00"
                  />
                </div>
              </div>

              {/* Return & Refund Drag */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Return & Refund Drag (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={rawRefundRate}
                    onChange={(e) => {
                      setRawRefundRate(e.target.value);
                      updateUrlParam('refundRate', e.target.value);
                    }}
                    className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    placeholder="2.0"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                    %
                  </span>
                </div>
              </div>

              {/* Payment Gateway Fee */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Payment Processing Gateway
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={rawProcessingPercent}
                      onChange={(e) => setRawProcessingPercent(e.target.value)}
                      className="w-full h-10 pr-6 pl-2.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    />
                    <span className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400 text-xs">%</span>
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 text-xs">{currencySymbol}</span>
                    <input
                      type="number"
                      step="0.01"
                      value={rawProcessingFixed}
                      onChange={(e) => setRawProcessingFixed(e.target.value)}
                      className="w-full h-10 pl-6 pr-2 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Referral / Marketplace Cut */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Marketplace / Referral Cut (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={rawReferralPercent}
                    onChange={(e) => setRawReferralPercent(e.target.value)}
                    className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all shadow-xs"
                    placeholder="0.0"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                    %
                  </span>
                </div>
              </div>

            </div>

            {/* Expandable Advanced Options */}
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">
              <button
                type="button"
                onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-100/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-medium text-slate-800">
                    Packaging, Box Inserts & Target Profit Cushion
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-slate-500 font-normal">
                    {showAdvancedSettings ? 'Hide Options' : 'Configure Cushion'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${showAdvancedSettings ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {showAdvancedSettings && (
                <div className="p-4 border-t border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Packaging & Branded Inserts
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={rawPackaging}
                        onChange={(e) => setRawPackaging(e.target.value)}
                        className="w-full h-9 pl-7 pr-3 rounded-xl border border-slate-200 text-xs tabular-nums focus:outline-none focus:border-slate-900"
                        placeholder="1.50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Desired Net Margin Cushion (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="1"
                        value={rawTargetMargin}
                        onChange={(e) => setRawTargetMargin(e.target.value)}
                        className="w-full h-9 pr-7 pl-3 rounded-xl border border-slate-200 text-xs tabular-nums focus:outline-none focus:border-slate-900"
                        placeholder="20.0"
                      />
                      <span className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400 text-xs">%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN: CALCULATED ECONOMIC SCORECARD (lg:col-span-5)              */}
          {/* ========================================================================= */}
          <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-5 sm:p-6 border border-slate-200 flex flex-col justify-between space-y-5">
            
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Calculated Economic Floor
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {outputs.breakEvenRoas !== null && outputs.breakEvenRoas < 1.70
                    ? 'Low Risk Floor'
                    : outputs.breakEvenRoas !== null && outputs.breakEvenRoas <= 2.50
                    ? 'Moderate Risk Floor'
                    : 'High Risk Floor'}
                </span>
              </div>

              {/* Primary Output: Break-Even ROAS Floor */}
              <div className="pt-4 pb-2">
                <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Break-Even ROAS Floor
                </div>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight tabular-nums mt-1">
                  {outputs.breakEvenRoas !== null ? `${outputs.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {outputs.breakEvenRoas !== null
                    ? `Minimum return needed so net profit equals exactly $0.00`
                    : 'Negative or zero unit contribution before ads'}
                </p>
              </div>

              {/* Two-Column Metric Cards */}
              <div className="grid grid-cols-2 gap-3 pt-3">
                
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">Kill-Point CPA</div>
                  <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {outputs.grossProfitBeforeAds > 0
                      ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)
                      : '$0.00'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Max allowable ad cost
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">Pre-Ad Margin</div>
                  <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {numPrice > 0
                      ? formatPercent(round2((outputs.grossProfitBeforeAds / numPrice) * 100))
                      : '0.0%'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Profit before ads
                  </div>
                </div>

              </div>

              {/* Target Cushion Display if Active */}
              {showAdvancedSettings && targetCushionOutputs.isAchievable && (
                <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>Target ROAS ({numTargetMargin}% net margin):</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {targetCushionOutputs.targetRoas ? `${targetCushionOutputs.targetRoas.toFixed(2)}x` : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>Target Max CPA:</span>
                    <span className="font-mono font-semibold">
                      {targetCushionOutputs.targetAllowableCpa ? formatCurrency(targetCushionOutputs.targetAllowableCpa, currencySymbol) : 'N/A'}
                    </span>
                  </div>
                </div>
              )}

              {/* Automated Stop-Loss Rule Snippet */}
              <div className="mt-4 p-3.5 bg-slate-900 text-white rounded-xl text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    Meta & TikTok Automated Pause Rule:
                  </span>
                  <button
                    onClick={handleCopyRule}
                    className="text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedRule ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copied Rule</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Rule</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="font-mono text-slate-200 text-[11px] bg-white/10 p-2 rounded-lg break-all">
                  {stopLossRuleText}
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={handleCopySummary}
                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors shadow-2xs cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 mr-1.5" />
                    Copied Full Report
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500 mr-1.5" />
                    Copy Full Report
                  </>
                )}
              </button>

              <span className="text-[11px] font-mono text-slate-400">
                100% Client-Side
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* 4. VISUAL REVENUE ALLOCATION STACKED BAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Per-Order Revenue Allocation
          </span>
          <span className="text-xs font-mono font-semibold text-slate-700">
            {formatCurrency(numPrice, currencySymbol)} (100%)
          </span>
        </div>

        {/* Stacked Segment Bar */}
        <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
          <div style={{ width: `${cogsPct}%` }} className="bg-slate-700 transition-all duration-300" title={`COGS: ${cogsPct.toFixed(1)}%`} />
          <div style={{ width: `${fulfillmentPct}%` }} className="bg-slate-500 transition-all duration-300" title={`Shipping & Packaging: ${fulfillmentPct.toFixed(1)}%`} />
          <div style={{ width: `${feesPct}%` }} className="bg-slate-400 transition-all duration-300" title={`Processing & Fees: ${feesPct.toFixed(1)}%`} />
          <div style={{ width: `${refundPct}%` }} className="bg-slate-300 transition-all duration-300" title={`Refund Drag: ${refundPct.toFixed(1)}%`} />
          <div style={{ width: `${contributionPct}%` }} className="bg-emerald-600 transition-all duration-300" title={`Pre-Ad Contribution: ${contributionPct.toFixed(1)}%`} />
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-3 pt-2 text-[11px] text-slate-600">
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 mr-1.5" />
            <span>COGS ({cogsPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-500 mr-1.5" />
            <span>Fulfillment ({fulfillmentPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 mr-1.5" />
            <span>Fees ({feesPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 mr-1.5" />
            <span>Refunds ({refundPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 mr-1.5" />
            <span className="font-semibold text-emerald-800">Pre-Ad Margin ({contributionPct.toFixed(1)}%)</span>
          </div>
        </div>
      </div>

      {/* 5. STOP-LOSS SENSITIVITY MATRIX */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              5-Tier Stop-Loss Sensitivity Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Simulated financial outcomes across performance bands grounded in your {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} contribution floor.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
            Break-Even Floor: {formatMultiplier(outputs.breakEvenRoas)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Performance Tier</th>
                <th className="py-2.5 px-3 font-semibold">Simulated ROAS</th>
                <th className="py-2.5 px-3 font-semibold">Implied Max CPA</th>
                <th className="py-2.5 px-3 font-semibold">Net Profit / Order</th>
                <th className="py-2.5 px-3 font-semibold">Net Margin %</th>
                <th className="py-2.5 px-3 font-semibold">Account Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sensitivityMatrix.map((row, idx) => {
                const isLoss = row.status === 'loss';
                const isBe = row.status === 'break-even';
                return (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {row.scenarioName}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {row.simulatedRoas.toFixed(2)}x
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">
                      {formatCurrency(row.impliedCpa, currencySymbol)}
                    </td>
                    <td className={`py-2.5 px-3 font-mono font-semibold ${
                      isLoss ? 'text-rose-600' : isBe ? 'text-slate-700' : 'text-emerald-700'
                    }`}>
                      {formatCurrency(row.netProfit, currencySymbol)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">
                      {row.netMarginPercent.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                        isLoss
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : isBe
                          ? 'bg-slate-100 text-slate-700 border border-slate-200'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}>
                        {isLoss ? 'Pause Ad Set' : isBe ? 'Stop-Loss Floor' : 'Safe to Scale'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. ADVANCED SCALE SIMULATOR ENGINE */}
      <div className="pt-2">
        <BreakEvenAdvancedEngine
          inputs={{
            price: numPrice,
            shippingCharged: 0,
            discount: 0,
            cogs: numCogs,
            shippingCost: effectiveFulfillmentCost,
            referralFeePercent: numReferralPercent,
            listingFeeFixed: 0,
            processingFeePercent: numProcessingPercent,
            processingFeeFixed: numProcessingFixed,
            affiliatePercent: 0,
            offsiteAdsPercent: 0,
            surchargePercent: 0,
            refundRatePercent: numRefundRate,
            adSpendCpa: outputs.grossProfitBeforeAds > 0 ? outputs.grossProfitBeforeAds : 12.00,
            additionalCostFixed: 0
          }}
          outputs={outputs}
          currencySymbol={currencySymbol}
        />
      </div>

      {/* 7. IN-CONTENT AD SLOT */}
      <AdSlot position="mid-results" />

      {/* 8. DEDICATED BREAK-EVEN SEO EDITORIAL DEEP DIVE */}
      <BreakEvenSeoDeepDive
        price={numPrice}
        cogs={numCogs}
        shippingCost={effectiveFulfillmentCost}
        cpa={outputs.grossProfitBeforeAds}
        breakEvenRoas={outputs.breakEvenRoas}
        grossProfitBeforeAds={outputs.grossProfitBeforeAds}
        currencySymbol={currencySymbol}
      />

    </div>
  );
};
