import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const TIKTOK_ADS_TAKEAWAYS = [
  'Hook Rate Diagnostics: Measures 2-second and 6-second video view rates to benchmark top-of-funnel creative retention.',
  'Attribution Haircut Modeling: Applies realistic discount adjustments to ad manager reported conversions to reflect true bank receipts.',
  'Net Cash Contribution: Reconciles TikTok Shop platform commission tiers and creative asset costs to measure true profit.',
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
  Video,
  Layers,
  ArrowRight
} from 'lucide-react';

interface TikTokAdsPerformanceCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface TikTokPreset {
  id: string;
  name: string;
  niche: string;
  cpm: number;
  hookRate: number;
  ctr: number;
  cvr: number;
  aov: number;
  cogs: number;
  shipping: number;
  haircut: number;
}

const TIKTOK_PRESETS: TikTokPreset[] = [
  {
    id: 'spark-ugc',
    name: 'Spark Ads UGC ($18 CPM)',
    niche: 'Creator Whitelisted',
    cpm: 18.0,
    hookRate: 38.0,
    ctr: 2.40,
    cvr: 2.80,
    aov: 58.0,
    cogs: 14.0,
    shipping: 5.0,
    haircut: 15.0,
  },
  {
    id: 'in-feed-dtc',
    name: 'Standard In-Feed ($14 CPM)',
    niche: 'Direct Brand Account',
    cpm: 14.0,
    hookRate: 28.0,
    ctr: 1.65,
    cvr: 2.10,
    aov: 48.0,
    cogs: 12.0,
    shipping: 4.8,
    haircut: 20.0,
  },
  {
    id: 'beauty-viral',
    name: 'Beauty Viral ($20 CPM)',
    niche: 'Skincare & Cosmetics',
    cpm: 20.0,
    hookRate: 42.0,
    ctr: 2.20,
    cvr: 3.20,
    aov: 62.0,
    cogs: 11.5,
    shipping: 5.0,
    haircut: 18.0,
  },
  {
    id: 'gadgets',
    name: 'Impulse Gadget ($12 CPM)',
    niche: 'Consumer Tech',
    cpm: 12.0,
    hookRate: 32.0,
    ctr: 1.90,
    cvr: 2.00,
    aov: 42.0,
    cogs: 13.5,
    shipping: 4.5,
    haircut: 22.0,
  },
  {
    id: 'apparel',
    name: 'Streetwear ($16 CPM)',
    niche: 'Fashion & Apparel',
    cpm: 16.0,
    hookRate: 35.0,
    ctr: 1.80,
    cvr: 2.40,
    aov: 74.0,
    cogs: 22.0,
    shipping: 6.5,
    haircut: 16.0,
  },
];

