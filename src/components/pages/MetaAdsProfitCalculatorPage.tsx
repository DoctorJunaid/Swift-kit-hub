import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { InsightBanner } from '../tool-template/InsightBanner';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const META_ADS_TAKEAWAYS = [
  'Blended POAS over Platform ROAS: Reconciles landed COGS and processing cuts to determine if ad spend is truly cash accretive.',
  'Break-Even CPA Floor: Computes the exact maximum acquisition cost permitted before paid advertising incurs net losses.',
  'Attribution Lag Accommodation: Accounts for 7-day click and 1-day view attribution delays when pacing campaign ad budgets.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { MetaAdsSeoSection } from '../calculator/MetaAdsSeoSection';
import {
  calculateMetaAdsMetrics,
  formatCurrency,
  formatPercent,
  formatMultiplier,
  MetaAdsInputs,
} from '../../utils/calculatorMath';
import {
  Copy,
  Check,
  Share2,
  Download,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Receipt,
  ShieldCheck,
  BarChart3,
  TrendingUp,
} from 'lucide-react';

interface MetaAdsProfitCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type MetaCalculationMode = 'budget-metrics' | 'direct-orders';

interface NichePreset {
  id: string;
  name: string;
  cpm: number;
  ctr: number;
  cvr: number;
  aov: number;
  cogs: number;
  shipping: number;
  refundRate: number;
  attributionDiscount: number;
}

const META_NICHE_PRESETS: NichePreset[] = [
  {
    id: 'fashion',
    name: 'Apparel',
    cpm: 22.50,
    ctr: 1.85,
    cvr: 2.20,
    aov: 68.00,
    cogs: 18.00,
    shipping: 6.00,
    refundRate: 12.0,
    attributionDiscount: 15.0,
  },
  {
    id: 'beauty',
    name: 'Beauty',
    cpm: 26.50,
    ctr: 2.20,
    cvr: 3.40,
    aov: 54.00,
    cogs: 9.50,
    shipping: 4.80,
    refundRate: 2.5,
    attributionDiscount: 20.0,
  },
  {
    id: 'supplements',
    name: 'Health',
    cpm: 34.00,
    ctr: 1.95,
    cvr: 2.80,
    aov: 79.00,
    cogs: 14.50,
    shipping: 5.50,
    refundRate: 3.5,
    attributionDiscount: 15.0,
  },
  {
    id: 'home',
    name: 'Home',
    cpm: 19.50,
    ctr: 1.60,
    cvr: 2.10,
    aov: 94.00,
    cogs: 29.00,
    shipping: 9.50,
    refundRate: 4.0,
    attributionDiscount: 12.0,
  },
  {
    id: 'gadgets',
    name: 'Electronics',
    cpm: 24.00,
    ctr: 1.75,
    cvr: 1.90,
    aov: 129.00,
    cogs: 52.00,
    shipping: 7.50,
    refundRate: 5.5,
    attributionDiscount: 15.0,
  },
];

export const MetaAdsProfitCalculatorPage: React.FC<MetaAdsProfitCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Calculation mode
  const [mode, setMode] = useState<MetaCalculationMode>('budget-metrics');
  const [activePreset, setActivePreset] = useState<string>('fashion');

  // Funnel Inputs
  const [adSpend, setAdSpend] = useState<number>(1500);
  const [cpm, setCpm] = useState<number>(22.50);
  const [ctr, setCtr] = useState<number>(1.85);
  const [cvr, setCvr] = useState<number>(2.20);
  const [directOrders, setDirectOrders] = useState<number>(28);

  // Product & Order Economics
  const [aov, setAov] = useState<number>(68.00);
  const [cogs, setCogs] = useState<number>(18.00);
  const [shipping, setShipping] = useState<number>(6.00);
  const [feePercent, setFeePercent] = useState<number>(2.9);
  const [feeFixed, setFeeFixed] = useState<number>(0.30);
  const [refundRate, setRefundRate] = useState<number>(12.0);

  // Advanced Overhead & Attribution
  const [showOverrides, setShowOverrides] = useState<boolean>(false);
  const [attributionDiscount, setAttributionDiscount] = useState<number>(15.0);
  const [agencyFee, setAgencyFee] = useState<number>(0);
  const [targetMargin, setTargetMargin] = useState<number>(20.0);

  // UI state
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'ledger' | 'attribution' | 'scenarios' | 'scale'>('ledger');

  // Mobile HUD scroll listener (sticky under navbar, snaps to top-0 when scrolled down)
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (!isHudVisible) {
      setIsHudExpanded(false);
    }
  }, [isHudVisible]);

  // Initialize from URL search parameters if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('spend')) setAdSpend(Number(params.get('spend')) || 1500);
      if (params.get('cpm')) setCpm(Number(params.get('cpm')) || 22.5);
      if (params.get('ctr')) setCtr(Number(params.get('ctr')) || 1.85);
      if (params.get('cvr')) setCvr(Number(params.get('cvr')) || 2.2);
      if (params.get('aov')) setAov(Number(params.get('aov')) || 68);
      if (params.get('cogs')) setCogs(Number(params.get('cogs')) || 18);
      if (params.get('shipping')) setShipping(Number(params.get('shipping')) || 6);
      if (params.get('refund')) setRefundRate(Number(params.get('refund')) || 12);
      if (params.get('discount')) {
        setAttributionDiscount(Number(params.get('discount')) || 15);
        setShowOverrides(true);
      }
      if (params.get('targetMargin')) {
        setTargetMargin(Number(params.get('targetMargin')) || 20);
        setShowOverrides(true);
      }
    }
  }, []);

  // Preset Selection Handler
  const handleApplyPreset = (preset: NichePreset) => {
    setActivePreset(preset.id);
    setCpm(preset.cpm);
    setCtr(preset.ctr);
    setCvr(preset.cvr);
    setAov(preset.aov);
    setCogs(preset.cogs);
    setShipping(preset.shipping);
    setRefundRate(preset.refundRate);
    setAttributionDiscount(preset.attributionDiscount);
  };

  const handleReset = () => {
    const fashion = META_NICHE_PRESETS[0];
    handleApplyPreset(fashion);
    setAdSpend(1500);
    setDirectOrders(28);
    setFeePercent(2.9);
    setFeeFixed(0.30);
    setAgencyFee(0);
    setTargetMargin(20);
    setShowOverrides(false);
  };

  // Master Calculation Memo
  const metrics = useMemo(() => {
    const inputs: MetaAdsInputs = {
      mode,
      adSpend,
      cpm,
      ctrPercent: ctr,
      cvrPercent: cvr,
      aov,
      cogsPerUnit: cogs,
      shippingFulfillment: shipping,
      processingFeePercent: feePercent,
      processingFeeFixed: feeFixed,
      refundRatePercent: refundRate,
      agencyManagementFee: agencyFee,
      targetNetMarginPercent: targetMargin,
      attributionDiscountPercent: attributionDiscount,
      directOrdersCount: directOrders,
    };
    return calculateMetaAdsMetrics(inputs);
  }, [
    mode,
    adSpend,
    cpm,
    ctr,
    cvr,
    directOrders,
    aov,
    cogs,
    shipping,
    feePercent,
    feeFixed,
    refundRate,
    agencyFee,
    targetMargin,
    attributionDiscount,
  ]);

  const isProfit = metrics.netProfit > 0.05;
  const isLoss = metrics.netProfit < -0.05;
  const isBreakEven = !isProfit && !isLoss;

  let profitColor = 'text-[#F04438]';
  let statusText = 'Loss';

  if (isProfit) {
    profitColor = 'text-[#12B76A]';
    statusText = 'Profitable Campaign';
  } else if (isBreakEven) {
    profitColor = 'text-[#FFC21A]';
    statusText = 'Break-Even';
  }

  // Copy Executive Brief Handler
  const handleCopyBrief = () => {
    const text = `📊 META ADS PROFIT & ATTRIBUTION EXECUTIVE BRIEF (${route.targetKeyword || 'Meta Ads Profit Calculator'})
• Meta Ad Spend: ${formatCurrency(metrics.totalAdSpend, currencySymbol)}
• Realized Revenue: ${formatCurrency(metrics.realizedGrossRevenue, currencySymbol)} (${metrics.realizedOrders} purchases after ${attributionDiscount}% overlap discount)
• In-Platform Reported ROAS: ${formatMultiplier(metrics.inPlatformRoas)} ➔ Realized True ROAS: ${formatMultiplier(metrics.realizedRoas)}
• Realized Ad CPA: ${formatCurrency(metrics.realizedCpa, currencySymbol)} (In-Platform CPA: ${formatCurrency(metrics.cpa, currencySymbol)})
• Unit Gross Margin (Pre-Ads): ${formatCurrency(metrics.unitContributionBeforeAds, currencySymbol)}
• Break-Even ROAS Floor: ${formatMultiplier(metrics.breakEvenRoas)} (Kill-Point CPA: ${formatCurrency(metrics.breakEvenCpa, currencySymbol)})
• Target ROAS (${targetMargin}% Net): ${metrics.targetRoas ? formatMultiplier(metrics.targetRoas) : 'N/A'} (Target Max CPA: ${metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : 'N/A'})
• Net Cash Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} Net Margin)
• True POAS: ${formatMultiplier(metrics.poas)} (${metrics.poas !== null && metrics.poas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'})
• Stop-Loss Rule: IF 3-Day Realized ROAS < ${metrics.breakEvenRoas ? metrics.breakEvenRoas.toFixed(2) : '1.80'}x AND Spend > ${formatCurrency(metrics.breakEvenCpa, currencySymbol)} THEN PAUSE AD SET
Generated via SwiftKitHub: https://swiftkithub.com/meta-ads-profit-calculator`;

    navigator.clipboard.writeText(text);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  // Copy Shareable URL
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('spend', adSpend.toFixed(2));
      url.searchParams.set('cpm', cpm.toFixed(2));
      url.searchParams.set('ctr', ctr.toFixed(2));
      url.searchParams.set('cvr', cvr.toFixed(2));
      url.searchParams.set('aov', aov.toFixed(2));
      url.searchParams.set('cogs', cogs.toFixed(2));
      url.searchParams.set('shipping', shipping.toFixed(2));
      url.searchParams.set('refund', refundRate.toFixed(1));
      url.searchParams.set('discount', attributionDiscount.toFixed(1));
      url.searchParams.set('targetMargin', targetMargin.toFixed(1));

      window.history.replaceState({}, '', url.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Export CSV Audit Data
  const handleDownloadCsv = () => {
    const csvContent = [
      ['Metric', 'Value'],
      ['Meta Ad Spend', metrics.totalAdSpend.toFixed(2)],
      ['Impressions', metrics.impressions.toString()],
      ['Clicks', metrics.clicks.toString()],
      ['Cost Per Click (CPC)', metrics.cpc.toFixed(2)],
      ['Reported Purchases', metrics.orders.toString()],
      ['In-Platform Reported CPA', metrics.cpa.toFixed(2)],
      ['Attribution Overlap Discount %', attributionDiscount.toString()],
      ['Realized Purchases', metrics.realizedOrders.toString()],
      ['Realized CPA', metrics.realizedCpa.toFixed(2)],
      ['Retail Selling Price (AOV)', aov.toFixed(2)],
      ['Realized Gross Revenue', metrics.realizedGrossRevenue.toFixed(2)],
      ['Landed Product COGS', (cogs * metrics.realizedOrders).toFixed(2)],
      ['Shipping & Fulfillment Costs', (shipping * metrics.realizedOrders).toFixed(2)],
      ['Payment Gateway Fees', metrics.totalProcessingFees.toFixed(2)],
      ['Refund Reserve Drag', metrics.totalRefundLoss.toFixed(2)],
      ['Pre-Ad Contribution Margin', metrics.unitContributionBeforeAds.toFixed(2)],
      ['Break-Even ROAS Floor', metrics.breakEvenRoas !== null ? `${metrics.breakEvenRoas.toFixed(2)}x` : 'N/A'],
      ['Kill-Point Max CPA', metrics.breakEvenCpa.toFixed(2)],
      ['In-Platform ROAS', metrics.inPlatformRoas !== null ? `${metrics.inPlatformRoas.toFixed(2)}x` : 'N/A'],
      ['Realized ROAS', metrics.realizedRoas !== null ? `${metrics.realizedRoas.toFixed(2)}x` : 'N/A'],
      ['Net Cash Profit', metrics.netProfit.toFixed(2)],
      ['Net Margin %', `${metrics.netMarginPercent.toFixed(2)}%`],
      ['True POAS', metrics.poas !== null ? `${metrics.poas.toFixed(2)}x` : 'N/A'],
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `meta_ads_profit_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Modeled ad derived state for InsightBanner
  const derivedInsight = {
    currentRoas: metrics.realizedRoas,
    breakEvenRoas: metrics.breakEvenRoas,
    targetRoas: metrics.targetRoas,
    targetCpa: metrics.targetMaxCpa,
    contributionMargin: metrics.breakEvenCpa,
    profitStatus: isLoss ? 'loss' : (metrics.netMarginPercent < targetMargin ? 'tight' : 'healthy'),
  };

  // 1. Inputs Panel Card
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · META CAMPAIGN &amp; UNIT ECONOMICS
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            {mode === 'budget-metrics' ? 'CPM & CTR Funnel Mode' : 'Direct Orders Mode'}
          </span>
        </div>

        {/* 2-Column Responsive Field Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id="meta-adSpend"
            label="Meta Ad Spend"
            value={adSpend}
            onChange={(val) => setAdSpend(val)}
            prefix={currencySymbol}
            step={100}
            min={0}
            helpText="Total paid Meta ad budget spend"
          />

          {mode === 'budget-metrics' ? (
            <NumberField
              id="meta-cpm"
              label="Meta CPM (Cost/1k Views)"
              value={cpm}
              onChange={(val) => setCpm(val)}
              prefix={currencySymbol}
              step={1}
              min={0.1}
              helpText="Average cost per 1,000 impressions"
            />
          ) : (
            <NumberField
              id="meta-directOrders"
              label="Reported Purchases"
              value={directOrders}
              onChange={(val) => setDirectOrders(val)}
              step={1}
              min={1}
              helpText="In-platform tracked conversion count"
            />
          )}

          {mode === 'budget-metrics' && (
            <>
              <NumberField
                id="meta-ctr"
                label="Outbound CTR (%)"
                value={ctr}
                onChange={(val) => setCtr(val)}
                suffix="%"
                step={0.1}
                min={0}
                helpText="Click-through rate to landing page"
              />
              <NumberField
                id="meta-cvr"
                label="Store CVR (%)"
                value={cvr}
                onChange={(val) => setCvr(val)}
                suffix="%"
                step={0.1}
                min={0}
                helpText="Conversion rate of visitors to buyers"
              />
            </>
          )}

          <NumberField
            id="meta-aov"
            label="Average Order Value (AOV)"
            value={aov}
            onChange={(val) => setAov(val)}
            prefix={currencySymbol}
            step={1}
            min={0}
            helpText="Gross customer checkout price"
          />
          <NumberField
            id="meta-cogs"
            label="Product Sourcing (COGS)"
            value={cogs}
            onChange={(val) => setCogs(val)}
            prefix={currencySymbol}
            step={1}
            min={0}
            helpText="Unit manufacturing & landed freight"
          />

          <NumberField
            id="meta-shipping"
            label="Shipping & Packaging"
            value={shipping}
            onChange={(val) => setShipping(val)}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Courier freight & box materials"
          />
          <NumberField
            id="meta-refund"
            label="Customer Return Rate"
            value={refundRate}
            onChange={(val) => setRefundRate(val)}
            suffix="%"
            step={0.5}
            min={0}
            max={100}
            helpText="Reserve allowance for customer returns"
          />

          <NumberField
            id="meta-feePercent"
            label="Processing Fee (%)"
            value={feePercent}
            onChange={(val) => setFeePercent(val)}
            suffix="%"
            step={0.1}
            min={0}
            max={100}
            helpText="Gateway processing percentage"
          />
          <NumberField
            id="meta-attributionDiscount"
            label="Attribution Haircut (%)"
            value={attributionDiscount}
            onChange={(val) => setAttributionDiscount(val)}
            suffix="%"
            step={1}
            min={0}
            max={90}
            helpText="View-through & phantom conversion haircut"
          />
        </div>

        {/* Inline Overrides Accordion */}
        <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowOverrides(!showOverrides)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Agency retainer &amp; target margin cushion</span>
            </div>
            {showOverrides ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showOverrides && (
            <div className="grid grid-cols-2 gap-3 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
              <NumberField
                id="meta-targetMargin"
                label="Target Profit Margin (%)"
                value={targetMargin}
                onChange={(val) => setTargetMargin(val)}
                suffix="%"
                step={1}
                min={0}
                max={90}
                helpText="Required net profit buffer above floor"
              />
              <NumberField
                id="meta-agencyFee"
                label="Agency Management Retainer"
                value={agencyFee}
                onChange={(val) => setAgencyFee(val)}
                prefix={currencySymbol}
                step={250}
                min={0}
                helpText="Monthly fixed agency or media fee"
              />
            </div>
          )}
        </div>
      </div>

      {/* Preset Status Footer inside input card */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>Active Niche: <strong className="text-[var(--ink)]">{META_NICHE_PRESETS.find(p => p.id === activePreset)?.name || 'Custom'}</strong></span>
        <button
          type="button"
          onClick={() => {
            const p = META_NICHE_PRESETS.find(p => p.id === activePreset) || META_NICHE_PRESETS[0];
            handleApplyPreset(p);
          }}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          Reset to preset
        </button>
      </div>
    </div>
  );

  // 2. Results Panel Card
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Result Hero Headline: Vibrant Green / Red / Yellow Net Profit */}
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              MODELED NET CASH PROFIT
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{statusText}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div
              className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}
            >
              {formatCurrency(metrics.netProfit, currencySymbol)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{formatPercent(metrics.netMarginPercent)} Net Margin</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatMultiplier(metrics.poas)} POAS</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${metrics.poas !== null && metrics.poas >= 1.0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {metrics.poas !== null && metrics.poas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid (1 row desktop, 2x2 phone/tablet) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Break-Even ROAS"
            value={formatMultiplier(metrics.breakEvenRoas)}
            subnote="Survival floor"
            formula="AOV ÷ Unit Contribution"
            tooltipText="Minimum ad return needed to avoid losing cash on Meta ad spend."
          />
          <KpiTile
            label="Realized ROAS"
            value={formatMultiplier(metrics.realizedRoas)}
            subnote={`Reported: ${formatMultiplier(metrics.inPlatformRoas)}`}
            formula="Realized Revenue ÷ Spend"
            tooltipText="True ROAS after deducting Meta's phantom view-through overlap."
          />
          <KpiTile
            label="Realized CPA"
            value={formatCurrency(metrics.realizedCpa, currencySymbol)}
            subnote={`Floor: ${formatCurrency(metrics.breakEvenCpa, currencySymbol)}`}
            formula="Spend ÷ Realized Orders"
            tooltipText="Actual customer acquisition cost after subtracting attributed overlap."
          />
          <KpiTile
            label="True POAS"
            value={formatMultiplier(metrics.poas)}
            subnote={metrics.poas !== null && metrics.poas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
            formula="Gross Margin ÷ Ad Spend"
            tooltipText="Profit On Ad Spend: real gross margin deposited per dollar of Meta ad budget."
          />
        </div>

        {/* Insight Banner */}
        <div className="mb-4">
          <InsightBanner derived={derivedInsight as any} currencySymbol={currencySymbol} onCopyBrief={handleCopyBrief} />
        </div>

        {/* Mini Breakdown Summary (4 rows) */}
        <div className="p-3.5 sm:p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Realized Revenue (after overlap):</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrency(metrics.realizedGrossRevenue, currencySymbol)} ({metrics.realizedOrders} purchases)
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Attribution overlap haircut:</span>
            <span className="font-bold text-[var(--ink)]">
              {attributionDiscount}% (Reported: {metrics.orders} orders)
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Target Max CPA ({targetMargin}% margin):</span>
            <span className="font-bold text-[var(--ink)]">
              {metrics.targetMaxCpa ? formatCurrency(metrics.targetMaxCpa, currencySymbol) : '—'} (Target ROAS: {formatMultiplier(metrics.targetRoas)})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Break-even kill floor CPA:</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrency(metrics.breakEvenCpa, currencySymbol)}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Actions Row (Brand Yellow Primary matching Home) */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyBrief}
          className="flex-1 min-h-[44px] px-5 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] border border-[#E5CE52] font-display font-bold text-xs sm:text-[14px] shadow-xs active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-[#14120A]" /> : <Copy className="w-4 h-4 text-[#14120A]" />}
          <span>{copiedBrief ? 'Executive Brief Copied!' : 'Copy Executive Brief'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Export CSV audit file"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CSV</span>
        </button>
      </div>
    </div>
  );

  // Sticky Mobile HUD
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
              NET PROFIT
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
                {formatCurrency(metrics.netProfit, currencySymbol)}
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
              Realized <strong className="text-white font-bold">{formatMultiplier(metrics.realizedRoas)}</strong>
            </span>
            <span className="text-[10px] text-white/60">
              POAS <strong className="text-[#FFC21A] font-bold">{formatMultiplier(metrics.poas)}</strong>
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
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Break-Even ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplier(metrics.breakEvenRoas)}</span>
            <span className="font-mono text-[10px] text-white/60">Survival floor</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Realized ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplier(metrics.realizedRoas)}</span>
            <span className="font-mono text-[10px] text-white/60">True ad return</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Realized CPA</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrency(metrics.realizedCpa, currencySymbol)}</span>
            <span className="font-mono text-[10px] text-white/60">Kill: {formatCurrency(metrics.breakEvenCpa, currencySymbol)}</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">True POAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplier(metrics.poas)}</span>
            <span className="font-mono text-[10px] text-white/60">Margin deposit</span>
          </div>
        </div>
      )}
    </div>
  );

  // Preset Row Component
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          NICHE PRESET:
        </span>
        {META_NICHE_PRESETS.map((p) => {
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
              <span className={`text-[10px] font-mono ${isSelected ? 'text-[#FFC21A]/80' : 'text-[var(--ink-3)]'}`}>
                (${p.cpm} CPM)
              </span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold shrink-0">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">ATTRIBUTION:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          −{attributionDiscount}% Haircut
        </span>
      </div>
    </div>
  );

  // Meta Analysis Tabs
  const analysisTabs = (
    <section className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card overflow-hidden text-left">
      {/* Tab Navigation */}
      <div className="flex items-center gap-1 p-2 sm:p-3 border-b border-[var(--line)] overflow-x-auto bg-[var(--surface-2)]">
        {[
          { id: 'ledger', label: 'Unit Cashflow Ledger', icon: Receipt },
          { id: 'attribution', label: 'Attribution Haircut', icon: ShieldCheck },
          { id: 'scenarios', label: 'Spend Sensitivity Grid', icon: BarChart3 },
          { id: 'scale', label: 'Monthly Scale Simulator', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-white/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-6">
        {/* Tab 1: Ledger */}
        {activeTab === 'ledger' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
              <span className="font-mono text-xs font-bold uppercase text-[var(--ink-3)]">
                Per-Order Realized Cashflow Allocation ({metrics.realizedOrders} Realized Orders)
              </span>
              <span className="font-mono text-xs text-[var(--ink-2)]">Attribution Discounted</span>
            </div>

            <div className="divide-y divide-[var(--line)] font-mono text-xs sm:text-sm">
              <div className="flex justify-between py-2 text-[var(--ink-2)]">
                <span>Average Order Value (AOV)</span>
                <span className="font-bold text-[var(--ink)]">+{formatCurrency(aov, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 text-[var(--ink-2)]">
                <span>Landed Product COGS</span>
                <span className="font-bold text-[#F04438]">−{formatCurrency(cogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 text-[var(--ink-2)]">
                <span>Pick, Pack &amp; Courier Freight</span>
                <span className="font-bold text-[#F04438]">−{formatCurrency(shipping, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 text-[var(--ink-2)]">
                <span>Payment Processing Fee ({feePercent}% + {currencySymbol}{feeFixed})</span>
                <span className="font-bold text-[#F04438]">−{formatCurrency(aov * (feePercent / 100) + feeFixed, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 text-[var(--ink-2)]">
                <span>Customer Return Reserve ({refundRate}%)</span>
                <span className="font-bold text-[#F04438]">−{formatCurrency((refundRate / 100) * (shipping + (aov * (feePercent / 100) + feeFixed) + (cogs * 0.25)), currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2.5 font-bold bg-[var(--surface-2)] px-3 rounded-[12px] my-1">
                <span className="text-[var(--ink)]">Gross Margin Before Ads (Kill Floor CPA)</span>
                <span className="text-[var(--ink)]">+{formatCurrency(metrics.unitContributionBeforeAds, currencySymbol)}</span>
              </div>
              <div className="flex justify-between py-2 text-[var(--ink-2)]">
                <span>Realized Meta CPA (Ad Spend / Realized Order)</span>
                <span className="font-bold text-[#F04438]">−{formatCurrency(metrics.realizedCpa, currencySymbol)}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] flex items-center justify-between font-mono">
              <span className="font-bold text-xs sm:text-sm text-[var(--ink)]">Net Cash Margin Per Order:</span>
              <span className={`font-extrabold text-base sm:text-lg tabular-nums ${metrics.unitContributionBeforeAds - metrics.realizedCpa >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                {formatCurrency(metrics.unitContributionBeforeAds - metrics.realizedCpa, currencySymbol)}
              </span>
            </div>
          </div>
        )}

        {/* Tab 2: Attribution */}
        {activeTab === 'attribution' && (
          <div className="space-y-4 font-mono text-xs sm:text-sm">
            <div className="p-4 rounded-[16px] bg-[#111113] text-white space-y-2">
              <span className="font-mono text-[10px] uppercase font-bold text-[#FFC21A] block">
                META VIEW-THROUGH ATTRIBUTION ANALYSIS
              </span>
              <p className="font-sans text-xs sm:text-sm text-white/80 leading-relaxed">
                Meta reports <strong>{metrics.orders} purchases</strong> in Ads Manager, claiming <strong>{formatMultiplier(metrics.inPlatformRoas)} ROAS</strong>.
                Applying a realistic <strong>{attributionDiscount}% view-through / organic overlap haircut</strong> leaves <strong>{metrics.realizedOrders} true incremental orders</strong> and an actual <strong>{formatMultiplier(metrics.realizedRoas)} Realized ROAS</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
                <span className="text-[11px] text-[var(--ink-3)] uppercase font-bold block">In-Platform Reported</span>
                <div className="text-xl font-bold text-[var(--ink)]">{formatMultiplier(metrics.inPlatformRoas)} ROAS</div>
                <div className="text-xs text-[var(--ink-2)]">CPA: {formatCurrency(metrics.cpa, currencySymbol)} · {metrics.orders} orders</div>
              </div>

              <div className="p-4 rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
                <span className="text-[11px] text-[var(--ink-3)] uppercase font-bold block">Realized Incremental</span>
                <div className="text-xl font-bold text-[#12B76A]">{formatMultiplier(metrics.realizedRoas)} ROAS</div>
                <div className="text-xs text-[var(--ink-2)]">CPA: {formatCurrency(metrics.realizedCpa, currencySymbol)} · {metrics.realizedOrders} orders</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Scenarios Grid */}
        {activeTab === 'scenarios' && (
          <div className="space-y-3 font-mono">
            <div className="overflow-x-auto border border-[var(--line)] rounded-[16px]">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-[var(--surface-2)] border-b border-[var(--line)] text-[var(--ink-2)] font-bold">
                    <th className="py-2.5 px-3">Ad Spend Tier</th>
                    <th className="py-2.5 px-3 text-right">1.50x ROAS</th>
                    <th className="py-2.5 px-3 text-right">2.00x ROAS</th>
                    <th className="py-2.5 px-3 text-right">2.50x ROAS</th>
                    <th className="py-2.5 px-3 text-right">3.00x ROAS</th>
                    <th className="py-2.5 px-3 text-right">4.00x ROAS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((multiplier) => {
                    const spend = adSpend * multiplier;
                    const unitContribution = metrics.unitContributionBeforeAds;
                    const isCurrent = multiplier === 1.0;

                    const roasCols = [1.5, 2.0, 2.5, 3.0, 4.0].map((tRoas) => {
                      const estRevenue = spend * tRoas;
                      const estOrders = aov > 0 ? (estRevenue / aov) : 0;
                      const estPreAdProfit = estOrders * unitContribution;
                      return estPreAdProfit - spend;
                    });

                    return (
                      <tr key={multiplier} className={isCurrent ? 'bg-[#FFC21A]/10 font-bold' : 'hover:bg-white/40'}>
                        <td className="py-2.5 px-3 font-bold text-[var(--ink)] whitespace-nowrap">
                          {formatCurrency(spend, currencySymbol)} {isCurrent && <span className="text-[#14120A] bg-[#FFC21A] text-[10px] px-1.5 py-0.5 rounded ml-1 font-mono">Current</span>}
                        </td>
                        {roasCols.map((val, idx) => (
                          <td
                            key={idx}
                            className={`py-2.5 px-3 text-right tabular-nums whitespace-nowrap font-bold ${val >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}
                          >
                            {formatCurrency(val, currencySymbol)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Scale Simulator */}
        {activeTab === 'scale' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            {[1, 2, 4].map((scaleFactor) => {
              const scaledSpend = adSpend * scaleFactor;
              const scaledOrders = Math.round(metrics.realizedOrders * scaleFactor);
              const scaledRevenue = scaledOrders * aov;
              const scaledGrossProfit = scaledOrders * metrics.unitContributionBeforeAds;
              const scaledNet = scaledGrossProfit - scaledSpend - (agencyFee * scaleFactor);

              return (
                <div key={scaleFactor} className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 text-left">
                  <span className="font-mono text-[10px] font-bold text-[#FFC21A] uppercase tracking-wider block">
                    {scaleFactor === 1 ? 'Current Spend' : `${scaleFactor}x Monthly Scale`}
                  </span>
                  <div className="text-xl font-bold text-[var(--ink)]">{formatCurrency(scaledSpend, currencySymbol)} Ad Spend</div>
                  <div className="text-xs text-[var(--ink-2)] space-y-1 pt-1 border-t border-[var(--line)]">
                    <div className="flex justify-between">
                      <span>Orders:</span>
                      <strong className="text-[var(--ink)]">{scaledOrders}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenue:</span>
                      <strong className="text-[var(--ink)]">{formatCurrency(scaledRevenue, currencySymbol)}</strong>
                    </div>
                    <div className="flex justify-between font-bold pt-1 border-t border-[var(--line)]">
                      <span>Net Cash:</span>
                      <strong className={scaledNet >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}>
                        {formatCurrency(scaledNet, currencySymbol)}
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
      mode={mode === 'budget-metrics' ? 'unit-order' : 'total-campaign'}
      modeLabels={{ unit: 'Spend & CPM', campaign: 'Direct Orders' }}
      onModeChange={(m) => setMode(m === 'unit-order' ? 'budget-metrics' : 'direct-orders')}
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
          title="Meta Ads Profitability in 2026: Attribution, ROAS & POAS Guide"
          takeaways={META_ADS_TAKEAWAYS}
        >
          <MetaAdsSeoSection
            adSpend={adSpend}
            cpm={cpm}
            ctr={ctr}
            cvr={cvr}
            aov={aov}
            cogs={cogs}
            shipping={shipping}
            processingPercent={feePercent}
            processingFixed={feeFixed}
            refundRate={refundRate}
            attributionDiscount={attributionDiscount}
            realizedOrders={metrics.realizedOrders}
            realizedRevenue={metrics.realizedGrossRevenue}
            netProfit={metrics.netProfit}
            netMarginPercent={metrics.netMarginPercent}
            inPlatformRoas={metrics.inPlatformRoas}
            realizedRoas={metrics.realizedRoas}
            poas={metrics.poas}
            breakEvenCpa={metrics.breakEvenCpa}
            breakEvenRoas={metrics.breakEvenRoas}
            targetMaxCpa={metrics.targetMaxCpa}
            targetRoas={metrics.targetRoas}
            currencySymbol={currencySymbol}
          />
        </GuideAccordion>
      }
      relatedSection={
        <BentoSeoSection
          route={route}
          currencySymbol={currencySymbol}
        />
      }
    />
  );
};
