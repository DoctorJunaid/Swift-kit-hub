import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import { calculateProductMarginMetrics, formatCurrency, formatPercent } from '../../utils/calculatorMath';
import {
  DollarSign,
  Percent,
  TrendingUp,
  Scale,
  Copy,
  Check,
  RotateCcw,
  Share2,
  ChevronDown,
  ChevronUp,
  Layers,
  Info,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface ProductMarginCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol: string;
}

type SolverMode = 'cost-and-price' | 'cost-and-margin' | 'cost-and-markup';

export const ProductMarginCalculatorPage: React.FC<ProductMarginCalculatorPageProps> = ({
  route,
  currencySymbol
}) => {
  // Solver Mode
  const [mode, setMode] = useState<SolverMode>('cost-and-price');

  // Raw string input states for precision typing
  const [rawCost, setRawCost] = useState<string>('35.00');
  const [rawPrice, setRawPrice] = useState<string>('85.00');
  const [rawTargetMargin, setRawTargetMargin] = useState<string>('50.0');
  const [rawTargetMarkup, setRawTargetMarkup] = useState<string>('100.0');

  // Optional variable cost inputs
  const [showAdvancedCosts, setShowAdvancedCosts] = useState<boolean>(false);
  const [rawShipping, setRawShipping] = useState<string>('5.50');
  const [rawPackaging, setRawPackaging] = useState<string>('1.50');
  const [rawProcessingPercent, setRawProcessingPercent] = useState<string>('2.9');
  const [rawProcessingFixed, setRawProcessingFixed] = useState<string>('0.30');
  const [rawMarketingCost, setRawMarketingCost] = useState<string>('18.00');

  // Optional overhead & volume inputs
  const [showOverhead, setShowOverhead] = useState<boolean>(false);
  const [rawMonthlyOverhead, setRawMonthlyOverhead] = useState<string>('3500.00');
  const [rawMonthlyUnits, setRawMonthlyUnits] = useState<string>('300');

  // UI state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Initialize from URL params if present
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlMode = params.get('mode') as SolverMode;
      if (urlMode && ['cost-and-price', 'cost-and-margin', 'cost-and-markup'].includes(urlMode)) {
        setMode(urlMode);
      }
      if (params.get('cost')) setRawCost(params.get('cost')!);
      if (params.get('price')) setRawPrice(params.get('price')!);
      if (params.get('margin')) setRawTargetMargin(params.get('margin')!);
      if (params.get('markup')) setRawTargetMarkup(params.get('markup')!);
      if (params.get('shipping')) {
        setRawShipping(params.get('shipping')!);
        setShowAdvancedCosts(true);
      }
      if (params.get('marketing')) {
        setRawMarketingCost(params.get('marketing')!);
        setShowAdvancedCosts(true);
      }
      if (params.get('overhead')) {
        setRawMonthlyOverhead(params.get('overhead')!);
        setShowOverhead(true);
      }
      if (params.get('units')) {
        setRawMonthlyUnits(params.get('units')!);
        setShowOverhead(true);
      }
    }
  }, []);

  // Update URL search parameters statelessly
  const updateUrlParams = (key: string, value: string) => {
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

  // Parsed numeric inputs
  const cost = Math.max(0, parseFloat(rawCost) || 0);
  const price = Math.max(0, parseFloat(rawPrice) || 0);
  const targetMargin = parseFloat(rawTargetMargin) || 0;
  const targetMarkup = parseFloat(rawTargetMarkup) || 0;
  const shippingCost = showAdvancedCosts ? Math.max(0, parseFloat(rawShipping) || 0) : 0;
  const packagingCost = showAdvancedCosts ? Math.max(0, parseFloat(rawPackaging) || 0) : 0;
  const processingFeePercent = showAdvancedCosts ? Math.max(0, parseFloat(rawProcessingPercent) || 0) : 0;
  const processingFeeFixed = showAdvancedCosts ? Math.max(0, parseFloat(rawProcessingFixed) || 0) : 0;
  const marketingCost = showAdvancedCosts ? Math.max(0, parseFloat(rawMarketingCost) || 0) : 0;
  const monthlyOverhead = showOverhead ? Math.max(0, parseFloat(rawMonthlyOverhead) || 0) : 0;
  const monthlyUnits = showOverhead ? Math.max(0, parseInt(rawMonthlyUnits, 10) || 0) : 0;

  // Real-time calculation outputs
  const metrics = useMemo(() => {
    return calculateProductMarginMetrics({
      mode,
      cost,
      price,
      targetMargin,
      targetMarkup,
      shippingCost,
      packagingCost,
      processingFeePercent,
      processingFeeFixed,
      marketingCost,
      monthlyOverhead,
      monthlyUnits,
    });
  }, [
    mode,
    cost,
    price,
    targetMargin,
    targetMarkup,
    shippingCost,
    packagingCost,
    processingFeePercent,
    processingFeeFixed,
    marketingCost,
    monthlyOverhead,
    monthlyUnits,
  ]);

  // Derived effective price for display
  const effectivePrice = metrics.price;

  // Handle Mode Change
  const handleModeChange = (newMode: SolverMode) => {
    setMode(newMode);
    updateUrlParams('mode', newMode);
    // When switching to target modes, seed with current calculated metrics for seamless transition
    if (newMode === 'cost-and-margin' && metrics.grossMarginPercent > 0) {
      setRawTargetMargin(metrics.grossMarginPercent.toFixed(1));
    } else if (newMode === 'cost-and-markup' && metrics.markupPercent > 0) {
      setRawTargetMarkup(metrics.markupPercent.toFixed(1));
    } else if (newMode === 'cost-and-price' && metrics.price > 0) {
      setRawPrice(metrics.price.toFixed(2));
    }
  };

  // Reset to defaults
  const handleReset = () => {
    setMode('cost-and-price');
    setRawCost('35.00');
    setRawPrice('85.00');
    setRawTargetMargin('50.0');
    setRawTargetMarkup('100.0');
    setRawShipping('5.50');
    setRawPackaging('1.50');
    setRawProcessingPercent('2.9');
    setRawProcessingFixed('0.30');
    setRawMarketingCost('18.00');
    setRawMonthlyOverhead('3500.00');
    setRawMonthlyUnits('300');
    setShowAdvancedCosts(false);
    setShowOverhead(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Copy structured report to clipboard
  const handleCopySummary = () => {
    const lines = [
      `📊 Product Margin & Markup Analysis (${route.h1})`,
      `• Cost Price (COGS): ${formatCurrency(cost, currencySymbol)}`,
      `• Selling Price: ${formatCurrency(effectivePrice, currencySymbol)}`,
      `• Gross Profit: ${formatCurrency(metrics.grossProfit, currencySymbol)}`,
      `• Gross Margin: ${formatPercent(metrics.grossMarginPercent)}`,
      `• Markup: ${formatPercent(metrics.markupPercent)}`,
    ];

    if (showAdvancedCosts) {
      lines.push(
        `• Variable Deductions: ${formatCurrency(metrics.totalVariableCost, currencySymbol)} (Shipping: ${formatCurrency(shippingCost, currencySymbol)}, Packaging: ${formatCurrency(packagingCost, currencySymbol)}, Fees: ${formatCurrency(metrics.processingFee, currencySymbol)}, Ad/CPA: ${formatCurrency(marketingCost, currencySymbol)})`,
        `• Net Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} net margin)`
      );
    }

    if (showOverhead && monthlyOverhead > 0) {
      lines.push(
        `• Monthly Overhead: ${formatCurrency(monthlyOverhead, currencySymbol)} | Volume: ${monthlyUnits} units/mo`,
        `• Monthly Net Operating Profit: ${formatCurrency(metrics.projectedMonthlyNetProfit, currencySymbol)}`,
        `• Volume Break-Even: ${metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits} units/month` : 'Unattainable'}`
      );
    }

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  // Margin Health Classification
  const getMarginHealth = (margin: number) => {
    if (margin >= 60) return { label: 'Exceptional Margin', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (margin >= 40) return { label: 'Healthy Margin', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    if (margin >= 20) return { label: 'Moderate Margin', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    if (margin > 0) return { label: 'Thin Margin', color: 'text-orange-700 bg-orange-50 border-orange-200' };
    return { label: 'Negative Margin', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const health = getMarginHealth(metrics.grossMarginPercent);

  // Margin vs Markup Benchmark Tiers
  const marginBenchmarkTiers = [
    { margin: 10, markup: 11.11, multiplier: '1.11x' },
    { margin: 15, markup: 17.65, multiplier: '1.18x' },
    { margin: 20, markup: 25.00, multiplier: '1.25x' },
    { margin: 25, markup: 33.33, multiplier: '1.33x' },
    { margin: 30, markup: 42.86, multiplier: '1.43x' },
    { margin: 33.33, markup: 50.00, multiplier: '1.50x' },
    { margin: 40, markup: 66.67, multiplier: '1.67x' },
    { margin: 50, markup: 100.00, multiplier: '2.00x' },
    { margin: 60, markup: 150.00, multiplier: '2.50x' },
    { margin: 70, markup: 233.33, multiplier: '3.33x' },
    { margin: 75, markup: 300.00, multiplier: '4.00x' },
    { margin: 80, markup: 400.00, multiplier: '5.00x' },
  ];

  // Wholesale Quantity Pricing Tiers
  const wholesaleTiers = [
    { tier: 'Single Unit', qty: 1, discountPct: 0 },
    { tier: 'Small Pack', qty: 5, discountPct: 5 },
    { tier: 'Retail Pack', qty: 25, discountPct: 10 },
    { tier: 'Wholesale Box', qty: 100, discountPct: 15 },
    { tier: 'Distributor Case', qty: 500, discountPct: 20 },
    { tier: 'Master Pallet', qty: 1000, discountPct: 25 },
  ];

  // Visual Breakdown Percentages for Stacked Bar
  const revenueDenominator = effectivePrice > 0 ? effectivePrice : 1;
  const costPct = Math.min(100, (cost / revenueDenominator) * 100);
  const fulfillmentPct = Math.min(100, ((shippingCost + packagingCost) / revenueDenominator) * 100);
  const processingPct = Math.min(100, (metrics.processingFee / revenueDenominator) * 100);
  const marketingPct = Math.min(100, (marketingCost / revenueDenominator) * 100);
  const netProfitPct = metrics.netProfit > 0 ? Math.min(100, (metrics.netProfit / revenueDenominator) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'E-commerce & Shopify Calculators', path: '/category/ecommerce-shopify-calculators' },
          { label: route.targetKeyword || route.h1 }
        ]}
      />

      {/* 2. Top Header & Platform Badge */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3 h-3 mr-1" />
              100% Client-Side Privacy
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              2026 Retail Formula Engine
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-sans">
            {route.h1}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5 max-w-2xl leading-snug">
            {route.subtitle}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleCopySummary}
            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition-colors"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 mr-1.5" />
                Copied Report
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500 mr-1.5" />
                Copy Report
              </>
            )}
          </button>
          <button
            onClick={handleReset}
            className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-50 shadow-2xs transition-colors"
            title="Reset to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. MASTER CALCULATOR CARD */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Solver Mode Navigation Tabs */}
        <div className="bg-slate-50/80 px-4 pt-3 border-b border-slate-200">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Calculation Mode:
          </div>
          <div className="flex flex-wrap gap-2 pb-3">
            <button
              onClick={() => handleModeChange('cost-and-price')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-2xs ${
                mode === 'cost-and-price'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              Mode 1: Cost & Selling Price
            </button>
            <button
              onClick={() => handleModeChange('cost-and-margin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-2xs ${
                mode === 'cost-and-margin'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              Mode 2: Find Price from Target Margin %
            </button>
            <button
              onClick={() => handleModeChange('cost-and-markup')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-2xs ${
                mode === 'cost-and-markup'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              Mode 3: Find Price from Target Markup %
            </button>
          </div>
        </div>

        {/* Inputs & Hero Display Split */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Direct Inputs (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Primary Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Input: Cost of Goods (COGS) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Cost (COGS)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={rawCost}
                    onChange={e => {
                      setRawCost(e.target.value);
                      updateUrlParams('cost', e.target.value);
                    }}
                    className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-base font-semibold text-slate-800 shadow-2xs focus:ring-2 focus:ring-slate-900 focus:outline-none tabular-nums"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Manufacturing, supplier wholesale, or purchase price.
                </p>
              </div>

              {/* Dynamic Second Input depending on Mode */}
              {mode === 'cost-and-price' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Selling Price (Retail)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={rawPrice}
                      onChange={e => {
                        setRawPrice(e.target.value);
                        updateUrlParams('price', e.target.value);
                      }}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-base font-semibold text-slate-800 shadow-2xs focus:ring-2 focus:ring-slate-900 focus:outline-none tabular-nums"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Customer checkout or catalogue sticker price.
                  </p>
                </div>
              )}

              {mode === 'cost-and-margin' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Desired Profit Margin %
                  </label>
                  <div className="relative">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">
                      %
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="99.9"
                      value={rawTargetMargin}
                      onChange={e => {
                        setRawTargetMargin(e.target.value);
                        updateUrlParams('margin', e.target.value);
                      }}
                      className="w-full pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-base font-semibold text-slate-800 shadow-2xs focus:ring-2 focus:ring-slate-900 focus:outline-none tabular-nums"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Profit as percentage of selling price (e.g. 50%).
                  </p>
                </div>
              )}

              {mode === 'cost-and-markup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Desired Markup %
                  </label>
                  <div className="relative">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">
                      %
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={rawTargetMarkup}
                      onChange={e => {
                        setRawTargetMarkup(e.target.value);
                        updateUrlParams('markup', e.target.value);
                      }}
                      className="w-full pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-base font-semibold text-slate-800 shadow-2xs focus:ring-2 focus:ring-slate-900 focus:outline-none tabular-nums"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Percentage added to cost price (e.g. 100% doubles cost).
                  </p>
                </div>
              )}
            </div>

            {/* Quick Margin Preset Chips for Target Margin Mode */}
            {mode === 'cost-and-margin' && (
              <div className="flex items-center space-x-1.5 pt-1">
                <span className="text-[11px] font-medium text-slate-500">Quick Margins:</span>
                {[20, 30, 40, 50, 60, 75].map(m => (
                  <button
                    key={m}
                    onClick={() => {
                      setRawTargetMargin(m.toString());
                      updateUrlParams('margin', m.toString());
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors ${
                      parseFloat(rawTargetMargin) === m
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {m}%
                  </button>
                ))}
              </div>
            )}

            {/* Quick Markup Preset Chips for Target Markup Mode */}
            {mode === 'cost-and-markup' && (
              <div className="flex items-center space-x-1.5 pt-1">
                <span className="text-[11px] font-medium text-slate-500">Quick Markups:</span>
                {[25, 50, 66.7, 100, 150, 300].map(mk => (
                  <button
                    key={mk}
                    onClick={() => {
                      setRawTargetMarkup(mk.toString());
                      updateUrlParams('markup', mk.toString());
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors ${
                      parseFloat(rawTargetMarkup) === mk
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {mk}%
                  </button>
                ))}
              </div>
            )}

            {/* Expandable Section 1: Advanced Variable Logistics & Processing Costs */}
            <div className="border border-slate-200/80 rounded-lg overflow-hidden bg-slate-50/50">
              <button
                type="button"
                onClick={() => setShowAdvancedCosts(!showAdvancedCosts)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-100/60 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    Fulfillment, Payment Fees & Marketing (Optional)
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-slate-500">
                    {showAdvancedCosts ? 'Hide Details' : 'Add Per-Unit Deductions'}
                  </span>
                  {showAdvancedCosts ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </div>
              </button>

              {showAdvancedCosts && (
                <div className="p-3.5 border-t border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Customer Shipping Cost
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={rawShipping}
                        onChange={e => {
                          setRawShipping(e.target.value);
                          updateUrlParams('shipping', e.target.value);
                        }}
                        className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Packaging & Inserts
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={rawPackaging}
                        onChange={e => setRawPackaging(e.target.value)}
                        className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Payment Gateway Processing
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="relative">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={rawProcessingPercent}
                          onChange={e => setRawProcessingPercent(e.target.value)}
                          className="w-full pr-5 pl-2 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                      </div>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{currencySymbol}</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={rawProcessingFixed}
                          onChange={e => setRawProcessingFixed(e.target.value)}
                          className="w-full pl-5 pr-2 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Marketing / Ad CPA Allocation
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={rawMarketingCost}
                        onChange={e => {
                          setRawMarketingCost(e.target.value);
                          updateUrlParams('marketing', e.target.value);
                        }}
                        className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Expandable Section 2: Fixed Monthly Overhead & Volume Break-Even */}
            <div className="border border-slate-200/80 rounded-lg overflow-hidden bg-slate-50/50">
              <button
                type="button"
                onClick={() => setShowOverhead(!showOverhead)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-100/60 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Scale className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    Monthly Overhead & Volume Break-Even
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-slate-500">
                    {showOverhead ? 'Hide Details' : 'Simulate Rent & Overhead'}
                  </span>
                  {showOverhead ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </div>
              </button>

              {showOverhead && (
                <div className="p-3.5 border-t border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Total Monthly Fixed Overhead
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="50"
                        min="0"
                        value={rawMonthlyOverhead}
                        onChange={e => {
                          setRawMonthlyOverhead(e.target.value);
                          updateUrlParams('overhead', e.target.value);
                        }}
                        className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Rent, salaries, Shopify/software fees, storage.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Projected Monthly Units Sold
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="10"
                        min="1"
                        value={rawMonthlyUnits}
                        onChange={e => {
                          setRawMonthlyUnits(e.target.value);
                          updateUrlParams('units', e.target.value);
                        }}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md tabular-nums focus:ring-1 focus:ring-slate-900 focus:outline-none"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Estimated monthly order volume to amortize overhead.
                    </p>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Hero Metrics Scorecard (5 Cols) */}
          <div className="lg:col-span-5 bg-slate-50 rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-4">
            
            {/* Top Scorecard Header */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Calculated Economics
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${health.color}`}>
                  {health.label}
                </span>
              </div>

              {/* Primary Output: Selling Price */}
              <div className="pt-3 pb-2">
                <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Target Selling Price
                </div>
                <div className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                  {formatCurrency(effectivePrice, currencySymbol)}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cost: {formatCurrency(cost, currencySymbol)} • Profit per unit: {formatCurrency(metrics.grossProfit, currencySymbol)}
                </p>
              </div>

              {/* Two-Column Core Metric Tiles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">Gross Margin</div>
                  <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatPercent(metrics.grossMarginPercent)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    (Profit ÷ Selling Price)
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">Markup</div>
                  <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatPercent(metrics.markupPercent)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    (Profit ÷ Cost Price)
                  </div>
                </div>
              </div>

              {/* Advanced Net Profit Display if enabled */}
              {showAdvancedCosts && (
                <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase">Net Profit (Post-Fulfillment & Ads)</div>
                      <div className="text-lg font-bold text-emerald-600 tabular-nums mt-0.5">
                        {formatCurrency(metrics.netProfit, currencySymbol)}{' '}
                        <span className="text-xs font-semibold text-slate-500">
                          ({formatPercent(metrics.netMarginPercent)} net)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Total landed cost: {formatCurrency(metrics.totalVariableCost, currencySymbol)}
                  </div>
                </div>
              )}

              {/* Overhead & Volume Break-Even Summary if enabled */}
              {showOverhead && monthlyOverhead > 0 && (
                <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase">Volume Break-Even</div>
                      <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                        {metrics.breakEvenUnits !== null ? (
                          <>
                            {metrics.breakEvenUnits}{' '}
                            <span className="text-xs font-normal text-slate-500">units / month</span>
                          </>
                        ) : (
                          <span className="text-sm font-semibold text-rose-600">Unattainable</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] font-semibold text-slate-500 uppercase">Projected Net</div>
                      <div className={`text-base font-bold tabular-nums mt-0.5 ${metrics.projectedMonthlyNetProfit >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                        {formatCurrency(metrics.projectedMonthlyNetProfit, currencySymbol)}
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Monthly Revenue: {formatCurrency(metrics.projectedMonthlyRevenue, currencySymbol)} @ {monthlyUnits} units
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Quick Insight Callout */}
            <div className="bg-white/80 p-3 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed">
              <div className="flex items-start space-x-2">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Multiplier:</strong> Selling price is{' '}
                  <span className="font-semibold text-slate-900">
                    {(effectivePrice / (cost || 1)).toFixed(2)}x
                  </span>{' '}
                  your product cost. Every {currencySymbol}1.00 in cost generates{' '}
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(metrics.grossProfit, currencySymbol)}
                  </span>{' '}
                  gross profit.
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Visual Revenue Allocation Bar */}
        <div className="px-4 sm:px-6 py-4 bg-slate-50/70 border-t border-slate-200">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
            <span>Visual Selling Price Allocation</span>
            <span className="font-mono text-slate-500">{formatCurrency(effectivePrice, currencySymbol)} (100%)</span>
          </div>

          <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-200">
            <div
              style={{ width: `${costPct}%` }}
              className="bg-slate-700 transition-all duration-300"
              title={`COGS: ${costPct.toFixed(1)}%`}
            />
            {fulfillmentPct > 0 && (
              <div
                style={{ width: `${fulfillmentPct}%` }}
                className="bg-blue-500 transition-all duration-300"
                title={`Shipping & Packaging: ${fulfillmentPct.toFixed(1)}%`}
              />
            )}
            {processingPct > 0 && (
              <div
                style={{ width: `${processingPct}%` }}
                className="bg-amber-500 transition-all duration-300"
                title={`Payment Fees: ${processingPct.toFixed(1)}%`}
              />
            )}
            {marketingPct > 0 && (
              <div
                style={{ width: `${marketingPct}%` }}
                className="bg-purple-500 transition-all duration-300"
                title={`Marketing/CPA: ${marketingPct.toFixed(1)}%`}
              />
            )}
            {netProfitPct > 0 && (
              <div
                style={{ width: `${netProfitPct}%` }}
                className="bg-emerald-500 transition-all duration-300"
                title={`Net Profit: ${netProfitPct.toFixed(1)}%`}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-[11px] text-slate-600">
            <span className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 mr-1.5" />
              COGS ({costPct.toFixed(1)}%)
            </span>
            {fulfillmentPct > 0 && (
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 mr-1.5" />
                Shipping & Packaging ({fulfillmentPct.toFixed(1)}%)
              </span>
            )}
            {processingPct > 0 && (
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 mr-1.5" />
                Processing ({processingPct.toFixed(1)}%)
              </span>
            )}
            {marketingPct > 0 && (
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-sm bg-purple-500 mr-1.5" />
                Marketing ({marketingPct.toFixed(1)}%)
              </span>
            )}
            {netProfitPct > 0 && (
              <span className="flex items-center font-semibold text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 mr-1.5" />
                Net Profit ({netProfitPct.toFixed(1)}%)
              </span>
            )}
          </div>
        </div>

      </div>

      {/* 4. MARGIN VS MARKUP CONVERSION REFERENCE TABLE */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Margin vs. Markup Conversion Table
            </h2>
            <p className="text-xs text-slate-500">
              Standard retail reference benchmarks for a {formatCurrency(cost, currencySymbol)} product cost.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded">
            Selling Price = Cost ÷ (1 - Margin)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Desired Margin</th>
                <th className="py-2.5 px-3 font-semibold">Equivalent Markup</th>
                <th className="py-2.5 px-3 font-semibold">Price Multiplier</th>
                <th className="py-2.5 px-3 font-semibold">Required Retail Price</th>
                <th className="py-2.5 px-3 font-semibold">Unit Gross Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marginBenchmarkTiers.map((tier, idx) => {
                const targetPriceForTier = cost > 0 ? cost / (1 - (tier.margin / 100)) : 0;
                const profitForTier = targetPriceForTier - cost;
                const isClosest = Math.abs(metrics.grossMarginPercent - tier.margin) < 5;

                return (
                  <tr
                    key={idx}
                    className={`transition-colors ${
                      isClosest ? 'bg-amber-50/70 font-medium' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {tier.margin}%
                      {isClosest && (
                        <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-amber-200 text-amber-900 font-bold">
                          Current Tier
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">
                      {tier.markup.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-mono">
                      {tier.multiplier}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {formatCurrency(targetPriceForTier, currencySymbol)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-700 font-semibold">
                      {formatCurrency(profitForTier, currencySymbol)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. WHOLESALE & VOLUME TIER PRICING MATRIX */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tiered Wholesale & Volume Pricing Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Simulate volume discounts, order quantities, and batch gross revenue.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded">
            Cost Basis: {formatCurrency(cost, currencySymbol)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Tier Category</th>
                <th className="py-2.5 px-3 font-semibold">Quantity</th>
                <th className="py-2.5 px-3 font-semibold">Discount</th>
                <th className="py-2.5 px-3 font-semibold">Tier Unit Price</th>
                <th className="py-2.5 px-3 font-semibold">Unit Profit</th>
                <th className="py-2.5 px-3 font-semibold">Tier Margin</th>
                <th className="py-2.5 px-3 font-semibold">Total Batch Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wholesaleTiers.map((t, idx) => {
                const tierPrice = effectivePrice * (1 - t.discountPct / 100);
                const tierProfit = tierPrice - cost;
                const tierMargin = tierPrice > 0 ? (tierProfit / tierPrice) * 100 : 0;
                const batchProfit = tierProfit * t.qty;

                return (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {t.tier}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 tabular-nums">
                      {t.qty.toLocaleString()} units
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-mono">
                      {t.discountPct > 0 ? `-${t.discountPct}%` : 'Standard'}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {formatCurrency(tierPrice, currencySymbol)}
                    </td>
                    <td className={`py-2.5 px-3 font-mono font-semibold ${tierProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {formatCurrency(tierProfit, currencySymbol)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 tabular-nums">
                      {tierMargin.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {formatCurrency(batchProfit, currencySymbol)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. In-Content Ad Placement */}
      <AdSlot position="mid-results" />

      {/* 7. EDUCATIONAL GUIDE: MARGIN VS MARKUP DEEP DIVE */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6 text-slate-700 text-sm">
        
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            The Critical Difference Between Profit Margin and Markup
          </h2>
          <p className="leading-relaxed mb-3">
            In retail and e-commerce, confusing <strong>profit margin</strong> with <strong>markup</strong> is the single most common mathematical mistake that causes merchant insolvency. While both metrics measure profitability, they use completely different denominators:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <h3 className="font-bold text-slate-900 text-sm mb-1">Profit Margin (%)</h3>
              <p className="text-xs text-slate-600 mb-2">
                Profit margin represents how much profit you keep out of every revenue dollar collected from customers:
              </p>
              <div className="bg-white p-2.5 rounded border border-slate-200 font-mono text-xs font-semibold text-slate-800">
                Margin % = ((Selling Price - Cost) ÷ Selling Price) × 100
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                <strong>Example:</strong> A $50 cost sold for $100 yields a $50 profit. Margin = ($50 ÷ $100) = <strong>50%</strong>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <h3 className="font-bold text-slate-900 text-sm mb-1">Markup (%)</h3>
              <p className="text-xs text-slate-600 mb-2">
                Markup represents the percentage added on top of your product cost to establish the retail selling price:
              </p>
              <div className="bg-white p-2.5 rounded border border-slate-200 font-mono text-xs font-semibold text-slate-800">
                Markup % = ((Selling Price - Cost) ÷ Cost) × 100
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                <strong>Example:</strong> A $50 cost sold for $100 yields a $50 profit. Markup = ($50 ÷ $50) = <strong>100%</strong>.
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900">
            <strong>Key Warning:</strong> If you desire a 50% profit margin and mistakenly apply a 50% markup, you will price your $50 product at $75 instead of $100, earning only a 33.3% margin.
          </div>
        </div>

        {/* Tactical Levers Section */}
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            3 Practical Strategies to Protect E-Commerce Product Margins
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold text-xs mb-2">
                2.0x Keystone Anchor
              </span>
              <h4 className="font-bold text-slate-900 text-xs mb-1">
                Establish Keystone Pricing
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Wholesale your products at 2x manufacturing cost, allowing retail partners to markup another 2x to maintain 50% retail margins.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold text-xs mb-2">
                Absorb Merchant Fees
              </span>
              <h4 className="font-bold text-slate-900 text-xs mb-1">
                Factor 2.9% + $0.30 Into Sticker Price
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Never calculate retail price solely from COGS. Add payment processing and packaging before applying markup to preserve take-home profit.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold text-xs mb-2">
                Volume Scaling
              </span>
              <h4 className="font-bold text-slate-900 text-xs mb-1">
                Amortize Fixed Monthly Overhead
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track your monthly break-even unit volume so fixed costs like software subscriptions and warehouse rent do not eat operating cash flow.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive FAQ Section */}
        <div className="pt-4 border-t border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Frequently Asked Questions: Product Margins & Pricing
          </h3>
          <div className="space-y-3">
            {route.faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50/50"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full p-3.5 text-left flex items-center justify-between text-xs font-semibold text-slate-900 hover:bg-slate-100/60 transition-colors"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 ml-2" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="p-3.5 pt-0 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
