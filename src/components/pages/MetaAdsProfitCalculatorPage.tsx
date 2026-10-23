import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import { MetaAdsSeoSection } from '../calculator/MetaAdsSeoSection';
import {
  calculateMetaAdsMetrics,
  formatCurrency,
  formatPercent,
  formatMultiplier,
  MetaAdsInputs
} from '../../utils/calculatorMath';
import {
  Copy,
  Check,
  RotateCcw,
  ArrowRight
} from 'lucide-react';

interface MetaAdsProfitCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol: string;
}

type MetaCalculationMode = 'budget-metrics' | 'direct-orders';

interface NichePreset {
  id: string;
  name: string;
  cpm: number;
  ctr: number;
  cvr: number;
  aov: number;
  cogs: number;
  shipping: number;
  refundRate: number;
  attributionDiscount: number;
}

const META_NICHE_PRESETS: NichePreset[] = [
  {
    id: 'fashion',
    name: 'Apparel',
    cpm: 22.50,
    ctr: 1.85,
    cvr: 2.20,
    aov: 68.00,
    cogs: 18.00,
    shipping: 6.00,
    refundRate: 12.0,
    attributionDiscount: 15.0
  },
  {
    id: 'beauty',
    name: 'Beauty',
    cpm: 26.50,
    ctr: 2.20,
    cvr: 3.40,
    aov: 54.00,
    cogs: 9.50,
    shipping: 4.80,
    refundRate: 2.5,
    attributionDiscount: 20.0
  },
  {
    id: 'supplements',
    name: 'Health',
    cpm: 34.00,
    ctr: 1.95,
    cvr: 2.80,
    aov: 79.00,
    cogs: 14.50,
    shipping: 5.50,
    refundRate: 3.5,
    attributionDiscount: 15.0
  },
  {
    id: 'home',
    name: 'Home',
    cpm: 19.50,
    ctr: 1.60,
    cvr: 2.10,
    aov: 94.00,
    cogs: 29.00,
    shipping: 9.50,
    refundRate: 4.0,
    attributionDiscount: 12.0
  },
  {
    id: 'gadgets',
    name: 'Electronics',
    cpm: 24.00,
    ctr: 1.75,
    cvr: 1.90,
    aov: 129.00,
    cogs: 52.00,
    shipping: 7.50,
    refundRate: 5.5,
    attributionDiscount: 15.0
  }
];

