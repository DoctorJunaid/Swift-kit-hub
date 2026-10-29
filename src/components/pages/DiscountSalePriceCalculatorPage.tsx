import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const DISCOUNT_SALE_PRICE_TAKEAWAYS = [
  'Gross Margin Protection: Analyzes how retail price markdowns erode gross profit dollars and net profit margins.',
  'Required Volume Lift: Calculates the exact unit sales multiplier required to break even on promotional markdown volume.',
  'Clearance Strategy: Identifies optimal clearance discounts that maximize cash recovery while protecting contribution dollars.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateDiscountSalePriceMetrics,
  formatCurrency,
  formatPercent,
  formatMultiplier,
} from '../../utils/calculatorMath';
import {
  Tag,
  Percent,
  TrendingDown,
  TrendingUp,
  DollarSign,
  AlertCircle,
  Copy,
  Check,
  Share2,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';

interface DiscountSalePriceCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface SalePreset {
  id: string;
  name: string;
  originalPrice: number;
  discountPercent: number;
  additionalPromoPercent: number;
  fixedCoupon: number;
  taxRatePercent: number;
  cogs: number;
  fulfillmentCost: number;
  tag: string;
}

const SALE_PRESETS: SalePreset[] = [
  {
    id: 'flash-sale-20',
    name: 'Flash Sale (20% Off)',
    originalPrice: 85.00,
    discountPercent: 20,
    additionalPromoPercent: 0,
    fixedCoupon: 0,
    taxRatePercent: 8.25,
    cogs: 25.00,
    fulfillmentCost: 6.50,
    tag: 'Standard Promotional Markdown',
  },
  {
    id: 'black-friday-40',
    name: 'Black Friday (40% Off Door Buster)',
    originalPrice: 120.00,
    discountPercent: 40,
    additionalPromoPercent: 0,
    fixedCoupon: 0,
    taxRatePercent: 8.0,
    cogs: 32.00,
    fulfillmentCost: 7.00,
    tag: 'Volume Clearance',
  },
  {
    id: 'vip-stacked-code',
    name: 'VIP Stack (25% + Extra 10% Code)',
    originalPrice: 150.00,
    discountPercent: 25,
    additionalPromoPercent: 10,
    fixedCoupon: 5.00,
    taxRatePercent: 8.5,
    cogs: 40.00,
    fulfillmentCost: 8.00,
    tag: 'Loyalty Stacked Coupon',
  },
  {
    id: 'wholesale-bulk-30',
    name: 'Wholesale Tier (30% Volume Cut)',
    originalPrice: 200.00,
    discountPercent: 30,
    additionalPromoPercent: 0,
    fixedCoupon: 0,
    taxRatePercent: 0,
    cogs: 65.00,
    fulfillmentCost: 12.00,
    tag: 'B2B Trade Pricing',
  },
];

export const DiscountSalePriceCalculatorPage: React.FC<DiscountSalePriceCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [activePreset, setActivePreset] = useState<string>('flash-sale-20');

  const [originalPrice, setOriginalPrice] = useState<number>(85.00);
  const [discountPercent, setDiscountPercent] = useState<number>(20);
  const [additionalPromoPercent, setAdditionalPromoPercent] = useState<number>(0);
  const [fixedCoupon, setFixedCoupon] = useState<number>(0);
  const [taxRatePercent, setTaxRatePercent] = useState<number>(8.25);
  const [cogs, setCogs] = useState<number>(25.00);
  const [fulfillmentCost, setFulfillmentCost] = useState<number>(6.50);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const pVal = parseFloat(params.get('p') || '');
      if (!isNaN(pVal) && pVal >= 0) setOriginalPrice(pVal);

      const dVal = parseFloat(params.get('d') || '');
      if (!isNaN(dVal) && dVal >= 0) setDiscountPercent(dVal);

      const promoVal = parseFloat(params.get('promo') || '');
      if (!isNaN(promoVal) && promoVal >= 0) setAdditionalPromoPercent(promoVal);

      const couponVal = parseFloat(params.get('coupon') || '');
      if (!isNaN(couponVal) && couponVal >= 0) setFixedCoupon(couponVal);

      const cogsVal = parseFloat(params.get('cogs') || '');
      if (!isNaN(cogsVal) && cogsVal >= 0) setCogs(cogsVal);
    }
  }, []);

  const metrics = calculateDiscountSalePriceMetrics({
    originalPrice,
    discountPercent,
    additionalPromoPercent,
    fixedCoupon,
    taxRatePercent,
    cogs,
    fulfillmentCost,
  });

  const applyPreset = (preset: SalePreset) => {
    setActivePreset(preset.id);
    setOriginalPrice(preset.originalPrice);
    setDiscountPercent(preset.discountPercent);
    setAdditionalPromoPercent(preset.additionalPromoPercent);
    setFixedCoupon(preset.fixedCoupon);
    setTaxRatePercent(preset.taxRatePercent);
    setCogs(preset.cogs);
    setFulfillmentCost(preset.fulfillmentCost);
  };

  const handleReset = () => {
    applyPreset(SALE_PRESETS[0]);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('p', originalPrice.toString());
    url.searchParams.set('d', discountPercent.toString());
    url.searchParams.set('promo', additionalPromoPercent.toString());
    url.searchParams.set('coupon', fixedCoupon.toString());
    url.searchParams.set('cogs', cogs.toString());
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const { isStuck } = useStickyHudScroll();

  return (
    <ToolPageTemplate
      route={route}
      mode="unit"
      onModeChange={() => {}}
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleShare}
      copiedLink={copiedLink}
      stickyHud={
        isStuck ? (
          <div className="fixed top-14 left-0 right-0 z-40 bg-[#111113]/95 backdrop-blur-md border-b border-white/10 px-4 py-2.5 text-white flex items-center justify-between shadow-xl transition-all">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs font-mono text-slate-400">Sale Price:</span>
              <span className="font-mono text-sm font-bold text-[#FFC21A]">
                {formatCurrency(metrics.discountedPrice, currencySymbol)}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-xs font-mono text-slate-400">Margin:</span>
              <span className="font-mono text-xs font-semibold text-white">
                {formatPercent(metrics.discountedGrossMarginPercent)}
              </span>
            </div>
            <button
              onClick={handleShare}
              className="px-3 py-1 bg-[#FFC21A] text-[#111113] rounded-full text-xs font-bold font-mono"
            >
              {copiedLink ? 'Copied' : 'Share'}
            </button>
          </div>
        ) : null
      }
      presetRow={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)] font-mono mr-1">
            Sale Scenarios:
          </span>
          {SALE_PRESETS.map((p) => {
            const isActive = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      }
      inputsPanel={
        <div className="space-y-6">
          {/* Card 1: Retail Price & Primary Discount */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900 font-sans">
                  Retail Price &amp; Promotional Markdown
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Primary Discount
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                label="Original Retail Price ($)"
                value={originalPrice}
                onChange={setOriginalPrice}
                min={0.01}
                step={1}
                prefix={currencySymbol}
              />
              <NumberField
                label="Primary Discount (%)"
                value={discountPercent}
                onChange={setDiscountPercent}
                min={0}
                max={100}
                step={1}
                suffix="%"
              />
            </div>

            {/* Quick Slider for Discount Percentage */}
            <div className="pt-1">
              <div className="flex justify-between text-xs text-slate-500 font-mono mb-1">
                <span>0%</span>
                <span className="font-bold text-slate-900">{discountPercent}% Off</span>
                <span>75%</span>
              </div>
              <input
                type="range"
                min="0"
                max="75"
                step="1"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#111113]"
              />
            </div>
          </div>

          {/* Card 2: Stacked Coupon & Tax */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShoppingBag className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                Stacked Promo Codes &amp; Sales Tax
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <NumberField
                label="Extra Stacked Promo (%)"
                value={additionalPromoPercent}
                onChange={setAdditionalPromoPercent}
                min={0}
                max={50}
                step={1}
                suffix="%"
              />
              <NumberField
                label="Fixed Dollar Coupon ($)"
                value={fixedCoupon}
                onChange={setFixedCoupon}
                min={0}
                step={1}
                prefix={currencySymbol}
              />
              <NumberField
                label="Sales Tax Rate (%)"
                value={taxRatePercent}
                onChange={setTaxRatePercent}
                min={0}
                max={25}
                step={0.25}
                suffix="%"
              />
            </div>
          </div>

          {/* Card 3: Unit COGS & Fulfillment Margin Protection */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <DollarSign className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                Wholesale Costs &amp; Margin Defense
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                label="Product COGS ($)"
                value={cogs}
                onChange={setCogs}
                min={0}
                step={1}
                prefix={currencySymbol}
              />
              <NumberField
                label="Shipping &amp; Pack Cost ($)"
                value={fulfillmentCost}
                onChange={setFulfillmentCost}
                min={0}
                step={0.5}
                prefix={currencySymbol}
              />
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          {/* Main Hero Result Card */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5 text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Customer Checkout Price
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                -{formatPercent(metrics.effectiveDiscountPercent)} Effective Cut
              </span>
            </div>

            <div className="text-center py-2">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-medium font-sans">
                Final Sale Price (Pre-Tax)
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-mono mt-1">
                {formatCurrency(metrics.discountedPrice, currencySymbol)}
              </div>
              <div className="text-xs text-slate-500 font-sans mt-1">
                Original Price: <span className="line-through">{formatCurrency(originalPrice, currencySymbol)}</span> | Total Savings: <span className="font-semibold text-emerald-600">{formatCurrency(metrics.totalSavings, currencySymbol)}</span>
              </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <KpiTile
                label="Total Customer Savings"
                value={formatCurrency(metrics.totalSavings, currencySymbol)}
                subtext={`${formatPercent(metrics.effectiveDiscountPercent)} total markdown`}
                status="good"
              />
              <KpiTile
                label="Final Paid with Tax"
                value={formatCurrency(metrics.finalCustomerPrice, currencySymbol)}
                subtext={`Includes ${formatCurrency(metrics.taxAmount, currencySymbol)} tax`}
                status="neutral"
              />
              <KpiTile
                label="New Gross Margin"
                value={formatPercent(metrics.discountedGrossMarginPercent)}
                subtext={`Was ${formatPercent(metrics.originalGrossMarginPercent)} before sale`}
                status={metrics.discountedGrossMarginPercent > 30 ? 'good' : 'warning'}
              />
              <KpiTile
                label="Volume Lift Required"
                value={
                  metrics.volumeLiftPercentRequired !== null
                    ? `+${metrics.volumeLiftPercentRequired}%`
                    : 'Unviable (≤$0 margin)'
                }
                subtext={
                  metrics.volumeMultiplierRequired !== null
                    ? `${formatMultiplier(metrics.volumeMultiplierRequired)} sales multiplier`
                    : 'Margin wiped out'
                }
                status={metrics.volumeLiftPercentRequired !== null && metrics.volumeLiftPercentRequired < 100 ? 'good' : 'bad'}
              />
            </div>

            {/* Volume Lift Strategy Box */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-amber-700" />
                <span>Sales Volume Surge Requirement</span>
              </div>
              <p className="leading-relaxed text-amber-800 font-sans">
                By discounting from {formatCurrency(originalPrice, currencySymbol)} to {formatCurrency(metrics.discountedPrice, currencySymbol)}, unit gross profit dropped from {formatCurrency(metrics.originalGrossProfit, currencySymbol)} to {formatCurrency(metrics.discountedGrossProfit, currencySymbol)}. To make the same total gross dollar profit, your store must sell{' '}
                <strong>
                  {metrics.volumeLiftPercentRequired !== null
                    ? `${metrics.volumeLiftPercentRequired}% more units (${formatMultiplier(metrics.volumeMultiplierRequired)})`
                    : 'an infinite number of units because gross margin is zero or negative.'}
                </strong>
              </p>
            </div>

            {/* Share / Copy Scenario Button */}
            <button
              onClick={handleShare}
              className="w-full py-3.5 px-4 bg-[#FFC21A] hover:bg-[#FFB300] text-[#111113] text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 active:scale-95 cursor-pointer font-sans"
            >
              <span>{copiedLink ? 'Discount Scenario Copied!' : 'Copy Discount Scenario Link'}</span>
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      }
      analysisTabs={
        <div className="space-y-6 text-left">
          {/* Discount Sensitivity Matrix */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-2 font-sans">
              Discount Sensitivity &amp; Required Volume Matrix
            </h3>
            <p className="text-xs text-slate-600 mb-4 font-sans leading-relaxed">
              Understand the hidden math of promotional sales. Deeper discounts dramatically spike the number of units you must sell just to stay even.
            </p>

            {/* Desktop Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-mono">
                    <th className="py-2.5 px-3">Discount %</th>
                    <th className="py-2.5 px-3">Sale Price</th>
                    <th className="py-2.5 px-3">Unit Gross Profit</th>
                    <th className="py-2.5 px-3">Gross Margin %</th>
                    <th className="py-2.5 px-3">Required Sales Volume Lift</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {[0, 10, 15, 20, 25, 30, 40, 50].map((disc) => {
                    const simulatedPrice = originalPrice * (1 - disc / 100);
                    const simulatedGrossProfit = simulatedPrice - cogs - fulfillmentCost;
                    const simulatedMargin = simulatedPrice > 0 ? (simulatedGrossProfit / simulatedPrice) * 100 : 0;
                    const originalProfit = originalPrice - cogs - fulfillmentCost;
                    const lift = simulatedGrossProfit > 0 && originalProfit > 0
                      ? ((originalProfit / simulatedGrossProfit) - 1) * 100
                      : null;

                    const isCurrent = disc === discountPercent;

                    return (
                      <tr key={disc} className={isCurrent ? 'bg-amber-50/60 font-bold' : ''}>
                        <td className="py-2.5 px-3">
                          {disc}% Off {isCurrent && <span className="ml-1 text-[10px] text-amber-800">(Selected)</span>}
                        </td>
                        <td className="py-2.5 px-3">{formatCurrency(simulatedPrice, currencySymbol)}</td>
                        <td className={`py-2.5 px-3 ${simulatedGrossProfit > 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                          {formatCurrency(simulatedGrossProfit, currencySymbol)}
                        </td>
                        <td className="py-2.5 px-3">{simulatedMargin.toFixed(1)}%</td>
                        <td className="py-2.5 px-3">
                          {lift !== null ? (
                            <span className={lift > 100 ? 'text-rose-600 font-bold' : 'text-slate-800'}>
                              +{lift.toFixed(1)}% volume
                            </span>
                          ) : (
                            <span className="text-rose-600 font-bold">Unviable loss</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack (< 768px) */}
            <div className="md:hidden space-y-3">
              {[0, 10, 15, 20, 25, 30, 40, 50].map((disc) => {
                const simulatedPrice = originalPrice * (1 - disc / 100);
                const simulatedGrossProfit = simulatedPrice - cogs - fulfillmentCost;
                const simulatedMargin = simulatedPrice > 0 ? (simulatedGrossProfit / simulatedPrice) * 100 : 0;
                const originalProfit = originalPrice - cogs - fulfillmentCost;
                const lift = simulatedGrossProfit > 0 && originalProfit > 0
                  ? ((originalProfit / simulatedGrossProfit) - 1) * 100
                  : null;

                const isCurrent = disc === discountPercent;

                return (
                  <div
                    key={disc}
                    className={`p-3.5 rounded-xl border text-xs font-mono transition-all ${
                      isCurrent
                        ? 'bg-amber-50/70 border-amber-300 shadow-xs'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <span>{disc}% Off</span>
                        {isCurrent && (
                          <span className="text-[10px] bg-amber-200/80 text-amber-900 px-1.5 py-0.2 rounded font-sans">
                            Selected
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-amber-800">
                        {formatCurrency(simulatedPrice, currencySymbol)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                      <div>
                        <span className="text-slate-500 block">Unit Gross Profit</span>
                        <span className={`font-semibold ${simulatedGrossProfit > 0 ? 'text-slate-800' : 'text-rose-600 font-bold'}`}>
                          {formatCurrency(simulatedGrossProfit, currencySymbol)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Gross Margin</span>
                        <span className="font-semibold text-slate-800">
                          {simulatedMargin.toFixed(1)}%
                        </span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-slate-100">
                        <span className="text-slate-500 block">Required Volume Lift</span>
                        {lift !== null ? (
                          <span className={`font-bold ${lift > 100 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            +{lift.toFixed(1)}% sales volume needed
                          </span>
                        ) : (
                          <span className="text-rose-600 font-bold">Unviable unit loss</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      }
      recommendedRail={<RecommendedToolsRail currentSlug="discount-sale-price-calculator" />}
      guideSection={
        <div className="space-y-4">
          <GuideAccordion
            title="Retail Markdown Strategy & Unit Volume Lift Guide"
            takeaways={DISCOUNT_SALE_PRICE_TAKEAWAYS}
            items={[
              {
                id: 'why-volume-lift-matters',
                title: 'Why does a 20% discount require more than a 20% sales volume increase?',
                content:
                  'Because discounts come 100% out of your profit margin, not your costs. If you sell a $100 item with $60 COGS, your profit is $40. A 20% discount drops the price to $80, but cuts your profit in half to $20 ($80 - $60). You must now sell 200% as many units (+100% volume lift) just to make the same $40 total profit.',
              },
              {
                id: 'stacked-discounts-math',
                title: 'How do stacked coupon codes work mathematically?',
                content:
                  'Stacked percentage discounts are applied sequentially, not additively. For example, a 40% clearance discount followed by an extra 10% VIP coupon does NOT equal 50% off. On a $100 item, 40% brings the price to $60, and 10% off $60 is $6 off, making the final price $54 (an effective 46% discount).',
              },
              {
                id: 'sales-tax-timing',
                title: 'Is sales tax calculated before or after the discount?',
                content:
                  'In most US jurisdictions and standard e-commerce tax rules, sales tax is assessed on the final discounted transaction subtotal that the customer actually pays, rather than the original manufacturer suggested retail price (MSRP).',
              },
            ]}
          />
        </div>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
