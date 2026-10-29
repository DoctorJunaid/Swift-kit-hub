import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { useScenarioVault } from '../tool-template/useScenarioVault';
import { ScenarioVault } from '../tool-template/ScenarioVault';
import {
  TrendingUp,
  Target,
  BarChart3,
  Copy,
  Check,
  Download,
  Percent,
  DollarSign,
  Users,
  ShieldCheck,
  Building2,
  Briefcase,
  Layers,
  ArrowRight,
  Clock,
  RotateCcw,
  Sparkles,
  Share2
} from 'lucide-react';

interface LtvCacRatioCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export type LtvMode = 'ecommerce' | 'saas';

interface LtvPreset {
  id: string;
  name: string;
  mode: LtvMode;
  tag: string;
  aov: number;
  freq: number;
  lifespanYears: number;
  arpu: number;
  churnRate: number;
  grossMargin: number;
  cac: number;
}

const LTV_PRESETS: LtvPreset[] = [
  {
    id: 'dtc-apparel',
    name: 'DTC Apparel / Fashion',
    mode: 'ecommerce',
    tag: 'E-Commerce',
    aov: 75,
    freq: 2.2,
    lifespanYears: 2.0,
    arpu: 0,
    churnRate: 0,
    grossMargin: 58,
    cac: 42,
  },
  {
    id: 'dtc-supplements',
    name: 'Health & Supplements',
    mode: 'ecommerce',
    tag: 'Replenishment',
    aov: 65,
    freq: 4.5,
    lifespanYears: 2.5,
    arpu: 0,
    churnRate: 0,
    grossMargin: 74,
    cac: 55,
  },
  {
    id: 'b2b-saas',
    name: 'B2B SaaS (SMB)',
    mode: 'saas',
    tag: 'Subscription',
    aov: 0,
    freq: 0,
    lifespanYears: 0,
    arpu: 89,
    churnRate: 3.5,
    grossMargin: 82,
    cac: 380,
  },
  {
    id: 'consumer-subscription',
    name: 'Consumer App / Box',
    mode: 'saas',
    tag: 'Monthly Sub',
    aov: 0,
    freq: 0,
    lifespanYears: 0,
    arpu: 29,
    churnRate: 6.0,
    grossMargin: 65,
    cac: 68,
  },
  {
    id: 'high-ticket-dtc',
    name: 'Luxury / High-Ticket DTC',
    mode: 'ecommerce',
    tag: 'High AOV',
    aov: 320,
    freq: 1.4,
    lifespanYears: 3.0,
    arpu: 0,
    churnRate: 0,
    grossMargin: 62,
    cac: 125,
  },
];

const LTV_CAC_TAKEAWAYS = [
  'The 3:1 Golden Ratio: An LTV:CAC below 3.0x leaves insufficient gross cash flow to cover payroll, technology, and operating overhead once churn and refund friction are accounted for.',
  'Gross Profit LTV vs. Revenue LTV: Never compute LTV from top-line revenue alone. LTV must always be adjusted by Gross Margin percentage to prevent disastrous overbidding on paid ads.',
  'Payback Velocity Safeguard: High LTV is worthless if payback exceeds 12–14 months in high-interest rate environments. Fast cash recovery (under 6 months) compounds enterprise valuation.',
];

