import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateCodRtoMetrics,
  formatCurrency,
  formatPercent,
  round2,
} from '../../utils/calculatorMath';
import {
  Truck,
  RotateCcw,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Copy,
  Check,
  Share2,
  DollarSign,
  PackageCheck,
  ShieldAlert,
  Percent,
  Layers,
  Sparkles,
} from 'lucide-react';

const COD_RTO_TAKEAWAYS = [
  'Phantom ROAS vs. Realized Cash: In high-COD markets (India, GCC, SEA), a 3.0x ROAS on placed orders easily collapses to 1.1x realized cash after 25% RTO and courier double-shipping deductions.',
  'Two-Way Freight Exposure: Every undelivered RTO order incurs forward logistics ($4.50) plus return transit ($3.50), multiplying freight burden on zero collected revenue.',
  'Threshold RTO Ceiling: The mathematical max allowable RTO before campaign EBITDA flips negative is determined by your gross margin spread relative to two-way freight drain.',
  'NDR Verification & WhatsApp OTPs: Implementing automated WhatsApp order confirmation and address validation typically recovers 8% to 15% of at-risk COD orders.',
];

interface PresetMarket {
  label: string;
  region: string;
  codShare: number;
  codSuccess: number;
  prepaidSuccess: number;
  forwardShip: number;
  reverseShip: number;
  damageRate: number;
}

const REGIONAL_PRESETS: PresetMarket[] = [
  {
    label: 'India D2C (High COD)',
    region: 'Tier 2/3 India',
    codShare: 65,
    codSuccess: 72,
    prepaidSuccess: 96,
    forwardShip: 1.50,
    reverseShip: 1.40,
    damageRate: 8,
  },
  {
    label: 'GCC / UAE E-Com',
    region: 'Middle East',
    codShare: 50,
    codSuccess: 82,
    prepaidSuccess: 97,
    forwardShip: 5.50,
    reverseShip: 4.50,
    damageRate: 10,
  },
  {
    label: 'Southeast Asia (PH/ID)',
    region: 'Emerging SEA',
    codShare: 75,
    codSuccess: 68,
    prepaidSuccess: 95,
    forwardShip: 2.20,
    reverseShip: 2.00,
    damageRate: 12,
  },
  {
    label: 'Western Dropship',
    region: 'US / UK / EU',
    codShare: 10,
    codSuccess: 92,
    prepaidSuccess: 98,
    forwardShip: 6.00,
    reverseShip: 5.00,
    damageRate: 5,
  },
];

