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
import { calculateAovMetrics } from '../../utils/calculatorMath';
import {
  TrendingUp,
  Target,
  BarChart3,
  Copy,
  Check,
  Download,
  Percent,
  DollarSign,
  PackageCheck,
  Layers,
  ArrowRight,
  Truck,
  Sparkles,
  Share2,
  ShoppingBag,
} from 'lucide-react';

interface AverageOrderValueCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface AovPreset {
  id: string;
  name: string;
  tag: string;
  revenue: number;
  orders: number;
  margin: number;
  cpa: number;
  threshold: number;
  thresholdAdoption: number;
  upsellPrice: number;
  upsellTakeRate: number;
  upsellCogs: number;
  bundlePrice: number;
  bundleTakeRate: number;
}

const AOV_PRESETS: AovPreset[] = [
  {
    id: 'dtc-apparel',
    name: 'DTC Apparel / Fashion',
    tag: 'Fashion & Retail',
    revenue: 65000,
    orders: 1000,
    margin: 60,
    cpa: 24,
    threshold: 85,
    thresholdAdoption: 18,
    upsellPrice: 18,
    upsellTakeRate: 22,
    upsellCogs: 4.5,
    bundlePrice: 95,
    bundleTakeRate: 14,
  },
  {
    id: 'beauty-skincare',
    name: 'Beauty & Skincare',
    tag: 'Cosmetics',
    revenue: 42000,
    orders: 1000,
    margin: 75,
    cpa: 16,
    threshold: 55,
    thresholdAdoption: 20,
    upsellPrice: 14,
    upsellTakeRate: 25,
    upsellCogs: 2.8,
    bundlePrice: 68,
    bundleTakeRate: 15,
  },
  {
    id: 'supplements',
    name: 'Supplements & Wellness',
    tag: 'Health / CPG',
    revenue: 58000,
    orders: 1000,
    margin: 70,
    cpa: 26,
    threshold: 75,
    thresholdAdoption: 15,
    upsellPrice: 22,
    upsellTakeRate: 20,
    upsellCogs: 5.0,
    bundlePrice: 98,
    bundleTakeRate: 18,
  },
  {
    id: 'consumer-electronics',
    name: 'Consumer Electronics',
    tag: 'High Ticket',
    revenue: 165000,
    orders: 1000,
    margin: 45,
    cpa: 42,
    threshold: 195,
    thresholdAdoption: 12,
    upsellPrice: 29,
    upsellTakeRate: 18,
    upsellCogs: 9.0,
    bundlePrice: 245,
    bundleTakeRate: 10,
  },
];

const AOV_TAKEAWAYS = [
  'The 25% Threshold Sweet Spot: Setting free shipping thresholds 20% to 30% above your baseline AOV ($50 baseline -> $65 threshold) maximizes cart top-ups while preserving margin on shipping expense.',
  'Allowable CAC Expansion Arbitrage: Every $1 of gross profit captured via post-purchase upsells or bundles can be directly deployed to outbid competitors on Meta and Google Ads without eroding your take-home margin.',
  'Zero-Friction Post-Purchase Lift: 1-click post-purchase upsells convert at 15–25% with zero cart abandonment risk because the initial primary transaction is already authorized and cleared.',
];

