import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { Check, Copy, Share2, Layers, Table } from 'lucide-react';

interface AiTokenCostCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface LlmModel {
  id: string;
  provider: 'OpenAI' | 'Anthropic' | 'Google' | 'DeepSeek' | 'Mistral';
  name: string;
  tagline: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion: number;
  contextWindow: string;
  cardColor: {
    bg: string;
    text: string;
    sub: string;
    border: string;
    badgeBg: string;
    badgeText: string;
  };
}

const LLM_MODELS: LlmModel[] = [
  {
    id: 'deepseek-v3',
    provider: 'DeepSeek',
    name: 'DeepSeek-V3',
    tagline: 'Ultra-efficient open weights champion',
    inputPerMillion: 0.14,
    outputPerMillion: 0.28,
    cachedInputPerMillion: 0.014,
    contextWindow: '64k',
    cardColor: {
      bg: 'bg-[#D1FAE5]', // Fresh Mint
      text: 'text-[#064E3B]',
      sub: 'text-[#065F46]',
      border: 'border-teal-200/80',
      badgeBg: 'bg-[#A7F3D0]',
      badgeText: 'text-[#064E3B]',
    },
  },
  {
    id: 'gemini-2-flash',
    provider: 'Google',
    name: 'Gemini 2.0 Flash',
    tagline: 'High-speed multimodal with 1M context',
    inputPerMillion: 0.10,
    outputPerMillion: 0.40,
    cachedInputPerMillion: 0.025,
    contextWindow: '1M',
    cardColor: {
      bg: 'bg-[#E0F2FE]', // Sky Blue
      text: 'text-[#0C4A6E]',
      sub: 'text-[#0369A1]',
      border: 'border-sky-200/80',
      badgeBg: 'bg-[#BAE6FD]',
      badgeText: 'text-[#0C4A6E]',
    },
  },
  {
    id: 'gpt-4o-mini',
    provider: 'OpenAI',
    name: 'GPT-4o mini',
    tagline: 'Lightweight everyday intelligence',
    inputPerMillion: 0.15,
    outputPerMillion: 0.60,
    cachedInputPerMillion: 0.075,
    contextWindow: '128k',
    cardColor: {
      bg: 'bg-[#FEF3C7]', // Butter Cream
      text: 'text-[#78350F]',
      sub: 'text-[#92400E]',
      border: 'border-amber-200/80',
      badgeBg: 'bg-[#FDE68A]',
      badgeText: 'text-[#78350F]',
    },
  },
  {
    id: 'deepseek-r1',
    provider: 'DeepSeek',
    name: 'DeepSeek-R1',
    tagline: 'Open reasoning model rivaling o1',
    inputPerMillion: 0.55,
    outputPerMillion: 2.19,
    cachedInputPerMillion: 0.14,
    contextWindow: '64k',
    cardColor: {
      bg: 'bg-[#FFEDD5]', // Warm Peach
      text: 'text-[#7C2D12]',
      sub: 'text-[#9A3412]',
      border: 'border-orange-200/80',
      badgeBg: 'bg-[#FED7AA]',
      badgeText: 'text-[#7C2D12]',
    },
  },
  {
    id: 'claude-3-5-haiku',
    provider: 'Anthropic',
    name: 'Claude 3.5 Haiku',
    tagline: 'Blazing speed for agents & coding',
    inputPerMillion: 0.80,
    outputPerMillion: 4.00,
    cachedInputPerMillion: 0.08,
    contextWindow: '200k',
    cardColor: {
      bg: 'bg-[#EDE9FE]', // Soft Lavender
      text: 'text-[#4C1D95]',
      sub: 'text-[#5B21B6]',
      border: 'border-purple-200/80',
      badgeBg: 'bg-[#DDD6FE]',
      badgeText: 'text-[#4C1D95]',
    },
  },
  {
    id: 'o3-mini',
    provider: 'OpenAI',
    name: 'OpenAI o3-mini',
    tagline: 'Advanced STEM reasoning & math',
    inputPerMillion: 1.10,
    outputPerMillion: 4.40,
    cachedInputPerMillion: 0.55,
    contextWindow: '200k',
    cardColor: {
      bg: 'bg-[#FCE7F3]', // Soft Rose Pink
      text: 'text-[#831843]',
      sub: 'text-[#9D174D]',
      border: 'border-pink-200/80',
      badgeBg: 'bg-[#FBCFE8]',
      badgeText: 'text-[#831843]',
    },
  },
  {
    id: 'gemini-1-5-pro',
    provider: 'Google',
    name: 'Gemini 1.5 Pro',
    tagline: 'Massive 2M context deep research',
    inputPerMillion: 1.25,
    outputPerMillion: 5.00,
    cachedInputPerMillion: 0.3125,
    contextWindow: '2M',
    cardColor: {
      bg: 'bg-white',
      text: 'text-stone-900',
      sub: 'text-stone-500',
      border: 'border-stone-200',
      badgeBg: 'bg-stone-100',
      badgeText: 'text-stone-700',
    },
  },
  {
    id: 'gpt-4o',
    provider: 'OpenAI',
    name: 'GPT-4o',
    tagline: 'Flagship industry baseline model',
    inputPerMillion: 2.50,
    outputPerMillion: 10.00,
    cachedInputPerMillion: 1.25,
    contextWindow: '128k',
    cardColor: {
      bg: 'bg-white',
      text: 'text-stone-900',
      sub: 'text-stone-500',
      border: 'border-stone-200',
      badgeBg: 'bg-stone-100',
      badgeText: 'text-stone-700',
    },
  },
  {
    id: 'claude-3-5-sonnet',
    provider: 'Anthropic',
    name: 'Claude 3.5 Sonnet',
    tagline: 'Gold standard for complex coding',
    inputPerMillion: 3.00,
    outputPerMillion: 15.00,
    cachedInputPerMillion: 0.30,
    contextWindow: '200k',
    cardColor: {
      bg: 'bg-white',
      text: 'text-stone-900',
      sub: 'text-stone-500',
      border: 'border-stone-200',
      badgeBg: 'bg-stone-100',
      badgeText: 'text-stone-700',
    },
  },
  {
    id: 'o1',
    provider: 'OpenAI',
    name: 'OpenAI o1',
    tagline: 'Deep reasoning frontier model',
    inputPerMillion: 15.00,
    outputPerMillion: 60.00,
    cachedInputPerMillion: 7.50,
    contextWindow: '200k',
    cardColor: {
      bg: 'bg-white',
      text: 'text-stone-900',
      sub: 'text-stone-500',
      border: 'border-stone-200',
      badgeBg: 'bg-stone-100',
      badgeText: 'text-stone-700',
    },
  },
];

