import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateTikTokSampleRoiMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Send,
  Eye,
  ShoppingCart,
  DollarSign,
  AlertOctagon,
  Ghost,
  Video,
  Sparkles,
  TrendingUp,
  Share2,
  Check,
  RotateCcw,
} from 'lucide-react';

const TIKTOK_SAMPLE_TAKEAWAYS = [
  'Ghosting Rate Reality: 50%–70% of open sample requests never convert into a published shoppable video, drastically inflating the true cost per creator video.',
  'Break-Even View Benchmarks: Every free sample sent requires an exact number of qualified impressions to recoup product cost, postage, and affiliate cuts.',
  'Affiliate Commission vs Margin: A 15%–20% affiliate cut accelerates viral distribution, but requires healthy 60%+ gross margins to withstand sample overhead.',
];

interface TikTokShopSampleRoiPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface SamplePreset {
  id: string;
  name: string;
  samplesSent: number;
  creatorPostRatePercent: number;
  retailPrice: number;
  sampleUnitCogs: number;
  samplePostage: number;
  affiliateCommissionPercent: number;
  expectedViewsPerVideo: number;
  videoConversionRatePercent: number;
}

const PRESETS: SamplePreset[] = [
  {
    id: 'standard-seeding',
    name: 'Standard Seeding (100 Samples, 40% Post)',
    samplesSent: 100,
    creatorPostRatePercent: 40,
    retailPrice: 35.00,
    sampleUnitCogs: 8.00,
    samplePostage: 4.50,
    affiliateCommissionPercent: 15.0,
    expectedViewsPerVideo: 5000,
    videoConversionRatePercent: 0.15,
  },
  {
    id: 'open-sample-blast',
    name: 'Open Sample Blast (500 Samples, 25% Post)',
    samplesSent: 500,
    creatorPostRatePercent: 25,
    retailPrice: 28.00,
    sampleUnitCogs: 6.00,
    samplePostage: 4.00,
    affiliateCommissionPercent: 20.0,
    expectedViewsPerVideo: 3500,
    videoConversionRatePercent: 0.12,
  },
  {
    id: 'curated-niche',
    name: 'Curated Niche Outreach (30 Samples, 80% Post)',
    samplesSent: 30,
    creatorPostRatePercent: 80,
    retailPrice: 65.00,
    sampleUnitCogs: 15.00,
    samplePostage: 5.50,
    affiliateCommissionPercent: 10.0,
    expectedViewsPerVideo: 12000,
    videoConversionRatePercent: 0.25,
  },
  {
    id: 'high-ticket-viral',
    name: 'High-Ticket SKU (50 Samples, 50% Post)',
    samplesSent: 50,
    creatorPostRatePercent: 50,
    retailPrice: 99.00,
    sampleUnitCogs: 22.00,
    samplePostage: 6.50,
    affiliateCommissionPercent: 15.0,
    expectedViewsPerVideo: 15000,
    videoConversionRatePercent: 0.20,
  },
];

