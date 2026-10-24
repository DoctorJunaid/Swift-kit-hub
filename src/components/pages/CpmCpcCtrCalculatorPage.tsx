import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { InsightBanner } from '../tool-template/InsightBanner';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  calculateCpmFunnelMetrics,
  formatCurrency,
  formatPercent,
  formatMultiplier,
  CpmFunnelCalculationMode,
} from '../../utils/calculatorMath';
import {
  Copy,
  Check,
  Share2,
  Download,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  BarChart3,
  TrendingUp,
  Target,
  ArrowRight,
  Sparkles,
  Zap,
  HelpCircle,
  Calculator,
  ShieldCheck,
} from 'lucide-react';

interface CpmCpcCtrCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ChannelPreset {
  id: string;
  name: string;
  platform: string;
  cpm: number;
  ctr: number;
  cvr: number;
  aov: number;
  cogs: number;
  shipping: number;
  fees: number;
}

const CHANNEL_PRESETS: ChannelPreset[] = [
  {
    id: 'meta-feed',
    name: 'Meta Ads',
    platform: 'Facebook & IG',
    cpm: 22.50,
    ctr: 1.85,
    cvr: 2.50,
    aov: 65.00,
    cogs: 18.00,
    shipping: 5.50,
    fees: 2.19,
  },
  {
    id: 'google-search',
    name: 'Google Search',
    platform: 'Intent PPC',
    cpm: 45.00,
    ctr: 3.80,
    cvr: 4.20,
    aov: 85.00,
    cogs: 26.00,
    shipping: 6.00,
    fees: 2.77,
  },
  {
    id: 'tiktok-spark',
    name: 'TikTok Ads',
    platform: 'In-Feed Video',
    cpm: 9.50,
    ctr: 1.30,
    cvr: 2.20,
    aov: 45.00,
    cogs: 12.00,
    shipping: 4.50,
    fees: 1.61,
  },
  {
    id: 'google-display',
    name: 'Google Display',
    platform: 'GDN Banners',
    cpm: 3.50,
    ctr: 0.45,
    cvr: 1.10,
    aov: 55.00,
    cogs: 16.00,
    shipping: 5.00,
    fees: 1.90,
  },
  {
    id: 'linkedin-b2b',
    name: 'LinkedIn B2B',
    platform: 'Lead Gen Forms',
    cpm: 48.00,
    ctr: 0.65,
    cvr: 6.50,
    aov: 350.00,
    cogs: 50.00,
    shipping: 0.00,
    fees: 10.45,
  },
  {
    id: 'youtube-video',
    name: 'YouTube Video',
    platform: 'Skippable In-Stream',
    cpm: 15.00,
    ctr: 0.80,
    cvr: 1.80,
    aov: 75.00,
    cogs: 22.00,
    shipping: 5.50,
    fees: 2.48,
  },
];

