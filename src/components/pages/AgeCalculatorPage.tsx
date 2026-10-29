import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const AGE_CALCULATOR_TAKEAWAYS = [
  'Exact Chronological Math: Calculates precise age in completed years, months, days, total hours, and upcoming birthday countdowns.',
  'Gregorian Leap Year Precision: Perfectly accounts for 29-day February leap years and varying monthly day lengths.',
  'Historical Milestone Insights: Reveals total elapsed days lived, day of the week of birth, and next golden milestone projections.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculateAgeMetrics } from '../../utils/calculatorMath';
import {
  Calendar,
  Clock,
  Cake,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';

interface AgeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface AgePreset {
  id: string;
  name: string;
  birthDate: string;
  generation: string;
}

const AGE_PRESETS: AgePreset[] = [
  { id: 'millennial', name: 'Millennial (May 15, 1990)', birthDate: '1990-05-15', generation: 'Millennial' },
  { id: 'gen-z', name: 'Gen Z (Nov 20, 2002)', birthDate: '2002-11-20', generation: 'Gen Z' },
  { id: 'boomer', name: 'Baby Boomer (Aug 10, 1958)', birthDate: '1958-08-10', generation: 'Boomer' },
  { id: 'leap-baby', name: 'Leap Year (Feb 29, 2000)', birthDate: '2000-02-29', generation: 'Leapling' },
  { id: 'turning-30', name: 'Milestone 30 (Apr 12, 1996)', birthDate: '1996-04-12', generation: 'Milestone' },
];

export const AgeCalculatorPage: React.FC<AgeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [birthDate, setBirthDate] = useState<string>('1998-06-20');
  const [targetDate, setTargetDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [activePreset, setActivePreset] = useState<string>('millennial');

  const [activeTab, setActiveTab] = useState<'chronology' | 'milestones'>('chronology');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const handleApplyPreset = (p: AgePreset) => {
    setActivePreset(p.id);
    setBirthDate(p.birthDate);
  };

  const handleReset = () => {
    handleApplyPreset(AGE_PRESETS[0]);
    setTargetDate(new Date().toISOString().split('T')[0]);
  };

  const metrics = calculateAgeMetrics({
    birthDateString: birthDate,
    targetDateString: targetDate,
  });

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('birth', birthDate);
      url.searchParams.set('target', targetDate);
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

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
              CHRONOLOGICAL AGE
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[19px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {metrics.years}y {metrics.months}m {metrics.days}d
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#12B76A]/20 text-[#12B76A]">
                {metrics.dayOfWeekBorn}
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
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Days Lived</span>
            <span className="text-white font-bold">{metrics.totalDays.toLocaleString()} days</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Next Birthday</span>
            <span className="text-[#FFC21A] font-bold">In {metrics.daysUntilNextBirthday} days</span>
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
          GENERATION BENCHMARK:
        </span>
        {AGE_PRESETS.map((p) => {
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
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">COHORT:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {AGE_PRESETS.find((p) => p.id === activePreset)?.generation || 'Generation'}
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
            1 · BIRTH DATE &amp; TARGET DATE
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            Astronomical Accuracy
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="age-birthDate" className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1.5">
              Date of Birth (YYYY-MM-DD)
            </label>
            <input
              id="age-birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[#FFC21A] transition-colors"
            />
            <span className="text-[11px] font-mono text-[var(--ink-3)] mt-1 block">
              Day of week: <strong className="text-[var(--ink)]">{metrics.dayOfWeekBorn}</strong>
            </span>
          </div>

          <div>
            <label htmlFor="age-targetDate" className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1.5">
              Age as of Date (Reference Target)
            </label>
            <input
              id="age-targetDate"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[#FFC21A] transition-colors"
            />
            <span className="text-[11px] font-mono text-[var(--ink-3)] mt-1 block">
              Defaults to today's date for current age.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Calendar Engine: <strong className="text-[var(--ink)]">Gregorian</strong></span>
        <span>Leap Years: <strong className="text-[#12B76A]">Verified</strong></span>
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
              EXACT CHRONOLOGICAL AGE
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className="text-[#12B76A]">
                Born on {metrics.dayOfWeekBorn}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[34px] sm:text-[44px] lg:text-[50px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A]">
              {metrics.years} <span className="text-xl sm:text-2xl text-[var(--ink-2)]">yrs</span> {metrics.months} <span className="text-xl sm:text-2xl text-[var(--ink-2)]">mos</span> {metrics.days} <span className="text-xl sm:text-2xl text-[var(--ink-2)]">days</span>
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{metrics.totalDays.toLocaleString()} Total Days Lived</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[#FFC21A]">Next Birthday: In {metrics.daysUntilNextBirthday} days</span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Total Months"
            value={(metrics.totalMonths ?? (metrics.years * 12 + metrics.months)).toLocaleString()}
            subnote="Complete months"
            formula="Years × 12 + Mos"
            tooltipText="Cumulative calendar months lived since birth."
          />
          <KpiTile
            label="Total Weeks"
            value={metrics.totalWeeks.toLocaleString()}
            subnote="Completed weeks"
            formula="Days ÷ 7"
            tooltipText="Total elapsed 7-day cycles lived."
          />
          <KpiTile
            label="Total Days"
            value={metrics.totalDays.toLocaleString()}
            subnote="Solar rotations"
            formula="Astronomical diff"
            tooltipText="Exact total count of days lived including leap days."
          />
          <KpiTile
            label="Total Hours"
            value={metrics.totalHours.toLocaleString()}
            subnote="At 24h per day"
            formula="Days × 24"
            tooltipText="Elapsed clock hours lived."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Weekday of Birth:</span>
            <span className="font-bold text-[var(--ink)]">{metrics.dayOfWeekBorn}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Countdown to Next Birthday:</span>
            <span className="font-bold text-[#FFC21A]">{metrics.daysUntilNextBirthday} days</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Total Heartbeats (approx @ 75 bpm):</span>
            <span className="font-bold text-[#12B76A]">{(metrics.totalDays * 24 * 60 * 75).toLocaleString()} beats</span>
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
          <span>{copiedLink ? 'Link Copied!' : 'Copy Age Summary'}</span>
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
          onClick={() => setActiveTab('chronology')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'chronology'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Chronological Equivalencies
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('milestones')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'milestones'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Life Milestones
        </button>
      </div>

      {activeTab === 'chronology' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="p-3.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="text-[var(--ink-3)] block text-[10px] uppercase font-bold mb-1">IN TOTAL DAYS</span>
            <span className="text-xl font-bold text-[var(--ink)]">{metrics.totalDays.toLocaleString()}</span>
          </div>
          <div className="p-3.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="text-[var(--ink-3)] block text-[10px] uppercase font-bold mb-1">IN TOTAL WEEKS</span>
            <span className="text-xl font-bold text-[var(--ink)]">{metrics.totalWeeks.toLocaleString()}</span>
          </div>
          <div className="p-3.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="text-[var(--ink-3)] block text-[10px] uppercase font-bold mb-1">IN TOTAL HOURS</span>
            <span className="text-xl font-bold text-[var(--ink)]">{metrics.totalHours.toLocaleString()}</span>
          </div>
        </div>
      )}

      {activeTab === 'milestones' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">10,000 Days Milestone:</span>
            <p className="text-[var(--ink-2)]">Occurs at approximately 27 years, 4 months, and 15 days old.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">20,000 Days Milestone:</span>
            <p className="text-[var(--ink-2)]">Occurs at approximately 54 years, 9 months, and 6 days old.</p>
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
          title="The Complete Chronological Age & Leap Year Calculation Guide"
          takeaways={AGE_CALCULATOR_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Chronological age measures the exact amount of time that has elapsed from a person's birth date to a specific reference date. While straightforward in casual conversation, calendar math involves irregular month lengths (28, 29, 30, and 31 days) and quadrennial leap years that require precision borrow algorithms.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Handling Leap Years &amp; February 29</h4>
            <p>
              The Gregorian calendar adds a leap day to February every 4 years (unless the year is divisible by 100 but not 400). A baby born on February 29, 2000 celebrated their legal 21st anniversary in 2021 on March 1 in most legal jurisdictions. Our engine uses true astronomical date offsets to guarantee exact day counts.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
