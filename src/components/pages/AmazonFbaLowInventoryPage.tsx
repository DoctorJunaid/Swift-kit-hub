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
  calculateAmazonFbaLowInventoryMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Package,
  Boxes,
  AlertTriangle,
  ShieldCheck,
  TrendingDown,
  DollarSign,
  Truck,
  Check,
  Share2,
  RotateCcw,
} from 'lucide-react';

const AMAZON_FBA_TAKEAWAYS = [
  'The 28-Day Historical Supply Cliff: Amazon levies a per-unit fee of $0.32–$1.11 whenever your 30-day and 90-day supply ratio falls below 28 days.',
  'Inbound Placement Strategy: Shipping to a single fulfillment center (Minimal Split) incurs up to $0.68/unit ($2.16 on bulky). Selecting 4+ split locations waives this fee to $0.',
  'AWD Waiver Exemption: Enrolling inventory into Amazon Warehousing & Distribution (AWD) automatically waives low-inventory and inbound placement surcharges.',
];

interface AmazonFbaLowInventoryPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface AmazonPreset {
  id: string;
  name: string;
  monthlyUnitsSold: number;
  sizeTier: 'small_standard' | 'large_standard_under_3lb' | 'large_standard_over_3lb' | 'large_bulky';
  daysOfSupplyBracket: 'under_14' | '14_to_20' | '21_to_27' | '28_plus';
  inboundStrategy: 'amazon_optimized' | 'partial_split' | 'minimal_single';
  productPrice: number;
  standardFbaFee: number;
}

const PRESETS: AmazonPreset[] = [
  {
    id: 'severe-stockout',
    name: 'Severe Low Stock (< 14 Days, Single Inbound)',
    monthlyUnitsSold: 500,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: 'under_14',
    inboundStrategy: 'minimal_single',
    productPrice: 29.99,
    standardFbaFee: 3.75,
  },
  {
    id: 'moderate-penalty',
    name: 'Moderate Penalty (14–20 Days, Partial Split)',
    monthlyUnitsSold: 1000,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: '14_to_20',
    inboundStrategy: 'partial_split',
    productPrice: 34.99,
    standardFbaFee: 4.15,
  },
  {
    id: 'healthy-exempt',
    name: 'Healthy Stock (28+ Days, Optimized Split - $0)',
    monthlyUnitsSold: 800,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: '28_plus',
    inboundStrategy: 'amazon_optimized',
    productPrice: 29.99,
    standardFbaFee: 3.75,
  },
  {
    id: 'bulky-stockout',
    name: 'Bulky Oversize SKU with Stockout Risk',
    monthlyUnitsSold: 300,
    sizeTier: 'large_bulky',
    daysOfSupplyBracket: 'under_14',
    inboundStrategy: 'minimal_single',
    productPrice: 89.00,
    standardFbaFee: 9.50,
  },
];