export const CpmCpcCtrCalculatorPage: React.FC<CpmCpcCtrCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Mode selection
  const [mode, setMode] = useState<CpmFunnelCalculationMode>('forward-rates');
  const [activePreset, setActivePreset] = useState<string>('meta-feed');

  // Primary Funnel Inputs
  const [adSpend, setAdSpend] = useState<number>(2000);
  const [cpm, setCpm] = useState<number>(22.50);
  const [ctr, setCtr] = useState<number>(1.85);
  const [cvr, setCvr] = useState<number>(2.50);

  // Diagnostic Counts Mode Inputs
  const [directImpressions, setDirectImpressions] = useState<number>(88889);
  const [directClicks, setDirectClicks] = useState<number>(1644);
  const [directOrders, setDirectOrders] = useState<number>(41);

  // Product & Order Economics
  const [aov, setAov] = useState<number>(65.00);
  const [cogs, setCogs] = useState<number>(18.00);
  const [shipping, setShipping] = useState<number>(5.50);
  const [fees, setFees] = useState<number>(2.19);
  const [targetCpa, setTargetCpa] = useState<number>(30.00);
  const [showEconomics, setShowEconomics] = useState<boolean>(true);

  // UI state
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'funnel' | 'benchmarks' | 'matrix' | 'scale'>('funnel');
  const [isHudVisible, setIsHudVisible] = useState<boolean>(true);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);
  const lastScrollY = useRef<number>(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Apply channel preset
  const handleSelectPreset = (preset: ChannelPreset) => {
    setActivePreset(preset.id);
    setCpm(preset.cpm);
    setCtr(preset.ctr);
    setCvr(preset.cvr);
    setAov(preset.aov);
    setCogs(preset.cogs);
    setShipping(preset.shipping);
    setFees(preset.fees);

    if (mode === 'diagnostic-counts') {
      const calcImpr = preset.cpm > 0 ? Math.round((adSpend / preset.cpm) * 1000) : 0;
      const calcClicks = Math.round(calcImpr * (preset.ctr / 100));
      const calcOrders = Math.round(calcClicks * (preset.cvr / 100));
      setDirectImpressions(calcImpr);
      setDirectClicks(calcClicks);
      setDirectOrders(calcOrders);
    }
  };

  // Perform calculation
  const metrics = useMemo(() => {
    return calculateCpmFunnelMetrics({
      mode,
      adSpend,
      cpm,
      ctrPercent: ctr,
      cvrPercent: cvr,
      directImpressions,
      directClicks,
      directOrders,
      aov,
      cogsPerOrder: cogs,
      shippingPerOrder: shipping,
      feesPerOrder: fees,
      targetCpa,
    });
  }, [mode, adSpend, cpm, ctr, cvr, directImpressions, directClicks, directOrders, aov, cogs, shipping, fees, targetCpa]);

  // Reset to default
  const handleReset = () => {
    const def = CHANNEL_PRESETS[0];
    handleSelectPreset(def);
    setAdSpend(2000);
    setMode('forward-rates');
  };

  // Sync diagnostic counts if switching to diagnostic mode
  const handleSwitchMode = (newMode: CpmFunnelCalculationMode) => {
    setMode(newMode);
    if (newMode === 'diagnostic-counts') {
      setDirectImpressions(metrics.impressions);
      setDirectClicks(metrics.clicks);
      setDirectOrders(metrics.orders);
    }
  };

  // Mobile HUD scroll listener (sticky top-[56px] below navbar)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 40) {
        setIsHudVisible(true);
      } else if (currentScrollY > lastScrollY.current + 8) {
        setIsHudVisible(false);
        setIsHudExpanded(false);
      } else if (currentScrollY < lastScrollY.current - 8) {
        setIsHudVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Copy plan summary
  const handleCopyPlan = () => {
    const brief = [
      `CPM, CPC, CTR & Funnel Plan [${activePreset.toUpperCase()}]`,
      `======================================================`,
      `Ad Spend: ${formatCurrency(metrics.adSpend, currencySymbol)}`,
      `Total Impressions: ${metrics.impressions.toLocaleString()} (${formatCurrency(metrics.cpm, currencySymbol)} CPM)`,
      `Link Clicks: ${metrics.clicks.toLocaleString()} (${formatPercent(metrics.ctrPercent)} CTR | ${formatCurrency(metrics.cpc, currencySymbol)} CPC)`,
      `Conversions / Orders: ${metrics.orders.toLocaleString()} (${formatPercent(metrics.cvrPercent)} CVR)`,
      `Realized CPA: ${formatCurrency(metrics.cpa, currencySymbol)} (Max Allowable: ${formatCurrency(metrics.maxAllowableCpa, currencySymbol)})`,
      `Gross Revenue: ${formatCurrency(metrics.revenue, currencySymbol)} (${formatMultiplier(metrics.roas)} ROAS)`,
      `Net Cash Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} Net Margin)`,
      `Diagnostic Status: ${metrics.diagnosticInsight.title} - ${metrics.diagnosticInsight.recommendation}`,
    ].join('\n');

    navigator.clipboard.writeText(brief).then(() => {
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2500);
    });
  };

  // Share calculation
  const handleShareLink = () => {
    const params = new URLSearchParams({
      spend: adSpend.toString(),
      cpm: cpm.toString(),
      ctr: ctr.toString(),
      cvr: cvr.toString(),
      aov: aov.toString(),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  // Export CSV
  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Campaign Model', mode === 'forward-rates' ? 'Forward Funnel Simulation' : 'Diagnostic Audit'],
      ['Platform Preset', activePreset],
      ['Ad Spend', metrics.adSpend.toFixed(2)],
      ['Impressions', metrics.impressions.toString()],
      ['CPM (Cost / 1k Views)', metrics.cpm.toFixed(2)],
      ['Link Clicks', metrics.clicks.toString()],
      ['Click-Through Rate (CTR %)', metrics.ctrPercent.toFixed(2)],
      ['Cost Per Click (CPC)', metrics.cpc.toFixed(2)],
      ['Conversions / Orders', metrics.orders.toString()],
      ['Conversion Rate (CVR %)', metrics.cvrPercent.toFixed(2)],
      ['Cost Per Acquisition (CPA)', metrics.cpa.toFixed(2)],
      ['Average Order Value (AOV)', metrics.aov.toFixed(2)],
      ['Gross Revenue', metrics.revenue.toFixed(2)],
      ['ROAS', metrics.roas !== null ? metrics.roas.toFixed(2) : 'N/A'],
      ['Product COGS & Fees', metrics.totalCogs.toFixed(2)],
      ['Max Allowable CPA', metrics.maxAllowableCpa.toFixed(2)],
      ['CPA Cushion', metrics.cpaCushion.toFixed(2)],
      ['Net Cash Profit', metrics.netProfit.toFixed(2)],
      ['Net Profit Margin %', metrics.netMarginPercent.toFixed(2)],
      ['Diagnostic Title', metrics.diagnosticInsight.title],
      ['Diagnostic Recommendation', metrics.diagnosticInsight.recommendation],
    ];

    const csvContent = rows.map((r) => `"${r[0]}","${r[1]}"`).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `media_funnel_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Insight banner object
  const derivedInsight = {
    currentRoas: metrics.roas,
    breakEvenRoas: metrics.breakEvenRoas,
    targetRoas: metrics.breakEvenRoas !== null ? Number((metrics.breakEvenRoas * 1.25).toFixed(2)) : null,
    targetCpa: metrics.maxAllowableCpa,
    contributionMargin: metrics.contributionMarginPerOrder,
    profitStatus: metrics.profitStatus,
  };

  // Color theme helpers
  const isLoss = metrics.profitStatus === 'loss';
  const isTight = metrics.profitStatus === 'tight';
  const heroColor = isLoss ? '#F04438' : (isTight ? '#FFC21A' : '#12B76A');
  const heroBg = isLoss ? 'rgba(240, 68, 56, 0.08)' : (isTight ? 'rgba(255, 194, 26, 0.08)' : 'rgba(18, 183, 106, 0.08)');
  const heroBorder = isLoss ? 'rgba(240, 68, 56, 0.25)' : (isTight ? 'rgba(255, 194, 26, 0.25)' : 'rgba(18, 183, 106, 0.25)');

  // 1. Inputs Panel
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Header & Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · FUNNEL STAGES &amp; CONVERSIONS
          </span>
          <div className="inline-flex rounded-lg p-0.5 bg-neutral-900 border border-neutral-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleSwitchMode('forward-rates')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                mode === 'forward-rates'
                  ? 'bg-amber-400 text-neutral-950 shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Forward Simulator
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('diagnostic-counts')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                mode === 'diagnostic-counts'
                  ? 'bg-amber-400 text-neutral-950 shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Diagnostic Audit
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Input Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id="funnel-adSpend"
            label="Total Ad Spend"
            value={adSpend}
            onChange={(val) => setAdSpend(val)}
            prefix={currencySymbol}
            step={100}
            min={0}
            helpText="Total paid advertising campaign budget"
          />

          {mode === 'forward-rates' ? (
            <>
              <NumberField
                id="funnel-cpm"
                label="Target CPM (Cost/1k Views)"
                value={cpm}
                onChange={(val) => setCpm(val)}
                prefix={currencySymbol}
                step={1}
                min={0.1}
                helpText="Auction cost per 1,000 video or feed views"
              />
              <NumberField
                id="funnel-ctr"
                label="Outbound CTR (%)"
                value={ctr}
                onChange={(val) => setCtr(val)}
                suffix="%"
                step={0.1}
                min={0.01}
                max={100}
                helpText="Click-through rate from view to store"
              />
              <NumberField
                id="funnel-cvr"
                label="Conversion Rate (CVR %)"
                value={cvr}
                onChange={(val) => setCvr(val)}
                suffix="%"
                step={0.1}
                min={0.01}
                max={100}
                helpText="Visitor to purchase or lead conversion rate"
              />
            </>
          ) : (
            <>
              <NumberField
                id="audit-impressions"
                label="Total Impressions"
                value={directImpressions}
                onChange={(val) => setDirectImpressions(val)}
                step={1000}
                min={0}
                helpText="Total ad views recorded in campaign"
              />
              <NumberField
                id="audit-clicks"
                label="Total Link Clicks"
                value={directClicks}
                onChange={(val) => setDirectClicks(val)}
                step={50}
                min={0}
                helpText="Unique outbound link clicks delivered"
              />
              <NumberField
                id="audit-orders"
                label="Reported Orders / Leads"
                value={directOrders}
                onChange={(val) => setDirectOrders(val)}
                step={1}
                min={0}
                helpText="Tracked customer conversions or leads"
              />
            </>
          )}
        </div>

        {/* Collapsible Unit Economics Section */}
        <div className="mt-5 pt-4 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowEconomics(!showEconomics)}
            className="w-full flex items-center justify-between text-left py-1 text-xs font-semibold text-[var(--ink-2)] hover:text-white transition-colors"
          >
            <span className="flex items-center gap-1.5 font-mono uppercase tracking-[0.08em] text-[11px]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              2 · Unit Economics &amp; Margin Guardrails
            </span>
            <span className="text-[var(--ink-3)] flex items-center gap-1 text-[11px]">
              {showEconomics ? 'Collapse' : 'Expand'}
              {showEconomics ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </button>

          {showEconomics && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 pt-2">
              <NumberField
                id="funnel-aov"
                label="Average Order Value (AOV)"
                value={aov}
                onChange={(val) => setAov(val)}
                prefix={currencySymbol}
                step={5}
                min={1}
                helpText="Revenue generated per converted customer"
              />
              <NumberField
                id="funnel-cogs"
                label="Product Sourcing (COGS)"
                value={cogs}
                onChange={(val) => setCogs(val)}
                prefix={currencySymbol}
                step={1}
                min={0}
                helpText="Unit manufacturing or wholesale cost"
              />
              <NumberField
                id="funnel-shipping"
                label="Shipping &amp; Packaging"
                value={shipping}
                onChange={(val) => setShipping(val)}
                prefix={currencySymbol}
                step={0.5}
                min={0}
                helpText="Postage, box, and pick-and-pack fulfillment"
              />
              <NumberField
                id="funnel-fees"
                label="Payment Gateway / Fees"
                value={fees}
                onChange={(val) => setFees(val)}
                prefix={currencySymbol}
                step={0.1}
                min={0}
                helpText="Gateway processing fees per transaction"
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="text-xs text-[var(--ink-3)] hover:text-white underline underline-offset-2 transition-colors"
        >
          Reset to Meta Default
        </button>
        <span className="text-[11px] font-mono text-[var(--ink-3)]">
          {mode === 'forward-rates' ? 'Simulating from auction rates' : 'Auditing raw campaign counts'}
        </span>
      </div>
    </div>
  );

  // 2. Results Panel
  const resultsPanel = (
    <div
      ref={resultsRef}
      className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left"
    >
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            2 · FUNNEL EFFICIENCY &amp; CPA VERDICT
          </span>
          <span
            className="font-mono text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider"
            style={{ color: heroColor, backgroundColor: heroBg, border: `1px solid ${heroBorder}` }}
          >
            {isLoss ? 'Negative Contribution' : (isTight ? 'Narrow Margin Cushion' : 'Profitable Acquisition')}
          </span>
        </div>

        {/* Hero Result Card */}
        <div
          className="p-4 sm:p-5 rounded-2xl mb-4 border transition-all"
          style={{ backgroundColor: heroBg, borderColor: heroBorder }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-2)] font-semibold">
              Cost Per Acquisition (CPA)
            </span>
            <span className="text-xs font-mono font-medium text-[var(--ink-3)]">
              Max Allowable: {formatCurrency(metrics.maxAllowableCpa, currencySymbol)}
            </span>
          </div>

          <div className="flex items-baseline gap-3 my-1">
            <span
              className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono"
              style={{ color: heroColor }}
            >
              {formatCurrency(metrics.cpa, currencySymbol)}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[var(--ink-2)]">
              {metrics.cpaCushion >= 0 ? (
                <span className="text-emerald-400">+{formatCurrency(metrics.cpaCushion, currencySymbol)} cushion/order</span>
              ) : (
                <span className="text-rose-400">-{formatCurrency(Math.abs(metrics.cpaCushion), currencySymbol)} loss/order</span>
              )}
            </span>
          </div>

          {/* Sub-headline Badges */}
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-[var(--line)] text-xs text-[var(--ink-2)]">
            <span className="inline-flex items-center gap-1 font-mono font-medium">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              ROAS: <strong className="text-white">{formatMultiplier(metrics.roas)}</strong>
            </span>
            <span>•</span>
            <span className="font-mono">
              Net Profit: <strong className={metrics.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)}
              </strong>
            </span>
            <span>•</span>
            <span className="font-mono">
              Net Margin: <strong className={metrics.netMarginPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {formatPercent(metrics.netMarginPercent)}
              </strong>
            </span>
          </div>
        </div>

        {/* 4 Unclipped KPI Tiles */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Calculated CPC"
            value={formatCurrency(metrics.cpc, currencySymbol)}
            subtext={`${metrics.clicks.toLocaleString()} total clicks`}
            badge={metrics.cpc <= 1.0 ? 'Efficient' : (metrics.cpc <= 2.5 ? 'Moderate' : 'High')}
            badgeColor={metrics.cpc <= 1.0 ? 'green' : (metrics.cpc <= 2.5 ? 'yellow' : 'red')}
          />
          <KpiTile
            label="Outbound CTR"
            value={formatPercent(metrics.ctrPercent)}
            subtext="Click-Through Rate"
            badge={metrics.ctrPercent >= 2.0 ? 'Strong Hook' : (metrics.ctrPercent >= 1.0 ? 'Average' : 'Low Hook')}
            badgeColor={metrics.ctrPercent >= 2.0 ? 'green' : (metrics.ctrPercent >= 1.0 ? 'yellow' : 'red')}
          />
          <KpiTile
            label="Effective CPM"
            value={formatCurrency(metrics.cpm, currencySymbol)}
            subtext={`${metrics.impressions.toLocaleString()} views`}
            badge={metrics.cpm <= 15 ? 'Low Cost' : (metrics.cpm <= 30 ? 'Normal' : 'High CPM')}
            badgeColor={metrics.cpm <= 15 ? 'green' : (metrics.cpm <= 30 ? 'yellow' : 'red')}
          />
          <KpiTile
            label="Store CVR"
            value={formatPercent(metrics.cvrPercent)}
            subtext={`${metrics.orders.toLocaleString()} purchases`}
            badge={metrics.cvrPercent >= 3.0 ? 'High CVR' : (metrics.cvrPercent >= 1.5 ? 'Normal' : 'Leaking')}
            badgeColor={metrics.cvrPercent >= 3.0 ? 'green' : (metrics.cvrPercent >= 1.5 ? 'yellow' : 'red')}
          />
        </div>

        {/* Diagnostic Insight Banner */}
        <div className="mb-4">
          <InsightBanner derived={derivedInsight} currencySymbol={currencySymbol} />
        </div>

        {/* Mini Funnel Step Breakdown */}
        <div className="p-3.5 rounded-xl bg-neutral-900/60 border border-[var(--line)] text-xs">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-800 text-[11px] font-mono text-[var(--ink-2)]">
            <span className="font-semibold uppercase tracking-wider">Funnel Conversion Stream</span>
            <span className="text-[var(--ink-3)]">Top ➔ Mid ➔ Bottom</span>
          </div>

          <div className="space-y-1.5 font-mono text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">1. Top Funnel (Impressions):</span>
              <span className="font-semibold text-white">
                {metrics.impressions.toLocaleString()} views ({formatCurrency(metrics.cpm, currencySymbol)} CPM)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">2. Mid Funnel (Link Clicks):</span>
              <span className="font-semibold text-white">
                {metrics.clicks.toLocaleString()} clicks ({formatPercent(metrics.ctrPercent)} CTR | {formatCurrency(metrics.cpc, currencySymbol)} CPC)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">3. Bottom Funnel (Purchases):</span>
              <span className="font-semibold text-white">
                {metrics.orders.toLocaleString()} orders ({formatPercent(metrics.cvrPercent)} CVR | {formatCurrency(metrics.cpa, currencySymbol)} CPA)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="mt-5 pt-4 border-t border-[var(--line)] flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopyPlan}
          className="flex-1 min-w-[140px] flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#FFC21A] hover:bg-[#e6ad15] text-[#111113] transition-all shadow-md active:scale-[0.98]"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
          {copiedBrief ? 'Copied to Clipboard' : 'Copy Funnel Plan'}
        </button>

        <button
          type="button"
          onClick={handleShareLink}
          className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 border border-[var(--line)] hover:border-neutral-700 text-white flex items-center gap-1.5 transition-colors"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-neutral-400" />}
          {copiedLink ? 'Link Copied' : 'Share'}
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 border border-[var(--line)] hover:border-neutral-700 text-white flex items-center gap-1.5 transition-colors"
          title="Download CSV Audit"
        >
          <Download className="w-3.5 h-3.5 text-neutral-400" />
          CSV
        </button>
      </div>
    </div>
  );

  // 3. Preset Channel Selector Bar
  const channelPresetBar = (
    <div className="w-full flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-left">
      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] shrink-0 font-semibold flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-amber-400" />
        Channel Presets:
      </span>
      {CHANNEL_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => handleSelectPreset(preset)}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 ${
            activePreset === preset.id
              ? 'bg-amber-400/10 text-amber-400 border-amber-400/40 shadow-xs'
              : 'bg-[var(--surface)] text-[var(--ink-2)] border-[var(--line)] hover:border-neutral-700 hover:text-white'
          }`}
        >
          <span>{preset.name}</span>
          <span className="text-[10px] font-mono opacity-70">(${preset.cpm} CPM)</span>
        </button>
      ))}
    </div>
  );

  // 4. Interactive Analysis Tabs Component
  const analysisTabsContent = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-6 shadow-card text-left">
      {/* Tabs navigation */}
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-3 overflow-x-auto scrollbar-none">
        {[
          { id: 'funnel', label: 'Funnel Stage Loss', icon: TrendingUp },
          { id: 'benchmarks', label: 'Platform Benchmarks', icon: BarChart3 },
          { id: 'matrix', label: 'CTR × CVR Matrix', icon: Target },
          { id: 'scale', label: 'Budget Scaling Curve', icon: SlidersHorizontal },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                isActive
                  ? 'bg-amber-400 text-neutral-950 font-bold shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-white hover:bg-neutral-900/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Funnel Stage Loss */}
      {activeTab === 'funnel' && (
        <div className="pt-4">
          <h4 className="text-sm font-bold text-white mb-2">Step-by-Step Conversion Stage Drop-Off</h4>
          <p className="text-xs text-[var(--ink-2)] mb-4">
            Auditing where marketing capital is lost across the buyer journey from auction view to confirmed revenue.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Funnel Stage</th>
                  <th className="py-2.5 px-3">Volume Count</th>
                  <th className="py-2.5 px-3">Transition Rate</th>
                  <th className="py-2.5 px-3">Unit Cost</th>
                  <th className="py-2.5 px-3">Stage Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-neutral-300">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-white">1. Ad Impressions</td>
                  <td className="py-2.5 px-3">{metrics.impressions.toLocaleString()} views</td>
                  <td className="py-2.5 px-3 text-neutral-400">100.0% (Top of Funnel)</td>
                  <td className="py-2.5 px-3">{formatCurrency(metrics.cpm, currencySymbol)} CPM</td>
                  <td className="py-2.5 px-3 text-emerald-400">Auction Visibility Baseline</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-white">2. Link Clicks</td>
                  <td className="py-2.5 px-3">{metrics.clicks.toLocaleString()} clicks</td>
                  <td className="py-2.5 px-3 text-amber-400">{formatPercent(metrics.ctrPercent)} Outbound CTR</td>
                  <td className="py-2.5 px-3">{formatCurrency(metrics.cpc, currencySymbol)} CPC</td>
                  <td className="py-2.5 px-3 text-neutral-300">
                    {metrics.ctrPercent >= 1.8 ? 'Strong Creative Hook' : 'Creative Refresh Recommended'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-white">3. Customer Purchases</td>
                  <td className="py-2.5 px-3">{metrics.orders.toLocaleString()} orders</td>
                  <td className="py-2.5 px-3 text-emerald-400">{formatPercent(metrics.cvrPercent)} Store CVR</td>
                  <td className="py-2.5 px-3 font-bold" style={{ color: heroColor }}>
                    {formatCurrency(metrics.cpa, currencySymbol)} CPA
                  </td>
                  <td className="py-2.5 px-3 text-neutral-300">
                    {metrics.cpa <= metrics.maxAllowableCpa ? 'Profitable Contribution' : 'Margin Drag'}
                  </td>
                </tr>
                <tr className="bg-neutral-900/40 font-bold">
                  <td className="py-2.5 px-3 text-amber-400">Total Campaign Value</td>
                  <td className="py-2.5 px-3 text-white">{formatCurrency(metrics.revenue, currencySymbol)} Rev</td>
                  <td className="py-2.5 px-3 text-white">{formatMultiplier(metrics.roas)} ROAS</td>
                  <td className="py-2.5 px-3 text-emerald-400">
                    {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)} Net
                  </td>
                  <td className="py-2.5 px-3 text-white">{formatPercent(metrics.netMarginPercent)} Net Margin</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Channel Benchmarks */}
      {activeTab === 'benchmarks' && (
        <div className="pt-4">
          <h4 className="text-sm font-bold text-white mb-2">2026 Paid Advertising Platform Benchmarks</h4>
          <p className="text-xs text-[var(--ink-2)] mb-4">
            Compare your active campaign metrics against industry averages across major ad networks.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Platform</th>
                  <th className="py-2.5 px-3">Avg CPM</th>
                  <th className="py-2.5 px-3">Avg CTR</th>
                  <th className="py-2.5 px-3">Implied CPC</th>
                  <th className="py-2.5 px-3">Avg CVR</th>
                  <th className="py-2.5 px-3">Typical CPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-neutral-300">
                {CHANNEL_PRESETS.map((p) => {
                  const implCpc = p.ctr > 0 ? p.cpm / (10 * p.ctr) : 0;
                  const implCpa = p.cvr > 0 ? implCpc / (p.cvr / 100) : 0;
                  const isCurrent = activePreset === p.id;
                  return (
                    <tr key={p.id} className={isCurrent ? 'bg-amber-400/10 text-white font-semibold' : ''}>
                      <td className="py-2.5 px-3 flex items-center gap-1.5">
                        {p.name} {isCurrent && <span className="text-[10px] text-amber-400 font-bold">(ACTIVE)</span>}
                      </td>
                      <td className="py-2.5 px-3">${p.cpm.toFixed(2)}</td>
                      <td className="py-2.5 px-3">{p.ctr.toFixed(2)}%</td>
                      <td className="py-2.5 px-3">${implCpc.toFixed(2)}</td>
                      <td className="py-2.5 px-3">{p.cvr.toFixed(2)}%</td>
                      <td className="py-2.5 px-3 font-semibold text-amber-400">${implCpa.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Sensitivity Matrix */}
      {activeTab === 'matrix' && (
        <div className="pt-4">
          <h4 className="text-sm font-bold text-white mb-2">CTR vs CVR Acquisition Cost Matrix</h4>
          <p className="text-xs text-[var(--ink-2)] mb-4">
            Shows resulting CPA at varying combinations of click-through rate and store conversion rate at current ${metrics.cpm.toFixed(2)} CPM.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase">
                  <th className="py-2 px-2 text-left">CTR \ CVR</th>
                  <th className="py-2 px-2">1.5% CVR</th>
                  <th className="py-2 px-2">2.5% CVR</th>
                  <th className="py-2 px-2">3.5% CVR</th>
                  <th className="py-2 px-2">5.0% CVR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {[1.0, 1.5, 2.0, 2.5, 3.0].map((testCtr) => {
                  const testCpc = testCtr > 0 ? metrics.cpm / (10 * testCtr) : 0;
                  return (
                    <tr key={testCtr} className="hover:bg-neutral-900/40">
                      <td className="py-2 px-2 text-left font-bold text-white">{testCtr.toFixed(1)}% CTR</td>
                      {[1.5, 2.5, 3.5, 5.0].map((testCvr) => {
                        const testCpa = testCvr > 0 ? testCpc / (testCvr / 100) : 0;
                        const isProfitable = testCpa <= metrics.maxAllowableCpa;
                        return (
                          <td
                            key={testCvr}
                            className={`py-2 px-2 font-semibold ${
                              isProfitable ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            ${testCpa.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Scaling Curve */}
      {activeTab === 'scale' && (
        <div className="pt-4">
          <h4 className="text-sm font-bold text-white mb-2">Monthly Budget Scaling Projections</h4>
          <p className="text-xs text-[var(--ink-2)] mb-4">
            Projected monthly traffic volume, orders, and net profit assuming current efficiency holds.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Ad Spend Tier</th>
                  <th className="py-2.5 px-3">Impressions</th>
                  <th className="py-2.5 px-3">Clicks</th>
                  <th className="py-2.5 px-3">Orders</th>
                  <th className="py-2.5 px-3">Gross Revenue</th>
                  <th className="py-2.5 px-3">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-neutral-300">
                {[500, 1000, 2500, 5000, 10000].map((spendTier) => {
                  const impr = metrics.cpm > 0 ? Math.round((spendTier / metrics.cpm) * 1000) : 0;
                  const clk = Math.round(impr * (metrics.ctrPercent / 100));
                  const ord = Math.round(clk * (metrics.cvrPercent / 100));
                  const rev = ord * aov;
                  const cogsTotal = ord * (cogs + shipping + fees);
                  const net = rev - cogsTotal - spendTier;
                  return (
                    <tr key={spendTier} className={spendTier === adSpend ? 'bg-amber-400/10 text-white font-bold' : ''}>
                      <td className="py-2.5 px-3 text-white font-semibold">${spendTier.toLocaleString()}</td>
                      <td className="py-2.5 px-3">{impr.toLocaleString()}</td>
                      <td className="py-2.5 px-3">{clk.toLocaleString()}</td>
                      <td className="py-2.5 px-3 font-semibold text-amber-400">{ord.toLocaleString()}</td>
                      <td className="py-2.5 px-3">${rev.toLocaleString()}</td>
                      <td className={`py-2.5 px-3 font-bold ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {net >= 0 ? '+' : ''}${net.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  // 5. Sticky Mobile HUD Component
  const stickyHud = (
    <div
      className={`lg:hidden sticky top-[56px] z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              REALIZED CPA
            </span>
            <span
              className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight"
              style={{ color: heroColor }}
            >
              {formatCurrency(metrics.cpa, currencySymbol)}
            </span>
          </div>

          <span
            className="hidden min-[360px]:inline-block font-mono text-[11px] font-bold uppercase tracking-wider"
            style={{ color: heroColor }}
          >
            {isLoss ? 'Loss Drag' : (isTight ? 'Tight Margin' : 'Profitable')}
          </span>
        </div>

        <div className="flex items-center gap-2 text-right shrink-0">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
            <span>
              ROAS <strong className="text-white font-bold">{formatMultiplier(metrics.roas)}</strong>
            </span>
            <span className="text-[10px]">
              Net{' '}
              <strong className={metrics.netProfit >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)}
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
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Effective CPC</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">
              {formatCurrency(metrics.cpc, currencySymbol)}
            </span>
            <span className="font-mono text-[10px] text-white/60">{metrics.clicks.toLocaleString()} clicks</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Outbound CTR</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">
              {formatPercent(metrics.ctrPercent)}
            </span>
            <span className="font-mono text-[10px] text-white/60">{metrics.impressions.toLocaleString()} views</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Effective CPM</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">
              {formatCurrency(metrics.cpm, currencySymbol)}
            </span>
            <span className="font-mono text-[10px] text-white/60">Per 1k impressions</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Store CVR</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">
              {formatPercent(metrics.cvrPercent)}
            </span>
            <span className="font-mono text-[10px] text-white/60">{metrics.orders.toLocaleString()} orders</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode={mode === 'forward-rates' ? 'unit-order' : 'total-campaign'}
      onModeChange={(m) => handleSwitchMode(m === 'unit-order' ? 'forward-rates' : 'diagnostic-counts')}
      onReset={handleReset}
      onShare={handleShareLink}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      presetRow={channelPresetBar}
      inputsPanel={inputsPanel}
      resultPanel={resultsPanel}
      analysisTabs={analysisTabsContent}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      guideSection={
        <GuideAccordion title="The 2026 Media Buying Funnel Guide: CPM, CPC, CTR & CPA Diagnostics">
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed">
            <div>
              <h3 className="text-base font-bold text-white mb-2">1. The Mathematical Funnel Cascade</h3>
              <p>
                Every paid advertising campaign follows a rigid mathematical cascade from top-of-funnel auction delivery to confirmed bottom-of-funnel cash margin:
              </p>
              <div className="p-4 rounded-xl bg-neutral-900 border border-[var(--line)] font-mono text-xs text-neutral-300 mt-2 space-y-1">
                <div>• Impressions = (Ad Spend ÷ CPM) × 1,000</div>
                <div>• Clicks = Impressions × (CTR ÷ 100)</div>
                <div>• CPC = Ad Spend ÷ Clicks = CPM ÷ (10 × CTR)</div>
                <div>• Orders / Leads = Clicks × (CVR ÷ 100)</div>
                <div>• CPA = Ad Spend ÷ Orders = CPC ÷ (CVR ÷ 100)</div>
                <div>• Net Profit = (Orders × AOV) - (Orders × Unit Costs) - Ad Spend</div>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-white mb-2">2. Why CTR Is the Ultimate Leverage Point</h3>
              <p>
                Because <span className="font-mono text-white">CPC = CPM ÷ (10 × CTR)</span>, doubling your click-through rate from 1.0% to 2.0% instantly cuts your traffic cost in half without needing auction discounts or bidding tricks. When CPC drops by 50%, your acquisition cost (CPA) drops by 50%, immediately widening your unit profit margin cushion.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-white mb-2">3. Diagnosing Media Buying Bottlenecks</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-neutral-900/80 border border-[var(--line)]">
                  <h4 className="font-bold text-amber-400 text-xs mb-1">Scenario A: High CTR + Low CVR</h4>
                  <p className="text-xs text-neutral-400">
                    Your ad creative and hooks are compelling, but shoppers bounce on your landing page. Audit mobile load times, pricing transparency, and checkout friction.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-neutral-900/80 border border-[var(--line)]">
                  <h4 className="font-bold text-rose-400 text-xs mb-1">Scenario B: High CPM + Low CTR</h4>
                  <p className="text-xs text-neutral-400">
                    Audience fatigue or poor hook retention. Meta and TikTok algorithms charge higher CPMs when user engagement drops. Test fresh creative hooks in the first 3 seconds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={
        <BentoSeoSection route={route} currencySymbol={currencySymbol} />
      }
    />
  );
};
