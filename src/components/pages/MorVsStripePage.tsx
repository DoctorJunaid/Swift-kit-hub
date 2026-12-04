import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateOrderMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import {
  TrendingUp,
  Percent,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  Zap,
  Scale,
  Receipt,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';

interface MorVsStripePageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface MorPreset {
  id: string;
  name: string;
  sub: string;
  price: number;
  monthlyOrders: number;
  intlPercent: number;
  monthlyTaxSoftwareCpa: number;
  enableStripeTax: boolean;
}

const MOR_PRESETS: MorPreset[] = [
  {
    id: 'micro-saas',
    name: 'Micro-SaaS ($29/mo)',
    sub: '150 subs/mo • 25% international • Stripe Tax on',
    price: 29.0,
    monthlyOrders: 150,
    intlPercent: 25,
    monthlyTaxSoftwareCpa: 100,
    enableStripeTax: true,
  },
  {
    id: 'developer-tool',
    name: 'Developer API ($79/mo)',
    sub: '300 subs/mo • 40% international • Global sales',
    price: 79.0,
    monthlyOrders: 300,
    intlPercent: 40,
    monthlyTaxSoftwareCpa: 250,
    enableStripeTax: true,
  },
  {
    id: 'digital-course',
    name: 'Digital Course ($149)',
    sub: '100 sales/mo • 30% international • Digital delivery',
    price: 149.0,
    monthlyOrders: 100,
    intlPercent: 30,
    monthlyTaxSoftwareCpa: 150,
    enableStripeTax: true,
  },
  {
    id: 'high-ticket-license',
    name: 'Enterprise License ($1,200)',
    sub: '20 sales/mo • Dedicated invoicing • Low order count',
    price: 1200.0,
    monthlyOrders: 20,
    intlPercent: 35,
    monthlyTaxSoftwareCpa: 400,
    enableStripeTax: true,
  },
];

interface ResilientInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number | string;
  min?: number;
  max?: number;
  helpText?: string;
}

