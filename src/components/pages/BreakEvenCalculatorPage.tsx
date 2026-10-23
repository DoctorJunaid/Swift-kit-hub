import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import { BreakEvenSeoDeepDive } from '../calculator/BreakEvenSeoDeepDive';
import {
  calculateOrderMetrics,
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
  ChevronDown
} from 'lucide-react';

interface BreakEvenCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol: string;
}

type BreakEvenCalculationMode = 'direct-cogs' | 'advanced-fulfillment';

interface NichePreset {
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

const BREAK_EVEN_NICHE_PRESETS: NichePreset[] = [
  {
    id: 'dtc',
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
    id: 'beauty',
    name: 'Beauty',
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
    id: 'fashion',
    name: 'Apparel',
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
    id: 'tiktok',
    name: 'TikTok Shop',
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
    id: 'gadgets',
    name: 'Electronics',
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
  // Calculation mode
  const [mode, setMode] = useState<BreakEvenCalculationMode>('direct-cogs');
  const [activePreset, setActivePreset] = useState<string>('dtc');

  // Core Inputs
  const [rawPrice, setRawPrice] = useState<string>('65.00');
  const [rawCogs, setRawCogs] = useState<string>('13.00');
  const [rawShipping, setRawShipping] = useState<string>('5.00');
  const [rawPackaging, setRawPackaging] = useState<string>('1.50');
  const [rawProcessingPercent, setRawProcessingPercent] = useState<string>('2.9');
  const [rawProcessingFixed, setRawProcessingFixed] = useState<string>('0.30');
  const [rawReferralPercent, setRawReferralPercent] = useState<string>('0.0');
  const [rawRefundRate, setRawRefundRate] = useState<string>('2.0');

  // Ad CPA Simulator (to model current ad performance against the floor)
  const [rawCurrentCpa, setRawCurrentCpa] = useState<string>('18.50');

  // Target Profit Cushion & Advanced
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [rawTargetMargin, setRawTargetMargin] = useState<string>('20.0');

  // UI state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Initialize from URL search parameters if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('price')) setRawPrice(params.get('price')!);
      if (params.get('cogs')) setRawCogs(params.get('cogs')!);
      if (params.get('shipping')) setRawShipping(params.get('shipping')!);
      if (params.get('cpa')) setRawCurrentCpa(params.get('cpa')!);
      if (params.get('targetMargin')) setRawTargetMargin(params.get('targetMargin')!);
    }
  }, []);

  const updateUrlParam = (key: string, value: string) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
    window.history.replaceState({}, '', url.toString());
  };

  const handleApplyPreset = (preset: NichePreset) => {
    setActivePreset(preset.id);
    setRawPrice(preset.price.toFixed(2));
    setRawCogs(preset.cogs.toFixed(2));
    setRawShipping(preset.shipping.toFixed(2));
    setRawPackaging(preset.packaging.toFixed(2));
    setRawProcessingPercent(preset.processingPercent.toString());
    setRawProcessingFixed(preset.processingFixed.toFixed(2));
    setRawReferralPercent(preset.referralPercent.toString());
    setRawRefundRate(preset.refundRate.toString());
  };

  const handleReset = () => {
    const dtc = BREAK_EVEN_NICHE_PRESETS[0];
    handleApplyPreset(dtc);
    setRawCurrentCpa('18.50');
    setRawTargetMargin('20.0');
    setShowAdvanced(false);
  };

  // Live Unit Economics Calculation
  const numPrice = Math.max(0, Number(rawPrice) || 0);
  const numCogs = Math.max(0, Number(rawCogs) || 0);
  const numShipping = Math.max(0, Number(rawShipping) || 0);
  const numPackaging = mode === 'advanced-fulfillment' ? Math.max(0, Number(rawPackaging) || 0) : 0;
  const numProcessingPercent = Math.max(0, Number(rawProcessingPercent) || 0);
  const numProcessingFixed = Math.max(0, Number(rawProcessingFixed) || 0);
  const numReferralPercent = Math.max(0, Number(rawReferralPercent) || 0);
  const numRefundRate = Math.max(0, Number(rawRefundRate) || 0);
  const numCurrentCpa = Math.max(0, Number(rawCurrentCpa) || 0);
  const numTargetMargin = Math.max(0, Number(rawTargetMargin) || 0);

  const effectiveFulfillmentCost = numShipping + numPackaging;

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
      adSpendCpa: numCurrentCpa,
      additionalCostFixed: 0
    });
  }, [
    numPrice,
    numCogs,
    effectiveFulfillmentCost,
    numReferralPercent,
    numProcessingPercent,
    numProcessingFixed,
    numRefundRate,
    numCurrentCpa
  ]);

  const targetCushionOutputs = useMemo(() => {
    return calculateTargetProfitMetrics(
      numPrice,
      outputs.grossProfitBeforeAds,
      numTargetMargin
    );
  }, [numPrice, outputs.grossProfitBeforeAds, numTargetMargin]);

  // Current ROAS achieved at current CPA
  const actualRoas = numCurrentCpa > 0 && numPrice > 0 ? numPrice / numCurrentCpa : null;

  // Realized POAS at current CPA
  const currentPoas = numCurrentCpa > 0 ? outputs.grossProfitBeforeAds / numCurrentCpa : null;

  // Traffic Light Guidance
  const breakEvenTrafficLight = useMemo(() => {
    if (outputs.grossProfitBeforeAds <= 0) {
      return {
        badge: 'Negative Unit Margin',
        recommendation: `Unit margin loses -${formatCurrency(Math.abs(outputs.grossProfitBeforeAds), currencySymbol)} before ads. Fix COGS or raise price.`
      };
    }
    if (numCurrentCpa > outputs.grossProfitBeforeAds) {
      return {
        badge: 'Unprofitable Acquisition',
        recommendation: `Current CPA (${formatCurrency(numCurrentCpa, currencySymbol)}) exceeds Break-Even Kill Floor (${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}). Every order loses money.`
      };
    }
    if (targetCushionOutputs.targetAllowableCpa === null || numCurrentCpa > targetCushionOutputs.targetAllowableCpa) {
      return {
        badge: 'Margin Squeeze',
        recommendation: `Profitable, but CPA exceeds ${numTargetMargin}% target net cap (${targetCushionOutputs.targetAllowableCpa ? formatCurrency(targetCushionOutputs.targetAllowableCpa, currencySymbol) : 'N/A'}).`
      };
    }
    return {
      badge: 'Target Profitable',
      recommendation: `Current CPA is within ${numTargetMargin}% target margin cap with ${formatCurrency(outputs.grossProfitBeforeAds - numCurrentCpa, currencySymbol)} profit cushion.`
    };
  }, [outputs.grossProfitBeforeAds, numCurrentCpa, currencySymbol, numTargetMargin, targetCushionOutputs.targetAllowableCpa]);

  // Copy Executive Brief to Clipboard
  const handleCopySummary = async () => {
    const text = `BREAK-EVEN ROAS & UNIT ECONOMICS EXECUTIVE BRIEF
Platform: SwiftKitHub Break-Even Engine
----------------------------------------
- Retail Selling Price (AOV): ${formatCurrency(numPrice, currencySymbol)}
- Landed Product COGS: ${formatCurrency(numCogs, currencySymbol)}
- Fulfillment & Shipping: ${formatCurrency(effectiveFulfillmentCost, currencySymbol)}
- Payment & Marketplace Fees: ${formatCurrency(outputs.totalPlatformFees, currencySymbol)}
- Expected Refund Reserve: ${formatCurrency(outputs.refundDragCost, currencySymbol)}
- Pre-Ad Contribution Margin: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} (${numPrice > 0 ? formatPercent(round2((outputs.grossProfitBeforeAds / numPrice) * 100)) : '0%'})

BREAK-EVEN AD GUARDRAILS
----------------------------------------
- Break-Even ROAS Floor: ${formatMultiplier(outputs.breakEvenRoas)}
- Kill-Point Max CPA: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}
- Target ROAS (${numTargetMargin}% Net): ${targetCushionOutputs.targetRoas ? formatMultiplier(targetCushionOutputs.targetRoas) : 'N/A'}
- Target Allowable CPA: ${targetCushionOutputs.targetAllowableCpa ? formatCurrency(targetCushionOutputs.targetAllowableCpa, currencySymbol) : 'N/A'}
- Modeled Ad CPA: ${formatCurrency(numCurrentCpa, currencySymbol)}
- Modeled Net Cash Profit: ${formatCurrency(outputs.netProfit, currencySymbol)} (${formatPercent(outputs.netMarginPercent)} Net Margin)
- Status: ${breakEvenTrafficLight.badge}

AUTOMATED STOP-LOSS PAUSE RULE
----------------------------------------
IF 3-Day Trailing ROAS < ${outputs.breakEvenRoas ? outputs.breakEvenRoas.toFixed(2) : '1.90'}x AND Spend > ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} THEN PAUSE AD SET

Generated via SwiftKitHub: https://roasprofitcalculator.com/break-even-roas-calculator`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 font-sans bg-white text-slate-950">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Marketing & Advertising Calculators', path: '/category/marketing-advertising-calculators' },
          { label: 'Break-Even ROAS Calculator' }
        ]}
      />

      {/* 2. Top Header & Presets Bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1"
      >
        <div>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 font-sans">
            Break-Even ROAS & Profit Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
            Calculate your exact break-even ROAS floor, kill-point CPA, and net profit per order after COGS, fulfillment, payment gateway, and marketplace fees.
          </p>
        </div>

        {/* Industry Presets Selector */}
        <div className="flex items-center gap-2 self-start md:self-end shrink-0">
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-2xl shadow-xs gap-1">
            {BREAK_EVEN_NICHE_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer ${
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
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all shadow-xs cursor-pointer"
            title="Reset to defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* 3. MASTER COCKPIT: INPUTS (LEFT) & OUTPUTS (RIGHT) ON SAME SCREEN */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_24px_-4px_rgba(15,23,42,0.06),0_4px_12px_rgba(0,0,0,0.02)] p-5 sm:p-6 lg:p-7"
      >
        {/* Asymmetric 12-Column Grid: Left Inputs (7 cols), Right Output Cockpit (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ========================================================================= */}
          {/* LEFT COLUMN: INPUTS WORKSPACE (lg:col-span-7)                             */}
          {/* ========================================================================= */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Mode Selector Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                1. Unit Sourcing & Sourcing Inputs
              </span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-xs border border-slate-200">
                <button
                  onClick={() => setMode('direct-cogs')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    mode === 'direct-cogs'
                      ? 'bg-white text-slate-900 font-medium shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-normal'
                  }`}
                >
                  Standard Mode
                </button>
                <button
                  onClick={() => setMode('advanced-fulfillment')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    mode === 'advanced-fulfillment'
                      ? 'bg-white text-slate-900 font-medium shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-normal'
                  }`}
                >
                  Detailed Fulfillment
                </button>
              </div>
            </div>

            {/* Inputs Grid: 2 Columns for spacious readability */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              
              {/* Retail Selling Price / AOV */}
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
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="65.00"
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
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="13.00"
                  />
                </div>
              </div>

              {/* Customer Shipping Cost */}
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
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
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
                    className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="2.0"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                    %
                  </span>
                </div>
              </div>

              {/* Packaging (Advanced Fulfillment Mode) or Marketplace Referral */}
              {mode === 'advanced-fulfillment' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Packaging & Inserts
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={rawPackaging}
                      onChange={(e) => setRawPackaging(e.target.value)}
                      className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="1.50"
                    />
                  </div>
                </div>
              ) : (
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
                      className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="0.0"
                    />
                    <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                      %
                    </span>
                  </div>
                </div>
              )}

              {/* Payment Gateway Fee */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Payment Processing Gateway
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      step="0.1"
                      value={rawProcessingPercent}
                      onChange={(e) => setRawProcessingPercent(e.target.value)}
                      className="w-full h-10 pr-6 pl-3 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="2.9"
                    />
                    <span className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                      %
                    </span>
                  </div>
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                      +
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={rawProcessingFixed}
                      onChange={(e) => setRawProcessingFixed(e.target.value)}
                      className="w-full h-10 pl-6 pr-2.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="0.30"
                    />
                  </div>
                </div>
              </div>

              {/* Current Ad CPA Simulator */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Modeled Ad CPA (Cost Per Acquisition)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawCurrentCpa}
                    onChange={(e) => {
                      setRawCurrentCpa(e.target.value);
                      updateUrlParam('cpa', e.target.value);
                    }}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="18.50"
                  />
                </div>
                <p className="text-xs text-slate-400 font-normal mt-1">
                  Simulate your live ad campaigns against your calculated break-even floor to check net cash flow.
                </p>
              </div>

            </div>

            {/* Advanced Settings Toggle */}
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-slate-600 hover:text-slate-900 font-normal transition-colors cursor-pointer"
              >
                {showAdvanced ? '− Hide target margin cushion options' : '+ Target profit margin cushion options'}
              </button>

              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2.5 pt-2.5 border-t border-slate-200 overflow-hidden"
                  >
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Desired Net Margin (%)
                      </label>
                      <input
                        type="number"
                        step="1"
                        value={rawTargetMargin}
                        onChange={(e) => {
                          setRawTargetMargin(e.target.value);
                          updateUrlParam('targetMargin', e.target.value);
                        }}
                        className="w-full h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums shadow-xs"
                        placeholder="20.0"
                      />
                    </div>
                    {mode === 'direct-cogs' && (
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Packaging & Inserts ({currencySymbol})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={rawPackaging}
                          onChange={(e) => setRawPackaging(e.target.value)}
                          className="w-full h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums shadow-xs"
                          placeholder="1.50"
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN: LIVE OUTPUT COCKPIT (lg:col-span-5)                         */}
          {/* ========================================================================= */}
          <div className="lg:col-span-5 space-y-3.5">
            
            {/* Hero Result Card: Break-Even ROAS Floor */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Break-Even ROAS Floor
                </span>
                <span className="text-xs font-normal px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  {breakEvenTrafficLight.badge}
                </span>
              </div>

              {/* Large Hero Metric in Clean Poppins */}
              <div className="text-4xl sm:text-5xl font-medium tracking-tight text-slate-900 tabular-nums">
                {outputs.breakEvenRoas !== null ? `${outputs.breakEvenRoas.toFixed(2)}x` : 'N/A'}
              </div>

              <div className="text-sm font-normal text-slate-600 tabular-nums">
                Kill-Point CPA: {outputs.grossProfitBeforeAds > 0 ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol) : '$0.00'} · {numPrice > 0 ? formatPercent(round2((outputs.grossProfitBeforeAds / numPrice) * 100)) : '0%'} Pre-Ad Margin
              </div>

              {/* The Signature Warm Yellow/Amber Action Button */}
              <button
                onClick={handleCopySummary}
                className="w-full mt-1 py-3 px-5 bg-[#EB760C] hover:bg-[#D66A0A] active:scale-[0.99] text-white font-medium rounded-xl text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Executive Brief Copied!</span>
                  </>
                ) : (
                  <>
                    <span>Copy Executive Brief</span>
                    <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <p className="text-xs text-slate-400 font-normal text-center pt-0.5">
                Minimum return required so net profit equals exactly {currencySymbol}0.00.
              </p>
            </div>

            {/* 4 Core Financial KPI Tiles in 2x2 Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Kill-Point CPA</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {outputs.grossProfitBeforeAds > 0 ? formatCurrency(outputs.grossProfitBeforeAds, currencySymbol) : '$0.00'}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Max Allowable CPA
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Target ROAS ({numTargetMargin}%)</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {targetCushionOutputs.targetRoas ? `${targetCushionOutputs.targetRoas.toFixed(2)}x` : 'N/A'}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Max CPA: {targetCushionOutputs.targetAllowableCpa ? formatCurrency(targetCushionOutputs.targetAllowableCpa, currencySymbol) : 'N/A'}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Modeled Net Profit</div>
                <div className={`text-xl sm:text-2xl font-medium tracking-tight tabular-nums mt-0.5 ${outputs.netProfit >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                  {formatCurrency(outputs.netProfit, currencySymbol)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Margin: {formatPercent(outputs.netMarginPercent)}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Current POAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {currentPoas !== null ? formatMultiplier(currentPoas) : 'N/A'}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate">
                  {currentPoas !== null && currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
                </div>
              </div>
            </div>

          </div>

        </div>

      </motion.div>

      {/* 4. PER-ORDER CASHFLOW LEDGER (5 COLS) & SENSITIVITY MATRIX (7 COLS) SIDE-BY-SIDE */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 0.45 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        
        {/* Left Column: Per-Order Unit Economics Ledger (5 cols) */}
        <div className="lg:col-span-5 border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-xs flex flex-col justify-between">
          <div>
            <div className="bg-white px-5 py-3.5 border-b border-slate-200 flex justify-between items-center text-xs">
              <span className="font-medium text-slate-900 uppercase tracking-wider text-xs">
                Per-Order Cashflow Ledger
              </span>
              <span className="text-slate-500 font-normal tabular-nums text-xs">
                Unit Allocation
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-sm p-4 sm:p-5">
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Retail Selling Price (AOV)</span>
                <span className="font-medium text-slate-900 tabular-nums">+{formatCurrency(numPrice, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Landed Product COGS</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(numCogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Pick, Pack & Shipping</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(effectiveFulfillmentCost, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Payment & Marketplace Fees</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(outputs.totalPlatformFees, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Return & Refund Drag</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(outputs.refundDragCost, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 font-medium bg-amber-50/80 border border-amber-200/70 px-2.5 rounded-lg my-1">
                <span className="text-slate-900">Pre-Ad Margin (Kill Floor CPA)</span>
                <span className="font-medium text-slate-900 tabular-nums">+{formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Modeled Ad CPA</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(numCurrentCpa, currencySymbol)}</span>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 border-t border-slate-200 bg-white">
            <div className="flex justify-between items-center font-medium text-base">
              <span className="text-slate-900">Net Cash Profit / Order</span>
              <span className={`tabular-nums font-semibold text-lg ${outputs.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {formatCurrency(outputs.netProfit, currencySymbol)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: 5-Tier Stop-Loss Sensitivity Grid (7 cols) */}
        <div className="lg:col-span-7 border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-xs p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs sm:text-sm font-medium text-slate-900 uppercase tracking-wider">
                ROAS vs. Profitability Sensitivity Grid
              </h3>
              <span className="text-xs text-slate-400 font-normal">
                Floor: {formatMultiplier(outputs.breakEvenRoas)}
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead>
                  <tr className="bg-white border-b border-slate-200 text-slate-500 font-medium text-xs">
                    <th className="py-2.5 px-3">Performance Tier</th>
                    <th className="py-2.5 px-3 text-right">Simulated ROAS</th>
                    <th className="py-2.5 px-3 text-right">Implied Max CPA</th>
                    <th className="py-2.5 px-3 text-right">Net Profit / Order</th>
                    <th className="py-2.5 px-3 text-right">Account Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { tier: 'Severe Loss', roasMult: 0.75, status: 'loss' },
                    { tier: 'Break-Even Floor', roasMult: 1.0, status: 'break-even' },
                    { tier: 'Target Cushion', roasMult: 1.25, status: 'profitable' },
                    { tier: 'Healthy Scale', roasMult: 1.60, status: 'profitable' },
                    { tier: 'High Efficiency', roasMult: 2.20, status: 'profitable' }
                  ].map((item, idx) => {
                    const simulatedRoas = outputs.breakEvenRoas !== null ? outputs.breakEvenRoas * item.roasMult : 0;
                    const impliedCpa = simulatedRoas > 0 ? numPrice / simulatedRoas : 0;
                    const netProfit = outputs.grossProfitBeforeAds - impliedCpa;
                    const isLoss = item.status === 'loss';
                    const isBe = item.status === 'break-even';

                    return (
                      <tr key={idx} className={isBe ? 'bg-amber-50/80 font-medium border-y border-amber-200/80' : 'hover:bg-slate-50'}>
                        <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                          {item.tier} {isBe && <span className="text-xs text-[#EB760C] font-normal ml-1">(Floor)</span>}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium text-slate-900 tabular-nums whitespace-nowrap">
                          {simulatedRoas > 0 ? `${simulatedRoas.toFixed(2)}x` : 'N/A'}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-slate-700">
                          {formatCurrency(impliedCpa, currencySymbol)}
                        </td>
                        <td className={`py-2.5 px-3 text-right tabular-nums whitespace-nowrap font-medium ${netProfit >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                          {formatCurrency(netProfit, currencySymbol)}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-normal ${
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

          {/* Card Footer: Automated Stop-Loss Rule Snippet */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-normal">
            <span className="font-mono text-slate-600 truncate">
              Rule: IF 3-Day ROAS &lt; {outputs.breakEvenRoas ? outputs.breakEvenRoas.toFixed(2) : '1.90'}x THEN PAUSE
            </span>
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 shadow-xs transition-all cursor-pointer shrink-0"
            >
              <Copy className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Share Summary
            </button>
          </div>
        </div>

      </motion.div>

      {/* 5. Mid-Content Ad Slot */}
      <AdSlot position="mid-results" />

      {/* 6. DEDICATED BREAK-EVEN SEO EDITORIAL DEEP DIVE */}
      <BreakEvenSeoDeepDive
        price={numPrice}
        cogs={numCogs}
        shippingCost={effectiveFulfillmentCost}
        cpa={numCurrentCpa}
        breakEvenRoas={outputs.breakEvenRoas}
        grossProfitBeforeAds={outputs.grossProfitBeforeAds}
        currencySymbol={currencySymbol}
      />

    </div>
  );
};