export const AverageOrderValueCalculatorPage: React.FC<AverageOrderValueCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // ── 1. ACTIVE INPUT STATE ────────────────────────────────────────────────
  const [revenue, setRevenue] = useState<number>(50000);
  const [orders, setOrders] = useState<number>(1000);
  const [margin, setMargin] = useState<number>(65);
  const [cpa, setCpa] = useState<number>(22);

  // Cart growth levers
  const [threshold, setThreshold] = useState<number>(65);
  const [thresholdAdoption, setThresholdAdoption] = useState<number>(15);
  const [upsellPrice, setUpsellPrice] = useState<number>(18);
  const [upsellTakeRate, setUpsellTakeRate] = useState<number>(20);
  const [upsellCogs, setUpsellCogs] = useState<number>(4);
  const [bundlePrice, setBundlePrice] = useState<number>(85);
  const [bundleTakeRate, setBundleTakeRate] = useState<number>(12);

  const [activePreset, setActivePreset] = useState<string>('custom');
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // ── 2. SCENARIO VAULT SETUP ──────────────────────────────────────────────
  const vault = useScenarioVault({
    toolSlug: route.slug,
    currentInputs: {
      revenue,
      orders,
      margin,
      cpa,
      threshold,
      thresholdAdoption,
      upsellPrice,
      upsellTakeRate,
      upsellCogs,
      bundlePrice,
      bundleTakeRate,
    },
    currentMetrics: {
      primaryKpiLabel: 'Projected AOV',
      primaryKpiValue: `${currencySymbol}${(
        revenue / Math.max(1, orders)
      ).toFixed(2)}`,
      secondaryKpiLabel: 'Allowable CAC',
      secondaryKpiValue: `${currencySymbol}${cpa.toFixed(2)}`,
    },
    onApplySnapshot: (snap) => {
      if (snap.revenue !== undefined) setRevenue(snap.revenue);
      if (snap.orders !== undefined) setOrders(snap.orders);
      if (snap.margin !== undefined) setMargin(snap.margin);
      if (snap.cpa !== undefined) setCpa(snap.cpa);
      if (snap.threshold !== undefined) setThreshold(snap.threshold);
      if (snap.thresholdAdoption !== undefined) setThresholdAdoption(snap.thresholdAdoption);
      if (snap.upsellPrice !== undefined) setUpsellPrice(snap.upsellPrice);
      if (snap.upsellTakeRate !== undefined) setUpsellTakeRate(snap.upsellTakeRate);
      if (snap.upsellCogs !== undefined) setUpsellCogs(snap.upsellCogs);
      if (snap.bundlePrice !== undefined) setBundlePrice(snap.bundlePrice);
      if (snap.bundleTakeRate !== undefined) setBundleTakeRate(snap.bundleTakeRate);
      setActivePreset('vault');
    },
  });

  // ── 3. QUERY PARAMETER HYDRATION ─────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const revParam = params.get('rev');
    const ordParam = params.get('ord');
    const marginParam = params.get('margin');
    const cpaParam = params.get('cpa');
    const threshParam = params.get('thresh');

    if (revParam) setRevenue(parseFloat(revParam) || 50000);
    if (ordParam) setOrders(parseFloat(ordParam) || 1000);
    if (marginParam) setMargin(parseFloat(marginParam) || 65);
    if (cpaParam) setCpa(parseFloat(cpaParam) || 22);
    if (threshParam) setThreshold(parseFloat(threshParam) || 65);
  }, []);

  // ── 4. DERIVED OUTPUTS ───────────────────────────────────────────────────
  const metrics = useMemo(() => {
    return calculateAovMetrics({
      totalRevenue: revenue,
      totalOrders: orders,
      grossMarginPercent: margin,
      targetAdSpendCpa: cpa,
      freeShippingThreshold: threshold,
      thresholdAdoptionPercent: thresholdAdoption,
      upsellPrice,
      upsellTakeRatePercent: upsellTakeRate,
      upsellCogs,
      bundlePrice,
      bundleTakeRatePercent: bundleTakeRate,
    });
  }, [
    revenue,
    orders,
    margin,
    cpa,
    threshold,
    thresholdAdoption,
    upsellPrice,
    upsellTakeRate,
    upsellCogs,
    bundlePrice,
    bundleTakeRate,
  ]);

  // ── 5. PRESET APPLICATION ────────────────────────────────────────────────
  const handleApplyPreset = (p: AovPreset) => {
    setActivePreset(p.id);
    setRevenue(p.revenue);
    setOrders(p.orders);
    setMargin(p.margin);
    setCpa(p.cpa);
    setThreshold(p.threshold);
    setThresholdAdoption(p.thresholdAdoption);
    setUpsellPrice(p.upsellPrice);
    setUpsellTakeRate(p.upsellTakeRate);
    setUpsellCogs(p.upsellCogs);
    setBundlePrice(p.bundlePrice);
    setBundleTakeRate(p.bundleTakeRate);
  };

  // ── 6. ACTIONS & EXPORTS ─────────────────────────────────────────────────
  const handleCopyBrief = () => {
    const brief = `SwiftKitHub AOV & Cart Lift Audit
─────────────────────────────────────────────
• Baseline AOV: ${currencySymbol}${metrics.baselineAov.toFixed(2)} (${orders.toLocaleString()} orders)
• Projected AOV: ${currencySymbol}${metrics.projectedAov.toFixed(2)} (+${currencySymbol}${metrics.aovDollarLift.toFixed(2)} / +${metrics.aovPercentLift.toFixed(1)}%)
• Recommended Free Shipping Threshold: ${currencySymbol}${metrics.recommendedThreshold.toFixed(2)}
• Incremental Monthly GMV: +${currencySymbol}${metrics.incrementalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
• Incremental Monthly Gross Profit: +${currencySymbol}${metrics.incrementalGrossProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
• Allowable CAC Ceiling: ${currencySymbol}${metrics.allowableCac.toFixed(2)} (+${currencySymbol}${metrics.allowableCacExpansion.toFixed(2)} / +${metrics.allowableCacLiftPercent.toFixed(1)}% bid power)
• Break-Even ROAS Shift: ${metrics.baselineBreakEvenRoas ? metrics.baselineBreakEvenRoas.toFixed(2) + 'x' : 'N/A'} -> ${metrics.projectedBreakEvenRoas ? metrics.projectedBreakEvenRoas.toFixed(2) + 'x' : 'N/A'}
Generated via SwiftKitHub: https://swiftkithub.com${route.path}`;

    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('rev', revenue.toFixed(0));
      url.searchParams.set('ord', orders.toFixed(0));
      url.searchParams.set('margin', margin.toFixed(1));
      url.searchParams.set('cpa', cpa.toFixed(2));
      url.searchParams.set('thresh', threshold.toFixed(2));

      window.history.replaceState({}, '', url.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleDownloadCsv = () => {
    const csvRows = [
      ['Metric', 'Value'],
      ['Total Store Revenue', revenue.toFixed(2)],
      ['Total Customer Orders', orders.toFixed(0)],
      ['Baseline AOV', metrics.baselineAov.toFixed(2)],
      ['Gross Margin %', `${margin.toFixed(2)}%`],
      ['Baseline Target Ad CPA', cpa.toFixed(2)],
      ['Recommended Shipping Threshold', metrics.recommendedThreshold.toFixed(2)],
      ['Configured Shipping Threshold', threshold.toFixed(2)],
      ['Threshold Lift / Order', metrics.thresholdLiftPerOrder.toFixed(2)],
      ['Upsell Revenue / Order', metrics.upsellRevenuePerOrder.toFixed(2)],
      ['Bundle Incremental / Order', metrics.bundleIncrementalPerOrder.toFixed(2)],
      ['Projected AOV', metrics.projectedAov.toFixed(2)],
      ['AOV Dollar Lift', metrics.aovDollarLift.toFixed(2)],
      ['AOV Percentage Lift', `${metrics.aovPercentLift.toFixed(2)}%`],
      ['Projected Monthly GMV', metrics.projectedGrossRevenue.toFixed(2)],
      ['Incremental Monthly Revenue', metrics.incrementalRevenue.toFixed(2)],
      ['Incremental Monthly Gross Profit', metrics.incrementalGrossProfit.toFixed(2)],
      ['Allowable Expanded CAC', metrics.allowableCac.toFixed(2)],
      ['Allowable CAC Expansion Headroom', metrics.allowableCacExpansion.toFixed(2)],
      ['Allowable CAC Lift %', `${metrics.allowableCacLiftPercent.toFixed(2)}%`],
    ];

    const csvContent = csvRows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `aov_cart_lift_audit_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ── 7. MOBILE STICKY HUD ───────────────────────────────────────────────
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // ── 8. RENDER INPUTS CARD ──────────────────────────────────────────────
  const inputsCard = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Industry Benchmarks Presets Row */}
        <div className="pb-3 border-b border-[var(--line)] mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
              INDUSTRY BENCHMARK PRESETS
            </span>
            <span className="font-mono text-[10px] text-[var(--ink-3)]">1-Click Fast Fill</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {AOV_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  activePreset === p.id
                    ? 'border-[#FFC21A] bg-[#FFC21A]/10 text-[var(--ink)] shadow-2xs'
                    : 'border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-3)]">{p.tag}</div>
                <div className="font-sans font-bold text-xs truncate mt-0.5">{p.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Section 1: Store Baseline Metrics */}
        <div className="space-y-3 mb-5">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block">
            1 · STORE BASELINE METRICS
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NumberField
              id="aov-revenue"
              label="Monthly Gross Revenue"
              value={revenue}
              onChange={(val) => {
                setRevenue(val);
                setActivePreset('custom');
              }}
              prefix={currencySymbol}
              min={0}
              step={1000}
              helpText="Total top-line customer sales before shipping, taxes, or ad spend."
            />
            <NumberField
              id="aov-orders"
              label="Monthly Customer Orders"
              value={orders}
              onChange={(val) => {
                setOrders(val);
                setActivePreset('custom');
              }}
              min={1}
              step={50}
              helpText="Number of discrete customer transactions shipped in the same period."
            />
            <NumberField
              id="aov-margin"
              label="Gross Profit Margin %"
              value={margin}
              onChange={(val) => {
                setMargin(val);
                setActivePreset('custom');
              }}
              suffix="%"
              min={1}
              max={99}
              step={1}
              helpText="Gross profit after landed COGS and fulfillment costs (excluding ad spend)."
            />
            <NumberField
              id="aov-cpa"
              label="Current Ad Spend CPA"
              value={cpa}
              onChange={(val) => {
                setCpa(val);
                setActivePreset('custom');
              }}
              prefix={currencySymbol}
              min={0}
              step={1}
              helpText="Cost Per Acquisition / paid media spend allocated per purchase."
            />
          </div>
        </div>

        {/* Section 2: Cart Growth Levers */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              2 · CART GROWTH LEVERS &amp; UPSELLS
            </span>
            <span className="font-mono text-[10px] text-[#12B76A] font-semibold">
              Rec. Free Ship: {currencySymbol}{metrics.recommendedThreshold}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NumberField
              id="aov-threshold"
              label="Free Shipping Threshold"
              value={threshold}
              onChange={(val) => {
                setThreshold(val);
                setActivePreset('custom');
              }}
              prefix={currencySymbol}
              min={0}
              step={5}
              helpText="Cart value required for free shipping (Sweet spot: 1.2x to 1.3x baseline AOV)."
            />
            <NumberField
              id="aov-threshold-adoption"
              label="Threshold Top-Up Rate %"
              value={thresholdAdoption}
              onChange={(val) => {
                setThresholdAdoption(val);
                setActivePreset('custom');
              }}
              suffix="%"
              min={0}
              max={100}
              step={1}
              helpText="% of buyers near the threshold who add another item to qualify."
            />
            <NumberField
              id="aov-upsell-price"
              label="Post-Purchase Upsell Price"
              value={upsellPrice}
              onChange={(val) => {
                setUpsellPrice(val);
                setActivePreset('custom');
              }}
              prefix={currencySymbol}
              min={0}
              step={1}
              helpText="Retail offer price of in-cart or 1-click post-purchase add-on."
            />
            <NumberField
              id="aov-upsell-rate"
              label="Upsell Take Rate %"
              value={upsellTakeRate}
              onChange={(val) => {
                setUpsellTakeRate(val);
                setActivePreset('custom');
              }}
              suffix="%"
              min={0}
              max={100}
              step={1}
              helpText="% of buyers who accept the post-purchase upsell offer (Benchmark: 15–25%)."
            />
            <NumberField
              id="aov-upsell-cogs"
              label="Upsell Landed COGS"
              value={upsellCogs}
              onChange={(val) => {
                setUpsellCogs(val);
                setActivePreset('custom');
              }}
              prefix={currencySymbol}
              min={0}
              step={0.5}
              helpText="Direct product cost to fulfill the upsell unit."
            />
            <NumberField
              id="aov-bundle-price"
              label="Bundle / Multi-Pack Price"
              value={bundlePrice}
              onChange={(val) => {
                setBundlePrice(val);
                setActivePreset('custom');
              }}
              prefix={currencySymbol}
              min={0}
              step={5}
              helpText="Retail price of bundle offering (e.g. 3-pack or complete routine)."
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--line)] mt-4">
        <button
          type="button"
          onClick={() => handleApplyPreset(AOV_PRESETS[0])}
          className="w-full py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[#FFC21A] hover:text-[#14120A] text-[var(--ink)] border border-[var(--line)] font-mono text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Reset to Default Benchmarks</span>
        </button>
      </div>
    </div>
  );

  // ── 9. RENDER RESULTS CARD ─────────────────────────────────────────────
  const resultsCard = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Result Hero Header */}
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              PROJECTED AVERAGE ORDER VALUE (AOV)
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold text-[#12B76A]">
              <span>+{metrics.aovPercentLift.toFixed(1)}% Cart Expansion</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[var(--ink)]">
              {currencySymbol}
              {metrics.projectedAov.toFixed(2)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[var(--ink-3)]">Baseline:</span>
            <span className="font-bold text-[var(--ink)]">
              {currencySymbol}
              {metrics.baselineAov.toFixed(2)}
            </span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[#12B76A]">
              +{currencySymbol}
              {metrics.aovDollarLift.toFixed(2)} / order
            </span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-semibold text-[var(--ink)]">
              +{currencySymbol}
              {metrics.incrementalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} / mo GMV
            </span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <KpiTile
            label="Projected Monthly GMV"
            value={`${currencySymbol}${metrics.projectedGrossRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
            subnote={`+${currencySymbol}${metrics.incrementalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} lift`}
            status="good"
            formula="Projected AOV × Orders"
          />

          <KpiTile
            label="Incremental Gross Profit"
            value={`+${currencySymbol}${metrics.incrementalGrossProfit.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
            subnote="Pure net cash after upsell COGS"
            status="good"
            formula="Lift × Margin %"
          />

          <KpiTile
            label="Allowable Ad CPA Ceiling"
            value={`${currencySymbol}${metrics.allowableCac.toFixed(2)}`}
            subnote={`+${currencySymbol}${metrics.allowableCacExpansion.toFixed(2)} (+${metrics.allowableCacLiftPercent.toFixed(1)}% bid power)`}
            status={metrics.allowableCacExpansion > 0 ? 'good' : 'neutral'}
            formula="Baseline CPA + Incremental GP"
          />

          <KpiTile
            label="Break-Even ROAS Shift"
            value={metrics.projectedBreakEvenRoas ? `${metrics.projectedBreakEvenRoas.toFixed(2)}x` : 'N/A'}
            subnote={
              metrics.baselineBreakEvenRoas
                ? `Down from ${metrics.baselineBreakEvenRoas.toFixed(2)}x`
                : 'Margin floor'
            }
            status="good"
            formula="Projected AOV ÷ Gross Profit"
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
              PROJECTED AOV
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-lg text-white tabular-nums">
                {currencySymbol}
                {metrics.projectedAov.toFixed(2)}
              </span>
              <span className="font-mono text-[10px] text-[#12B76A] font-bold">
                (+{metrics.aovPercentLift.toFixed(1)}%)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            <div className="text-right">
              <span className="text-white/60 text-[9px] block">ALLOWABLE CAC</span>
              <span className="font-bold text-white tabular-nums">
                {currencySymbol}
                {metrics.allowableCac.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ToolPageTemplate
        route={route}
        scenarioVault={
          <ScenarioVault
            toolSlug={route.slug}
            toolName={route.h1 || 'Average Order Value & Cart Lift Calculator'}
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
            {/* Cart Lift Attribution Breakdown */}
            <div className="p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card text-left">
              <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                Cart Lift Attribution &amp; Revenue Breakdown
              </h3>
              <p className="text-xs text-[var(--ink-2)] mb-4">
                Exact dollar contribution generated by each e-commerce growth lever across your customer base.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase">
                      <th className="py-2.5 px-3">Growth Lever</th>
                      <th className="py-2.5 px-3">Trigger Condition</th>
                      <th className="py-2.5 px-3">Contribution / Order</th>
                      <th className="py-2.5 px-3">Monthly GMV Lift</th>
                      <th className="py-2.5 px-3">Gross Cash Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[var(--ink)]">Free Shipping Threshold Top-Up</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">{currencySymbol}{threshold} Threshold ({thresholdAdoption}% adoption)</td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-[#12B76A]">+{currencySymbol}{metrics.thresholdLiftPerOrder.toFixed(2)}</td>
                      <td className="py-2.5 px-3 tabular-nums">+{currencySymbol}{(metrics.thresholdLiftPerOrder * orders).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-[var(--ink)]">+{currencySymbol}{(metrics.thresholdLiftPerOrder * (margin / 100) * orders).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[var(--ink)]">Post-Purchase 1-Click Upsell</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">{currencySymbol}{upsellPrice} Add-on ({upsellTakeRate}% conversion)</td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-[#12B76A]">+{currencySymbol}{metrics.upsellRevenuePerOrder.toFixed(2)}</td>
                      <td className="py-2.5 px-3 tabular-nums">+{currencySymbol}{(metrics.upsellRevenuePerOrder * orders).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-[var(--ink)]">+{currencySymbol}{(metrics.upsellProfitPerOrder * orders).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[var(--ink)]">Product Bundle / Multi-Pack Upgrade</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">{currencySymbol}{bundlePrice} Bundle ({bundleTakeRate}% adoption)</td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-[#12B76A]">+{currencySymbol}{metrics.bundleIncrementalPerOrder.toFixed(2)}</td>
                      <td className="py-2.5 px-3 tabular-nums">+{currencySymbol}{(metrics.bundleIncrementalPerOrder * orders).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-2.5 px-3 tabular-nums font-bold text-[var(--ink)]">+{currencySymbol}{(metrics.bundleIncrementalPerOrder * (margin / 100) * orders).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr className="bg-[var(--surface-2)] font-bold">
                      <td className="py-2.5 px-3 text-[var(--ink)]">Total Cumulative Cart Lift</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">All 3 Growth Levers Combined</td>
                      <td className="py-2.5 px-3 tabular-nums text-[#12B76A]">+{currencySymbol}{metrics.aovDollarLift.toFixed(2)}</td>
                      <td className="py-2.5 px-3 tabular-nums text-[var(--ink)]">+{currencySymbol}{metrics.incrementalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-2.5 px-3 tabular-nums text-[#12B76A]">+{currencySymbol}{metrics.incrementalGrossProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Paid Media Allowable CAC Arbitrage Matrix */}
            <div className="p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card text-left">
              <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                Paid Media CAC Arbitrage: How AOV Unlocks Auction Dominance
              </h3>
              <p className="text-xs text-[var(--ink-2)] mb-4">
                Higher AOV creates gross cash buffers that allow you to pay more per acquisition than competitors on Meta, TikTok, and Google Ads without reducing profit.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase">
                      <th className="py-2.5 px-3">AOV Tier</th>
                      <th className="py-2.5 px-3">Gross Margin / Unit</th>
                      <th className="py-2.5 px-3">Max Allowable CPA</th>
                      <th className="py-2.5 px-3">Bidding Advantage</th>
                      <th className="py-2.5 px-3">Competitive Posture</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {[
                      { label: 'Baseline (Pre-Optimization)', aov: metrics.baselineAov, isBase: true },
                      { label: '+10% Cart Expansion', aov: metrics.baselineAov * 1.1 },
                      { label: '+20% Cart Expansion', aov: metrics.baselineAov * 1.2 },
                      { label: '+30% Aggressive Bundling', aov: metrics.baselineAov * 1.3 },
                    ].map((tier, idx) => {
                      const tierGrossProfit = tier.aov * (margin / 100);
                      const tierAllowableCpa = cpa + (tierGrossProfit - metrics.baselineGrossProfit);
                      const adv = tierAllowableCpa - cpa;

                      return (
                        <tr
                          key={idx}
                          className={`hover:bg-[var(--surface-2)] transition-colors ${
                            tier.isBase ? 'bg-[var(--surface-2)] font-semibold' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 font-bold text-[var(--ink)]">
                            {currencySymbol}{tier.aov.toFixed(2)} ({tier.label})
                          </td>
                          <td className="py-2.5 px-3 tabular-nums">
                            {currencySymbol}{tierGrossProfit.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums font-bold text-[var(--ink)]">
                            {currencySymbol}{tierAllowableCpa.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums font-bold text-[#12B76A]">
                            {adv > 0 ? `+${currencySymbol}${adv.toFixed(2)}` : 'Baseline'}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                                adv > 5
                                  ? 'bg-[#12B76A]/10 text-[#12B76A]'
                                  : adv > 0
                                  ? 'bg-[#FFC21A]/10 text-[#D97706]'
                                  : 'bg-[var(--line)] text-[var(--ink-2)]'
                              }`}
                            >
                              {adv > 5 ? 'Auction Dominant' : adv > 0 ? 'Expanded Headroom' : 'Standard'}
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
              title="The 2026 Average Order Value (AOV) & Cart Architecture Masterclass"
              takeaways={AOV_TAKEAWAYS}
            >
              <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-base font-bold text-[var(--ink)]">
                  Why AOV Is the Ultimate Paid Advertising Superpower
                </h4>
                <p>
                  In competitive ad auctions like Meta Ads Manager, TikTok Ads, and Google Performance Max, ad inventory is priced dynamically via CPM auctions. Two competing brands bidding on the same customer demographic face identical CPMs. The brand with an $85 AOV can bid up to $45 CPA, while a brand with a $50 AOV is forced to shut down ad sets when CPA crosses $25.
                </p>
                <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[#12B76A]">
                  ✔ E-Commerce Core Law: "Whoever can spend the most to acquire a customer wins the auction." — AOV expansion directly dictates maximum customer acquisition tolerance.
                </div>

                <h4 className="text-base font-bold text-[var(--ink)] pt-2">
                  The Free Shipping Threshold Mathematical Sweet Spot
                </h4>
                <p>
                  Many store owners arbitrarily set free shipping at $50 or $100 without analyzing order density. If your median order is $48, setting the threshold at $100 creates an insurmountable gap ($52 top-up required), leading customers to abandon rather than stretch. Conversely, setting it at $50 gives away free shipping with zero basket expansion.
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>Target: Baseline AOV × 1.20 to 1.30:</strong> For an AOV of $60, set the threshold at $75. Customers only need to add a $15 accessory, travel-size item, or refill to qualify.</li>
                  <li><strong>Landed Shipping Defense:</strong> Ensure your gross contribution margin on the added item exceeds the carrier delivery cost absorbed by your store.</li>
                </ul>

                <h4 className="text-base font-bold text-[var(--ink)] pt-2">
                  In-Cart Friction vs. 1-Click Post-Purchase Upsell Architecture
                </h4>
                <p>
                  In-cart popups and intrusive pre-checkout upsells interrupt checkout momentum and can increase checkout abandonment by 8–14%. Modern e-commerce architectures prioritize <strong>1-click post-purchase upsells</strong> that display on the confirmation page after the credit card has already authorized. If accepted, the tokenized payment gateway charges the supplemental amount instantly with 0% bounce risk.
                </p>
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
