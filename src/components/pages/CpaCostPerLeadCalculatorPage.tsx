import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const CPA_CPL_TAKEAWAYS = [
  'Lead Generation Unit Economics: Translates click volume and landing page conversion rates into exact Cost Per Lead (CPL).',
  'Pipeline Win-Rate Alignment: Connects marketing qualified leads to sales close rates to compute maximum allowable lead costs.',
  'Payback Period Analysis: Ensures lead acquisition spending remains cash-positive before customer lifetime value (LTV) fully matures.',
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
  Briefcase,
  Layers,
  ArrowRight
} from 'lucide-react';

interface CpaCostPerLeadCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface LeadPreset {
  id: string;
  name: string;
  industry: string;
  adSpend: number;
  leads: number;
  closeRate: number;
  dealValue: number;
  cogs: number;
  targetMargin: number;
}

const LEAD_PRESETS: LeadPreset[] = [
  {
    id: 'b2b-saas',
    name: 'B2B SaaS ($3.5k LTV)',
    industry: 'Enterprise Software',
    adSpend: 5000,
    leads: 85,
    closeRate: 8.5,
    dealValue: 3500,
    cogs: 450,
    targetMargin: 35,
  },
  {
    id: 'real-estate',
    name: 'Real Estate / Agent',
    industry: 'Property Services',
    adSpend: 2500,
    leads: 65,
    closeRate: 3.5,
    dealValue: 6000,
    cogs: 800,
    targetMargin: 40,
  },
  {
    id: 'local-services',
    name: 'Dental / Clinic',
    industry: 'Healthcare / Local',
    adSpend: 1500,
    leads: 50,
    closeRate: 24.0,
    dealValue: 850,
    cogs: 180,
    targetMargin: 30,
  },
  {
    id: 'webinar-info',
    name: 'Webinar / Coaching',
    industry: 'High-Ticket Info',
    adSpend: 3000,
    leads: 220,
    closeRate: 5.5,
    dealValue: 1497,
    cogs: 120,
    targetMargin: 50,
  },
  {
    id: 'agency-services',
    name: 'Marketing Agency',
    industry: 'Client Retainers',
    adSpend: 2000,
    leads: 45,
    closeRate: 11.0,
    dealValue: 2500,
    cogs: 600,
    targetMargin: 35,
  },
];

