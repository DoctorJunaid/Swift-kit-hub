import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  AlignLeft,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Sparkles,
  Trash2
} from 'lucide-react';

interface WhitespaceCleanerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const MESSY_SAMPLE = `   SwiftKitHub    is   an    online    utility    suite.    
   
   It   processes    everything   locally.   


No   cloud   servers,   no   tracking   cookies.    
   `;

export const WhitespaceCleanerPage: React.FC<WhitespaceCleanerPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [input, setInput] = useState<string>(MESSY_SAMPLE);
  const [stripLeadingTrailing, setStripLeadingTrailing] = useState<boolean>(true);
  const [collapseSpaces, setCollapseSpaces] = useState<boolean>(true);
  const [removeBlankLines, setRemoveBlankLines] = useState<boolean>(true);
  const [tabsToSpaces, setTabsToSpaces] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const cleanedResult = useMemo(() => {
    let text = input;

    // Convert tabs to 2 spaces if selected
    if (tabsToSpaces) {
      text = text.replace(/\t/g, '  ');
    }

    // Collapse multiple consecutive spaces/tabs into a single space
    if (collapseSpaces) {
      text = text
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' '))
        .join('\n');
    }

    // Strip leading and trailing spaces per line
    if (stripLeadingTrailing) {
      text = text
        .split('\n')
        .map((line) => line.trim())
        .join('\n');
    }

    // Remove or collapse empty lines
    if (removeBlankLines) {
      text = text
        .split('\n')
        .filter((line) => line.length > 0)
        .join('\n');
    } else {
      text = text.replace(/\n{3,}/g, '\n\n');
    }

    const rawChars = input.length;
    const cleanChars = text.length;
    const removedChars = Math.max(0, rawChars - cleanChars);
    const reductionPercent = rawChars > 0 ? Math.round((removedChars / rawChars) * 100) : 0;

    return {
      text,
      rawChars,
      cleanChars,
      removedChars,
      reductionPercent
    };
  }, [input, stripLeadingTrailing, collapseSpaces, removeBlankLines, tabsToSpaces]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(cleanedResult.text);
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
            <AlignLeft className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {cleanedResult.removedChars} Waste Characters Cleaned ({cleanedResult.reductionPercent}% Reduced)
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              In-Memory Regex Normalization • Zero Server Calls
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Clean Text</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-amber-500" />
            Paste Text with Extra Spaces or Lines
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
          placeholder="Paste messy text here..."
          className="w-full p-4 font-mono text-xs leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y"
        />

        {/* Cleaning Controls */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--line)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={stripLeadingTrailing}
                onChange={(e) => setStripLeadingTrailing(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Strip Leading &amp; Trailing Spaces</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={collapseSpaces}
                onChange={(e) => setCollapseSpaces(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Collapse Multiple Spaces into One</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={removeBlankLines}
                onChange={(e) => setRemoveBlankLines(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Remove All Empty Lines</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={tabsToSpaces}
                onChange={(e) => setTabsToSpaces(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-amber-500"
              />
              <span>Convert Tabs to Spaces</span>
            </label>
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
            Cleaned
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-rose-600 my-1">
            {cleanedResult.removedChars}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Characters removed</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
            Final Size
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-600 my-1">
            {cleanedResult.cleanChars}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Remaining chars</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Savings
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-600 my-1">
            {cleanedResult.reductionPercent}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Payload reduced</div>
        </div>
      </div>

      {/* Clean Output Box */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Formatted &amp; Cleaned Output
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
          value={cleanedResult.text}
          className="w-full p-4 font-mono text-xs leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none resize-y"
        />
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Memory • Zero Remote Logging
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Cleaned in-browser using compiled ECMAScript regular expressions. No text or metadata is ever transmitted over the network.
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
              onClick={() => setInput(MESSY_SAMPLE)}
              className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
            >
              Load Messy Example
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Air-Gapped In-Browser Processing • Instant Clean</span>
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