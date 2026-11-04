import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import {
  calculateTikTokGmvMaxVsMetaMetrics,
  formatCurrency,
  formatPercent,
  round2,
} from '../../utils/calculatorMath';
import {
  TrendingUp,
  RotateCcw,
  Scale,
  Sparkles,
  Share2,
  Check,
  Zap,
  ShoppingBag,
  ExternalLink,
  Layers,
  Award,
  AlertCircle,
} from 'lucide-react';

const GMV_MAX_TAKEAWAYS = [
  'Native Checkout Conversion Lift: TikTok Shop GMV Max typically delivers 1.5x to 2.2x higher checkout conversion rates (3.5%–6.0%) than external Shopify landing pages due to saved payment cards and 1-click buy.',
  'Platform Take-Rate Squeeze: While Meta charges pure ad spend, TikTok Shop deducts an 8%–9% platform fee plus 10%–20% creator affiliate commissions, eating substantial gross contribution.',
  'Creator Sample Burn Drag: High-performing GMV Max campaigns require seeding free product samples to 20–100 creators/month, an upfront COGS and air freight burden absent on Meta.',
  'Blended ROAS Reconciliation: Meta Advantage+ Shopping (ASC) excels on high-AOV consideration goods ($60+), whereas TikTok GMV Max dominates impulse items ($20–$45) with strong video virality.',
];

interface PresetScenario {
  label: string;
  niche: string;
  budget: number;
  aov: number;
  cogs: number;
  metaCpm: number;
  metaCtr: number;
  metaCvr: number;
  tiktokCpm: number;
  tiktokCtr: number;
  tiktokShopCvr: number;
  tiktokAffiliate: number;
}

const PRESET_SCENARIOS: PresetScenario[] = [
  {
    label: 'Impulse Beauty / Skincare',
    niche: 'Viral Cosmetics ($32 AOV)',
    budget: 10000,
    aov: 32.00,
    cogs: 6.50,
    metaCpm: 19.50,
    metaCtr: 1.4,
    metaCvr: 2.5,
    tiktokCpm: 11.00,
    tiktokCtr: 2.2,
    tiktokShopCvr: 4.8,
    tiktokAffiliate: 12.0,
  },
  {
    label: 'High-AOV Apparel / Footwear',
    niche: 'Fashion ($85 AOV)',
    budget: 15000,
    aov: 85.00,
    cogs: 26.00,
    metaCpm: 22.00,
    metaCtr: 1.8,
    metaCvr: 2.2,
    tiktokCpm: 14.50,
    tiktokCtr: 1.9,
    tiktokShopCvr: 3.2,
    tiktokAffiliate: 10.0,
  },
  {
    label: 'Home Gadget / Kitchenware',
    niche: 'Problem-Solver ($48 AOV)',
    budget: 8000,
    aov: 48.00,
    cogs: 11.50,
    metaCpm: 17.50,
    metaCtr: 1.6,
    metaCvr: 2.8,
    tiktokCpm: 12.50,
    tiktokCtr: 2.5,
    tiktokShopCvr: 4.2,
    tiktokAffiliate: 15.0,
  },
];