export const TikTokAdsPerformanceCalculatorPage: React.FC<TikTokAdsPerformanceCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [mode, setMode] = useState<'unit-order' | 'total-campaign'>('unit-order'); // unit-order = Auction Funnel, total-campaign = Direct Orders
  const [activePreset, setActivePreset] = useState<string>('spark-ugc');

  // Funnel Inputs
  const [adSpend, setAdSpend] = useState<number>(1500);
  const [cpm, setCpm] = useState<number>(18.0);
  const [hookRate, setHookRate] = useState<number>(38.0); // % 2-second view rate
  const [ctr, setCtr] = useState<number>(2.40);
  const [cvr, setCvr] = useState<number>(2.80);
  const [directOrders, setDirectOrders] = useState<number>(35);

  // Unit Economics & Attribution
  const [aov, setAov] = useState<number>(58.0);
  const [cogs, setCogs] = useState<number>(14.0);
  const [shipping, setShipping] = useState<number>(5.0);
  const [feePercent, setFeePercent] = useState<number>(2.9);
  const [feeFixed, setFeeFixed] = useState<number>(0.30);
  const [attributionHaircut, setAttributionHaircut] = useState<number>(15.0); // Discount %

  // Secondary UI state
  const [activeTab, setActiveTab] = useState<'ledger' | 'attribution' | 'hooks' | 'scale'>('ledger');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const spend = parseFloat(params.get('spend') || '');
      if (!isNaN(spend) && spend >= 0) setAdSpend(spend);

      const cpmVal = parseFloat(params.get('cpm') || '');
      if (!isNaN(cpmVal) && cpmVal >= 0) setCpm(cpmVal);

      const hookVal = parseFloat(params.get('hook') || '');
      if (!isNaN(hookVal) && hookVal >= 0) setHookRate(hookVal);

      const ctrVal = parseFloat(params.get('ctr') || '');
      if (!isNaN(ctrVal) && ctrVal >= 0) setCtr(ctrVal);

      const cvrVal = parseFloat(params.get('cvr') || '');
      if (!isNaN(cvrVal) && cvrVal >= 0) setCvr(cvrVal);

      const aovVal = parseFloat(params.get('aov') || '');
      if (!isNaN(aovVal) && aovVal >= 0) setAov(aovVal);
    }
  }, []);

  const handleApplyPreset = (preset: TikTokPreset) => {
    setActivePreset(preset.id);
    setCpm(preset.cpm);
    setHookRate(preset.hookRate);
    setCtr(preset.ctr);
    setCvr(preset.cvr);
    setAov(preset.aov);
    setCogs(preset.cogs);
    setShipping(preset.shipping);
    setAttributionHaircut(preset.haircut);
  };

  const handleReset = () => {
    handleApplyPreset(TIKTOK_PRESETS[0]);
    setAdSpend(1500);
    setDirectOrders(35);
    setFeePercent(2.9);
    setFeeFixed(0.30);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Calculations
  const safeSpend = Math.max(10, adSpend);
  const safeCpm = Math.max(0.5, cpm);
  const safeCtr = Math.max(0.01, ctr) / 100;
  const safeCvr = Math.max(0.01, cvr) / 100;
  const safeAov = Math.max(1, aov);

  // 1. Funnel Metrics
  const impressions = Math.round((safeSpend / safeCpm) * 1000);
  const hookViews = Math.round(impressions * (hookRate / 100));
  const clicks = Math.round(impressions * safeCtr);
  const cpc = clicks > 0 ? safeSpend / clicks : 0;

  // Reported orders
  const reportedOrders = mode === 'unit-order' ? Math.round(clicks * safeCvr) : directOrders;
  const safeReportedOrders = Math.max(0.01, reportedOrders);
  const reportedCpa = safeSpend / safeReportedOrders;
  const reportedRevenue = reportedOrders * safeAov;
  const reportedRoas = safeSpend > 0 ? reportedRevenue / safeSpend : 0;

  // Realized Orders & Attribution Discount
  const haircutMultiplier = 1 - (attributionHaircut / 100);
  const realizedOrders = Math.round(reportedOrders * haircutMultiplier);
  const safeRealizedOrders = Math.max(0.01, realizedOrders);
  const realizedCpa = safeSpend / safeRealizedOrders;
  const realizedRevenue = realizedOrders * safeAov;
  const realizedRoas = safeSpend > 0 ? realizedRevenue / safeSpend : 0;

  // Deductions
  const totalCogs = realizedOrders * cogs;
  const totalShipping = realizedOrders * shipping;
  const totalFees = (realizedRevenue * (feePercent / 100)) + (realizedOrders * feeFixed);
  const unitContributionBeforeAds = safeAov - cogs - shipping - ((safeAov * (feePercent / 100)) + feeFixed);
  const breakEvenRoas = unitContributionBeforeAds > 0 ? safeAov / unitContributionBeforeAds : null;
  const killPointCpa = Math.max(0, unitContributionBeforeAds);

  // Net Operating Cash
  const netProfit = realizedRevenue - totalCogs - totalShipping - totalFees - safeSpend;
  const netMarginPercent = realizedRevenue > 0 ? (netProfit / realizedRevenue) * 100 : 0;
  const poas = safeSpend > 0 ? (realizedRevenue - totalCogs - totalShipping - totalFees) / safeSpend : 0;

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
    url.searchParams.set('cpm', cpm.toString());
    url.searchParams.set('hook', hookRate.toString());
    url.searchParams.set('ctr', ctr.toString());
    url.searchParams.set('cvr', cvr.toString());
    url.searchParams.set('aov', aov.toString());
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyBrief = () => {
    const brief = [
      `TIKTOK ADS PERFORMANCE AUDIT:`,
      `• TikTok Ad Spend: ${formatCurrency(safeSpend)}`,
      `• Video Impressions: ${impressions.toLocaleString()} (${formatCurrency(cpm)} CPM)`,
      `• 2-Second Hook Rate: ${hookRate.toFixed(1)}% (${hookViews.toLocaleString()} hooked views)`,
      `• Outbound Clicks: ${clicks.toLocaleString()} (${ctr.toFixed(2)}% CTR, ${formatCurrency(cpc)} CPC)`,
      `• Tracked Purchases: ${reportedOrders} reported ➔ ${realizedOrders} realized (−${attributionHaircut}% haircut)`,
      `• Realized CPA: ${formatCurrency(realizedCpa)} (Reported CPA: ${formatCurrency(reportedCpa)})`,
      `• Realized Revenue: ${formatCurrency(realizedRevenue)} (AOV: ${formatCurrency(aov)})`,
      `• Realized Net Profit: ${formatCurrency(netProfit)} (${netMarginPercent.toFixed(1)}% margin)`,
      `• Realized ROAS: ${realizedRoas.toFixed(2)}x (Break-Even Floor: ${breakEvenRoas?.toFixed(2) || 'N/A'}x)`,
      `• True POAS: ${poas.toFixed(2)}x`
    ].join('\n');
    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = [
      ['Metric', 'Value'],
      ['TikTok Ad Spend', safeSpend.toFixed(2)],
      ['Impressions', impressions.toString()],
      ['2-Second Hook Rate %', hookRate.toFixed(2)],
      ['Hooked Views', hookViews.toString()],
      ['Clicks', clicks.toString()],
      ['Click-Through Rate (CTR %)', ctr.toFixed(2)],
      ['Cost Per Click (CPC)', cpc.toFixed(2)],
      ['In-Platform Reported Orders', reportedOrders.toString()],
      ['In-Platform CPA', reportedCpa.toFixed(2)],
      ['Attribution Haircut %', attributionHaircut.toString()],
      ['Realized Purchases', realizedOrders.toString()],
      ['Realized CPA', realizedCpa.toFixed(2)],
      ['Average Order Value (AOV)', aov.toFixed(2)],
      ['Realized Gross Revenue', realizedRevenue.toFixed(2)],
      ['Landed Product COGS', totalCogs.toFixed(2)],
      ['Shipping & Fulfillment', totalShipping.toFixed(2)],
      ['Payment Gateway Fees', totalFees.toFixed(2)],
      ['Break-Even ROAS Floor', breakEvenRoas !== null ? `${breakEvenRoas.toFixed(2)}x` : 'N/A'],
      ['Kill-Point Max CPA', killPointCpa.toFixed(2)],
      ['In-Platform Reported ROAS', `${reportedRoas.toFixed(2)}x`],
      ['Realized ROAS', `${realizedRoas.toFixed(2)}x`],
      ['Net Cash Profit', netProfit.toFixed(2)],
      ['Net Margin %', `${netMarginPercent.toFixed(2)}%`],
      ['True POAS', `${poas.toFixed(2)}x`]
    ].map((r) => r.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiktok_ads_audit_${new Date().toISOString().split('T')[0]}.csv`;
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
              TIKTOK NET PROFIT
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
                {formatCurrency(netProfit)}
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
              Realized <strong className="text-white font-bold">{realizedRoas.toFixed(2)}x</strong>
            </span>
            <span className="text-[10px] text-white/60">
              POAS <strong className="text-[#FFC21A] font-bold">{poas.toFixed(2)}x</strong>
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
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">2-sec Hook Rate</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{hookRate.toFixed(1)}%</span>
            <span className="font-mono text-[10px] text-white/60">{hookViews.toLocaleString()} hooked</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Realized CPA</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrency(realizedCpa)}</span>
            <span className="font-mono text-[10px] text-white/60">Floor: {formatCurrency(killPointCpa)}</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Realized Orders</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{realizedOrders}</span>
            <span className="font-mono text-[10px] text-white/60">−{attributionHaircut}% haircut</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Break-Even ROAS</span>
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
          TIKTOK PRESET:
        </span>
        {TIKTOK_PRESETS.map((p) => {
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
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">FORMAT:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {TIKTOK_PRESETS.find((p) => p.id === activePreset)?.niche || 'Spark UGC'}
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
            1 · TIKTOK AUCTION &amp; VIDEO PERFORMANCE
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            {mode === 'unit-order' ? 'CPM & Hook Rate Mode' : 'Direct Orders Mode'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id="tt-adSpend"
            label="TikTok Ad Spend"
            value={adSpend}
            onChange={(val) => setAdSpend(val)}
            prefix={currencySymbol}
            step={250}
            min={10}
            helpText="Total paid media budget allocated"
          />
          <NumberField
            id="tt-cpm"
            label="TikTok CPM (Cost/1k Views)"
            value={cpm}
            onChange={(val) => setCpm(val)}
            prefix={currencySymbol}
            step={1}
            min={1}
            helpText="Average auction impression cost"
          />
          <NumberField
            id="tt-hook"
            label="2-Second Hook Rate (%)"
            value={hookRate}
            onChange={(val) => setHookRate(val)}
            suffix="%"
            step={1}
            min={5}
            max={90}
            helpText="Audience watching past initial 2 seconds"
          />
          <NumberField
            id="tt-ctr"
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
            id="tt-cvr"
            label="Store CVR (%)"
            value={cvr}
            onChange={(val) => setCvr(val)}
            suffix="%"
            step={0.1}
            min={0.1}
            max={30}
            helpText="Percentage of visitors who buy"
          />
          <NumberField
            id="tt-aov"
            label="Average Order Value (AOV)"
            value={aov}
            onChange={(val) => setAov(val)}
            prefix={currencySymbol}
            step={2}
            min={5}
            helpText="Average order checkout value"
          />
          <NumberField
            id="tt-cogs"
            label="Landed Product COGS"
            value={cogs}
            onChange={(val) => setCogs(val)}
            prefix={currencySymbol}
            step={1}
            min={0}
            helpText="Unit manufacturing & landed freight"
          />
          <NumberField
            id="tt-shipping"
            label="Shipping & Packaging"
            value={shipping}
            onChange={(val) => setShipping(val)}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Courier fulfillment & postage cost"
          />
          <NumberField
            id="tt-haircut"
            label="Attribution Haircut (%)"
            value={attributionHaircut}
            onChange={(val) => setAttributionHaircut(val)}
            suffix="%"
            step={1}
            min={0}
            max={50}
            helpText="Inflation discount for 1-day view overlap"
          />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>Active Preset: <strong className="text-[var(--ink)]">{TIKTOK_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}</strong></span>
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
              REALIZED NET CASH PROFIT
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{statusText}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}>
              {formatCurrency(netProfit)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{realizedRoas.toFixed(2)}x Realized ROAS</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatCurrency(realizedCpa)} Realized CPA</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {netProfit >= 0 ? `${netMarginPercent.toFixed(1)}% Net Margin` : 'Cash Dilutive'}
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Realized ROAS"
            value={`${realizedRoas.toFixed(2)}x`}
            subnote={`Reported: ${reportedRoas.toFixed(2)}x`}
            formula="Realized Rev ÷ Ad Spend"
            tooltipText="True revenue generated per dollar of TikTok spend after attribution discount."
          />
          <KpiTile
            label="2-sec Hook Rate"
            value={`${hookRate.toFixed(1)}%`}
            subnote={`${hookViews.toLocaleString()} views`}
            formula="2s Views ÷ Impressions"
            tooltipText="Percentage of viewers who stop scrolling during the first 2 seconds."
          />
          <KpiTile
            label="Kill-Point CPA"
            value={formatCurrency(killPointCpa)}
            subnote="Pre-ad margin floor"
            formula="AOV − COGS − Ship − Fees"
            tooltipText="Maximum allowable acquisition cost before losing money on an order."
          />
          <KpiTile
            label="Break-Even ROAS"
            value={breakEvenRoas !== null ? `${breakEvenRoas.toFixed(2)}x` : 'N/A'}
            subnote="Survival floor"
            formula="AOV ÷ Kill-Point CPA"
            tooltipText="Minimum TikTok ROAS required so net profit equals zero."
          />
        </div>

        {/* Breakdown Ledger */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Realized Gross Revenue ({realizedOrders} orders × {formatCurrency(aov)}):</span>
            <span className="font-bold text-[var(--ink)]">{formatCurrency(realizedRevenue)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Product COGS ({realizedOrders} units × {formatCurrency(cogs)}):</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(totalCogs)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Shipping &amp; Fulfillment:</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(totalShipping)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Payment Processing Fees:</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(totalFees)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>TikTok Advertising Spend:</span>
            <span className="font-bold text-[var(--ink)]">−{formatCurrency(safeSpend)}</span>
          </div>
          <div className="flex justify-between items-center pt-1.5 border-t border-[var(--line)] text-sm font-bold">
            <span className="text-[var(--ink)]">Net Operating Profit:</span>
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
          <span>{copiedBrief ? 'Audit Copied!' : 'Copy TikTok Audit'}</span>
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
          { id: 'ledger', label: 'Unit Cashflow Ledger', icon: Layers },
          { id: 'attribution', label: 'Attribution Haircut', icon: ShieldCheck },
          { id: 'hooks', label: 'Hook Rate Diagnostics', icon: Video },
          { id: 'scale', label: 'Scale Simulator', icon: TrendingUp },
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
        {activeTab === 'ledger' && (
          <div className="space-y-4 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              TikTok Order Cashflow Breakdown
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">In-Platform CPA</span>
                <div className="text-xl font-bold text-[var(--ink)]">{formatCurrency(reportedCpa)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">Based on {reportedOrders} pixel conversions</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Realized CPA</span>
                <div className="text-xl font-bold text-[#FFC21A]">{formatCurrency(realizedCpa)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">After −{attributionHaircut}% overlap haircut</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">Net Margin per Unit</span>
                <div className="text-xl font-bold text-[#12B76A]">{formatCurrency(netProfit / safeRealizedOrders)}</div>
                <div className="text-xs text-[var(--ink-2)] mt-1">{netMarginPercent.toFixed(1)}% operating margin</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'attribution' && (
          <div className="space-y-4 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              The TikTok Attribution Discount: 7-Day Click vs 1-Day View Inflation
            </h4>
            <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 text-xs">
              <div className="flex justify-between items-center text-[var(--ink-2)]">
                <span>In-Platform Reported Orders:</span>
                <span className="font-bold text-[var(--ink)]">{reportedOrders}</span>
              </div>
              <div className="flex justify-between items-center text-[var(--ink-2)]">
                <span>View-Through Attribution Haircut (−{attributionHaircut}%):</span>
                <span className="font-bold text-[#F04438]">−{Math.round(reportedOrders * (attributionHaircut / 100))} orders</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] font-bold text-sm">
                <span>Realized Audited Orders:</span>
                <span className="text-[var(--ink)]">{realizedOrders} ({formatCurrency(realizedRevenue)})</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hooks' && (
          <div className="space-y-3 font-mono">
            <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide">
              Hook Rate Drop-Off Diagnostics
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">&lt; 25% Hook Rate</span>
                <div className="text-base font-bold text-[#F04438]">Algorithm Penalty</div>
                <div className="text-[11px] text-[var(--ink-2)] mt-1">High auction CPMs ($22+), creative fatigue.</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">25% – 35% Hook Rate</span>
                <div className="text-base font-bold text-[#FFC21A]">Standard Performance</div>
                <div className="text-[11px] text-[var(--ink-2)] mt-1">Average CPMs, steady baseline retention.</div>
              </div>
              <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="text-[10px] text-[var(--ink-3)] uppercase font-bold block mb-1">&gt; 35% Hook Rate</span>
                <div className="text-base font-bold text-[#12B76A]">Viral Scale Tier</div>
                <div className="text-[11px] text-[var(--ink-2)] mt-1">Algorithm discounts CPMs, maximizes ROAS.</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scale' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            {[1, 2, 4].map((scaleFactor) => {
              const scaledSpend = safeSpend * scaleFactor;
              const scaledOrders = Math.round(realizedOrders * scaleFactor);
              const scaledRevenue = scaledOrders * aov;
              const scaledCogs = scaledOrders * cogs;
              const scaledShipping = scaledOrders * shipping;
              const scaledFees = (scaledRevenue * (feePercent / 100)) + (scaledOrders * feeFixed);
              const scaledNet = scaledRevenue - scaledCogs - scaledShipping - scaledFees - scaledSpend;

              return (
                <div key={scaleFactor} className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 text-left">
                  <span className="font-mono text-[10px] font-bold text-[#FFC21A] uppercase tracking-wider block">
                    {scaleFactor === 1 ? 'Current Spend' : `${scaleFactor}x Monthly Scale`}
                  </span>
                  <div className="text-xl font-bold text-[var(--ink)]">{formatCurrency(scaledSpend)}</div>
                  <div className="text-xs text-[var(--ink-2)] space-y-1 pt-1 border-t border-[var(--line)]">
                    <div className="flex justify-between">
                      <span>Realized Orders:</span>
                      <strong className="text-[var(--ink)]">{scaledOrders}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenue:</span>
                      <strong className="text-[var(--ink)]">{formatCurrency(scaledRevenue)}</strong>
                    </div>
                    <div className="flex justify-between font-bold pt-1 border-t border-[var(--line)]">
                      <span>Net Cash:</span>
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
      modeLabels={{ unit: 'Auction Funnel', campaign: 'Direct Orders' }}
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
          title="The 2026 TikTok Ads Performance & Creative Hook Rate Guide"
          takeaways={TIKTOK_ADS_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The 2-Second Hook Rate: The Auction Arbiter</h3>
              <p>
                Unlike Meta or Google search, TikTok's recommendation engine grades ad creatives based on audience retention within the first 120 frames (2.0 seconds). 
                If your creative fails to stop the thumb for at least 25% of impressions, TikTok algorithmically marks the ad as low-relevance and inflates your auction CPM by 40% to 80%.
              </p>
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2 space-y-1">
                <div>• 2-Second Hook Rate % = (2s Video Views ÷ Total Impressions) × 100</div>
                <div>• Outbound CTR % = (Landing Page Clicks ÷ Total Impressions) × 100</div>
                <div>• Effective CPC = Ad Spend ÷ Total Outbound Clicks</div>
                <div>• Realized CPA = Ad Spend ÷ (Tracked Purchases × (1 − Attribution Discount %))</div>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Spark Ads vs Non-Spark Ads Economics</h3>
              <p>
                Spark Ads allow brands to amplify existing organic TikTok videos published by creator handles or brand profiles. 
                Because Spark Ads preserve native comments, shares, background audio, and the direct follow button, they achieve <strong>30% higher completion rates and 20% to 35% lower cost per conversion</strong> compared to traditional dark video ads.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. The 1-Day View Attribution Reality Check</h3>
              <p>
                TikTok's default attribution window claims credit for purchases made within 1 day of viewing an ad, even if the user never clicked. 
                For high-intent categories where users search Google or buy via desktop, up to 30% of TikTok reported revenue is cannibalized organic traffic. 
                Always apply a 15% to 25% attribution haircut to model genuine cash profitability.
              </p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
