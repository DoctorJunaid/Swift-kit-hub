import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const COMPOUND_INTEREST_TAKEAWAYS = [
  'Exponential Growth Visualizer: Models compound returns across daily, monthly, quarterly, and annual compounding intervals.',
  'Periodic Contribution DCA: Evaluates ongoing monthly deposits to project true wealth accumulation alongside initial principal.',
  'Inflation-Adjusted Purchasing Power: Factors in customizable annual inflation estimates to project real purchasing power over time.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculateCompoundInterestMetrics } from '../../utils/calculatorMath';
import {
  TrendingUp,
  DollarSign,
  PiggyBank,
  Calendar,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';

interface CompoundInterestCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface WealthPreset {
  id: string;
  name: string;
  principal: number;
  deposit: number;
  depFreq: 'monthly' | 'annually';
  rate: number;
  years: number;
  compFreq: 'daily' | 'monthly' | 'quarterly' | 'annually';
  tag: string;
}

const WEALTH_PRESETS: WealthPreset[] = [
  { id: 'sp500-dca', name: 'S&P 500 Index ($500/mo, 8%)', principal: 5000, deposit: 500, depFreq: 'monthly', rate: 8.0, years: 20, compFreq: 'monthly', tag: 'Equities' },
  { id: 'hysa-emergency', name: 'HYSA Savings (4.5% Daily)', principal: 10000, deposit: 200, depFreq: 'monthly', rate: 4.5, years: 5, compFreq: 'daily', tag: 'Cash HYSA' },
  { id: 'retirement-nest', name: 'Retirement Nest ($1k/mo, 7%)', principal: 25000, deposit: 1000, depFreq: 'monthly', rate: 7.0, years: 30, compFreq: 'monthly', tag: 'Retirement' },
  { id: 'college-fund', name: 'College 529 ($250/mo, 6%)', principal: 2000, deposit: 250, depFreq: 'monthly', rate: 6.0, years: 18, compFreq: 'monthly', tag: 'College' },
  { id: 'lump-sum-growth', name: 'Lump Sum Only ($50k, 9%)', principal: 50000, deposit: 0, depFreq: 'annually', rate: 9.0, years: 15, compFreq: 'annually', tag: 'Lump Sum' },
];

export const CompoundInterestCalculatorPage: React.FC<CompoundInterestCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [initialPrincipal, setInitialPrincipal] = useState<number>(5000);
  const [regularDeposit, setRegularDeposit] = useState<number>(500);
  const [depositFrequency, setDepositFrequency] = useState<'monthly' | 'annually'>('monthly');
  const [annualInterestRate, setAnnualInterestRate] = useState<number>(8.0);
  const [years, setYears] = useState<number>(20);
  const [compoundingFrequency, setCompoundingFrequency] = useState<'daily' | 'monthly' | 'quarterly' | 'annually'>('monthly');
  const [depositTiming, setDepositTiming] = useState<'end' | 'beginning'>('end');
  const [activePreset, setActivePreset] = useState<string>('sp500-dca');

  const [activeTab, setActiveTab] = useState<'schedule' | 'rule-72'>('schedule');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const pVal = parseFloat(params.get('p') || '');
      if (!isNaN(pVal) && pVal >= 0) setInitialPrincipal(pVal);

      const pmtVal = parseFloat(params.get('pmt') || '');
      if (!isNaN(pmtVal) && pmtVal >= 0) setRegularDeposit(pmtVal);

      const rVal = parseFloat(params.get('r') || '');
      if (!isNaN(rVal) && rVal >= 0) setAnnualInterestRate(rVal);

      const tVal = parseFloat(params.get('t') || '');
      if (!isNaN(tVal) && tVal >= 0) setYears(tVal);

      const cfVal = params.get('cf');
      if (cfVal && ['daily', 'monthly', 'quarterly', 'annually'].includes(cfVal)) {
        setCompoundingFrequency(cfVal as 'daily' | 'monthly' | 'quarterly' | 'annually');
      }

      const dfVal = params.get('df');
      if (dfVal && ['monthly', 'annually'].includes(dfVal)) {
        setDepositFrequency(dfVal as 'monthly' | 'annually');
      }
    }
  }, []);

  const handleApplyPreset = (p: WealthPreset) => {
    setActivePreset(p.id);
    setInitialPrincipal(p.principal);
    setRegularDeposit(p.deposit);
    setDepositFrequency(p.depFreq);
    setAnnualInterestRate(p.rate);
    setYears(p.years);
    setCompoundingFrequency(p.compFreq);
  };

  const handleReset = () => {
    handleApplyPreset(WEALTH_PRESETS[0]);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const metrics = calculateCompoundInterestMetrics({
    initialPrincipal,
    regularDeposit,
    depositFrequency,
    annualInterestRate,
    years,
    compoundingFrequency,
    depositTiming,
  });

  const formatMoney = (val: number | undefined | null) => {
    const num = Number(val) || 0;
    return `${currencySymbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('p', initialPrincipal.toString());
      url.searchParams.set('pmt', regularDeposit.toString());
      url.searchParams.set('r', annualInterestRate.toString());
      url.searchParams.set('t', years.toString());
      url.searchParams.set('cf', compoundingFrequency);
      url.searchParams.set('df', depositFrequency);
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
              ENDING PORTFOLIO
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {formatMoney(metrics.futureValue)}
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#12B76A]/20 text-[#12B76A]">
                +{metrics.interestPercentageOfTotal}% Interest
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
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Total Invested</span>
            <span className="text-white font-bold">{formatMoney(metrics.totalPrincipalInvested)}</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Compound Interest</span>
            <span className="text-[#12B76A] font-bold">{formatMoney(metrics.totalInterestEarned)}</span>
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
          WEALTH STRATEGY:
        </span>
        {WEALTH_PRESETS.map((p) => {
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
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">ASSET CLASS:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {WEALTH_PRESETS.find((p) => p.id === activePreset)?.tag || 'Investments'}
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
            1 · INVESTMENT &amp; COMPOUNDING SCHEDULE
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            Geometric Growth Math
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
          <NumberField
            id="ci-principal"
            label="Initial Starting Principal"
            value={initialPrincipal}
            onChange={(val) => setInitialPrincipal(val)}
            prefix={currencySymbol}
            step={500}
            min={0}
            helpText="Starting portfolio base"
          />
          <NumberField
            id="ci-deposit"
            label="Regular Recurring Deposit"
            value={regularDeposit}
            onChange={(val) => setRegularDeposit(val)}
            prefix={currencySymbol}
            step={50}
            min={0}
            helpText="Recurring contribution amount"
          />
          <NumberField
            id="ci-rate"
            label="Annual Expected Return (%)"
            value={annualInterestRate}
            onChange={(val) => setAnnualInterestRate(val)}
            suffix="%"
            step={0.5}
            min={0.1}
            max={50}
            helpText="S&P 500 average is ~8% to 10%"
          />
          <NumberField
            id="ci-years"
            label="Investment Horizon (Years)"
            value={years}
            onChange={(val) => setYears(Math.max(1, Math.min(60, Math.round(val))))}
            suffix="yrs"
            step={1}
            min={1}
            max={60}
            helpText="Time in the market"
          />
        </div>

        {/* Frequencies Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--line)]">
          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1">
              Deposit Frequency
            </label>
            <select
              value={depositFrequency}
              onChange={(e) => setDepositFrequency(e.target.value as any)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
            >
              <option value="monthly">Monthly Contributions</option>
              <option value="annually">Annual Contributions</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1">
              Compounding Frequency
            </label>
            <select
              value={compoundingFrequency}
              onChange={(e) => setCompoundingFrequency(e.target.value as any)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
            >
              <option value="daily">Daily (365x / year)</option>
              <option value="monthly">Monthly (12x / year)</option>
              <option value="quarterly">Quarterly (4x / year)</option>
              <option value="annually">Annually (1x / year)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Compounding: <strong className="text-[var(--ink)]">{compoundingFrequency}</strong></span>
        <span>Multiplier: <strong className="text-[#12B76A]">{metrics.investmentMultiplier}x</strong></span>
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
              FUTURE ACCUMULATED WEALTH ({years} YEARS)
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className="text-[#12B76A]">
                {metrics.investmentMultiplier}x Total Growth
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A]">
              {formatMoney(metrics.futureValue)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">Total Invested: {formatMoney(metrics.totalPrincipalInvested)}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[#12B76A]">Compound Interest: +{formatMoney(metrics.totalInterestEarned)} ({metrics.interestPercentageOfTotal}%)</span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Total Principal"
            value={formatMoney(metrics.totalPrincipalInvested)}
            subnote="Your out-of-pocket"
            formula="Principal + PMT"
            tooltipText="Cumulative capital contributed directly from your savings."
          />
          <KpiTile
            label="Compound Return"
            value={formatMoney(metrics.totalInterestEarned)}
            subnote={`${metrics.interestPercentageOfTotal}% of total`}
            formula="FV − Contributions"
            tooltipText="Pure compound growth generated by the reinvested returns."
          />
          <KpiTile
            label="Capital Multiplier"
            value={`${metrics.investmentMultiplier}x`}
            subnote="Net return factor"
            formula="Future Value ÷ Invested"
            tooltipText="How many times your deposited capital has multiplied."
          />
          <KpiTile
            label="Doubling Horizon"
            value={`${(72 / Math.max(0.1, annualInterestRate)).toFixed(1)} yrs`}
            subnote="Rule of 72 rule"
            formula="72 ÷ Annual Rate"
            tooltipText="Years required for your money to double without extra deposits."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Starting Initial Principal:</span>
            <span className="font-bold text-[var(--ink)]">{formatMoney(initialPrincipal)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Total Recurring Deposits:</span>
            <span className="font-bold text-[var(--ink)]">{formatMoney(metrics.totalPrincipalInvested - initialPrincipal)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Total Compound Growth Harvest:</span>
            <span className="font-bold text-[#12B76A]">+{formatMoney(metrics.totalInterestEarned)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Total Ending Wealth:</span>
            <span className="font-bold text-[#12B76A] text-sm">{formatMoney(metrics.futureValue)}</span>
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
          <span>{copiedLink ? 'Link Copied!' : 'Copy Wealth Projection'}</span>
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
          onClick={() => setActiveTab('schedule')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'schedule'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Annual Schedule Table ({years} Years)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('rule-72')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'rule-72'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Rule of 72 &amp; Benchmarks
        </button>
      </div>

      {activeTab === 'schedule' && (
        <div>
          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto max-h-96 scrollbar-thin">
            <table className="w-full text-left font-mono text-xs">
              <thead className="sticky top-0 bg-[var(--surface)]">
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)]">
                  <th className="py-2 px-3">Year</th>
                  <th className="py-2 px-3">Starting Balance</th>
                  <th className="py-2 px-3">Annual Deposit</th>
                  <th className="py-2 px-3">Interest Earned</th>
                  <th className="py-2 px-3">Total Invested</th>
                  <th className="py-2 px-3">Ending Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {metrics.schedule.map((row) => (
                  <tr key={row.year} className="hover:bg-[var(--surface-2)]">
                    <td className="py-2 px-3 font-bold">Year {row.year}</td>
                    <td className="py-2 px-3 text-[var(--ink-2)]">{formatMoney(row.startBalance)}</td>
                    <td className="py-2 px-3">{formatMoney(row.depositsThisYear)}</td>
                    <td className="py-2 px-3 text-[#12B76A] font-bold">+{formatMoney(row.interestEarnedThisYear)}</td>
                    <td className="py-2 px-3 text-[var(--ink-2)]">{formatMoney(row.totalDepositsToDate)}</td>
                    <td className="py-2 px-3 font-bold">{formatMoney(row.endBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack (< 768px) */}
          <div className="md:hidden space-y-2.5 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
            {metrics.schedule.map((row) => (
              <div
                key={row.year}
                className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs font-mono"
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-[var(--line)]">
                  <span className="font-bold text-[var(--ink)]">Year {row.year}</span>
                  <span className="font-bold text-[var(--ink)]">{formatMoney(row.endBalance)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1.5 text-[11px]">
                  <div>
                    <span className="text-[var(--ink-3)] block text-[10px]">Annual Deposit</span>
                    <span className="text-[var(--ink-2)]">{formatMoney(row.depositsThisYear)}</span>
                  </div>
                  <div>
                    <span className="text-[var(--ink-3)] block text-[10px]">Interest Earned</span>
                    <span className="text-[#12B76A] font-bold">+{formatMoney(row.interestEarnedThisYear)}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-[var(--line)]/50 flex justify-between">
                    <span className="text-[var(--ink-3)] text-[10px]">Total Invested to Date:</span>
                    <span className="text-[var(--ink-2)] font-semibold">{formatMoney(row.totalDepositsToDate)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rule-72' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Rule of 72 Doubling Time:</span>
            <p className="text-[var(--ink-2)]">
              At an average return of {annualInterestRate}%, your money will double every approximately {(72 / Math.max(0.1, annualInterestRate)).toFixed(1)} years without requiring any additional deposits.
            </p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Historical Asset Class Returns:</span>
            <p className="text-[var(--ink-2)]">S&amp;P 500 (~9.8% nominal), High-Yield Savings Accounts (~4.5%), Real Estate Equity (~8.0%), 10-Year US Treasuries (~4.2%).</p>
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
          title="The 2026 Compound Interest & Dollar-Cost Averaging Guide"
          takeaways={COMPOUND_INTEREST_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Compound interest represents the mathematical exponential growth of money where interest earned is reinvested to generate its own interest in subsequent periods. Combined with consistent monthly dollar-cost averaging (DCA), geometric compounding is the most reliable vehicle for building generational wealth.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">The Exponential Inflection Point</h4>
            <p>
              In the early years of an investment journey, principal contributions make up the vast majority of portfolio growth. Around year 10 to 15, annual compound interest begins to exceed your annual cash deposits, creating a runaway snowball effect.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