export const CpaCostPerLeadCalculatorPage: React.FC<CpaCostPerLeadCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [mode, setMode] = useState<'unit-order' | 'total-campaign'>('unit-order'); // unit-order = Lead Funnel, total-campaign = Target Ceiling
  const [activePreset, setActivePreset] = useState<string>('b2b-saas');

  // Lead Funnel Inputs
  const [adSpend, setAdSpend] = useState<number>(5000);
  const [leads, setLeads] = useState<number>(85);
  const [closeRate, setCloseRate] = useState<number>(8.5); // % of leads that become paying customers
  const [dealValue, setDealValue] = useState<number>(3500); // Front-end deal or Customer LTV
  const [cogsPerCustomer, setCogsPerCustomer] = useState<number>(450); // Direct service delivery/COGS
  const [targetMargin, setTargetMargin] = useState<number>(35.0); // Required net margin goal %

  // Secondary Controls
  const [activeTab, setActiveTab] = useState<'funnel' | 'matrix' | 'benchmarks' | 'scale' | 'reverse'>('funnel');
  const [reverseTargetCac, setReverseTargetCac] = useState<number>(500);
  const [reverseMqlRate, setReverseMqlRate] = useState<number>(50);
  const [reverseSqlCloseRate, setReverseSqlCloseRate] = useState<number>(20);
  const [reverseCpc, setReverseCpc] = useState<number>(3.50);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const spendVal = parseFloat(params.get('spend') || '');
      if (!isNaN(spendVal) && spendVal >= 0) setAdSpend(spendVal);

      const leadsVal = parseFloat(params.get('leads') || '');
      if (!isNaN(leadsVal) && leadsVal >= 0) setLeads(leadsVal);

      const closeVal = parseFloat(params.get('close') || '');
      if (!isNaN(closeVal) && closeVal >= 0) setCloseRate(closeVal);

      const dealVal = parseFloat(params.get('deal') || '');
      if (!isNaN(dealVal) && dealVal >= 0) setDealValue(dealVal);

      const cogsVal = parseFloat(params.get('cogs') || '');
      if (!isNaN(cogsVal) && cogsVal >= 0) setCogsPerCustomer(cogsVal);

      const marginVal = parseFloat(params.get('margin') || '');
      if (!isNaN(marginVal) && marginVal >= 0) setTargetMargin(marginVal);
    }
  }, []);

  const handleApplyPreset = (preset: LeadPreset) => {
    setActivePreset(preset.id);
    setAdSpend(preset.adSpend);
    setLeads(preset.leads);
    setCloseRate(preset.closeRate);
    setDealValue(preset.dealValue);
    setCogsPerCustomer(preset.cogs);
    setTargetMargin(preset.targetMargin);
  };

  const handleReset = () => {
    handleApplyPreset(LEAD_PRESETS[0]);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Calculations
  const safeLeads = Math.max(1, leads);
  const safeCloseRate = Math.max(0.1, closeRate) / 100;
  const safeDealValue = Math.max(1, dealValue);

  // 1. Core Lead Economics
  const cpl = adSpend / safeLeads; // Cost Per Lead
  const closedCustomers = (leads * closeRate) / 100;
  const safeCustomers = Math.max(0.01, closedCustomers);
  const cpa = adSpend / safeCustomers; // Cost Per Acquisition

  // 2. Unit & Total Revenue / Margins
  const grossRevenue = closedCustomers * safeDealValue;
  const totalCogs = closedCustomers * cogsPerCustomer;
  const grossProfitBeforeAds = grossRevenue - totalCogs;
  const unitContributionBeforeAds = safeDealValue - cogsPerCustomer;

  // 3. Max Allowable Ceilings
  const breakEvenCpa = unitContributionBeforeAds; // Max CPA before loss
  const breakEvenCpl = breakEvenCpa * safeCloseRate; // Max CPL before loss
  const targetAllowableCpa = Math.max(0, unitContributionBeforeAds - (safeDealValue * (targetMargin / 100)));
  const targetAllowableCpl = targetAllowableCpa * safeCloseRate;

  // 4. Net Cash Profit & Returns
  const netProfit = grossProfitBeforeAds - adSpend;
  const netMarginPercent = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;
  const roas = adSpend > 0 ? grossRevenue / adSpend : 0;
  const breakEvenRoas = unitContributionBeforeAds > 0 ? safeDealValue / unitContributionBeforeAds : null;

  // 5. Funnel Reverse-Engineering Mode Metrics
  const reverseCombinedConversionRate = (reverseMqlRate / 100) * (reverseSqlCloseRate / 100);
  const reverseMaxAllowableCpl = reverseTargetCac * reverseCombinedConversionRate;
  const reverseRequiredCvr = reverseMaxAllowableCpl > 0 ? (reverseCpc / reverseMaxAllowableCpl) * 100 : 0;

  const isLoss = netProfit < -0.05;
  const isBreakEven = Math.abs(netProfit) <= 0.05;
  const profitColor = isLoss ? 'text-[#F04438]' : isBreakEven ? 'text-[#FFC21A]' : 'text-[#12B76A]';
  const statusText = isLoss ? 'Loss' : isBreakEven ? 'Break-Even' : 'Profitable';

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('spend', adSpend.toString());
    url.searchParams.set('leads', leads.toString());
    url.searchParams.set('close', closeRate.toString());
    url.searchParams.set('deal', dealValue.toString());
    url.searchParams.set('cogs', cogsPerCustomer.toString());
    url.searchParams.set('margin', targetMargin.toString());
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyBrief = () => {
    const brief = [
      `CPA & COST-PER-LEAD AUDIT BRIEF:`,
      `• Ad Spend: ${formatCurrency(adSpend)}`,
      `• Leads Generated: ${leads.toLocaleString()} (Cost Per Lead: ${formatCurrency(cpl)})`,
      `• Sales Close Rate: ${closeRate.toFixed(1)}% ➔ Closed Customers: ${closedCustomers.toFixed(1)}`,
      `• Realized CPA: ${formatCurrency(cpa)}`,
      `• Customer Deal Value (LTV): ${formatCurrency(dealValue)}`,
      `• Max Allowable CPL Floor: ${formatCurrency(breakEvenCpl)}`,
      `• Target Allowable CPL (${targetMargin}%): ${formatCurrency(targetAllowableCpl)}`,
      `• Gross Pipeline Revenue: ${formatCurrency(grossRevenue)}`,
      `• Net Cash Profit: ${formatCurrency(netProfit)} (${netMarginPercent.toFixed(1)}% margin)`,
      `• Pipeline ROAS: ${roas.toFixed(2)}x (Break-Even Floor: ${breakEvenRoas?.toFixed(2) || 'N/A'}x)`
    ].join('\n');
    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = [
      ['Metric', 'Value'],
      ['Ad Spend', adSpend.toFixed(2)],
      ['Leads Generated', leads.toString()],
      ['Cost Per Lead (CPL)', cpl.toFixed(2)],
      ['Sales Close Rate %', closeRate.toFixed(2)],
      ['Closed Customers', closedCustomers.toFixed(2)],
      ['Cost Per Acquisition (CPA)', cpa.toFixed(2)],
      ['Customer Deal Value / LTV', dealValue.toFixed(2)],
      ['Delivery COGS per Customer', cogsPerCustomer.toFixed(2)],
      ['Break-Even CPA Ceiling', breakEvenCpa.toFixed(2)],
      ['Break-Even CPL Ceiling', breakEvenCpl.toFixed(2)],
      ['Target Allowable CPL', targetAllowableCpl.toFixed(2)],
      ['Gross Pipeline Revenue', grossRevenue.toFixed(2)],
      ['Net Cash Profit', netProfit.toFixed(2)],
      ['Net Margin %', `${netMarginPercent.toFixed(2)}%`],
      ['Pipeline ROAS', `${roas.toFixed(2)}x`]
    ].map((r) => r.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpa_cpl_audit_${new Date().toISOString().split('T')[0]}.csv`;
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
              REALIZED CPA
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
                {formatCurrency(cpa)}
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
              CPL <strong className="text-white font-bold">{formatCurrency(cpl)}</strong>
            </span>
            <span className="text-[10px] text-white/60">
              NET <strong className={netProfit >= 0 ? 'text-[#12B76A] font-bold' : 'text-[#F04438] font-bold'}>
                {netProfit >= 0 ? '+' : ''}{formatCurrency(netProfit)}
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
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Max CPL Floor</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrency(breakEvenCpl)}</span>
            <span className="font-mono text-[10px] text-white/60">Zero-profit ceiling</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Target CPL ({targetMargin}%)</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrency(targetAllowableCpl)}</span>
            <span className="font-mono text-[10px] text-white/60">Target allowable bid</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Closed Deals</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{closedCustomers.toFixed(1)}</span>
            <span className="font-mono text-[10px] text-white/60">{closeRate.toFixed(1)}% sales close</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Pipeline ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{roas.toFixed(2)}x</span>
            <span className="font-mono text-[10px] text-white/60">Floor: {breakEvenRoas?.toFixed(2) || 'N/A'}x</span>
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
          LEAD PRESET:
        </span>
        {LEAD_PRESETS.map((p) => {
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
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">SECTOR:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {LEAD_PRESETS.find((p) => p.id === activePreset)?.industry || 'B2B Services'}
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
            1 · LEAD FUNNEL &amp; PIPELINE METRICS
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            {mode === 'unit-order' ? 'Lead Funnel Mode' : 'Target Ceiling Mode'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id="cpa-adSpend"
            label="Paid Media Ad Spend"
            value={adSpend}
            onChange={(val) => setAdSpend(val)}
            prefix={currencySymbol}
            step={250}
            min={0}
            helpText="Total advertising budget deployed"
          />
          <NumberField
            id="cpa-leads"
            label="Inbound Leads Generated"
            value={leads}
            onChange={(val) => setLeads(val)}
            step={5}
            min={1}
            helpText="Total inquiries or form submissions"
          />
          <NumberField
            id="cpa-closeRate"
            label="Sales Close Rate (%)"
            value={closeRate}
            onChange={(val) => setCloseRate(val)}
            suffix="%"
            step={0.5}
            min={0.1}
            max={100}
            helpText="Percentage of leads closed into clients"
          />
          <NumberField
            id="cpa-dealValue"
            label="Customer Deal Value (LTV)"
            value={dealValue}
            onChange={(val) => setDealValue(val)}
            prefix={currencySymbol}
            step={100}
            min={1}
            helpText="Average contract value or customer LTV"
          />
          <NumberField
            id="cpa-cogs"
            label="Delivery Cost / COGS"
            value={cogsPerCustomer}
            onChange={(val) => setCogsPerCustomer(val)}
            prefix={currencySymbol}
            step={50}
            min={0}
            helpText="Direct fulfillment or service delivery cost"
          />
          <NumberField
            id="cpa-targetMargin"
            label="Target Profit Margin (%)"
            value={targetMargin}
            onChange={(val) => setTargetMargin(val)}
            suffix="%"
            step={1}
            min={0}
            max={90}
            helpText="Desired net operating margin goal"
          />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>Active Preset: <strong className="text-[var(--ink)]">{LEAD_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}</strong></span>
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
              REALIZED COST PER ACQUISITION (CPA)
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{statusText}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}>
              {formatCurrency(cpa)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{formatCurrency(cpl)} Cost Per Lead</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{closedCustomers.toFixed(1)} Closed Clients ({closeRate.toFixed(1)}%)</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {netProfit >= 0 ? `${formatCurrency(netProfit)} Net Profit` : `${formatCurrency(Math.abs(netProfit))} Deficit`}
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Cost Per Lead (CPL)"
            value={formatCurrency(cpl)}
            subnote={`${leads} total leads`}
            formula="Spend ÷ Leads"
            tooltipText="Direct ad cost required to generate one submitted inquiry."
          />
          <KpiTile
            label="Break-Even CPL"
            value={formatCurrency(breakEvenCpl)}
            subnote="Zero-profit ceiling"
            formula="Pre-Ad Margin × Close %"
            tooltipText="Absolute maximum allowable lead cost before operating at a loss."
          />
          <KpiTile
            label="Target CPL Ceiling"
            value={formatCurrency(targetAllowableCpl)}
            subnote={`For ${targetMargin}% Net Margin`}
            formula="Target CPA × Close %"
            tooltipText="Maximum allowable lead cost to maintain your target margin goal."
          />
          <KpiTile
            label="Pipeline ROAS"
            value={`${roas.toFixed(2)}x`}
            subnote={`Floor: ${breakEvenRoas?.toFixed(2) || 'N/A'}x`}
            formula="Gross Rev ÷ Ad Spend"
            tooltipText="Top-line contract revenue generated per dollar of advertising."
          />
        </div>

        {/* Breakdown Summary */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Gross Pipeline Revenue ({closedCustomers.toFixed(1)} deals × {formatCurrency(dealValue)}):</span>
            <span className="font-bold text-[var(--ink)]">{formatCurrency(grossRevenue)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Fulfillment / Service COGS:</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(totalCogs)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Paid Advertising Investment:</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(adSpend)}</span>
          </div>
          <div className="flex justify-between items-center pt-1.5 border-t border-[var(--line)] text-sm font-bold">
            <span className="text-[var(--ink)]">Net Pre-Tax Profit:</span>
            <span className={netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}>
              {formatCurrency(netProfit)} ({netMarginPercent.toFixed(1)}%)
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
          <span>{copiedBrief ? 'Audit Copied!' : 'Copy Lead Audit'}</span>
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
          { id: 'funnel', label: 'Funnel Drop-Off', icon: Layers },
          { id: 'reverse', label: 'Reverse CAC Mode', icon: Target },
          { id: 'matrix', label: 'Close Rate Matrix', icon: BarChart3 },
          { id: 'benchmarks', label: 'Industry CPL Ceilings', icon: Building2 },
          { id: 'scale', label: 'Volume Simulator', icon: TrendingUp },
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
              Funnel Conversion Ledger: From Lead Form to Paying Customer
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Stage 1 · Lead Acquisition</span>
                <div className="text-xl font-bold text-[var(--ink)]">{leads} Inbound Leads</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">{formatCurrency(cpl)} per inquiry</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Stage 2 · Sales Closing ({closeRate.toFixed(1)}%)</span>
                <div className="text-xl font-bold text-[var(--ink)]">{closedCustomers.toFixed(1)} Closed Clients</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">1 sale per {(100 / closeRate).toFixed(1)} leads</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Stage 3 · Realized CPA</span>
                <div className="text-xl font-bold text-[#12B76A]">{formatCurrency(cpa)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">CPL ÷ Sales Close %</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reverse' && (
          <div className="space-y-4 font-mono">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
              <div>
                <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
                  Reverse CAC-to-CPL Engine: Target Customer Acquisition Cost to Allowable Lead Cost
                </h4>
                <p className="text-xs text-[var(--ink-2)] font-sans">
                  Determine your allowable Cost Per Lead and required landing page conversion rate from target customer acquisition cost.
                </p>
              </div>
            </div>

            {/* Reverse Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Target CAC Ceiling
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 mr-1">{currencySymbol}</span>
                  <input
                    type="number"
                    value={reverseTargetCac}
                    onChange={(e) => setReverseTargetCac(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Lead-to-MQL Rate (%)
                </label>
                <input
                  type="number"
                  value={reverseMqlRate}
                  onChange={(e) => setReverseMqlRate(Math.max(1, parseFloat(e.target.value) || 0))}
                  className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  SQL Close Rate (%)
                </label>
                <input
                  type="number"
                  value={reverseSqlCloseRate}
                  onChange={(e) => setReverseSqlCloseRate(Math.max(0.1, parseFloat(e.target.value) || 0))}
                  className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Average Ad CPC
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 mr-1">{currencySymbol}</span>
                  <input
                    type="number"
                    value={reverseCpc}
                    step={0.25}
                    onChange={(e) => setReverseCpc(Math.max(0.01, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Reverse Outputs Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1">Max Allowable CPL</span>
                <div className="text-2xl font-bold text-emerald-700">{formatCurrency(reverseMaxAllowableCpl)}</div>
                <div className="text-xs text-emerald-800/80 mt-1">CAC × MQL% × Close%</div>
              </div>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <span className="text-[10px] uppercase font-bold text-blue-800 block mb-1">Required LP Conversion Rate</span>
                <div className="text-2xl font-bold text-blue-700">{reverseRequiredCvr.toFixed(2)}%</div>
                <div className="text-xs text-blue-800/80 mt-1">CPC ({formatCurrency(reverseCpc)}) ÷ Max CPL</div>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] uppercase font-bold text-amber-800 block mb-1">Combined Funnel Efficiency</span>
                <div className="text-2xl font-bold text-amber-700">{(reverseCombinedConversionRate * 100).toFixed(2)}%</div>
                <div className="text-xs text-amber-800/80 mt-1">1 paying client per {reverseCombinedConversionRate > 0 ? Math.round(1 / reverseCombinedConversionRate) : 0} raw leads</div>
              </div>
            </div>

            {/* Sensitivity Matrix across CPCs */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-2)] block mb-2">
                Sensitivity Matrix: Allowable CVR across CPCs ($0.50 to $15.00)
              </span>
              <div className="overflow-x-auto border border-[var(--line)] rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[var(--surface-2)] text-[var(--ink-2)] border-b border-[var(--line)]">
                    <tr>
                      <th className="py-2.5 px-3">Ad CPC</th>
                      <th className="py-2.5 px-3">Max Allowable CPL</th>
                      <th className="py-2.5 px-3">Required Landing Page CVR</th>
                      <th className="py-2.5 px-3">Target CPA Outcome</th>
                      <th className="py-2.5 px-3 text-right">Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                    {[0.50, 1.00, 2.00, 3.50, 5.00, 7.50, 10.00, 15.00].map((cpcVal) => {
                      const reqCvr = reverseMaxAllowableCpl > 0 ? (cpcVal / reverseMaxAllowableCpl) * 100 : 0;
                      const achievable = reqCvr <= 25;
                      return (
                        <tr key={cpcVal} className={cpcVal === reverseCpc ? 'bg-[#FFC21A]/10 font-bold' : ''}>
                          <td className="py-2 px-3">{formatCurrency(cpcVal)}</td>
                          <td className="py-2 px-3">{formatCurrency(reverseMaxAllowableCpl)}</td>
                          <td className="py-2 px-3 font-mono font-bold text-blue-600">{reqCvr.toFixed(2)}%</td>
                          <td className="py-2 px-3">{formatCurrency(reverseTargetCac)}</td>
                          <td className={`py-2 px-3 text-right font-bold ${achievable ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {achievable ? 'Achievable' : 'Unrealistic CVR (>25%)'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'matrix' && (
          <div className="space-y-3 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              Sensitivity Table: How Close Rate Impacts Realized CPA &amp; Net Profit
            </h4>
            <div className="overflow-x-auto border border-[var(--line)] rounded-[16px]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--surface-2)] text-[var(--ink-2)] border-b border-[var(--line)]">
                  <tr>
                    <th className="py-2.5 px-3">Sales Close Rate</th>
                    <th className="py-2.5 px-3">Closed Clients</th>
                    <th className="py-2.5 px-3">Realized CPA</th>
                    <th className="py-2.5 px-3">Gross Revenue</th>
                    <th className="py-2.5 px-3 text-right">Net Cash Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                  {[2.5, 5.0, 7.5, 10.0, 15.0, 20.0].map((rate) => {
                    const clients = (leads * rate) / 100;
                    const simCpa = adSpend / (clients || 0.01);
                    const simRev = clients * dealValue;
                    const simNet = simRev - (clients * cogsPerCustomer) - adSpend;
                    return (
                      <tr key={rate} className={rate === closeRate ? 'bg-[#FFC21A]/10 font-bold' : ''}>
                        <td className="py-2.5 px-3">{rate.toFixed(1)}%</td>
                        <td className="py-2.5 px-3">{clients.toFixed(1)}</td>
                        <td className="py-2.5 px-3">{formatCurrency(simCpa)}</td>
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

        {activeTab === 'reverse' && (
          <div className="space-y-4 font-mono">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
              <div>
                <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
                  Reverse CAC-to-CPL Engine: Target Customer Acquisition Cost to Allowable Lead Cost
                </h4>
                <p className="text-xs text-[var(--ink-2)] font-sans">
                  Determine your allowable Cost Per Lead and required landing page conversion rate from target customer acquisition cost.
                </p>
              </div>
            </div>

            {/* Reverse Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Target CAC Ceiling
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 mr-1">{currencySymbol}</span>
                  <input
                    type="number"
                    value={reverseTargetCac}
                    onChange={(e) => setReverseTargetCac(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Lead-to-MQL Rate (%)
                </label>
                <input
                  type="number"
                  value={reverseMqlRate}
                  onChange={(e) => setReverseMqlRate(Math.max(1, parseFloat(e.target.value) || 0))}
                  className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  SQL Close Rate (%)
                </label>
                <input
                  type="number"
                  value={reverseSqlCloseRate}
                  onChange={(e) => setReverseSqlCloseRate(Math.max(0.1, parseFloat(e.target.value) || 0))}
                  className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Average Ad CPC
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 mr-1">{currencySymbol}</span>
                  <input
                    type="number"
                    value={reverseCpc}
                    step={0.25}
                    onChange={(e) => setReverseCpc(Math.max(0.01, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Reverse Outputs Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1">Max Allowable CPL</span>
                <div className="text-2xl font-bold text-emerald-700">{formatCurrency(reverseMaxAllowableCpl)}</div>
                <div className="text-xs text-emerald-800/80 mt-1">CAC × MQL% × Close%</div>
              </div>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <span className="text-[10px] uppercase font-bold text-blue-800 block mb-1">Required LP Conversion Rate</span>
                <div className="text-2xl font-bold text-blue-700">{reverseRequiredCvr.toFixed(2)}%</div>
                <div className="text-xs text-blue-800/80 mt-1">CPC ({formatCurrency(reverseCpc)}) ÷ Max CPL</div>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] uppercase font-bold text-amber-800 block mb-1">Combined Funnel Efficiency</span>
                <div className="text-2xl font-bold text-amber-700">{(reverseCombinedConversionRate * 100).toFixed(2)}%</div>
                <div className="text-xs text-amber-800/80 mt-1">1 paying client per {reverseCombinedConversionRate > 0 ? Math.round(1 / reverseCombinedConversionRate) : 0} raw leads</div>
              </div>
            </div>

            {/* Sensitivity Matrix across CPCs */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-2)] block mb-2">
                Sensitivity Matrix: Allowable CVR across CPCs ($0.50 to $15.00)
              </span>
              <div className="overflow-x-auto border border-[var(--line)] rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[var(--surface-2)] text-[var(--ink-2)] border-b border-[var(--line)]">
                    <tr>
                      <th className="py-2.5 px-3">Ad CPC</th>
                      <th className="py-2.5 px-3">Max Allowable CPL</th>
                      <th className="py-2.5 px-3">Required Landing Page CVR</th>
                      <th className="py-2.5 px-3">Target CPA Outcome</th>
                      <th className="py-2.5 px-3 text-right">Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                    {[0.50, 1.00, 2.00, 3.50, 5.00, 7.50, 10.00, 15.00].map((cpcVal) => {
                      const reqCvr = reverseMaxAllowableCpl > 0 ? (cpcVal / reverseMaxAllowableCpl) * 100 : 0;
                      const achievable = reqCvr <= 25;
                      return (
                        <tr key={cpcVal} className={cpcVal === reverseCpc ? 'bg-[#FFC21A]/10 font-bold' : ''}>
                          <td className="py-2 px-3">{formatCurrency(cpcVal)}</td>
                          <td className="py-2 px-3">{formatCurrency(reverseMaxAllowableCpl)}</td>
                          <td className="py-2 px-3 font-mono font-bold text-blue-600">{reqCvr.toFixed(2)}%</td>
                          <td className="py-2 px-3">{formatCurrency(reverseTargetCac)}</td>
                          <td className={`py-2 px-3 text-right font-bold ${achievable ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {achievable ? 'Achievable' : 'Unrealistic CVR (>25%)'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'benchmarks' && (
          <div className="space-y-3 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              2026 Industry CPL &amp; CPA Benchmarks
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { industry: 'B2B Software & SaaS', cpl: '$45 – $180', cpa: '$450 – $1,800', note: 'Demo request / Trial to Paid' },
                { industry: 'Real Estate & Mortgages', cpl: '$25 – $95', cpa: '$800 – $2,500', note: 'Pre-approval & buyer leads' },
                { industry: 'Legal & Accounting', cpl: '$85 – $350', cpa: '$600 – $2,200', note: 'Consultation booking' },
                { industry: 'Local Healthcare & Dental', cpl: '$18 – $65', cpa: '$90 – $280', note: 'New patient appointment' },
              ].map((bench) => (
                <div key={bench.industry} className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                  <div className="font-bold text-[var(--ink)] text-xs mb-1">{bench.industry}</div>
                  <div className="flex justify-between text-xs text-[var(--ink-2)]">
                    <span>Average CPL: <strong className="text-[var(--ink)]">{bench.cpl}</strong></span>
                    <span>Average CPA: <strong className="text-[#FFC21A]">{bench.cpa}</strong></span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-3)] mt-1">{bench.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reverse' && (
          <div className="space-y-4 font-mono">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
              <div>
                <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
                  Reverse CAC-to-CPL Engine: Target Customer Acquisition Cost to Allowable Lead Cost
                </h4>
                <p className="text-xs text-[var(--ink-2)] font-sans">
                  Determine your allowable Cost Per Lead and required landing page conversion rate from target customer acquisition cost.
                </p>
              </div>
            </div>

            {/* Reverse Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Target CAC Ceiling
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 mr-1">{currencySymbol}</span>
                  <input
                    type="number"
                    value={reverseTargetCac}
                    onChange={(e) => setReverseTargetCac(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Lead-to-MQL Rate (%)
                </label>
                <input
                  type="number"
                  value={reverseMqlRate}
                  onChange={(e) => setReverseMqlRate(Math.max(1, parseFloat(e.target.value) || 0))}
                  className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  SQL Close Rate (%)
                </label>
                <input
                  type="number"
                  value={reverseSqlCloseRate}
                  onChange={(e) => setReverseSqlCloseRate(Math.max(0.1, parseFloat(e.target.value) || 0))}
                  className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                  Average Ad CPC
                </label>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 mr-1">{currencySymbol}</span>
                  <input
                    type="number"
                    value={reverseCpc}
                    step={0.25}
                    onChange={(e) => setReverseCpc(Math.max(0.01, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent font-bold text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Reverse Outputs Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1">Max Allowable CPL</span>
                <div className="text-2xl font-bold text-emerald-700">{formatCurrency(reverseMaxAllowableCpl)}</div>
                <div className="text-xs text-emerald-800/80 mt-1">CAC × MQL% × Close%</div>
              </div>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <span className="text-[10px] uppercase font-bold text-blue-800 block mb-1">Required LP Conversion Rate</span>
                <div className="text-2xl font-bold text-blue-700">{reverseRequiredCvr.toFixed(2)}%</div>
                <div className="text-xs text-blue-800/80 mt-1">CPC ({formatCurrency(reverseCpc)}) ÷ Max CPL</div>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] uppercase font-bold text-amber-800 block mb-1">Combined Funnel Efficiency</span>
                <div className="text-2xl font-bold text-amber-700">{(reverseCombinedConversionRate * 100).toFixed(2)}%</div>
                <div className="text-xs text-amber-800/80 mt-1">1 paying client per {reverseCombinedConversionRate > 0 ? Math.round(1 / reverseCombinedConversionRate) : 0} raw leads</div>
              </div>
            </div>

            {/* Sensitivity Matrix across CPCs */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-2)] block mb-2">
                Sensitivity Matrix: Allowable CVR across CPCs ($0.50 to $15.00)
              </span>
              <div className="overflow-x-auto border border-[var(--line)] rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[var(--surface-2)] text-[var(--ink-2)] border-b border-[var(--line)]">
                    <tr>
                      <th className="py-2.5 px-3">Ad CPC</th>
                      <th className="py-2.5 px-3">Max Allowable CPL</th>
                      <th className="py-2.5 px-3">Required Landing Page CVR</th>
                      <th className="py-2.5 px-3">Target CPA Outcome</th>
                      <th className="py-2.5 px-3 text-right">Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                    {[0.50, 1.00, 2.00, 3.50, 5.00, 7.50, 10.00, 15.00].map((cpcVal) => {
                      const reqCvr = reverseMaxAllowableCpl > 0 ? (cpcVal / reverseMaxAllowableCpl) * 100 : 0;
                      const achievable = reqCvr <= 25;
                      return (
                        <tr key={cpcVal} className={cpcVal === reverseCpc ? 'bg-[#FFC21A]/10 font-bold' : ''}>
                          <td className="py-2 px-3">{formatCurrency(cpcVal)}</td>
                          <td className="py-2 px-3">{formatCurrency(reverseMaxAllowableCpl)}</td>
                          <td className="py-2 px-3 font-mono font-bold text-blue-600">{reqCvr.toFixed(2)}%</td>
                          <td className="py-2 px-3">{formatCurrency(reverseTargetCac)}</td>
                          <td className={`py-2 px-3 text-right font-bold ${achievable ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {achievable ? 'Achievable' : 'Unrealistic CVR (>25%)'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scale' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            {[1, 2, 4].map((multiplier) => {
              const scaledSpend = adSpend * multiplier;
              const scaledLeads = leads * multiplier;
              const scaledClients = (scaledLeads * closeRate) / 100;
              const scaledRev = scaledClients * dealValue;
              const scaledNet = scaledRev - (scaledClients * cogsPerCustomer) - scaledSpend;
              return (
                <div key={multiplier} className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 text-left">
                  <span className="font-mono text-[10px] font-bold text-[#FFC21A] uppercase tracking-wider block">
                    {multiplier === 1 ? 'Current Spend' : `${multiplier}x Pipeline Scale`}
                  </span>
                  <div className="text-xl font-bold text-[var(--ink)]">{formatCurrency(scaledSpend)}</div>
                  <div className="text-xs text-[var(--ink-2)] space-y-1 pt-1 border-t border-[var(--line)]">
                    <div className="flex justify-between">
                      <span>Leads:</span>
                      <strong className="text-[var(--ink)]">{scaledLeads}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Clients:</span>
                      <strong className="text-[var(--ink)]">{scaledClients.toFixed(1)}</strong>
                    </div>
                    <div className="flex justify-between font-bold pt-1 border-t border-[var(--line)]">
                      <span>Net Profit:</span>
                      <strong className={scaledNet >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}>
                        {formatCurrency(scaledNet)}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode={mode}
      modeLabels={{ unit: 'Lead Funnel', campaign: 'Target Ceiling' }}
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
          title="The 2026 CPA & Cost-Per-Lead Guide: Lead Gen Unit Economics & Pipeline Math"
          takeaways={CPA_CPL_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The Mathematical Relationship Between CPL and CPA</h3>
              <p>
                In lead generation advertising, the single most common budgeting failure is mistaking a cheap <strong>Cost Per Lead (CPL)</strong> for a profitable <strong>Cost Per Acquisition (CPA)</strong>. 
                CPL only accounts for the initial top-of-funnel form submission. Your true customer acquisition cost is mathematically bound to your sales team's closing rate:
              </p>
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2 space-y-1">
                <div>• Cost Per Lead (CPL) = Total Ad Spend ÷ Inbound Leads Generated</div>
                <div>• Cost Per Acquisition (CPA) = Ad Spend ÷ Closed Customers = CPL ÷ Sales Close Rate %</div>
                <div>• Closed Customers = Inbound Leads × (Sales Close Rate % ÷ 100)</div>
                <div>• Max Allowable CPL = (Customer Value − Landed COGS − Target Profit) × Sales Close Rate %</div>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. How to Establish Your Maximum Allowable CPL Floor</h3>
              <p>
                Before launching a single lead gen campaign on Meta, Google Search, or LinkedIn, calculate your <strong>Maximum Allowable CPL</strong>. If a paying client is worth $2,500, direct service delivery costs $500, your target profit is $800, and your sales close rate is 10%, your maximum allowable CPL ceiling is:
              </p>
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2">
                <div>Max CPL = ($2,500 − $500 − $800) × 0.10 = $120.00 Max Bid Cap</div>
              </div>
              <p className="mt-2 text-xs text-[var(--ink-2)]">
                Bidding any higher than $120.00 CPL mathematically erodes your operating margin, even if lead volume appears robust in Ads Manager.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. Speed-to-Lead &amp; Pipeline Conversion Velocity</h3>
              <p>
                Research across high-ticket B2B and consumer services proves that contacting leads within 5 minutes results in an 8x higher qualification rate compared to contacting leads after 60 minutes. 
                Doubling your sales closing rate from 5% to 10% immediately cuts your customer acquisition cost in half ($500 CPA drops to $250 CPA) without spending an extra penny on media ads.
              </p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
