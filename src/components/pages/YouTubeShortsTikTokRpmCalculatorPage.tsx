import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import {
  calculateShortsTikTokRpmMetrics,
  round2,
} from '../../utils/calculatorMath';
import {
  Video,
  TrendingUp,
  RotateCcw,
  Sparkles,
  Share2,
  Check,
  DollarSign,
  Award,
  Layers,
  Search,
  Clock,
  Globe2,
} from 'lucide-react';

const CREATOR_RPM_TAKEAWAYS = [
  '60-Second Monetization Threshold: The TikTok Creator Rewards Program strictly mandates videos longer than 1:00 minute; clips under 60 seconds earn $0.00 from the Rewards fund.',
  'RPM Disparity Reality: Qualified TikTok 60s+ videos in Tier 1 geographies achieve $0.45 to $1.10 RPM, whereas YouTube Shorts pool revenue sharing averages $0.04 to $0.12 per 1k views.',
  'Qualified Views Discount: Between 30% and 50% of raw video views are disqualified by TikTok due to swipe-away bounces under 5 seconds or duplicate user sessions.',
  'TikTok Search Intent Multiplier: Videos discovered via native TikTok search queries receive up to a 100% bonus RPM multiplier, rewarding evergreen problem-solving tutorials.',
];

interface CreatorPreset {
  label: string;
  niche: string;
  views: number;
  tier1: number;
  length: 'under60s' | 'over60s';
  retention: number;
  searchPct: number;
  sponsorships: number;
  affiliate: number;
}

const CREATOR_PRESETS: CreatorPreset[] = [
  {
    label: 'Viral Entertainment & Skits',
    niche: 'Quick Clips (Under 60s)',
    views: 5000000,
    tier1: 45,
    length: 'under60s',
    retention: 65,
    searchPct: 10,
    sponsorships: 1500,
    affiliate: 400,
  },
  {
    label: 'Tech Reviews & Software',
    niche: '60s+ Search Optimized',
    views: 1500000,
    tier1: 75,
    length: 'over60s',
    retention: 78,
    searchPct: 45,
    sponsorships: 3500,
    affiliate: 1800,
  },
  {
    label: 'Faceless Finance / Wealth',
    niche: 'High Tier 1 RPM (60s+)',
    views: 2000000,
    tier1: 85,
    length: 'over60s',
    retention: 72,
    searchPct: 30,
    sponsorships: 2500,
    affiliate: 1200,
  },
  {
    label: 'Fitness & Lifestyle Vlog',
    niche: 'Mixed Formats (60s+)',
    views: 3000000,
    tier1: 60,
    length: 'over60s',
    retention: 70,
    searchPct: 20,
    sponsorships: 2000,
    affiliate: 800,
  },
];

