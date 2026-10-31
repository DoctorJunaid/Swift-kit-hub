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
  calculateDeMinimisTariffMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Globe2,
  Ship,
  Plane,
  AlertTriangle,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Copy,
  Check,
  Share2,
  RotateCcw,
  Box,
  Layers,
} from 'lucide-react';

const DE_MINIMIS_TAKEAWAYS = [
  'End of Duty-Free $800 Threshold: Direct-from-China parcels under $800 now incur base HTS tariffs (12%–32% on apparel) plus Section 301 surcharges.',
  'Postal Entry Fee Drag: Couriers and postal clearance services levy $2.00–$8.00 per-parcel processing surcharges on informal entries.',
  'Bulk Ocean Arbitrage: Consolidating inventory into ocean sea freight to a US 3PL lowers freight to ~$1.20/unit, saving $2.50–$6.00 per unit over air dropshipping.',
];

interface DeMinimisTariffCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ScenarioPreset {
  id: string;
  name: string;
  category: string;
  factoryCogs: number;
  airShippingCost: number;
  baseHtsDutyPercent: number;
  section301DutyPercent: number;
  postalEntryFee: number;
  retailPrice: number;
  oceanFreightPerUnit: number;
  domestic3plFulfillment: number;
}

const PRESETS: ScenarioPreset[] = [
  {
    id: 'apparel-fashion',
    name: 'Fast Fashion & Apparel (16.5% HTS)',
    category: 'Apparel',
    factoryCogs: 15.00,
    airShippingCost: 6.50,
    baseHtsDutyPercent: 16.5,
    section301DutyPercent: 7.5,
    postalEntryFee: 3.00,
    retailPrice: 45.00,
    oceanFreightPerUnit: 1.20,
    domestic3plFulfillment: 5.50,
  },
  {
    id: 'consumer-electronics',
    name: 'Consumer Electronics & Gadgets',
    category: 'Electronics',
    factoryCogs: 28.00,
    airShippingCost: 8.00,
    baseHtsDutyPercent: 2.6,
    section301DutyPercent: 7.5,
    postalEntryFee: 3.50,
    retailPrice: 79.00,
    oceanFreightPerUnit: 1.50,
    domestic3plFulfillment: 6.00,
  },
  {
    id: 'home-kitchen',
    name: 'Home Goods & Kitchenware (25% List 3)',
    category: 'Home & Kitchen',
    factoryCogs: 12.00,
    airShippingCost: 9.00,
    baseHtsDutyPercent: 6.0,
    section301DutyPercent: 25.0,
    postalEntryFee: 3.00,
    retailPrice: 39.99,
    oceanFreightPerUnit: 1.80,
    domestic3plFulfillment: 5.50,
  },
  {
    id: 'footwear',
    name: 'Footwear & Athletic Shoes',
    category: 'Footwear',
    factoryCogs: 22.00,
    airShippingCost: 11.00,
    baseHtsDutyPercent: 20.0,
    section301DutyPercent: 7.5,
    postalEntryFee: 4.00,
    retailPrice: 69.00,
    oceanFreightPerUnit: 2.00,
    domestic3plFulfillment: 6.50,
  },
];

