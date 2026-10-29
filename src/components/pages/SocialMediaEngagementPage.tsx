import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  TrendingUp,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Users,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  BarChart3
} from 'lucide-react';

interface SocialMediaEngagementPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const SocialMediaEngagementPage: React.FC<SocialMediaEngagementPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [followers, setFollowers] = useState<number | string>(25000);
  const [reach, setReach] = useState<number | string>(40000);
  const [likes, setLikes] = useState<number | string>(1250);
  const [comments, setComments] = useState<number | string>(180);
  const [shares, setShares] = useState<number | string>(240);
  const [saves, setSaves] = useState<number | string>(310);

  const handleCleanInput = (setter: (val: number | string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setter(raw);
  };

  const metrics = useMemo(() => {
    const numFollowers = Math.max(0, Number(followers) || 0);
    const numReach = Math.max(0, Number(reach) || 0);
    const numLikes = Math.max(0, Number(likes) || 0);
    const numComments = Math.max(0, Number(comments) || 0);
    const numShares = Math.max(0, Number(shares) || 0);
    const numSaves = Math.max(0, Number(saves) || 0);

    const totalInteractions = numLikes + numComments + numShares + numSaves;
    const erFollowers = numFollowers > 0 ? (totalInteractions / numFollowers) * 100 : 0;
    const erReach = numReach > 0 ? (totalInteractions / numReach) * 100 : 0;

    let grade = 'Average';
    let gradeColor = 'text-amber-500';
    let gradeBadge = 'bg-amber-500/10 text-amber-700 border-amber-500/20';

    if (erFollowers >= 6.0 || erReach >= 8.0) {
      grade = 'Viral / Exceptional';
      gradeColor = 'text-emerald-500';
      gradeBadge = 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
    } else if (erFollowers >= 3.5 || erReach >= 4.5) {
      grade = 'High Engagement';
      gradeColor = 'text-emerald-500';
      gradeBadge = 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
    } else if (erFollowers >= 1.5 || erReach >= 2.0) {
      grade = 'Healthy / Average';
      gradeColor = 'text-amber-500';
      gradeBadge = 'bg-amber-500/10 text-amber-700 border-amber-500/20';
    } else {
      grade = 'Low Engagement';
      gradeColor = 'text-rose-500';
      gradeBadge = 'bg-rose-500/10 text-rose-700 border-rose-500/20';
    }

    return {
      totalInteractions,
      erFollowers: Number(erFollowers.toFixed(2)),
      erReach: Number(erReach.toFixed(2)),
      grade,
      gradeColor,
      gradeBadge
    };
  }, [followers, reach, likes, comments, shares, saves]);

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
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {metrics.erFollowers}% ER (Followers) • {metrics.erReach}% ER (Reach)
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Grade: <span className={metrics.gradeColor}>{metrics.grade}</span> • {metrics.totalInteractions.toLocaleString()} Total Actions
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border font-mono ${metrics.gradeBadge}`}>
            {metrics.grade}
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
          <Users className="w-4 h-4 text-amber-500" />
          Audience Baseline Dimensions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Total Followers / Subscribers</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={followers}
              onChange={handleCleanInput(setFollowers)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Post Reach / Impressions</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={reach}
              onChange={handleCleanInput(setReach)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>
        </div>
      </div>

      {/* Interactions Input */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-amber-500" />
          Post Interaction Counts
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
              <Bookmark className="w-3.5 h-3.5 text-amber-500" /> Saves / Bookmarks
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
            Follower-Based ER
          </div>
          <div className="text-3xl font-extrabold font-mono text-amber-600 my-1">
            {metrics.erFollowers}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Per total followers</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Reach-Based ER
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-600 my-1">
            {metrics.erReach}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Per unique viewers</div>
        </div>
      </div>

      {/* Benchmark Audit Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            2026 Influencer Benchmark Tier
          </span>
          <span className={`px-2.5 py-0.5 rounded-md font-mono text-xs font-bold border ${metrics.gradeBadge}`}>
            {metrics.grade}
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Total Interaction Sum:</span>
            <span className="font-mono font-bold text-[var(--ink)]">{metrics.totalInteractions.toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Average Industry Rate:</span>
            <span className="font-mono text-[var(--ink)]">1.5% – 3.5% (Median)</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-[var(--ink-2)]">Top Creator Tier:</span>
            <span className="font-mono text-emerald-600 font-bold">5.0%+ (Sponsorship Grade)</span>
          </div>
        </div>
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Memory • Zero Account Linking
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          No passwords, social media logins, or API tokens required. Metrics calculate strictly inside your device&apos;s browser memory.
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
        setFollowers(25000);
        setReach(40000);
        setLikes(1250);
        setComments(180);
        setShares(240);
        setSaves(310);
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
              { f: 10000, r: 15000, l: 600, c: 50, s: 80, sv: 120, label: 'Micro Creator (10K)' },
              { f: 100000, r: 250000, l: 7500, c: 900, s: 1500, sv: 2100, label: 'Macro Creator (100K)' }
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setFollowers(p.f);
                  setReach(p.r);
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
            <span>Multi-Platform Algorithmic Weighting • Instant Benchmarking</span>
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