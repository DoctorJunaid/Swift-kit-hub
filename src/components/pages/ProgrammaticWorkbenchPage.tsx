import React, { useState, useEffect, useMemo } from 'react';
import { ProgrammaticRouteConfig } from '../../data/programmatic-seo-matrix';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { UtmLinkBuilderPage } from './UtmLinkBuilderPage';
import { DeMinimisTariffCalculatorPage } from './DeMinimisTariffCalculatorPage';
import {
  RoasWorkbench,
  UkVatCommerceWorkbench,
  PricingMarkupWorkbench,
  CreatorMetricsWorkbench,
} from '../calculator/Wave2ProgrammaticWorkbenches';
import {
  Sparkles,
  Share2,
  Check,
  Copy,
  RotateCcw,
  Layers,
  Table,
  HelpCircle,
  ArrowRight,
  Maximize2,
  DollarSign,
  ShieldCheck,
  Scale,
  Percent,
  ExternalLink,
} from 'lucide-react';
import { formatCurrency, formatPercent, round2 } from '../../utils/calculatorMath';
import { OFFICIAL_SOURCES } from '../../config/officialSources';

interface ProgrammaticWorkbenchPageProps {
  routeConfig: ProgrammaticRouteConfig;
  currencySymbol?: string;
}

// Convert ProgrammaticRouteConfig to RouteDefinition for compatibility with ToolPageTemplate
function toRouteDefinition(config: ProgrammaticRouteConfig): RouteDefinition {
  return {
    slug: config.slug,
    path: config.path,
    title: config.title,
    metaDescription: config.metaDescription,
    h1: config.h1,
    subtitle: config.subtitle,
    targetKeyword: config.title.split('|')[0].trim(),
    badge: '100% Client-Side Workbench • 2026 Industry Formulas • Instant Results',
    category: config.categorySlug,
    faqs: config.faqs,
  };
}

