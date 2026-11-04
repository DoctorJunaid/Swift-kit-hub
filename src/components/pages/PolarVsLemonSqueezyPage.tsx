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
  calculateMorComparisonMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Zap,
  ShieldCheck,
  CreditCard,
  Globe2,
  DollarSign,
  TrendingUp,
  Award,
  Check,
  Share2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const MOR_TAKEAWAYS = [
  'International Surcharge Drag: Lemon Squeezy applies a 1.5% cross-border fee on non-US cards, whereas Polar.sh charges zero international markups.',
  'Transaction Ticket Sensitivity: On low ticket subscriptions ($10–$25), fixed fees ($0.40 vs $0.50) make a meaningful impact on effective take-rates.',
  'Merchant of Record Compliance: All three platforms remit global sales tax/VAT in 100+ countries, completely removing tax registration liability.',
];

interface PolarVsLemonSqueezyPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface MorPreset {
  id: string;
  name: string;
  monthlyMrr: number;
  averageTicketPrice: number;
  internationalCardPercent: number;
  paypalCheckoutPercent: number;
  monthlyPayoutsCount: number;
}

const PRESETS: MorPreset[] = [
  {
    id: 'mrr-5k-indie',
    name: '$5k MRR Indie SaaS ($29/mo ticket)',
    monthlyMrr: 5000.00,
    averageTicketPrice: 29.00,
    internationalCardPercent: 30,
    paypalCheckoutPercent: 15,
    monthlyPayoutsCount: 2,
  },
  {
    id: 'mrr-10k-ai',
    name: '$10k MRR AI Micro-SaaS ($20/mo ticket)',
    monthlyMrr: 10000.00,
    averageTicketPrice: 20.00,
    internationalCardPercent: 40,
    paypalCheckoutPercent: 20,
    monthlyPayoutsCount: 2,
  },
  {
    id: 'mrr-25k-scale',
    name: '$25k MRR Developer Tool ($49/mo ticket)',
    monthlyMrr: 25000.00,
    averageTicketPrice: 49.00,
    internationalCardPercent: 35,
    paypalCheckoutPercent: 10,
    monthlyPayoutsCount: 4,
  },
  {
    id: 'mrr-100k-ent',
    name: '$100k MRR Scaling SaaS ($99/mo ticket)',
    monthlyMrr: 100000.00,
    averageTicketPrice: 99.00,
    internationalCardPercent: 45,
    paypalCheckoutPercent: 15,
    monthlyPayoutsCount: 4,
  },
];