export const DeMinimisTariffCalculatorPage: React.FC<DeMinimisTariffCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Read state from URL search params on mount
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('apparel-fashion');
  const [factoryCogs, setFactoryCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 15.00;
  });
  const [airShippingCost, setAirShippingCost] = useState<number>(() => {
    const p = initialParams?.get('air');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 6.50;
  });
  const [baseHtsDutyPercent, setBaseHtsDutyPercent] = useState<number>(() => {
    const p = initialParams?.get('hts');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 16.5;
  });
  const [section301DutyPercent, setSection301DutyPercent] = useState<number>(() => {
    const p = initialParams?.get('s301');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 7.5;
  });
  const [postalEntryFee, setPostalEntryFee] = useState<number>(() => {
    const p = initialParams?.get('postal');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 3.00;
  });
  const [retailPrice, setRetailPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 45.00;
  });
  const [oceanFreightPerUnit, setOceanFreightPerUnit] = useState<number>(() => {
    const p = initialParams?.get('ocean');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 1.20;
  });
  const [domestic3plFulfillment, setDomestic3plFulfillment] = useState<number>(() => {
    const p = initialParams?.get('fba3pl');
    return p !== null ? Math.max(0, parseFloat(p) || 0) : 5.50;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  // Sync state to URL search parameters for stateless permalinks
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('cogs', factoryCogs.toString());
    params.set('air', airShippingCost.toString());
    params.set('hts', baseHtsDutyPercent.toString());
    params.set('s301', section301DutyPercent.toString());
    params.set('postal', postalEntryFee.toString());
    params.set('price', retailPrice.toString());
    params.set('ocean', oceanFreightPerUnit.toString());
    params.set('fba3pl', domestic3plFulfillment.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [
    factoryCogs,
    airShippingCost,
    baseHtsDutyPercent,
    section301DutyPercent,
    postalEntryFee,
    retailPrice,
    oceanFreightPerUnit,
    domestic3plFulfillment,
  ]);

  const outputs = useMemo(() => {
    return calculateDeMinimisTariffMetrics({
      factoryCogs,
      airShippingCost,
      baseHtsDutyPercent,
      section301DutyPercent,
      postalEntryFee,
      retailPrice,
      oceanFreightPerUnit,
      domestic3plFulfillment,
    });
  }, [
    factoryCogs,
    airShippingCost,
    baseHtsDutyPercent,
    section301DutyPercent,
    postalEntryFee,
    retailPrice,
    oceanFreightPerUnit,
    domestic3plFulfillment,
  ]);

  const handleApplyPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    setFactoryCogs(preset.factoryCogs);
    setAirShippingCost(preset.airShippingCost);
    setBaseHtsDutyPercent(preset.baseHtsDutyPercent);
    setSection301DutyPercent(preset.section301DutyPercent);
    setPostalEntryFee(preset.postalEntryFee);
    setRetailPrice(preset.retailPrice);
    setOceanFreightPerUnit(preset.oceanFreightPerUnit);
    setDomestic3plFulfillment(preset.domestic3plFulfillment);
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
            Import Valuation &amp; Tariff Parameters
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            US Customs FOB valuation &amp; Section 301 trade rates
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
          id="factoryCogs"
          label="Factory Wholesale COGS (FOB)"
          helperText="Ex-factory unit cost paid to supplier (customs valuation)"
          value={factoryCogs}
          onChange={setFactoryCogs}
          prefix={currencySymbol}
          step={0.50}
          min={0}
        />

        <NumberField
          id="airShippingCost"
          label="Direct Air Express Shipping"
          helperText="Single-parcel air courier cost from China to US door"
          value={airShippingCost}
          onChange={setAirShippingCost}
          prefix={currencySymbol}
          step={0.25}
          min={0}
        />
      </div>

      {/* Duty Rates Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <NumberField
            id="baseHtsDutyPercent"
            label="Base HTS Duty Rate (%)"
            helperText="Standard MFN category tariff rate"
            value={baseHtsDutyPercent}
            onChange={setBaseHtsDutyPercent}
            suffix="%"
            step={0.5}
            min={0}
            max={100}
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[
              { label: 'Apparel 16.5%', val: 16.5 },
              { label: 'Footwear 20%', val: 20 },
              { label: 'Electronics 2.6%', val: 2.6 },
              { label: 'Kitchen 6%', val: 6 },
            ].map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => setBaseHtsDutyPercent(tag.val)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                  baseHtsDutyPercent === tag.val
                    ? 'bg-[#FFC21A]/20 border-[#FFC21A] text-[var(--ink)] font-bold'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <NumberField
            id="section301DutyPercent"
            label="Section 301 China Tariff (%)"
            helperText="Trade remedy tariff on China goods (7.5% or 25%)"
            value={section301DutyPercent}
            onChange={setSection301DutyPercent}
            suffix="%"
            step={0.5}
            min={0}
            max={50}
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[
              { label: 'List 4A (7.5%)', val: 7.5 },
              { label: 'List 1-3 (25%)', val: 25.0 },
              { label: 'Non-China (0%)', val: 0 },
            ].map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => setSection301DutyPercent(tag.val)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                  section301DutyPercent === tag.val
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="postalEntryFee"
          label="Postal / Informal Entry Handling"
          helperText="Courier customs clearance surcharge per parcel ($2–$8)"
          value={postalEntryFee}
          onChange={setPostalEntryFee}
          prefix={currencySymbol}
          step={0.50}
          min={0}
        />

        <NumberField
          id="retailPrice"
          label="Target Retail Selling Price"
          helperText="Customer price charged in USD"
          value={retailPrice}
          onChange={setRetailPrice}
          prefix={currencySymbol}
          step={1.00}
          min={0}
        />
      </div>

      {/* Domestic 3PL Bulk Alternative Accordion/Inputs */}
      <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-3">
        <div className="flex items-center gap-2">
          <Ship className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-[var(--ink)]">
            Domestic 3PL Bulk Alternative (Ocean Freight Benchmark)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberField
            id="oceanFreightPerUnit"
            label="Bulk Ocean Freight / Unit"
            helperText="Sea container cost amortized per unit ($1–$2)"
            value={oceanFreightPerUnit}
            onChange={setOceanFreightPerUnit}
            prefix={currencySymbol}
            step={0.10}
            min={0}
          />
          <NumberField
            id="domestic3plFulfillment"
            label="US 3PL Pick, Pack &amp; Ship"
            helperText="Local domestic courier & warehouse fee ($4–$7)"
            value={domestic3plFulfillment}
            onChange={setDomestic3plFulfillment}
            prefix={currencySymbol}
            step={0.25}
            min={0}
          />
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Landed Cost Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold">
              Post-2026 Direct Air Landed Cost
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-display font-extrabold text-[var(--ink)] tracking-tight">
                {formatCurrency(outputs.totalLandedCostAir, currencySymbol)}
              </span>
              <span className="text-xs font-bold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                +{formatCurrency(outputs.dutyCostIncreaseDollar, currencySymbol)} (+{formatPercent(outputs.dutyCostIncreasePercent)})
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Was {formatCurrency(outputs.pre2026LandedCostAir, currencySymbol)} under former $800 duty-free de minimis exemption.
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

        {/* Detailed KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--line)]">
          <KpiTile
            label="Total Tariff & Duties"
            value={formatCurrency(outputs.totalTariffDuty, currencySymbol)}
            subtext={`${formatPercent(outputs.effectiveDutyRatePercent)} on COGS`}
            theme="neutral"
          />
          <KpiTile
            label="Postal Handling Fee"
            value={formatCurrency(outputs.postalEntryFee, currencySymbol)}
            subtext="Per parcel clearance"
            theme="neutral"
          />
          <KpiTile
            label="Net Profit (Air)"
            value={formatCurrency(outputs.airNetProfit, currencySymbol)}
            subtext={`${formatPercent(outputs.airNetMarginPercent)} margin`}
            theme={outputs.airNetProfit > 0 ? 'emerald' : 'rose'}
          />
          <KpiTile
            label="Break-Even Price"
            value={formatCurrency(outputs.breakEvenRetailPriceAir, currencySymbol)}
            subtext="0% profit threshold"
            theme="amber"
          />
        </div>
      </div>

      {/* Showdown: Direct Air vs Local 3PL Bulk */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)] font-mono flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#FFC21A]" />
            Direct Air vs. Local 3PL Bulk Economics
          </h3>
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
              outputs.recommendedFulfillmentStrategy === 'local-3pl'
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
            }`}
          >
            {outputs.recommendedFulfillmentStrategy === 'local-3pl'
              ? 'Recommendation: Local 3PL Ocean'
              : 'Recommendation: Direct Air Dropship'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] space-y-2">
            <div className="flex items-center justify-between font-bold text-[var(--ink)]">
              <span className="flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-blue-500" />
                Direct Air Dropship
              </span>
              <span>{formatCurrency(outputs.totalLandedCostAir, currencySymbol)}</span>
            </div>
            <div className="space-y-1 text-[11px] text-[var(--ink-2)]">
              <div className="flex justify-between">
                <span>Product COGS:</span>
                <span>{formatCurrency(factoryCogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Air Freight:</span>
                <span>{formatCurrency(airShippingCost, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Customs Duties:</span>
                <span>{formatCurrency(outputs.totalTariffDuty, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Postal Entry Fee:</span>
                <span>{formatCurrency(postalEntryFee, currencySymbol)}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] space-y-2">
            <div className="flex items-center justify-between font-bold text-[var(--ink)]">
              <span className="flex items-center gap-1.5">
                <Ship className="w-3.5 h-3.5 text-emerald-500" />
                Domestic US 3PL Bulk
              </span>
              <span>{formatCurrency(outputs.bulkTotalLandedCost, currencySymbol)}</span>
            </div>
            <div className="space-y-1 text-[11px] text-[var(--ink-2)]">
              <div className="flex justify-between">
                <span>Product COGS:</span>
                <span>{formatCurrency(factoryCogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Bulk Sea Freight:</span>
                <span>{formatCurrency(oceanFreightPerUnit, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Customs Duties:</span>
                <span>{formatCurrency(outputs.bulkCustomsDuty, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>US 3PL Fulfillment:</span>
                <span>{formatCurrency(domestic3plFulfillment, currencySymbol)}</span>
              </div>
            </div>
          </div>
        </div>

        {outputs.costSavingsPerUnit3pl > 0 ? (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Switching to US 3PL ocean freight saves {formatCurrency(outputs.costSavingsPerUnit3pl, currencySymbol)} per unit</strong>{' '}
              ({formatPercent((outputs.costSavingsPerUnit3pl / outputs.totalLandedCostAir) * 100)} unit cost reduction), adding{' '}
              {formatCurrency(outputs.costSavingsPerUnit3pl * 1000, currencySymbol)} in cash profit per 1,000 orders.
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-800 text-xs flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Direct air freight currently remains competitive for this low-weight SKU. Local 3PL warehousing incurs higher pick-and-pack overhead.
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
          <span className="font-bold text-[var(--ink)]">Landed Air Cost:</span>
          <span className="font-mono font-extrabold text-[var(--ink)] text-sm">
            {formatCurrency(outputs.totalLandedCostAir, currencySymbol)}
          </span>
          <span className="text-[11px] text-rose-600 font-semibold">
            (+{formatCurrency(outputs.dutyCostIncreaseDollar, currencySymbol)})
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Net Margin: <strong>{formatPercent(outputs.airNetMarginPercent)}</strong>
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
      badgeText="2026 Tariff Updates"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Understanding 2026 US De Minimis & Section 301 Tariff Landed Costs"
          takeaways={DE_MINIMIS_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
