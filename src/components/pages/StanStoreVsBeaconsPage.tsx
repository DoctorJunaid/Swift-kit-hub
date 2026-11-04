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
  calculateStanVsBeaconsMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Store,
  Smartphone,
  Scale,
  Award,
  TrendingUp,
  AlertCircle,
  Check,
  Share2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const STAN_BEACONS_TAKEAWAYS = [
  'The $211.11 Crossover Point: Stan Store ($29/mo + 0%) is mathematically cheaper than Beacons ($10/mo + 9%) once your store generates more than $211.11 per month.',
  'Free Tier Trade-off: Beacons Free ($0/mo + 9%) is great when starting out (< $100/mo), but costs more than Stan Store once you pass $322.22/mo.',
  'Stripe Gateway Parity: Both platforms use Stripe Connect (2.9% + $0.30), meaning the entire financial difference is Stan subscription vs. Beacons 9% cut.',
];

interface StanStoreVsBeaconsPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface CreatorPreset {
  id: string;
  name: string;
  monthlySalesRevenue: number;
  averageOrderValue: number;
  stanTier: 'creator' | 'pro';
  beaconsTier: 'free' | 'vip';
}

const PRESETS: CreatorPreset[] = [
  {
    id: 'starter-150',
    name: '$150/mo Beginner (Beacons Cheaper)',
    monthlySalesRevenue: 150.00,
    averageOrderValue: 25.00,
    stanTier: 'creator',
    beaconsTier: 'vip',
  },
  {
    id: 'crossover-212',
    name: '$212/mo Exact Crossover Point',
    monthlySalesRevenue: 211.11,
    averageOrderValue: 35.00,
    stanTier: 'creator',
    beaconsTier: 'vip',
  },
  {
    id: 'growing-1500',
    name: '$1,500/mo Active Creator (Stan Wins)',
    monthlySalesRevenue: 1500.00,
    averageOrderValue: 45.00,
    stanTier: 'creator',
    beaconsTier: 'vip',
  },
  {
    id: 'pro-5000',
    name: '$5,000/mo Pro Digital Creator',
    monthlySalesRevenue: 5000.00,
    averageOrderValue: 75.00,
    stanTier: 'creator',
    beaconsTier: 'vip',
  },
];

