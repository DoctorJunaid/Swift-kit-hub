import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Video,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Eye,
  Users,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Flame
} from 'lucide-react';

interface TikTokEngagementPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const TikTokEngagementPage: React.FC<TikTokEngagementPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [views, setViews] = useState<number | string>(50000);
  const [followers, setFollowers] = useState<number | string>(15000);
  const [likes, setLikes] = useState<number | string>(3800);
  const [comments, setComments] = useState<number | string>(240);
  const [shares, setShares] = useState<number | string>(620);
  const [saves, setSaves] = useState<number | string>(850);

  const handleCleanInput = (setter: (val: number | string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setter(raw);
  };

  const metrics = useMemo(() => {
    const numViews = Math.max(0, Number(views) || 0);
    const numFollowers = Math.max(0, Number(followers) || 0);
    const numLikes = Math.max(0, Number(likes) || 0);
    const numComments = Math.max(0, Number(comments) || 0);
    const numShares = Math.max(0, Number(shares) || 0);
    const numSaves = Math.max(0, Number(saves) || 0);

    // Standard TikTok FYP view-based formula: (Likes + Comments + Shares + Saves) / Views * 100
    const totalRaw = numLikes + numComments + numShares + numSaves;
    const viewER = numViews > 0 ? (totalRaw / numViews) * 100 : 0;
    const followerER = numFollowers > 0 ? (totalRaw / numFollowers) * 100 : 0;

    // High-friction ratio: (Saves + Shares) / Likes
    const viralityRatio = numLikes > 0 ? ((numShares + numSaves) / numLikes) * 100 : 0;

    let tier = 'Average';
    let tierColor = 'text-amber-500';
    let tierBadge = 'bg-amber-500/10 text-amber-700 border-amber-500/20';

    if (viewER >= 12.0) {
      tier = 'Mega Viral Tier';
      tierColor = 'text-rose-500';
      tierBadge = 'bg-rose-500/10 text-rose-700 border-rose-500/20';
    } else if (viewER >= 8.0) {
      tier = 'High FYP Velocity';
      tierColor = 'text-emerald-500';
      tierBadge = 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
    } else if (viewER >= 4.0) {
      tier = 'Good / Healthy';
      tierColor = 'text-emerald-500';
      tierBadge = 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
    } else {
      tier = 'Low FYP Dwell';
      tierColor = 'text-rose-500';
      tierBadge = 'bg-rose-500/10 text-rose-700 border-rose-500/20';
    }

    return {
      totalRaw,
      viewER: Number(viewER.toFixed(2)),
      followerER: Number(followerER.toFixed(2)),
      viralityRatio: Number(viralityRatio.toFixed(1)),
      tier,
      tierColor,
      tierBadge
    };
  }, [views, followers, likes, comments, shares, saves]);

  // Sticky HUD
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {metrics.viewER}% View ER (FYP) • Tier: <span className={metrics.tierColor}>{metrics.tier}</span>
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Save+Share Ratio: {metrics.viralityRatio}% • {metrics.totalRaw.toLocaleString()} Actions
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border font-mono ${metrics.tierBadge}`}>
            {metrics.tier}
          </span>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Eye className="w-4 h-4 text-amber-500" />
          Video Impressions &amp; Profile Scale
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Total Video Views</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={views}
              onChange={handleCleanInput(setViews)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Account Followers</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={followers}
              onChange={handleCleanInput(setFollowers)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>
        </div>
      </div>

      {/* Interactions Input */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-500" />
          TikTok Interactive Signals
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-500" /> Likes
            </label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={likes}
              onChange={handleCleanInput(setLikes)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-sky-500" /> Comments
            </label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={comments}
              onChange={handleCleanInput(setComments)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-emerald-500" /> Shares
            </label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={shares}
              onChange={handleCleanInput(setShares)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-amber-500" /> Saves / Favorites
            </label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={saves}
              onChange={handleCleanInput(setSaves)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>
        </div>
      </div>
    </div>
  );

  // Right Result Panel
  const resultPanel = (
    <div className="space-y-6">
      {/* 2 Primary ER Scorecards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            View-Based ER (True FYP)
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-600 my-1">
            {metrics.viewER}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Per video view</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Follower-Based ER
          </div>
          <div className="text-3xl font-extrabold font-mono text-amber-600 my-1">
            {metrics.followerER}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Per follower count</div>
        </div>
      </div>

      {/* High Friction Virality Index */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Virality &amp; FYP Weight Index
          </span>
          <span className={`px-2.5 py-0.5 rounded-md font-mono text-xs font-bold border ${metrics.tierBadge}`}>
            {metrics.tier}
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">High-Friction Virality Ratio (Saves+Shares / Likes):</span>
            <span className="font-mono font-bold text-emerald-600">{metrics.viralityRatio}%</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Total User Interactions:</span>
            <span className="font-mono font-bold text-[var(--ink)]">{metrics.totalRaw.toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-[var(--ink-2)]">TikTok Standard View ER Benchmark:</span>
            <span className="font-mono text-[var(--ink)]">4.0% – 9.0% (Average)</span>
          </div>
        </div>
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Memory • Zero Login Required
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Calculate engagement without linking TikTok accounts or revealing client handles.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => {
        setViews(50000);
        setFollowers(15000);
        setLikes(3800);
        setComments(240);
        setShares(620);
        setSaves(850);
      }}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Presets:</span>
            {[
              { v: 10000, f: 5000, l: 800, c: 50, s: 90, sv: 140, label: 'Mid-Tier Video (10K)' },
              { v: 250000, f: 45000, l: 26000, c: 1800, s: 4200, sv: 6500, label: 'Viral FYP Hit (250K)' }
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setViews(p.v);
                  setFollowers(p.f);
                  setLikes(p.l);
                  setComments(p.c);
                  setShares(p.s);
                  setSaves(p.sv);
                }}
                className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Modern 2026 FYP View-Based Standard • Saves &amp; Shares Weighted</span>
          </div>
        </div>
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};