export const MetaAdsProfitCalculatorPage: React.FC<MetaAdsProfitCalculatorPageProps> = ({
  route,
  currencySymbol
}) => {
  // Calculation mode
  const [mode, setMode] = useState<MetaCalculationMode>('budget-metrics');
  const [activePreset, setActivePreset] = useState<string>('fashion');

  // Funnel Inputs
  const [rawAdSpend, setRawAdSpend] = useState<string>('1500.00');
  const [rawCpm, setRawCpm] = useState<string>('22.50');
  const [rawCtr, setRawCtr] = useState<string>('1.85');
  const [rawCvr, setRawCvr] = useState<string>('2.20');
  const [rawDirectOrders, setRawDirectOrders] = useState<string>('28');

  // Product & Order Economics
  const [rawAov, setRawAov] = useState<string>('68.00');
  const [rawCogs, setRawCogs] = useState<string>('18.00');
  const [rawShipping, setRawShipping] = useState<string>('6.00');
  const [rawProcessingPercent, setRawProcessingPercent] = useState<string>('2.9');
  const [rawProcessingFixed, setRawProcessingFixed] = useState<string>('0.30');
  const [rawRefundRate, setRawRefundRate] = useState<string>('12.0');

  // Advanced Overhead & Attribution
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [rawAttributionDiscount, setRawAttributionDiscount] = useState<string>('15.0');
  const [rawAgencyFee, setRawAgencyFee] = useState<string>('0.00');
  const [rawTargetMargin, setRawTargetMargin] = useState<string>('20.0');

  // UI state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Initialize from URL search parameters if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('spend')) setRawAdSpend(params.get('spend')!);
      if (params.get('cpm')) setRawCpm(params.get('cpm')!);
      if (params.get('ctr')) setRawCtr(params.get('ctr')!);
      if (params.get('cvr')) setRawCvr(params.get('cvr')!);
      if (params.get('aov')) setRawAov(params.get('aov')!);
      if (params.get('cogs')) setRawCogs(params.get('cogs')!);
      if (params.get('shipping')) setRawShipping(params.get('shipping')!);
      if (params.get('refund')) setRawRefundRate(params.get('refund')!);
      if (params.get('discount')) {
        setRawAttributionDiscount(params.get('discount')!);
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
  const handleApplyPreset = (preset: NichePreset) => {
    setActivePreset(preset.id);
    setRawCpm(preset.cpm.toFixed(2));
    setRawCtr(preset.ctr.toFixed(2));
    setRawCvr(preset.cvr.toFixed(2));
    setRawAov(preset.aov.toFixed(2));
    setRawCogs(preset.cogs.toFixed(2));
    setRawShipping(preset.shipping.toFixed(2));
    setRawRefundRate(preset.refundRate.toFixed(1));
    setRawAttributionDiscount(preset.attributionDiscount.toFixed(1));
  };

  // Master Calculation Memo
  const metrics = useMemo(() => {
    const inputs: MetaAdsInputs = {
      mode,
      adSpend: Number(rawAdSpend) || 0,
      cpm: Number(rawCpm) || 20,
      ctrPercent: Number(rawCtr) || 0,
      cvrPercent: Number(rawCvr) || 0,
      aov: Number(rawAov) || 0,
      cogsPerUnit: Number(rawCogs) || 0,
      shippingFulfillment: Number(rawShipping) || 0,
      processingFeePercent: Number(rawProcessingPercent) || 0,
      processingFeeFixed: Number(rawProcessingFixed) || 0,
      refundRatePercent: Number(rawRefundRate) || 0,
      agencyManagementFee: Number(rawAgencyFee) || 0,
      targetNetMarginPercent: Number(rawTargetMargin) || 20,
      attributionDiscountPercent: Number(rawAttributionDiscount) || 0,
      directOrdersCount: Number(rawDirectOrders) || 0,
    };
    return calculateMetaAdsMetrics(inputs);
  }, [
    mode,
    rawAdSpend,
    rawCpm,
    rawCtr,
    rawCvr,
    rawDirectOrders,
    rawAov,
    rawCogs,
    rawShipping,
    rawProcessingPercent,
    rawProcessingFixed,
    rawRefundRate,
    rawAgencyFee,
    rawTargetMargin,
    rawAttributionDiscount
  ]);

  // Traffic Light Guidance
  const adTrafficLight = useMemo(() => {
    if (metrics.breakEvenCpa <= 0) {
      return {
        badge: 'Negative Unit Margin',
        recommendation: `Unit margin loses -${formatCurrency(Math.abs(metrics.unitContributionBeforeAds), currencySymbol)} before ads.`
      };
    }
    if (metrics.realizedCpa > metrics.breakEvenCpa) {
      return {
        badge: 'Unprofitable Acquisition',
        recommendation: `Realized CPA (${formatCurrency(metrics.realizedCpa, currencySymbol)}) exceeds Break-Even Kill Floor (${formatCurrency(metrics.breakEvenCpa, currencySymbol)}).`
      };
    }
    if (metrics.targetMaxCpa === null || metrics.realizedCpa > metrics.targetMaxCpa) {
      return {
        badge: 'Margin Squeeze',
        recommendation: `Profitable, but CPA exceeds ${rawTargetMargin}% target margin cap (${metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : 'N/A'}).`
      };
    }
    return {
      badge: 'Target Profitable',
      recommendation: `Realized CPA is within target cap (${formatCurrency(metrics.targetMaxCpa, currencySymbol)}) with ${formatCurrency(metrics.breakEvenCpa - metrics.realizedCpa, currencySymbol)} buffer.`
    };
  }, [metrics, currencySymbol, rawTargetMargin]);

  // Copy Summary to Clipboard
  const handleCopySummary = async () => {
    const text = `META ADS PROFIT & UNIT ECONOMICS REPORT
Platform: Meta Ads (Facebook & Instagram)
----------------------------------------
- Ad Spend: ${formatCurrency(metrics.totalAdSpend, currencySymbol)}
- Realized Revenue: ${formatCurrency(metrics.realizedGrossRevenue, currencySymbol)} (${metrics.realizedOrders} purchases)
- In-Platform ROAS: ${formatMultiplier(metrics.inPlatformRoas)}
- Realized ROAS: ${formatMultiplier(metrics.realizedRoas)}
- True POAS (Profit On Ad Spend): ${formatMultiplier(metrics.poas)}
- Net Cash Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} Net Margin)

UNIT ECONOMICS GUARDRAILS
----------------------------------------
- Average Order Value (AOV): ${formatCurrency(Number(rawAov) || 0, currencySymbol)}
- Unit Contribution (Pre-Ads): ${formatCurrency(metrics.unitContributionBeforeAds, currencySymbol)}
- Realized CPA: ${formatCurrency(metrics.realizedCpa, currencySymbol)}
- Kill Point CPA (Break-Even): ${formatCurrency(metrics.breakEvenCpa, currencySymbol)}
- Required Break-Even ROAS: ${formatMultiplier(metrics.breakEvenRoas)}
- Target Max CPA (${rawTargetMargin}% Net): ${metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : 'N/A'}
- Status: ${adTrafficLight.badge}

Generated via SwiftKitHub: https://roasprofitcalculator.com/meta-ads-profit-calculator`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleReset = () => {
    const fashion = META_NICHE_PRESETS[0];
    handleApplyPreset(fashion);
    setRawAdSpend('1500.00');
    setRawDirectOrders('28');
    setRawProcessingPercent('2.9');
    setRawProcessingFixed('0.30');
    setRawAgencyFee('0.00');
    setRawTargetMargin('20.0');
    setShowAdvanced(false);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 font-sans bg-white text-slate-950">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Marketing & Advertising Calculators', path: '/category/marketing-advertising-calculators' },
          { label: 'Meta Ads Profit Calculator' }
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
            Meta Ads Profit Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
            Simulate real net cash profit after COGS, fulfillment, payment fees, return drag, and Meta view-through attribution overlap.
          </p>
        </div>

        {/* Industry Presets Selector */}
        <div className="flex items-center gap-2 self-start md:self-end shrink-0">
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-2xl shadow-xs gap-1">
            {META_NICHE_PRESETS.map((preset) => {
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
                1. Campaign & Economics Inputs
              </span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-xs border border-slate-200">
                <button
                  onClick={() => setMode('budget-metrics')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    mode === 'budget-metrics'
                      ? 'bg-white text-slate-900 font-medium shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-normal'
                  }`}
                >
                  CPM & CTR Mode
                </button>
                <button
                  onClick={() => setMode('direct-orders')}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    mode === 'direct-orders'
                      ? 'bg-white text-slate-900 font-medium shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-normal'
                  }`}
                >
                  Direct Orders Mode
                </button>
              </div>
            </div>

            {/* Inputs Grid: 2 Columns for spacious readability */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              
              {/* Ad Spend */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Meta Ad Spend
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={rawAdSpend}
                    onChange={(e) => {
                      setRawAdSpend(e.target.value);
                      updateUrlParam('spend', e.target.value);
                    }}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="1500.00"
                  />
                </div>
              </div>

              {/* CPM or Orders */}
              {mode === 'budget-metrics' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Meta CPM (Cost Per 1k Views)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-normal text-sm">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={rawCpm}
                      onChange={(e) => {
                        setRawCpm(e.target.value);
                        updateUrlParam('cpm', e.target.value);
                      }}
                      className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                      placeholder="22.50"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Reported Purchases (Orders)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={rawDirectOrders}
                    onChange={(e) => setRawDirectOrders(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="28"
                  />
                </div>
              )}

              {mode === 'budget-metrics' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Outbound CTR (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        value={rawCtr}
                        onChange={(e) => {
                          setRawCtr(e.target.value);
                          updateUrlParam('ctr', e.target.value);
                        }}
                        className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                        placeholder="1.85"
                      />
                      <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                        %
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Store Conversion Rate CVR (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        value={rawCvr}
                        onChange={(e) => {
                          setRawCvr(e.target.value);
                          updateUrlParam('cvr', e.target.value);
                        }}
                        className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                        placeholder="2.20"
                      />
                      <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                        %
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Product Unit Economics */}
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
                    value={rawAov}
                    onChange={(e) => {
                      setRawAov(e.target.value);
                      updateUrlParam('aov', e.target.value);
                    }}
                    className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="68.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Landed COGS / Unit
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
                    placeholder="18.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Pick, Pack & Shipping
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
                    placeholder="6.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Payment Gateway Processing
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

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Customer Return Rate (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={rawRefundRate}
                    onChange={(e) => {
                      setRawRefundRate(e.target.value);
                      updateUrlParam('refund', e.target.value);
                    }}
                    className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="12.0"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                    %
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Attribution Discount (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    value={rawAttributionDiscount}
                    onChange={(e) => {
                      setRawAttributionDiscount(e.target.value);
                      updateUrlParam('discount', e.target.value);
                    }}
                    className="w-full h-10 pr-8 pl-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums focus:outline-none focus:border-[#EB760C] focus:ring-2 focus:ring-[#EB760C]/20 transition-all shadow-xs"
                    placeholder="15.0"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 font-normal text-xs">
                    %
                  </span>
                </div>
              </div>

            </div>

            {/* Advanced Settings Toggle */}
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-slate-600 hover:text-slate-900 font-normal transition-colors cursor-pointer"
              >
                {showAdvanced ? '− Hide agency fees & target margin rules' : '+ Target margin & agency retainer options'}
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
                        Target Net Margin (%)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={rawTargetMargin}
                        onChange={(e) => {
                          setRawTargetMargin(e.target.value);
                          updateUrlParam('targetMargin', e.target.value);
                        }}
                        className="w-full h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums shadow-xs"
                        placeholder="20.0"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Agency Retainer ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={rawAgencyFee}
                        onChange={(e) => setRawAgencyFee(e.target.value)}
                        className="w-full h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-normal text-slate-900 tabular-nums shadow-xs"
                        placeholder="0.00"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN: LIVE OUTPUT COCKPIT (lg:col-span-5)                         */}
          {/* ========================================================================= */}
          <div className="lg:col-span-5 space-y-3.5">
            
            {/* Hero Result Card: Net Cash Profit */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Modeled Net Cash Profit
                </span>
                <span className="text-xs font-normal px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  {adTrafficLight.badge}
                </span>
              </div>

              {/* Large Hero Metric in Clean Poppins */}
              <div className="text-4xl sm:text-5xl font-medium tracking-tight text-slate-900 tabular-nums">
                {formatCurrency(metrics.netProfit, currencySymbol)}
              </div>

              <div className="text-sm font-normal text-slate-600 tabular-nums">
                {formatPercent(metrics.netMarginPercent)} net margin · {formatMultiplier(metrics.poas)} POAS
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
                Models {rawAttributionDiscount}% attribution overlap and {rawRefundRate}% return drag.
              </p>
            </div>

            {/* 4 Core Financial KPI Tiles in 2x2 Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Reported ROAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatMultiplier(metrics.inPlatformRoas)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Realized: {formatMultiplier(metrics.realizedRoas)}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Break-Even ROAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatMultiplier(metrics.breakEvenRoas)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate">Kill Threshold</div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">Actual CPA</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatCurrency(metrics.realizedCpa, currencySymbol)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate tabular-nums">
                  Floor: {formatCurrency(metrics.breakEvenCpa, currencySymbol)}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="text-[11px] text-slate-500 font-medium uppercase tracking-wider truncate">True POAS</div>
                <div className="text-xl sm:text-2xl font-medium text-slate-900 tracking-tight tabular-nums mt-0.5">
                  {formatMultiplier(metrics.poas)}
                </div>
                <div className="text-xs text-slate-400 font-normal mt-0.5 truncate">
                  {metrics.poas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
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
                {metrics.realizedOrders} Realized Orders
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-sm p-4 sm:p-5">
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Average Order Value (AOV)</span>
                <span className="font-medium text-slate-900 tabular-nums">+{formatCurrency(Number(rawAov) || 0, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Landed Product COGS</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(Number(rawCogs) || 0, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Pick, Pack & Shipping</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(Number(rawShipping) || 0, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Payment Gateway Fees</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency((Number(rawAov) || 0) * (Number(rawProcessingPercent) / 100) + Number(rawProcessingFixed), currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 font-medium bg-amber-50/80 border border-amber-200/70 px-2.5 rounded-lg my-1">
                <span className="text-slate-900">Gross Margin Before Ads</span>
                <span className="font-medium text-slate-900 tabular-nums">+{formatCurrency(metrics.unitContributionBeforeAds, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600 font-normal">Realized CPA (Ad Spend / Order)</span>
                <span className="font-medium text-slate-900 tabular-nums">−{formatCurrency(metrics.realizedCpa, currencySymbol)}</span>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 border-t border-slate-200 bg-white">
            <div className="flex justify-between items-center font-medium text-base">
              <span className="text-slate-900">Net Cash Profit / Order</span>
              <span className={`tabular-nums font-semibold text-lg ${metrics.unitContributionBeforeAds - metrics.realizedCpa >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {formatCurrency(metrics.unitContributionBeforeAds - metrics.realizedCpa, currencySymbol)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Profitability Sensitivity Matrix (7 cols) */}
        <div className="lg:col-span-7 border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-xs p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs sm:text-sm font-medium text-slate-900 uppercase tracking-wider">
                Ad Spend vs. ROAS Profitability Grid
              </h3>
              <span className="text-xs text-slate-400 font-normal">
                5 Scale Tiers
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead>
                  <tr className="bg-white border-b border-slate-200 text-slate-500 font-medium text-xs">
                    <th className="py-2.5 px-3">Spend Tier</th>
                    <th className="py-2.5 px-3 text-right">1.5x ROAS</th>
                    <th className="py-2.5 px-3 text-right">2.0x ROAS</th>
                    <th className="py-2.5 px-3 text-right">2.5x ROAS</th>
                    <th className="py-2.5 px-3 text-right">3.0x ROAS</th>
                    <th className="py-2.5 px-3 text-right">4.0x ROAS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((multiplier) => {
                    const spend = (Number(rawAdSpend) || 1000) * multiplier;
                    const unitContribution = metrics.unitContributionBeforeAds;
                    const aov = Number(rawAov) || 68;

                    const roasCols = [1.5, 2.0, 2.5, 3.0, 4.0].map((targetRoas) => {
                      const estRevenue = spend * targetRoas;
                      const estOrders = aov > 0 ? (estRevenue / aov) : 0;
                      const estPreAdProfit = estOrders * unitContribution;
                      const estNet = estPreAdProfit - spend;
                      return estNet;
                    });

                    const isCurrent = multiplier === 1.0;

                    return (
                      <tr key={multiplier} className={isCurrent ? 'bg-amber-50/80 font-medium border-y border-amber-200/80' : 'hover:bg-slate-50'}>
                        <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap tabular-nums">
                          {formatCurrency(spend, currencySymbol)} {isCurrent && <span className="text-xs text-[#EB760C] font-normal ml-1">(Current)</span>}
                        </td>
                        {roasCols.map((val, idx) => (
                          <td
                            key={idx}
                            className={`py-2.5 px-3 text-right tabular-nums whitespace-nowrap font-normal ${val >= 0 ? 'text-slate-800' : 'text-rose-600'}`}
                          >
                            {formatCurrency(val, currencySymbol)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card Footer: Share with Others */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-normal">
            <span>
              Models {rawAttributionDiscount}% attribution discount and {rawRefundRate}% refund allowance.
            </span>
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 shadow-xs transition-all cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Share Summary
            </button>
          </div>
        </div>

      </motion.div>

      {/* 4. Mid-Content Ad Slot */}
      <AdSlot position="mid-results" />

      {/* 5. DEEP-DIVE SEO, BENCHMARKS, FORMULAS & FAQS (ONE SEAMLESS EDITORIAL FLOW) */}
      <MetaAdsSeoSection
        adSpend={Number(rawAdSpend) || 1500}
        cpm={Number(rawCpm) || 22.5}
        ctr={Number(rawCtr) || 1.85}
        cvr={Number(rawCvr) || 2.2}
        aov={Number(rawAov) || 68}
        cogs={Number(rawCogs) || 18}
        shipping={Number(rawShipping) || 6}
        processingPercent={Number(rawProcessingPercent) || 2.9}
        processingFixed={Number(rawProcessingFixed) || 0.3}
        refundRate={Number(rawRefundRate) || 12}
        attributionDiscount={Number(rawAttributionDiscount) || 15}
        realizedOrders={metrics.realizedOrders}
        realizedRevenue={metrics.realizedGrossRevenue}
        netProfit={metrics.netProfit}
        netMarginPercent={metrics.netMarginPercent}
        inPlatformRoas={metrics.inPlatformRoas}
        realizedRoas={metrics.realizedRoas}
        poas={metrics.poas}
        breakEvenCpa={metrics.breakEvenCpa}
        breakEvenRoas={metrics.breakEvenRoas}
        targetMaxCpa={metrics.targetMaxCpa}
        targetRoas={metrics.targetRoas}
        currencySymbol={currencySymbol}
      />

      {/* 6. Schema.org JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "Meta Ads Profit Calculator",
              "operatingSystem": "All",
              "applicationCategory": "BusinessApplication",
              "description": "Calculate Facebook and Instagram advertising profit, break-even ROAS, POAS, and Kill Point CPA after landed COGS and attribution overlap.",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              }
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": route.faqs.map(f => ({
                "@type": "Question",
                "name": f.question,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": f.answer
                }
              }))
            }
          ])
        }}
      />
    </div>
  );
};