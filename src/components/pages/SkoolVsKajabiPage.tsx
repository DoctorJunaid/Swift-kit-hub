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
  calculateSkoolVsKajabiMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Users,
  Layers,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Award,
  Check,
  Share2,
  RotateCcw,
} from 'lucide-react';

const SKOOL_KAJABI_TAKEAWAYS = [
  'Skool Hobby 10% Fee Trap: The new $9/month Hobby tier takes a massive 10% commission on all membership collections, making it expensive once monthly revenue crosses $1,268.',
  'The $1,267.61 MRR Crossover: Upgrading from Skool Hobby to Skool Pro ($99/mo) saves money the instant your community earns over $1,267.61/mo.',
  'Kajabi Scale Advantage: Kajabi charges zero platform transaction fees, making it mathematically superior for high-volume course creators with large existing audiences.',
];

interface SkoolVsKajabiPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface CommunityPreset {
  id: string;
  name: string;
  memberCount: number;
  monthlyPricePerMember: number;
  skoolPlan: 'hobby' | 'pro';
  circlePlan: 'basic' | 'pro';
}

const PRESETS: CommunityPreset[] = [
  {
    id: 'starter-group',
    name: 'Starter Group (20 Members @ $49/mo)',
    memberCount: 20,
    monthlyPricePerMember: 49.00,
    skoolPlan: 'hobby',
    circlePlan: 'basic',
  },
  {
    id: 'crossover-point',
    name: '$1,268 Crossover (26 Members @ $49/mo)',
    memberCount: 26,
    monthlyPricePerMember: 49.00,
    skoolPlan: 'pro',
    circlePlan: 'basic',
  },
  {
    id: 'growing-100',
    name: 'Growing Community (100 Members @ $49/mo)',
    memberCount: 100,
    monthlyPricePerMember: 49.00,
    skoolPlan: 'pro',
    circlePlan: 'basic',
  },
  {
    id: 'scaled-mastermind',
    name: 'Scaled Mastermind (250 Members @ $99/mo)',
    memberCount: 250,
    monthlyPricePerMember: 99.00,
    skoolPlan: 'pro',
    circlePlan: 'pro',
  },
];

