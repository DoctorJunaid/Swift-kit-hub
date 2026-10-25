import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { DiscountSalePriceSeoSection } from '../calculator/DiscountSalePriceSeoSection';
import {
  calculateDiscountMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Copy,
  Check,
  Share2,
  ChevronDown,
  ChevronUp,
  Tags,
  Zap,
  ShoppingBag,
  Percent,
} from 'lucide-react';

interface DiscountSalePriceCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const DiscountSalePriceCalculatorPage: React.FC<DiscountSalePriceCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Inputs
  const [originalPrice, setOriginalPrice] = useState<number>(100.00);
  const [discount1Type, setDiscount1Type] = useState<'percent' | 'fixed'>('percent');
  const [discount1Value, setDiscount1Value] = useState<number>(20);
  const [discount2Type, setDiscount2Type] = useState<'percent' | 'fixed'>('percent');
  const [discount2Value, setDiscount2Value] = useState<number>(0);
  const [bogoType, setBogoType] = useState<'none' | 'bogo-free' | 'bogo-half'>('none');
  const [taxRatePercent, setTaxRatePercent] = useState<number>(0);
  const [cogs, setCogs] = useState<number>(30.00);
  const [shippingCost, setShippingCost] = useState<number>(5.00);

  // UI state
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Read URL params on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('price')) setOriginalPrice(parseFloat(params.get('price')!) || 100);
      if (params.get('d1v')) setDiscount1Value(parseFloat(params.get('d1v')!) || 20);
      if (params.get('d1t') === 'fixed' || params.get('d1t') === 'percent') setDiscount1Type(params.get('d1t') as 'percent' | 'fixed');
      if (params.get('d2v')) setDiscount2Value(parseFloat(params.get('d2v')!) || 0);
      if (params.get('d2t') === 'fixed' || params.get('d2t') === 'percent') setDiscount2Type(params.get('d2t') as 'percent' | 'fixed');
      if (params.get('bogo')) setBogoType(params.get('bogo') as any);
      if (params.get('tax')) setTaxRatePercent(parseFloat(params.get('tax')!) || 0);
      if (params.get('cogs')) setCogs(parseFloat(params.get('cogs')!) || 30);
      if (params.get('shipping')) setShippingCost(parseFloat(params.get('shipping')!) || 5);
    }
  }, []);

  // Update URL params statelessly
  const updateUrlParam = (key: string, value: string | number) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (value !== undefined && value !== null && value !== '' && value !== 0 && value !== 'none') {
        url.searchParams.set(key, value.toString());
      } else {
        url.searchParams.delete(key);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const metrics = useMemo(() => {
    return calculateDiscountMetrics({
      originalPrice,
      discount1Type,
      discount1Value,
      discount2Type,
      discount2Value,
      bogoType,
      taxRatePercent,
      cogs,
      shippingCost,
    });
  }, [originalPrice, discount1Type, discount1Value, discount2Type, discount2Value, bogoType, taxRatePercent, cogs, shippingCost]);

  const handleReset = () => {
    setOriginalPrice(100);
    setDiscount1Type('percent');
    setDiscount1Value(20);
    setDiscount2Type('percent');
    setDiscount2Value(0);
    setBogoType('none');
    setTaxRatePercent(0);
    setCogs(30);
    setShippingCost(5);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleCopyPlan = () => {
    const lines = [
      `Discount & Sale Price Plan`,
      `=========================`,
      `Original Retail Price: ${formatCurrency(originalPrice, currencySymbol)}`,
      `Discount 1: ${discount1Type === 'percent' ? discount1Value + '%' : currencySymbol + discount1Value}`,
      discount2Value > 0 ? `Discount 2 (Stacked): ${discount2Type === 'percent' ? discount2Value + '%' : currencySymbol + discount2Value}` : null,
      bogoType !== 'none' ? `BOGO Offer: ${bogoType === 'bogo-free' ? 'Buy 1 Get 1 Free' : 'Buy 1 Get 1 50% Off'}` : null,
      `Effective Discount Rate: ${formatPercent(metrics.effectiveDiscountRate)}`,
      `Total Discount Amount: ${formatCurrency(metrics.totalDiscountAmount, currencySymbol)}`,
      `Final Sale Price: ${formatCurrency(metrics.finalSalePrice, currencySymbol)}`,
      `Net Profit (Margin): ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)})`,
    ].filter(Boolean).join('\n');

    navigator.clipboard.writeText(lines).then(() => {
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2200);
    });
  };

  const handleShareLink = () => {
    const params = new URLSearchParams({
      price: originalPrice.toString(),
      d1t: discount1Type,
      d1v: discount1Value.toString(),
      d2t: discount2Type,
      d2v: discount2Value.toString(),
      bogo: bogoType,
      tax: taxRatePercent.toString(),
      cogs: cogs.toString(),
      shipping: shippingCost.toString(),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const isLoss = metrics.netProfit < -0.05;
  const isTight = !isLoss && metrics.netMarginPercent < 15;

  let profitColor = 'text-rose-600';
  if (isLoss) profitColor = 'text-rose-600';
  else if (isTight) profitColor = 'text-amber-500';
  else profitColor = 'text-emerald-600';

  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · RETAIL PRICE & DISCOUNTS
          </span>
        </div>

        <div className="space-y-4">
          <NumberField
            id="discount-original-price"
            label="Original Retail Price"
            value={originalPrice}
            onChange={(val) => {
              setOriginalPrice(val);
              updateUrlParam('price', val);
            }}
            prefix={currencySymbol}
            step={1}
            min={0}
            helpText="Standard catalogue or MSRP price"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
               <label className="block text-[11px] font-bold text-[var(--ink)] uppercase tracking-wider mb-1.5 font-mono">Discount 1 Type</label>
               <select
                  className="w-full h-10 px-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  value={discount1Type}
                  onChange={(e) => {
                    setDiscount1Type(e.target.value as any);
                    updateUrlParam('d1t', e.target.value);
                  }}
               >
                 <option value="percent">Percentage (%)</option>
                 <option value="fixed">Fixed Amount ({currencySymbol})</option>
               </select>
            </div>
            <NumberField
              id="discount-d1v"
              label="Discount 1 Value"
              value={discount1Value}
              onChange={(val) => {
                setDiscount1Value(val);
                updateUrlParam('d1v', val);
              }}
              suffix={discount1Type === 'percent' ? '%' : undefined}
              prefix={discount1Type === 'fixed' ? currencySymbol : undefined}
              step={1}
              min={0}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--line)]">
            <div>
               <label className="block text-[11px] font-bold text-[var(--ink)] uppercase tracking-wider mb-1.5 font-mono">Stacked Discount 2</label>
               <select
                  className="w-full h-10 px-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  value={discount2Type}
                  onChange={(e) => {
                    setDiscount2Type(e.target.value as any);
                    updateUrlParam('d2t', e.target.value);
                  }}
               >
                 <option value="percent">Percentage (%)</option>
                 <option value="fixed">Fixed Amount ({currencySymbol})</option>
               </select>
            </div>
            <NumberField
              id="discount-d2v"
              label="Value (Optional)"
              value={discount2Value}
              onChange={(val) => {
                setDiscount2Value(val);
                updateUrlParam('d2v', val);
              }}
              suffix={discount2Type === 'percent' ? '%' : undefined}
              prefix={discount2Type === 'fixed' ? currencySymbol : undefined}
              step={1}
              min={0}
            />
          </div>

          <div className="pt-3 border-t border-[var(--line)]">
             <label className="block text-[11px] font-bold text-[var(--ink)] uppercase tracking-wider mb-1.5 font-mono">BOGO Mechanics</label>
             <select
                className="w-full h-10 px-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                value={bogoType}
                onChange={(e) => {
                  setBogoType(e.target.value as any);
                  updateUrlParam('bogo', e.target.value);
                }}
             >
               <option value="none">None (Standard Sale)</option>
               <option value="bogo-free">Buy 1 Get 1 Free (BOGO)</option>
               <option value="bogo-half">Buy 1 Get 1 50% Off</option>
             </select>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Unit Economics & Tax (Optional)</span>
            </div>
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
              <NumberField
                id="discount-cogs"
                label="Product COGS"
                value={cogs}
                onChange={(val) => {
                  setCogs(val);
                  updateUrlParam('cogs', val);
                }}
                prefix={currencySymbol}
                step={1}
                min={0}
              />
              <NumberField
                id="discount-shipping"
                label="Shipping & Fulfillment"
                value={shippingCost}
                onChange={(val) => {
                  setShippingCost(val);
                  updateUrlParam('shipping', val);
                }}
                prefix={currencySymbol}
                step={0.5}
                min={0}
              />
              <div className="col-span-2">
                <NumberField
                  id="discount-tax"
                  label="Sales Tax Rate (%)"
                  value={taxRatePercent}
                  onChange={(val) => {
                    setTaxRatePercent(val);
                    updateUrlParam('tax', val);
                  }}
                  suffix="%"
                  step={0.5}
                  min={0}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const resultsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              FINAL SALE PRICE
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{metrics.marginHealthLabel}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[var(--ink)]">
              {formatCurrency(metrics.finalSalePrice, currencySymbol)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-rose-600">-{formatCurrency(metrics.totalDiscountAmount, currencySymbol)} Off</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatPercent(metrics.effectiveDiscountRate)} Effective Drop</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${metrics.netProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
               {formatCurrency(metrics.netProfit, currencySymbol)} Net Profit ({formatPercent(metrics.netMarginPercent)})
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Total Discount Given"
            value={formatCurrency(metrics.totalDiscountAmount, currencySymbol)}
            subnote={`${formatPercent(metrics.effectiveDiscountRate)} Off Base`}
            formula="Original - Final"
          />
          <KpiTile
            label="Net Profit After Promo"
            value={formatCurrency(metrics.netProfit, currencySymbol)}
            subnote={`${formatPercent(metrics.netMarginPercent)} Margin`}
            formula="Sale Price - COGS - Fulf."
          />
        </div>

        <div className="mb-4">
          <div className="w-full rounded-[18px] bg-rose-50/50 border border-rose-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0 mt-0.5">
                <Tags className="w-3.5 h-3.5 text-rose-600" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-rose-800">
                  DISCOUNT IMPACT
                </div>
                <p className="font-sans text-xs sm:text-sm font-medium text-rose-900 leading-snug mt-0.5">
                  {isLoss
                    ? `MARGIN DESTROYED: This promotion results in a net cash loss of ${formatCurrency(Math.abs(metrics.netProfit), currencySymbol)} per unit. Reduce stacked discounts or eliminate BOGO offers.`
                    : isTight
                    ? `DANGEROUSLY THIN: You retain only ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)}) per unit. Ensure ad CPA costs stay extremely low to break even.`
                    : `PROFITABLE PROMOTION: Even after a ${formatPercent(metrics.effectiveDiscountRate)} price drop, you clear ${formatCurrency(metrics.netProfit, currencySymbol)} per unit (${formatPercent(metrics.netMarginPercent)} net margin). Safe to scale.`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {taxRatePercent > 0 && (
           <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs">
             <div className="flex items-center justify-between text-[var(--ink-2)] mb-1">
               <span>Customer Price w/ Tax:</span>
               <span className="font-bold text-[var(--ink)]">
                 {formatCurrency(metrics.totalPriceWithTax, currencySymbol)}
               </span>
             </div>
             <div className="flex items-center justify-between text-[var(--ink-3)] text-[10px]">
               <span>Tax Collected ({taxRatePercent}%):</span>
               <span>{formatCurrency(metrics.taxAmount, currencySymbol)}</span>
             </div>
           </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyPlan}
          className="flex-1 min-h-[44px] px-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-display font-bold text-xs sm:text-[14px] shadow-xs active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
          <span>{copiedBrief ? 'Plan Copied!' : 'Copy Promo Plan'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareLink}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[var(--ink)] hover:text-[var(--surface)] text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      showModeToggle={false}
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleShareLink}
      copiedLink={copiedLink}
      inputsPanel={inputsPanel}
      resultPanel={resultsPanel}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion title="Understanding Effective Discounts, BOGO, and Profit Margins">
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The Danger of Stacked Discounts</h3>
              <p>
                When a customer uses a 20% site-wide sale code and a 10% influencer code, they do not receive 30% off. E-commerce platforms apply the second discount multiplicatively to the remaining subtotal. For a $100 item, 20% off brings it to $80. Taking 10% off $80 brings it to $72. The total discount is $28, or 28%, not 30%.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. BOGO Offers & Unit Economics</h3>
              <p>
                A "Buy 1 Get 1 Free" offer feels like a great volume driver, but mathematically, it cuts your selling price in half while forcing you to pay 100% of the fulfillment and COGS for a second physical item. If your normal margin is tight, BOGO offers almost always result in negative cash flow per order. Use our calculator to ensure you aren't paying customers to take your inventory.
              </p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={
        <>
          <DiscountSalePriceSeoSection
             originalPrice={originalPrice}
             finalSalePrice={metrics.finalSalePrice}
             totalDiscountAmount={metrics.totalDiscountAmount}
             effectiveDiscountRate={metrics.effectiveDiscountRate}
             netProfit={metrics.netProfit}
             netMarginPercent={metrics.netMarginPercent}
             currencySymbol={currencySymbol}
          />
          <BentoSeoSection route={route} currencySymbol={currencySymbol} />
        </>
      }
    />
  );
};
