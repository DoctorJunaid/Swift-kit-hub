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
  calculateTemuLocalSellerMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Warehouse,
  ShoppingBag,
  TrendingUp,
  ShieldCheck,
  Check,
  Share2,
  RotateCcw,
  Sparkles,
  Layers,
  Scale,
} from 'lucide-react';

const TEMU_LOCAL_TAKEAWAYS = [
  'UK Import VAT Dynamics: In the UK, import VAT (20%) is assessed on customs value + freight + customs duty. VAT-registered businesses can reclaim this on quarterly returns.',
  'Temu Introductory Commission: Local warehouse sellers currently pay a low 2%–5% commission compared to Amazon standard 15% referral fees.',
  'Amazon Price-Match Ceiling: Temu algorithms boost impressions when local listings undercut matching Amazon Prime items by 15%–25%.',
];

interface TemuLocalSellerProfitPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface TemuPreset {
  id: string;
  name: string;
  region: 'US' | 'UK';
  sellingPrice: number;
  factoryCogs: number;
  bulkFreightPerUnit: number;
  dutyRatePercent: number;
  isUkVatRegistered: boolean;
  domesticFulfillmentCost: number;
  temuCommissionPercent: number;
  amazonPriceCeiling: number;
}

const PRESETS: TemuPreset[] = [
  {
    id: 'uk-apparel-nonvat',
    name: 'UK Apparel (Non-VAT Registered)',
    region: 'UK',
    sellingPrice: 22.00,
    factoryCogs: 5.00,
    bulkFreightPerUnit: 1.20,
    dutyRatePercent: 6.5,
    isUkVatRegistered: false,
    domesticFulfillmentCost: 3.50,
    temuCommissionPercent: 5.0,
    amazonPriceCeiling: 28.00,
  },
  {
    id: 'uk-vat-registered',
    name: 'UK VAT-Registered Seller (Reclaimable VAT)',
    region: 'UK',
    sellingPrice: 25.00,
    factoryCogs: 6.00,
    bulkFreightPerUnit: 1.50,
    dutyRatePercent: 6.5,
    isUkVatRegistered: true,
    domesticFulfillmentCost: 3.80,
    temuCommissionPercent: 5.0,
    amazonPriceCeiling: 32.00,
  },
  {
    id: 'us-electronics',
    name: 'US Electronics & Tech (US 3PL)',
    region: 'US',
    sellingPrice: 34.99,
    factoryCogs: 9.00,
    bulkFreightPerUnit: 2.00,
    dutyRatePercent: 2.6,
    isUkVatRegistered: false,
    domesticFulfillmentCost: 4.80,
    temuCommissionPercent: 5.0,
    amazonPriceCeiling: 44.99,
  },
  {
    id: 'us-home-goods',
    name: 'US Home Goods High-Volume',
    region: 'US',
    sellingPrice: 19.99,
    factoryCogs: 4.50,
    bulkFreightPerUnit: 1.20,
    dutyRatePercent: 6.0,
    isUkVatRegistered: false,
    domesticFulfillmentCost: 3.90,
    temuCommissionPercent: 5.0,
    amazonPriceCeiling: 26.99,
  },
];