export const TikTokGmvMaxVsMetaAdsSimulatorPage: React.FC<{
  route: RouteDefinition;
  currencySymbol?: string;
}> = ({ route, currencySymbol = '$' }) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [adBudget, setAdBudget] = useState<number>(() => {
    const p = initialParams?.get('budget');
    return typeof p === 'string' ? Math.max(100, parseFloat(p) || 100) : 10000;
  });

  const [aov, setAov] = useState<number>(() => {
    const p = initialParams?.get('aov');
    return typeof p === 'string' ? Math.max(1, parseFloat(p) || 1) : 48.00;
  });

  const [cogs, setCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 12.00;
  });

  // Meta Inputs
  const [metaCpm, setMetaCpm] = useState<number>(18.50);
  const [metaCtr, setMetaCtr] = useState<number>(1.6);
  const [metaCvr, setMetaCvr] = useState<number>(2.8);
  const [metaGatewayPercent, setMetaGatewayPercent] = useState<number>(2.9);
  const [metaGatewayFixed, setMetaGatewayFixed] = useState<number>(0.30);

  // TikTok GMV Max Inputs
  const [tiktokCpm, setTiktokCpm] = useState<number>(12.00);
  const [tiktokCtr, setTiktokCtr] = useState<number>(2.1);
  const [tiktokShopCvr, setTiktokShopCvr] = useState<number>(4.2);
  const [tiktokPlatformPercent, setTiktokPlatformPercent] = useState<number>(8.0);
  const [tiktokAffiliatePercent, setTiktokAffiliatePercent] = useState<number>(12.0);
  const [freeSamplesCount, setFreeSamplesCount] = useState<number>(30);
  const [sampleShippingCost, setSampleShippingCost] = useState<number>(5.00);
  const [promoSubsidyPerUnit, setPromoSubsidyPerUnit] = useState<number>(1.50);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL query sync
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('budget', adBudget.toString());
    params.set('aov', aov.toString());
    params.set('cogs', cogs.toString());
    params.set('mcpm', metaCpm.toString());
    params.set('tcpm', tiktokCpm.toString());
    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [adBudget, aov, cogs, metaCpm, tiktokCpm]);

  const metrics = useMemo(() => {
    return calculateTikTokGmvMaxVsMetaMetrics({
      adBudget,
      aov,
      cogs,
      metaCpm,
      metaCtr,
      metaCvr,
      metaGatewayPercent,
      metaGatewayFixed,
      tiktokCpm,
      tiktokCtr,
      tiktokShopCvr,
      tiktokPlatformPercent,
      tiktokAffiliatePercent,
      freeSamplesCount,
      sampleShippingCost,
      promoSubsidyPerUnit,
    });
  }, [
    adBudget,
    aov,
    cogs,
    metaCpm,
    metaCtr,
    metaCvr,
    metaGatewayPercent,
    metaGatewayFixed,
    tiktokCpm,
    tiktokCtr,
    tiktokShopCvr,
    tiktokPlatformPercent,
    tiktokAffiliatePercent,
    freeSamplesCount,
    sampleShippingCost,
    promoSubsidyPerUnit,
  ]);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <ToolPageTemplate
      route={route}
      badge="2026 Paid Social Benchmarks • Advantage+ vs GMV Max • Instant Simulation"
      actions={
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Share Comparison'}</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Presets */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
            1-Click Industry Benchmark Scenarios
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_SCENARIOS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setAdBudget(s.budget);
                  setAov(s.aov);
                  setCogs(s.cogs);
                  setMetaCpm(s.metaCpm);
                  setMetaCtr(s.metaCtr);
                  setMetaCvr(s.metaCvr);
                  setTiktokCpm(s.tiktokCpm);
                  setTiktokCtr(s.tiktokCtr);
                  setTiktokShopCvr(s.tiktokShopCvr);
                  setTiktokAffiliatePercent(s.tiktokAffiliate);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5"
              >
                <span>{s.label}</span>
                <span className="opacity-60 text-[10px]">({s.niche})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Global Inputs */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Shared Unit Economics & Ad Budget
            </h3>
            <button
              type="button"
              onClick={() => {
                setAdBudget(10000);
                setAov(48.00);
                setCogs(12.00);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Shared
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NumberField
              id="shared-ad-budget"
              label="Monthly Ad Budget"
              value={adBudget}
              onChange={(val) => setAdBudget(Math.max(100, val))}
              min={100}
              step={500}
              prefix={currencySymbol}
              helperText="Tested equally on each platform"
            />
            <NumberField
              id="shared-aov"
              label="Selling Price (AOV)"
              value={aov}
              onChange={(val) => setAov(Math.max(1, val))}
              min={1}
              step={1}
              prefix={currencySymbol}
            />
            <NumberField
              id="shared-cogs"
              label="Product COGS"
              value={cogs}
              onChange={(val) => setCogs(Math.max(0, val))}
              min={0}
              step={0.5}
              prefix={currencySymbol}
            />
          </div>
        </div>

        {/* Side-by-Side Track Grids */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Track 1: Meta Advantage+ Shopping (ASC) */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Meta Advantage+ Shopping (ASC)
                </h3>
              </div>
              <span className="text-[11px] font-mono bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 px-2.5 py-1 rounded-full font-bold">
                External Website
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <NumberField
                id="meta-cpm"
                label="Meta CPM"
                value={metaCpm}
                onChange={(val) => setMetaCpm(Math.max(0.1, val))}
                min={0.1}
                step={0.5}
                prefix={currencySymbol}
              />
              <NumberField
                id="meta-ctr"
                label="Click-Through %"
                value={metaCtr}
                onChange={(val) => setMetaCtr(Math.max(0.1, val))}
                min={0.1}
                max={20}
                step={0.1}
                suffix="%"
              />
              <NumberField
                id="meta-cvr"
                label="Website CVR %"
                value={metaCvr}
                onChange={(val) => setMetaCvr(Math.max(0.1, val))}
                min={0.1}
                max={30}
                step={0.1}
                suffix="%"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 block mb-2">Merchant Payment Processing</span>
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  id="meta-gw-pct"
                  label="Stripe / Shopify %"
                  value={metaGatewayPercent}
                  onChange={(val) => setMetaGatewayPercent(Math.max(0, val))}
                  min={0}
                  step={0.1}
                  suffix="%"
                />
                <NumberField
                  id="meta-gw-fix"
                  label="Fixed Fee / Order"
                  value={metaGatewayFixed}
                  onChange={(val) => setMetaGatewayFixed(Math.max(0, val))}
                  min={0}
                  step={0.05}
                  prefix={currencySymbol}
                />
              </div>
            </div>

            {/* Meta Results */}
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Impressions / Clicks:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {metrics.meta.impressions.toLocaleString()} / {metrics.meta.clicks.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Website Orders Generated:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {metrics.meta.orders.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gross Web Revenue:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {currencySymbol}{metrics.meta.grossRevenue.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-blue-600 dark:text-blue-400">
                <span>Blended ROAS:</span>
                <span className="font-mono font-bold">{metrics.meta.roas}x</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-bold">
                <span>Meta Net Profit:</span>
                <span className={metrics.meta.netProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                  {currencySymbol}{metrics.meta.netProfit.toLocaleString()} ({metrics.meta.netMarginPercent}%)
                </span>
              </div>
            </div>
          </div>

          {/* Track 2: TikTok Shop GMV Max */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-900 dark:bg-white"></span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  TikTok Shop GMV Max
                </h3>
              </div>
              <span className="text-[11px] font-mono bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300 px-2.5 py-1 rounded-full font-bold">
                1-Click In-App Shop
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <NumberField
                id="tiktok-cpm"
                label="TikTok CPM"
                value={tiktokCpm}
                onChange={(val) => setTiktokCpm(Math.max(0.1, val))}
                min={0.1}
                step={0.5}
                prefix={currencySymbol}
              />
              <NumberField
                id="tiktok-ctr"
                label="In-Feed CTR %"
                value={tiktokCtr}
                onChange={(val) => setTiktokCtr(Math.max(0.1, val))}
                min={0.1}
                max={20}
                step={0.1}
                suffix="%"
              />
              <NumberField
                id="tiktok-cvr"
                label="Shop CVR %"
                value={tiktokShopCvr}
                onChange={(val) => setTiktokShopCvr(Math.max(0.1, val))}
                min={0.1}
                max={30}
                step={0.1}
                suffix="%"
                helperText="Higher via saved card"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 block mb-2">TikTok Shop Cuts & Creator Seeding</span>
              <div className="grid grid-cols-3 gap-3">
                <NumberField
                  id="tiktok-platform-cut"
                  label="Shop Cut %"
                  value={tiktokPlatformPercent}
                  onChange={(val) => setTiktokPlatformPercent(Math.max(0, val))}
                  min={0}
                  step={0.5}
                  suffix="%"
                />
                <NumberField
                  id="tiktok-affiliate-cut"
                  label="Affiliate %"
                  value={tiktokAffiliatePercent}
                  onChange={(val) => setTiktokAffiliatePercent(Math.max(0, val))}
                  min={0}
                  step={0.5}
                  suffix="%"
                />
                <NumberField
                  id="tiktok-samples"
                  label="Free Samples"
                  value={freeSamplesCount}
                  onChange={(val) => setFreeSamplesCount(Math.max(0, Math.round(val)))}
                  min={0}
                  step={5}
                />
              </div>
            </div>

            {/* TikTok Results */}
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Impressions / Clicks:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {metrics.tiktok.impressions.toLocaleString()} / {metrics.tiktok.clicks.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Native Shop Orders:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {metrics.tiktok.orders.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gross Shop GMV:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {currencySymbol}{metrics.tiktok.grossRevenue.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-pink-600 dark:text-pink-400">
                <span>Blended ROAS:</span>
                <span className="font-mono font-bold">{metrics.tiktok.roas}x</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-bold">
                <span>TikTok Net Profit:</span>
                <span className={metrics.tiktok.netProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                  {currencySymbol}{metrics.tiktok.netProfit.toLocaleString()} ({metrics.tiktok.netMarginPercent}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Head-to-Head Winner Banner */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-[28px] border border-slate-800 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-slate-400 block">
                Profit Verdict & Efficiency Winner
              </span>
              <h3 className="text-xl font-black text-white">
                {metrics.winner === 'tiktok'
                  ? 'TikTok Shop GMV Max Delivers Higher Net EBITDA'
                  : metrics.winner === 'meta'
                  ? 'Meta Advantage+ (ASC) Delivers Higher Net EBITDA'
                  : 'Dead Heat Tie Between Channels'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {metrics.winner !== 'tie'
                  ? `${metrics.winner.toUpperCase()} generates ${currencySymbol}${metrics.profitDifference.toLocaleString()} more net profit on this ${currencySymbol}${adBudget.toLocaleString()} test.`
                  : 'Both platforms generate equivalent net cash contribution.'}
              </p>
            </div>
          </div>

          <div className="text-center sm:text-right shrink-0">
            <span className="text-xs font-semibold text-slate-400 block">Delta Margin Advantage</span>
            <span className="text-2xl font-black text-amber-400 font-mono">
              +{round2(Math.abs(metrics.meta.netMarginPercent - metrics.tiktok.netMarginPercent))}%
            </span>
          </div>
        </div>

        {/* Bento SEO Summary Cards */}
        <BentoSeoSection
          badge="Channel Insights"
          title="2026 Paid Social Economics Matrix"
          subtitle="How algorithmic shifts and native social commerce dictate modern media spend allocation."
          cards={GMV_MAX_TAKEAWAYS.map((text, i) => ({
            id: String(i + 1),
            title: text.split(':')[0],
            description: text.split(':')[1] || text,
            badge: `Factor 0${i + 1}`,
          }))}
        />

        {/* Part 4: Formulas & Variable Breakdown */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
              Mathematical Framework
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Unit Economics & Platform Take-Rate Formulas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">TikTok Shop Net Cash Equation</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                Net = GMV + Subsidies - COGS - PlatformFee - Affiliate - Samples - AdSpend
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Reconciles creator affiliate cuts, platform commission (8%-9%), and free creator product seeding alongside pure ad budget.
              </p>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">Meta ASC Net Cash Equation</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                Net = GrossRevenue - COGS - GatewayProcessing - AdSpend
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Standard DTC web economics: zero creator affiliate take rate, but higher website landing page bounce drag.
              </p>
            </div>
          </div>
        </section>

        {/* Part 5: Step-by-Step Worked Example */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
              Step-by-Step Walkthrough
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Real-World Worked Scenario: $10,000 Monthly Test on $48 Kitchen Gadget
          </h2>
          <div className="space-y-3 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Traffic Volume Comparison</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">Meta: 540,541 imp / 8,649 clicks vs. TikTok: 833,333 imp / 17,500 clicks</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                TikTok 2.0x More Clicks
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Order Conversion Lift</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">Meta Web (2.8% CVR): 242 orders vs. TikTok Shop (4.2% CVR): 735 orders</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                TikTok +493 Orders
              </span>
            </div>
          </div>
        </section>

        {/* Part 6: 2026 Industry Benchmarks Table */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
              2026 Benchmarks
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Paid Social Performance Benchmarks: TikTok GMV Max vs. Meta ASC
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Metric / Dimension</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Meta Advantage+ Shopping</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">TikTok Shop GMV Max</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Operational Takeaway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Median US Blended CPM</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">$18.00 – $26.00</td>
                  <td className="p-3.5 text-emerald-600 font-semibold">$10.00 – $15.00</td>
                  <td className="p-3.5 text-slate-600">TikTok delivers ~40% lower impression cost</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Checkout Conversion Rate</td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">2.0% – 3.2% (LP)</td>
                  <td className="p-3.5 text-emerald-600 font-semibold">3.8% – 6.5% (Native)</td>
                  <td className="p-3.5 text-slate-600">Native saved wallet eliminates checkout friction</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Platform + Gateway Fees</td>
                  <td className="p-3.5 text-emerald-600 font-semibold">2.9% + $0.30</td>
                  <td className="p-3.5 text-rose-600 font-semibold">8%–9% + 10%–20% affiliate</td>
                  <td className="p-3.5 text-slate-600">TikTok take-rate consumes up to 25% of gross GMV</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Part 7: 5 Niche FAQs */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <GuideAccordion items={route.faqs} />
        </section>

        {/* Sibling Rail */}
        <RecommendedToolsRail
          currentSlug="tiktok-gmv-max-vs-meta-ads-simulator"
          categorySlug="marketing-advertising-calculators"
        />
      </div>
    </ToolPageTemplate>
  );
};