export const ShopifyCodRtoProfitCalculatorPage: React.FC<{
  route: RouteDefinition;
  currencySymbol?: string;
}> = ({ route, currencySymbol = '$' }) => {
  // Read state from URL search params on mount
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [totalOrders, setTotalOrders] = useState<number>(() => {
    const p = initialParams?.get('orders');
    return typeof p === 'string' ? Math.max(1, parseInt(p) || 1) : 1000;
  });

  const [sellingPrice, setSellingPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 45.00;
  });

  const [cogs, setCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 12.00;
  });

  const [prepaidSharePercent, setPrepaidSharePercent] = useState<number>(() => {
    const p = initialParams?.get('prepaid');
    return typeof p === 'string' ? Math.max(0, Math.min(100, parseFloat(p) || 0)) : 30;
  });

  const [codDeliverySuccessPercent, setCodDeliverySuccessPercent] = useState<number>(() => {
    const p = initialParams?.get('cod_success');
    return typeof p === 'string' ? Math.max(0, Math.min(100, parseFloat(p) || 0)) : 75;
  });

  const [prepaidDeliverySuccessPercent, setPrepaidDeliverySuccessPercent] = useState<number>(() => {
    const p = initialParams?.get('prepaid_success');
    return typeof p === 'string' ? Math.max(0, Math.min(100, parseFloat(p) || 0)) : 96;
  });

  const [forwardShippingCost, setForwardShippingCost] = useState<number>(() => {
    const p = initialParams?.get('fwd_ship');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 4.50;
  });

  const [reverseShippingCost, setReverseShippingCost] = useState<number>(() => {
    const p = initialParams?.get('rev_ship');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 3.50;
  });

  const [codFeePercent, setCodFeePercent] = useState<number>(() => {
    const p = initialParams?.get('cod_fee_pct');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 1.5;
  });

  const [codFeeFixed, setCodFeeFixed] = useState<number>(() => {
    const p = initialParams?.get('cod_fee_fix');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 0.50;
  });

  const [gatewayFeePercent, setGatewayFeePercent] = useState<number>(2.5);
  const [gatewayFeeFixed, setGatewayFeeFixed] = useState<number>(0.30);

  const [damageRatePercent, setDamageRatePercent] = useState<number>(() => {
    const p = initialParams?.get('damage');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 10;
  });

  const [adSpendPerOrder, setAdSpendPerOrder] = useState<number>(() => {
    const p = initialParams?.get('cac');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 14.00;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Sync state to URL search parameters for stateless permalinks
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('orders', totalOrders.toString());
    params.set('price', sellingPrice.toString());
    params.set('cogs', cogs.toString());
    params.set('prepaid', prepaidSharePercent.toString());
    params.set('cod_success', codDeliverySuccessPercent.toString());
    params.set('prepaid_success', prepaidDeliverySuccessPercent.toString());
    params.set('fwd_ship', forwardShippingCost.toString());
    params.set('rev_ship', reverseShippingCost.toString());
    params.set('damage', damageRatePercent.toString());
    params.set('cac', adSpendPerOrder.toString());

    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [
    totalOrders,
    sellingPrice,
    cogs,
    prepaidSharePercent,
    codDeliverySuccessPercent,
    prepaidDeliverySuccessPercent,
    forwardShippingCost,
    reverseShippingCost,
    damageRatePercent,
    adSpendPerOrder,
  ]);

  const metrics = useMemo(() => {
    return calculateCodRtoMetrics({
      totalOrders,
      sellingPrice,
      cogs,
      prepaidSharePercent,
      codDeliverySuccessPercent,
      prepaidDeliverySuccessPercent,
      forwardShippingCost,
      reverseShippingCost,
      codFeePercent,
      codFeeFixed,
      gatewayFeePercent,
      gatewayFeeFixed,
      damageRatePercent,
      adSpendPerOrder,
    });
  }, [
    totalOrders,
    sellingPrice,
    cogs,
    prepaidSharePercent,
    codDeliverySuccessPercent,
    prepaidDeliverySuccessPercent,
    forwardShippingCost,
    reverseShippingCost,
    codFeePercent,
    codFeeFixed,
    gatewayFeePercent,
    gatewayFeeFixed,
    damageRatePercent,
    adSpendPerOrder,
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
      badge="2026 E-Commerce Logistics • Realized Cash vs Phantom ROAS • Zero Server Storage"
      actions={
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Share Scenario'}</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Preset Market Pills */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
            Regional Market Profiles & Benchmark Presets
          </span>
          <div className="flex flex-wrap gap-2">
            {REGIONAL_PRESETS.map((p) => {
              const isActive =
                prepaidSharePercent === (100 - p.codShare) &&
                codDeliverySuccessPercent === p.codSuccess;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setPrepaidSharePercent(100 - p.codShare);
                    setCodDeliverySuccessPercent(p.codSuccess);
                    setPrepaidDeliverySuccessPercent(p.prepaidSuccess);
                    setForwardShippingCost(p.forwardShip);
                    setReverseShippingCost(p.reverseShip);
                    setDamageRatePercent(p.damageRate);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{p.label}</span>
                  <span className="opacity-60 text-[10px]">({p.codShare}% COD, {100 - p.codSuccess}% RTO)</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Interactive Workbench Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-indigo-600" />
                Order & COD Inputs
              </h3>
              <button
                type="button"
                onClick={() => {
                  setTotalOrders(1000);
                  setSellingPrice(45.00);
                  setCogs(12.00);
                  setPrepaidSharePercent(30);
                  setCodDeliverySuccessPercent(75);
                  setForwardShippingCost(4.50);
                  setReverseShippingCost(3.50);
                  setAdSpendPerOrder(14.00);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="total-orders"
                label="Orders Placed"
                value={totalOrders}
                onChange={(val) => setTotalOrders(Math.max(1, Math.round(val)))}
                min={1}
                step={50}
              />
              <NumberField
                id="selling-price"
                label="AOV (Price)"
                value={sellingPrice}
                onChange={(val) => setSellingPrice(Math.max(0, val))}
                min={0}
                step={1}
                prefix={currencySymbol}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="unit-cogs"
                label="Landed COGS"
                value={cogs}
                onChange={(val) => setCogs(Math.max(0, val))}
                min={0}
                step={0.5}
                prefix={currencySymbol}
              />
              <NumberField
                id="ad-spend-cpa"
                label="Ad Spend / CAC"
                value={adSpendPerOrder}
                onChange={(val) => setAdSpendPerOrder(Math.max(0, val))}
                min={0}
                step={0.5}
                prefix={currencySymbol}
                helperText="Ad spend per placed order"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Payment Mix & Fulfillment Rates
              </label>

              <div className="grid grid-cols-2 gap-4">
                <NumberField
                  id="prepaid-share"
                  label="Prepaid Share (%)"
                  value={prepaidSharePercent}
                  onChange={(val) => setPrepaidSharePercent(Math.max(0, Math.min(100, val)))}
                  min={0}
                  max={100}
                  step={5}
                  suffix="%"
                  helperText={`${100 - prepaidSharePercent}% Cash on Delivery`}
                />
                <NumberField
                  id="cod-delivery-success"
                  label="COD Delivered (%)"
                  value={codDeliverySuccessPercent}
                  onChange={(val) => setCodDeliverySuccessPercent(Math.max(0, Math.min(100, val)))}
                  min={0}
                  max={100}
                  step={1}
                  suffix="%"
                  helperText={`${100 - codDeliverySuccessPercent}% Return-to-Origin`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <NumberField
                  id="fwd-shipping"
                  label="Forward Freight"
                  value={forwardShippingCost}
                  onChange={(val) => setForwardShippingCost(Math.max(0, val))}
                  min={0}
                  step={0.25}
                  prefix={currencySymbol}
                />
                <NumberField
                  id="rev-shipping"
                  label="Return Freight (RTO)"
                  value={reverseShippingCost}
                  onChange={(val) => setReverseShippingCost(Math.max(0, val))}
                  min={0}
                  step={0.25}
                  prefix={currencySymbol}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <NumberField
                  id="damage-rate"
                  label="Inventory Damage %"
                  value={damageRatePercent}
                  onChange={(val) => setDamageRatePercent(Math.max(0, Math.min(100, val)))}
                  min={0}
                  max={100}
                  step={1}
                  suffix="%"
                  helperText="% COGS lost on RTO unboxing"
                />
                <NumberField
                  id="cod-fee-percent"
                  label="Courier COD Cut %"
                  value={codFeePercent}
                  onChange={(val) => setCodFeePercent(Math.max(0, val))}
                  min={0}
                  max={10}
                  step={0.1}
                  suffix="%"
                />
              </div>
            </div>
          </div>

          {/* Results Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile
                title="Delivered Cash"
                value={`${currencySymbol}${metrics.deliveredRevenue.toLocaleString()}`}
                subtitle={`${metrics.totalDeliveredOrders} orders (${metrics.totalRtoOrders} lost)`}
                theme="mint"
              />
              <KpiTile
                title="Net EBITDA"
                value={`${currencySymbol}${metrics.netProfit.toLocaleString()}`}
                subtitle={`${metrics.netMarginPercent}% net margin`}
                theme={isProfitable ? 'butter' : 'blush'}
              />
              <KpiTile
                title="Realized ROAS"
                value={`${metrics.realizedRoas}x`}
                subtitle={`vs. ${metrics.phantomRoas}x phantom`}
                theme="sky"
              />
              <KpiTile
                title="Max Allowable RTO"
                value={`${metrics.breakEvenRtoPercent}%`}
                subtitle="Break-even limit"
                theme="lavender"
              />
            </div>

            {/* Reconciliation Audit Card */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  COD & RTO Cash Reconciliation Audit
                </h4>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    isProfitable
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                >
                  {isProfitable ? 'Cash Accretive Campaign' : 'Cash Dilutive (Negative EBITDA)'}
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">Gross Placed Value ({totalOrders} orders):</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {currencySymbol}{(totalOrders * sellingPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-rose-600 dark:text-rose-400">
                  <span>- Uncollected RTO Lost GMV ({metrics.totalRtoOrders} orders):</span>
                  <span className="font-mono font-semibold">
                    -{currencySymbol}{metrics.lostRtoRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">- Total Delivered COGS ({metrics.totalDeliveredOrders} units):</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    -{currencySymbol}{metrics.totalCogsDelivered.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-amber-600 dark:text-amber-400">
                  <span>- Two-Way Shipping Drain (Forward + Return):</span>
                  <span className="font-mono font-semibold">
                    -{currencySymbol}{metrics.totalShippingCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">- Inventory Damage & Restock Waste:</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    -{currencySymbol}{metrics.inventoryDamageLoss.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">- Gateway & Courier COD Collection Cuts:</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    -{currencySymbol}{(metrics.codFeesTotal + metrics.gatewayFeesTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-indigo-600 dark:text-indigo-400">
                  <span>- Total Ad Spend (Blended Placed CAC × {totalOrders}):</span>
                  <span className="font-mono font-semibold">
                    -{currencySymbol}{metrics.totalAdSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-bold">
                  <span className="text-slate-900 dark:text-white">Final Net Realized Cash:</span>
                  <span className={`font-mono ${isProfitable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {currencySymbol}{metrics.netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })} ({metrics.netMarginPercent}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Strategic Takeaway Box */}
            <div className="p-4 rounded-[20px] bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/60">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong className="block font-bold mb-1">
                    The 2026 COD Unit Economics Law:
                  </strong>
                  Ad spend is paid upfront on 100% of placed clicks and orders, but cash is only received on successfully delivered doorsteps. If your RTO reaches {metrics.breakEvenRtoPercent}%, your net margin completely vanishes. Shift 10% of orders to prepaid via 5% discounts or UPI/card incentives to recover ~${round2(totalOrders * 0.10 * (forwardShippingCost + reverseShippingCost))} in logistics drag.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bento SEO Summary Cards */}
        <BentoSeoSection
          badge="Executive Takeaways"
          title="2026 COD & RTO Operations Matrix"
          subtitle="Critical benchmarks and risk factors for direct-to-consumer brands scaling Cash on Delivery."
          cards={COD_RTO_TAKEAWAYS.map((text, i) => ({
            id: String(i + 1),
            title: text.split(':')[0],
            description: text.split(':')[1] || text,
            badge: `Tactic 0${i + 1}`,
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
            COD & RTO Profitability Formulas
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
            Exact mathematical formulations mapping forward logistics, reverse shipping drain, and realized contribution.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 dark:text-white">Realized ROAS Equation</span>
                <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                  ROAS_REAL
                </span>
              </div>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                ROAS_Realized = (Delivered_Orders × Price) / Total_Ad_Spend
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Reconciles ad spend against actual cash collected in the bank, ignoring phantom revenue from bounced parcels.
              </p>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 dark:text-white">Total Logistics Drain</span>
                <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                  FREIGHT_DRAIN
                </span>
              </div>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                Logistics = (Total_Orders × Fwd_Ship) + (RTO_Orders × Rev_Ship)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Forward shipping is billed on every parcel regardless of outcome, while return freight is levied as a penalty on rejected orders.
              </p>
            </div>
          </div>
        </section>

        {/* Part 5: Step-by-Step Worked Real-World Example */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
              Step-by-Step Walkthrough
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Real-World Worked Scenario: 1,000 Order Scaling Push (70% COD, 25% RTO)
          </h2>
          <div className="space-y-3 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Calculate Order Delivery Split</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">700 COD (525 delivered, 175 RTO) + 300 Prepaid (288 delivered, 12 returned)</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                813 Delivered (187 RTO)
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Gross Delivered Cash Revenue</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">813 delivered orders × $45.00 AOV</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                $36,585.00
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  3
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Deduct Two-Way Freight & Inventory Damage</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">(1,000 × $4.50) + (187 × $3.50) + (187 × $12 COGS × 10% damage)</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                -$5,378.90 Freight Drain
              </span>
            </div>
          </div>
        </section>

        {/* Part 6: 2026 Industry Benchmarks Table */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
              2026 Regional Benchmarks
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            COD vs. Prepaid Delivery Benchmarks by Geography
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Market Region</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Typical COD Share</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Average RTO Rate</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Two-Way Courier Drag</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Recommended Safeguard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">India Tier 2/3 (D2C)</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">60% – 75%</td>
                  <td className="p-3.5 text-rose-600 font-semibold">22% – 32%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">₹140 – ₹220 ($1.70–$2.65)</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">WhatsApp OTP + UPI 5% discount</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">GCC / Middle East (UAE/KSA)</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">45% – 60%</td>
                  <td className="p-3.5 text-amber-600 font-semibold">16% – 24%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">AED 30 – AED 45 ($8–$12)</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">Location pin drop via SMS</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Southeast Asia (PH / ID)</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">65% – 80%</td>
                  <td className="p-3.5 text-rose-600 font-semibold">25% – 35%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">₱180 – ₱260 ($3.20–$4.60)</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">Courier driver phone verification</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Western Europe / US</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">&lt; 10%</td>
                  <td className="p-3.5 text-emerald-600 font-semibold">3% – 7%</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">$10.00 – $14.00</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">Strictly card/Apple Pay checkout</td>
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

        {/* Sibling Tools Rail */}
        <RecommendedToolsRail
          currentSlug="shopify-cod-rto-profit-calculator"
          categorySlug="ecommerce-shopify-calculators"
        />
      </div>
    </ToolPageTemplate>
  );
};