export const StanStoreVsBeaconsPage: React.FC<StanStoreVsBeaconsPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('growing-1500');
  const [monthlySalesRevenue, setMonthlySalesRevenue] = useState<number>(() => {
    const p = initialParams?.get('sales');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 1500) : 1500.00;
  });
  const [averageOrderValue, setAverageOrderValue] = useState<number>(() => {
    const p = initialParams?.get('aov');
    return typeof p === 'string' ? Math.max(1.00, parseFloat(p) || 35) : 35.00;
  });
  const [stanTier, setStanTier] = useState<'creator' | 'pro'>(() => {
    const p = initialParams?.get('stan');
    return p === 'pro' ? 'pro' : 'creator';
  });
  const [beaconsTier, setBeaconsTier] = useState<'free' | 'vip'>(() => {
    const p = initialParams?.get('beacons');
    return p === 'free' ? 'free' : 'vip';
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('sales', monthlySalesRevenue.toString());
    params.set('aov', averageOrderValue.toString());
    params.set('stan', stanTier);
    params.set('beacons', beaconsTier);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [monthlySalesRevenue, averageOrderValue, stanTier, beaconsTier]);

  const outputs = useMemo(() => {
    return calculateStanVsBeaconsMetrics({
      monthlySalesRevenue,
      averageOrderValue,
      stanTier,
      beaconsTier,
    });
  }, [monthlySalesRevenue, averageOrderValue, stanTier, beaconsTier]);

  const handleApplyPreset = (preset: CreatorPreset) => {
    setActivePresetId(preset.id);
    setMonthlySalesRevenue(preset.monthlySalesRevenue);
    setAverageOrderValue(preset.averageOrderValue);
    setStanTier(preset.stanTier);
    setBeaconsTier(preset.beaconsTier);
  };

  const handleReset = () => {
    handleApplyPreset(PRESETS[2]);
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
            Creator Sales Volume &amp; Plan Tiers
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Model digital downloads, coaching, and subscriptions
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
          id="monthlySalesRevenue"
          label="Monthly Digital Product Sales"
          helperText="Gross sales revenue from courses, templates, bookings"
          value={monthlySalesRevenue}
          onChange={setMonthlySalesRevenue}
          prefix={currencySymbol}
          step={100}
          min={0}
        />

        <NumberField
          id="averageOrderValue"
          label="Average Order Value (AOV)"
          helperText={`Yields ~${outputs.monthlyOrders} monthly orders`}
          value={averageOrderValue}
          onChange={setAverageOrderValue}
          prefix={currencySymbol}
          step={5}
          min={1}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Stan Store Plan Tier
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setStanTier('creator')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                stanTier === 'creator'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Creator</div>
              <div className="text-[11px] text-[var(--ink-2)]">$29/mo (0% fee)</div>
            </button>
            <button
              type="button"
              onClick={() => setStanTier('pro')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                stanTier === 'pro'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Pro</div>
              <div className="text-[11px] text-[var(--ink-2)]">$99/mo (0% fee)</div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Beacons Plan Tier
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBeaconsTier('vip')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                beaconsTier === 'vip'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">VIP Plan</div>
              <div className="text-[11px] text-[var(--ink-2)]">$10/mo + 9% fee</div>
            </button>
            <button
              type="button"
              onClick={() => setBeaconsTier('free')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                beaconsTier === 'free'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Free Plan</div>
              <div className="text-[11px] text-[var(--ink-2)]">$0/mo + 9% fee</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Crossover & Winner Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#FFC21A]" />
              {outputs.cheaperPlatform === 'stan' ? 'Stan Store is Cheaper' : 'Beacons is Cheaper'}
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-display font-extrabold text-[var(--ink)] tracking-tight">
                {outputs.monthlyDifference >= 0 ? '+' : ''}
                {formatCurrency(Math.abs(outputs.monthlyDifference), currencySymbol)}/mo
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                {formatCurrency(Math.abs(outputs.annualDifference), currencySymbol)}/year advantage
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Exact crossover point is <strong>{formatCurrency(outputs.crossoverMonthlyRevenue, currencySymbol)}/month</strong>. Above this revenue, Stan Store delivers higher net profit.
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--line)]">
          <KpiTile
            label="Stan Net Payout"
            value={formatCurrency(outputs.stanNetPayout, currencySymbol)}
            subtext={`${formatPercent(outputs.stanEffectiveTakeRatePercent)} take rate`}
            theme={outputs.cheaperPlatform === 'stan' ? 'emerald' : 'neutral'}
          />
          <KpiTile
            label="Beacons Net Payout"
            value={formatCurrency(outputs.beaconsNetPayout, currencySymbol)}
            subtext={`${formatPercent(outputs.beaconsEffectiveTakeRatePercent)} take rate`}
            theme={outputs.cheaperPlatform === 'beacons' ? 'emerald' : 'neutral'}
          />
          <KpiTile
            label="Crossover Revenue"
            value={formatCurrency(outputs.crossoverMonthlyRevenue, currencySymbol)}
            subtext="Tipping point"
            theme="amber"
          />
          <KpiTile
            label="Annual Keep Gap"
            value={formatCurrency(Math.abs(outputs.annualDifference), currencySymbol)}
            subtext="Net creator savings"
            theme="emerald"
          />
        </div>
      </div>

      {/* Side-by-side Fee Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className={`p-4 rounded-xl bg-[var(--surface)] border-2 space-y-3 ${
          outputs.cheaperPlatform === 'stan' ? 'border-[#FFC21A]/60 shadow-xs' : 'border-[var(--line)]'
        }`}>
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="flex items-center gap-1.5 font-display text-sm">
              <Store className="w-4 h-4 text-[#FFC21A]" />
              Stan Store
            </span>
            <span className="font-mono text-emerald-600 font-extrabold text-sm">
              {formatCurrency(outputs.stanNetPayout, currencySymbol)}
            </span>
          </div>

          <div className="space-y-1.5 text-[11px] text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Subscription Plan:</span>
              <span className="font-mono">{formatCurrency(outputs.stanSubscriptionFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Take-Rate (0%):</span>
              <span className="font-mono text-emerald-600 font-bold">$0.00</span>
            </div>
            <div className="flex justify-between">
              <span>Stripe Gateway (2.9% + $0.30):</span>
              <span className="font-mono">{formatCurrency(outputs.stanStripeFees, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Cost Deducted:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.stanTotalCost, currencySymbol)}</span>
            </div>
          </div>
        </div>

        <div className={`p-4 rounded-xl bg-[var(--surface)] border-2 space-y-3 ${
          outputs.cheaperPlatform === 'beacons' ? 'border-[#FFC21A]/60 shadow-xs' : 'border-[var(--line)]'
        }`}>
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="flex items-center gap-1.5 font-display text-sm">
              <Smartphone className="w-4 h-4 text-purple-500" />
              Beacons
            </span>
            <span className="font-mono text-emerald-600 font-extrabold text-sm">
              {formatCurrency(outputs.beaconsNetPayout, currencySymbol)}
            </span>
          </div>

          <div className="space-y-1.5 text-[11px] text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Subscription Plan:</span>
              <span className="font-mono">{formatCurrency(outputs.beaconsSubscriptionFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Transaction Cut (9%):</span>
              <span className="font-mono text-rose-600 font-medium">{formatCurrency(outputs.beaconsPlatformTransactionFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Stripe Gateway (2.9% + $0.30):</span>
              <span className="font-mono">{formatCurrency(outputs.beaconsStripeFees, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Cost Deducted:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.beaconsTotalCost, currencySymbol)}</span>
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
          <span className="font-bold text-[var(--ink)]">Winner:</span>
          <span className="font-mono font-extrabold text-emerald-600 text-sm">
            {outputs.cheaperPlatform === 'stan' ? 'Stan Store' : 'Beacons'}
          </span>
          <span className="text-[11px] text-[var(--ink-2)]">
            (+{formatCurrency(Math.abs(outputs.monthlyDifference), currencySymbol)}/mo)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Crossover: <strong>{formatCurrency(outputs.crossoverMonthlyRevenue, currencySymbol)}/mo</strong>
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
      badgeText="Creator Showdown"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Stan Store vs. Beacons: Complete 2026 Creator Pricing & Crossover Guide"
          takeaways={STAN_BEACONS_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
