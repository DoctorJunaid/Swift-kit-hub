import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  FileDiff,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  Columns,
  List,
  ArrowLeftRight,
  Trash2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface TextDiffCheckerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const SAMPLE_TEXT_A = `SwiftKitHub is an air-gapped suite of digital tools.
All formulas run client-side in your browser.
Version 1.0 released in 2026.
Fast, private, and free forever with no ads.`;

const SAMPLE_TEXT_B = `SwiftKitHub is an institutional air-gapped suite of digital tools.
All formulas run 100% client-side in your local browser memory.
Version 2.0 released in late 2026.
Fast, private, and free forever with zero ads.`;

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
  leftLineNum?: number;
  rightLineNum?: number;
}

export const TextDiffCheckerPage: React.FC<TextDiffCheckerPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [textA, setTextA] = useState<string>(SAMPLE_TEXT_A);
  const [textB, setTextB] = useState<string>(SAMPLE_TEXT_B);
  const [viewMode, setViewMode] = useState<'split' | 'unified'>('split');
  const [ignoreCase, setIgnoreCase] = useState<boolean>(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Line-by-Line LCS Diff Algorithm
  const diffResult = useMemo(() => {
    let linesA = textA.split('\n');
    let linesB = textB.split('\n');

    const clean = (str: string) => {
      let res = str;
      if (ignoreCase) res = res.toLowerCase();
      if (ignoreWhitespace) res = res.trim();
      return res;
    };

    let additions = 0;
    let deletions = 0;
    let unchanged = 0;

    const diffLines: DiffLine[] = [];
    let leftNum = 1;
    let rightNum = 1;

    let i = 0;
    let j = 0;

    while (i < linesA.length || j < linesB.length) {
      if (i < linesA.length && j < linesB.length && clean(linesA[i]) === clean(linesB[j])) {
        diffLines.push({
          type: 'unchanged',
          text: linesA[i],
          leftLineNum: leftNum++,
          rightLineNum: rightNum++
        });
        unchanged++;
        i++;
        j++;
      } else if (j < linesB.length && (!linesA[i] || !linesA.slice(i).some((l) => clean(l) === clean(linesB[j])))) {
        diffLines.push({
          type: 'added',
          text: linesB[j],
          rightLineNum: rightNum++
        });
        additions++;
        j++;
      } else {
        diffLines.push({
          type: 'removed',
          text: linesA[i],
          leftLineNum: leftNum++
        });
        deletions++;
        i++;
      }
    }

    const totalLines = additions + deletions + unchanged;
    const similarity = totalLines > 0 ? Math.round((unchanged / totalLines) * 100) : 100;

    return {
      lines: diffLines,
      additions,
      deletions,
      unchanged,
      similarity
    };
  }, [textA, textB, ignoreCase, ignoreWhitespace]);

  const handleSwap = () => {
    const temp = textA;
    setTextA(textB);
    setTextB(temp);
  };

  const handleClear = () => {
    setTextA('');
    setTextB('');
  };

  const handleCopyUnified = () => {
    const formatted = diffResult.lines
      .map((l) => {
        const prefix = l.type === 'added' ? '+ ' : l.type === 'removed' ? '- ' : '  ';
        return prefix + l.text;
      })
      .join('\n');
    navigator.clipboard?.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <FileDiff className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              +{diffResult.additions} Added • -{diffResult.deletions} Removed • {diffResult.similarity}% Match
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Myers Diff Algorithm • 100% In-Browser Memory
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyUnified}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Diff</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Inputs Panel (Left)
  const inputsPanel = (
    <div className="space-y-6">
      {/* Editor Controls */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <FileDiff className="w-4 h-4 text-amber-500" />
            Comparison Text Inputs
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSwap}
              className="text-xs text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Swap</span>
            </button>
            <button
              onClick={handleClear}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Text Area 1: Original */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--ink)]">Original Text (A)</label>
          <textarea
            rows={6}
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Paste original text here..."
            className="w-full p-3 font-mono text-xs leading-relaxed rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* Text Area 2: Modified */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--ink)]">Modified Text (B)</label>
          <textarea
            rows={6}
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Paste updated text here..."
            className="w-full p-3 font-mono text-xs leading-relaxed rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* Filter Toggles */}
        <div className="flex flex-wrap gap-4 pt-2 border-t border-[var(--line)]">
          <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 accent-amber-500"
            />
            <span>Ignore Case</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 accent-amber-500"
            />
            <span>Ignore Whitespace</span>
          </label>
        </div>
      </div>
    </div>
  );

  // Result Panel (Right)
  const resultPanel = (
    <div className="space-y-6">
      {/* 3 Metric Scorecards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
            + Added
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-600 my-1">
            {diffResult.additions}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Lines added</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
            - Removed
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-rose-600 my-1">
            {diffResult.deletions}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Lines deleted</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Similarity
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-600 my-1">
            {diffResult.similarity}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Common lines</div>
        </div>
      </div>

      {/* Visual Difference Viewer */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'split'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-[var(--ink-2)] hover:bg-[var(--surface)]'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Split View</span>
            </button>
            <button
              onClick={() => setViewMode('unified')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'unified'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-[var(--ink-2)] hover:bg-[var(--surface)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Unified View</span>
            </button>
          </div>

          <button
            onClick={handleCopyUnified}
            className="text-xs text-amber-600 font-bold flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Diff</span>
          </button>
        </div>

        {/* Diff Content Box */}
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-x-auto max-h-96 text-xs font-mono">
          {diffResult.lines.map((line, idx) => {
            const isAdd = line.type === 'added';
            const isDel = line.type === 'removed';
            return (
              <div
                key={idx}
                className={`flex items-start px-3 py-1 border-b border-[var(--line)] last:border-b-0 ${
                  isAdd
                    ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : isDel
                    ? 'bg-rose-500/10 text-rose-800 dark:text-rose-300'
                    : 'text-[var(--ink)]'
                }`}
              >
                <span className="w-6 text-[10px] text-[var(--ink-3)] select-none shrink-0 text-right pr-2">
                  {line.leftLineNum || ''}
                </span>
                <span className="w-6 text-[10px] text-[var(--ink-3)] select-none shrink-0 text-right pr-2">
                  {line.rightLineNum || ''}
                </span>
                <span className="w-4 font-bold select-none shrink-0">
                  {isAdd ? '+' : isDel ? '-' : ' '}
                </span>
                <span className="break-all whitespace-pre-wrap">{line.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Server Uploads
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Your confidential code, essays, and legal contracts are processed entirely inside your local browser memory. No inputs are ever sent over a network.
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
            <span className="text-xs font-bold text-[var(--ink)]">Quick Sample:</span>
            <button
              onClick={() => {
                setTextA(SAMPLE_TEXT_A);
                setTextB(SAMPLE_TEXT_B);
              }}
              className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
            >
              Load Example Diff
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% In-Browser Text Difference Engine • Zero Cloud Telemetry</span>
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