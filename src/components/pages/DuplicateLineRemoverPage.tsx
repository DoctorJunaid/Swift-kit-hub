import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  ListFilter,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  ArrowUpDown,
  Trash2,
  Sliders,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface DuplicateLineRemoverPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const SAMPLE_LIST = `apple
banana
orange
Apple
banana
grape
apple
mango
orange`;

export const DuplicateLineRemoverPage: React.FC<DuplicateLineRemoverPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [input, setInput] = useState<string>(SAMPLE_LIST);
  const [caseSensitive, setCaseSensitive] = useState<boolean>(false);
  const [trimWhitespace, setTrimWhitespace] = useState<boolean>(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState<boolean>(true);
  const [sortOrder, setSortOrder] = useState<'none' | 'asc' | 'desc'>('asc');
  const [copied, setCopied] = useState<boolean>(false);

  const deduplicatedResult = useMemo(() => {
    const rawLines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const uniqueLines: string[] = [];
    let duplicatesCount = 0;

    for (const rawLine of rawLines) {
      let line = rawLine;
      if (trimWhitespace) line = line.trim();
      if (removeEmptyLines && line.length === 0) continue;

      const key = caseSensitive ? line : line.toLowerCase();

      if (seen.has(key)) {
        duplicatesCount++;
      } else {
        seen.add(key);
        uniqueLines.push(line);
      }
    }

    if (sortOrder === 'asc') {
      uniqueLines.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    } else if (sortOrder === 'desc') {
      uniqueLines.sort((a, b) => b.localeCompare(a, undefined, { sensitivity: 'base' }));
    }

    const outputText = uniqueLines.join('\n');
    const originalCount = rawLines.length;
    const finalCount = uniqueLines.length;

    return {
      outputText,
      originalCount,
      finalCount,
      duplicatesCount,
      reductionPercent: originalCount > 0 ? Math.round((duplicatesCount / originalCount) * 100) : 0
    };
  }, [input, caseSensitive, trimWhitespace, removeEmptyLines, sortOrder]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(deduplicatedResult.outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInput('');
  };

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
            <ListFilter className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {deduplicatedResult.duplicatesCount} Duplicates Removed • {deduplicatedResult.finalCount} Unique Lines
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              O(N) Hash Set Algorithm • 100% In-Browser Memory
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Deduplicated</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      {/* Editor Container */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <ListFilter className="w-4 h-4 text-amber-500" />
            Paste List with Duplicates
          </h2>
          <button
            onClick={handleClear}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
          >
            Clear
          </button>
        </div>

        <textarea
          rows={10}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste list here (one entry per line)..."
          className="w-full p-4 font-mono text-xs leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y"
        />

        {/* Options */}
        <div className="space-y-3 pt-2 border-t border-[var(--line)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Case Sensitive (&quot;Apple&quot; ≠ &quot;apple&quot;)</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={trimWhitespace}
                onChange={(e) => setTrimWhitespace(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Trim Leading/Trailing Spaces</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={removeEmptyLines}
                onChange={(e) => setRemoveEmptyLines(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Remove Empty Lines</span>
            </label>
          </div>

          <div className="pt-2 border-t border-[var(--line)] space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Alphabetical Sorting</label>
            <div className="flex gap-2">
              {[
                { id: 'none', label: 'Keep Original Order' },
                { id: 'asc', label: 'Sort A to Z' },
                { id: 'desc', label: 'Sort Z to A' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortOrder(s.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    sortOrder === s.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Right Result Panel
  const resultPanel = (
    <div className="space-y-6">
      {/* 3 Metric Scorecards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
            Duplicates
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-rose-600 my-1">
            {deduplicatedResult.duplicatesCount}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Lines eliminated</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
            Unique
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-600 my-1">
            {deduplicatedResult.finalCount}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Remaining items</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Reduction
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-600 my-1">
            {deduplicatedResult.reductionPercent}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">List size shrank</div>
        </div>
      </div>

      {/* Output Result Box */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Deduplicated Clean List
          </span>
          <button
            onClick={handleCopy}
            className="h-7 px-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-sm"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <textarea
          readOnly
          rows={10}
          value={deduplicatedResult.outputText}
          className="w-full p-4 font-mono text-xs leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none resize-y"
        />
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Server Logging
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Customer emails, proprietary lead sheets, and private lists are deduplicated entirely in local browser RAM. No records are ever transmitted over the network.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleClear}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Sample Data:</span>
            <button
              onClick={() => setInput(SAMPLE_LIST)}
              className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
            >
              Load Example List
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Air-Gapped In-Browser Execution • High-Capacity O(N) Engine</span>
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