export const AmazonFbaLowInventoryPage: React.FC<AmazonFbaLowInventoryPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('severe-stockout');
  const [monthlyUnitsSold, setMonthlyUnitsSold] = useState<number>(() => {
    const p = initialParams?.get('units');
    return typeof p === 'string' ? Math.max(0, parseInt(p, 10) || 500) : 500;
  });
  const [sizeTier, setSizeTier] = useState<'small_standard' | 'large_standard_under_3lb' | 'large_standard_over_3lb' | 'large_bulky'>(() => {
    const p = initialParams?.get('tier');
    return (p as any) || 'large_standard_under_3lb';
  });
  const [daysOfSupplyBracket, setDaysOfSupplyBracket] = useState<'under_14' | '14_to_20' | '21_to_27' | '28_plus'>(() => {
    const p = initialParams?.get('days');
    return (p as any) || 'under_14';
  });
  const [inboundStrategy, setInboundStrategy] = useState<'amazon_optimized' | 'partial_split' | 'minimal_single'>(() => {
    const p = initialParams?.get('inbound');
    return (p as any) || 'minimal_single';
  });
  const [productPrice, setProductPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 29.99) : 29.99;
  });
  const [standardFbaFee, setStandardFbaFee] = useState<number>(() => {
    const p = initialParams?.get('fba');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 3.75) : 3.75;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('units', monthlyUnitsSold.toString());
    params.set('tier', sizeTier);
    params.set('days', daysOfSupplyBracket);
    params.set('inbound', inboundStrategy);
    params.set('price', productPrice.toString());
    params.set('fba', standardFbaFee.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [monthlyUnitsSold, sizeTier, daysOfSupplyBracket, inboundStrategy, productPrice, standardFbaFee]);

  const outputs = useMemo(() => {
    return calculateAmazonFbaLowInventoryMetrics({
      monthlyUnitsSold,
      sizeTier,
      daysOfSupplyBracket,
      inboundStrategy,
      productPrice,
      standardFbaFee,
    });
  }, [monthlyUnitsSold, sizeTier, daysOfSupplyBracket, inboundStrategy, productPrice, standardFbaFee]);

  const handleApplyPreset = (preset: AmazonPreset) => {
    setActivePresetId(preset.id);
    setMonthlyUnitsSold(preset.monthlyUnitsSold);
    setSizeTier(preset.sizeTier);
    setDaysOfSupplyBracket(preset.daysOfSupplyBracket);
    setInboundStrategy(preset.inboundStrategy);
    setProductPrice(preset.productPrice);
    setStandardFbaFee(preset.standardFbaFee);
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
            FBA Inventory Velocity &amp; Placement
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Historical supply days, size tier, and inbound shipment splits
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
          id="monthlyUnitsSold"
          label="Monthly Units Sold"
          helperText="Monthly unit order volume"
          value={monthlyUnitsSold}
          onChange={setMonthlyUnitsSold}
          step={50}
          min={0}
        />

        <NumberField
          id="productPrice"
          label="Product Selling Price"
          helperText="Customer retail price on Amazon"
          value={productPrice}
          onChange={setProductPrice}
          prefix={currencySymbol}
          step={1.00}
          min={0}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Historical Days of Supply Ratio
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'under_14', label: '< 14 Days', sub: 'Severe Penalty' },
              { id: '14_to_20', label: '14–20 Days', sub: 'Moderate Penalty' },
              { id: '21_to_27', label: '21–27 Days', sub: 'Minor Penalty' },
              { id: '28_plus', label: '28+ Days', sub: '100% Exempt ($0)' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDaysOfSupplyBracket(d.id as any)}
                className={`p-2 rounded-lg border text-left transition-all ${
                  daysOfSupplyBracket === d.id
                    ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                <div className="font-bold text-xs">{d.label}</div>
                <div className="text-[10px] text-[var(--ink-3)]">{d.sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Inbound Placement Strategy
          </label>
          <div className="space-y-1.5">
            {[
              { id: 'amazon_optimized', label: 'Amazon-Optimized Split (4+ locations)', fee: '$0.00 / unit' },
              { id: 'partial_split', label: 'Partial Split (2–3 locations)', fee: '~$0.20 / unit' },
              { id: 'minimal_single', label: 'Minimal Split (Single Destination)', fee: '~$0.42 / unit' },
            ].map((strat) => (
              <button
                key={strat.id}
                type="button"
                onClick={() => setInboundStrategy(strat.id as any)}
                className={`w-full p-2 rounded-lg border text-left flex items-center justify-between transition-all ${
                  inboundStrategy === strat.id
                    ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="font-medium text-xs">{strat.label}</span>
                <span className="font-mono text-[11px] font-bold text-[var(--ink)]">{strat.fee}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Size Tier
          </label>
          <select
            value={sizeTier}
            onChange={(e) => setSizeTier(e.target.value as any)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#FFC21A]"
          >
            <option value="small_standard">Small Standard (&lt; 16 oz)</option>
            <option value="large_standard_under_3lb">Large Standard (&lt; 3 lbs)</option>
            <option value="large_standard_over_3lb">Large Standard (3 to 20 lbs)</option>
            <option value="large_bulky">Large Bulky / Oversize</option>
          </select>
        </div>

        <NumberField
          id="standardFbaFee"
          label="Base FBA Fulfillment Fee"
          helperText="Standard weight/handling fee per unit"
          value={standardFbaFee}
          onChange={setStandardFbaFee}
          prefix={currencySymbol}
          step={0.25}
          min={0}
        />
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Penalty Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              Total New 2026 Amazon Fee Drag
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                className={`text-3xl sm:text-4xl font-display font-extrabold tracking-tight ${
                  outputs.totalNew2026FeesPerUnit > 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {formatCurrency(outputs.totalMonthly2026FeeDrag, currencySymbol)}/mo
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                  outputs.totalNew2026FeesPerUnit > 0
                    ? 'text-rose-700 bg-rose-500/10 border-rose-500/20'
                    : 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20'
                }`}
              >
                +{formatCurrency(outputs.totalNew2026FeesPerUnit, currencySymbol)}/unit
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Erodes <strong>{formatPercent(outputs.marginErosionPercent)}</strong> of product gross margin ({formatCurrency(outputs.annualFeeDrag, currencySymbol)}/year impact).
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
            label="Low-Inventory Fee"
            value={formatCurrency(outputs.lowInventoryFeePerUnit, currencySymbol)}
            subtext={outputs.isPenaltyExempt ? '100% Exempt' : 'Per unit penalty'}
            theme={outputs.lowInventoryFeePerUnit > 0 ? 'rose' : 'emerald'}
          />
          <KpiTile
            label="Inbound Placement"
            value={formatCurrency(outputs.inboundPlacementFeePerUnit, currencySymbol)}
            subtext={inboundStrategy === 'amazon_optimized' ? '$0 Optimized' : 'Single destination'}
            theme={outputs.inboundPlacementFeePerUnit > 0 ? 'amber' : 'emerald'}
          />
          <KpiTile
            label="Total FBA Cost"
            value={formatCurrency(outputs.totalFbaFeesPerUnit, currencySymbol)}
            subtext="Per shipped unit"
            theme="neutral"
          />
          <KpiTile
            label="Reorder Target"
            value={`${outputs.reorderTargetUnitsToExempt} Units`}
            subtext="35-day safety buffer"
            theme="emerald"
          />
        </div>
      </div>

      {/* Inventory Action Roadmap */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)] font-mono flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Penalty Elimination Strategy
        </h3>

        {outputs.isPenaltyExempt && inboundStrategy === 'amazon_optimized' ? (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Zero Penalty Status Achieved:</strong> Maintaining 28+ days of historical inventory and utilizing Amazon-Optimized split shipments completely waives all 2026 fee surcharges ($0.00/unit drag).
            </span>
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-900 space-y-1">
              <div className="font-bold">How to eliminate this {formatCurrency(outputs.totalMonthly2026FeeDrag, currencySymbol)}/month drag:</div>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-800">
                <li>
                  Inbound at least <strong>{outputs.reorderTargetUnitsToExempt} units</strong> immediately to lift days of supply above 28 days (saves {formatCurrency(outputs.monthlyLowInventoryPenalty, currencySymbol)}/mo).
                </li>
                <li>
                  Switch inbound workflow from Single Destination to <strong>Amazon-Optimized Splits (4+ locations)</strong> to waive placement fees (saves {formatCurrency(outputs.monthlyInboundPlacementCost, currencySymbol)}/mo).
                </li>
                <li>
                  Consider enrolling into <strong>Amazon AWD</strong> to automatically exempt all connected ASINs from low-inventory fees.
                </li>
              </ul>
            </div>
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
          <span className="font-bold text-[var(--ink)]">2026 Fee Drag:</span>
          <span
            className={`font-mono font-extrabold text-sm ${
              outputs.totalNew2026FeesPerUnit > 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {formatCurrency(outputs.totalMonthly2026FeeDrag, currencySymbol)}/mo
          </span>
          <span className="text-[11px] text-[var(--ink-2)]">
            (+{formatCurrency(outputs.totalNew2026FeesPerUnit, currencySymbol)}/unit)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Reorder Target: <strong>{outputs.reorderTargetUnitsToExempt} units</strong>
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
      badgeText="Official 2026 FBA Schedule"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Amazon FBA 2026 Low-Inventory & Inbound Placement Fee Rules"
          takeaways={AMAZON_FBA_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
