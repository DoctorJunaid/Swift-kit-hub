import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const DISCOUNT_CALCULATOR_TAKEAWAYS = [
  'Net Savings & Checkout Price: Calculates exact dollar savings from percentage markdowns, dollar-off coupons, and regional sales tax.',
  'Sequential Stacked Discounts: Applies tiered promotional cuts sequentially rather than incorrectly adding percentages together.',
  'Reverse Original Price Solver: Reconstructs original pre-sale retail price given a final discounted checkout total.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculateDiscountMetrics } from '../../utils/calculatorMath';
import {
  Tag,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';

interface DiscountCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface DiscountPreset {
  id: string;
  name: string;
  originalPrice: number;
  discountPercent: number;
  additionalDiscountPercent: number;
  fixedCoupon: number;
  taxRatePercent: number;
  tag: string;
}

const DISCOUNT_PRESETS: DiscountPreset[] = [
  {
    id: 'black-friday',
    name: 'Black Friday (40% + 15% VIP)',
    originalPrice: 150,
    discountPercent: 40,
    additionalDiscountPercent: 15,
    fixedCoupon: 0,
    taxRatePercent: 8.25,
    tag: 'Door Buster',
  },
  {
    id: 'clearance-rack',
    name: 'Clearance (50% + 20% Extra)',
    originalPrice: 80,
    discountPercent: 50,
    additionalDiscountPercent: 20,
    fixedCoupon: 5,
    taxRatePercent: 7.0,
    tag: 'Clearance Stack',
  },
  {
    id: 'tax-free-sale',
    name: 'Tax-Free Weekend (30% Off)',
    originalPrice: 200,
    discountPercent: 30,
    additionalDiscountPercent: 0,
    fixedCoupon: 10,
    taxRatePercent: 0,
    tag: 'Tax Free',
  },
  {
    id: 'nyc-shopping',
    name: 'NYC Retail (25% Off + 8.875% Tax)',
    originalPrice: 120,
    discountPercent: 25,
    additionalDiscountPercent: 0,
    fixedCoupon: 0,
    taxRatePercent: 8.875,
    tag: 'Metro Tax',
  },
  {
    id: 'luxury-promo',
    name: 'Luxury Goods (15% Off)',
    originalPrice: 500,
    discountPercent: 15,
    additionalDiscountPercent: 5,
    fixedCoupon: 25,
    taxRatePercent: 6.5,
    tag: 'Designer Sale',
  },
];

export const DiscountCalculatorPage: React.FC<DiscountCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [mode, setMode] = useState<'forward-discount' | 'reverse-discount'>('forward-discount');
  const [activePreset, setActivePreset] = useState<string>('black-friday');

  // Forward Inputs
  const [originalPrice, setOriginalPrice] = useState<number>(150);
  const [discountPercent, setDiscountPercent] = useState<number>(40);
  const [additionalDiscountPercent, setAdditionalDiscountPercent] = useState<number>(15);
  const [fixedCoupon, setFixedCoupon] = useState<number>(0);
  const [taxRatePercent, setTaxRatePercent] = useState<number>(8.25);

  // Reverse Inputs
  const [paidPrice, setPaidPrice] = useState<number>(84);
  const [reverseDiscountPercent, setReverseDiscountPercent] = useState<number>(20);

  const [activeTab, setActiveTab] = useState<'savings-breakdown' | 'stacking-rules'>('savings-breakdown');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const handleApplyPreset = (p: DiscountPreset) => {
    setActivePreset(p.id);
    setMode('forward-discount');
    setOriginalPrice(p.originalPrice);
    setDiscountPercent(p.discountPercent);
    setAdditionalDiscountPercent(p.additionalDiscountPercent);
    setFixedCoupon(p.fixedCoupon);
    setTaxRatePercent(p.taxRatePercent);
  };

  const handleReset = () => {
    handleApplyPreset(DISCOUNT_PRESETS[0]);
  };

  const metrics = calculateDiscountMetrics({
    mode,
    originalPrice,
    discountPercent: mode === 'forward-discount' ? discountPercent : reverseDiscountPercent,
    additionalDiscountPercent,
    fixedCoupon,
    taxRatePercent,
    paidDiscountedPrice: paidPrice,
  });

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', mode);
      url.searchParams.set('price', originalPrice.toString());
      url.searchParams.set('d1', discountPercent.toString());
      url.searchParams.set('d2', additionalDiscountPercent.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const formatMoney = (val: number | undefined | null) => {
    const num = Number(val) || 0;
    return `${currencySymbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Sticky HUD for Mobile
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              FINAL OUT-OF-POCKET
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {formatMoney(metrics.finalTotal)}
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#12B76A]/20 text-[#12B76A]">
                Save {metrics.effectiveDiscountPercent.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="h-8 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5 text-white/80" />}
            <span className="text-[11px] font-bold">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsHudExpanded(!isHudExpanded)}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Toggle HUD details"
          >
            {isHudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isHudExpanded && (
        <div className="px-4 pb-3 pt-1 border-t border-white/10 bg-[#161619] grid grid-cols-2 gap-2 text-left font-mono text-xs">
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Total Cash Saved</span>
            <span className="text-[#12B76A] font-bold">{formatMoney(metrics.totalSavings)}</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Estimated Tax</span>
            <span className="text-[#FFC21A] font-bold">{formatMoney(metrics.taxAmount)}</span>
          </div>
        </div>
      )}
    </div>
  );

  // Preset Row
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          RETAIL SCENARIO:
        </span>
        {DISCOUNT_PRESETS.map((p) => {
          const isSelected = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold shrink-0">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">PROMO:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {DISCOUNT_PRESETS.find((p) => p.id === activePreset)?.tag || 'Retail Sale'}
        </span>
      </div>
    </div>
  );

  // Inputs Panel
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · DISCOUNT VALUES &amp; COUPONS
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            {mode === 'forward-discount' ? 'Forward Sale Mode' : 'Reverse Price Mode'}
          </span>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)] mb-5">
          <button
            type="button"
            onClick={() => setMode('forward-discount')}
            className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
              mode === 'forward-discount'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Forward Discount
          </button>
          <button
            type="button"
            onClick={() => setMode('reverse-discount')}
            className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
              mode === 'reverse-discount'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Reverse (Find Original)
          </button>
        </div>

        {mode === 'forward-discount' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <NumberField
              id="disc-originalPrice"
              label="Original Sticker Price"
              value={originalPrice}
              onChange={(val) => setOriginalPrice(val)}
              prefix={currencySymbol}
              step={10}
              min={0}
              helpText="Listed retail price tag"
            />
            <NumberField
              id="disc-percent"
              label="Primary Discount (%)"
              value={discountPercent}
              onChange={(val) => setDiscountPercent(val)}
              suffix="%"
              step={5}
              min={0}
              max={100}
              helpText="Main advertised markdown"
            />
            <NumberField
              id="disc-extraPercent"
              label="Additional Coupon (%)"
              value={additionalDiscountPercent}
              onChange={(val) => setAdditionalDiscountPercent(val)}
              suffix="%"
              step={5}
              min={0}
              max={100}
              helpText="Stacked loyalty or VIP code"
            />
            <NumberField
              id="disc-fixedCoupon"
              label="Flat Cash Coupon"
              value={fixedCoupon}
              onChange={(val) => setFixedCoupon(val)}
              prefix={currencySymbol}
              step={5}
              min={0}
              helpText="Gift card or cash voucher"
            />
            <div className="sm:col-span-2">
              <NumberField
                id="disc-taxRate"
                label="Sales Tax Rate (%)"
                value={taxRatePercent}
                onChange={(val) => setTaxRatePercent(val)}
                suffix="%"
                step={0.25}
                min={0}
                max={30}
                helpText="Applied to the post-discount subtotal"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <NumberField
              id="disc-paidPrice"
              label="Final Price Paid"
              value={paidPrice}
              onChange={(val) => setPaidPrice(val)}
              prefix={currencySymbol}
              step={5}
              min={0}
              helpText="Actual receipt subtotal"
            />
            <NumberField
              id="disc-reverseDiscount"
              label="Discount Received (%)"
              value={reverseDiscountPercent}
              onChange={(val) => setReverseDiscountPercent(val)}
              suffix="%"
              step={5}
              min={0}
              max={99}
              helpText="Markdown applied at register"
            />
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Method: <strong className="text-[var(--ink)]">Multiplicative Stacking</strong></span>
        <span>Tax Law: <strong className="text-[#12B76A]">Subtotal Only</strong></span>
      </div>
    </div>
  );

  // Result Panel
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              {mode === 'forward-discount' ? 'FINAL REGISTER PRICE (WITH TAX)' : 'ESTIMATED ORIGINAL STICKER PRICE'}
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className="text-[#12B76A]">
                {metrics.effectiveDiscountPercent.toFixed(1)}% Real Discount
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A]">
              {mode === 'forward-discount' ? formatMoney(metrics.finalTotal) : formatMoney(metrics.originalPrice)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">Total Cash Saved: {formatMoney(metrics.totalSavings)}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">Pre-Tax: {formatMoney(metrics.discountedSubtotal)}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-semibold text-[#FFC21A]">Sales Tax: +{formatMoney(metrics.taxAmount)}</span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Total Saved"
            value={formatMoney(metrics.totalSavings)}
            subnote="Direct price reduction"
            formula="Original − Discounted"
            tooltipText="Total cash deducted from the original sticker price."
          />
          <KpiTile
            label="Real Discount"
            value={`${metrics.effectiveDiscountPercent.toFixed(1)}%`}
            subnote="Net effective rate"
            formula="Savings ÷ Original"
            tooltipText="True realized percentage savings across stacked coupons."
          />
          <KpiTile
            label="Pre-Tax Subtotal"
            value={formatMoney(metrics.discountedSubtotal)}
            subnote="Before sales tax"
            formula="Net marked down"
            tooltipText="Subtotal before municipal/state sales tax is applied."
          />
          <KpiTile
            label="Sales Tax Added"
            value={formatMoney(metrics.taxAmount)}
            subnote={`At ${taxRatePercent}%`}
            formula="Subtotal × Tax %"
            tooltipText="Estimated sales tax collected by the retail merchant."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Original Price:</span>
            <span className="font-bold text-[var(--ink)]">{formatMoney(metrics.originalPrice)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Primary Markdown ({discountPercent}%):</span>
            <span className="font-bold text-[#F04438]">−{formatMoney(originalPrice * (discountPercent / 100))}</span>
          </div>
          {additionalDiscountPercent > 0 && (
            <div className="flex justify-between items-center text-[var(--ink-2)]">
              <span>Stacked Coupon ({additionalDiscountPercent}% on balance):</span>
              <span className="font-bold text-[#F04438]">
                −{formatMoney((originalPrice * (1 - discountPercent / 100)) * (additionalDiscountPercent / 100))}
              </span>
            </div>
          )}
          {fixedCoupon > 0 && (
            <div className="flex justify-between items-center text-[var(--ink-2)]">
              <span>Flat Cash Voucher:</span>
              <span className="font-bold text-[#F04438]">−{formatMoney(fixedCoupon)}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Final Register Total (with Tax):</span>
            <span className="font-bold text-[#12B76A]">{formatMoney(metrics.finalTotal)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex-1 min-h-[44px] flex items-center justify-center gap-2 text-xs font-mono font-bold bg-[#111113] text-[#FFC21A] hover:bg-[#222226] rounded-xl transition-all cursor-pointer shadow-xs"
        >
          {copiedLink ? <Check size={14} /> : <Copy size={14} />}
          <span>{copiedLink ? 'Link Copied!' : 'Copy Discount Breakdown'}</span>
        </button>
      </div>
    </div>
  );

  // Analysis Tabs
  const analysisTabs = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-6 shadow-card text-left">
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-3 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('savings-breakdown')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'savings-breakdown'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Stacked Discount Benchmark
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stacking-rules')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'stacking-rules'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Coupon Stacking Rules
        </button>
      </div>

      {activeTab === 'savings-breakdown' && (
        <div>
          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)]">
                  <th className="py-2 px-3">Primary Sale</th>
                  <th className="py-2 px-3">Extra Coupon</th>
                  <th className="py-2 px-3">Apparent Sum</th>
                  <th className="py-2 px-3">Actual Realized Discount</th>
                  <th className="py-2 px-3">You Pay (Pre-Tax on ${originalPrice})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {[
                  { d1: 20, d2: 10, sum: 30, real: 28 },
                  { d1: 30, d2: 15, sum: 45, real: 40.5 },
                  { d1: 40, d2: 20, sum: 60, real: 52 },
                  { d1: 50, d2: 20, sum: 70, real: 60 },
                  { d1: 60, d2: 25, sum: 85, real: 70 },
                ].map((row) => {
                  const pay = originalPrice * (1 - row.real / 100);
                  return (
                    <tr key={row.sum} className="hover:bg-[var(--surface-2)]">
                      <td className="py-2 px-3">{row.d1}% Off</td>
                      <td className="py-2 px-3">+{row.d2}% Extra</td>
                      <td className="py-2 px-3 text-[var(--ink-3)] line-through">{row.sum}%</td>
                      <td className="py-2 px-3 font-bold text-[#12B76A]">{row.real}% Real Off</td>
                      <td className="py-2 px-3 font-bold">{formatMoney(pay)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack (< 768px) */}
          <div className="md:hidden space-y-2.5">
            {[
              { d1: 20, d2: 10, sum: 30, real: 28 },
              { d1: 30, d2: 15, sum: 45, real: 40.5 },
              { d1: 40, d2: 20, sum: 60, real: 52 },
              { d1: 50, d2: 20, sum: 70, real: 60 },
              { d1: 60, d2: 25, sum: 85, real: 70 },
            ].map((row) => {
              const pay = originalPrice * (1 - row.real / 100);
              return (
                <div
                  key={row.sum}
                  className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs font-mono"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-[var(--line)]">
                    <span className="font-bold text-[var(--ink)]">{row.d1}% + {row.d2}% Coupon</span>
                    <span className="font-bold text-[#12B76A]">{row.real}% Real Off</span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 text-[11px]">
                    <span className="text-[var(--ink-3)] line-through">Apparent {row.sum}%</span>
                    <span className="font-bold text-[var(--ink)]">You Pay: {formatMoney(pay)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'stacking-rules' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Multiplicative Stacking Formula:</span>
            <p className="text-[var(--ink-2)]">Price = Original × (1 − Discount₁/100) × (1 − Discount₂/100). The second percentage always applies to the already discounted price.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Sales Tax Application:</span>
            <p className="text-[var(--ink-2)]">By law in 45 US states, retail sales tax is applied only to the net discounted subtotal, protecting consumers from paying taxes on discounts.</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The 2026 Retail Discount & Sales Tax Stacking Guide"
          takeaways={DISCOUNT_CALCULATOR_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Retailers and e-commerce platforms frequently advertise multi-tier promotional campaigns, such as "Take 40% off sitewide, plus an extra 20% at checkout with code VIP20." Understanding the mathematical difference between additive and successive discounts prevents checkout surprises.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Why 40% + 20% Does Not Equal 60%</h4>
            <p>
              When discounts stack, the second promo code applies to the remaining balance. On a $100 jacket, 40% off reduces the price to $60. The additional 20% coupon then takes 20% off $60 (which is $12), leaving the final subtotal at $48. The total savings is $52 (52%), rather than the $60 (60%) consumers instinctively anticipate.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