const ResilientInput: React.FC<ResilientInputProps> = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 'any',
  min = 0,
  max,
  helpText,
}) => {
  const [text, setText] = useState<string>(() => (value !== undefined && !isNaN(value) ? String(value) : '0'));
  const [isFocused, setIsFocused] = useState<boolean>(false);

  useEffect(() => {
    if (!isFocused) {
      setText(value !== undefined && !isNaN(value) ? String(value) : '0');
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setText(raw);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      onChange(parsed);
    } else if (raw === '' || raw === '-') {
      onChange(0);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block text-[13.5px] font-semibold text-[#110E1B] mb-1.5 leading-snug">
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3.5 text-[15px] font-semibold text-[#86829A] select-none pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          step={step}
          min={min}
          max={max}
          value={text}
          onChange={handleChange}
          onFocus={() => {
            setIsFocused(true);
            if (value === 0) setText('');
          }}
          onBlur={() => {
            setIsFocused(false);
            if (text === '' || isNaN(parseFloat(text))) {
              setText('0');
              onChange(0);
            }
          }}
          className={`w-full h-11 bg-white border border-[#EAE7F5] rounded-[10px] text-[15px] font-semibold text-[#110E1B] transition-all focus:outline-none focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/15 ${
            prefix ? 'pl-8' : 'pl-3.5'
          } ${suffix ? 'pr-9' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="absolute right-3.5 text-[13px] font-semibold text-[#86829A] select-none pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {helpText && <p className="text-[11.5px] text-[#86829A] mt-1.5 leading-normal">{helpText}</p>}
    </div>
  );
};

export const MorVsStripePage: React.FC<MorVsStripePageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Inputs
  const [productPrice, setProductPrice] = useState<number>(29.0);
  const [monthlyOrders, setMonthlyOrders] = useState<number>(150);
  const [intlPercent, setIntlPercent] = useState<number>(25);
  const [monthlyTaxSoftwareCpa, setMonthlyTaxSoftwareCpa] = useState<number>(100);
  const [enableStripeTax, setEnableStripeTax] = useState<boolean>(true);

  // Preset tracking
  const [activePresetId, setActivePresetId] = useState<string>('micro-saas');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  // Gross monthly volume
  const monthlyGrossVolume = productPrice * monthlyOrders;

  // Comparison Calculations
  const comparisonResults = useMemo(() => {
    const gross = Math.max(0, monthlyGrossVolume);
    const orders = Math.max(1, monthlyOrders);

    // 1. Stripe Direct:
    // Domestic: 2.9% + $0.30
    // Intl (+1.5%): 4.4% + $0.30
    const domesticRatio = (100 - intlPercent) / 100;
    const intlRatio = intlPercent / 100;

    const stripeDomesticFee = (gross * domesticRatio) * 0.029 + (orders * domesticRatio) * 0.30;
    const stripeIntlFee = (gross * intlRatio) * 0.044 + (orders * intlRatio) * 0.30;
    const stripeBaseFees = stripeDomesticFee + stripeIntlFee;

    // Optional Stripe Tax (0.5% on sales)
    const stripeTaxFee = enableStripeTax ? gross * 0.005 : 0;

    // Total direct Stripe cost including manual tax compliance/CPA overhead:
    const stripeTotalDeductions = stripeBaseFees + stripeTaxFee + monthlyTaxSoftwareCpa;
    const stripeNetPayout = Math.max(0, gross - stripeTotalDeductions);
    const stripeEffectiveRate = gross > 0 ? (stripeTotalDeductions / gross) * 100 : 0;

    // 2. Lemon Squeezy (MoR): 5.0% + $0.50 (zero compliance overhead)
    const lemonFees = gross * 0.05 + orders * 0.50;
    const lemonNetPayout = Math.max(0, gross - lemonFees);
    const lemonEffectiveRate = gross > 0 ? (lemonFees / gross) * 100 : 0;

    // 3. Polar.sh (MoR): 4.0% + $0.40 (zero compliance overhead)
    const polarFees = gross * 0.04 + orders * 0.40;
    const polarNetPayout = Math.max(0, gross - polarFees);
    const polarEffectiveRate = gross > 0 ? (polarFees / gross) * 100 : 0;

    // 4. Gumroad (Legacy MoR): 10.0% flat fee
    const gumroadFees = gross * 0.10;
    const gumroadNetPayout = Math.max(0, gross - gumroadFees);
    const gumroadEffectiveRate = gross > 0 ? (gumroadFees / gross) * 100 : 0;

    // Best MoR
    const bestMorNet = Math.max(polarNetPayout, lemonNetPayout);
    const bestMorName = polarNetPayout >= lemonNetPayout ? 'Polar.sh' : 'Lemon Squeezy';

    // Difference between Stripe Direct (with tax burden) and Best MoR
    const stripeVsBestMorDiff = stripeNetPayout - bestMorNet;

    // Approximate volume break-even where direct Stripe beats Lemon Squeezy:
    // Lemon Fee = 0.05 * V + 0.50 * (V / P)
    // Stripe Fee = (0.029 + 0.015*intl + tax)*V + 0.30*(V / P) + CPA
    // (RateLemon - RateStripe)*V = CPA
    const blendedStripeRate = (0.029 * domesticRatio + 0.044 * intlRatio + (enableStripeTax ? 0.005 : 0));
    const blendedFixedDiff = 0.50 - 0.30; // $0.20 per order
    const netRateAdvantageOfStripe = (0.05 - blendedStripeRate) + (blendedFixedDiff / Math.max(1, productPrice));

    const breakEvenMonthlyGmv =
      netRateAdvantageOfStripe > 0 && monthlyTaxSoftwareCpa > 0
        ? Math.round(monthlyTaxSoftwareCpa / netRateAdvantageOfStripe)
        : 0;

    return {
      gross,
      orders,
      stripeBaseFees,
      stripeTaxFee,
      stripeTotalDeductions,
      stripeNetPayout,
      stripeEffectiveRate,
      lemonFees,
      lemonNetPayout,
      lemonEffectiveRate,
      polarFees,
      polarNetPayout,
      polarEffectiveRate,
      gumroadFees,
      gumroadNetPayout,
      gumroadEffectiveRate,
      bestMorNet,
      bestMorName,
      stripeVsBestMorDiff,
      breakEvenMonthlyGmv,
    };
  }, [
    monthlyGrossVolume,
    monthlyOrders,
    intlPercent,
    monthlyTaxSoftwareCpa,
    enableStripeTax,
    productPrice,
  ]);

  const applyPreset = (p: MorPreset) => {
    setActivePresetId(p.id);
    setProductPrice(p.price);
    setMonthlyOrders(p.monthlyOrders);
    setIntlPercent(p.intlPercent);
    setMonthlyTaxSoftwareCpa(p.monthlyTaxSoftwareCpa);
    setEnableStripeTax(p.enableStripeTax);
  };

  const handleReset = () => {
    applyPreset(MOR_PRESETS[0]);
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyBreakdown = () => {
    if (typeof window === 'undefined') return;
    const text = `Stripe vs. Merchant of Record (MoR) Showdown 2026:
Monthly Gross GMV: ${formatCurrency(comparisonResults.gross, currencySymbol)} (${comparisonResults.orders} orders)
1. Stripe Direct Net Payout: ${formatCurrency(comparisonResults.stripeNetPayout, currencySymbol)} (${comparisonResults.stripeEffectiveRate.toFixed(2)}% effective fee incl. tax/CPA)
2. Polar.sh Net Payout: ${formatCurrency(comparisonResults.polarNetPayout, currencySymbol)} (${comparisonResults.polarEffectiveRate.toFixed(2)}% effective fee)
3. Lemon Squeezy Net Payout: ${formatCurrency(comparisonResults.lemonNetPayout, currencySymbol)} (${comparisonResults.lemonEffectiveRate.toFixed(2)}% effective fee)
4. Gumroad Net Payout: ${formatCurrency(comparisonResults.gumroadNetPayout, currencySymbol)} (10.00% fee)
Winner for this volume: ${comparisonResults.stripeVsBestMorDiff >= 0 ? `Direct Stripe (+${formatCurrency(comparisonResults.stripeVsBestMorDiff, currencySymbol)} extra profit)` : `${comparisonResults.bestMorName} (+${formatCurrency(Math.abs(comparisonResults.stripeVsBestMorDiff), currencySymbol)} extra profit)`}
Calculated via SwiftKitHub: ${window.location.href}`;

    navigator.clipboard.writeText(text);
    setCopiedBreakdown(true);
    setTimeout(() => setCopiedBreakdown(false), 2000);
  };

  // Receipt Modal Bridge
  const modalInputs: CalculatorInputs = useMemo(
    () => ({
      price: productPrice,
      shippingCharged: 0,
      discount: 0,
      cogs: 0,
      shippingCost: 0,
      referralFeePercent: 0,
      listingFeeFixed: 0,
      processingFeePercent: comparisonResults.stripeEffectiveRate,
      processingFeeFixed: 0,
      affiliatePercent: 0,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: 0,
      adSpendCpa: 0,
      additionalCostFixed: 0,
    }),
    [productPrice, comparisonResults]
  );

  const modalOutputs: CalculatorOutputs = useMemo(
    () => calculateOrderMetrics(modalInputs),
    [modalInputs]
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="Stripe vs. MoR 2026 Benchmark Engine"
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyBreakdown}
            className="h-9 px-3.5 rounded-[10px] bg-white border border-[#EAE7F5] text-[#110E1B] hover:border-[#6929EC]/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedBreakdown ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBreakdown ? 'Copied P&L' : 'Copy Breakdown'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsReceiptOpen(true)}
            className="h-9 px-3.5 rounded-[10px] bg-[#6929EC] hover:bg-[#5B21D6] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Generate Statement</span>
          </button>
        </div>
      }
      presetRow={
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <span className="text-[13px] font-bold text-[#110E1B] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#6929EC]" />
              <span>Direct Payment Gateway vs. Merchant of Record (MoR) Showdown</span>
            </span>
            <div className="text-[12px] text-[#5E5B70]">
              2026 Benchmarks: <strong className="text-[#110E1B]">Stripe (2.9% + $0.30)</strong> vs <strong className="text-[#110E1B]">Polar (4%)</strong> vs <strong className="text-[#110E1B]">Lemon Squeezy (5%)</strong>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#86829A] whitespace-nowrap mr-1">
              Presets:
            </span>
            {MOR_PRESETS.map((p) => {
              const isSelected = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`px-3.5 py-2 rounded-[10px] text-[13px] font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 border ${
                    isSelected
                      ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                      : 'bg-white text-[#3F3B52] border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#FBFBFE]'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      }
      inputsPanel={
        <div className="space-y-6">
          {/* Main Volume & Pricing Card */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EDFA] mb-5">
              <div>
                <h2 className="text-[16px] font-bold text-[#110E1B]">
                  Product &amp; Sales Volume Parameters
                </h2>
                <p className="text-[12.5px] text-[#5E5B70]">
                  Configure your product pricing, transaction volume, and international buyer mix
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-[#86829A] hover:text-[#110E1B] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ResilientInput
                id="productPrice"
                label="Product Price / Plan ($ / order)"
                value={productPrice}
                onChange={setProductPrice}
                prefix={currencySymbol}
                min={1}
                step={5}
                helpText="Average order value or monthly SaaS subscription tier"
              />

              <ResilientInput
                id="monthlyOrders"
                label="Monthly Paid Orders / Subscribers"
                value={monthlyOrders}
                onChange={setMonthlyOrders}
                min={1}
                step={25}
                helpText={`Generates ${formatCurrency(monthlyGrossVolume, currencySymbol)} monthly gross revenue`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#F0EDFA]">
              <ResilientInput
                id="intlPercent"
                label="International Orders Percentage"
                value={intlPercent}
                onChange={setIntlPercent}
                suffix="%"
                min={0}
                max={100}
                step={5}
                helpText="Triggers +1.5% Stripe cross-border card surcharge"
              />

              <ResilientInput
                id="monthlyTaxSoftwareCpa"
                label="Sales Tax Software / CPA Cost ($/mo)"
                value={monthlyTaxSoftwareCpa}
                onChange={setMonthlyTaxSoftwareCpa}
                prefix={currencySymbol}
                min={0}
                step={25}
                helpText="Required only for Stripe Direct (TaxJar, Quaderno, or CPA filing)"
              />
            </div>

            <div className="pt-4 border-t border-[#F0EDFA] flex items-center justify-between mt-4">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Enable Stripe Tax (0.50% fee)</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  Calculates and collects sales tax at checkout on direct Stripe
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enableStripeTax}
                onClick={() => setEnableStripeTax(!enableStripeTax)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  enableStripeTax ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    enableStripeTax ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Educational Comparison Guide */}
          <div className="p-5 rounded-[16px] bg-[#FBFBFE] border border-[#EAE7F5] text-xs text-[#5E5B70] space-y-2.5">
            <div className="font-bold text-[#110E1B] flex items-center gap-1.5 text-sm">
              <Info className="w-4 h-4 text-[#6929EC]" />
              <span>What is the Difference Between Stripe and a Merchant of Record?</span>
            </div>
            <p>
              With <strong>Stripe Direct</strong>, you are the merchant of record: you collect payments at a lower processing rate (2.9% + $0.30), but your business is legally liable for registering, collecting, remitting, and filing sales tax &amp; EU VAT across 100+ tax jurisdictions.
            </p>
            <p>
              With a <strong>Merchant of Record (Lemon Squeezy, Polar.sh)</strong>, they legally resell your product. They absorb 100% of global tax filing liabilities, generate compliant VAT invoices, and shield you from individual international tax audits in exchange for a higher fee (4%–5%).
            </p>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-6">
          {/* Main Statement Card: Signature Electric Violet */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/20 mb-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/90 font-bold">
                Monthly Net Revenue Verdict (2026)
              </span>
              <span className="text-[11px] font-mono text-white/80">
                GMV: {formatCurrency(comparisonResults.gross, currencySymbol)}
              </span>
            </div>

            <div className="mb-6">
              <div className="text-[12px] text-white/90 font-medium mb-1">
                Highest Net Take-Home Payout
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight tabular-nums text-white">
                  {currencySymbol}
                  <OdometerNumber
                    value={Math.max(comparisonResults.stripeNetPayout, comparisonResults.bestMorNet).toFixed(2)}
                  />
                </span>
                <span className="text-sm font-bold text-emerald-300">
                  {comparisonResults.stripeVsBestMorDiff >= 0
                    ? `Stripe wins (+${formatCurrency(comparisonResults.stripeVsBestMorDiff, currencySymbol)}/mo)`
                    : `${comparisonResults.bestMorName} wins (+${formatCurrency(Math.abs(comparisonResults.stripeVsBestMorDiff), currencySymbol)}/mo)`}
                </span>
              </div>
            </div>

            {/* Side-by-Side Platform Showdown Cards */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/15">
                <div className="text-[11px] font-bold text-white mb-0.5">Stripe Direct</div>
                <div className="text-[18px] font-extrabold text-white tabular-nums">
                  {formatCurrency(comparisonResults.stripeNetPayout, currencySymbol)}
                </div>
                <div className="text-[10px] text-white/70 mt-1">
                  {comparisonResults.stripeEffectiveRate.toFixed(2)}% total drag (fees + CPA)
                </div>
              </div>

              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/15">
                <div className="text-[11px] font-bold text-white mb-0.5">{comparisonResults.bestMorName} (MoR)</div>
                <div className="text-[18px] font-extrabold text-white tabular-nums">
                  {formatCurrency(comparisonResults.bestMorNet, currencySymbol)}
                </div>
                <div className="text-[10px] text-white/70 mt-1">
                  Zero tax compliance burden
                </div>
              </div>
            </div>

            {/* Break-Even Switch Point Notice */}
            <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/20 text-xs text-white/90">
              <div className="font-bold text-white mb-0.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Optimal Architecture Threshold</span>
              </div>
              {comparisonResults.breakEvenMonthlyGmv > 0 ? (
                <p className="text-[11.5px] leading-relaxed">
                  Based on your ${monthlyTaxSoftwareCpa}/mo compliance overhead, direct Stripe becomes more profitable than Lemon Squeezy once your monthly volume exceeds <strong>{formatCurrency(comparisonResults.breakEvenMonthlyGmv, currencySymbol)}/month</strong>. Below this threshold, an MoR saves you both money and tax accounting hours.
                </p>
              ) : (
                <p className="text-[11.5px] leading-relaxed">
                  With zero compliance overhead, Stripe Direct yields higher take-home at any volume. However, ensure you budget for international tax registration.
                </p>
              )}
            </div>
          </div>

          {/* Full Platform Net Comparison Table */}
          <div className="p-5 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <h3 className="text-[14px] font-bold text-[#110E1B] mb-1">
              All-Platform Payout Breakdown
            </h3>
            <p className="text-[12px] text-[#5E5B70] mb-4">
              Net deposited into your bank account across 4 popular billing models
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold">
                    <th className="pb-2">Platform</th>
                    <th className="pb-2">Model</th>
                    <th className="pb-2">Total Cut</th>
                    <th className="pb-2">Net Deposited</th>
                    <th className="pb-2 text-right">Tax Filing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDFA]">
                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 font-bold text-[#110E1B]">Stripe Direct</td>
                    <td className="py-2.5 text-[#5E5B70]">Payment Gateway</td>
                    <td className="py-2.5 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.stripeTotalDeductions, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.stripeNetPayout, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-medium text-amber-700">You must file</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 font-bold text-[#110E1B]">Polar.sh</td>
                    <td className="py-2.5 text-[#5E5B70]">Developer MoR (4%)</td>
                    <td className="py-2.5 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.polarFees, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.polarNetPayout, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">100% Handled</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 font-bold text-[#110E1B]">Lemon Squeezy</td>
                    <td className="py-2.5 text-[#5E5B70]">SaaS MoR (5%)</td>
                    <td className="py-2.5 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.lemonFees, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.lemonNetPayout, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">100% Handled</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 font-bold text-[#110E1B]">Gumroad</td>
                    <td className="py-2.5 text-[#5E5B70]">Creator MoR (10%)</td>
                    <td className="py-2.5 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.gumroadFees, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.gumroadNetPayout, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">100% Handled</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <ReceiptCanvasModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        inputs={modalInputs}
        outputs={modalOutputs}
        platformName="Stripe vs. Merchant of Record"
        currencySymbol={currencySymbol}
        toolTitle="Stripe vs Lemon Squeezy vs Polar Showdown 2026"
      />
    </ToolPageTemplate>
  );
};