export const SkoolVsKajabiPage: React.FC<SkoolVsKajabiPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('growing-100');
  const [memberCount, setMemberCount] = useState<number>(() => {
    const p = initialParams?.get('members');
    return typeof p === 'string' ? Math.max(0, parseInt(p, 10) || 50) : 50;
  });
  const [monthlyPricePerMember, setMonthlyPricePerMember] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 49) : 49.00;
  });
  const [skoolPlan, setSkoolPlan] = useState<'hobby' | 'pro'>(() => {
    const p = initialParams?.get('skoolPlan');
    return p === 'hobby' ? 'hobby' : 'pro';
  });
  const [circlePlan, setCirclePlan] = useState<'basic' | 'pro'>(() => {
    const p = initialParams?.get('circlePlan');
    return p === 'pro' ? 'pro' : 'basic';
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('members', memberCount.toString());
    params.set('price', monthlyPricePerMember.toString());
    params.set('skoolPlan', skoolPlan);
    params.set('circlePlan', circlePlan);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [memberCount, monthlyPricePerMember, skoolPlan, circlePlan]);

  const outputs = useMemo(() => {
    return calculateSkoolVsKajabiMetrics({
      memberCount,
      monthlyPricePerMember,
      skoolPlan,
      circlePlan,
    });
  }, [memberCount, monthlyPricePerMember, skoolPlan, circlePlan]);

  const handleApplyPreset = (preset: CommunityPreset) => {
    setActivePresetId(preset.id);
    setMemberCount(preset.memberCount);
    setMonthlyPricePerMember(preset.monthlyPricePerMember);
    setSkoolPlan(preset.skoolPlan);
    setCirclePlan(preset.circlePlan);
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
            Community Membership &amp; Pricing
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Set member scale, monthly subscription dues, and platform tiers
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
          id="memberCount"
          label="Active Paid Members"
          helperText="Total paying community subscribers"
          value={memberCount}
          onChange={setMemberCount}
          step={5}
          min={0}
        />

        <NumberField
          id="monthlyPricePerMember"
          label="Monthly Price / Member"
          helperText={`Yields ${formatCurrency(outputs.monthlyMrr, currencySymbol)} monthly MRR`}
          value={monthlyPricePerMember}
          onChange={setMonthlyPricePerMember}
          prefix={currencySymbol}
          step={5}
          min={0}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Skool Plan Tier
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSkoolPlan('hobby')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                skoolPlan === 'hobby'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Hobby Plan</div>
              <div className="text-[11px] text-[var(--ink-2)]">$9/mo + 10% fee</div>
            </button>
            <button
              type="button"
              onClick={() => setSkoolPlan('pro')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                skoolPlan === 'pro'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Pro Plan</div>
              <div className="text-[11px] text-[var(--ink-2)]">$99/mo + 2.9% fee</div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Circle Plan Tier
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCirclePlan('basic')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                circlePlan === 'basic'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Basic Plan</div>
              <div className="text-[11px] text-[var(--ink-2)]">$99/mo + 2% + Stripe</div>
            </button>
            <button
              type="button"
              onClick={() => setCirclePlan('pro')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                circlePlan === 'pro'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">Pro Plan</div>
              <div className="text-[11px] text-[var(--ink-2)]">$199/mo + 1% + Stripe</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Overview */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#FFC21A]" />
              Best Value Platform at This Scale
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-display font-extrabold text-[var(--ink)] tracking-tight capitalize">
                {outputs.bestPlatformForScale}
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                {formatCurrency(outputs.monthlyMrr, currencySymbol)} MRR
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Skool Hobby ➔ Pro Crossover is <strong>{formatCurrency(outputs.skoolHobbyToProCrossoverMrr, currencySymbol)}/month</strong> (~26 members at $49/mo).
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
            label="Skool Net Keep"
            value={formatCurrency(outputs.skoolNetKeepMonthly, currencySymbol)}
            subtext={`${formatPercent(outputs.skoolEffectiveFeePercent)} take rate`}
            theme={outputs.bestPlatformForScale === 'skool' ? 'emerald' : 'neutral'}
          />
          <KpiTile
            label="Circle Net Keep"
            value={formatCurrency(outputs.circleNetKeepMonthly, currencySymbol)}
            subtext={`${formatPercent(outputs.circleEffectiveFeePercent)} take rate`}
            theme={outputs.bestPlatformForScale === 'circle' ? 'emerald' : 'neutral'}
          />
          <KpiTile
            label="Kajabi Net Keep"
            value={formatCurrency(outputs.kajabiNetKeepMonthly, currencySymbol)}
            subtext={`${formatPercent(outputs.kajabiEffectiveFeePercent)} take rate`}
            theme={outputs.bestPlatformForScale === 'kajabi' ? 'emerald' : 'neutral'}
          />
        </div>
      </div>

      {/* 3-Platform Comparison Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {/* Skool Card */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="font-display text-sm">Skool ({skoolPlan.toUpperCase()})</span>
            <span className="font-mono text-emerald-600 font-extrabold text-sm">
              {formatCurrency(outputs.skoolNetKeepMonthly, currencySymbol)}
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Subscription:</span>
              <span className="font-mono">{formatCurrency(outputs.skoolFixedFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Transaction Fee:</span>
              <span className="font-mono">{formatCurrency(outputs.skoolTransactionFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Monthly Cost:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.skoolTotalCost, currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--ink)] text-xs pt-1">
              <span>Annual Keep:</span>
              <span className="font-mono text-emerald-600">{formatCurrency(outputs.skoolNetKeepAnnual, currencySymbol)}</span>
            </div>
          </div>
        </div>

        {/* Circle Card */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="font-display text-sm">Circle.so ({circlePlan.toUpperCase()})</span>
            <span className="font-mono text-emerald-600 font-extrabold text-sm">
              {formatCurrency(outputs.circleNetKeepMonthly, currencySymbol)}
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Subscription:</span>
              <span className="font-mono">{formatCurrency(outputs.circleFixedFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Take-Rate:</span>
              <span className="font-mono">{formatCurrency(outputs.circleTransactionFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Stripe Gateway:</span>
              <span className="font-mono">{formatCurrency(outputs.circleStripeFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Monthly Cost:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.circleTotalCost, currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--ink)] text-xs pt-1">
              <span>Annual Keep:</span>
              <span className="font-mono">{formatCurrency(outputs.circleNetKeepAnnual, currencySymbol)}</span>
            </div>
          </div>
        </div>

        {/* Kajabi Card */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="font-display text-sm">Kajabi Basic</span>
            <span className="font-mono text-emerald-600 font-extrabold text-sm">
              {formatCurrency(outputs.kajabiNetKeepMonthly, currencySymbol)}
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] text-[var(--ink-2)]">
            <div className="flex justify-between">
              <span>Subscription:</span>
              <span className="font-mono">{formatCurrency(outputs.kajabiFixedFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Fee:</span>
              <span className="font-mono text-emerald-600 font-bold">$0.00</span>
            </div>
            <div className="flex justify-between">
              <span>Stripe Gateway:</span>
              <span className="font-mono">{formatCurrency(outputs.kajabiStripeFee, currencySymbol)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] font-bold text-[var(--ink)]">
              <span>Total Monthly Cost:</span>
              <span className="font-mono text-rose-600">{formatCurrency(outputs.kajabiTotalCost, currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--ink)] text-xs pt-1">
              <span>Annual Keep:</span>
              <span className="font-mono">{formatCurrency(outputs.kajabiNetKeepAnnual, currencySymbol)}</span>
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
          <span className="font-mono font-extrabold text-emerald-600 text-sm capitalize">
            {outputs.bestPlatformForScale}
          </span>
          <span className="text-[11px] text-[var(--ink-2)]">
            ({formatCurrency(outputs.monthlyMrr, currencySymbol)} MRR)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Hobby ➔ Pro Crossover: <strong>{formatCurrency(outputs.skoolHobbyToProCrossoverMrr, currencySymbol)}/mo</strong>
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
      badgeText="Community Pricing Showdown"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Skool vs. Circle vs. Kajabi: Total True Cost & Fee Comparison"
          takeaways={SKOOL_KAJABI_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
