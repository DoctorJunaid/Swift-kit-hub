import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import {
  calculateMetaAdsMetrics,
  formatCurrency,
  formatPercent,
  formatMultiplier,
  MetaAdsInputs
} from '../../utils/calculatorMath';
import {
  DollarSign,
  TrendingUp,
  Percent,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  ShieldAlert,
  Zap,
  Layers,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Target,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Info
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
  description: string;
}

const META_NICHE_PRESETS: NichePreset[] = [
  {
    id: 'fashion',
    name: 'Apparel & Fashion',
    cpm: 22.50,
    ctr: 1.85,
    cvr: 2.20,
    aov: 68.00,
    cogs: 18.00,
    shipping: 6.00,
    refundRate: 12.0,
    attributionDiscount: 15.0,
    description: 'Moderate CPMs with high customer return rates (sizing exchanges) and dynamic seasonal creatives.'
  },
  {
    id: 'beauty',
    name: 'Beauty & Cosmetics',
    cpm: 26.50,
    ctr: 2.20,
    cvr: 3.40,
    aov: 54.00,
    cogs: 9.50,
    shipping: 4.80,
    refundRate: 2.5,
    attributionDiscount: 20.0,
    description: 'High engagement video hooks, strong subscription reorders, and low return rates.'
  },
  {
    id: 'supplements',
    name: 'Health & Supplements',
    cpm: 34.00,
    ctr: 1.95,
    cvr: 2.80,
    aov: 79.00,
    cogs: 14.50,
    shipping: 5.50,
    refundRate: 3.5,
    attributionDiscount: 15.0,
    description: 'Competitive auction bidding with high 75%+ gross margins to absorb rising summer/Q4 CPMs.'
  },
  {
    id: 'home',
    name: 'Home Goods & Decor',
    cpm: 19.50,
    ctr: 1.60,
    cvr: 2.10,
    aov: 94.00,
    cogs: 29.00,
    shipping: 9.50,
    refundRate: 4.0,
    attributionDiscount: 12.0,
    description: 'Visual feed placements, larger average order values, and bulkier shipping freight costs.'
  },
  {
    id: 'gadgets',
    name: 'Electronics & Gadgets',
    cpm: 24.00,
    ctr: 1.75,
    cvr: 1.90,
    aov: 129.00,
    cogs: 52.00,
    shipping: 7.50,
    refundRate: 5.5,
    attributionDiscount: 15.0,
    description: 'Lower gross margin profile requiring tight Kill Point CPA guardrails before scaling.'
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
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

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

  // Traffic Light Rule & Guidance
  const adTrafficLight = useMemo(() => {
    if (metrics.breakEvenCpa <= 0) {
      return {
        status: 'kill',
        badge: '🔴 NEGATIVE PRE-AD CONTRIBUTION',
        textColor: 'text-rose-600',
        bgColor: 'bg-rose-50 border-rose-200',
        recommendation: `Unit economics are underwater before ad spend (-${formatCurrency(Math.abs(metrics.unitContributionBeforeAds), currencySymbol)} margin). Every order loses money even at $0 CPA. Increase AOV or lower sourcing/shipping before advertising.`
      };
    }
    if (metrics.realizedCpa > metrics.breakEvenCpa) {
      return {
        status: 'kill',
        badge: '🔴 KILL / PAUSE AD SET',
        textColor: 'text-rose-600',
        bgColor: 'bg-rose-50 border-rose-200',
        recommendation: `Realized CPA (${formatCurrency(metrics.realizedCpa, currencySymbol)}) exceeds your Kill Point CPA floor (${formatCurrency(metrics.breakEvenCpa, currencySymbol)}). You are burning cash on customer acquisition. Cut non-performing creatives immediately.`
      };
    }
    if (metrics.targetMaxCpa === null || metrics.realizedCpa > metrics.targetMaxCpa) {
      return {
        status: 'caution',
        badge: '🟡 MARGIN SQUEEZE (MAINTAIN)',
        textColor: 'text-amber-600',
        bgColor: 'bg-amber-50 border-amber-200',
        recommendation: `Realized CPA (${formatCurrency(metrics.realizedCpa, currencySymbol)}) is profitable per unit, but above your Target CPA cap (${metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : 'N/A'}). Maintain current budget; do not increase daily ad spend yet.`
      };
    }
    return {
      status: 'scale',
      badge: '🟢 TARGET ZONE (SCALE READY)',
      textColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50 border-emerald-200',
      recommendation: `Realized CPA (${formatCurrency(metrics.realizedCpa, currencySymbol)}) is below your Target CPA cap (${formatCurrency(metrics.targetMaxCpa, currencySymbol)}). You have ${formatCurrency(metrics.breakEvenCpa - metrics.realizedCpa, currencySymbol)} in margin safety headroom. Consider a 15%–20% daily budget increase.`
    };
  }, [metrics, currencySymbol]);

  // Revenue Allocation Bar Calculations
  const revenueDenominator = metrics.realizedGrossRevenue > 0 ? metrics.realizedGrossRevenue : 1;
  const cogsPct = Math.min(100, (metrics.totalCogs / revenueDenominator) * 100);
  const feesAndShippingPct = Math.min(100, ((metrics.totalShipping + metrics.totalProcessingFees + metrics.totalRefundLoss) / revenueDenominator) * 100);
  const adSpendPct = Math.min(100, (metrics.totalAdSpend / revenueDenominator) * 100);
  const netCashPct = metrics.netProfit > 0 ? Math.min(100, (metrics.netProfit / revenueDenominator) * 100) : 0;

  // Copy Summary to Clipboard
  const handleCopySummary = async () => {
    const text = `📊 META ADS PROFIT & UNIT ECONOMICS REPORT
Platform: Meta Ads (Facebook & Instagram)
----------------------------------------
• Ad Spend: ${formatCurrency(metrics.totalAdSpend, currencySymbol)}
• Realized Revenue: ${formatCurrency(metrics.realizedGrossRevenue, currencySymbol)} (${metrics.realizedOrders} purchases)
• In-Platform ROAS: ${formatMultiplier(metrics.inPlatformRoas)}
• Realized ROAS (Post-Discount): ${formatMultiplier(metrics.realizedRoas)}
• True POAS (Profit On Ad Spend): ${formatMultiplier(metrics.poas)}
• Net Cash Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} Net Margin)

UNIT ECONOMICS GUARDRAILS
----------------------------------------
• Average Order Value (AOV): ${formatCurrency(Number(rawAov) || 0, currencySymbol)}
• Unit Contribution (Pre-Ads): ${formatCurrency(metrics.unitContributionBeforeAds, currencySymbol)}
• Realized CPA: ${formatCurrency(metrics.realizedCpa, currencySymbol)}
• Kill Point CPA (Break-Even): ${formatCurrency(metrics.breakEvenCpa, currencySymbol)}
• Required Break-Even ROAS: ${formatMultiplier(metrics.breakEvenRoas)}
• Target Max CPA (${rawTargetMargin}% Net): ${metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : 'N/A'}
• Decision Verdict: ${adTrafficLight.badge}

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
    <div className="max-w-6xl mx-auto space-y-6">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Marketing & Advertising Calculators', path: '/category/marketing-advertising-calculators' },
          { label: 'Meta Ads Profit Calculator' }
        ]}
      />

      {/* 2. Top Header & Platform Badges */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Zap className="w-3 h-3 mr-1 text-blue-600" />
              Meta Advantage+ & Feed Engine
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3 h-3 mr-1 text-emerald-600" />
              Client-Side Privacy Verified
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            <span>Meta Ads Profit Calculator</span>
            <span className="text-slate-300 font-light mx-2.5 hidden sm:inline">—</span>
            <span className="text-slate-600 font-semibold text-lg sm:text-2xl block sm:inline mt-1 sm:mt-0">
              Facebook & Instagram ROAS Simulator
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 font-normal mt-2.5 max-w-3xl leading-relaxed">
            Model true net cash profit after manufacturing COGS, merchant payment fees, customer return drag, and Meta view-through attribution overlap.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 shrink-0 self-start md:mt-1">
          <button
            onClick={handleCopySummary}
            className="inline-flex items-center px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition-all"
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
            className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 shadow-2xs transition-all"
            title="Reset to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. NICHE BENCHMARK PRESET SELECTOR */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-slate-700" />
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              2026 Meta Ads Industry Presets
            </h2>
          </div>
          <span className="text-[11px] text-slate-400 font-normal">
            Auto-fills verified e-commerce auction rates
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {META_NICHE_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleApplyPreset(preset)}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                  {preset.name}
                </div>
                <div className={`text-[11px] mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  ${preset.cpm} CPM • ${preset.aov} AOV
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. MASTER CALCULATOR CARD */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Mode Selector Header */}
        <div className="bg-slate-50/80 px-4 sm:px-6 pt-3.5 pb-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Funnel Modeling Mode:
            </span>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setMode('budget-metrics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'budget-metrics'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              Mode 1: Funnel Metrics (CPM & CTR)
            </button>
            <button
              onClick={() => setMode('direct-orders')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'direct-orders'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              Mode 2: Direct Orders & Spend
            </button>
          </div>
        </div>

        {/* Inputs & Outputs 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-7 p-4 sm:p-6 space-y-5">
            
            {/* Group 1: Advertising Auction Inputs */}
            <div>
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>1. Meta Ad Campaign Budget & Delivery</span>
                <span className="text-[11px] font-normal text-slate-500">Facebook & Instagram feeds</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Meta Ad Spend ({currencySymbol})
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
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
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                      placeholder="1500.00"
                    />
                  </div>
                </div>

                {mode === 'budget-metrics' ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Meta CPM (Cost Per 1,000 Views)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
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
                        className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                        placeholder="22.50"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Reported Meta Purchases (Orders)
                    </label>
                    <input
                      type="number"
                      step="1"
                      value={rawDirectOrders}
                      onChange={(e) => setRawDirectOrders(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                      placeholder="28"
                    />
                  </div>
                )}

                {mode === 'budget-metrics' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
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
                          className="w-full pr-7 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                          placeholder="1.85"
                        />
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
                          %
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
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
                          className="w-full pr-7 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                          placeholder="2.20"
                        />
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
                          %
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Group 2: Product & Unit Economics */}
            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>2. Product Unit Economics</span>
                <span className="text-[11px] font-normal text-slate-500">Per-order baseline</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Average Order Value (AOV)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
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
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                      placeholder="68.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Landed COGS / Unit
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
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
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                      placeholder="18.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pick, Pack & Shipping
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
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
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                      placeholder="6.00"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Group 3: Gateway Fees & Refunds */}
            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>3. Merchant Processing & Returns</span>
                <span className="text-[11px] font-normal text-slate-500">Real transaction drag</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Payment Processing Fee
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        step="0.1"
                        value={rawProcessingPercent}
                        onChange={(e) => setRawProcessingPercent(e.target.value)}
                        className="w-full pr-7 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                        placeholder="2.9"
                      />
                      <span className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400 text-xs">
                        %
                      </span>
                    </div>
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 text-xs">
                        +
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={rawProcessingFixed}
                        onChange={(e) => setRawProcessingFixed(e.target.value)}
                        className="w-full pl-6 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                        placeholder="0.30"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Customer Refund / Return Rate (%)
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
                      className="w-full pr-7 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                      placeholder="12.0"
                    />
                    <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-medium">
                      %
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Advanced Toggle (Attribution Realism & Target Margins) */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="inline-flex items-center text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
              >
                {showAdvanced ? (
                  <ChevronUp className="w-3.5 h-3.5 mr-1 text-slate-500" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 mr-1 text-slate-500" />
                )}
                {showAdvanced ? 'Hide Advanced Attribution & Target Rules' : 'Show Advanced Attribution & Target Rules'}
              </button>

              {showAdvanced && (
                <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Meta Attribution Discount (%)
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
                          className="w-full pr-7 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                          placeholder="15.0"
                        />
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs">
                          %
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Discounts phantom 1-day view-through purchases.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Target Net Margin (%)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.5"
                          value={rawTargetMargin}
                          onChange={(e) => {
                            setRawTargetMargin(e.target.value);
                            updateUrlParam('targetMargin', e.target.value);
                          }}
                          className="w-full pr-7 pl-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                          placeholder="20.0"
                        />
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs">
                          %
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Desired bottom-line cash margin.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Agency / Tool Retainer ({currencySymbol})
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs">
                          {currencySymbol}
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={rawAgencyFee}
                          onChange={(e) => setRawAgencyFee(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                          placeholder="0.00"
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Monthly media buying software cost.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Live KPI Cards & Decision Engine */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-slate-50/50 flex flex-col justify-between space-y-5">
            
            {/* Top Traffic Light Verdict Card */}
            <div className={`p-4 rounded-xl border ${adTrafficLight.bgColor} transition-all`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-xs font-bold ${adTrafficLight.textColor}`}>
                  {adTrafficLight.badge}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 uppercase">
                  Safety: {metrics.scalingSafetyRatio}x
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-normal">
                {adTrafficLight.recommendation}
              </p>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 gap-3">
              
              {/* Card 1: Net Cash Profit */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Net Cash Profit
                </div>
                <div className={`text-xl font-extrabold tracking-tight mt-1 ${
                  metrics.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}>
                  {formatCurrency(metrics.netProfit, currencySymbol)}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                  {formatPercent(metrics.netMarginPercent)} net margin
                </div>
              </div>

              {/* Card 2: True POAS */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                  <span>True POAS</span>
                  <span className="text-[10px] text-slate-400 font-normal">Profit/Ad</span>
                </div>
                <div className={`text-xl font-extrabold tracking-tight mt-1 ${
                  metrics.poas > 0 ? 'text-slate-900' : 'text-rose-600'
                }`}>
                  {formatMultiplier(metrics.poas)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {metrics.poas > 0 ? 'Cash positive per $1 ad' : 'Ad spend burns margin'}
                </div>
              </div>

              {/* Card 3: Realized vs Kill Point CPA */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Realized CPA
                </div>
                <div className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">
                  {formatCurrency(metrics.realizedCpa, currencySymbol)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Kill Point: <strong className="text-slate-700">{formatCurrency(metrics.breakEvenCpa, currencySymbol)}</strong>
                </div>
              </div>

              {/* Card 4: In-Platform vs Realized ROAS */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                  <span>Reported ROAS</span>
                  <span className="text-[10px] text-slate-400 font-normal">In-Meta</span>
                </div>
                <div className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">
                  {formatMultiplier(metrics.inPlatformRoas)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Break-Even: <strong className="text-slate-700">{formatMultiplier(metrics.breakEvenRoas)}</strong>
                </div>
              </div>

            </div>

            {/* Quick Summary Metrics */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Impressions / Clicks:</span>
                <span className="font-semibold text-slate-900">
                  {metrics.impressions.toLocaleString()} views • {metrics.clicks.toLocaleString()} clicks ({formatCurrency(metrics.cpc, currencySymbol)} CPC)
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Purchases (Meta vs Realized):</span>
                <span className="font-semibold text-slate-900">
                  {metrics.orders} reported ➔ {metrics.realizedOrders} realized net
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Target Max CPA ({rawTargetMargin}% margin):</span>
                <span className="font-semibold text-slate-900">
                  {metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 pt-1.5 border-t border-slate-100">
                <span>Pre-Ad Unit Contribution:</span>
                <span className="font-bold text-slate-900">
                  {formatCurrency(metrics.unitContributionBeforeAds, currencySymbol)} / unit ({formatPercent((metrics.unitContributionBeforeAds / (Number(rawAov) || 1)) * 100)})
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* 5. VISUAL ALLOCATION BAR */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
          <span className="font-bold text-slate-900 uppercase tracking-wider">
            Realized Gross Revenue Allocation ({formatCurrency(metrics.realizedGrossRevenue, currencySymbol)})
          </span>
          <span className="text-slate-500 text-[11px]">
            Percentage of total revenue consumed by costs vs retained profit
          </span>
        </div>

        {/* Multi-segment Progress Bar */}
        <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-100">
          <div
            style={{ width: `${cogsPct}%` }}
            className="bg-blue-500 h-full transition-all"
            title={`COGS: ${cogsPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${feesAndShippingPct}%` }}
            className="bg-amber-400 h-full transition-all"
            title={`Fulfillment & Fees: ${feesAndShippingPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${adSpendPct}%` }}
            className="bg-rose-500 h-full transition-all"
            title={`Meta Ad Spend: ${adSpendPct.toFixed(1)}%`}
          />
          <div
            style={{ width: `${netCashPct}%` }}
            className="bg-emerald-500 h-full transition-all"
            title={`Net Cash Profit: ${netCashPct.toFixed(1)}%`}
          />
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
            <span className="text-slate-600 truncate">COGS ({cogsPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
            <span className="text-slate-600 truncate">Fees & Returns ({feesAndShippingPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
            <span className="text-slate-600 truncate">Meta Ad Spend ({adSpendPct.toFixed(1)}%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-slate-600 font-semibold truncate">Net Cash ({netCashPct.toFixed(1)}%)</span>
          </div>
        </div>
      </div>

      {/* 6. WATERFALL DOCK: FULL CAMPAIGN RECONCILIATION */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Campaign Cash Flow Waterfall
            </h3>
            <p className="text-xs text-slate-500 font-normal mt-0.5">
              Reconciliation from top-line Meta gross sales to take-home bank balance
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-700">
            {metrics.realizedOrders} Realized Orders
          </span>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between py-1">
            <span className="font-semibold text-slate-800">1. Realized Gross Revenue ({metrics.realizedOrders} × {formatCurrency(Number(rawAov) || 0, currencySymbol)})</span>
            <span className="font-bold text-slate-900">+{formatCurrency(metrics.realizedGrossRevenue, currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-1 text-slate-600">
            <span>2. Landed Product COGS ({metrics.realizedOrders} × {formatCurrency(Number(rawCogs) || 0, currencySymbol)})</span>
            <span className="font-semibold text-rose-600">-{formatCurrency(metrics.totalCogs, currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-1 text-slate-600">
            <span>3. Pick, Pack & Shipping ({metrics.realizedOrders} × {formatCurrency(Number(rawShipping) || 0, currencySymbol)})</span>
            <span className="font-semibold text-rose-600">-{formatCurrency(metrics.totalShipping, currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-1 text-slate-600">
            <span>4. Merchant Payment Processing Fees (2.9% + $0.30)</span>
            <span className="font-semibold text-rose-600">-{formatCurrency(metrics.totalProcessingFees, currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-1 text-slate-600">
            <span>5. Unrecoverable Return Drag ({rawRefundRate}% refund rate on shipping & gateway)</span>
            <span className="font-semibold text-rose-600">-{formatCurrency(metrics.totalRefundLoss, currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-1.5 px-3 rounded-lg bg-slate-50 font-semibold text-slate-800">
            <span>Gross Contribution Before Advertising</span>
            <span className="text-slate-900">+{formatCurrency(metrics.realizedGrossRevenue - (metrics.totalCogs + metrics.totalShipping + metrics.totalProcessingFees + metrics.totalRefundLoss), currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-1 text-slate-600">
            <span>6. Meta Ad Spend & Retainers</span>
            <span className="font-semibold text-rose-600">-{formatCurrency(metrics.totalAdSpend, currencySymbol)}</span>
          </div>

          <div className="flex justify-between py-2.5 px-3 rounded-lg bg-slate-900 text-white font-bold text-sm mt-2">
            <span>Modeled Net Cash Profit</span>
            <span className={metrics.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {formatCurrency(metrics.netProfit, currencySymbol)} ({formatPercent(metrics.netMarginPercent)})
            </span>
          </div>
        </div>
      </div>

      {/* Mid-Content Ad Slot */}
      <AdSlot position="mid-results" />

      {/* 7. SENSITIVITY MATRIX: AD SPEND VS ROAS PROFITABILITY */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs overflow-hidden">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Sensitivity Analysis: Ad Spend vs ROAS Profitability Grid
          </h3>
          <p className="text-xs text-slate-500 font-normal mt-0.5">
            Projected net cash profit dollars when scaling Meta ad spend across different achieved ROAS tiers
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Ad Spend Tier</th>
                <th className="py-2.5 px-3 font-semibold text-right">1.5x ROAS</th>
                <th className="py-2.5 px-3 font-semibold text-right">2.0x ROAS</th>
                <th className="py-2.5 px-3 font-semibold text-right">2.5x ROAS</th>
                <th className="py-2.5 px-3 font-semibold text-right">3.0x ROAS</th>
                <th className="py-2.5 px-3 font-semibold text-right">4.0x ROAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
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
                  <tr key={multiplier} className={isCurrent ? 'bg-slate-50/80 font-bold' : 'hover:bg-slate-50/40'}>
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">
                      {formatCurrency(spend, currencySymbol)} {isCurrent && <span className="text-[10px] text-blue-600 font-bold ml-1">(Current)</span>}
                    </td>
                    {roasCols.map((val, idx) => (
                      <td
                        key={idx}
                        className={`py-2.5 px-3 text-right font-medium ${
                          val >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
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

      {/* 8. AUTOMATED MEDIA BUYING RULES FOR META ADS MANAGER */}
      <div className="bg-[#1B1B1B] text-white rounded-2xl p-6 sm:p-7 border border-[#3D3D3D] shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm sm:text-base font-semibold tracking-tight text-white">
            Meta Ads Manager: 3 Automated Scaling & Kill Rules to Implement
          </h3>
          <p className="text-xs text-slate-400 font-light mt-1">
            Configure these native automated rules inside Meta Ads Manager to enforce your unit economics automatically
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider mb-1">
                Rule 1: Hard Kill Point
              </div>
              <div className="text-sm font-bold text-white mb-1.5">
                Pause Unprofitable Ad Sets
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                <strong>Condition:</strong> If Spend &gt; {formatCurrency(metrics.breakEvenCpa * 1.2, currencySymbol)} and Purchases (Meta Pixel) = 0 over the last 3 days.<br />
                <strong>Action:</strong> Turn off ad set immediately to prevent cash drain.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-1">
                Rule 2: Incremental Scale
              </div>
              <div className="text-sm font-bold text-white mb-1.5">
                Staged 15% Budget Increases
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                <strong>Condition:</strong> If Purchases &gt;= 4, CPA &lt;= {formatCurrency(metrics.targetMaxCpa || metrics.breakEvenCpa * 0.8, currencySymbol)}, and ROAS &gt;= {formatMultiplier(metrics.breakEvenRoas * 1.2)}.<br />
                <strong>Action:</strong> Increase daily budget by 15% once every 48 hours.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-1">
                Rule 3: Creative Fatigue Reset
              </div>
              <div className="text-sm font-bold text-white mb-1.5">
                High Frequency CPA Surges
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                <strong>Condition:</strong> If Frequency &gt; 2.6 and CPA rises 25% above your 7-day average.<br />
                <strong>Action:</strong> Send email notification to refresh creative hooks and introduce new UGC variations.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 9. DEEP-DIVE SEO & FORMULA GUIDE */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 text-slate-800">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            How to Calculate True Meta Ads Profitability in 2026
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Many direct-to-consumer (DTC) brands run into cash flow crises despite celebrating high ROAS inside Meta Ads Manager. Understanding the mathematical difference between in-platform ROAS, Realized ROAS, and POAS is essential for survival.
          </p>
        </div>

        {/* Step-by-Step Mathematical Framework */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-1">The True Unit Contribution Formula</h3>
            <p className="font-mono bg-white p-2.5 rounded border border-slate-200 text-slate-800 text-[11px] mb-2">
              Unit Contribution = AOV - (COGS + Shipping + Gateway Fees + Refund Allowance)
            </p>
            <p className="text-slate-600 leading-relaxed">
              This is the absolute maximum dollar amount you can pay Meta to acquire a customer before losing cash on the order. This is your <strong>Kill Point CPA</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-1">The Break-Even ROAS Floor</h3>
            <p className="font-mono bg-white p-2.5 rounded border border-slate-200 text-slate-800 text-[11px] mb-2">
              Break-Even ROAS = Average Order Value (AOV) ÷ Unit Contribution
            </p>
            <p className="text-slate-600 leading-relaxed">
              If your product sells for $68.00 and your unit contribution is $34.00, your Break-Even ROAS is <strong>2.00x</strong> ($68 ÷ $34). Any ROAS below 2.00x results in a net cash loss.
            </p>
          </div>
        </div>

        {/* 2026 Meta Ads Benchmark Table */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2">
            2026 Meta Ads Industry Benchmarks Across Key Verticals
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">Vertical / Niche</th>
                  <th className="py-2.5 px-3 font-semibold">Average CPM</th>
                  <th className="py-2.5 px-3 font-semibold">Average CTR</th>
                  <th className="py-2.5 px-3 font-semibold">Average CVR</th>
                  <th className="py-2.5 px-3 font-semibold">Target ROAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-900">Apparel & Fashion</td>
                  <td className="py-2 px-3 text-slate-600">$18.00 – $28.00</td>
                  <td className="py-2 px-3 text-slate-600">1.60% – 2.40%</td>
                  <td className="py-2 px-3 text-slate-600">1.80% – 2.60%</td>
                  <td className="py-2 px-3 font-semibold text-slate-900">2.2x – 2.8x</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-900">Beauty & Skincare</td>
                  <td className="py-2 px-3 text-slate-600">$22.00 – $34.00</td>
                  <td className="py-2 px-3 text-slate-600">1.80% – 3.00%</td>
                  <td className="py-2 px-3 text-slate-600">2.50% – 4.00%</td>
                  <td className="py-2 px-3 font-semibold text-slate-900">1.9x – 2.4x</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-900">Health & Supplements</td>
                  <td className="py-2 px-3 text-slate-600">$28.00 – $48.00</td>
                  <td className="py-2 px-3 text-slate-600">1.70% – 2.50%</td>
                  <td className="py-2 px-3 text-slate-600">2.20% – 3.50%</td>
                  <td className="py-2 px-3 font-semibold text-slate-900">1.8x – 2.2x</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-900">Home Goods & Decor</td>
                  <td className="py-2 px-3 text-slate-600">$16.00 – $26.00</td>
                  <td className="py-2 px-3 text-slate-600">1.40% – 2.20%</td>
                  <td className="py-2 px-3 text-slate-600">1.60% – 2.50%</td>
                  <td className="py-2 px-3 font-semibold text-slate-900">2.4x – 3.2x</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-slate-900">Consumer Electronics</td>
                  <td className="py-2 px-3 text-slate-600">$20.00 – $32.00</td>
                  <td className="py-2 px-3 text-slate-600">1.50% – 2.10%</td>
                  <td className="py-2 px-3 text-slate-600">1.40% – 2.20%</td>
                  <td className="py-2 px-3 font-semibold text-slate-900">2.6x – 3.5x</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 10. FAQ ACCORDION */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-base font-bold text-slate-900 mb-3">
            Frequently Asked Questions: Meta Advertising Economics
          </h3>

          <div className="space-y-2">
            {[
              {
                q: "What is the difference between Meta ROAS and POAS?",
                a: "Meta ROAS is simply in-platform reported revenue divided by ad spend. POAS (Profit On Ad Spend) is your actual bottom-line net profit divided by ad spend. If you spend $1,000 to generate $2,500 in revenue (2.5x ROAS), but your COGS, shipping, and fees total $1,800, your net profit is only $700. Your POAS is 0.70x ($700 ÷ $1,000)."
              },
              {
                q: "Why does Meta Ads Manager report more purchases than Shopify?",
                a: "Meta uses a default 7-day click and 1-day view attribution window. If a customer sees your Instagram reel, doesn't click, but later searches your brand on Google and purchases, Meta takes 100% credit for that sale. We recommend discounting Meta reported orders by 15% to 25% when calculating true incremental margin."
              },
              {
                q: "How does customer refund rate affect my Kill Point CPA?",
                a: "Refunds create a hidden, permanent cash drag. When a customer returns an item, you permanently lose the pick-and-pack shipping fee, merchant payment processing fees (which gateways rarely refund), and often incur product restocking damages. Factoring in a 3% to 12% return buffer lowers your allowable CPA to keep unit economics safe."
              },
              {
                q: "How often should I scale daily budgets on Meta?",
                a: "In 2026, scaling daily budgets by more than 20% in a 24-hour period often resets the Meta auction learning phase, temporarily spiking your CPA. Scale high-performing Advantage+ shopping ad sets by 15% every 48 to 72 hours only when current CPA remains safely below your Target CPA cap."
              },
              {
                q: "What is Blended MER and how does it relate to Meta Ads?",
                a: "Blended MER (Marketing Efficiency Ratio) is Total Store Revenue divided by Total Combined Ad Spend across all channels. While Meta Ads Manager tracks isolated campaign performance, MER is the ultimate ground-truth indicator of whether your advertising creates company-wide net profitability."
              }
            ].map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div key={index} className="border border-slate-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-3.5 text-left bg-white hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="text-xs font-semibold text-slate-900">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 ml-2" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="p-3.5 pt-0 bg-white text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.a}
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
