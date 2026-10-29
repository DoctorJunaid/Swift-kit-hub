import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const PERCENTAGE_CALCULATOR_TAKEAWAYS = [
  'Quad-Mode Percentage Engine: Solve percentage of values, percentage differences, percentage increases, and base values.',
  'Decimal Multipliers: Converts percentage swings into exact decimal multipliers for fast mental math and spreadsheet formulas.',
  'Step-by-Step Mathematical Proofs: Inspect exact algebraic steps to verify schoolwork or business pricing calculations.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculatePercentageMetrics } from '../../utils/calculatorMath';
import {
  Percent,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Share2
} from 'lucide-react';

interface PercentageCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface PercentagePreset {
  id: string;
  name: string;
  mode: 'percentage-of' | 'is-what-percentage' | 'increase-decrease' | 'percentage-difference';
  val1: number;
  val2: number;
  context: string;
}

const PERCENT_PRESETS: PercentagePreset[] = [
  {
    id: 'retail-sale',
    name: '20% Off $85 Sale',
    mode: 'percentage-of',
    val1: 20,
    val2: 85,
    context: 'Retail Markdown',
  },
  {
    id: 'sales-tax',
    name: '8.25% Tax on $150',
    mode: 'percentage-of',
    val1: 8.25,
    val2: 150,
    context: 'Checkout Tax',
  },
  {
    id: 'test-score',
    name: '42 of 50 Exam Score',
    mode: 'is-what-percentage',
    val1: 42,
    val2: 50,
    context: 'Grade & Proportion',
  },
  {
    id: 'revenue-growth',
    name: 'Revenue $50k to $75k',
    mode: 'increase-decrease',
    val1: 50000,
    val2: 75000,
    context: 'YoY Growth (+50%)',
  },
  {
    id: 'price-drop',
    name: 'Price $120 to $90',
    mode: 'increase-decrease',
    val1: 120,
    val2: 90,
    context: 'Price Drop (-25%)',
  },
];

export const PercentageCalculatorPage: React.FC<PercentageCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [mode, setMode] = useState<'percentage-of' | 'is-what-percentage' | 'increase-decrease' | 'percentage-difference'>('percentage-of');
  const [activePreset, setActivePreset] = useState<string>('retail-sale');
  const [val1, setVal1] = useState<number>(20);
  const [val2, setVal2] = useState<number>(85);

  const [activeTab, setActiveTab] = useState<'matrix' | 'formulas'>('matrix');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const handleApplyPreset = (p: PercentagePreset) => {
    setActivePreset(p.id);
    setMode(p.mode);
    setVal1(p.val1);
    setVal2(p.val2);
  };

  const handleReset = () => {
    handleApplyPreset(PERCENT_PRESETS[0]);
  };

  const metrics = calculatePercentageMetrics({
    mode,
    val1,
    val2,
  });

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', mode);
      url.searchParams.set('v1', val1.toString());
      url.searchParams.set('v2', val2.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const isPositiveChange = mode === 'increase-decrease' && metrics.percentChange >= 0;
  const isNegativeChange = mode === 'increase-decrease' && metrics.percentChange < 0;

  const displayPrimaryValue = mode === 'percentage-of'
    ? metrics.primaryResult.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : `${metrics.primaryResult > 0 && mode === 'increase-decrease' ? '+' : ''}${metrics.primaryResult}%`;

  // Sticky HUD for Mobile
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              {mode === 'percentage-of' ? 'CALCULATED RESULT' : 'PERCENTAGE VALUE'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {displayPrimaryValue}
              </span>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                isNegativeChange
                  ? 'bg-[#F04438]/20 text-[#F04438]'
                  : isPositiveChange
                  ? 'bg-[#12B76A]/20 text-[#12B76A]'
                  : 'bg-[#FFC21A]/20 text-[#FFC21A]'
              }`}>
                {mode === 'increase-decrease' ? (metrics.percentChange >= 0 ? '+Growth' : '-Drop') : 'Exact'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="h-8 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5 text-white/80" />}
            <span className="text-[11px] font-bold">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsHudExpanded(!isHudExpanded)}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Toggle HUD details"
          >
            {isHudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isHudExpanded && (
        <div className="px-4 pb-3 pt-1 border-t border-white/10 bg-[#161619] grid grid-cols-2 gap-2 text-left font-mono text-xs">
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Equation</span>
            <span className="text-white font-bold">{metrics.sentence}</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Multiplier</span>
            <span className="text-[#FFC21A] font-bold">{metrics.multiplier}x</span>
          </div>
        </div>
      )}
    </div>
  );

  // Preset Row
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          SCENARIO PRESET:
        </span>
        {PERCENT_PRESETS.map((p) => {
          const isSelected = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold shrink-0">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">CONTEXT:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {PERCENT_PRESETS.find((p) => p.id === activePreset)?.context || 'Everyday Math'}
        </span>
      </div>
    </div>
  );

  // Inputs Panel
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · CALCULATION MODE &amp; VALUES
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            100% Client-Side Math
          </span>
        </div>

        {/* 4 Mode Buttons */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)] mb-5">
          <button
            type="button"
            onClick={() => setMode('percentage-of')}
            className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
              mode === 'percentage-of'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            What is X% of Y?
          </button>
          <button
            type="button"
            onClick={() => setMode('is-what-percentage')}
            className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
              mode === 'is-what-percentage'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            X is what % of Y?
          </button>
          <button
            type="button"
            onClick={() => setMode('increase-decrease')}
            className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
              mode === 'increase-decrease'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            % Change (Inc/Dec)
          </button>
          <button
            type="button"
            onClick={() => setMode('percentage-difference')}
            className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
              mode === 'percentage-difference'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            % Difference
          </button>
        </div>

        {/* Number Fields based on mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id="pct-val1"
            label={
              mode === 'percentage-of'
                ? 'Percentage (X %)'
                : mode === 'is-what-percentage'
                ? 'Part Value (X)'
                : mode === 'increase-decrease'
                ? 'Starting Initial Value (X)'
                : 'First Value (X)'
            }
            value={val1}
            onChange={(val) => setVal1(val)}
            suffix={mode === 'percentage-of' ? '%' : undefined}
            step={mode === 'percentage-of' ? 1 : 5}
            helpText={
              mode === 'percentage-of'
                ? 'The rate to calculate'
                : mode === 'is-what-percentage'
                ? 'Numerator quantity'
                : 'Initial baseline value'
            }
          />
          <NumberField
            id="pct-val2"
            label={
              mode === 'percentage-of'
                ? 'Total Base Number (Y)'
                : mode === 'is-what-percentage'
                ? 'Total Whole Quantity (Y)'
                : mode === 'increase-decrease'
                ? 'Final New Value (Y)'
                : 'Second Value (Y)'
            }
            value={val2}
            onChange={(val) => setVal2(val)}
            step={5}
            helpText={
              mode === 'percentage-of'
                ? 'The whole base number'
                : mode === 'is-what-percentage'
                ? 'Denominator whole quantity'
                : 'Target comparison value'
            }
          />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Active Mode: <strong className="text-[var(--ink)]">{mode}</strong></span>
        <span>Precision: <strong className="text-[#12B76A]">4 Decimals</strong></span>
      </div>
    </div>
  );

  // Result Panel
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              {mode === 'percentage-of'
                ? 'CALCULATED PERCENTAGE RESULT'
                : mode === 'is-what-percentage'
                ? 'PERCENTAGE PROPORTION'
                : mode === 'increase-decrease'
                ? 'PERCENTAGE CHANGE (GROWTH/DROP)'
                : 'PERCENTAGE DIFFERENCE'}
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={isNegativeChange ? 'text-[#F04438]' : 'text-[#12B76A]'}>
                {mode === 'increase-decrease' ? (metrics.percentChange >= 0 ? '+Growth' : '-Decline') : 'Calculated'}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A]">
              {displayPrimaryValue}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{metrics.sentence}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">Multiplier: {metrics.multiplier}x</span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Calculated Value"
            value={metrics.primaryResult.toString()}
            subnote="Direct math output"
            formula="Math result"
            tooltipText="Primary numerical output of the selected percentage mode."
          />
          <KpiTile
            label="Decimal Multiplier"
            value={`${metrics.multiplier}x`}
            subnote="Factor equivalent"
            formula="Rate ÷ 100"
            tooltipText="Decimal factor you multiply directly against the base."
          />
          <KpiTile
            label="Absolute Difference"
            value={metrics.difference.toString()}
            subnote="|Val 1 − Val 2|"
            formula="|X − Y|"
            tooltipText="The absolute distance between the two values."
          />
          <KpiTile
            label="Base Ratio"
            value={val2 > 0 ? (val1 / val2).toFixed(3) : '0'}
            subnote="Fractional ratio"
            formula="X ÷ Y"
            tooltipText="Direct fractional proportion of value 1 to value 2."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Decimal Representation:</span>
            <span className="font-bold text-[var(--ink)]">{(val1 / 100).toFixed(4)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Inverse Complement (100% − X):</span>
            <span className="font-bold text-[var(--ink)]">{val1 > 0 ? (100 - val1).toFixed(2) + '%' : '100%'}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Formula Execution:</span>
            <span className="font-bold text-[#12B76A]">{metrics.sentence}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex-1 min-h-[44px] flex items-center justify-center gap-2 text-xs font-mono font-bold bg-[#111113] text-[#FFC21A] hover:bg-[#222226] rounded-xl transition-all cursor-pointer shadow-xs"
        >
          {copiedLink ? <Check size={14} /> : <Copy size={14} />}
          <span>{copiedLink ? 'Link Copied!' : 'Copy Scenario Link'}</span>
        </button>
      </div>
    </div>
  );

  // Analysis Tabs
  const analysisTabs = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-6 shadow-card text-left">
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-3 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Common Percentage Matrix
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('formulas')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'formulas'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Formulas &amp; Rules
        </button>
      </div>

      {activeTab === 'matrix' && (
        <div>
          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)]">
                  <th className="py-2 px-3">Percentage</th>
                  <th className="py-2 px-3">Decimal Multiplier</th>
                  <th className="py-2 px-3">Calculated Share ({val2})</th>
                  <th className="py-2 px-3">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {[5, 10, 15, 20, 25, 30, 40, 50, 75].map((pct) => {
                  const share = (pct / 100) * val2;
                  const remaining = Math.max(0, val2 - share);
                  return (
                    <tr key={pct} className="hover:bg-[var(--surface-2)]">
                      <td className="py-2 px-3 font-bold">{pct}%</td>
                      <td className="py-2 px-3 text-[var(--ink-2)]">{(pct / 100).toFixed(2)}</td>
                      <td className="py-2 px-3 text-[#12B76A] font-bold">{share.toFixed(2)}</td>
                      <td className="py-2 px-3 text-[var(--ink-2)]">{remaining.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack (< 768px) */}
          <div className="md:hidden space-y-2.5">
            {[5, 10, 15, 20, 25, 30, 40, 50, 75].map((pct) => {
              const share = (pct / 100) * val2;
              const remaining = Math.max(0, val2 - share);
              return (
                <div
                  key={pct}
                  className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs font-mono"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-[var(--line)]">
                    <span className="font-bold text-[var(--ink)]">{pct}% Share</span>
                    <span className="font-bold text-[#12B76A]">+{share.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 text-[11px]">
                    <span className="text-[var(--ink-3)]">Multiplier: {(pct / 100).toFixed(2)}</span>
                    <span className="text-[var(--ink-2)]">Remaining: {remaining.toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'formulas' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">1. Find Percentage of a Number:</span>
            <p className="text-[var(--ink-2)]">Formula: (Percentage ÷ 100) × Whole. Example: 15% of 80 = 0.15 × 80 = 12.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">2. What Percentage X is of Y:</span>
            <p className="text-[var(--ink-2)]">Formula: (Part ÷ Whole) × 100. Example: 25 of 200 = (25 ÷ 200) × 100 = 12.5%.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">3. Percentage Increase or Decrease:</span>
            <p className="text-[var(--ink-2)]">Formula: ((New − Old) ÷ Old) × 100. Positive values indicate growth; negative values indicate reduction.</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The Complete 2026 Percentage Math & Decimal Multiplier Guide"
          takeaways={PERCENTAGE_CALCULATOR_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Percentages are fractions of 100 used across everyday consumer finance, retail markdowns, statistical analysis, and personal budgeting. Mastering the relationship between percentage points, fractions, and decimal multipliers eliminates costly mental math mistakes when calculating sales discounts, sales tax, or investment growth.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Why Additive Percentages Fail in the Real World</h4>
            <p>
              A common trap in retail and investment is treating sequential percentage changes additively. If a portfolio drops 50%, it requires a 100% gain—not 50%—just to return to the starting break-even point. Similarly, taking 20% off an item and then adding 20% back leaves you with $96 per $100 original, due to the shifting denominator base.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
