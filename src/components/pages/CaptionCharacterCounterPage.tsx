import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { MessageSquareText, Copy, Check, ShieldCheck, Sparkles, Hash, AlertTriangle, Eye, Flame, Trash2 } from 'lucide-react';

interface CaptionCounterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface PlatformLimit {
  name: string;
  maxChars: number;
  cutoffChars?: number;
  hashtagLimit?: number;
  notes: string;
}

const PLATFORM_LIMITS: PlatformLimit[] = [
  { name: 'Instagram Caption', maxChars: 2200, cutoffChars: 125, hashtagLimit: 30, notes: 'Truncated with "...more" after ~125 chars on mobile feed' },
  { name: 'TikTok Description', maxChars: 2200, cutoffChars: 150, notes: 'Search keywords indexed by TikTok in-app SEO' },
  { name: 'X / Twitter Post', maxChars: 280, notes: 'Standard accounts limit; 25,000 for Premium' },
  { name: 'LinkedIn Post', maxChars: 3000, cutoffChars: 210, notes: 'Feed truncates after ~210 characters' },
  { name: 'YouTube Description', maxChars: 5000, cutoffChars: 150, notes: 'First 3 lines visible before "Show more"' },
  { name: 'Threads Post', maxChars: 500, notes: 'Supports links, photos, and 5-minute videos' },
];

const PRESETS = [
  {
    label: 'Instagram Hook & CTA',
    text: 'Stop making this #1 mistake with your Facebook ads! 👇\n\nMost founders scale ad spend before verifying break-even ROAS. Here is the exact 3-step checklist to protect your profit margins:\n\n1. Calculate target CPA\n2. Factor in merchant payment fees\n3. Set automated stop-loss rules\n\nSave this post for your next campaign audit! #ecommerce #roas #adprofit #dtc',
  },
  {
    label: 'Viral TikTok Story',
    text: 'Day 14 building our SaaS in public: We almost crashed our database today because of one unindexed SQL query 😅\n\nHere is how we fixed it in 10 minutes without downtime.\n\nDrop your questions in the comments! #buildinpublic #softwareengineer #coding #techfounder',
  },
  {
    label: 'LinkedIn Thought Leadership',
    text: 'The best marketing strategy in 2027 isn\'t more ad spend.\n\nIt is extreme product-market clarity.\n\nWhen we surveyed 120 e-commerce founders, 78% admitted they didn\'t know their exact net contribution margin per order after blended acquisition costs.\n\nHere are 3 frameworks to fix that today:',
  },
];

export const CaptionCharacterCounterPage: React.FC<CaptionCounterPageProps> = ({ route }) => {
  const [captionText, setCaptionText] = useState<string>(PRESETS[0].text);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const stats = useMemo(() => {
    const raw = captionText;
    const charCount = raw.length;
    const charNoSpaces = raw.replace(/\s+/g, '').length;
    const words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
    const lines = raw ? raw.split(/\r\n|\r|\n/).length : 0;

    // Detect hashtags (#word)
    const hashtags = (raw.match(/#[a-zA-Z0-9_]+/g) || []).length;

    // Detect mentions (@user)
    const mentions = (raw.match(/@[a-zA-Z0-9_.]+/g) || []).length;

    // Detect emojis using Unicode regex
    const emojiMatches = raw.match(/\p{Extended_Pictographic}/gu) || [];
    const emojiCount = emojiMatches.length;

    return {
      charCount,
      charNoSpaces,
      words,
      lines,
      hashtags,
      mentions,
      emojiCount,
    };
  }, [captionText]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Social Media Studio"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <MessageSquareText className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">{stats.charCount}</span>
              <span className="text-xs text-slate-400 font-mono">Characters</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <div className="hidden sm:flex items-baseline gap-1.5 font-mono text-xs">
              <span className="text-amber-400 font-semibold">{stats.words}</span>
              <span className="text-slate-400">Words</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden md:block" />
            <div className="hidden md:flex items-baseline gap-1.5 font-mono text-xs">
              <span className="text-cyan-400 font-semibold">{stats.hashtags}</span>
              <span className="text-slate-400">Hashtags</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(captionText, 'hud')}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'hud' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'hud' ? 'Copied' : 'Copy Caption'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" /> Caption Templates:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => setCaptionText(p.text)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-amber-400" /> Caption Composer
            </h2>
            <button
              onClick={() => setCaptionText('')}
              className="text-xs text-slate-400 hover:text-rose-400 font-mono flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>

          <textarea
            value={captionText}
            onChange={(e) => setCaptionText(e.target.value)}
            rows={10}
            placeholder="Type or paste your social media caption here to test cutoff limits..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl p-4 text-white font-mono text-xs outline-none transition-colors resize-y leading-relaxed"
          />

          {/* Telemetry pill row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Chars (No spaces)</span>
              <span className="font-bold text-white">{stats.charNoSpaces}</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Emojis</span>
              <span className="font-bold text-amber-400">{stats.emojiCount}</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Hashtags (#)</span>
              <span className="font-bold text-cyan-400">{stats.hashtags}</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Mentions (@)</span>
              <span className="font-bold text-emerald-400">{stats.mentions}</span>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Platform Limit Audits
            </h2>
            <span className="text-xs text-slate-500 font-mono">Cutoff & Max Limits</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {PLATFORM_LIMITS.map((platform) => {
              const pct = Math.min(100, Math.round((stats.charCount / platform.maxChars) * 100));
              const isOver = stats.charCount > platform.maxChars;
              const isPastCutoff = platform.cutoffChars ? stats.charCount > platform.cutoffChars : false;

              return (
                <div
                  key={platform.name}
                  className={`p-3 rounded-lg border transition-colors ${
                    isOver
                      ? 'bg-rose-950/20 border-rose-500/40 text-rose-300'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      {platform.name}
                      {isOver && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40">
                          OVER LIMIT
                        </span>
                      )}
                    </span>
                    <span className="text-slate-400 font-semibold">
                      <strong className={isOver ? 'text-rose-400' : 'text-amber-400'}>
                        {stats.charCount}
                      </strong>{' '}
                      / {platform.maxChars}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden mb-2">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOver ? 'bg-rose-500' : pct > 85 ? 'bg-amber-400' : 'bg-cyan-400'
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{platform.notes}</span>
                    {platform.cutoffChars && (
                      <span className={isPastCutoff ? 'text-amber-400' : 'text-emerald-400'}>
                        {isPastCutoff ? 'Truncated on feed' : 'Fits before fold'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Pure client-side character evaluator. Zero copy storage.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="caption-character-counter" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default CaptionCharacterCounterPage;