export const YouTubeShortsTikTokRpmCalculatorPage: React.FC<{
  route: RouteDefinition;
  currencySymbol?: string;
}> = ({ route, currencySymbol = '$' }) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [monthlyViews, setMonthlyViews] = useState<number>(() => {
    const p = initialParams?.get('views');
    return typeof p === 'string' ? Math.max(1000, parseInt(p) || 1000) : 2500000;
  });

  const [tier1Percent, setTier1Percent] = useState<number>(() => {
    const p = initialParams?.get('t1');
    return typeof p === 'string' ? Math.max(0, Math.min(100, parseFloat(p) || 0)) : 65;
  });

  const [videoLengthMode, setVideoLengthMode] = useState<'under60s' | 'over60s'>('over60s');

  const [qualifiedViewsPercent, setQualifiedViewsPercent] = useState<number>(60);
  const [watchTimePercent, setWatchTimePercent] = useState<number>(75);
  const [searchMultiplierPercent, setSearchMultiplierPercent] = useState<number>(25);

  const [sponsorshipsMonthly, setSponsorshipsMonthly] = useState<number>(2000);
  const [affiliateMonthly, setAffiliateMonthly] = useState<number>(800);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL sync
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('views', monthlyViews.toString());
    params.set('t1', tier1Percent.toString());
    params.set('len', videoLengthMode);
    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [monthlyViews, tier1Percent, videoLengthMode]);

  const metrics = useMemo(() => {
    return calculateShortsTikTokRpmMetrics({
      monthlyViews,
      tier1Percent,
      videoLengthMode,
      qualifiedViewsPercent,
      watchTimePercent,
      searchMultiplierPercent,
      sponsorshipsMonthly,
      affiliateMonthly,
    });
  }, [
    monthlyViews,
    tier1Percent,
    videoLengthMode,
    qualifiedViewsPercent,
    watchTimePercent,
    searchMultiplierPercent,
    sponsorshipsMonthly,
    affiliateMonthly,
  ]);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <ToolPageTemplate
      route={route}
      badge="2026 Creator Economy Benchmarks • Shorts vs TikTok Rewards • Instant Estimation"
      actions={
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Share Projections'}</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Presets */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
            Creator Profile & Content Format Presets
          </span>
          <div className="flex flex-wrap gap-2">
            {CREATOR_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setMonthlyViews(p.views);
                  setTier1Percent(p.tier1);
                  setVideoLengthMode(p.length);
                  setWatchTimePercent(p.retention);
                  setSearchMultiplierPercent(p.searchPct);
                  setSponsorshipsMonthly(p.sponsorships);
                  setAffiliateMonthly(p.affiliate);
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
                <Video className="w-4 h-4 text-pink-600" />
                Audience & Format Variables
              </h3>
              <button
                type="button"
                onClick={() => {
                  setMonthlyViews(2500000);
                  setTier1Percent(65);
                  setVideoLengthMode('over60s');
                  setQualifiedViewsPercent(60);
                  setWatchTimePercent(75);
                  setSearchMultiplierPercent(25);
                  setSponsorshipsMonthly(2000);
                  setAffiliateMonthly(800);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <NumberField
              id="monthly-views"
              label="Total Monthly Views"
              value={monthlyViews}
              onChange={(val) => setMonthlyViews(Math.max(1000, Math.round(val)))}
              min={1000}
              step={100000}
              helperText="Gross impressions across video feeds"
            />

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                Video Length Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVideoLengthMode('over60s')}
                  className={`py-2.5 px-3 rounded-[16px] text-xs font-bold transition-all ${
                    videoLengthMode === 'over60s'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  60s+ (TikTok Eligible)
                </button>
                <button
                  type="button"
                  onClick={() => setVideoLengthMode('under60s')}
                  className={`py-2.5 px-3 rounded-[16px] text-xs font-bold transition-all ${
                    videoLengthMode === 'under60s'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  &lt; 60s (Short Clips)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="tier-1-percent"
                label="Tier 1 Audience %"
                value={tier1Percent}
                onChange={(val) => setTier1Percent(Math.max(0, Math.min(100, val)))}
                min={0}
                max={100}
                step={5}
                suffix="%"
                helperText="US, UK, CA, AU views"
              />
              <NumberField
                id="qualified-views-percent"
                label="Qualified Views %"
                value={qualifiedViewsPercent}
                onChange={(val) => setQualifiedViewsPercent(Math.max(10, Math.min(100, val)))}
                min={10}
                max={100}
                step={5}
                suffix="%"
                helperText="Watched past 5s"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Additional Creator Revenue Streams
              </label>
              <div className="grid grid-cols-2 gap-4">
                <NumberField
                  id="sponsorships-monthly"
                  label="Brand Sponsorships"
                  value={sponsorshipsMonthly}
                  onChange={(val) => setSponsorshipsMonthly(Math.max(0, val))}
                  min={0}
                  step={250}
                  prefix={currencySymbol}
                />
                <NumberField
                  id="affiliate-monthly"
                  label="Affiliate & Shop"
                  value={affiliateMonthly}
                  onChange={(val) => setAffiliateMonthly(Math.max(0, val))}
                  min={0}
                  step={100}
                  prefix={currencySymbol}
                />
              </div>
            </div>
          </div>

          {/* Results Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* KPI Summary Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile
                title="TikTok Rewards"
                value={`${currencySymbol}${metrics.tiktokRewardsEarnings.toLocaleString()}`}
                subtitle={`$${metrics.tiktokRpm.toFixed(2)} RPM`}
                theme="pink"
              />
              <KpiTile
                title="YouTube Shorts"
                value={`${currencySymbol}${metrics.shortsEarnings.toLocaleString()}`}
                subtitle={`$${metrics.shortsRpm.toFixed(2)} RPM`}
                theme="red"
              />
              <KpiTile
                title="Total TikTok Income"
                value={`${currencySymbol}${metrics.tiktokTotalEarnings.toLocaleString()}`}
                subtitle="Rewards + Deals"
                theme="mint"
              />
              <KpiTile
                title="RPM Disparity"
                value={`${metrics.earningsMultiplier}x`}
                subtitle="TikTok vs Shorts gap"
                theme="butter"
              />
            </div>

            {/* Platform Comparison Breakdown Card */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  Monthly Payout Reconciliation
                </h4>
                <span className="text-xs font-mono text-slate-400">
                  {metrics.qualifiedViews.toLocaleString()} Qualified Views
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">TikTok Creator Rewards Program</span>
                    <span className="text-slate-500">
                      {videoLengthMode === 'over60s'
                        ? `$${metrics.tiktokRpm.toFixed(2)} RPM • 60s+ qualified format`
                        : 'Videos < 60s earn $0 in Rewards fund'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-900 dark:text-white block text-sm">
                      {currencySymbol}{metrics.tiktokRewardsEarnings.toLocaleString()}
                    </span>
                    <span className="text-emerald-600 font-semibold text-[11px]">Ad Rewards</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">YouTube Shorts Revenue Share</span>
                    <span className="text-slate-500">$0.04–$0.10 standard creator pool share</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-900 dark:text-white block text-sm">
                      {currencySymbol}{metrics.shortsEarnings.toLocaleString()}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400 font-semibold text-[11px]">Ad Pool</span>
                  </div>
                </div>
              </div>

              {/* Views Required Roadmap */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                  Views Required for Monthly Milestone Income
                </span>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2.5 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <span className="text-[11px] text-slate-500 block">$1,000/mo</span>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {(metrics.viewsRequiredFor1k / 1000000).toFixed(1)}M views
                    </span>
                  </div>
                  <div className="p-2.5 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <span className="text-[11px] text-slate-500 block">$5,000/mo</span>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {(metrics.viewsRequiredFor5k / 1000000).toFixed(1)}M views
                    </span>
                  </div>
                  <div className="p-2.5 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <span className="text-[11px] text-slate-500 block">$10,000/mo</span>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {(metrics.viewsRequiredFor10k / 1000000).toFixed(1)}M views
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bento SEO Summary Cards */}
        <BentoSeoSection
          badge="Monetization Strategy"
          title="2026 Short-Form Creator Economy Framework"
          subtitle="How algorithmic watch time, Tier 1 audience concentration, and brand partnerships drive revenue."
          cards={CREATOR_RPM_TAKEAWAYS.map((text, i) => ({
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
            Creator RPM & Rewards Pool Formulas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">TikTok Creator Rewards Equation</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                Payout = (Qualified_Views / 1000) × Base_RPM × Tier1_Multiplier × Retention
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Only valid on 60s+ videos. Multiplied by geography weights (US/UK/CA) and search volume index.
              </p>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">YouTube Shorts Revenue Share</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                Payout = (Shorts_Views / 1000) × Pool_RPM × Country_Weight
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                YouTube pools monthly ads between music licensing and creators, paying out an effective $0.05–$0.12 per 1,000 views.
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
            Real-World Worked Scenario: 2,500,000 Monthly Views on 60s+ Tech Channel
          </h2>
          <div className="space-y-3 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Calculate Qualified Views</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">2,500,000 total views × 60% qualified retention rate</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                1,500,000 Qualified Views
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Calculate TikTok Rewards Payout</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">(1,500,000 / 1,000) × $0.78 blended RPM</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                $1,170.00 Rewards Fund
              </span>
            </div>
          </div>
        </section>

        {/* Part 6: 2026 Industry Benchmarks Table */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
              2026 Platform Benchmarks
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Short-Form Video RPM Benchmarks by Niche & Geography
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Content Category</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">TikTok Rewards RPM (60s+)</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">YouTube Shorts RPM</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Primary Monetization Engine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Finance, Crypto & Investing</td>
                  <td className="p-3.5 text-emerald-600 font-bold">$0.85 – $1.40</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">$0.08 – $0.18</td>
                  <td className="p-3.5 text-slate-600">Rewards + High-Ticket Affiliates</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Tech Reviews & AI Tutorials</td>
                  <td className="p-3.5 text-emerald-600 font-bold">$0.60 – $0.95</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">$0.06 – $0.12</td>
                  <td className="p-3.5 text-slate-600">Search Traffic + Brand Deals</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Viral Entertainment & Memes</td>
                  <td className="p-3.5 text-amber-600 font-bold">$0.15 – $0.35</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">$0.02 – $0.05</td>
                  <td className="p-3.5 text-slate-600">Brand Integrations & Merch</td>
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
          currentSlug="youtube-shorts-tiktok-rpm-calculator"
          categorySlug="social-media-utilities"
        />
      </div>
    </ToolPageTemplate>
  );
};