export const TemuLocalSellerProfitPage: React.FC<TemuLocalSellerProfitPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('uk-apparel-nonvat');
  const [region, setRegion] = useState<'US' | 'UK'>(() => {
    const p = initialParams?.get('region');
    return p === 'US' ? 'US' : 'UK';
  });
  const [sellingPrice, setSellingPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 22) : 22.00;
  });
  const [factoryCogs, setFactoryCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 5) : 5.00;
  });
  const [bulkFreightPerUnit, setBulkFreightPerUnit] = useState<number>(() => {
    const p = initialParams?.get('freight');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 1.20) : 1.20;
  });
  const [dutyRatePercent, setDutyRatePercent] = useState<number>(() => {
    const p = initialParams?.get('duty');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 6.5) : 6.5;
  });
  const [isUkVatRegistered, setIsUkVatRegistered] = useState<boolean>(() => {
    const p = initialParams?.get('vatReg');
    return p === 'true';
  });
  const [domesticFulfillmentCost, setDomesticFulfillmentCost] = useState<number>(() => {
    const p = initialParams?.get('fulf');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 3.50) : 3.50;
  });
  const [temuCommissionPercent, setTemuCommissionPercent] = useState<number>(() => {
    const p = initialParams?.get('comm');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 5.0) : 5.0;
  });
  const [amazonPriceCeiling, setAmazonPriceCeiling] = useState<number>(() => {
    const p = initialParams?.get('amz');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 28.00) : 28.00;
  });

  const activeSym = region === 'UK' ? '£' : '$';
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('region', region);
    params.set('price', sellingPrice.toString());
    params.set('cogs', factoryCogs.toString());
    params.set('freight', bulkFreightPerUnit.toString());
    params.set('duty', dutyRatePercent.toString());
    params.set('vatReg', isUkVatRegistered.toString());
    params.set('fulf', domesticFulfillmentCost.toString());
    params.set('comm', temuCommissionPercent.toString());
    params.set('amz', amazonPriceCeiling.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [
    region,
    sellingPrice,
    factoryCogs,
    bulkFreightPerUnit,
    dutyRatePercent,
    isUkVatRegistered,
    domesticFulfillmentCost,
    temuCommissionPercent,
    amazonPriceCeiling,
  ]);

  const outputs = useMemo(() => {
    return calculateTemuLocalSellerMetrics({
      region,
      sellingPrice,
      factoryCogs,
      bulkFreightPerUnit,
      dutyRatePercent,
      isUkVatRegistered,
      domesticFulfillmentCost,
      temuCommissionPercent,
      amazonPriceCeiling,
    });
  }, [
    region,
    sellingPrice,
    factoryCogs,
    bulkFreightPerUnit,
    dutyRatePercent,
    isUkVatRegistered,
    domesticFulfillmentCost,
    temuCommissionPercent,
    amazonPriceCeiling,
  ]);

  const handleApplyPreset = (preset: TemuPreset) => {
    setActivePresetId(preset.id);
    setRegion(preset.region);
    setSellingPrice(preset.sellingPrice);
    setFactoryCogs(preset.factoryCogs);
    setBulkFreightPerUnit(preset.bulkFreightPerUnit);
    setDutyRatePercent(preset.dutyRatePercent);
    setIsUkVatRegistered(preset.isUkVatRegistered);
    setDomesticFulfillmentCost(preset.domesticFulfillmentCost);
    setTemuCommissionPercent(preset.temuCommissionPercent);
    setAmazonPriceCeiling(preset.amazonPriceCeiling);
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
            Local Warehouse &amp; Cost Parameters
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Target market, domestic fulfillment, import duties, and VAT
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
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Target Marketplace Region
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRegion('UK')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                region === 'UK'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">United Kingdom (£)</div>
              <div className="text-[11px] text-[var(--ink-2)]">HMRC VAT rules</div>
            </button>
            <button
              type="button"
              onClick={() => setRegion('US')}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                region === 'US'
                  ? 'bg-[#FFC21A]/10 border-[#FFC21A] text-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <div className="font-bold text-xs">United States ($)</div>
              <div className="text-[11px] text-[var(--ink-2)]">Domestic 3PL</div>
            </button>
          </div>
        </div>

        <NumberField
          id="sellingPrice"
          label={`Temu Listing Price (${activeSym})`}
          helperText="Customer retail price on Temu local app"
          value={sellingPrice}
          onChange={setSellingPrice}
          prefix={activeSym}
          step={0.50}
          min={0}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="factoryCogs"
          label={`Factory Unit COGS (${activeSym})`}
          helperText="FOB production cost paid to factory"
          value={factoryCogs}
          onChange={setFactoryCogs}
          prefix={activeSym}
          step={0.50}
          min={0}
        />

        <NumberField
          id="bulkFreightPerUnit"
          label={`Bulk Sea/Air Freight / Unit (${activeSym})`}
          helperText="Consolidated freight to domestic warehouse"
          value={bulkFreightPerUnit}
          onChange={setBulkFreightPerUnit}
          prefix={activeSym}
          step={0.25}
          min={0}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="dutyRatePercent"
          label="Customs Duty Rate (%)"
          helperText="Apparel ~6.5%–12%, Electronics ~0%–3%"
          value={dutyRatePercent}
          onChange={setDutyRatePercent}
          suffix="%"
          step={0.5}
          min={0}
          max={50}
        />

        <NumberField
          id="domesticFulfillmentCost"
          label={`Domestic 3PL Fulfillment (${activeSym})`}
          helperText="Local warehouse pick, pack & domestic courier"
          value={domesticFulfillmentCost}
          onChange={setDomesticFulfillmentCost}
          prefix={activeSym}
          step={0.25}
          min={0}
        />
      </div>

      {region === 'UK' && (
        <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">UK VAT Registration Status</div>
            <div className="text-[11px] text-[var(--ink-2)]">
              Registered businesses reclaim 20% import VAT as input tax
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsUkVatRegistered(!isUkVatRegistered)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              isUkVatRegistered
                ? 'bg-emerald-600 text-white'
                : 'bg-[var(--surface)] text-[var(--ink-2)] border border-[var(--line)]'
            }`}
          >
            {isUkVatRegistered ? 'VAT Registered' : 'Not Registered'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="temuCommissionPercent"
          label="Temu Commission Rate (%)"
          helperText="Introductory local warehouse rate (2%–5%)"
          value={temuCommissionPercent}
          onChange={setTemuCommissionPercent}
          suffix="%"
          step={0.5}
          min={0}
          max={30}
        />

        <NumberField
          id="amazonPriceCeiling"
          label={`Amazon Competitor Listing (${activeSym})`}
          helperText="Benchmark price to trigger algorithm preference"
          value={amazonPriceCeiling}
          onChange={setAmazonPriceCeiling}
          prefix={activeSym}
          step={1.00}
          min={0}
        />
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Margin Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold">
              Net Profit Per Unit Sold
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-display font-extrabold text-emerald-600 tracking-tight">
                {formatCurrency(outputs.netProfitPerUnit, activeSym)}
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                {formatPercent(outputs.netMarginPercent)} Net Margin
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Break-even retail floor is {formatCurrency(outputs.breakEvenPrice, activeSym)}.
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
            label="Landed Warehouse Cost"
            value={formatCurrency(outputs.landedCostToWarehouse, activeSym)}
            subtext="COGS + Freight + Duty"
            theme="neutral"
          />
          <KpiTile
            label="Temu Platform Cut"
            value={formatCurrency(outputs.temuPlatformFee, activeSym)}
            subtext={`${temuCommissionPercent}% commission`}
            theme="neutral"
          />
          <KpiTile
            label="Amazon Discount"
            value={formatCurrency(outputs.priceAdvantageDollar, activeSym)}
            subtext={`${formatPercent(outputs.priceAdvantagePercent)} under Amazon`}
            theme="emerald"
          />
          <KpiTile
            label="Break-Even Price"
            value={formatCurrency(outputs.breakEvenPrice, activeSym)}
            subtext="0% profit floor"
            theme="amber"
          />
        </div>
      </div>

      {/* Cost Waterfall Breakdown */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)] font-mono flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#FFC21A]" />
          Unit Economics Waterfall
        </h3>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Gross Retail Selling Price:</span>
            <span className="font-mono font-bold text-[var(--ink)]">{formatCurrency(sellingPrice, activeSym)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Product COGS &amp; Sea Freight:</span>
            <span className="font-mono text-rose-600">-{formatCurrency(factoryCogs + bulkFreightPerUnit, activeSym)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Customs Import Duty:</span>
            <span className="font-mono text-rose-600">-{formatCurrency(outputs.importDutyAmount, activeSym)}</span>
          </div>
          {region === 'UK' && (
            <div className="flex justify-between py-1 border-b border-[var(--line)]">
              <span className="text-[var(--ink-2)]">UK Import VAT (20% on Landed):</span>
              <span className="font-mono text-rose-600">
                {isUkVatRegistered ? '£0.00 (Reclaimed)' : `-${formatCurrency(outputs.ukVatAmount, activeSym)}`}
              </span>
            </div>
          )}
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Domestic 3PL Pick, Pack &amp; Courier:</span>
            <span className="font-mono text-rose-600">-{formatCurrency(domesticFulfillmentCost, activeSym)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Temu Commission ({temuCommissionPercent}%):</span>
            <span className="font-mono text-rose-600">-{formatCurrency(outputs.temuPlatformFee, activeSym)}</span>
          </div>
          <div className="flex justify-between pt-1 font-bold text-sm text-[var(--ink)]">
            <span>Net Creator / Merchant Profit:</span>
            <span className="font-mono text-emerald-600">{formatCurrency(outputs.netProfitPerUnit, activeSym)}</span>
          </div>
        </div>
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
          <span className="font-bold text-[var(--ink)]">Unit Net Profit:</span>
          <span className="font-mono font-extrabold text-emerald-600 text-sm">
            {formatCurrency(outputs.netProfitPerUnit, activeSym)}
          </span>
          <span className="text-[11px] text-[var(--ink-2)]">
            ({formatPercent(outputs.netMarginPercent)} margin)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Break-Even: <strong>{formatCurrency(outputs.breakEvenPrice, activeSym)}</strong>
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
      currencySymbol={activeSym}
      badgeText="Temu Local Warehouse"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Temu Local-to-Local Seller Economics, VAT & Pricing Rules"
          takeaways={TEMU_LOCAL_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={activeSym} />}
    />
  );
};