const PROMPT_PRESETS = [1000, 5000, 10000, 50000];
const INPUT_PRESETS = [500, 1000, 2000, 8000];
const OUTPUT_PRESETS = [250, 500, 1000, 2000];
const CACHE_PRESETS = [0, 30, 50, 80];

export const AiTokenCostCalculatorPage: React.FC<AiTokenCostCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [dailyPrompts, setDailyPrompts] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const v = Number(sp.get('prompts'));
      if (v > 0) return v;
    }
    return 10000;
  });

  const [avgInputTokens, setAvgInputTokens] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const v = Number(sp.get('in'));
      if (v > 0) return v;
    }
    return 1000;
  });

  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const v = Number(sp.get('out'));
      if (v > 0) return v;
    }
    return 500;
  });

  const [cacheHitPercent, setCacheHitPercent] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const v = Number(sp.get('cache'));
      if (!isNaN(v) && v >= 0 && v <= 100) return v;
    }
    return 50;
  });

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [operatingDays] = useState<number>(30);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('prompts', dailyPrompts.toString());
    url.searchParams.set('in', avgInputTokens.toString());
    url.searchParams.set('out', avgOutputTokens.toString());
    url.searchParams.set('cache', cacheHitPercent.toString());
    window.history.replaceState({}, '', url.toString());
  }, [dailyPrompts, avgInputTokens, avgOutputTokens, cacheHitPercent]);

  const monthlyTotalPrompts = dailyPrompts * operatingDays;
  const monthlyInputTokens = monthlyTotalPrompts * avgInputTokens;
  const monthlyOutputTokens = monthlyTotalPrompts * avgOutputTokens;
  const monthlyTotalTokens = monthlyInputTokens + monthlyOutputTokens;

  const calculatedModels = useMemo(() => {
    const cacheFraction = cacheHitPercent / 100;
    const uncachedInputTokens = monthlyInputTokens * (1 - cacheFraction);
    const cachedInputTokens = monthlyInputTokens * cacheFraction;

    return LLM_MODELS.map((model) => {
      const uncachedInputCost = (uncachedInputTokens / 1_000_000) * model.inputPerMillion;
      const cachedInputCost = (cachedInputTokens / 1_000_000) * model.cachedInputPerMillion;
      const totalInputCost = uncachedInputCost + cachedInputCost;
      const outputCost = (monthlyOutputTokens / 1_000_000) * model.outputPerMillion;
      const totalMonthlyCost = totalInputCost + outputCost;
      const rawCost = (monthlyInputTokens / 1_000_000) * model.inputPerMillion + outputCost;
      const cacheSavings = rawCost - totalMonthlyCost;

      return {
        ...model,
        totalInputCost,
        outputCost,
        totalMonthlyCost,
        cacheSavings,
        costPerPrompt: monthlyTotalPrompts > 0 ? totalMonthlyCost / monthlyTotalPrompts : 0,
      };
    }).sort((a, b) => a.totalMonthlyCost - b.totalMonthlyCost);
  }, [monthlyTotalPrompts, monthlyInputTokens, monthlyOutputTokens, cacheHitPercent]);

  const cheapestModel = calculatedModels[0];
  const gpt4oModel = calculatedModels.find((m) => m.id === 'gpt-4o') || calculatedModels[calculatedModels.length - 1];
  const monthlySavingsVsGpt4o = Math.max(0, gpt4oModel.totalMonthlyCost - cheapestModel.totalMonthlyCost);
  const percentSavingsVsGpt4o = gpt4oModel.totalMonthlyCost > 0
    ? Math.round((monthlySavingsVsGpt4o / gpt4oModel.totalMonthlyCost) * 100)
    : 0;

  const handleShareLink = useCallback(() => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }, []);

  const handleCopySummary = useCallback(() => {
    const summary = [
      `AI API Token Cost Comparison (${dailyPrompts.toLocaleString()} calls/day, ${operatingDays}d):`,
      `• Total Monthly Volume: ${(monthlyTotalTokens / 1_000_000).toFixed(1)}M tokens (${(monthlyInputTokens / 1_000_000).toFixed(1)}M in, ${(monthlyOutputTokens / 1_000_000).toFixed(1)}M out)`,
      `• Lowest Cost: ${cheapestModel.name} @ ${currencySymbol}${cheapestModel.totalMonthlyCost.toFixed(2)}/mo`,
      `• OpenAI GPT-4o: ${currencySymbol}${gpt4oModel.totalMonthlyCost.toFixed(2)}/mo`,
      `• Monthly Savings: ${currencySymbol}${monthlySavingsVsGpt4o.toFixed(2)}/mo (${percentSavingsVsGpt4o}% reduction)`,
      `Calculated via SwiftKitHub: https://swiftkithub.com/ai-token-cost-calculator`,
    ].join('\n');

    navigator.clipboard?.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  }, [dailyPrompts, operatingDays, monthlyTotalTokens, monthlyInputTokens, monthlyOutputTokens, cheapestModel, currencySymbol, gpt4oModel, monthlySavingsVsGpt4o, percentSavingsVsGpt4o]);

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="2026 AI Pricing • 10 Live Models"
      onShare={handleShareLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      theme="light"
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <div className="w-full space-y-4 my-2 text-left">
        {/* Friendly Top Hero Card — Light Mode (Clean, Airy, Zero Emoji) */}
        <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-purple-50/90 via-indigo-50/70 to-blue-50/80 border border-purple-100 text-stone-900 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
                AI Token &amp; API Cost Calculator
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Compare real-time 2026 API pricing across 10 top models with prompt caching discounts.
              </p>
            </div>

            {/* View Switcher Pill */}
            <div className="inline-flex p-1 rounded-full bg-stone-200/80 border border-stone-300/60 self-start lg:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Value Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Table className="w-3.5 h-3.5" />
                <span>All 10 Models</span>
              </button>
            </div>
          </div>

          {/* Friendly Stat Tiles — Light Mode */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-4 pt-4 border-t border-purple-100">
            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs text-center">
              <div className="text-xl sm:text-2xl font-bold font-mono text-stone-900">
                {(monthlyTotalPrompts / 1000).toFixed(0)}k
              </div>
              <div className="text-[11px] text-stone-500 font-medium mt-0.5">
                Monthly Prompts
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs text-center">
              <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-700">
                {currencySymbol}{cheapestModel.totalMonthlyCost.toFixed(2)}
              </div>
              <div className="text-[11px] text-stone-500 font-medium mt-0.5 truncate">
                Lowest: {cheapestModel.name}
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs text-center">
              <div className="text-xl sm:text-2xl font-bold font-mono text-purple-700">
                {percentSavingsVsGpt4o}%
              </div>
              <div className="text-[11px] text-stone-500 font-medium mt-0.5">
                Savings vs GPT-4o
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs flex flex-col items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full py-1.5 px-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-sans text-xs font-semibold transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1.5"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="w-full py-1 px-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 font-sans text-[11px] font-medium transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                {copiedLink ? <Check className="w-3 h-3 text-emerald-600" /> : <Share2 className="w-3 h-3 opacity-60" />}
                <span>{copiedLink ? 'Link Saved' : 'Share Scenario'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Friendly Cockpit: Sliders & Models Grid in Light Mode */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Friendly Usage Parameters Cockpit (Clean White Card) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-stone-200/80 space-y-4 shadow-xs text-stone-900">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <span className="font-bold text-xs uppercase tracking-wider text-stone-700">
                Usage Parameters
              </span>
              <span className="text-[11px] font-mono text-stone-400">30-day projection</span>
            </div>

            {/* Daily Prompts Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-600 font-medium">Daily Prompts</span>
                <span className="font-mono font-semibold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full">
                  {dailyPrompts.toLocaleString()} / day
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={100000}
                step={500}
                value={dailyPrompts}
                onChange={(e) => setDailyPrompts(Number(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex items-center justify-between gap-1 pt-0.5">
                <span className="text-[10px] text-stone-400">Presets:</span>
                <div className="flex gap-1">
                  {PROMPT_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setDailyPrompts(p)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                        dailyPrompts === p
                          ? 'bg-stone-900 text-white font-semibold shadow-2xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200/60'
                      }`}
                    >
                      {p >= 1000 ? `${p / 1000}k` : p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Average Input Tokens */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-600 font-medium">Prompt Tokens (Input)</span>
                <span className="font-mono font-semibold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full">
                  {avgInputTokens.toLocaleString()} tokens
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={15000}
                step={250}
                value={avgInputTokens}
                onChange={(e) => setAvgInputTokens(Number(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex items-center justify-between gap-1 pt-0.5">
                <span className="text-[10px] text-stone-400">Presets:</span>
                <div className="flex gap-1">
                  {INPUT_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAvgInputTokens(p)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                        avgInputTokens === p
                          ? 'bg-stone-900 text-white font-semibold shadow-2xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200/60'
                      }`}
                    >
                      {p >= 1000 ? `${p / 1000}k` : p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Average Output Tokens */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-600 font-medium">Completion Tokens (Output)</span>
                <span className="font-mono font-semibold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full">
                  {avgOutputTokens.toLocaleString()} tokens
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={5000}
                step={50}
                value={avgOutputTokens}
                onChange={(e) => setAvgOutputTokens(Number(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex items-center justify-between gap-1 pt-0.5">
                <span className="text-[10px] text-stone-400">Presets:</span>
                <div className="flex gap-1">
                  {OUTPUT_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAvgOutputTokens(p)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                        avgOutputTokens === p
                          ? 'bg-stone-900 text-white font-semibold shadow-2xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200/60'
                      }`}
                    >
                      {p >= 1000 ? `${p / 1000}k` : p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Prompt Cache Hit Rate */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-600 font-medium">Prompt Cache Hit Rate</span>
                <span className="font-mono font-semibold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full">
                  {cacheHitPercent}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={cacheHitPercent}
                onChange={(e) => setCacheHitPercent(Number(e.target.value))}
                className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex items-center justify-between gap-1 pt-0.5">
                <span className="text-[10px] text-stone-400">Presets:</span>
                <div className="flex gap-1">
                  {CACHE_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setCacheHitPercent(p)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                        cacheHitPercent === p
                          ? 'bg-stone-900 text-white font-semibold shadow-2xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200/60'
                      }`}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footprint Summary */}
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] font-mono text-stone-500">
              <span>Monthly Volume:</span>
              <span className="text-stone-900 font-medium">
                {(monthlyTotalTokens / 1_000_000).toFixed(1)}M tokens ({(monthlyInputTokens / 1_000_000).toFixed(1)}M in • {(monthlyOutputTokens / 1_000_000).toFixed(1)}M out)
              </span>
            </div>
          </div>

          {/* Right Column: Friendly Pastel Cards in Light Mode */}
          <div className="lg:col-span-7">
            {viewMode === 'cards' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="font-bold text-xs uppercase tracking-wider text-stone-700">
                    Featured Value Models
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">
                    Ranked by Monthly Total
                  </span>
                </div>

                {/* 6 Friendly Pastel Cards in a 2x3 Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {calculatedModels.slice(0, 6).map((m, idx) => {
                    const isCheapest = idx === 0;
                    const savingsVsGpt = gpt4oModel.totalMonthlyCost - m.totalMonthlyCost;
                    const pctSavings = gpt4oModel.totalMonthlyCost > 0
                      ? Math.round((savingsVsGpt / gpt4oModel.totalMonthlyCost) * 100)
                      : 0;

                    return (
                      <div
                        key={m.id}
                        className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 shadow-2xs border ${m.cardColor.border} ${m.cardColor.bg} ${m.cardColor.text} min-h-[140px]`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-bold text-base sm:text-lg tracking-tight">
                              {m.name}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.cardColor.badgeBg} ${m.cardColor.badgeText}`}>
                              {isCheapest ? 'Best Value' : m.provider}
                            </span>
                          </div>

                          <p className={`text-xs ${m.cardColor.sub} line-clamp-1 mb-3 font-medium`}>
                            {m.tagline}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-black/10 flex items-end justify-between">
                          <div>
                            <div className="text-[10px] font-mono opacity-80">
                              ~${m.costPerPrompt.toFixed(4)}/call
                            </div>
                            <div className="text-[10px] font-bold opacity-90">
                              {pctSavings > 0 ? `-${pctSavings}% vs GPT-4o` : 'Baseline'}
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight leading-none">
                              {currencySymbol}{m.totalMonthlyCost.toFixed(2)}
                            </div>
                            <div className="text-[10px] opacity-75 font-mono mt-0.5">
                              / month
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* All 10 Models Full Comparative Table — Clean Light Card */
              <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs text-stone-900">
                <div className="flex items-center justify-between pb-3 mb-2 border-b border-stone-100">
                  <span className="font-bold text-xs uppercase tracking-wider text-stone-700">
                    10-Model Pricing Matrix
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">
                    Ranked by Monthly Cost
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-[11px] font-mono text-stone-400 border-b border-stone-100">
                        <th className="py-2 pl-2 pr-2 font-medium"># Model</th>
                        <th className="py-2 px-2 font-medium hidden sm:table-cell">Rate / 1M</th>
                        <th className="py-2 px-2 font-medium text-right hidden sm:table-cell">Cost / Call</th>
                        <th className="py-2 pr-2 pl-2 font-medium text-right">Monthly Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {calculatedModels.map((m, idx) => {
                        const isCheapest = idx === 0;
                        const savingsVsThis = gpt4oModel.totalMonthlyCost - m.totalMonthlyCost;
                        const savingsPercent = gpt4oModel.totalMonthlyCost > 0
                          ? Math.round((savingsVsThis / gpt4oModel.totalMonthlyCost) * 100)
                          : 0;

                        return (
                          <tr
                            key={m.id}
                            className={`transition-colors ${
                              isCheapest
                                ? 'bg-emerald-50/70 hover:bg-emerald-50'
                                : 'hover:bg-stone-50'
                            }`}
                          >
                            <td className="py-2.5 pl-2 pr-2">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] text-stone-400 w-3">
                                  {idx + 1}
                                </span>
                                <span className="font-semibold text-stone-900">
                                  {m.name}
                                </span>
                                {isCheapest && (
                                  <span className="text-[9px] font-bold uppercase text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded-full">
                                    Lowest
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-stone-400 pl-4 font-mono">
                                {m.provider} • {m.contextWindow}
                              </div>
                            </td>

                            <td className="py-2.5 px-2 font-mono text-stone-600 hidden sm:table-cell">
                              <div>in: ${m.inputPerMillion.toFixed(2)}</div>
                              <div className="text-stone-400 text-[10px]">out: ${m.outputPerMillion.toFixed(2)}</div>
                            </td>

                            <td className="py-2.5 px-2 font-mono text-stone-500 text-right hidden sm:table-cell">
                              ${m.costPerPrompt.toFixed(4)}
                            </td>

                            <td className="py-2.5 pr-2 pl-2 text-right">
                              <div className="font-mono font-bold text-stone-900 text-sm">
                                {currencySymbol}{m.totalMonthlyCost.toFixed(2)}
                                <span className="text-[10px] font-normal text-stone-400">/mo</span>
                              </div>
                              {savingsPercent > 0 && m.id !== 'gpt-4o' && (
                                <div className="text-[10px] font-mono text-emerald-700">
                                  -{savingsPercent}% vs GPT-4o
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolPageTemplate>
  );
};
