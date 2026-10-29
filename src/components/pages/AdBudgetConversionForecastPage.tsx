import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const AD_BUDGET_TAKEAWAYS = [
  'Full-Funnel Ad Budget Forecasting: Projects required impressions, traffic clicks, orders, and revenue to reach milestone targets.',
  'Multi-Scenario Stress Testing: Models conservative, base-case, and aggressive conversion rate assumptions before deploying capital.',
  'Unit Contribution Verification: Confirms that scaling ad spend generates incremental net cash contribution rather than scaling losses.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  TrendingUp,
  Target,
  BarChart3,
  Copy,
  Check,
  Download,
  ChevronDown,
  ChevronUp,
  Percent,
  DollarSign,
  Users,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';

interface AdBudgetConversionForecastPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface BudgetPreset {
  id: string;
  name: string;
  channel: string;
  budget: number;
  cpm: number;
  ctr: number;
  cvr: number;
  aov: number;
  margin: number;
  agencyFee: number;
}

const BUDGET_PRESETS: BudgetPreset[] = [
  {
    id: 'dtc-growth',
    name: 'DTC Scaling ($10k/mo)',
    channel: 'Meta & Google Mix',
    budget: 10000,
    cpm: 22.0,
    ctr: 1.85,
    cvr: 2.20,
    aov: 75,
    margin: 65,
    agencyFee: 1500,
  },
  {
    id: 'aggressive-scale',
    name: 'Aggressive Scale ($25k/mo)',
    channel: 'Omnichannel Paid Media',
    budget: 25000,
    cpm: 26.5,
    ctr: 1.70,
    cvr: 2.05,
    aov: 88,
    margin: 68,
    agencyFee: 3000,
  },
  {
    id: 'google-pmax',
    name: 'Google PMax ($5k/mo)',
    channel: 'High-Intent Search & Shopping',
    budget: 5000,
    cpm: 42.0,
    ctr: 2.80,
    cvr: 3.40,
    aov: 95,
    margin: 60,
    agencyFee: 1000,
  },
  {
    id: 'tiktok-viral',
    name: 'TikTok Video ($7.5k/mo)',
    channel: 'In-Feed & Spark Ads',
    budget: 7500,
    cpm: 14.5,
    ctr: 1.95,
    cvr: 1.80,
    aov: 52,
    margin: 70,
    agencyFee: 1200,
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap ($2k/mo)',
    channel: 'Early Testing Sandbox',
    budget: 2000,
    cpm: 18.0,
    ctr: 1.65,
    cvr: 2.40,
    aov: 65,
    margin: 65,
    agencyFee: 0,
  },
];

export const AdBudgetConversionForecastPage: React.FC<AdBudgetConversionForecastPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [mode, setMode] = useState<'unit-order' | 'total-campaign'>('unit-order'); // unit-order = Spend to Revenue, total-campaign = Goal to Spend
  const [activePreset, setActivePreset] = useState<string>('dtc-growth');

  // Media Planner Inputs
  const [monthlyBudget, setMonthlyBudget] = useState<number>(10000);
  const [cpm, setCpm] = useState<number>(22.0);
  const [ctr, setCtr] = useState<number>(1.85);
  const [cvr, setCvr] = useState<number>(2.20);
  const [aov, setAov] = useState<number>(75);
  const [grossMarginPercent, setGrossMarginPercent] = useState<number>(65);
  const [fixedAgencyFee, setFixedAgencyFee] = useState<number>(1500);

  // Secondary UI state
  const [activeTab, setActiveTab] = useState<'funnel' | 'pacing' | 'matrix' | 'channels'>('funnel');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const budgetVal = parseFloat(params.get('budget') || '');
      if (!isNaN(budgetVal) && budgetVal >= 0) setMonthlyBudget(budgetVal);

      const cpmVal = parseFloat(params.get('cpm') || '');
      if (!isNaN(cpmVal) && cpmVal >= 0) setCpm(cpmVal);

      const ctrVal = parseFloat(params.get('ctr') || '');
      if (!isNaN(ctrVal) && ctrVal >= 0) setCtr(ctrVal);

      const cvrVal = parseFloat(params.get('cvr') || '');
      if (!isNaN(cvrVal) && cvrVal >= 0) setCvr(cvrVal);

      const aovVal = parseFloat(params.get('aov') || '');
      if (!isNaN(aovVal) && aovVal >= 0) setAov(aovVal);
    }
  }, []);

  const handleApplyPreset = (preset: BudgetPreset) => {
    setActivePreset(preset.id);
    setMonthlyBudget(preset.budget);
    setCpm(preset.cpm);
    setCtr(preset.ctr);
    setCvr(preset.cvr);
    setAov(preset.aov);
    setGrossMarginPercent(preset.margin);
    setFixedAgencyFee(preset.agencyFee);
  };

  const handleReset = () => {
    handleApplyPreset(BUDGET_PRESETS[0]);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Funnel & Revenue Math
  const safeBudget = Math.max(10, monthlyBudget);
  const safeCpm = Math.max(0.5, cpm);
  const safeCtr = Math.max(0.01, ctr) / 100;
  const safeCvr = Math.max(0.01, cvr) / 100;
  const safeAov = Math.max(1, aov);
  const safeMargin = Math.max(1, grossMarginPercent) / 100;

  // 1. Full Funnel Cascade
  const impressions = Math.round((safeBudget / safeCpm) * 1000);
  const clicks = Math.round(impressions * safeCtr);
  const cpc = clicks > 0 ? safeBudget / clicks : 0;
  const orders = Math.round(clicks * safeCvr);
  const safeOrders = Math.max(1, orders);
  const cpa = safeBudget / safeOrders;

  // 2. Revenue & Margins
  const grossRevenue = orders * safeAov;
  const grossProfit = grossRevenue * safeMargin;
  const totalCosts = safeBudget + fixedAgencyFee + (grossRevenue * (1 - safeMargin));
  const netOperatingProfit = grossProfit - safeBudget - fixedAgencyFee;
  const netMarginPercent = grossRevenue > 0 ? (netOperatingProfit / grossRevenue) * 100 : 0;

  // 3. Multipliers
  const roas = safeBudget > 0 ? grossRevenue / safeBudget : 0;
  const poas = safeBudget > 0 ? grossProfit / safeBudget : 0;
  const breakEvenRoas = safeMargin > 0 ? 1 / safeMargin : null;
  const breakEvenOrders = Math.ceil((safeBudget + fixedAgencyFee) / (safeAov * safeMargin));

  const isLoss = netOperatingProfit < -0.05;
  const isBreakEven = Math.abs(netOperatingProfit) <= 0.05;
  const profitColor = isLoss ? 'text-[#F04438]' : isBreakEven ? 'text-[#FFC21A]' : 'text-[#12B76A]';
  const statusText = isLoss ? 'Loss' : isBreakEven ? 'Break-Even' : 'Profitable';

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('budget', monthlyBudget.toString());
    url.searchParams.set('cpm', cpm.toString());
    url.searchParams.set('ctr', ctr.toString());
    url.searchParams.set('cvr', cvr.toString());
    url.searchParams.set('aov', aov.toString());
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyBrief = () => {
    const brief = [
      `AD BUDGET & CONVERSION FORECAST:`,
      `• Monthly Ad Spend: ${formatCurrency(monthlyBudget)} ($${(monthlyBudget / 30.4).toFixed(0)}/day)`,
      `• Estimated Impressions: ${impressions.toLocaleString()} (${formatCurrency(cpm)} CPM)`,
      `• Forecasted Traffic: ${clicks.toLocaleString()} Clicks (${formatCurrency(cpc)} CPC)`,
      `• Projected Orders: ${orders.toLocaleString()} (${cvr.toFixed(2)}% Store CVR)`,
      `• Blended CPA: ${formatCurrency(cpa)}`,
      `• Projected Gross Revenue: ${formatCurrency(grossRevenue)} (AOV: ${formatCurrency(aov)})`,
      `• Projected Net Cash Profit: ${formatCurrency(netOperatingProfit)} (${netMarginPercent.toFixed(1)}% margin)`,
      `• Forecasted ROAS: ${roas.toFixed(2)}x (Break-Even Floor: ${breakEvenRoas?.toFixed(2) || 'N/A'}x)`,
      `• True POAS: ${poas.toFixed(2)}x`
    ].join('\n');
    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = [
      ['Metric', 'Forecast Value'],
      ['Monthly Media Budget', monthlyBudget.toFixed(2)],
      ['Average CPM', cpm.toFixed(2)],
      ['Forecasted Impressions', impressions.toString()],
      ['Click-Through Rate (CTR %)', ctr.toFixed(2)],
      ['Forecasted Clicks', clicks.toString()],
      ['Cost Per Click (CPC)', cpc.toFixed(2)],
      ['Store Conversion Rate (CVR %)', cvr.toFixed(2)],
      ['Forecasted Orders', orders.toString()],
      ['Cost Per Acquisition (CPA)', cpa.toFixed(2)],
      ['Average Order Value (AOV)', aov.toFixed(2)],
      ['Gross Projected Revenue', grossRevenue.toFixed(2)],
      ['Product Gross Margin %', `${grossMarginPercent.toFixed(1)}%`],
      ['Fixed Agency/Tool Overhead', fixedAgencyFee.toFixed(2)],
      ['Net Operating Income', netOperatingProfit.toFixed(2)],
      ['Net Margin %', `${netMarginPercent.toFixed(2)}%`],
      ['Projected ROAS', `${roas.toFixed(2)}x`],
      ['Projected POAS', `${poas.toFixed(2)}x`]
    ].map((r) => r.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ad_budget_forecast_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Sticky HUD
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
              PROJECTED REVENUE
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
                {formatCurrency(grossRevenue)}
              </span>
              <span className={`font-mono text-[11px] font-bold uppercase tracking-wider ${profitColor}`}>
                {statusText}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-right shrink-0">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
            <span>
              ROAS <strong className="text-white font-bold">{roas.toFixed(2)}x</strong>
            </span>
            <span className="text-[10px] text-white/60">
              NET <strong className={netOperatingProfit >= 0 ? 'text-[#12B76A] font-bold' : 'text-[#F04438] font-bold'}>
                {netOperatingProfit >= 0 ? '+' : ''}{formatCurrency(netOperatingProfit)}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsHudExpanded(!isHudExpanded)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FFC21A] hover:text-[#14120A] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Toggle mobile KPI sheet"
          >
            {isHudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isHudExpanded && (
        <div className="p-3 bg-[#18181B] border-t border-white/10 grid grid-cols-2 gap-2 text-left animate-in slide-in-from-top-2 duration-150">
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Forecasted Orders</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{orders.toLocaleString()}</span>
            <span className="font-mono text-[10px] text-white/60">CPA: {formatCurrency(cpa)}</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">True POAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{poas.toFixed(2)}x</span>
            <span className="font-mono text-[10px] text-white/60">Gross Margin ÷ Spend</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Daily Budget</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrency(monthlyBudget / 30.4)}</span>
            <span className="font-mono text-[10px] text-white/60">30-day pacing</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">BE ROAS Floor</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{breakEvenRoas?.toFixed(2) || 'N/A'}x</span>
            <span className="font-mono text-[10px] text-white/60">Survival threshold</span>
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
          BUDGET PRESET:
        </span>
        {BUDGET_PRESETS.map((p) => {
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
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">STRATEGY:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {BUDGET_PRESETS.find((p) => p.id === activePreset)?.channel || 'DTC Media'}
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
            1 · MONTHLY BUDGET &amp; FUNNEL CONVERSION RATES
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            {mode === 'unit-order' ? 'Spend to Revenue' : 'Goal to Budget'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id="plan-budget"
            label="Monthly Paid Ad Budget"
            value={monthlyBudget}
            onChange={(val) => setMonthlyBudget(val)}
            prefix={currencySymbol}
            step={500}
            min={100}
            helpText="Total media spend planned across channels"
          />
          <NumberField
            id="plan-cpm"
            label="Blended CPM (Cost/1k Views)"
            value={cpm}
            onChange={(val) => setCpm(val)}
            prefix={currencySymbol}
            step={1}
            min={1}
            helpText="Weighted average cost per 1,000 views"
          />
          <NumberField
            id="plan-ctr"
            label="Outbound CTR (%)"
            value={ctr}
            onChange={(val) => setCtr(val)}
            suffix="%"
            step={0.1}
            min={0.1}
            max={20}
            helpText="Click-through rate to landing page"
          />
          <NumberField
            id="plan-cvr"
            label="Store Conversion Rate (%)"
            value={cvr}
            onChange={(val) => setCvr(val)}
            suffix="%"
            step={0.1}
            min={0.1}
            max={30}
            helpText="Percentage of visitors who purchase"
          />
          <NumberField
            id="plan-aov"
            label="Average Order Value (AOV)"
            value={aov}
            onChange={(val) => setAov(val)}
            prefix={currencySymbol}
            step={5}
            min={5}
            helpText="Average cart revenue per order"
          />
          <NumberField
            id="plan-margin"
            label="Gross Product Margin (%)"
            value={grossMarginPercent}
            onChange={(val) => setGrossMarginPercent(val)}
            suffix="%"
            step={1}
            min={1}
            max={99}
            helpText="Gross margin before advertising spend"
          />
          <NumberField
            id="plan-agency"
            label="Fixed Agency / SaaS Retainer"
            value={fixedAgencyFee}
            onChange={(val) => setFixedAgencyFee(val)}
            prefix={currencySymbol}
            step={250}
            min={0}
            helpText="Monthly agency retainer & marketing software"
          />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>Active Model: <strong className="text-[var(--ink)]">{BUDGET_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}</strong></span>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          Reset Preset
        </button>
      </div>
    </div>
  );

  // Results Panel
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              PROJECTED MONTHLY REVENUE
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{statusText}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}>
              {formatCurrency(grossRevenue)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{roas.toFixed(2)}x Projected ROAS</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{orders.toLocaleString()} Orders ({formatCurrency(cpa)} CPA)</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${netOperatingProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {netOperatingProfit >= 0 ? `${formatCurrency(netOperatingProfit)} Net Cash` : `${formatCurrency(Math.abs(netOperatingProfit))} Deficit`}
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Forecasted Orders"
            value={orders.toLocaleString()}
            subnote={`${(orders / 30.4).toFixed(1)} orders/day`}
            formula="Clicks × Store CVR %"
            tooltipText="Estimated customer transactions generated over the 30-day forecast."
          />
          <KpiTile
            label="Forecasted Traffic"
            value={clicks.toLocaleString()}
            subnote={`${formatCurrency(cpc)} per click`}
            formula="Impressions × CTR %"
            tooltipText="Total qualified visitors delivered to store catalog."
          />
          <KpiTile
            label="True POAS"
            value={`${poas.toFixed(2)}x`}
            subnote="Profit On Ad Spend"
            formula="Gross Margin ÷ Media Spend"
            tooltipText="Ratio of gross profit generated relative to media advertising cost."
          />
          <KpiTile
            label="Break-Even ROAS"
            value={breakEvenRoas !== null ? `${breakEvenRoas.toFixed(2)}x` : 'N/A'}
            subnote={`${breakEvenOrders} orders to BE`}
            formula="1 ÷ Gross Margin %"
            tooltipText="Minimum blended ROAS required to cover all media and retainer costs."
          />
        </div>

        {/* Breakdown Ledger */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Projected Gross Revenue ({orders} orders × {formatCurrency(aov)}):</span>
            <span className="font-bold text-[var(--ink)]">{formatCurrency(grossRevenue)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Product COGS &amp; Delivery ({(100 - grossMarginPercent).toFixed(1)}%):</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(grossRevenue * (1 - safeMargin))}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Paid Media Advertising Spend:</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(monthlyBudget)}</span>
          </div>
          {fixedAgencyFee > 0 && (
            <div className="flex justify-between items-center text-[var(--ink-2)]">
              <span>Agency Retainer / Tools:</span>
              <span className="font-bold text-[var(--ink)]">−{formatCurrency(fixedAgencyFee)}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-1.5 border-t border-[var(--line)] text-sm font-bold">
            <span className="text-[var(--ink)]">Net Operating Cash:</span>
            <span className={netOperatingProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}>
              {formatCurrency(netOperatingProfit)} ({netMarginPercent.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Primary Actions Row */}
      <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleCopyBrief}
          className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-[#111113] hover:bg-[#FFC21A] text-[#FFC21A] hover:text-[#14120A] border border-[#111113] hover:border-[#E5CE52] font-mono text-xs font-bold transition-all cursor-pointer shadow-xs"
        >
          {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedBrief ? 'Forecast Copied!' : 'Copy Media Forecast'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink-2)] font-mono text-xs font-semibold transition-all cursor-pointer shadow-2xs"
          title="Download CSV audit data"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CSV</span>
        </button>
      </div>
    </div>
  );

  // Analysis Tabs
  const analysisTabs = (
    <section className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card overflow-hidden text-left">
      <div className="flex items-center gap-1 p-2 sm:p-3 border-b border-[var(--line)] overflow-x-auto bg-[var(--surface-2)]">
        {[
          { id: 'funnel', label: 'Funnel Cascade', icon: Layers },
          { id: 'pacing', label: '30-Day Daily Pacing', icon: Calendar },
          { id: 'matrix', label: 'Budget Scaling Grid', icon: BarChart3 },
          { id: 'channels', label: 'Channel Allocation', icon: Building2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full font-mono text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-6">
        {activeTab === 'funnel' && (
          <div className="space-y-4 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              Funnel Conversion Cascade: From Media Impression to Revenue
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">1. Impressions</span>
                <div className="text-xl font-bold text-[var(--ink)]">{impressions.toLocaleString()}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">{formatCurrency(cpm)} CPM</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">2. Traffic ({ctr.toFixed(1)}% CTR)</span>
                <div className="text-xl font-bold text-[var(--ink)]">{clicks.toLocaleString()} Clicks</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">{formatCurrency(cpc)} CPC</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">3. Orders ({cvr.toFixed(1)}% CVR)</span>
                <div className="text-xl font-bold text-[var(--ink)]">{orders.toLocaleString()} Purchases</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">{formatCurrency(cpa)} CPA</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">4. Gross Receipts</span>
                <div className="text-xl font-bold text-[#12B76A]">{formatCurrency(grossRevenue)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">{roas.toFixed(2)}x ROAS</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pacing' && (
          <div className="space-y-4 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              30-Day Daily Media Pacing Run-Rate
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Daily Budget Target</span>
                <div className="text-xl font-bold text-[var(--ink)]">{formatCurrency(monthlyBudget / 30.4)} / day</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">Recommended daily campaign cap</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Daily Order Target</span>
                <div className="text-xl font-bold text-[var(--ink)]">{(orders / 30.4).toFixed(1)} orders / day</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">Expected daily sales velocity</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Daily Revenue Pacing</span>
                <div className="text-xl font-bold text-[#12B76A]">{formatCurrency(grossRevenue / 30.4)} / day</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">Pacing toward {formatCurrency(grossRevenue)}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'matrix' && (
          <div className="space-y-3 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              Spend Sensitivity Grid: How Budget Scaling Changes Net Profit &amp; ROAS
            </h4>
            <div className="overflow-x-auto border border-[var(--line)] rounded-[16px]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--surface-2)] text-[var(--ink-2)] border-b border-[var(--line)]">
                  <tr>
                    <th className="py-2.5 px-3">Monthly Budget</th>
                    <th className="py-2.5 px-3">Daily Spend</th>
                    <th className="py-2.5 px-3">Forecasted Orders</th>
                    <th className="py-2.5 px-3">Gross Revenue</th>
                    <th className="py-2.5 px-3 text-right">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                  {[2500, 5000, 10000, 20000, 50000].map((b) => {
                    const simClicks = Math.round(((b / cpm) * 1000) * (ctr / 100));
                    const simOrders = Math.round(simClicks * (cvr / 100));
                    const simRev = simOrders * aov;
                    const simNet = (simRev * (grossMarginPercent / 100)) - b - fixedAgencyFee;
                    return (
                      <tr key={b} className={b === monthlyBudget ? 'bg-[#FFC21A]/10 font-bold' : ''}>
                        <td className="py-2.5 px-3">{formatCurrency(b)}</td>
                        <td className="py-2.5 px-3">{formatCurrency(b / 30.4)}</td>
                        <td className="py-2.5 px-3">{simOrders.toLocaleString()}</td>
                        <td className="py-2.5 px-3">{formatCurrency(simRev)}</td>
                        <td className={`py-2.5 px-3 text-right tabular-nums font-bold ${simNet >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                          {formatCurrency(simNet)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'channels' && (
          <div className="space-y-3 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              Recommended Channel Split for {formatCurrency(monthlyBudget)} Budget
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[#FFC21A] uppercase font-bold block mb-1">Meta Ads (60%)</span>
                <div className="text-lg font-bold text-[var(--ink)]">{formatCurrency(monthlyBudget * 0.60)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">Prospecting &amp; dynamic retargeting</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[#FFC21A] uppercase font-bold block mb-1">Google PMax &amp; Search (25%)</span>
                <div className="text-lg font-bold text-[var(--ink)]">{formatCurrency(monthlyBudget * 0.25)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">High-intent brand &amp; product searches</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[#FFC21A] uppercase font-bold block mb-1">TikTok / Creative Testing (15%)</span>
                <div className="text-lg font-bold text-[var(--ink)]">{formatCurrency(monthlyBudget * 0.15)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">Top-funnel UGC &amp; concept sandbox</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode={mode}
      modeLabels={{ unit: 'Spend to Revenue', campaign: 'Goal to Budget' }}
      onModeChange={(m) => setMode(m)}
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The 2026 Paid Media Budgeting & Funnel Conversion Guide"
          takeaways={AD_BUDGET_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The Full-Funnel Mathematical Cascade</h3>
              <p>
                Financial projections fail when media buyers forecast revenue directly from spend without interlocking the intermediary funnel stages. 
                Every dollar spent converts to sales through a deterministic four-tier cascade:
              </p>
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2 space-y-1">
                <div>• Impressions = (Monthly Ad Spend ÷ CPM) × 1,000</div>
                <div>• Traffic (Clicks) = Impressions × (CTR % ÷ 100) = Ad Spend ÷ CPC</div>
                <div>• Store Orders = Clicks × (Store CVR % ÷ 100) = Ad Spend ÷ CPA</div>
                <div>• Gross Projected Revenue = Orders × Average Order Value (AOV)</div>
                <div>• True POAS = Gross Profit Dollars ÷ Ad Spend</div>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Controlling the High-Sensitivity Multipliers</h3>
              <p>
                Because conversion cascades compound multiplicatively, a minor 10% lift in CTR coupled with a 10% improvement in store CVR produces a <strong>21% increase in revenue</strong> from the exact same media ad spend. 
                Focusing purely on buying cheaper traffic (lower CPM) yields diminishing returns compared to improving on-page landing page conversion rate.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. Account for Fixed Agency Retainers &amp; Software Drag</h3>
              <p>
                Media efficiency (ROAS) calculates platform return, but operating viability requires absorbing fixed retainers. 
                If your business generates $4,000 in gross profit on $2,500 spend (a 1.60x POAS) but pays $2,000/mo in agency management fees, your company operates at a net cash loss of -$500/month. 
                Always include monthly fixed marketing overhead in your forecast.
              </p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
