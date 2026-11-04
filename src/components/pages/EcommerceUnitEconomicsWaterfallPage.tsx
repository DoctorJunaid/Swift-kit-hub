import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import {
  calculateUnitEconomicsWaterfallMetrics,
  formatCurrency,
  formatPercent,
  round2,
} from '../../utils/calculatorMath';
import {
  BarChart3,
  TrendingDown,
  TrendingUp,
  RotateCcw,
  Sparkles,
  Share2,
  Check,
  Copy,
  DollarSign,
  Layers,
  ArrowDownRight,
  ShieldAlert,
} from 'lucide-react';

const WATERFALL_TAKEAWAYS = [
  'Contribution Margin Tiering (CM1 vs CM2): CM1 measures variable gross margin minus direct ad spend (CAC); CM2 reconciles return drag and payment processing before operating overhead.',
  'Compounding Deduction Drag: Gateway fees (2.9%+$0.30) and 3PL pick/pack ($4.50–$6.50) absorb 15%–25% of gross revenue on checkouts under $50 AOV.',
  'Fixed Overhead Trap: Brands scaling paid media at 1.0x EBITDA margin operate with zero cash buffer for seasonal inventory write-offs or holiday delivery surcharges.',
  'Price Elasticity Headroom: Raising retail price by just 8% typically expands bottom-line net contribution profit by 35%–60% due to fixed cost operating leverage.',
];

interface PresetModel {
  label: string;
  niche: string;
  grossSales: number;
  discount: number;
  cogs: number;
  fulfillment: number;
  gatewayPct: number;
  gatewayFix: number;
  cac: number;
  returns: number;
  overhead: number;
}

const PRESET_MODELS: PresetModel[] = [
  {
    label: 'High-Growth DTC (Aggressive CAC)',
    niche: 'VC Funded DTC ($85 AOV)',
    grossSales: 85.00,
    discount: 10,
    cogs: 18.00,
    fulfillment: 6.50,
    gatewayPct: 2.9,
    gatewayFix: 0.30,
    cac: 32.00,
    returns: 8,
    overhead: 7.00,
  },
  {
    label: 'Lean Bootstrapped Brand',
    niche: 'High Organic Referral ($55 AOV)',
    grossSales: 55.00,
    discount: 5,
    cogs: 12.00,
    fulfillment: 4.50,
    gatewayPct: 2.9,
    gatewayFix: 0.30,
    cac: 12.00,
    returns: 3,
    overhead: 4.00,
  },
  {
    label: 'Low-AOV Impulse Gadget',
    niche: 'TikTok Dropship ($28 AOV)',
    grossSales: 28.00,
    discount: 0,
    cogs: 6.00,
    fulfillment: 3.80,
    gatewayPct: 2.9,
    gatewayFix: 0.30,
    cac: 11.00,
    returns: 5,
    overhead: 2.00,
  },
  {
    label: 'Luxury / High-Ticket Goods',
    niche: 'Designer Heritage ($240 AOV)',
    grossSales: 240.00,
    discount: 0,
    cogs: 48.00,
    fulfillment: 14.00,
    gatewayPct: 2.9,
    gatewayFix: 0.30,
    cac: 65.00,
    returns: 12,
    overhead: 22.00,
  },
];