export const LtvCacRatioCalculatorPage: React.FC<LtvCacRatioCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // ── 1. ACTIVE INPUT STATE ────────────────────────────────────────────────
  const [mode, setMode] = useState<LtvMode>('ecommerce');

  // E-commerce inputs
  const [aov, setAov] = useState<number>(65.0);
  const [frequency, setFrequency] = useState<number>(2.4);
  const [lifespanYears, setLifespanYears] = useState<number>(2.0);

  // SaaS / Subscription inputs
  const [arpu, setArpu] = useState<number>(49.0);
  const [churnRate, setChurnRate] = useState<number>(4.0);

  // Shared inputs
  const [grossMargin, setGrossMargin] = useState<number>(65.0);
  const [cac, setCac] = useState<number>(38.0);
  const [targetRatio, setTargetRatio] = useState<number>(3.0);

  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // ── 2. URL QUERY PARAMETER HYDRATION ────────────────────────────────────
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlMode = params.get('mode');
      if (urlMode === 'ecommerce' || urlMode === 'saas') setMode(urlMode);

      const urlAov = parseFloat(params.get('aov') || '');
      if (!isNaN(urlAov) && urlAov >= 0) setAov(urlAov);

      const urlFreq = parseFloat(params.get('freq') || '');
      if (!isNaN(urlFreq) && urlFreq >= 0) setFrequency(urlFreq);

      const urlLife = parseFloat(params.get('life') || '');
      if (!isNaN(urlLife) && urlLife >= 0) setLifespanYears(urlLife);

      const urlArpu = parseFloat(params.get('arpu') || '');
      if (!isNaN(urlArpu) && urlArpu >= 0) setArpu(urlArpu);

      const urlChurn = parseFloat(params.get('churn') || '');
      if (!isNaN(urlChurn) && urlChurn >= 0) setChurnRate(urlChurn);

      const urlMargin = parseFloat(params.get('margin') || '');
      if (!isNaN(urlMargin) && urlMargin >= 0 && urlMargin <= 100) setGrossMargin(urlMargin);

      const urlCac = parseFloat(params.get('cac') || '');
      if (!isNaN(urlCac) && urlCac >= 0) setCac(urlCac);

      const urlTarget = parseFloat(params.get('target') || '');
      if (!isNaN(urlTarget) && urlTarget > 0) setTargetRatio(urlTarget);
    }
  }, []);

  // ── 3. DERIVED METRICS ENGINE ───────────────────────────────────────────
  const derived = useMemo(() => {
    const marginDec = Math.max(0, Math.min(100, grossMargin)) / 100;
    const safeCac = Math.max(0, cac);

    let revenueLtv = 0;
    let lifespanMonths = 0;
    let monthlyGrossProfitPerCustomer = 0;

    if (mode === 'ecommerce') {
      const safeAov = Math.max(0, aov);
      const safeFreq = Math.max(0, frequency);
      const safeLifeYears = Math.max(0, lifespanYears);

      revenueLtv = safeAov * safeFreq * safeLifeYears;
      lifespanMonths = safeLifeYears * 12;

      // Monthly gross profit = (Annual orders * AOV * margin) / 12
      const annualOrders = safeFreq;
      const annualProfit = annualOrders * safeAov * marginDec;
      monthlyGrossProfitPerCustomer = annualProfit / 12;
    } else {
      // SaaS Mode
      const safeArpu = Math.max(0, arpu);
      const safeChurn = Math.max(0.1, churnRate) / 100; // Guard against 0 churn

      lifespanMonths = Math.min(120, 1 / safeChurn); // Cap at 10 years for sanity
      revenueLtv = safeArpu * lifespanMonths;
      monthlyGrossProfitPerCustomer = safeArpu * marginDec;
    }

    const grossProfitLtv = revenueLtv * marginDec;
    const ltvCacRatio = safeCac > 0 ? grossProfitLtv / safeCac : null;
    const netProfitPerCustomer = grossProfitLtv - safeCac;

    // Payback period in months
    const paybackMonths =
      monthlyGrossProfitPerCustomer > 0 && safeCac > 0
        ? safeCac / monthlyGrossProfitPerCustomer
        : null;

    // Max Allowable CAC for Target Ratio (e.g. 3.0x)
    const maxCacForTarget = targetRatio > 0 ? grossProfitLtv / targetRatio : null;

    // Health Status
    let statusTier: 'critical' | 'danger' | 'viable' | 'optimal' | 'underinvest' = 'viable';
    let statusLabel = 'Viable / Mediocre (2.0x–2.9x)';
    let statusColor = 'text-[#FFC21A]';
    let statusBg = 'bg-[#FFC21A]/10 border-[#FFC21A]/30';
    let actionRecommendation =
      'Profitable on paper, but leaves thin buffer for rising ad CPMs or return spikes. Optimize retention or lift checkout AOV.';

    if (ltvCacRatio === null || ltvCacRatio < 1.0) {
      statusTier = 'critical';
      statusLabel = 'Critical Loss (< 1.0x)';
      statusColor = 'text-[#F04438]';
      statusBg = 'bg-[#F04438]/10 border-[#F04438]/30';
      actionRecommendation =
        'Emergency stop: You lose cash on every customer acquired. Cut ad spend, eliminate discount leaks, or renegotiate manufacturing costs.';
    } else if (ltvCacRatio < 2.0) {
      statusTier = 'danger';
      statusLabel = 'Danger Zone (1.0x–1.9x)';
      statusColor = 'text-[#F04438]';
      statusBg = 'bg-[#F04438]/10 border-[#F04438]/30';
      actionRecommendation =
        'Cash-strained: Gross profit barely recovers CAC. Operating expenses, payment processing, and payroll will produce a net company loss.';
    } else if (ltvCacRatio < 3.0) {
      statusTier = 'viable';
      statusLabel = 'Viable Unit Economics (2.0x–2.9x)';
      statusColor = 'text-[#D97706]';
      statusBg = 'bg-[#D97706]/10 border-[#D97706]/30';
      actionRecommendation =
        'Sustainable for conservative operations, but lacks aggressive scaling headroom. Target 3.0x+ before increasing monthly paid ad budgets.';
    } else if (ltvCacRatio <= 5.0) {
      statusTier = 'optimal';
      statusLabel = 'Optimal Scaling Tier (3.0x–5.0x)';
      statusColor = 'text-[#12B76A]';
      statusBg = 'bg-[#12B76A]/10 border-[#12B76A]/30';
      actionRecommendation =
        'Golden benchmark: Superior unit economics. You can aggressively deploy growth capital into Meta, Google, and TikTok ad channels.';
    } else {
      statusTier = 'underinvest';
      statusLabel = 'Underinvesting / Scale Ceiling (> 5.0x)';
      statusColor = 'text-[#0A7CC9]';
      statusBg = 'bg-[#0A7CC9]/10 border-[#0A7CC9]/30';
      actionRecommendation =
        'Extremely high profitability: You are likely under-bidding. You can afford higher acquisition costs to capture greater market share.';
    }

    return {
      revenueLtv,
      grossProfitLtv,
      ltvCacRatio,
      netProfitPerCustomer,
      paybackMonths,
      maxCacForTarget,
      lifespanMonths,
      statusTier,
      statusLabel,
      statusColor,
      statusBg,
      actionRecommendation,
    };
  }, [mode, aov, frequency, lifespanYears, arpu, churnRate, grossMargin, cac, targetRatio]);

  // ── 4. PRESET APPLICATION ───────────────────────────────────────────────
  const applyPreset = (preset: LtvPreset) => {
    setMode(preset.mode);
    setGrossMargin(preset.grossMargin);
    setCac(preset.cac);

    if (preset.mode === 'ecommerce') {
      setAov(preset.aov);
      setFrequency(preset.freq);
      setLifespanYears(preset.lifespanYears);
    } else {
      setArpu(preset.arpu);
      setChurnRate(preset.churnRate);
    }
  };

  // ── 5. RESET HANDLER ───────────────────────────────────────────────────
  const handleReset = () => {
    setMode('ecommerce');
    setAov(65.0);
    setFrequency(2.4);
    setLifespanYears(2.0);
    setArpu(49.0);
    setChurnRate(4.0);
    setGrossMargin(65.0);
    setCac(38.0);
    setTargetRatio(3.0);

    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // ── 6. SCENARIO VAULT INTEGRATION ──────────────────────────────────────
  const vault = useScenarioVault<{
    mode: LtvMode;
    aov: number;
    frequency: number;
    lifespanYears: number;
    arpu: number;
    churnRate: number;
    grossMargin: number;
    cac: number;
    targetRatio: number;
  }>({
    toolSlug: route.slug,
    currentInputs: {
      mode,
      aov,
      frequency,
      lifespanYears,
      arpu,
      churnRate,
      grossMargin,
      cac,
      targetRatio,
    },
    currentMetrics: {
      primaryKpiLabel: 'LTV:CAC Ratio',
      primaryKpiValue: derived.ltvCacRatio !== null ? `${derived.ltvCacRatio.toFixed(2)}x` : 'N/A',
      secondaryKpiLabel: 'Gross Profit LTV',
      secondaryKpiValue: `${currencySymbol}${derived.grossProfitLtv.toFixed(2)}`,
    },
    onApplySnapshot: (snap) => {
      setMode(snap.mode);
      setAov(snap.aov);
      setFrequency(snap.frequency);
      setLifespanYears(snap.lifespanYears);
      setArpu(snap.arpu);
      setChurnRate(snap.churnRate);
      setGrossMargin(snap.grossMargin);
      setCac(snap.cac);
      setTargetRatio(snap.targetRatio);
    },
  });

  // ── 7. EXPORT ACTIONS ──────────────────────────────────────────────────
  const handleCopyBrief = () => {
    const brief = `📊 LTV TO CAC & UNIT ECONOMICS EXECUTIVE BRIEF (${route.title})
• Operating Model: ${mode === 'ecommerce' ? 'E-Commerce / DTC' : 'SaaS / Subscription'}
• Customer Acquisition Cost (CAC): ${currencySymbol}${cac.toFixed(2)}
• Gross Margin: ${grossMargin.toFixed(1)}%
• Modeled Customer Lifespan: ${derived.lifespanMonths.toFixed(1)} Months
• Gross Revenue LTV: ${currencySymbol}${derived.revenueLtv.toFixed(2)}
• Margin-Adjusted LTV (Gross Profit): ${currencySymbol}${derived.grossProfitLtv.toFixed(2)}
• LTV:CAC Ratio: ${derived.ltvCacRatio !== null ? `${derived.ltvCacRatio.toFixed(2)}x` : 'N/A'}
• Net Customer Profit: ${currencySymbol}${derived.netProfitPerCustomer.toFixed(2)}
• CAC Payback Period: ${derived.paybackMonths !== null ? `${derived.paybackMonths.toFixed(1)} Months` : 'N/A'}
• Max Allowable CAC for ${targetRatio}x Target: ${derived.maxCacForTarget !== null ? `${currencySymbol}${derived.maxCacForTarget.toFixed(2)}` : 'N/A'}
• Status: ${derived.statusLabel}
• Executive Directive: ${derived.actionRecommendation}
Generated via SwiftKitHub: https://swiftkithub.com${route.path}`;

    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', mode);
      if (mode === 'ecommerce') {
        url.searchParams.set('aov', aov.toFixed(2));
        url.searchParams.set('freq', frequency.toFixed(2));
        url.searchParams.set('life', lifespanYears.toFixed(1));
      } else {
        url.searchParams.set('arpu', arpu.toFixed(2));
        url.searchParams.set('churn', churnRate.toFixed(1));
      }
      url.searchParams.set('margin', grossMargin.toFixed(1));
      url.searchParams.set('cac', cac.toFixed(2));
      url.searchParams.set('target', targetRatio.toFixed(1));

      window.history.replaceState({}, '', url.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleDownloadCsv = () => {
    const csvRows = [
      ['Metric', 'Value'],
      ['Business Model', mode === 'ecommerce' ? 'E-Commerce / DTC' : 'SaaS / Subscription'],
      ['Gross Revenue LTV', derived.revenueLtv.toFixed(2)],
      ['Gross Profit Margin %', `${grossMargin.toFixed(2)}%`],
      ['Margin-Adjusted LTV', derived.grossProfitLtv.toFixed(2)],
      ['Customer Acquisition Cost (CAC)', cac.toFixed(2)],
      ['LTV to CAC Ratio', derived.ltvCacRatio !== null ? `${derived.ltvCacRatio.toFixed(2)}x` : 'N/A'],
      ['Net Profit Per Customer', derived.netProfitPerCustomer.toFixed(2)],
      ['Payback Period (Months)', derived.paybackMonths !== null ? derived.paybackMonths.toFixed(2) : 'N/A'],
      ['Max CAC at Target Ratio', derived.maxCacForTarget !== null ? derived.maxCacForTarget.toFixed(2) : 'N/A'],
      ['Customer Lifespan (Months)', derived.lifespanMonths.toFixed(2)],
      ['Health Status', derived.statusLabel],
    ];

    const csvContent = csvRows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ltv_cac_audit_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ── 8. MOBILE STICKY HUD ───────────────────────────────────────────────
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // ── 9. RENDER WORKBENCH ────────────────────────────────────────────────
  const inputsCard = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Model Switcher Segmented Control */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · BUSINESS MODEL &amp; UNIT INPUTS
          </span>
          <div className="inline-flex p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setMode('ecommerce')}
              className={`px-3 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer ${
                mode === 'ecommerce'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              DTC / E-Com
            </button>
            <button
              type="button"
              onClick={() => setMode('saas')}
              className={`px-3 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer ${
                mode === 'saas'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              SaaS / Sub
            </button>
          </div>
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {mode === 'ecommerce' ? (
            <>
              <NumberField
                id="ltv-aov"
                label="Average Order Value (AOV)"
                value={aov}
                onChange={setAov}
                prefix={currencySymbol}
                step={5}
                min={1}
                helpText="Average customer cart total at checkout"
              />
              <NumberField
                id="ltv-frequency"
                label="Orders Per Year (Frequency)"
                value={frequency}
                onChange={setFrequency}
                step={0.2}
                min={0.1}
                helpText="Average annual repeat purchases per buyer"
              />
              <NumberField
                id="ltv-lifespan"
                label="Customer Lifespan (Years)"
                value={lifespanYears}
                onChange={setLifespanYears}
                step={0.5}
                min={0.1}
                max={10}
                helpText="Years customer continues repeat buying"
              />
            </>
          ) : (
            <>
              <NumberField
                id="ltv-arpu"
                label="Monthly Revenue / User (ARPU)"
                value={arpu}
                onChange={setArpu}
                prefix={currencySymbol}
                step={5}
                min={1}
                helpText="Average recurring subscription charge / month"
              />
              <NumberField
                id="ltv-churn"
                label="Monthly Customer Churn Rate"
                value={churnRate}
                onChange={setChurnRate}
                suffix="%"
                step={0.5}
                min={0.1}
                max={50}
                helpText="Percentage of subscribers lost each month"
              />
            </>
          )}

          <NumberField
            id="ltv-margin"
            label="Gross Profit Margin (%)"
            value={grossMargin}
            onChange={setGrossMargin}
            suffix="%"
            step={1}
            min={1}
            max={99}
            helpText="(Revenue − Landed COGS − Host Fees) ÷ Revenue"
          />

          <NumberField
            id="ltv-cac"
            label="Customer Acquisition Cost (CAC)"
            value={cac}
            onChange={setCac}
            prefix={currencySymbol}
            step={5}
            min={1}
            helpText="Blended sales & marketing spend per new buyer"
          />

          <NumberField
            id="ltv-target-ratio"
            label="Target LTV:CAC Ratio Goal"
            value={targetRatio}
            onChange={setTargetRatio}
            suffix="x"
            step={0.5}
            min={1.0}
            max={10.0}
            helpText="Standard venture / scale benchmark is 3.0x"
          />
        </div>

        {/* Industry Presets Quick Chips */}
        <div className="mt-4 pt-3 border-t border-[var(--line)]">
          <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-2">
            Instant Industry Presets
          </span>
          <div className="flex flex-wrap gap-1.5">
            {LTV_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold bg-[var(--surface-2)] text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preset Footer */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>100% Client-Side Privacy Sandbox</span>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset inputs</span>
        </button>
      </div>
    </div>
  );

  const resultsCard = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Hero Result Banner */}
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              UNIT ECONOMICS MULTIPLIER
            </span>
            <div className={`font-mono text-[11px] font-bold ${derived.statusColor}`}>
              {derived.statusLabel}
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div
              className={`font-display font-black text-[46px] sm:text-[58px] lg:text-[66px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${derived.statusColor}`}
            >
              {derived.ltvCacRatio !== null ? `${derived.ltvCacRatio.toFixed(2)}x` : '—'}
            </div>
            <span className="font-mono text-sm text-[var(--ink-3)] uppercase font-semibold">
              LTV : CAC
            </span>
          </div>

          {/* Health Gauge Bar */}
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-[10px] font-mono font-bold text-[var(--ink-3)] uppercase">
              <span>&lt;1.0x Loss</span>
              <span>2.0x Danger</span>
              <span className="text-[#12B76A]">3.0x Target</span>
              <span>5.0x Optimal</span>
            </div>
            <div className="w-full h-3 rounded-full bg-[var(--line)] overflow-hidden relative">
              <div
                className={`h-full transition-all duration-300 ${
                  derived.statusTier === 'critical' || derived.statusTier === 'danger'
                    ? 'bg-[#F04438]'
                    : derived.statusTier === 'viable'
                    ? 'bg-[#FFC21A]'
                    : 'bg-[#12B76A]'
                }`}
                style={{
                  width: `${Math.min(100, Math.max(5, ((derived.ltvCacRatio || 0) / 6.0) * 100))}%`,
                }}
              />
            </div>
          </div>

          {/* Action Recommendation Banner */}
          <div className={`mt-3.5 p-3 rounded-xl border text-xs leading-relaxed ${derived.statusBg}`}>
            <strong className="font-bold block mb-0.5 text-[var(--ink)]">Executive Takeaway:</strong>
            <span className="text-[var(--ink-2)]">{derived.actionRecommendation}</span>
          </div>
        </div>

        {/* 4 Core KPI Tiles Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Gross Profit LTV"
            value={
              derived.grossProfitLtv > 0
                ? `${currencySymbol}${derived.grossProfitLtv.toFixed(2)}`
                : '—'
            }
            subnote="Margin-Adjusted"
            formula="Revenue LTV × Gross Margin %"
          />
          <KpiTile
            label="Payback Period"
            value={
              derived.paybackMonths !== null ? `${derived.paybackMonths.toFixed(1)} mo` : '—'
            }
            subnote={
              derived.paybackMonths && derived.paybackMonths <= 12
                ? 'Healthy Recovery'
                : 'Capital Strained'
            }
            formula="CAC ÷ Monthly Gross Margin"
          />
          <KpiTile
            label="Net Customer Profit"
            value={`${currencySymbol}${derived.netProfitPerCustomer.toFixed(2)}`}
            subnote="Take-Home Per Unit"
            formula="Gross Profit LTV − CAC"
          />
          <KpiTile
            label={`Max CAC (${targetRatio}x Target)`}
            value={
              derived.maxCacForTarget !== null
                ? `${currencySymbol}${derived.maxCacForTarget.toFixed(2)}`
                : '—'
            }
            subnote="Bidding Ceiling"
            formula={`Gross Profit LTV ÷ ${targetRatio}x`}
          />
        </div>
      </div>

      {/* Export & Action Buttons */}
      <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyBrief}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[#FFC21A] hover:text-[#14120A] text-[var(--ink)] border border-[var(--line)] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBrief ? 'Copied Brief' : 'Copy Brief'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[#FFC21A] hover:text-[#14120A] text-[var(--ink)] border border-[var(--line)] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Link Copied' : 'Share Link'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[#FFC21A] hover:text-[#14120A] text-[var(--ink)] border border-[var(--line)] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sticky HUD */}
      <div
        style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
        className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ${
          isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 h-[56px] flex items-center justify-between gap-3">
          <div className="flex flex-col text-left">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold">
              LTV : CAC RATIO
            </span>
            <div className="flex items-baseline gap-2">
              <span
                className={`font-mono font-black text-[20px] leading-none tabular-nums ${
                  derived.statusTier === 'optimal' ? 'text-[#12B76A]' : 'text-[#FFC21A]'
                }`}
              >
                {derived.ltvCacRatio !== null ? `${derived.ltvCacRatio.toFixed(2)}x` : '—'}
              </span>
              <span className="font-mono text-[11px] text-white/70">{derived.statusLabel}</span>
            </div>
          </div>
          <div className="font-mono text-xs text-right text-white/80">
            Payback:{' '}
            <strong className="text-[#FFC21A]">
              {derived.paybackMonths !== null ? `${derived.paybackMonths.toFixed(1)} mo` : '—'}
            </strong>
          </div>
        </div>
      </div>

      <ToolPageTemplate
        route={route}
        scenarioVault={
          <ScenarioVault
            toolSlug={route.slug}
            toolName={route.h1 || 'LTV to CAC Ratio Calculator'}
            scenarios={vault.scenarios}
            activeScenarioId={vault.activeScenarioId}
            isModalOpen={vault.isModalOpen}
            setIsModalOpen={vault.setIsModalOpen}
            onSaveScenario={vault.saveScenario}
            onApplyScenario={vault.applyScenario}
            onDeleteScenario={vault.deleteScenario}
            onClearAll={vault.clearAllScenarios}
            onExportJson={vault.exportScenariosJson}
            onExportCsv={vault.exportScenariosCsv}
          />
        }
        inputsPanel={inputsCard}
        resultPanel={resultsCard}
        analysisTabs={
          <div className="space-y-8">
            {/* Sensitivity Matrix Table */}
            <div className="p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card text-left">
              <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                LTV:CAC Scaling &amp; CAC Sensitivity Matrix
              </h3>
              <p className="text-xs text-[var(--ink-2)] mb-4">
                Explore how changes in your paid acquisition cost impact unit economics, net take-home profit, and payback velocity.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase">
                      <th className="py-2.5 px-3">CAC Tested</th>
                      <th className="py-2.5 px-3">Implied LTV:CAC</th>
                      <th className="py-2.5 px-3">Net Profit / User</th>
                      <th className="py-2.5 px-3">Payback Period</th>
                      <th className="py-2.5 px-3">Scaling Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {[0.6, 0.8, 1.0, 1.25, 1.6].map((mult, idx) => {
                      const testCac = cac * mult;
                      const testRatio = testCac > 0 ? derived.grossProfitLtv / testCac : 0;
                      const testNet = derived.grossProfitLtv - testCac;
                      const testPayback =
                        mode === 'ecommerce'
                          ? (aov * (grossMargin / 100) * (frequency / 12) > 0
                              ? testCac / (aov * (grossMargin / 100) * (frequency / 12))
                              : 0)
                          : testCac / (arpu * (grossMargin / 100));

                      const isCurrent = mult === 1.0;

                      return (
                        <tr
                          key={idx}
                          className={`hover:bg-[var(--surface-2)] transition-colors ${
                            isCurrent ? 'bg-[#FFC21A]/10 font-bold' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 tabular-nums">
                            {currencySymbol}
                            {testCac.toFixed(2)} {isCurrent && '(Current)'}
                          </td>
                          <td
                            className={`py-2.5 px-3 tabular-nums font-bold ${
                              testRatio >= 3.0
                                ? 'text-[#12B76A]'
                                : testRatio >= 2.0
                                ? 'text-[#FFC21A]'
                                : 'text-[#F04438]'
                            }`}
                          >
                            {testRatio.toFixed(2)}x
                          </td>
                          <td
                            className={`py-2.5 px-3 tabular-nums ${
                              testNet >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'
                            }`}
                          >
                            {currencySymbol}
                            {testNet.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums">{testPayback.toFixed(1)} mo</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                                testRatio >= 3.0
                                  ? 'bg-[#12B76A]/10 text-[#12B76A]'
                                  : testRatio >= 2.0
                                  ? 'bg-[#FFC21A]/10 text-[#D97706]'
                                  : 'bg-[#F04438]/10 text-[#F04438]'
                              }`}
                            >
                              {testRatio >= 3.0 ? 'Optimal Scale' : testRatio >= 2.0 ? 'Viable' : 'Loss Risk'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Technical Guide Accordion */}
            <GuideAccordion
              title="The 2026 LTV to CAC Ratio Guide: Benchmark Unit Economics & Payback Rules"
              takeaways={LTV_CAC_TAKEAWAYS}
            >
              <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-base font-bold text-[var(--ink)]">
                  Why 90% of Founders Miscalculate LTV: The Gross Margin Flaw
                </h4>
                <p>
                  The most pervasive error in financial modeling is calculating Customer Lifetime Value as cumulative top-line customer revenue:
                </p>
                <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs">
                  ❌ Dangerous Vanity Formula: LTV = Average Order Value × Annual Orders × Customer Lifespan
                </div>
                <p>
                  Revenue does not pay for advertising spend—gross margin cash pays for advertising spend. If a brand has an $80 AOV with 2.5 annual orders over 2 years, Revenue LTV is $400. If their gross margin is only 40%, they only generate <strong>$160 of gross profit cash</strong> across that customer's entire lifetime. Spending $90 to acquire that customer results in a true LTV:CAC of only 1.77x ($160 ÷ $90), creating severe working capital contraction once payroll and fulfillment overhead are subtracted.
                </p>
                <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[#12B76A]">
                  ✔ Legitimate Financial Standard: Gross Profit LTV = (Revenue LTV) × Gross Margin %
                </div>

                <h4 className="text-base font-bold text-[var(--ink)] pt-2">
                  The Payback Velocity Rule in Modern Growth
                </h4>
                <p>
                  Even an exceptional 5:1 LTV:CAC ratio can drive a company into bankruptcy if cash recovery velocity is too slow. If your CAC payback period exceeds 14 months, your operating accounts are continuously starved for cash while waiting for cohort maturity.
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>&lt; 6 Months Payback:</strong> Elite velocity. Cash is recycled 2+ times per year, enabling self-funded hypergrowth without venture debt.</li>
                  <li><strong>6 to 12 Months Payback:</strong> Standard healthy benchmark for venture-backed SaaS and DTC subscription brands.</li>
                  <li><strong>&gt; 14 Months Payback:</strong> High working capital vulnerability. Any unexpected churn spike or ad platform CPM jump threatens cash solvency.</li>
                </ul>
              </div>
            </GuideAccordion>

            <BentoSeoSection route={route} currencySymbol={currencySymbol} />
            <RecommendedToolsRail currentSlug={route.slug} />
          </div>
        }
      />
    </>
  );
};
