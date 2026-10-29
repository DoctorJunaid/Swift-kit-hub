import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const DATE_DIFF_TAKEAWAYS = [
  'Comprehensive Interval Calculations: Computes exact days, weeks, months, and full calendar breakdowns between any two dates.',
  'Business Days & Weekend Exclusion: Accurately isolates Monday–Friday working schedules from Saturday and Sunday non-work periods.',
  'Boundary Control: Supports both inclusive (counting both endpoints) and exclusive day calculation for contract SLA tracking.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculateDateDifferenceMetrics } from '../../utils/calculatorMath';
import {
  CalendarRange,
  Clock,
  Briefcase,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';

interface DateDifferenceCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface DateSpanPreset {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  holidays: number;
  tag: string;
}

const DATE_PRESETS: DateSpanPreset[] = [
  { id: 'q4-quarter', name: 'Q4 Fiscal Quarter', startDate: '2026-10-01', endDate: '2026-12-31', holidays: 3, tag: 'Fiscal Q4' },
  { id: 'spring-semester', name: 'Spring Semester', startDate: '2026-01-15', endDate: '2026-05-20', holidays: 5, tag: 'Academic' },
  { id: '90-day-sprint', name: '90-Day Sprint', startDate: '2026-01-01', endDate: '2026-03-31', holidays: 2, tag: 'Engineering' },
  { id: 'full-year', name: 'Full Year 2026', startDate: '2026-01-01', endDate: '2026-12-31', holidays: 11, tag: '365 Days' },
  { id: 'summer-season', name: 'Summer Season', startDate: '2026-06-21', endDate: '2026-09-22', holidays: 2, tag: 'Summer' },
];

export const DateDifferenceCalculatorPage: React.FC<DateDifferenceCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [startDate, setStartDate] = useState<string>('2026-01-01');
  const [endDate, setEndDate] = useState<string>('2026-12-31');
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(true);
  const [customHolidays, setCustomHolidays] = useState<number>(10);
  const [activePreset, setActivePreset] = useState<string>('full-year');

  const [activeTab, setActiveTab] = useState<'span-breakdown' | 'working-rules'>('span-breakdown');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const handleApplyPreset = (p: DateSpanPreset) => {
    setActivePreset(p.id);
    setStartDate(p.startDate);
    setEndDate(p.endDate);
    setCustomHolidays(p.holidays);
  };

  const handleReset = () => {
    handleApplyPreset(DATE_PRESETS[3]);
    setIncludeEndDate(true);
  };

  const metrics = calculateDateDifferenceMetrics({
    startDateString: startDate,
    endDateString: endDate,
    includeEndDate,
    customHolidays,
  });

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('start', startDate);
      url.searchParams.set('end', endDate);
      url.searchParams.set('inc', includeEndDate ? '1' : '0');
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
              TOTAL SPAN
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {metrics.totalDays} Days
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#12B76A]/20 text-[#12B76A]">
                {metrics.workingDays} Business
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
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Total Weeks</span>
            <span className="text-white font-bold">{metrics.weeks}w {metrics.remainingDays}d</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">% of Year</span>
            <span className="text-[#FFC21A] font-bold">{metrics.percentOfYear}%</span>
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
          CALENDAR SPAN:
        </span>
        {DATE_PRESETS.map((p) => {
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
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">PROJECT:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {DATE_PRESETS.find((p) => p.id === activePreset)?.tag || 'Timeline'}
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
            1 · DATE RANGE &amp; BUSINESS SETTINGS
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            SLA &amp; Business Days
          </span>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label htmlFor="date-start" className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1.5">
                Start Date (YYYY-MM-DD)
              </label>
              <input
                id="date-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[#FFC21A] transition-colors"
              />
            </div>
            <div>
              <label htmlFor="date-end" className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1.5">
                End Date (YYYY-MM-DD)
              </label>
              <input
                id="date-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[#FFC21A] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <NumberField
              id="date-holidays"
              label="Statutory Holidays to Deduct"
              value={customHolidays}
              onChange={(val) => setCustomHolidays(val)}
              step={1}
              min={0}
              max={60}
              helpText="Bank/public holidays in range"
            />
            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeEndDate}
                  onChange={(e) => setIncludeEndDate(e.target.checked)}
                  className="w-5 h-5 rounded-md accent-[#111113] cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-[var(--ink)]">
                  Include End Date (+1 Day)
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Weekend Standard: <strong className="text-[var(--ink)]">Sat &amp; Sun</strong></span>
        <span>Leap Day: <strong className="text-[#12B76A]">Automatically Calculated</strong></span>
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
              TOTAL CALENDAR TIME SPAN
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className="text-[#12B76A]">
                {metrics.workingDays} Business Working Days
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A]">
              {metrics.totalDays} <span className="text-xl sm:text-2xl text-[var(--ink-2)]">Days</span>
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{metrics.weeks} Weeks and {metrics.remainingDays} Days</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[#FFC21A]">{metrics.percentOfYear}% of Full Year</span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Business Days"
            value={metrics.workingDays.toString()}
            subnote="Mon–Fri minus holidays"
            formula="Weekdays − Holidays"
            tooltipText="Productive working days excluding weekends and bank holidays."
          />
          <KpiTile
            label="Weekend Days"
            value={metrics.weekendDays.toString()}
            subnote="Saturdays & Sundays"
            formula="Weekend count"
            tooltipText="Non-working weekend days within the range."
          />
          <KpiTile
            label="Total Weeks"
            value={`${metrics.weeks}w ${metrics.remainingDays}d`}
            subnote="Full 7-day spans"
            formula="Days ÷ 7"
            tooltipText="Duration expressed in completed 7-day weeks."
          />
          <KpiTile
            label="Billable Hours"
            value={`${(metrics.workingDays * 8).toLocaleString()}h`}
            subnote="@ 8h/day standard"
            formula="Business Days × 8"
            tooltipText="Standard full-time professional billable hours."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Total Calendar Days:</span>
            <span className="font-bold text-[var(--ink)]">{metrics.totalDays} days</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Weekend Days (Sat/Sun):</span>
            <span className="font-bold text-[var(--ink)]">{metrics.weekendDays} days</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Public Holiday Deductions:</span>
            <span className="font-bold text-[#FFC21A]">{customHolidays} days</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Net Productive Working Days:</span>
            <span className="font-bold text-[#12B76A]">{metrics.workingDays} Business Days</span>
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
          <span>{copiedLink ? 'Link Copied!' : 'Copy Date Span Summary'}</span>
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
          onClick={() => setActiveTab('span-breakdown')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'span-breakdown'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Duration Equivalencies
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('working-rules')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'working-rules'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Business Day Rules
        </button>
      </div>

      {activeTab === 'span-breakdown' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="p-3.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="text-[var(--ink-3)] block text-[10px] uppercase font-bold mb-1">TOTAL HOURS</span>
            <span className="text-xl font-bold text-[var(--ink)]">{(metrics.totalDays * 24).toLocaleString()} hrs</span>
          </div>
          <div className="p-3.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="text-[var(--ink-3)] block text-[10px] uppercase font-bold mb-1">BILLABLE HOURS (8H/DAY)</span>
            <span className="text-xl font-bold text-[#12B76A]">{(metrics.workingDays * 8).toLocaleString()} hrs</span>
          </div>
          <div className="p-3.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="text-[var(--ink-3)] block text-[10px] uppercase font-bold mb-1">PERCENTAGE OF YEAR</span>
            <span className="text-xl font-bold text-[#FFC21A]">{metrics.percentOfYear}%</span>
          </div>
        </div>
      )}

      {activeTab === 'working-rules' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Service Level Agreements (SLAs):</span>
            <p className="text-[var(--ink-2)]">Legal and software development contracts specify delivery in working business days to prevent weekend liabilities.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Inclusive vs Exclusive End Date:</span>
            <p className="text-[var(--ink-2)]">Hotels charge exclusive of checkout day (number of nights), while event rental venues charge inclusive of both start and end dates.</p>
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
          title="The 2026 Calendar Duration & Business Days Guide"
          takeaways={DATE_DIFF_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Accurately calculating the number of days between two dates is essential for project management, legal contracts, interest accrual, and sprint velocity tracking.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Calendar Days vs. Working Business Days</h4>
            <p>
              A project scheduled for 60 calendar days contains approximately 42 working days after subtracting Saturdays and Sundays. Overlooking weekend drop-offs is one of the leading causes of missed software milestones and construction delays.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