// =========================================================================
// Aspect Ratio Interactive Workbench
// =========================================================================
const AspectRatioWorkbench: React.FC<{
  preset: Record<string, any>;
  title: string;
}> = ({ preset, title }) => {
  const [sourceWidth, setSourceWidth] = useState<number>(preset.sourceWidth || 1920);
  const [sourceHeight, setSourceHeight] = useState<number>(preset.sourceHeight || 1080);
  const [targetRatioW, setTargetRatioW] = useState<number>(preset.targetRatioW || 16);
  const [targetRatioH, setTargetRatioH] = useState<number>(preset.targetRatioH || 9);
  const [copied, setCopied] = useState<boolean>(false);

  // Read URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const w = params.get('w');
    const h = params.get('h');
    const rw = params.get('rw');
    const rh = params.get('rh');
    if (w) setSourceWidth(Math.max(1, parseInt(w) || 1));
    if (h) setSourceHeight(Math.max(1, parseInt(h) || 1));
    if (rw) setTargetRatioW(Math.max(1, parseInt(rw) || 1));
    if (rh) setTargetRatioH(Math.max(1, parseInt(rh) || 1));
  }, []);

  // Update URL search params
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('w', sourceWidth.toString());
    params.set('h', sourceHeight.toString());
    params.set('rw', targetRatioW.toString());
    params.set('rh', targetRatioH.toString());
    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [sourceWidth, sourceHeight, targetRatioW, targetRatioH]);

  const targetRatioDecimal = round2(targetRatioW / targetRatioH);
  const sourceRatioDecimal = round2(sourceWidth / sourceHeight);

  // Calculated Dimensions
  const calculatedWidthFromHeight = Math.round(sourceHeight * (targetRatioW / targetRatioH));
  const calculatedHeightFromWidth = Math.round(sourceWidth * (targetRatioH / targetRatioW));
  const totalMegapixels = round2((sourceWidth * sourceHeight) / 1000000);

  // Letterbox / Pillarbox calculations
  const fitWidth = Math.min(sourceWidth, calculatedWidthFromHeight);
  const fitHeight = Math.min(sourceHeight, calculatedHeightFromWidth);
  const pillarboxBarsWidth = Math.max(0, Math.round((calculatedWidthFromHeight - sourceWidth) / 2));
  const letterboxBarsHeight = Math.max(0, Math.round((calculatedHeightFromWidth - sourceHeight) / 2));

  const handleCopy = () => {
    const text = `${sourceWidth}x${sourceHeight} scaled to ${targetRatioW}:${targetRatioH} -> ${calculatedWidthFromHeight}x${sourceHeight} (by height) or ${sourceWidth}x${calculatedHeightFromWidth} (by width)`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const PRESET_RATIOS = [
    { label: '16:9 Widescreen', w: 16, h: 9, useCase: 'YouTube, TV & Displays' },
    { label: '9:16 Vertical', w: 9, h: 16, useCase: 'TikTok, Reels, Shorts' },
    { label: '4:3 Standard', w: 4, h: 3, useCase: 'Classic TV, iPad, Retro' },
    { label: '1:1 Square', w: 1, h: 1, useCase: 'Instagram Feed, Avatars' },
    { label: '21:9 Ultrawide', w: 21, h: 9, useCase: 'Cinematic Anamorphic' },
  ];

  return (
    <div className="space-y-6">
      {/* Ratio Selector Pills */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
          Target Aspect Ratio Presets
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESET_RATIOS.map((r) => {
            const isActive = targetRatioW === r.w && targetRatioH === r.h;
            return (
              <button
                key={r.label}
                type="button"
                onClick={() => {
                  setTargetRatioW(r.w);
                  setTargetRatioH(r.h);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span>{r.label}</span>
                <span className="opacity-60 text-[10px]">({r.w}:{r.h})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Controls & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Dimensions */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-indigo-600" />
              Source Dimensions
            </h3>
            <button
              type="button"
              onClick={() => {
                setSourceWidth(1920);
                setSourceHeight(1080);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset 1080p
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NumberField
              id="source-width"
              label="Width (px)"
              value={sourceWidth}
              onChange={(val) => setSourceWidth(Math.max(1, Math.round(val)))}
              min={1}
              step={1}
            />
            <NumberField
              id="source-height"
              label="Height (px)"
              value={sourceHeight}
              onChange={(val) => setSourceHeight(Math.max(1, Math.round(val)))}
              min={1}
              step={1}
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 block">
              Custom Target Ratio
            </label>
            <div className="grid grid-cols-2 gap-4">
              <NumberField
                id="target-ratio-w"
                label="Ratio Width (X)"
                value={targetRatioW}
                onChange={(val) => setTargetRatioW(Math.max(1, Math.round(val)))}
                min={1}
                step={1}
              />
              <NumberField
                id="target-ratio-h"
                label="Ratio Height (Y)"
                value={targetRatioH}
                onChange={(val) => setTargetRatioH(Math.max(1, Math.round(val)))}
                min={1}
                step={1}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-2.5 px-4 rounded-[16px] bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied Dimensions!' : 'Copy Dimensions'}
            </button>
          </div>
        </div>

        {/* Right: Calculated KPIs & Visual Ratio Box */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KpiTile
              title="Target Ratio"
              value={`${targetRatioW}:${targetRatioH}`}
              subtitle={`${targetRatioDecimal}:1 decimal`}
              theme="butter"
            />
            <KpiTile
              title="Scale Width"
              value={`${calculatedWidthFromHeight}px`}
              subtitle={`Locks height to ${sourceHeight}px`}
              theme="sky"
            />
            <KpiTile
              title="Scale Height"
              value={`${calculatedHeightFromWidth}px`}
              subtitle={`Locks width to ${sourceWidth}px`}
              theme="peach"
            />
            <KpiTile
              title="Megapixels"
              value={`${totalMegapixels} MP`}
              subtitle={`${(sourceWidth * sourceHeight).toLocaleString()} total px`}
              theme="mint"
            />
          </div>

          {/* Visual Ratio Box Preview */}
          <div className="bg-slate-900 text-white p-6 rounded-[28px] border border-slate-800 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Visual Aspect Preview (Normalized)
              </span>
              <span className="text-xs font-mono bg-slate-800 px-2.5 py-1 rounded-full text-slate-300">
                {sourceWidth} × {sourceHeight} ({sourceRatioDecimal}:1)
              </span>
            </div>

            <div className="h-56 bg-slate-950/80 rounded-[20px] border border-slate-800/80 flex items-center justify-center p-4 overflow-hidden relative">
              {/* Aspect ratio frame */}
              <div
                style={{
                  aspectRatio: `${targetRatioW} / ${targetRatioH}`,
                  maxWidth: '100%',
                  maxHeight: '100%',
                }}
                className="w-full h-full max-h-48 border-2 border-indigo-400/90 rounded-[12px] bg-indigo-500/10 flex flex-col items-center justify-center p-2 text-center transition-all duration-300"
              >
                <span className="text-sm font-bold text-white tracking-wide">
                  {targetRatioW}:{targetRatioH}
                </span>
                <span className="text-[11px] text-indigo-300 font-mono mt-0.5">
                  {calculatedWidthFromHeight} × {sourceHeight} px
                </span>
                <span className="text-[10px] text-slate-400 mt-1">
                  Pillarbox: {pillarboxBarsWidth}px | Letterbox: {letterboxBarsHeight}px
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// Payment Fees Interactive Workbench
// =========================================================================
const PaymentFeesWorkbench: React.FC<{
  preset: Record<string, any>;
  title: string;
  currencySymbol?: string;
}> = ({ preset, title, currencySymbol = '$' }) => {
  const [targetNetPayout, setTargetNetPayout] = useState<number>(preset.targetNetPayout || 1000.0);
  const [feePercentage, setFeePercentage] = useState<number>(preset.feePercentage || 2.9);
  const [fixedFee, setFixedFee] = useState<number>(preset.fixedFee || 0.30);
  const [copied, setCopied] = useState<boolean>(false);

  // Read URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('net');
    const r = params.get('rate');
    const f = params.get('fixed');
    if (p) setTargetNetPayout(Math.max(0, parseFloat(p) || 0));
    if (r) setFeePercentage(Math.max(0, parseFloat(r) || 0));
    if (f) setFixedFee(Math.max(0, parseFloat(f) || 0));
  }, []);

  // Update URL search params
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('net', targetNetPayout.toString());
    params.set('rate', feePercentage.toString());
    params.set('fixed', fixedFee.toString());
    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [targetNetPayout, feePercentage, fixedFee]);

  // Reverse calculation: Gross = (Target + Fixed) / (1 - Rate)
  const rateDecimal = feePercentage / 100;
  const requiredGrossInvoice =
    rateDecimal < 1 ? round2((targetNetPayout + fixedFee) / (1 - rateDecimal)) : 0;
  const totalFeesAbsorbed = round2(requiredGrossInvoice - targetNetPayout);
  const effectiveTakeRate =
    requiredGrossInvoice > 0 ? round2((totalFeesAbsorbed / requiredGrossInvoice) * 100) : 0;
  const markupMultiplier =
    targetNetPayout > 0 ? round2((requiredGrossInvoice / targetNetPayout) * 100 - 100) : 0;

  // Comparison with modern MoR providers
  const lemonSqueezyGross = round2((targetNetPayout + 0.50) / (1 - 0.05));
  const lemonSqueezyFees = round2(lemonSqueezyGross - targetNetPayout);

  const polarGross = round2((targetNetPayout + 0.40) / (1 - 0.04));
  const polarFees = round2(polarGross - targetNetPayout);

  const paypalGross = round2((targetNetPayout + 0.49) / (1 - 0.0449));
  const paypalFees = round2(paypalGross - targetNetPayout);

  const gumroadGross = round2((targetNetPayout + 0.80) / (1 - 0.129));
  const gumroadFees = round2(gumroadGross - targetNetPayout);

  const handleCopy = () => {
    const text = `To receive ${currencySymbol}${targetNetPayout.toFixed(2)} net: Bill ${currencySymbol}${requiredGrossInvoice.toFixed(2)} (${feePercentage}% + ${currencySymbol}${fixedFee.toFixed(2)} fee absorbs ${currencySymbol}${totalFeesAbsorbed.toFixed(2)})`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const GATEWAY_PRESETS = [
    { label: 'Stripe Standard (US)', rate: 2.9, fixed: 0.30, desc: '2.9% + $0.30' },
    { label: 'Stripe International', rate: 3.9, fixed: 0.30, desc: '3.9% + $0.30 (+1% cross-border)' },
    { label: 'Lemon Squeezy (MoR)', rate: 5.0, fixed: 0.50, desc: '5.0% + $0.50 (Includes tax handling)' },
    { label: 'Polar.sh (MoR)', rate: 4.0, fixed: 0.40, desc: '4.0% + $0.40 (Developer MoR)' },
    { label: 'PayPal Business (Intl)', rate: 4.49, fixed: 0.49, desc: '4.49% + $0.49' },
    { label: 'Gumroad Direct', rate: 12.9, fixed: 0.80, desc: '10%+$0.50 + 2.9%+$0.30 card' },
  ];

  return (
    <div className="space-y-6">
      {/* Gateway Presets */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
          Preset Fee Schedules
        </span>
        <div className="flex flex-wrap gap-2">
          {GATEWAY_PRESETS.map((g) => {
            const isActive = feePercentage === g.rate && fixedFee === g.fixed;
            return (
              <button
                key={g.label}
                type="button"
                onClick={() => {
                  setFeePercentage(g.rate);
                  setFixedFee(g.fixed);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span>{g.label}</span>
                <span className="opacity-60 text-[10px]">({g.desc})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Controls & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Parameters */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Invoice Parameters
            </h3>
            <button
              type="button"
              onClick={() => {
                setTargetNetPayout(1000.0);
                setFeePercentage(2.9);
                setFixedFee(0.30);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <NumberField
            id="target-net-payout"
            label="Desired Net Payout Amount"
            value={targetNetPayout}
            onChange={(val) => setTargetNetPayout(Math.max(0, val))}
            min={0}
            step={10}
            prefix={currencySymbol}
            helperText="The exact dollar amount you want deposited into your bank account."
          />

          <div className="grid grid-cols-2 gap-4">
            <NumberField
              id="fee-percentage"
              label="Gateway Rate (%)"
              value={feePercentage}
              onChange={(val) => setFeePercentage(Math.max(0, val))}
              min={0}
              max={99}
              step={0.1}
              suffix="%"
            />
            <NumberField
              id="fixed-fee"
              label="Fixed Cut ($)"
              value={fixedFee}
              onChange={(val) => setFixedFee(Math.max(0, val))}
              min={0}
              step={0.05}
              prefix={currencySymbol}
            />
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full py-2.5 px-4 rounded-[16px] bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Calculation!' : 'Copy Gross Invoice Amount'}
          </button>
        </div>

        {/* Right: Calculated KPIs & MoR Breakdown */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KpiTile
              title="Required Gross Bill"
              value={`${currencySymbol}${requiredGrossInvoice.toFixed(2)}`}
              subtitle={`Bill this amount on invoice`}
              theme="mint"
            />
            <KpiTile
              title="Total Fees Cut"
              value={`${currencySymbol}${totalFeesAbsorbed.toFixed(2)}`}
              subtitle={`Absorbed by processor`}
              theme="peach"
            />
            <KpiTile
              title="Effective Take Rate"
              value={`${effectiveTakeRate}%`}
              subtitle={`Percentage of gross charge`}
              theme="lavender"
            />
            <KpiTile
              title="Markup Surcharge"
              value={`+${markupMultiplier}%`}
              subtitle={`Over desired net payout`}
              theme="sky"
            />
          </div>

          {/* Provider Comparison Card */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              Direct Gateway vs. Merchant of Record (MoR) Showdown
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Stripe Direct (Selected Rate)</span>
                  <span className="text-slate-500">{feePercentage}% + ${fixedFee.toFixed(2)} • You handle global sales tax & VAT</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900 dark:text-white block">{currencySymbol}{requiredGrossInvoice.toFixed(2)}</span>
                  <span className="text-emerald-600 font-semibold text-[11px]">Fee: {currencySymbol}{totalFeesAbsorbed.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Polar.sh (Developer MoR)</span>
                  <span className="text-slate-500">4.0% + $0.40 • MoR remits global sales tax & EU VAT automatically</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900 dark:text-white block">{currencySymbol}{polarGross.toFixed(2)}</span>
                  <span className="text-slate-600 dark:text-slate-400 font-semibold text-[11px]">Fee: {currencySymbol}{polarFees.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Lemon Squeezy (MoR)</span>
                  <span className="text-slate-500">5.0% + $0.50 • Full Merchant of Record + fraud liability shield</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900 dark:text-white block">{currencySymbol}{lemonSqueezyGross.toFixed(2)}</span>
                  <span className="text-slate-600 dark:text-slate-400 font-semibold text-[11px]">Fee: {currencySymbol}{lemonSqueezyFees.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">PayPal International</span>
                  <span className="text-slate-500">4.49% + $0.49 • High dispute buffer and cross-border currency conversion</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900 dark:text-white block">{currencySymbol}{paypalGross.toFixed(2)}</span>
                  <span className="text-slate-600 dark:text-slate-400 font-semibold text-[11px]">Fee: {currencySymbol}{paypalFees.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Gumroad Direct</span>
                  <span className="text-slate-500">10.0% + $0.50 platform + 2.9% + $0.30 card • High take-rate digital storefront</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900 dark:text-white block">{currencySymbol}{gumroadGross.toFixed(2)}</span>
                  <span className="text-slate-600 dark:text-slate-400 font-semibold text-[11px]">Fee: {currencySymbol}{gumroadFees.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// Main Programmatic Workbench Page Component
// =========================================================================
export const ProgrammaticWorkbenchPage: React.FC<ProgrammaticWorkbenchPageProps> = ({
  routeConfig,
  currencySymbol = '$',
}) => {
  const routeDef = useMemo(() => toRouteDefinition(routeConfig), [routeConfig]);

  // Render the appropriate interactive engine based on vertical
  const renderInteractiveEngine = () => {
    switch (routeConfig.vertical) {
      case 'utm':
        return (
          <UtmLinkBuilderPage
            route={routeDef}
            currencySymbol={currencySymbol}
            initialPreset={routeConfig.presetData}
          />
        );
      case 'tariff':
        return (
          <DeMinimisTariffCalculatorPage
            route={routeDef}
            currencySymbol={currencySymbol}
            initialPreset={routeConfig.presetData}
          />
        );
      case 'aspect-ratio':
        return (
          <AspectRatioWorkbench
            preset={routeConfig.presetData}
            title={routeConfig.title}
          />
        );
      case 'payment-fees':
        return (
          <PaymentFeesWorkbench
            preset={routeConfig.presetData}
            title={routeConfig.title}
            currencySymbol={currencySymbol}
          />
        );
      case 'roas':
        return (
          <RoasWorkbench
            preset={routeConfig.presetData}
            title={routeConfig.title}
            currencySymbol={currencySymbol}
            slug={routeConfig.slug}
          />
        );
      case 'uk-vat':
        return (
          <UkVatCommerceWorkbench
            preset={routeConfig.presetData}
            title={routeConfig.title}
            currencySymbol="£"
          />
        );
      case 'pricing':
        return (
          <PricingMarkupWorkbench
            preset={routeConfig.presetData}
            title={routeConfig.title}
            currencySymbol={currencySymbol}
          />
        );
      case 'creator-metrics':
        return (
          <CreatorMetricsWorkbench
            preset={routeConfig.presetData}
            title={routeConfig.title}
            slug={routeConfig.slug}
          />
        );
      default:
        return null;
    }
  };

  // If UTM or Tariff, they mount their own complete ToolPageTemplate with their interactive UI.
  // For aspect-ratio and payment-fees, we wrap them in ToolPageTemplate here.
  const isSelfTemplated = routeConfig.vertical === 'utm' || routeConfig.vertical === 'tariff';
  const sourceRecord = OFFICIAL_SOURCES[routeConfig.slug];
  const sourceVerificationBar = sourceRecord ? (
    <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
          Last verified: {sourceRecord.verifiedDate}
        </span>
        <span>
          Primary source:{' '}
          {sourceRecord.sourceUrl.startsWith('http') ? (
            <a
              href={sourceRecord.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-slate-900 underline decoration-slate-300 hover:text-emerald-700 underline-offset-2"
            >
              <span>{sourceRecord.sourceName}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          ) : (
            <a
              href={sourceRecord.sourceUrl}
              className="font-medium text-slate-900 underline decoration-slate-300 hover:text-emerald-700 underline-offset-2"
            >
              {sourceRecord.sourceName}
            </a>
          )}
        </span>
        <span>
          Maintained by{' '}
          <a
            href="/about"
            className="font-medium text-slate-900 underline decoration-slate-300 hover:text-emerald-700 underline-offset-2"
          >
            Muhammad Junaid
          </a>
        </span>
      </div>
      <span className="text-[11px] text-slate-500">Note: {sourceRecord.changeNote}</span>
    </div>
  ) : null;

  if (isSelfTemplated) {
    return (
      <div className="w-full">
        {renderInteractiveEngine()}

        {/* Append Programmatic Niche SEO Content directly beneath the workbench */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
          {sourceVerificationBar}

          {/* Part 4: Formulas & Variable Breakdown */}
          {routeConfig.formulaBreakdown && routeConfig.formulaBreakdown.length > 0 && (
            <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
                  Mathematical Framework
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                Calculation Formulas & Mathematical Logic
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
                Underlying mathematical models and variable breakdowns used to execute this calculation.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {routeConfig.formulaBreakdown.map((f, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">{f.title}</span>
                      <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                        {f.symbol}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400 break-all">
                      {f.formula}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {f.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Part 5: Step-by-Step Worked Real-World Example */}
          {routeConfig.workedExample && (
            <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
                  Step-by-Step Walkthrough
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                Real-World Worked Scenario: {routeConfig.workedExample.scenarioTitle}
              </h2>
              <div className="space-y-3 mt-6">
                {routeConfig.workedExample.narrativeSteps.map((s) => (
                  <div
                    key={s.stepNumber}
                    className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                        {s.stepNumber}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">{s.label}</span>
                        <span className="font-mono text-indigo-600 dark:text-indigo-400">{s.calculation}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                      {s.result}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Part 6: 2026 Industry Benchmarks & Reference Table */}
          {routeConfig.benchmarkTable && (
            <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
                  2026 Industry Reference
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
                Industry Standards & Comparative Benchmarks
              </h2>
              <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                    <tr>
                      {routeConfig.benchmarkTable.headers.map((h, i) => (
                        <th key={i} className="p-3.5 border-b border-slate-200 dark:border-slate-700">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {routeConfig.benchmarkTable.rows.map((row, ri) => (
                      <tr key={ri} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                        {row.map((cell, ci) => (
                          <td key={ci} className="p-3.5 text-slate-800 dark:text-slate-200 font-medium">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Part 7: 5 Niche FAQs */}
          {routeConfig.faqs && routeConfig.faqs.length > 0 && (
            <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
                Frequently Asked Questions
              </h2>
              <GuideAccordion items={routeConfig.faqs} />
            </section>
          )}
        </div>
      </div>
    );
  }

  // Aspect Ratio & Payment Fees use ToolPageTemplate wrapper
  return (
    <ToolPageTemplate
      route={routeDef}
      badge="Specialized Utility • 100% Client-Side Privacy • Instant Results"
      actions={<div className="text-xs text-slate-500">Zero Server Storage</div>}
    >
      <div className="space-y-12">
        {renderInteractiveEngine()}

        {sourceVerificationBar}

        {/* Part 4: Formulas & Variable Breakdown */}
        {routeConfig.formulaBreakdown && routeConfig.formulaBreakdown.length > 0 && (
          <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
                Mathematical Framework
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
              Calculation Formulas & Mathematical Logic
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
              Underlying mathematical models and variable breakdowns used to execute this calculation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routeConfig.formulaBreakdown.map((f, i) => (
                <div
                  key={i}
                  className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{f.title}</span>
                    <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                      {f.symbol}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400 break-all">
                    {f.formula}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {f.explanation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Part 5: Step-by-Step Worked Real-World Example */}
        {routeConfig.workedExample && (
          <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
                Step-by-Step Walkthrough
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
              Real-World Worked Scenario: {routeConfig.workedExample.scenarioTitle}
            </h2>
            <div className="space-y-3 mt-6">
              {routeConfig.workedExample.narrativeSteps.map((s) => (
                <div
                  key={s.stepNumber}
                  className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {s.stepNumber}
                    </span>
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">{s.label}</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">{s.calculation}</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                    {s.result}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Part 6: 2026 Industry Benchmarks & Reference Table */}
        {routeConfig.benchmarkTable && (
          <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
                2026 Industry Reference
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
              Industry Standards & Comparative Benchmarks
            </h2>
            <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                  <tr>
                    {routeConfig.benchmarkTable.headers.map((h, i) => (
                      <th key={i} className="p-3.5 border-b border-slate-200 dark:border-slate-700">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {routeConfig.benchmarkTable.rows.map((row, ri) => (
                    <tr key={ri} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      {row.map((cell, ci) => (
                        <td key={ci} className="p-3.5 text-slate-800 dark:text-slate-200 font-medium">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Part 7: 5 Niche FAQs */}
        {routeConfig.faqs && routeConfig.faqs.length > 0 && (
          <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h2>
            <GuideAccordion items={routeConfig.faqs} />
          </section>
        )}
      </div>
    </ToolPageTemplate>
  );
};
