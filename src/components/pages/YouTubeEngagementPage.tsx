import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { PlaySquare, ThumbsUp, MessageSquare, Share2, Eye, Users, Info, ShieldCheck, Flame, Copy, Check } from 'lucide-react';

interface YouTubeEngagementPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const PRESETS = [
  { label: 'Viral Short', views: 500000, subs: 25000, likes: 45000, comments: 2800, shares: 6500 },
  { label: 'Standard Long-form', views: 35000, subs: 12000, likes: 2100, comments: 340, shares: 190 },
  { label: 'Tech Review / High Intent', views: 18000, subs: 45000, likes: 1600, comments: 420, shares: 310 },
  { label: 'Small Creator Growth', views: 1200, subs: 850, likes: 140, comments: 32, shares: 15 },
];

export const YouTubeEngagementPage: React.FC<YouTubeEngagementPageProps> = ({ route }) => {
  const [views, setViews] = useState<number | string>(35000);
  const [subscribers, setSubscribers] = useState<number | string>(12000);
  const [likes, setLikes] = useState<number | string>(2100);
  const [comments, setComments] = useState<number | string>(340);
  const [shares, setShares] = useState<number | string>(190);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const handleCleanInput = (setter: (val: number | string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setter(raw);
  };

  const stats = useMemo(() => {
    const numViews = Math.max(0, Number(views) || 0);
    const numSubs = Math.max(0, Number(subscribers) || 0);
    const numLikes = Math.max(0, Number(likes) || 0);
    const numComments = Math.max(0, Number(comments) || 0);
    const numShares = Math.max(0, Number(shares) || 0);

    const totalInteractions = numLikes + numComments + numShares;
    const viewER = numViews > 0 ? (totalInteractions / numViews) * 100 : 0;
    const subER = numSubs > 0 ? (totalInteractions / numSubs) * 100 : 0;
    const likeToViewRatio = numViews > 0 ? (numLikes / numViews) * 100 : 0;
    const commentToViewRatio = numViews > 0 ? (numComments / numViews) * 100 : 0;

    let tier = 'Average';
    let tierColor = 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    let commentary = 'Solid performance matching standard YouTube niche baselines (3% - 6% view-based ER).';

    if (viewER >= 8.0) {
      tier = 'Exceptional / Top 5%';
      tierColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      commentary = 'Outstanding viewer retention and active community response. Prime algorithmic signal for the YouTube Browse and Suggested feed.';
    } else if (viewER >= 5.0) {
      tier = 'High Performing';
      tierColor = 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
      commentary = 'Above average viewer engagement. Highly attractive for brand sponsors and algorithmic momentum.';
    } else if (viewER < 2.0 && numViews > 0) {
      tier = 'Needs Improvement';
      tierColor = 'text-rose-400 border-rose-500/30 bg-rose-500/10';
      commentary = 'Low interaction relative to views. Optimize mid-video verbal calls-to-action (CTAs), pinned questions, and community tab teasers.';
    }

    return {
      totalInteractions,
      viewER: viewER.toFixed(2),
      subER: subER.toFixed(2),
      likeToViewRatio: likeToViewRatio.toFixed(2),
      commentToViewRatio: commentToViewRatio.toFixed(2),
      tier,
      tierColor,
      commentary,
    };
  }, [views, subscribers, likes, comments, shares]);

  const handleCopySummary = () => {
    const text = `YouTube Engagement Audit:
Views: ${views.toLocaleString()} | Subscribers: ${subscribers.toLocaleString()}
Total Interactions: ${stats.totalInteractions.toLocaleString()}
View-Based ER: ${stats.viewER}%
Subscriber-Based ER: ${stats.subER}%
Tier: ${stats.tier}
Calculated privately on SwiftKitHub.com`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="YouTube Analytics V2"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <PlaySquare className="w-5 h-5 text-red-500" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">{stats.viewER}%</span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">View-Based ER</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <div className="hidden sm:flex items-baseline gap-1.5">
              <span className="text-sm font-semibold font-mono text-cyan-400">{stats.subER}%</span>
              <span className="text-xs text-slate-400">Sub ER</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono ${stats.tierColor}`}>
              {stats.tier}
            </span>
            <button
              onClick={handleCopySummary}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Copy Summary"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-red-500" /> Scenario Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setViews(p.views);
                setSubscribers(p.subs);
                setLikes(p.likes);
                setComments(p.comments);
                setShares(p.shares);
              }}
              className="px-3 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-red-500/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <PlaySquare className="w-4 h-4 text-red-500" /> Channel & Video Telemetry
            </h2>
            <span className="text-xs text-slate-500 font-mono">100% Client-Side</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5 mb-1.5">
                <Eye className="w-3.5 h-3.5 text-blue-400" /> Video Views
              </label>
              <input
                type="number"
                min="0"
                value={views}
                onChange={handleCleanInput(setViews)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none transition-colors"
                placeholder="0"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5 mb-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-400" /> Total Subscribers
              </label>
              <input
                type="number"
                min="0"
                value={subscribers}
                onChange={handleCleanInput(setSubscribers)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none transition-colors"
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5 mb-1.5">
                <ThumbsUp className="w-3.5 h-3.5 text-cyan-400" /> Likes
              </label>
              <input
                type="number"
                min="0"
                value={likes}
                onChange={handleCleanInput(setLikes)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none transition-colors"
                placeholder="0"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5 mb-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> Comments
              </label>
              <input
                type="number"
                min="0"
                value={comments}
                onChange={handleCleanInput(setComments)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none transition-colors"
                placeholder="0"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5 mb-1.5">
                <Share2 className="w-3.5 h-3.5 text-purple-400" /> Shares
              </label>
              <input
                type="number"
                min="0"
                value={shares}
                onChange={handleCleanInput(setShares)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none transition-colors"
                placeholder="0"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div className="text-xs text-slate-400 leading-relaxed">
              <span className="text-slate-200 font-semibold">Creator Pro-Tip:</span> YouTube&apos;s algorithm heavily weights <strong>Relative Engagement Duration (Watch Time)</strong> alongside comment depth and external shares. View-Based ER is the primary metric sponsorship agencies examine when buying dedicated integrations.
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              YouTube Performance Matrix
            </h2>
            <button
              onClick={handleCopySummary}
              className="text-xs text-slate-400 hover:text-white font-mono flex items-center gap-1"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {isCopied ? 'Copied' : 'Export'}
            </button>
          </div>

          {/* Primary View-Based ER Highlight */}
          <div className="p-5 rounded-xl bg-gradient-to-br from-red-950/40 via-slate-900 to-slate-950 border border-red-500/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-mono text-red-400 font-semibold tracking-wider">
                Primary Metric: View-Based ER
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono ${stats.tierColor}`}>
                {stats.tier}
              </span>
            </div>
            <div className="text-4xl font-extrabold font-mono text-white tracking-tight mb-2">
              {stats.viewER}%
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{stats.commentary}</p>
          </div>

          {/* Metric Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80">
              <div className="text-xs text-slate-500 font-mono">Subscriber ER</div>
              <div className="text-lg font-bold font-mono text-cyan-400 mt-1">{stats.subER}%</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Interactions / Subs</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80">
              <div className="text-xs text-slate-500 font-mono">Total Engagements</div>
              <div className="text-lg font-bold font-mono text-white mt-1">
                {stats.totalInteractions.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Likes + Comments + Shares</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80">
              <div className="text-xs text-slate-500 font-mono">Like-to-View Ratio</div>
              <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
                {stats.likeToViewRatio}%
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Standard: 3% - 5%</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80">
              <div className="text-xs text-slate-500 font-mono">Comment-to-View Ratio</div>
              <div className="text-lg font-bold font-mono text-purple-400 mt-1">
                {stats.commentToViewRatio}%
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Standard: ~0.5%</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>All calculations execute locally in your browser. Zero channel credentials required.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="youtube-engagement-calculator" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default YouTubeEngagementPage;