export const EcommerceUnitEconomicsWaterfallPage: React.FC<{
  route: RouteDefinition;
  currencySymbol?: string;
}> = ({ route, currencySymbol = '$' }) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [grossSales, setGrossSales] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(1, parseFloat(p) || 1) : 85.00;
  });

  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [cogs, setCogs] = useState<number>(18.00);
  const [fulfillmentCost, setFulfillmentCost] = useState<number>(6.50);
  const [gatewayFeePercent, setGatewayFeePercent] = useState<number>(2.9);
  const [gatewayFeeFixed, setGatewayFeeFixed] = useState<number>(0.30);
  const [adSpendCpa, setAdSpendCpa] = useState<number>(32.00);
  const [returnRatePercent, setReturnRatePercent] = useState<number>(8);
  const [operatingOverhead, setOperatingOverhead] = useState<number>(7.00);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL sync
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('price', grossSales.toString());
    params.set('cogs', cogs.toString());
    params.set('cac', adSpendCpa.toString());
    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [grossSales, cogs, adSpendCpa]);

  const metrics = useMemo(() => {
    return calculateUnitEconomicsWaterfallMetrics({
      grossSales,
      discountPercent,
      cogs,
      fulfillmentCost,
      gatewayFeePercent,
      gatewayFeeFixed,
      adSpendCpa,
      returnRatePercent,
      operatingOverhead,
    });
  }, [
    grossSales,
    discountPercent,
    cogs,
    fulfillmentCost,
    gatewayFeePercent,
    gatewayFeeFixed,
    adSpendCpa,
    returnRatePercent,
    operatingOverhead,
  ]);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const isProfitable = metrics.netProfit > 0;

  return (
    <ToolPageTemplate
      route={route}
      badge="2026 E-Commerce Unit Economics • Gross-to-Net EBITDA Waterfall • Zero Server Storage"
      actions={
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Share Waterfall'}</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Presets */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
            Business Model Archetypes & Benchmark Profiles
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_MODELS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setGrossSales(p.grossSales);
                  setDiscountPercent(p.discount);
                  setCogs(p.cogs);
                  setFulfillmentCost(p.fulfillment);
                  setGatewayFeePercent(p.gatewayPct);
                  setGatewayFeeFixed(p.gatewayFix);
                  setAdSpendCpa(p.cac);
                  setReturnRatePercent(p.returns);
                  setOperatingOverhead(p.overhead);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5"
              >
                <span>{p.label}</span>
                <span className="opacity-60 text-[10px]">({p.niche})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Primary Interactive Workbench Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                Unit P&L Cost Drivers
              </h3>
              <button
                type="button"
                onClick={() => {
                  setGrossSales(85.00);
                  setDiscountPercent(10);
                  setCogs(18.00);
                  setFulfillmentCost(6.50);
                  setAdSpendCpa(32.00);
                  setReturnRatePercent(8);
                  setOperatingOverhead(7.00);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="gross-sales"
                label="Gross Retail AOV"
                value={grossSales}
                onChange={(val) => setGrossSales(Math.max(1, val))}
                min={1}
                step={1}
                prefix={currencySymbol}
              />
              <NumberField
                id="discount-percent"
                label="Discounts & Promos %"
                value={discountPercent}
                onChange={(val) => setDiscountPercent(Math.max(0, Math.min(100, val)))}
                min={0}
                max={100}
                step={1}
                suffix="%"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="unit-cogs"
                label="Landed Product COGS"
                value={cogs}
                onChange={(val) => setCogs(Math.max(0, val))}
                min={0}
                step={0.5}
                prefix={currencySymbol}
              />
              <NumberField
                id="fulfillment-cost"
                label="Pick, Pack & 3PL"
                value={fulfillmentCost}
                onChange={(val) => setFulfillmentCost(Math.max(0, val))}
                min={0}
                step={0.25}
                prefix={currencySymbol}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="ad-spend-cpa"
                label="Blended Ad CAC"
                value={adSpendCpa}
                onChange={(val) => setAdSpendCpa(Math.max(0, val))}
                min={0}
                step={1}
                prefix={currencySymbol}
                helperText="Ad spend per order"
              />
              <NumberField
                id="return-rate"
                label="Return & Refund %"
                value={returnRatePercent}
                onChange={(val) => setReturnRatePercent(Math.max(0, Math.min(100, val)))}
                min={0}
                max={100}
                step={1}
                suffix="%"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Overhead & Gateway Fees
              </label>
              <div className="grid grid-cols-2 gap-4">
                <NumberField
                  id="operating-overhead"
                  label="Allocated OPEX / Order"
                  value={operatingOverhead}
                  onChange={(val) => setOperatingOverhead(Math.max(0, val))}
                  min={0}
                  step={0.5}
                  prefix={currencySymbol}
                  helperText="Salaries, software, rent"
                />
                <NumberField
                  id="gateway-fee-percent"
                  label="Gateway Take %"
                  value={gatewayFeePercent}
                  onChange={(val) => setGatewayFeePercent(Math.max(0, val))}
                  min={0}
                  step={0.1}
                  suffix="%"
                />
              </div>
            </div>
          </div>

          {/* Visual Waterfall Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* KPI Summary Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile
                title="Gross Margin"
                value={`${metrics.grossMarginPercent}%`}
                subtitle={`${currencySymbol}${metrics.grossProfit.toFixed(2)} / unit`}
                theme="mint"
              />
              <KpiTile
                title="CM1 (Post-Ad)"
                value={`${currencySymbol}${metrics.contributionMargin1.toFixed(2)}`}
                subtitle={`${metrics.cm1Percent}% margin`}
                theme="sky"
              />
              <KpiTile
                title="Net EBITDA"
                value={`${currencySymbol}${metrics.netProfit.toFixed(2)}`}
                subtitle={`${metrics.netMarginPercent}% net margin`}
                theme={isProfitable ? 'butter' : 'blush'}
              />
              <KpiTile
                title="Total Drag"
                value={`${currencySymbol}${(grossSales - metrics.netProfit).toFixed(2)}`}
                subtitle={`${round2(100 - metrics.netMarginPercent)}% absorbed`}
                theme="lavender"
              />
            </div>

            {/* Visual SVG / HTML Waterfall Chart */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  Order Level P&L Waterfall Breakdown
                </h4>
                <span className="text-xs font-mono text-slate-400">
                  {currencySymbol}{grossSales.toFixed(2)} Gross Base
                </span>
              </div>

              <div className="space-y-2.5">
                {metrics.waterfallSteps.map((step, idx) => {
                  const barWidth = Math.max(4, Math.min(100, (Math.abs(step.runningTotal) / grossSales) * 100));
                  return (
                    <div key={idx} className="space-y-1 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {step.name}
                        </span>
                        <div className="flex items-center gap-2 font-mono">
                          <span
                            className={
                              step.isDeduction
                                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                : step.category === 'profit'
                                ? isProfitable
                                  ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                                  : 'text-rose-600 dark:text-rose-400 font-bold'
                                : 'text-slate-900 dark:text-white font-bold'
                            }
                          >
                            {step.isDeduction ? '-' : ''}
                            {currencySymbol}
                            {step.amount.toFixed(2)}
                          </span>
                          <span className="text-slate-400 text-[10px] w-12 text-right">
                            ({step.percentOfGross}%)
                          </span>
                        </div>
                      </div>

                      {/* Bar graph visualization */}
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${barWidth}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            step.category === 'revenue'
                              ? 'bg-indigo-600'
                              : step.category === 'discount'
                              ? 'bg-amber-400'
                              : step.category === 'cogs'
                              ? 'bg-orange-500'
                              : step.category === 'fulfillment'
                              ? 'bg-blue-400'
                              : step.category === 'marketing'
                              ? 'bg-purple-500'
                              : step.category === 'returns'
                              ? 'bg-rose-400'
                              : step.category === 'profit'
                              ? isProfitable
                                ? 'bg-emerald-500'
                                : 'bg-rose-500'
                              : 'bg-slate-400'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Profit Reconciliation Banner */}
              <div
                className={`p-4 rounded-[20px] text-xs font-medium flex items-center justify-between ${
                  isProfitable
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                }`}
              >
                <span>Final Realized Net Margin per Order:</span>
                <span className="font-mono font-bold text-sm">
                  {currencySymbol}{metrics.netProfit.toFixed(2)} ({metrics.netMarginPercent}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bento SEO Summary Cards */}
        <BentoSeoSection
          badge="Executive Insights"
          title="Unit Economics & Margin Retention Framework"
          subtitle="How high-growth e-commerce brands protect cash flow across customer acquisition and fulfillment."
          cards={WATERFALL_TAKEAWAYS.map((text, i) => ({
            id: String(i + 1),
            title: text.split(':')[0],
            description: text.split(':')[1] || text,
            badge: `Principle 0${i + 1}`,
          }))}
        />

        {/* Part 4: Formulas & Variable Breakdown */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
              Mathematical Framework
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            P&L Waterfall Equations & Contribution Margins
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">Contribution Margin 1 (CM1)</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                CM1 = NetSales - COGS - 3PL_Fulfillment - GatewayFee - AdSpend_CAC
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Measures variable margin remaining to cover operating overhead and return contingencies.
              </p>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">Net Unit EBITDA</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                EBITDA = CM1 - ReturnDrag - Allocated_Fixed_OPEX
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                True unencumbered cash contribution generated by each customer checkout.
              </p>
            </div>
          </div>
        </section>

        {/* Part 5: Step-by-Step Worked Example */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
              Step-by-Step Walkthrough
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Real-World Worked Scenario: $85.00 DTC Order with 10% Promo Code
          </h2>
          <div className="space-y-3 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Gross Revenue & Discount</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">$85.00 - ($85.00 × 10%) = $76.50 Net Collected</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                $76.50 Net Sales
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Deduct COGS & Fulfillment</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">$76.50 - $18.00 COGS - $6.50 3PL Pick/Pack = $52.00</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                $52.00 Post-Fulfillment
              </span>
            </div>
          </div>
        </section>

        {/* Part 6: 2026 Industry Benchmarks Table */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
              2026 Industry Reference
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            E-Commerce Unit Economics Target Benchmarks by Category
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Category</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Healthy Gross Margin</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Target CM1 (Post-Ad)</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Target EBITDA Net Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Beauty & Skincare</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">75% – 85%</td>
                  <td className="p-3.5 text-emerald-600 font-bold">35% – 45%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">18% – 25%</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Apparel & Fashion</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">60% – 70%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">25% – 32%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">10% – 15%</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Consumer Electronics</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">45% – 55%</td>
                  <td className="p-3.5 text-amber-600 font-bold">18% – 24%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">6% – 10%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Part 7: 5 Niche FAQs */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <GuideAccordion items={route.faqs} />
        </section>

        {/* Sibling Rail */}
        <RecommendedToolsRail
          currentSlug="ecommerce-unit-economics-waterfall"
          categorySlug="ecommerce-shopify-calculators"
        />
      </div>
    </ToolPageTemplate>
  );
};