export const TikTokShopSampleRoiPage: React.FC<TikTokShopSampleRoiPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('standard-seeding');
  const [samplesSent, setSamplesSent] = useState<number>(() => {
    const p = initialParams?.get('samples');
    return typeof p === 'string' ? Math.max(1, parseInt(p, 10) || 100) : 100;
  });
  const [creatorPostRatePercent, setCreatorPostRatePercent] = useState<number>(() => {
    const p = initialParams?.get('postRate');
    return typeof p === 'string' ? Math.max(1, Math.min(100, parseFloat(p) || 40)) : 40;
  });
  const [sampleUnitCogs, setSampleUnitCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 8.00;
  });
  const [samplePostage, setSamplePostage] = useState<number>(() => {
    const p = initialParams?.get('postage');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 4.50;
  });
  const [retailPrice, setRetailPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 35.00;
  });
  const [affiliateCommissionPercent, setAffiliateCommissionPercent] = useState<number>(() => {
    const p = initialParams?.get('affiliate');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 15.0;
  });
  const [expectedViewsPerVideo, setExpectedViewsPerVideo] = useState<number>(() => {
    const p = initialParams?.get('views');
    return typeof p === 'string' ? Math.max(0, parseInt(p, 10) || 0) : 5000;
  });
  const [videoConversionRatePercent, setVideoConversionRatePercent] = useState<number>(() => {
    const p = initialParams?.get('cvr');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 0.15;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('samples', samplesSent.toString());
    params.set('postRate', creatorPostRatePercent.toString());
    params.set('cogs', sampleUnitCogs.toString());
    params.set('postage', samplePostage.toString());
    params.set('price', retailPrice.toString());
    params.set('affiliate', affiliateCommissionPercent.toString());
    params.set('views', expectedViewsPerVideo.toString());
    params.set('cvr', videoConversionRatePercent.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [
    samplesSent,
    creatorPostRatePercent,
    sampleUnitCogs,
    samplePostage,
    retailPrice,
    affiliateCommissionPercent,
    expectedViewsPerVideo,
    videoConversionRatePercent,
  ]);

  const outputs = useMemo(() => {
    return calculateTikTokSampleRoiMetrics({
      sampleUnitCogs,
      samplePostage,
      samplesSent,
      creatorPostRatePercent,
      retailPrice,
      unitCogs: sampleUnitCogs,
      unitShipping: samplePostage,
      tikTokShopFeePercent: 8.0,
      affiliateCommissionPercent,
      expectedViewsPerVideo,
      videoConversionRatePercent,
    });
  }, [
    sampleUnitCogs,
    samplePostage,
    samplesSent,
    creatorPostRatePercent,
    retailPrice,
    affiliateCommissionPercent,
    expectedViewsPerVideo,
    videoConversionRatePercent,
  ]);

  const handleApplyPreset = (preset: SamplePreset) => {
    setActivePresetId(preset.id);
    setSamplesSent(preset.samplesSent);
    setCreatorPostRatePercent(preset.creatorPostRatePercent);
    setSampleUnitCogs(preset.sampleUnitCogs);
    setSamplePostage(preset.samplePostage);
    setRetailPrice(preset.retailPrice);
    setAffiliateCommissionPercent(preset.affiliateCommissionPercent);
    setExpectedViewsPerVideo(preset.expectedViewsPerVideo);
    setVideoConversionRatePercent(preset.videoConversionRatePercent);
  };

  const handleReset = () => {
    handleApplyPreset(PRESETS[0]);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const presetRow = (
    <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold whitespace-nowrap mr-1">
        Presets:
      </span>
      {PRESETS.map((p) => {
        const isActive = activePresetId === p.id;
        return (
          <button
            key={p.id}
            onClick={() => handleApplyPreset(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
              isActive
                ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)] border border-[var(--line)]'
            }`}
          >
            <span>{p.name}</span>
          </button>
        );
      })}
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h2 className="text-sm font-bold font-display text-[var(--ink)]">
            Creator Sample &amp; Funnel Inputs
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Configure sample volume, ghosting percentage, and video engagement
          </p>
        </div>
        <button
          onClick={handleReset}
          className="text-xs font-mono text-[var(--ink-3)] hover:text-[var(--ink)] flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <NumberField
          id="samplesSent"
          label="Total Free Samples Sent"
          helperText="Units mailed out to creators"
          value={samplesSent}
          onChange={setSamplesSent}
          step={10}
          min={1}
        />

        <div>
          <NumberField
            id="creatorPostRatePercent"
            label="Creator Post Rate (%)"
            helperText={`${outputs.ghostingRatePercent}% creator ghosting rate`}
            value={creatorPostRatePercent}
            onChange={setCreatorPostRatePercent}
            suffix="%"
            step={5}
            min={1}
            max={100}
          />
          <div className="flex gap-1.5 mt-2">
            {[
              { label: 'Low (25%)', val: 25 },
              { label: 'Average (40%)', val: 40 },
              { label: 'Good (60%)', val: 60 },
              { label: 'Vetted (80%)', val: 80 },
            ].map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => setCreatorPostRatePercent(tag.val)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                  creatorPostRatePercent === tag.val
                    ? 'bg-[#FFC21A]/20 border-[#FFC21A] text-[var(--ink)] font-bold'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <NumberField
          id="sampleUnitCogs"
          label="Sample Product COGS"
          helperText="Manufacturing cost per free sample unit"
          value={sampleUnitCogs}
          onChange={setSampleUnitCogs}
          prefix={currencySymbol}
          step={0.50}
          min={0}
        />

        <NumberField
          id="samplePostage"
          label="Sample Postage &amp; Packaging"
          helperText="USPS Ground / courier shipping cost"
          value={samplePostage}
          onChange={setSamplePostage}
          prefix={currencySymbol}
          step={0.25}
          min={0}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="retailPrice"
          label="Product Retail Price on TikTok Shop"
          helperText="Selling price in TikTok showcase/cart"
          value={retailPrice}
          onChange={setRetailPrice}
          prefix={currencySymbol}
          step={1.00}
          min={0}
        />

        <NumberField
          id="affiliateCommissionPercent"
          label="Affiliate Commission Rate (%)"
          helperText="Creator commission paid on completed orders"
          value={affiliateCommissionPercent}
          onChange={setAffiliateCommissionPercent}
          suffix="%"
          step={1.0}
          min={0}
          max={50}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="expectedViewsPerVideo"
          label="Avg Views per Posted Video"
          helperText="Median views across participating creators"
          value={expectedViewsPerVideo}
          onChange={setExpectedViewsPerVideo}
          step={500}
          min={100}
        />

        <NumberField
          id="videoConversionRatePercent"
          label="Video-to-Sale Conversion Rate (%)"
          helperText="Benchmark is 0.10%–0.30% (1–3 sales / 1,000 views)"
          value={videoConversionRatePercent}
          onChange={setVideoConversionRatePercent}
          suffix="%"
          step={0.05}
          min={0.01}
          max={5.0}
        />
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Campaign Result */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold">
              Net Campaign Profit / Return
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl sm:text-4xl font-display font-extrabold tracking-tight ${
                  outputs.netCampaignProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {formatCurrency(outputs.netCampaignProfit, currencySymbol)}
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                  outputs.netCampaignProfit >= 0
                    ? 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20'
                    : 'text-rose-700 bg-rose-500/10 border-rose-500/20'
                }`}
              >
                {outputs.campaignRoiPercent >= 0 ? '+' : ''}
                {formatPercent(outputs.campaignRoiPercent)} ROI
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              From {formatCurrency(outputs.totalSampleCostOutlay, currencySymbol)} total sample outlay across {samplesSent} mailed units.
            </p>
          </div>

          <button
            onClick={handleCopyShareUrl}
            className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--line)] hover:bg-[var(--surface-3)] text-[var(--ink-2)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5 text-xs font-mono"
            title="Copy scenario permalink"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--line)]">
          <KpiTile
            label="Effective Cost / Video"
            value={formatCurrency(outputs.effectiveCostPerPostedVideo, currencySymbol)}
            subtext={`${outputs.postedVideosCount} videos live`}
            theme="neutral"
          />
          <KpiTile
            label="Ghosted Creators"
            value={`${outputs.ghostedCreatorsCount} Creators`}
            subtext={`${outputs.ghostingRatePercent}% ghost rate`}
            theme={outputs.ghostedCreatorsCount > 0 ? 'rose' : 'neutral'}
          />
          <KpiTile
            label="Projected GMV"
            value={formatCurrency(outputs.projectedGmv, currencySymbol)}
            subtext={`${outputs.projectedOrders} customer orders`}
            theme="emerald"
          />
          <KpiTile
            label="Break-Even Views"
            value={`${outputs.breakEvenViewsPerVideo.toLocaleString()} Views`}
            subtext="Per video target"
            theme="amber"
          />
        </div>
      </div>

      {/* Creator Funnel & Ghosting Impact Box */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)] font-mono flex items-center gap-1.5">
          <Ghost className="w-3.5 h-3.5 text-purple-500" />
          Sample Seeding Funnel &amp; Ghosting Drag Analysis
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
            <span className="text-[11px] text-[var(--ink-2)] block">Committed Capital</span>
            <div className="font-bold text-[var(--ink)] text-sm">
              {formatCurrency(outputs.totalSampleCostOutlay, currencySymbol)}
            </div>
            <div className="text-[10px] text-[var(--ink-3)]">
              {samplesSent} samples × {formatCurrency(outputs.costPerSampleSent, currencySymbol)} landed
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
            <span className="text-[11px] text-[var(--ink-2)] block">Lost to Ghosting</span>
            <div className="font-bold text-rose-600 text-sm">
              {formatCurrency(outputs.ghostedCreatorsCount * outputs.costPerSampleSent, currencySymbol)}
            </div>
            <div className="text-[10px] text-rose-600/80">
              {outputs.ghostedCreatorsCount} samples never published
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] space-y-1">
            <span className="text-[11px] text-[var(--ink-2)] block">Break-Even Orders</span>
            <div className="font-bold text-[var(--ink)] text-sm">
              {outputs.breakEvenOrdersNeeded} Orders
            </div>
            <div className="text-[10px] text-[var(--ink-3)]">
              To recoup {formatCurrency(outputs.totalSampleCostOutlay, currencySymbol)}
            </div>
          </div>
        </div>

        {outputs.campaignVerdict === 'profitable' ? (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Highly Viable Sample Campaign:</strong> At {outputs.postedVideosCount} published videos and{' '}
              {expectedViewsPerVideo.toLocaleString()} views each, generated orders cover the {formatCurrency(outputs.totalSampleCostOutlay, currencySymbol)}{' '}
              sample budget and yield {formatCurrency(outputs.netCampaignProfit, currencySymbol)} in clear profit.
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-800 text-xs flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>Sample Deficit Warning:</strong> At this ghosting rate or view velocity, the campaign does not break even. Either vet creators more aggressively to lift post rates above 55%, or increase affiliate commission to attract larger accounts.
            </span>
          </div>
        )}
      </div>
    </div>
  );

  const stickyHud = (
    <div
      className={`fixed top-14 left-0 right-0 z-40 bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--line)] transition-all duration-200 ${
        showStickyHud ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-[var(--ink)]">Net Profit:</span>
          <span
            className={`font-mono font-extrabold text-sm ${
              outputs.netCampaignProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {formatCurrency(outputs.netCampaignProfit, currencySymbol)}
          </span>
          <span className="text-[11px] text-[var(--ink-2)]">
            ({formatPercent(outputs.campaignRoiPercent)} ROI)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Cost/Video: <strong>{formatCurrency(outputs.effectiveCostPerPostedVideo, currencySymbol)}</strong>
          </span>
          <button
            onClick={handleCopyShareUrl}
            className="px-2.5 py-1 rounded bg-[var(--ink)] text-[var(--surface)] font-mono text-[11px] font-bold"
          >
            {copiedLink ? 'Copied!' : 'Share Scenario'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="TikTok Affiliate Seeding"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Mastering TikTok Shop Sample ROI & Creator Ghosting Drag"
          takeaways={TIKTOK_SAMPLE_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
