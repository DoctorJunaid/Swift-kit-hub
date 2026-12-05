import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateMorMigrationComparison,
  calculateOrderMetrics,
  formatCurrency,
  PolarMorPlanId,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import {
  Copy,
  Check,
  RotateCcw,
  Scale,
  Receipt,
  Sparkles,
  Info,
  AlertTriangle,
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
    id: 'indie-10k-mrr',
    name: 'Indie SaaS $10k MRR (200 × $50)',
    sub: '200 subs/mo • 30% international • $250 CPA/tax',
    price: 50.0,
    monthlyOrders: 200,
    intlPercent: 30,
    monthlyTaxSoftwareCpa: 250,
    enableStripeTax: true,
  },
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
    id: 'high-ticket-license',
    name: 'Enterprise License ($1,200)',
    sub: '20 sales/mo • 35% international • High ticket',
    price: 1200.0,
    monthlyOrders: 20,
    intlPercent: 35,
    monthlyTaxSoftwareCpa: 400,
    enableStripeTax: true,
  },
];

const POLAR_PLAN_OPTIONS: Array<{ id: PolarMorPlanId; label: string; rateNote: string }> = [
  { id: 'auto', label: 'Auto-Optimal', rateNote: 'Lowest total cost' },
  { id: 'starter', label: 'Starter ($0/mo)', rateNote: '5.0% + $0.50' },
  { id: 'pro', label: 'Pro ($20/mo)', rateNote: '3.8% + $0.40' },
  { id: 'growth', label: 'Growth ($100/mo)', rateNote: '3.6% + $0.35' },
  { id: 'scale', label: 'Scale ($400/mo)', rateNote: '3.4% + $0.30' },
  { id: 'early_member', label: 'Early Member', rateNote: '4.0% + $0.40 legacy' },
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
      const clamped = max !== undefined ? Math.min(max, Math.max(min, parsed)) : Math.max(min, parsed);
      onChange(clamped);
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
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [productPrice, setProductPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' && !isNaN(parseFloat(p)) ? Math.max(1, parseFloat(p)) : 50.0;
  });
  const [monthlyOrders, setMonthlyOrders] = useState<number>(() => {
    const p = initialParams?.get('orders');
    return typeof p === 'string' && !isNaN(parseInt(p, 10)) ? Math.max(1, parseInt(p, 10)) : 200;
  });
  const [intlPercent, setIntlPercent] = useState<number>(() => {
    const p = initialParams?.get('intl');
    return typeof p === 'string' && !isNaN(parseFloat(p)) ? Math.max(0, Math.min(100, parseFloat(p))) : 30;
  });
  const [monthlyTaxSoftwareCpa, setMonthlyTaxSoftwareCpa] = useState<number>(() => {
    const p = initialParams?.get('cpa');
    return typeof p === 'string' && !isNaN(parseFloat(p)) ? Math.max(0, parseFloat(p)) : 250;
  });
  const [enableStripeTax, setEnableStripeTax] = useState<boolean>(() => {
    const p = initialParams?.get('tax');
    return p === '0' ? false : true;
  });
  const [polarPlan, setPolarPlan] = useState<PolarMorPlanId>(() => {
    const p = initialParams?.get('polar') as PolarMorPlanId | null;
    return POLAR_PLAN_OPTIONS.some((o) => o.id === p) && p ? p : 'auto';
  });

  const [activePresetId, setActivePresetId] = useState<string>('indie-10k-mrr');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('price', String(productPrice));
    params.set('orders', String(monthlyOrders));
    params.set('intl', String(intlPercent));
    params.set('cpa', String(monthlyTaxSoftwareCpa));
    params.set('tax', enableStripeTax ? '1' : '0');
    params.set('polar', polarPlan);
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, [productPrice, monthlyOrders, intlPercent, monthlyTaxSoftwareCpa, enableStripeTax, polarPlan]);

  const comparisonResults = useMemo(
    () =>
      calculateMorMigrationComparison({
        productPrice,
        monthlyOrders,
        intlPercent,
        monthlyTaxSoftwareCpa,
        enableStripeTax,
        polarPlan,
      }),
    [productPrice, monthlyOrders, intlPercent, monthlyTaxSoftwareCpa, enableStripeTax, polarPlan]
  );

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
    setPolarPlan('auto');
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyBreakdown = () => {
    if (typeof window === 'undefined') return;
    const {
      gross,
      orders,
      stripeDirectNet,
      stripeDirectEffectiveRate,
      stripeManagedPromoNet,
      stripeManagedPromoEffectiveRate,
      stripeManagedStdNet,
      stripeManagedStdEffectiveRate,
      polarSelected,
      lemonNet,
      lemonEffectiveRate,
      gumroadNet,
      bestActiveName,
      bestActiveNet,
    } = comparisonResults;

    const text = `Stripe vs Polar vs Lemon Squeezy (2026 MoR Audit):
Monthly Gross GMV: ${formatCurrency(gross, currencySymbol)} (${orders} orders @ ${formatCurrency(productPrice, currencySymbol)})
1. ${polarSelected.name}: ${formatCurrency(polarSelected.netPayout, currencySymbol)} net (${polarSelected.effectiveRate.toFixed(2)}% drag)
2. Stripe Managed (1.5% LS Promo thru Dec 1, 2027): ${formatCurrency(stripeManagedPromoNet, currencySymbol)} net (${stripeManagedPromoEffectiveRate.toFixed(2)}% drag)
3. Stripe Direct (incl. Tax/CPA): ${formatCurrency(stripeDirectNet, currencySymbol)} net (${stripeDirectEffectiveRate.toFixed(2)}% drag)
4. Stripe Managed (3.5% Standard): ${formatCurrency(stripeManagedStdNet, currencySymbol)} net (${stripeManagedStdEffectiveRate.toFixed(2)}% drag)
5. Lemon Squeezy (Sunsetting Mar 31, 2027): ${formatCurrency(lemonNet, currencySymbol)} net (${lemonEffectiveRate.toFixed(2)}% drag)
6. Gumroad Direct: ${formatCurrency(gumroadNet, currencySymbol)} net
Best Active Option: ${bestActiveName} (${formatCurrency(bestActiveNet, currencySymbol)}/mo)
Calculated via SwiftKitHub: ${window.location.href}`;

    navigator.clipboard.writeText(text);
    setCopiedBreakdown(true);
    setTimeout(() => setCopiedBreakdown(false), 2000);
  };

  const modalInputs: CalculatorInputs = useMemo(
    () => ({
      price: productPrice,
      shippingCharged: 0,
      discount: 0,
      cogs: 0,
      shippingCost: 0,
      referralFeePercent: 0,
      listingFeeFixed: 0,
      processingFeePercent: comparisonResults.polarSelected.effectiveRate,
      processingFeeFixed: 0,
      affiliatePercent: 0,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: 0,
      adSpendCpa: 0,
      additionalCostFixed: 0,
    }),
    [productPrice, comparisonResults.polarSelected.effectiveRate]
  );

  const modalOutputs: CalculatorOutputs = useMemo(() => calculateOrderMetrics(modalInputs), [modalInputs]);

  const polarVsStripeDiff = comparisonResults.polarSelected.netPayout - comparisonResults.stripeDirectNet;

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={currencySymbol}
      badgeText="2026 MoR & Lemon Squeezy Migration Engine"
      showModeToggle={false}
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
          {/* Lemon Squeezy Sunset Advisory Banner */}
          <div className="p-3.5 rounded-[14px] bg-amber-50 border border-amber-200/90 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Lemon Squeezy Sunset Notice (Nov 16, 2026):</strong> New store sign-ups are closed and all processing &amp; subscription renewals permanently end <strong>March 31, 2027</strong>. Eligible merchants can migrate to <strong>Stripe Managed Payments</strong> (1.5% promo rate through Dec 1, 2027; 3.5% standard + Stripe card fees after; ~37 supported countries, no built-in license keys/storefront/PayPal subs) or switch to <strong>Polar.sh</strong> tiered MoR pricing.
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2 pt-0.5">
            <span className="text-[13px] font-bold text-[#110E1B] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#6929EC]" />
              <span>Stripe Direct vs. Stripe Managed Payments vs. Polar.sh vs. Lemon Squeezy</span>
            </span>
            <div className="text-[12px] text-[#5E5B70]">
              Active MoR Winner:{' '}
              <strong className="text-[#110E1B]">
                {comparisonResults.bestActiveName} ({formatCurrency(comparisonResults.bestActiveNet, currencySymbol)}/mo)
              </strong>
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
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EDFA] mb-5">
              <div>
                <h2 className="text-[16px] font-bold text-[#110E1B]">
                  Revenue, Geography &amp; Compliance Inputs
                </h2>
                <p className="text-[12.5px] text-[#5E5B70]">
                  Configure ticket price, volume, international cards, and Polar.sh tier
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
                helpText={`Generates ${formatCurrency(comparisonResults.gross, currencySymbol)} monthly gross revenue`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#F0EDFA]">
              <ResilientInput
                id="intlPercent"
                label="Non-US International Cards (%)"
                value={intlPercent}
                onChange={setIntlPercent}
                suffix="%"
                min={0}
                max={100}
                step={5}
                helpText="Adds +1.5% on Stripe, Polar.sh, and Lemon Squeezy"
              />

              <ResilientInput
                id="monthlyTaxSoftwareCpa"
                label="Sales Tax Software / CPA ($/mo)"
                value={monthlyTaxSoftwareCpa}
                onChange={setMonthlyTaxSoftwareCpa}
                prefix={currencySymbol}
                min={0}
                step={25}
                helpText="Applies only to Stripe Direct (VAT/GST filings & tax SaaS)"
              />
            </div>

            {/* Polar.sh Tier Selector (May 27, 2026 schedule) */}
            <div className="mt-4 pt-4 border-t border-[#F0EDFA]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[13px] font-bold text-[#110E1B]">
                  Polar.sh Plan Tier (May 2026 Schedule)
                </label>
                <span className="text-[11px] font-mono text-[#6929EC] font-semibold">
                  Selected: {comparisonResults.polarSelected.name}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {POLAR_PLAN_OPTIONS.map((opt) => {
                  const isActive = polarPlan === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPolarPlan(opt.id)}
                      className={`p-2.5 rounded-[10px] border text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#F5F2FD] border-[#6929EC] text-[#110E1B] shadow-2xs'
                          : 'bg-white border-[#EAE7F5] text-[#5E5B70] hover:border-[#6929EC]/40'
                      }`}
                    >
                      <div className={`text-[12px] font-bold ${isActive ? 'text-[#6929EC]' : 'text-[#110E1B]'}`}>
                        {opt.label}
                      </div>
                      <div className="text-[10.5px] text-[#86829A]">{opt.rateNote}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#F0EDFA] flex items-center justify-between mt-4">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Enable Stripe Tax (0.50% fee)</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  Calculates and collects tax at checkout on Stripe Direct
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Enable Stripe Tax"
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

          <div className="p-5 rounded-[16px] bg-[#FBFBFE] border border-[#EAE7F5] text-xs text-[#5E5B70] space-y-2.5 leading-relaxed">
            <div className="font-bold text-[#110E1B] flex items-center gap-1.5 text-sm">
              <Info className="w-4 h-4 text-[#6929EC]" />
              <span>Stripe Managed Payments vs. Polar.sh vs. Stripe Direct</span>
            </div>
            <p>
              <strong>Stripe Managed Payments</strong> (migration opened Dec 2, 2026) acts as Merchant of Record inside Stripe at <strong>1.5% promo through Dec 1, 2027</strong> (3.5% standard afterward) plus card processing, but lacks built-in license keys, digital delivery, affiliate programs, PayPal subscriptions, and covers ~37 countries.
            </p>
            <p>
              <strong>Polar.sh</strong> operates a tiered MoR schedule: <strong>Starter ($0/mo: 5% + $0.50)</strong> below ~$1,379/mo GMV, and <strong>Pro ($20/mo: 3.8% + $0.40)</strong> above it (+1.5% on non-US cards across all tiers), including license keys, usage metering, and GitHub benefits.
            </p>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-6">
          {/* Hero Card */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/20 mb-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/90 font-bold">
                2026 Active Platform Verdict
              </span>
              <span className="text-[11px] font-mono text-white/80">
                GMV: {formatCurrency(comparisonResults.gross, currencySymbol)}
              </span>
            </div>

            <div className="mb-6">
              <div className="text-[12px] text-white/90 font-medium mb-1">
                Highest Net Payout ({comparisonResults.bestActiveName})
              </div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight tabular-nums text-white">
                  {currencySymbol}
                  <OdometerNumber value={comparisonResults.bestActiveNet.toFixed(2)} />
                </span>
                <span className="text-sm font-bold text-emerald-300">
                  {comparisonResults.annualSavingsVsLemonSqueezy >= 0
                    ? `+${formatCurrency(comparisonResults.annualSavingsVsLemonSqueezy, currencySymbol)}/yr vs. Lemon Squeezy`
                    : `${formatCurrency(comparisonResults.annualSavingsVsLemonSqueezy, currencySymbol)}/yr vs. Lemon Squeezy`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/15">
                <div className="text-[11px] font-bold text-white mb-0.5">{comparisonResults.polarSelected.name}</div>
                <div className="text-[18px] font-extrabold text-white tabular-nums">
                  {formatCurrency(comparisonResults.polarSelected.netPayout, currencySymbol)}
                </div>
                <div className="text-[10px] text-white/75 mt-1">
                  {comparisonResults.polarSelected.effectiveRate.toFixed(2)}% drag • MoR tax included
                </div>
              </div>

              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/15">
                <div className="text-[11px] font-bold text-white mb-0.5">Stripe Managed (1.5% Promo)</div>
                <div className="text-[18px] font-extrabold text-white tabular-nums">
                  {formatCurrency(comparisonResults.stripeManagedPromoNet, currencySymbol)}
                </div>
                <div className="text-[10px] text-white/75 mt-1">
                  {comparisonResults.stripeManagedPromoEffectiveRate.toFixed(2)}% drag thru Dec 1, 2027
                </div>
              </div>

              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/15">
                <div className="text-[11px] font-bold text-white mb-0.5">Stripe Direct (+Tax/CPA)</div>
                <div className="text-[18px] font-extrabold text-white tabular-nums">
                  {formatCurrency(comparisonResults.stripeDirectNet, currencySymbol)}
                </div>
                <div className="text-[10px] text-white/75 mt-1">
                  {comparisonResults.stripeDirectEffectiveRate.toFixed(2)}% drag • DIY filing
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/20 text-xs text-white/90">
              <div className="font-bold text-white mb-0.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Migration &amp; Break-Even Threshold</span>
              </div>
              {comparisonResults.stripeVsPolarBreakEvenGmv > 0 ? (
                <p className="text-[11.5px] leading-relaxed">
                  With {formatCurrency(monthlyTaxSoftwareCpa, currencySymbol)}/mo in tax filing/CPA overhead, <strong>{comparisonResults.polarSelected.name}</strong> {polarVsStripeDiff >= 0 ? `beats Stripe Direct by ${formatCurrency(polarVsStripeDiff, currencySymbol)}/mo` : `trails Stripe Direct by ${formatCurrency(Math.abs(polarVsStripeDiff), currencySymbol)}/mo`}. Stripe Direct overtakes {comparisonResults.polarSelected.name} only above <strong>{formatCurrency(comparisonResults.stripeVsPolarBreakEvenGmv, currencySymbol)}/month GMV</strong>. Note also Stripe Managed Payments jumps from {formatCurrency(comparisonResults.stripeManagedPromoFee, currencySymbol)} to <strong>{formatCurrency(comparisonResults.stripeManagedStdFee, currencySymbol)}/mo</strong> once the 1.5% promo ends Dec 1, 2027.
                </p>
              ) : (
                <p className="text-[11.5px] leading-relaxed">
                  With {formatCurrency(monthlyTaxSoftwareCpa, currencySymbol)}/mo compliance overhead, Stripe Direct retains higher payout on processing fees alone—verify you also budget for global VAT/GST registration fees before leaving an MoR.
                </p>
              )}
            </div>
          </div>

          {/* 6-Row Platform Net Comparison Table */}
          <div className="p-5 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <h3 className="text-[14px] font-bold text-[#110E1B] mb-1">
              6-Model Payout &amp; Fee Comparison (2026)
            </h3>
            <p className="text-[12px] text-[#5E5B70] mb-4">
              Includes {intlPercent}% international card surcharges and {formatCurrency(monthlyTaxSoftwareCpa, currencySymbol)}/mo Stripe Direct tax overhead
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold">
                    <th className="pb-2 pr-3">Platform / Tier</th>
                    <th className="pb-2 pr-3">Rate Structure</th>
                    <th className="pb-2 pr-3">Total Cost</th>
                    <th className="pb-2 pr-3">Net Payout</th>
                    <th className="pb-2 text-right">Tax &amp; Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDFA]">
                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 pr-3 font-bold text-[#110E1B]">{comparisonResults.polarSelected.name}</td>
                    <td className="py-2.5 pr-3 text-[#5E5B70]">
                      ${comparisonResults.polarSelected.monthlyFee}/mo + {comparisonResults.polarSelected.ratePct}% + ${comparisonResults.polarSelected.fixedTx.toFixed(2)} (+1.5% intl)
                    </td>
                    <td className="py-2.5 pr-3 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.polarSelected.totalCost, currencySymbol)}
                    </td>
                    <td className="py-2.5 pr-3 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.polarSelected.netPayout, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">MoR Handled</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 pr-3 font-bold text-[#110E1B]">Stripe Managed (LS Promo)</td>
                    <td className="py-2.5 pr-3 text-[#5E5B70]">1.5% MoR + Card (thru Dec 1, 2027)</td>
                    <td className="py-2.5 pr-3 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.stripeManagedPromoFee, currencySymbol)}
                    </td>
                    <td className="py-2.5 pr-3 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.stripeManagedPromoNet, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">MoR Handled</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 pr-3 font-bold text-[#110E1B]">Stripe Direct</td>
                    <td className="py-2.5 pr-3 text-[#5E5B70]">2.9%+$0.30 (+1.5% intl, Tax/CPA)</td>
                    <td className="py-2.5 pr-3 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.stripeDirectTotalCost, currencySymbol)}
                    </td>
                    <td className="py-2.5 pr-3 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.stripeDirectNet, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-medium text-amber-700">DIY Tax Filing</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 pr-3 font-bold text-[#110E1B]">Stripe Managed (Standard)</td>
                    <td className="py-2.5 pr-3 text-[#5E5B70]">3.5% MoR + Card (post-Dec 2027)</td>
                    <td className="py-2.5 pr-3 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.stripeManagedStdFee, currencySymbol)}
                    </td>
                    <td className="py-2.5 pr-3 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.stripeManagedStdNet, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">MoR Handled</td>
                  </tr>

                  <tr className="bg-amber-50/40 hover:bg-amber-50/70">
                    <td className="py-2.5 pr-3 font-bold text-[#110E1B]">Lemon Squeezy (Legacy)</td>
                    <td className="py-2.5 pr-3 text-[#5E5B70]">5.0% + $0.50 (+1.5% intl)</td>
                    <td className="py-2.5 pr-3 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.lemonTotalCost, currencySymbol)}
                    </td>
                    <td className="py-2.5 pr-3 text-[#5E5B70] font-bold tabular-nums">
                      {formatCurrency(comparisonResults.lemonNet, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-amber-800">Ends Mar 31, 2027</td>
                  </tr>

                  <tr className="hover:bg-[#FBFBFE]">
                    <td className="py-2.5 pr-3 font-bold text-[#110E1B]">Gumroad Direct</td>
                    <td className="py-2.5 pr-3 text-[#5E5B70]">10%+$0.50 + 2.9%+$0.30 card</td>
                    <td className="py-2.5 pr-3 text-rose-600 font-semibold tabular-nums">
                      -{formatCurrency(comparisonResults.gumroadTotalCost, currencySymbol)}
                    </td>
                    <td className="py-2.5 pr-3 text-emerald-600 font-bold tabular-nums">
                      {formatCurrency(comparisonResults.gumroadNet, currencySymbol)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-700">MoR Handled</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
      recommendedRail={
        <RecommendedToolsRail
          currentSlug={route.slug}
          toolSlugs={['stripe-fee-calculator', 'paypal-fee-calculator', 'shopify-fee-calculator']}
        />
      }
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <ReceiptCanvasModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        inputs={modalInputs}
        outputs={modalOutputs}
        platformName={comparisonResults.bestActiveName}
        currencySymbol={currencySymbol}
        toolTitle="Stripe vs Polar vs Lemon Squeezy 2026 Audit"
      />
    </ToolPageTemplate>
  );
};