export const PolarVsLemonSqueezyPage: React.FC<PolarVsLemonSqueezyPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('mrr-10k-ai');
  const [monthlyMrr, setMonthlyMrr] = useState<number>(() => {
    const p = initialParams?.get('mrr');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 10000) : 10000.00;
  });
  const [averageTicketPrice, setAverageTicketPrice] = useState<number>(() => {
    const p = initialParams?.get('ticket');
    return typeof p === 'string' ? Math.max(0.50, parseFloat(p) || 29) : 29.00;
  });
  const [internationalCardPercent, setInternationalCardPercent] = useState<number>(() => {
    const p = initialParams?.get('intl');
    return typeof p === 'string' ? Math.max(0, Math.min(100, parseFloat(p) || 35)) : 35;
  });
  const [paypalCheckoutPercent, setPaypalCheckoutPercent] = useState<number>(() => {
    const p = initialParams?.get('paypal');
    return typeof p === 'string' ? Math.max(0, Math.min(100, parseFloat(p) || 20)) : 20;
  });
  const [monthlyPayoutsCount, setMonthlyPayoutsCount] = useState<number>(() => {
    const p = initialParams?.get('payouts');
    return typeof p === 'string' ? Math.max(1, parseInt(p, 10) || 2) : 2;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('mrr', monthlyMrr.toString());
    params.set('ticket', averageTicketPrice.toString());
    params.set('intl', internationalCardPercent.toString());
    params.set('paypal', paypalCheckoutPercent.toString());
    params.set('payouts', monthlyPayoutsCount.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [
    monthlyMrr,
    averageTicketPrice,
    internationalCardPercent,
    paypalCheckoutPercent,
    monthlyPayoutsCount,
  ]);

  const outputs = useMemo(() => {
    return calculateMorComparisonMetrics({
      monthlyMrr,
      averageTicketPrice,
      internationalCardPercent,
      paypalCheckoutPercent,
      monthlyPayoutsCount,
    });
  }, [
    monthlyMrr,
    averageTicketPrice,
    internationalCardPercent,
    paypalCheckoutPercent,
    monthlyPayoutsCount,
  ]);

  const handleApplyPreset = (preset: MorPreset) => {
    setActivePresetId(preset.id);
    setMonthlyMrr(preset.monthlyMrr);
    setAverageTicketPrice(preset.averageTicketPrice);
    setInternationalCardPercent(preset.internationalCardPercent);
    setPaypalCheckoutPercent(preset.paypalCheckoutPercent);
    setMonthlyPayoutsCount(preset.monthlyPayoutsCount);
  };

  const handleReset = () => {
    handleApplyPreset(PRESETS[1]);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const presetRow = (
    <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold whitespace-nowrap mr-1">
        Presets:
      </span>
      {PRESETS.map((p) => {
        const isActive = activePresetId === p.id;
        return (
          <button
            key={p.id}
            onClick={() => handleApplyPreset(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
              isActive
                ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)] border border-[var(--line)]'
            }`}
          >
            <span>{p.name}</span>
          </button>
        );
      })}
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h2 className="text-sm font-bold font-display text-[var(--ink)]">
            Subscription Volume &amp; Payment Mix
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Configure MRR, ticket pricing, and cross-border geographic distribution
          </p>
        </div>
        <button
          onClick={handleReset}
          className="text-xs font-mono text-[var(--ink-3)] hover:text-[var(--ink)] flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <NumberField
          id="monthlyMrr"
          label="Monthly Recurring Revenue (MRR)"
          helperText="Gross subscription billing volume"
          value={monthlyMrr}
          onChange={setMonthlyMrr}
          prefix={currencySymbol}
          step={500}
          min={0}
        />

        <NumberField
          id="averageTicketPrice"
          label="Average Subscription Plan / AOV"
          helperText={`Yields ~${outputs.monthlyTransactions} monthly transactions`}
          value={averageTicketPrice}
          onChange={setAverageTicketPrice}
          prefix={currencySymbol}
          step={5}
          min={1}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <div>
          <NumberField
            id="internationalCardPercent"
            label="International Customer Cards (%)"
            helperText="Triggers 1.5% surcharge on Lemon Squeezy"
            value={internationalCardPercent}
            onChange={setInternationalCardPercent}
            suffix="%"
            step={5}
            min={0}
            max={100}
          />
          <div className="flex gap-1.5 mt-2">
            {[
              { label: 'Domestic Heavy (15%)', val: 15 },
              { label: 'Global Blend (35%)', val: 35 },
              { label: 'Ex-US Majority (60%)', val: 60 },
            ].map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => setInternationalCardPercent(tag.val)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                  internationalCardPercent === tag.val
                    ? 'bg-[#FFC21A]/20 border-[#FFC21A] text-[var(--ink)] font-bold'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <NumberField
            id="paypalCheckoutPercent"
            label="PayPal Checkout Volume (%)"
            helperText="Triggers 1.5% surcharge on Lemon Squeezy"
            value={paypalCheckoutPercent}
            onChange={setPaypalCheckoutPercent}
            suffix="%"
            step={5}
            min={0}
            max={100}
          />
          <div className="flex gap-1.5 mt-2">
            {[
              { label: 'Card Only (0%)', val: 0 },
              { label: 'Standard (15%)', val: 15 },
              { label: 'High PayPal (30%)', val: 30 },
            ].map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => setPaypalCheckoutPercent(tag.val)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                  paypalCheckoutPercent === tag.val
                    ? 'bg-[#FFC21A]/20 border-[#FFC21A] text-[var(--ink)] font-bold'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[var(--line)]">
        <NumberField
          id="monthlyPayoutsCount"
          label="Payouts Withdrawn Per Month"
          helperText="Bank transfer / ACH frequency"
          value={monthlyPayoutsCount}
          onChange={setMonthlyPayoutsCount}
          step={1}
          min={1}
          max={30}
        />
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Savings Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-500" />
              Annual Founder Savings with {outputs.bestProvider}
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-display font-extrabold text-emerald-600 tracking-tight">
                +{formatCurrency(outputs.polarVsLemonAnnualSavings, currencySymbol)}/year
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                vs. Lemon Squeezy
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Polar.sh delivers {formatCurrency(outputs.polar.monthlyNetPayout, currencySymbol)}/month in net payout ({formatPercent(outputs.polar.effectiveTakeRatePercent)} take rate).
            </p>
          </div>

          <button
            onClick={handleCopyShareUrl}
            className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--line)] hover:bg-[var(--surface-3)] text-[var(--ink-2)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5 text-xs font-mono"
            title="Copy scenario permalink"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[var(--line)]">
          <KpiTile
            label="Polar.sh Net / Mo"
            value={formatCurrency(outputs.polar.monthlyNetPayout, currencySymbol)}
            subtext={`${formatPercent(outputs.polar.effectiveTakeRatePercent)} take rate`}
            theme="emerald"
          />
          <KpiTile
            label="Lemon Squeezy Net"
            value={formatCurrency(outputs.lemonSqueezy.monthlyNetPayout, currencySymbol)}
            subtext={`${formatPercent(outputs.lemonSqueezy.effectiveTakeRatePercent)} take rate`}
            theme="neutral"
          />
          <KpiTile
            label="Paddle Net / Mo"
            value={formatCurrency(outputs.paddle.monthlyNetPayout, currencySymbol)}
            subtext={`${formatPercent(outputs.paddle.effectiveTakeRatePercent)} take rate`}
            theme="neutral"
          />
        </div>
      </div>

      {/* 3-Way Head-to-Head Comparison Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Polar.sh */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border-2 border-emerald-500/40 shadow-xs space-y-3 relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-600 font-mono flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Polar.sh (Winner)
            </span>
            <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-700 px-1.5 py-0.5 rounded">
              4% + $0.40
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Base Percent:</span>
              <span className="font-mono">{formatCurrency(outputs.polar.basePercentFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Fixed Tx Fees:</span>
              <span className="font-mono">{formatCurrency(outputs.polar.baseFixedFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Int'l / PayPal Surcharge:</span>
              <span className="font-mono text-emerald-600 font-bold">$0.00</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Fees Deducted:</span>
              <span className="font-mono text-emerald-600">{formatCurrency(outputs.polar.totalFeesAmount, currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--ink)] text-sm pt-1">
              <span>Monthly Net Keep:</span>
              <span className="font-mono text-emerald-600">{formatCurrency(outputs.polar.monthlyNetPayout, currencySymbol)}</span>
            </div>
          </div>
        </div>

        {/* Lemon Squeezy */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink)] font-mono">
              Lemon Squeezy
            </span>
            <span className="text-[10px] font-mono text-[var(--ink-3)] bg-[var(--surface-2)] px-1.5 py-0.5 rounded border border-[var(--line)]">
              5% + $0.50
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Base Percent:</span>
              <span className="font-mono">{formatCurrency(outputs.lemonSqueezy.basePercentFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Fixed Tx Fees:</span>
              <span className="font-mono">{formatCurrency(outputs.lemonSqueezy.baseFixedFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Int'l &amp; PayPal (+1.5%):</span>
              <span className="font-mono text-rose-600 font-medium">{formatCurrency(outputs.lemonSqueezy.surchargesAmount, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Fees Deducted:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.lemonSqueezy.totalFeesAmount, currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--ink)] text-sm pt-1">
              <span>Monthly Net Keep:</span>
              <span className="font-mono">{formatCurrency(outputs.lemonSqueezy.monthlyNetPayout, currencySymbol)}</span>
            </div>
          </div>
        </div>

        {/* Paddle */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink)] font-mono">
              Paddle
            </span>
            <span className="text-[10px] font-mono text-[var(--ink-3)] bg-[var(--surface-2)] px-1.5 py-0.5 rounded border border-[var(--line)]">
              5% + $0.50
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Base Percent:</span>
              <span className="font-mono">{formatCurrency(outputs.paddle.basePercentFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Fixed Tx Fees:</span>
              <span className="font-mono">{formatCurrency(outputs.paddle.baseFixedFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>FX / Cross-Border:</span>
              <span className="font-mono text-rose-600 font-medium">{formatCurrency(outputs.paddle.surchargesAmount, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Fees Deducted:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.paddle.totalFeesAmount, currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--ink)] text-sm pt-1">
              <span>Monthly Net Keep:</span>
              <span className="font-mono">{formatCurrency(outputs.paddle.monthlyNetPayout, currencySymbol)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const stickyHud = (
    <div
      className={`fixed top-14 left-0 right-0 z-40 bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--line)] transition-all duration-200 ${
        showStickyHud ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-[var(--ink)]">Annual Polar Advantage:</span>
          <span className="font-mono font-extrabold text-emerald-600 text-sm">
            +{formatCurrency(outputs.polarVsLemonAnnualSavings, currencySymbol)}/year
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Take Rate: <strong>{formatPercent(outputs.polar.effectiveTakeRatePercent)}</strong> vs <strong>{formatPercent(outputs.lemonSqueezy.effectiveTakeRatePercent)}</strong>
          </span>
          <button
            onClick={handleCopyShareUrl}
            className="px-2.5 py-1 rounded bg-[var(--ink)] text-[var(--surface)] font-mono text-[11px] font-bold"
          >
            {copiedLink ? 'Copied!' : 'Share Scenario'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="Merchant of Record Showdown"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Choosing the Best Merchant of Record (MoR) for SaaS & Digital Creators"
          takeaways={MOR_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
