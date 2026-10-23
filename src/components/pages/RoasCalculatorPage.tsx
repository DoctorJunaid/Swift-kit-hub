import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import { RoasCalculatorSeoSection } from '../calculator/RoasCalculatorSeoSection';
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
  Sparkles
} from 'lucide-react';

interface RoasCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol: string;
}

type CalculationMode = 'unit-order' | 'total-campaign';

interface RoasPreset {
  id: string;
  name: string;
  price: number;
  cogs: number;
  shipping: number;
  cpa: number;
  processingPercent: number;
  processingFixed: number;
  referralPercent: number;
  refundRate: number;
}

const ROAS_PRESETS: RoasPreset[] = [
  {
    id: 'dtc-high',
    name: 'High-Margin DTC',
    price: 65.00,
    cogs: 13.00,
    shipping: 5.00,
    cpa: 24.00,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 2.0
  },
  {
    id: 'beauty',
    name: 'Beauty & Skincare',
    price: 54.00,
    cogs: 9.50,
    shipping: 4.80,
    cpa: 22.00,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 2.5
  },
  {
    id: 'fashion',
    name: 'Apparel & Fashion',
    price: 75.00,
    cogs: 21.00,
    shipping: 6.50,
    cpa: 30.00,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 12.0
  },
  {
    id: 'supplements',
    name: 'Health & Wellness',
    price: 84.00,
    cogs: 16.00,
    shipping: 6.00,
    cpa: 36.00,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 3.0
  },
  {
    id: 'gadgets',
    name: 'Electronics & Tech',
    price: 129.00,
    cogs: 52.00,
    shipping: 7.50,
    cpa: 45.00,
    processingPercent: 2.9,
    processingFixed: 0.30,
    referralPercent: 0,
    refundRate: 5.5
  }
];

