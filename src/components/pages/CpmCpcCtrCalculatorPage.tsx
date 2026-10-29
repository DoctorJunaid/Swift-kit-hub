import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { InsightBanner } from '../tool-template/InsightBanner';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const CPM_CPC_CTR_TAKEAWAYS = [
  'Funnel Metric Interdependence: Dynamically links CPM, CPC, and CTR so adjusting one variable instantly recalculates traffic costs.',
  'Traffic Efficiency Diagnostic: Pinpoints whether high customer acquisition cost stems from weak creative CTR or elevated auction CPMs.',
  'Target Conversion Feasibility: Identifies required landing page conversion rates needed to hit target CPA thresholds.',
];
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
  Sparkles,
  Layers,
  Receipt,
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
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (!isHudVisible) {
      setIsHudExpanded(false);
    }
  }, [isHudVisible]);

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const spend = parseFloat(params.get('spend') || '');
      if (!isNaN(spend) && spend >= 0) setAdSpend(spend);

      const cpmVal = parseFloat(params.get('cpm') || '');
      if (!isNaN(cpmVal) && cpmVal >= 0) setCpm(cpmVal);

      const ctrVal = parseFloat(params.get('ctr') || '');
      if (!isNaN(ctrVal) && ctrVal >= 0) setCtr(ctrVal);

      const cvrVal = parseFloat(params.get('cvr') || '');
      if (!isNaN(cvrVal) && cvrVal >= 0) setCvr(cvrVal);

      const aovVal = parseFloat(params.get('aov') || '');
      if (!isNaN(aovVal) && aovVal >= 0) setAov(aovVal);

      const cogsVal = parseFloat(params.get('cogs') || '');
      if (!isNaN(cogsVal) && cogsVal >= 0) setCogs(cogsVal);

      const shippingVal = parseFloat(params.get('shipping') || '');
      if (!isNaN(shippingVal) && shippingVal >= 0) setShipping(shippingVal);

      const feesVal = parseFloat(params.get('fees') || '');
      if (!isNaN(feesVal) && feesVal >= 0) setFees(feesVal);

      const modeParam = params.get('mode');
      if (modeParam === 'forward-rates' || modeParam === 'diagnostic-counts') {
        setMode(modeParam);
      }
    }
  }, []);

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
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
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
      setTimeout(() => setCopiedBrief(false), 2200);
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
      cogs: cogs.toString(),
      shipping: shipping.toString(),
      fees: fees.toString(),
      mode,
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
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

  // Modeled ad derived state for InsightBanner
  const derivedInsight = {
    currentRoas: metrics.roas,
    breakEvenRoas: metrics.breakEvenRoas,
    targetRoas: metrics.breakEvenRoas !== null ? Number((metrics.breakEvenRoas * 1.25).toFixed(2)) : null,
    targetCpa: metrics.maxAllowableCpa,
    contributionMargin: metrics.contributionMarginPerOrder,
    profitStatus: metrics.profitStatus,
  };

  // Color theme helpers strictly matching ROAS Workbench
  const isLoss = metrics.profitStatus === 'loss';
  const isTight = metrics.profitStatus === 'tight';
  const profitColor = isLoss ? 'text-[#F04438]' : (isTight ? 'text-[#FFC21A]' : 'text-[#12B76A]');
  const profitStatusLabel = isLoss
    ? 'Loss (Sub-Break-Even)'
    : (isTight ? 'Narrow Margin Cushion' : 'Profitable Acquisition');

  // 1. Inputs Panel Card (Clean, light/dark responsive)
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Header & Mode Switcher Segmented Control */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · FUNNEL STAGES &amp; CONVERSIONS
          </span>
          <div className="inline-flex p-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs font-bold gap-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleSwitchMode('forward-rates')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                mode === 'forward-rates'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              Forward Simulator
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('diagnostic-counts')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                mode === 'diagnostic-counts'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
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
        <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowEconomics(!showEconomics)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Unit economics &amp; margin guardrails</span>
            </div>
            {showEconomics ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showEconomics && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
              <NumberField
                id="funnel-aov"
                label="Retail Selling Price (AOV)"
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

      {/* Preset Status Footer inside input card */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>Active Channel: <strong className="text-[var(--ink)]">{CHANNEL_PRESETS.find((p) => p.id === activePreset)?.name}</strong></span>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          Reset to default
        </button>
      </div>
    </div>
  );

  // 2. Results Panel Card (Signature Vibrant Green/Red/Yellow Hierarchy matching ROAS Workbench)
  const resultsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Result Hero Headline: Clean typography matching ResultHero.tsx */}
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              REALIZED COST PER ACQUISITION (CPA)
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{profitStatusLabel}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div
              className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}
            >
              {formatCurrency(metrics.cpa, currencySymbol)}
            </div>
            <span className="text-xs sm:text-sm font-semibold text-[var(--ink-2)]">
              {metrics.cpaCushion >= 0 ? (
                <span className="text-[#12B76A]">+{formatCurrency(metrics.cpaCushion, currencySymbol)} cushion/order</span>
              ) : (
                <span className="text-[#F04438]">-{formatCurrency(Math.abs(metrics.cpaCushion), currencySymbol)} loss/order</span>
              )}
            </span>
          </div>

          {/* Clean Editorial Metric Readout */}
          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">Max Allowable: {formatCurrency(metrics.maxAllowableCpa, currencySymbol)}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatMultiplier(metrics.roas)} ROAS</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatPercent(metrics.netMarginPercent)} Net Margin</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${metrics.netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)} Net Cash
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid (1 row desktop, 2x2 phone/tablet) matching KpiTile.tsx */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Calculated CPC"
            value={formatCurrency(metrics.cpc, currencySymbol)}
            subnote={`${metrics.clicks.toLocaleString()} link clicks`}
            formula="Ad Spend ÷ Total Clicks"
            tooltipText="Effective traffic cost per outbound visitor."
          />
          <KpiTile
            label="Outbound CTR"
            value={formatPercent(metrics.ctrPercent)}
            subnote={metrics.ctrPercent >= 1.8 ? 'Strong Hook' : 'Creative Refresh'}
            formula="(Clicks ÷ Impressions) × 100"
            tooltipText="Click-through rate of ad creative & video hooks."
          />
          <KpiTile
            label="Effective CPM"
            value={formatCurrency(metrics.cpm, currencySymbol)}
            subnote={`${metrics.impressions.toLocaleString()} views`}
            formula="(Ad Spend ÷ Impressions) × 1000"
            tooltipText="Auction cost per 1,000 ad impressions."
          />
          <KpiTile
            label="Store CVR"
            value={formatPercent(metrics.cvrPercent)}
            subnote={`${metrics.orders.toLocaleString()} purchases`}
            formula="(Orders ÷ Clicks) × 100"
            tooltipText="Landing page and checkout conversion rate."
          />
        </div>

        {/* Insight Banner */}
        <div className="mb-4">
          <InsightBanner derived={derivedInsight} currencySymbol={currencySymbol} onCopyBrief={handleCopyPlan} />
        </div>

        {/* Mini Breakdown Summary matching ROAS Workbench (4 rows) */}
        <div className="p-3.5 sm:p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Top funnel visibility (Impressions):</span>
            <span className="font-bold text-[var(--ink)]">
              {metrics.impressions.toLocaleString()} views ({formatCurrency(metrics.cpm, currencySymbol)} CPM)
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Mid funnel traffic (Link Clicks):</span>
            <span className="font-bold text-[var(--ink)]">
              {metrics.clicks.toLocaleString()} clicks ({formatPercent(metrics.ctrPercent)} CTR • {formatCurrency(metrics.cpc, currencySymbol)} CPC)
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Bottom funnel conversion (Orders):</span>
            <span className="font-bold text-[var(--ink)]">
              {metrics.orders.toLocaleString()} orders ({formatPercent(metrics.cvrPercent)} CVR • {formatCurrency(metrics.cpa, currencySymbol)} CPA)
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Total campaign gross profit (pre-ads):</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrency(metrics.grossProfitBeforeAds, currencySymbol)} (Max CPA: {formatCurrency(metrics.maxAllowableCpa, currencySymbol)})
            </span>
          </div>
        </div>
      </div>

      {/* Primary Actions Row (Brand Yellow Primary matching Home & ROAS) */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyPlan}
          className="flex-1 min-h-[44px] px-5 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] border border-[#E5CE52] font-display font-bold text-xs sm:text-[14px] shadow-xs active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
          <span>{copiedBrief ? 'Copied to Clipboard' : 'Copy Funnel Plan'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareLink}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink-2)] font-mono text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink-2)] font-mono text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
          title="Download CSV Audit"
        >
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
      </div>
    </div>
  );

  // 3. Preset Channel Selector Bar matching PresetRow.tsx
  const channelPresetBar = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          CHANNEL PRESET:
        </span>
        {CHANNEL_PRESETS.map((preset) => {
          const isActive = preset.id === activePreset;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{preset.name}</span>
              <span className={`text-[10px] font-mono ${isActive ? 'text-[#FFC21A]/80' : 'text-[var(--ink-3)]'}`}>
                (${preset.cpm} CPM)
              </span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">ACTIVE:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {CHANNEL_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}
        </span>
      </div>
    </div>
  );

  // 4. Interactive Analysis Tabs Component matching AnalysisTabs.tsx
  const analysisTabsContent = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card p-4 sm:p-6 text-left">
      {/* Tab Switcher matching Segmented Control */}
      <div className="flex items-center gap-1.5 p-1 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] mb-5 overflow-x-auto no-scrollbar">
        {[
          { id: 'funnel', label: 'Funnel Stage Loss', icon: <TrendingUp className="w-3.5 h-3.5" /> },
          { id: 'benchmarks', label: 'Platform Benchmarks', icon: <BarChart3 className="w-3.5 h-3.5" /> },
          { id: 'matrix', label: 'CTR × CVR Matrix', icon: <Target className="w-3.5 h-3.5" /> },
          { id: 'scale', label: 'Budget Scaling Curve', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-[12px] font-mono text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Funnel Stage Loss */}
      {activeTab === 'funnel' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">Step-by-Step Conversion Stage Drop-Off</h3>
              <p className="text-xs text-[var(--ink-2)]">Auditing where marketing capital is lost across the buyer journey from auction view to confirmed revenue.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              100% Itemized
            </span>
          </div>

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
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                <tr>
                  <td className="py-2.5 px-3 font-semibold">1. Ad Impressions</td>
                  <td className="py-2.5 px-3">{metrics.impressions.toLocaleString()} views</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">100.0% (Top of Funnel)</td>
                  <td className="py-2.5 px-3 font-bold">{formatCurrency(metrics.cpm, currencySymbol)} CPM</td>
                  <td className="py-2.5 px-3 text-[#12B76A] font-medium">Auction Visibility Baseline</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold">2. Link Clicks</td>
                  <td className="py-2.5 px-3">{metrics.clicks.toLocaleString()} clicks</td>
                  <td className="py-2.5 px-3 text-[var(--ink)] font-bold">{formatPercent(metrics.ctrPercent)} Outbound CTR</td>
                  <td className="py-2.5 px-3 font-bold">{formatCurrency(metrics.cpc, currencySymbol)} CPC</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">
                    {metrics.ctrPercent >= 1.8 ? 'Strong Creative Hook' : 'Creative Refresh Recommended'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold">3. Customer Purchases</td>
                  <td className="py-2.5 px-3">{metrics.orders.toLocaleString()} orders</td>
                  <td className="py-2.5 px-3 text-[var(--ink)] font-bold">{formatPercent(metrics.cvrPercent)} Store CVR</td>
                  <td className="py-2.5 px-3 font-bold" style={{ color: isLoss ? '#F04438' : (isTight ? '#FFC21A' : '#12B76A') }}>
                    {formatCurrency(metrics.cpa, currencySymbol)} CPA
                  </td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">
                    {metrics.cpa <= metrics.maxAllowableCpa ? 'Profitable Contribution' : 'Margin Drag'}
                  </td>
                </tr>
                <tr className="bg-[var(--surface-2)] font-bold">
                  <td className="py-2.5 px-3 text-[var(--ink)]">Total Campaign Value</td>
                  <td className="py-2.5 px-3 text-[var(--ink)]">{formatCurrency(metrics.revenue, currencySymbol)} Rev</td>
                  <td className="py-2.5 px-3 text-[var(--ink)]">{formatMultiplier(metrics.roas)} ROAS</td>
                  <td className={`py-2.5 px-3 ${metrics.netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                    {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)} Net
                  </td>
                  <td className="py-2.5 px-3 text-[var(--ink)]">{formatPercent(metrics.netMarginPercent)} Net Margin</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Channel Benchmarks */}
      {activeTab === 'benchmarks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">2026 Paid Advertising Platform Benchmarks</h3>
              <p className="text-xs text-[var(--ink-2)]">Compare your active campaign metrics against industry averages across major ad networks.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              Cross-Platform
            </span>
          </div>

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
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {CHANNEL_PRESETS.map((p) => {
                  const implCpc = p.ctr > 0 ? p.cpm / (10 * p.ctr) : 0;
                  const implCpa = p.cvr > 0 ? implCpc / (p.cvr / 100) : 0;
                  const isCurrent = activePreset === p.id;
                  return (
                    <tr key={p.id} className={isCurrent ? 'bg-[var(--surface-2)] font-bold' : ''}>
                      <td className="py-2.5 px-3 flex items-center gap-1.5">
                        {p.name} {isCurrent && <span className="text-[10px] text-[#FFC21A] bg-[#111113] px-1.5 py-0.5 rounded-full font-bold">ACTIVE</span>}
                      </td>
                      <td className="py-2.5 px-3">${p.cpm.toFixed(2)}</td>
                      <td className="py-2.5 px-3">{p.ctr.toFixed(2)}%</td>
                      <td className="py-2.5 px-3">${implCpc.toFixed(2)}</td>
                      <td className="py-2.5 px-3">{p.cvr.toFixed(2)}%</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">${implCpa.toFixed(2)}</td>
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
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">CTR vs CVR Acquisition Cost Matrix</h3>
              <p className="text-xs text-[var(--ink-2)]">Shows resulting CPA at varying combinations of click-through rate and store conversion rate at current ${metrics.cpm.toFixed(2)} CPM.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              Sensitivity
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase">
                  <th className="py-2.5 px-3 text-left">CTR \ CVR</th>
                  <th className="py-2.5 px-3">1.5% CVR</th>
                  <th className="py-2.5 px-3">2.5% CVR</th>
                  <th className="py-2.5 px-3">3.5% CVR</th>
                  <th className="py-2.5 px-3">5.0% CVR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {[1.0, 1.5, 2.0, 2.5, 3.0].map((testCtr) => {
                  const testCpc = testCtr > 0 ? metrics.cpm / (10 * testCtr) : 0;
                  return (
                    <tr key={testCtr} className="hover:bg-[var(--surface-2)]">
                      <td className="py-2.5 px-3 text-left font-bold text-[var(--ink)]">{testCtr.toFixed(1)}% CTR</td>
                      {[1.5, 2.5, 3.5, 5.0].map((testCvr) => {
                        const testCpa = testCvr > 0 ? testCpc / (testCvr / 100) : 0;
                        const isProfitable = testCpa <= metrics.maxAllowableCpa;
                        return (
                          <td
                            key={testCvr}
                            className={`py-2.5 px-3 font-semibold ${
                              isProfitable ? 'text-[#12B76A]' : 'text-[#F04438]'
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
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">Monthly Budget Scaling Projections</h3>
              <p className="text-xs text-[var(--ink-2)]">Projected monthly traffic volume, orders, and net profit assuming current efficiency holds.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              Growth Curve
            </span>
          </div>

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
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {[500, 1000, 2500, 5000, 10000].map((spendTier) => {
                  const impr = metrics.cpm > 0 ? Math.round((spendTier / metrics.cpm) * 1000) : 0;
                  const clk = Math.round(impr * (metrics.ctrPercent / 100));
                  const ord = Math.round(clk * (metrics.cvrPercent / 100));
                  const rev = ord * aov;
                  const cogsTotal = ord * (cogs + shipping + fees);
                  const net = rev - cogsTotal - spendTier;
                  return (
                    <tr key={spendTier} className={spendTier === adSpend ? 'bg-[var(--surface-2)] font-bold' : ''}>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">${spendTier.toLocaleString()}</td>
                      <td className="py-2.5 px-3">{impr.toLocaleString()}</td>
                      <td className="py-2.5 px-3">{clk.toLocaleString()}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">{ord.toLocaleString()}</td>
                      <td className="py-2.5 px-3">${rev.toLocaleString()}</td>
                      <td className={`py-2.5 px-3 font-bold ${net >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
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

  // 5. Sticky Mobile HUD Component (Pinned right under navbar, snaps to top-0 when scrolled down)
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
              <span
                className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}
              >
                {formatCurrency(metrics.cpa, currencySymbol)}
              </span>
              <span
                className={`font-mono text-[11px] font-bold uppercase tracking-wider ${profitColor}`}
              >
                {profitStatusLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-right shrink-0">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
            <span>
              ROAS <strong className="text-white font-bold">{formatMultiplier(metrics.roas)}</strong>
            </span>
            <span className="text-[10px]">
              Net{' '}
              <strong className={metrics.netProfit >= 0 ? 'text-[#12B76A] font-bold' : 'text-[#F04438] font-bold'}>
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
            <span className="font-mono text-[10px] text-white/60">Per 1k views</span>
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
      modeLabels={{ unit: 'Rates Mode', campaign: 'Counts Mode' }}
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
        <GuideAccordion
          title="The 2026 Media Buying Funnel Guide: CPM, CPC, CTR & CPA Diagnostics"
          takeaways={CPM_CPC_CTR_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The Mathematical Funnel Cascade</h3>
              <p>
                Every paid advertising campaign follows a rigid mathematical cascade from top-of-funnel auction delivery to confirmed bottom-of-funnel cash margin:
              </p>
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2 space-y-1">
                <div>• Impressions = (Ad Spend ÷ CPM) × 1,000</div>
                <div>• Clicks = Impressions × (CTR ÷ 100)</div>
                <div>• CPC = Ad Spend ÷ Clicks = CPM ÷ (10 × CTR)</div>
                <div>• Orders / Leads = Clicks × (CVR ÷ 100)</div>
                <div>• CPA = Ad Spend ÷ Orders = CPC ÷ (CVR ÷ 100)</div>
                <div>• Net Profit = (Orders × AOV) - (Orders × Unit Costs) - Ad Spend</div>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Why CTR Is the Ultimate Leverage Point</h3>
              <p>
                Because <span className="font-mono text-[var(--ink)] font-bold">CPC = CPM ÷ (10 × CTR)</span>, doubling your click-through rate from 1.0% to 2.0% instantly cuts your traffic cost in half without needing auction discounts or bidding tricks. When CPC drops by 50%, your acquisition cost (CPA) drops by 50%, immediately widening your unit profit margin cushion.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. Diagnosing Media Buying Bottlenecks</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <h4 className="font-bold text-[#FFC21A] text-xs mb-1">Scenario A: High CTR + Low CVR</h4>
                  <p className="text-xs text-[var(--ink-2)]">
                    Your ad creative and hooks are compelling, but shoppers bounce on your landing page. Audit mobile load times, pricing transparency, and checkout friction.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
                  <h4 className="font-bold text-[#F04438] text-xs mb-1">Scenario B: High CPM + Low CTR</h4>
                  <p className="text-xs text-[var(--ink-2)]">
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