export const RoasCalculatorPage: React.FC<RoasCalculatorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  // Mode selection
  const [mode, setMode] = useState<CalculationMode>('unit-order');
  const [activePreset, setActivePreset] = useState<string>('dtc-high');

  // Core Inputs (Per-unit)
  const defaultInputs = route.defaultInputs || {};
  const [rawPrice, setRawPrice] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('price');
      if (p) return p;
    }
    return (defaultInputs.price ?? 55.00).toString();
  });

  const [rawCpa, setRawCpa] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('cpa');
      if (p) return p;
    }
    return (defaultInputs.adSpendCpa ?? 38.00).toString();
  });

  const [rawCogs, setRawCogs] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('cogs');
      if (p) return p;
    }
    return (defaultInputs.cogs ?? 14.00).toString();
  });

  const [rawShipping, setRawShipping] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const url = new URLSearchParams(window.location.search);
      const s = url.get('ship_cost') || url.get('shipping');
      if (s) return s;
    }
    return (defaultInputs.shippingCost ?? 5.5).toString();
  });

  const [rawProcessingPercent, setRawProcessingPercent] = useState<string>((defaultInputs.processingFeePercent ?? 2.9).toString());
  const [rawProcessingFixed, setRawProcessingFixed] = useState<string>((defaultInputs.processingFeeFixed ?? 0.30).toString());
  const [rawRefundRate, setRawRefundRate] = useState<string>((defaultInputs.refundRatePercent ?? 0).toString());

  // Campaign Mode Inputs
  const [rawTotalAdSpend, setRawTotalAdSpend] = useState<string>('5000.00');
  const [rawTotalRevenue, setRawTotalRevenue] = useState<string>('15000.00');
  const [rawTotalOrders, setRawTotalOrders] = useState<string>('250');

  // Advanced & Overhead Settings
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [rawReferralPercent, setRawReferralPercent] = useState<string>((defaultInputs.referralFeePercent ?? 0).toString());
  const [rawTargetMargin, setRawTargetMargin] = useState<string>('20.0');

  // UI state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Initialize from URL parameters if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('price')) setRawPrice(params.get('price')!);
      if (params.get('cpa')) setRawCpa(params.get('cpa')!);
      if (params.get('cogs')) setRawCogs(params.get('cogs')!);
      const ship = params.get('ship_cost') || params.get('shipping');
      if (ship) setRawShipping(ship);
      if (params.get('refund')) setRawRefundRate(params.get('refund')!);
      if (params.get('ref_fee') || params.get('referral')) {
        setRawReferralPercent(params.get('ref_fee') || params.get('referral')!);
        setShowAdvanced(true);
      }
      if (params.get('targetMargin')) {
        setRawTargetMargin(params.get('targetMargin')!);
        setShowAdvanced(true);
      }
    }
  }, []);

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

  // Preset Selection Handler
  const handleApplyPreset = (preset: RoasPreset) => {
    setActivePreset(preset.id);
    setRawPrice(preset.price.toFixed(2));
    setRawCogs(preset.cogs.toFixed(2));
    setRawShipping(preset.shipping.toFixed(2));
    setRawCpa(preset.cpa.toFixed(2));
    setRawProcessingPercent(preset.processingPercent.toFixed(1));
    setRawProcessingFixed(preset.processingFixed.toFixed(2));
    setRawReferralPercent(preset.referralPercent.toFixed(1));
    setRawRefundRate(preset.refundRate.toFixed(1));

    updateUrlParam('price', preset.price.toFixed(2));
    updateUrlParam('cpa', preset.cpa.toFixed(2));
    updateUrlParam('cogs', preset.cogs.toFixed(2));
    updateUrlParam('ship_cost', preset.shipping.toFixed(2));
    updateUrlParam('refund', preset.refundRate.toFixed(1));
  };

  // Reset to Route Defaults
  const handleReset = () => {
    setActivePreset('dtc-high');
    const d = route.defaultInputs || {};
    setRawPrice((d.price ?? 55.00).toString());
    setRawCpa((d.adSpendCpa ?? 38.00).toString());
    setRawCogs((d.cogs ?? 14.00).toString());
    setRawShipping((d.shippingCost ?? 5.5).toString());
    setRawProcessingPercent((d.processingFeePercent ?? 2.9).toString());
    setRawProcessingFixed((d.processingFeeFixed ?? 0.30).toString());
    setRawReferralPercent((d.referralFeePercent ?? 0).toString());
    setRawRefundRate((d.refundRatePercent ?? 0).toString());
    setRawTargetMargin('20.0');
    setShowAdvanced(false);

    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Controlled input changes with DOM blur reconciliation
  const handleRawChange = (setter: React.Dispatch<React.SetStateAction<string>>, paramKey?: string) => {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setter(val);
      if (paramKey) updateUrlParam(paramKey, val);
    };
  };

  const handleBlur = (setter: React.Dispatch<React.SetStateAction<string>>, fallback: string) => {
    return (e: React.FocusEvent<HTMLInputElement>) => {
      const domVal = e.currentTarget.value;
      if (domVal.trim() === '' || isNaN(Number(domVal))) {
        setter(fallback);
      } else {
        setter(domVal);
      }
    };
  };

  // Effective Numeric Variables
  const effectivePrice = useMemo(() => {
    if (mode === 'total-campaign') {
      const rev = parseFloat(rawTotalRevenue) || 0;
      const orders = parseFloat(rawTotalOrders) || 1;
      return orders > 0 ? rev / orders : 0;
    }
    return parseFloat(rawPrice) || 0;
  }, [mode, rawPrice, rawTotalRevenue, rawTotalOrders]);

  const effectiveCpa = useMemo(() => {
    if (mode === 'total-campaign') {
      const spend = parseFloat(rawTotalAdSpend) || 0;
      const orders = parseFloat(rawTotalOrders) || 1;
      return orders > 0 ? spend / orders : 0;
    }
    return parseFloat(rawCpa) || 0;
  }, [mode, rawCpa, rawTotalAdSpend, rawTotalOrders]);

  const numCogs = parseFloat(rawCogs) || 0;
  const numShipping = parseFloat(rawShipping) || 0;
  const numProcessingPercent = parseFloat(rawProcessingPercent) || 0;
  const numProcessingFixed = parseFloat(rawProcessingFixed) || 0;
  const numReferralPercent = parseFloat(rawReferralPercent) || 0;
  const numRefundRate = parseFloat(rawRefundRate) || 0;
  const numTargetMargin = parseFloat(rawTargetMargin) || 20.0;

  // Compute Full Order Metrics
  const outputs = useMemo(() => {
    return calculateOrderMetrics({
      price: effectivePrice,
      shippingCharged: 0,
      discount: 0,
      cogs: numCogs,
      shippingCost: numShipping,
      referralFeePercent: numReferralPercent,
      listingFeeFixed: 0,
      processingFeePercent: numProcessingPercent,
      processingFeeFixed: numProcessingFixed,
      affiliatePercent: 0,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: numRefundRate,
      adSpendCpa: effectiveCpa,
      additionalCostFixed: 0
    });
  }, [
    effectivePrice,
    effectiveCpa,
    numCogs,
    numShipping,
    numProcessingPercent,
    numProcessingFixed,
    numReferralPercent,
    numRefundRate
  ]);

  // Compute Target ROAS using Target Margin
  const targetMetrics = useMemo(() => {
    return calculateTargetProfitMetrics(
      outputs.grossRevenue,
      outputs.grossProfitBeforeAds,
      numTargetMargin
    );
  }, [outputs.grossRevenue, outputs.grossProfitBeforeAds, numTargetMargin]);

  // Dynamic Sensitivity Matrix (ROAS vs. AOV)
  const sensitivityRows = useMemo(() => {
    return generateSensitivityMatrix(
      outputs.grossRevenue,
      outputs.grossProfitBeforeAds,
      outputs.breakEvenRoas
    );
  }, [outputs.grossRevenue, outputs.grossProfitBeforeAds, outputs.breakEvenRoas]);

  // Copy Executive Brief
  const handleCopySummary = () => {
    const summary = `📊 ROAS & Unit Economics Executive Brief (${route.targetKeyword})
• Retail AOV: ${formatCurrency(effectivePrice, currencySymbol)}
• Landed COGS: ${formatCurrency(numCogs, currencySymbol)} | Shipping: ${formatCurrency(numShipping, currencySymbol)}
• Gateway Fees: ${formatCurrency(outputs.processingFee, currencySymbol)} (${numProcessingPercent}% + ${formatCurrency(numProcessingFixed, currencySymbol)})
• Actual Ad CPA: ${formatCurrency(effectiveCpa, currencySymbol)} ➔ Realized ROAS: ${formatMultiplier(outputs.actualRoas)}
• Gross Margin (Pre-Ads): ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} (${formatPercent(effectivePrice > 0 ? (outputs.grossProfitBeforeAds / effectivePrice) * 100 : 0)})
• Break-Even ROAS Floor: ${formatMultiplier(outputs.breakEvenRoas)} (Kill CPA: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)})
• Target ROAS (${numTargetMargin}% Margin): ${formatMultiplier(targetMetrics.targetRoas)} (Target CPA: ${formatCurrency(targetMetrics.targetCpa, currencySymbol)})
• Net Cash Profit/Order: ${formatCurrency(outputs.netProfit, currencySymbol)} (${formatPercent(outputs.netMarginPercent)} Net Margin)
• True POAS: ${formatMultiplier(outputs.currentPoas)} (${outputs.currentPoas !== null && outputs.currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'})`;

    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  // Copy Scenario Permalink
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('price', effectivePrice.toFixed(2));
      url.searchParams.set('cpa', effectiveCpa.toFixed(2));
      url.searchParams.set('cogs', numCogs.toFixed(2));
      url.searchParams.set('ship_cost', numShipping.toFixed(2));
      if (numRefundRate > 0) url.searchParams.set('refund', numRefundRate.toFixed(1));

      window.history.replaceState({}, '', url.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Diagnostic Status Badge
  const statusConfig = useMemo(() => {
    if (outputs.profitStatus === 'profitable') {
      return {
        badge: 'Profitable Campaign',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200'
      };
    }
    if (outputs.profitStatus === 'breakeven') {
      return {
        badge: 'At Break-Even Floor',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
      };
    }
    return {
      badge: 'Critical Loss (Sub-Break-Even)',
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-200'
    };
  }, [outputs.profitStatus]);

  return (
    <div className="space-y-8 font-sans">
      
      {/* 1. COMPACT HERO HEADER WITH BREADCRUMBS & UTILITY ACTIONS */}
      <div className="border-b border-slate-200/90 pb-6">
        <Breadcrumbs
          items={[
            { label: 'Marketing & Advertising Calculators', path: '/category/marketing-advertising-calculators' },
            { label: route.targetKeyword || route.h1 }
          ]}
        />

        <div className="mt-3 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-xs font-normal mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>{route.badge || 'Documented Unit Economics • Real-Time Floor Modeling'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 font-sans">
              {route.h1}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl font-normal">
              {route.subtitle}
            </p>
          </div>

          {/* Action Buttons: Reset & Share */}
          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-normal hover:bg-slate-50 shadow-2xs transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Reset</span>
            </button>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-normal hover:bg-slate-50 shadow-2xs transition-all cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedLink ? 'Link Copied' : 'Share Link'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. INDUSTRY PRESET SELECTOR BAR */}
      <div>
        <div className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2.5">
          Quick-Fill Industry Presets
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {ROAS_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleApplyPreset(preset)}
                className={`p-3 rounded-xl text-left transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs ring-1 ring-slate-900 border-slate-900'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80 shadow-2xs'
                }`}
              >
                <div className="text-xs font-medium leading-tight truncate">
                  {preset.name}
                </div>
                <div className={`text-[11px] font-normal mt-0.5 truncate tabular-nums ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                  ${preset.price} AOV · ${preset.cpa} CPA
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. MASTER COCKPIT: INPUTS (LEFT 7 COLS) & LIVE KPI DASHBOARD (RIGHT 5 COLS) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_24px_-4px_rgba(15,23,42,0.06),0_4px_12px_rgba(0,0,0,0.02)] p-5 sm:p-6 lg:p-7"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ========================================================================= */}
          {/* LEFT COLUMN: INPUTS WORKSPACE (lg:col-span-7)                             */}
          {/* ========================================================================= */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Header & Mode Selector */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                1. Order Economics & Ad Spend Inputs
              </span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-xs border border-slate-200">
                <button
                  onClick={() => setMode('unit-order')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    mode === 'unit-order'
                      ? 'bg-white text-slate-900 font-medium shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-normal'
                  }`}
                >
                  Per-Order Unit Mode
                </button>
                <button
                  onClick={() => setMode('total-campaign')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    mode === 'total-campaign'
                      ? 'bg-white text-slate-900 font-medium shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-normal'
                  }`}
                >
                  Campaign Totals Mode
                </button>
              </div>
            </div>

            {/* Inputs Grid: 2 Columns for spacious, non-overlapping inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              
              {mode === 'unit-order' ? (
                <>
                  {/* Selling Price / AOV */}
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Average Order Value (AOV)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={rawPrice}
                        onChange={handleRawChange(setRawPrice, 'price')}
                        onInput={handleRawChange(setRawPrice, 'price')}
                        onBlur={handleBlur(setRawPrice, '55.00')}
                        className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                        placeholder="55.00"
                      />
                    </div>
                  </div>

                  {/* Ad Spend / CPA */}
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Ad Spend / CPA
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={rawCpa}
                        onChange={handleRawChange(setRawCpa, 'cpa')}
                        onInput={handleRawChange(setRawCpa, 'cpa')}
                        onBlur={handleBlur(setRawCpa, '38.00')}
                        className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                        placeholder="38.00"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Total Ad Spend */}
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Total Campaign Ad Spend
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={rawTotalAdSpend}
                        onChange={(e) => setRawTotalAdSpend(e.target.value)}
                        className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                        placeholder="5000.00"
                      />
                    </div>
                  </div>

                  {/* Total Store Revenue */}
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Total Store Revenue Generated
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={rawTotalRevenue}
                        onChange={(e) => setRawTotalRevenue(e.target.value)}
                        className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                        placeholder="15000.00"
                      />
                    </div>
                  </div>

                  {/* Total Order Count */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Total Customer Orders (Purchases)
                    </label>
                    <input
                      type="number"
                      step="1"
                      value={rawTotalOrders}
                      onChange={(e) => setRawTotalOrders(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="250"
                    />
                  </div>
                </>
              )}

              {/* Product Sourcing Cost (COGS) */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Product Sourcing (Landed COGS)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawCogs}
                    onChange={handleRawChange(setRawCogs, 'cogs')}
                    onInput={handleRawChange(setRawCogs, 'cogs')}
                    onBlur={handleBlur(setRawCogs, '14.00')}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="14.00"
                  />
                </div>
              </div>

              {/* Customer Shipping & Packaging */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Shipping & Packaging
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawShipping}
                    onChange={handleRawChange(setRawShipping, 'ship_cost')}
                    onInput={handleRawChange(setRawShipping, 'ship_cost')}
                    onBlur={handleBlur(setRawShipping, '5.5')}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="5.50"
                  />
                </div>
              </div>

              {/* Payment Processing Gateway Fee */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Payment Processing (Stripe/Shopify)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      step="0.1"
                      value={rawProcessingPercent}
                      onChange={handleRawChange(setRawProcessingPercent)}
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
                      onChange={handleRawChange(setRawProcessingFixed)}
                      className="w-full h-10 pl-6 pr-2.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="0.30"
                    />
                  </div>
                </div>
              </div>

              {/* Refund & Return Drag Allowance */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Customer Refund / Return Rate (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={rawRefundRate}
                    onChange={handleRawChange(setRawRefundRate, 'refund')}
                    className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="0.0"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                    %
                  </span>
                </div>
              </div>

            </div>

            {/* Collapsible Advanced Settings (Includes Custom Price / Reset to Official Rates) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-slate-600 hover:text-slate-900 font-normal transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>{showAdvanced ? '− Close Custom Price & Settings' : '+ Custom Price & Platform Fee Overrides'}</span>
              </button>

              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 pt-3 border-t border-slate-200 space-y-3 overflow-hidden"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Target Net Profit Margin (%)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={rawTargetMargin}
                          onChange={handleRawChange(setRawTargetMargin, 'targetMargin')}
                          className="w-full h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums shadow-xs"
                          placeholder="20.0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Marketplace Referral Fee (%)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={rawReferralPercent}
                          onChange={handleRawChange(setRawReferralPercent, 'ref_fee')}
                          className="w-full h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums shadow-xs"
                          placeholder="0.0 (Shopify) or 8.0 (TikTok)"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset to Official 2026 Rates</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN: LIVE KPI DASHBOARD (lg:col-span-5)                          */}
          {/* ========================================================================= */}
          <div className="lg:col-span-5 space-y-3.5 lg:sticky lg:top-6">
            
            {/* Primary Hero Result Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Modeled Net Cash Profit
                </span>
                <span className={`text-xs font-normal px-2.5 py-0.5 rounded-md border ${statusConfig.badgeClass}`}>
                  {statusConfig.badge}
                </span>
              </div>

              {/* Large Metric in Clean Poppins */}
              <div className={`text-4xl sm:text-5xl font-medium tracking-tight tabular-nums ${
                outputs.profitStatus === 'profitable' ? 'text-slate-900' : 'text-rose-600'
              }`}>
                {outputs.netProfit >= 0 ? `+${formatCurrency(outputs.netProfit, currencySymbol)}` : `-${formatCurrency(Math.abs(outputs.netProfit), currencySymbol)}`}
              </div>

              <div className="text-sm font-normal text-slate-600 tabular-nums">
                {formatPercent(outputs.netMarginPercent)} net margin · {formatMultiplier(outputs.currentPoas)} POAS
              </div>

              {/* Signature Warm Yellow/Amber Action Button */}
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
                Models {formatCurrency(outputs.totalPlatformFees, currencySymbol)} ({formatPercent(outputs.effectiveTakeRatePercent)}) fees, COGS, and return reserve.
              </p>
            </div>

            {/* 4 Financial KPI Tiles in 2x2 Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Break-Even ROAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatMultiplier(outputs.breakEvenRoas)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate">Kill Threshold Floor</div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Current ROAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatMultiplier(outputs.actualRoas)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Target: {formatMultiplier(targetMetrics.targetRoas)}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Kill-Point CPA</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {outputs.grossProfitBeforeAds > 0 ? (
                    formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)
                  ) : (
                    <span className="text-rose-600 text-sm font-medium">No viable CPA</span>
                  )}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Target CPA: {formatCurrency(targetMetrics.targetCpa, currencySymbol)}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">True POAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatMultiplier(outputs.currentPoas)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate">
                  {outputs.currentPoas !== null && outputs.currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
                </div>
              </div>
            </div>

            {/* Benchmark Key-Value Summary */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs divide-y divide-slate-100 text-xs">
              <div className="flex justify-between items-center pb-2">
                <span className="text-slate-500 font-normal">Gross Contribution (Pre-Ads)</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} ({formatPercent(effectivePrice > 0 ? (outputs.grossProfitBeforeAds / effectivePrice) * 100 : 0)})
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-normal">Effective Platform Take Rate</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {formatPercent(outputs.effectiveTakeRatePercent)} ({formatCurrency(outputs.totalPlatformFees, currencySymbol)})
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500 font-normal">Target CPA ({numTargetMargin}% Margin)</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {formatCurrency(targetMetrics.targetCpa, currencySymbol)} (Target ROAS: {formatMultiplier(targetMetrics.targetRoas)})
                </span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-500 font-normal">Kill Floor CPA</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}
                </span>
              </div>
            </div>

          </div>

        </div>
      </motion.div>

      {/* 4. PER-ORDER CASHFLOW LEDGER (5 COLS) & SENSITIVITY MATRIX (7 COLS) SIDE-BY-SIDE */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 0.4 }}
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
                100% Itemized Deductions
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-sm p-4 sm:p-5">
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Gross Retail Revenue</span>
                <span className="font-medium text-slate-900 tabular-nums">+{formatCurrency(effectivePrice, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Product Sourcing (COGS)</span>
                <span className="font-medium text-rose-600 tabular-nums">-{formatCurrency(numCogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="font-normal text-slate-700">Shipping & Fulfillment</span>
                <span className="text-rose-600 font-medium tabular-nums">-{formatCurrency(numShipping, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Payment Processing ({numProcessingPercent}% + {formatCurrency(numProcessingFixed, currencySymbol)})</span>
                <span className="font-medium text-rose-600 tabular-nums">-{formatCurrency(outputs.processingFee, currencySymbol)}</span>
              </div>
              {outputs.referralFee > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-slate-600 font-normal">Marketplace Referral ({numReferralPercent}%)</span>
                  <span className="font-medium text-rose-600 tabular-nums">-{formatCurrency(outputs.referralFee, currencySymbol)}</span>
                </div>
              )}
              {outputs.refundDragCost > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-slate-600 font-normal">Refund Reserve ({numRefundRate}%)</span>
                  <span className="font-medium text-rose-600 tabular-nums">-{formatCurrency(outputs.refundDragCost, currencySymbol)}</span>
                </div>
              )}
              
              <div className="flex justify-between py-2 font-medium bg-amber-50/80 border border-amber-200/70 px-2.5 rounded-lg my-1">
                <span className="text-slate-900">Contribution Margin (Before Ads)</span>
                <span className="font-medium text-slate-900 tabular-nums">+{formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}</span>
              </div>

              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Target Ad Spend (CPA)</span>
                <span className="font-medium text-rose-600 tabular-nums">-{formatCurrency(effectiveCpa, currencySymbol)}</span>
              </div>
            </div>
          </div>

          <div className={`p-4 sm:p-5 border-t ${
            outputs.netProfit >= 0 ? 'bg-emerald-50/50 border-emerald-200/60' : 'bg-rose-50/50 border-rose-200/60'
          }`}>
            <div className="flex justify-between items-center font-medium text-base">
              <span className="text-slate-900">Net Profit / Order</span>
              <span className={`tabular-nums font-semibold text-lg ${
                outputs.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}>
                {outputs.netProfit >= 0 ? `+${formatCurrency(outputs.netProfit, currencySymbol)}` : `-${formatCurrency(Math.abs(outputs.netProfit), currencySymbol)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic ROAS Sensitivity & Scaling Matrix (7 cols) */}
        <div className="lg:col-span-7 border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-200 gap-2">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-slate-900">
                  ROAS Sensitivity & Scaling Matrix
                </span>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Simulated Net Profit & Implied CPA Across Performance Tiers
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-100 border border-emerald-300" /> Profitable</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-100 border border-rose-300" /> Loss</span>
              </div>
            </div>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-medium bg-slate-50">
                    <th className="py-2.5 px-3 font-medium">Scenario</th>
                    <th className="py-2.5 px-3 font-medium text-right">ROAS</th>
                    <th className="py-2.5 px-3 font-medium text-right">Implied CPA</th>
                    <th className="py-2.5 px-3 font-medium text-right">Net Profit</th>
                    <th className="py-2.5 px-3 font-medium text-right">Margin</th>
                    <th className="py-2.5 px-3 font-medium text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {sensitivityRows.map((row, rIdx) => {
                    const isProfit = row.status === 'profitable';
                    const isLoss = row.status === 'loss';
                    const isBe = row.status === 'break-even';

                    return (
                      <tr key={rIdx} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-slate-800">
                          {row.scenarioName}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium text-slate-900">
                          {formatMultiplier(row.simulatedRoas)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {formatCurrency(row.impliedCpa, currencySymbol)}
                        </td>
                        <td className={`py-2.5 px-3 text-right font-medium ${
                          isProfit ? 'text-emerald-700' : isLoss ? 'text-rose-700' : 'text-slate-800'
                        }`}>
                          {row.netProfit >= 0 ? `+${formatCurrency(row.netProfit, currencySymbol)}` : `-${formatCurrency(Math.abs(row.netProfit), currencySymbol)}`}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {formatPercent(row.netMarginPercent)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-normal ${
                            isProfit
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                              : isBe
                              ? 'bg-amber-50 text-amber-800 border border-amber-200/60'
                              : 'bg-rose-50 text-rose-700 border border-rose-200/60'
                          }`}>
                            {isProfit ? 'Profitable' : isBe ? 'Break-Even' : 'Loss'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 font-normal">
            * Scenarios model exact cash flow tiers derived from your {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} pre-ad unit contribution.
          </p>
        </div>

      </motion.div>

      {/* 5. TARGET ROAS CUSHION, SCALE SIMULATOR & AD VERDICT */}
      <div className="pt-2">
        <BreakEvenAdvancedEngine
          inputs={{
            price: effectivePrice,
            shippingCharged: 0,
            discount: 0,
            cogs: numCogs,
            shippingCost: numShipping,
            referralFeePercent: numReferralPercent,
            listingFeeFixed: 0,
            processingFeePercent: numProcessingPercent,
            processingFeeFixed: numProcessingFixed,
            affiliatePercent: 0,
            offsiteAdsPercent: 0,
            surchargePercent: 0,
            refundRatePercent: numRefundRate,
            adSpendCpa: effectiveCpa,
            additionalCostFixed: 0
          }}
          outputs={outputs}
          currencySymbol={currencySymbol}
        />
      </div>

      {/* 6. IN-CONTENT AD SLOT */}
      <AdSlot position="mid-results" />

      {/* 7. DEDICATED SEO SECTION (PRESERVING 100% DEPTH & COMPLIANCE) */}
      {route.slug === 'break-even-roas-calculator' ? (
        <BreakEvenSeoDeepDive
          price={effectivePrice}
          cogs={numCogs}
          shippingCost={numShipping}
          cpa={effectiveCpa}
          breakEvenRoas={outputs.breakEvenRoas}
          grossProfitBeforeAds={outputs.grossProfitBeforeAds}
          currencySymbol={currencySymbol}
        />
      ) : (
        <RoasCalculatorSeoSection
          price={effectivePrice}
          cogs={numCogs}
          shippingCost={numShipping}
          processingFee={outputs.processingFee}
          cpa={effectiveCpa}
          breakEvenRoas={outputs.breakEvenRoas}
          grossProfitBeforeAds={outputs.grossProfitBeforeAds}
          netProfit={outputs.netProfit}
          netMarginPercent={outputs.netMarginPercent}
          currencySymbol={currencySymbol}
          outputs={outputs}
          inputs={{
            price: effectivePrice,
            shippingCharged: 0,
            discount: 0,
            cogs: numCogs,
            shippingCost: numShipping,
            referralFeePercent: numReferralPercent,
            listingFeeFixed: 0,
            processingFeePercent: numProcessingPercent,
            processingFeeFixed: numProcessingFixed,
            affiliatePercent: 0,
            offsiteAdsPercent: 0,
            surchargePercent: 0,
            refundRatePercent: numRefundRate,
            adSpendCpa: effectiveCpa,
            additionalCostFixed: 0
          }}
        />
      )}

    </div>
  );
};
