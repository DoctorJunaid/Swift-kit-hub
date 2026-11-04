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
  round2,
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
  Flag,
  Sparkles,
} from 'lucide-react';

const DE_MINIMIS_TAKEAWAYS = [
  'End of Duty-Free $800 Threshold: Direct-from-China parcels under $800 now incur base HTS tariffs (12%–32% on apparel) plus Section 301 surcharges.',
  'Country of Origin Diversification: Sourcing from Vietnam, Mexico, or India avoids Section 301 tariffs, instantly saving 7.5%–25% on landed duties.',
  'Postal vs. Formal Entry Drag: Couriers levy $2.77–$5.00 per-parcel informal clearance fees, while commercial formal entries require Merchandise Processing Fees (MPF).',
  'Bulk Ocean Arbitrage: Consolidating inventory into ocean sea freight to a US 3PL lowers freight to ~$1.20/unit, saving $2.50–$6.00 per unit over air dropshipping.',
];

interface DeMinimisTariffCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
  initialPreset?: Record<string, any>;
}

interface HtsCommodity {
  code: string;
  name: string;
  chapter: string;
  baseHtsDuty: number;
  section301Duty: number;
  additional2026Duty: number;
  typicalAirFreight: number;
}

const HTS_DATABASE: HtsCommodity[] = [
  {
    code: '8517.62 / 8504.40',
    name: 'Consumer Electronics & Chargers (Ch 85)',
    chapter: 'Electronics',
    baseHtsDuty: 0.0,
    section301Duty: 7.5,
    additional2026Duty: 12.5,
    typicalAirFreight: 7.50,
  },
  {
    code: '8471.30',
    name: 'Laptops, Tablets & Keyboards (Ch 84)',
    chapter: 'Electronics',
    baseHtsDuty: 0.0,
    section301Duty: 0.0,
    additional2026Duty: 0.0,
    typicalAirFreight: 12.00,
  },
  {
    code: '6109.10',
    name: 'Knitted Cotton T-Shirts & Polos (Ch 61)',
    chapter: 'Apparel',
    baseHtsDuty: 16.5,
    section301Duty: 7.5,
    additional2026Duty: 12.5,
    typicalAirFreight: 5.50,
  },
  {
    code: '6204.62',
    name: 'Woven Trousers, Dresses & Jackets (Ch 62)',
    chapter: 'Apparel',
    baseHtsDuty: 16.0,
    section301Duty: 7.5,
    additional2026Duty: 12.5,
    typicalAirFreight: 6.50,
  },
  {
    code: '3924.10',
    name: 'Plastics & Silicone Kitchenware (Ch 39)',
    chapter: 'Plastics',
    baseHtsDuty: 3.4,
    section301Duty: 25.0,
    additional2026Duty: 12.5,
    typicalAirFreight: 8.00,
  },
  {
    code: '9506.91',
    name: 'Gym Gear, Fitness Bands & Toys (Ch 95)',
    chapter: 'Toys & Sports',
    baseHtsDuty: 4.0,
    section301Duty: 7.5,
    additional2026Duty: 12.5,
    typicalAirFreight: 6.00,
  },
  {
    code: '6404.11',
    name: 'Footwear & Athletic Sneakers (Ch 64)',
    chapter: 'Footwear',
    baseHtsDuty: 20.0,
    section301Duty: 7.5,
    additional2026Duty: 12.5,
    typicalAirFreight: 10.50,
  },
  {
    code: '9405.42',
    name: 'LED Lamps & Studio Ring Lights (Ch 94)',
    chapter: 'Lighting',
    baseHtsDuty: 3.9,
    section301Duty: 25.0,
    additional2026Duty: 12.5,
    typicalAirFreight: 9.00,
  },
];

type OriginCountry = 'CN' | 'VN' | 'MX' | 'IN';

export const DeMinimisTariffCalculatorPage: React.FC<DeMinimisTariffCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
  initialPreset,
}) => {
  // Read state from URL search params on mount
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [originCountry, setOriginCountry] = useState<OriginCountry>(() => {
    const o = initialParams?.get('origin') || initialPreset?.originCountry;
    return (o === 'VN' || o === 'MX' || o === 'IN') ? o : 'CN';
  });

  const [selectedHtsCode, setSelectedHtsCode] = useState<string>(() => {
    return initialPreset?.htsCode || '8517.62 / 8504.40';
  });

  const [factoryCogs, setFactoryCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    if (typeof p === 'string') return Math.max(0, parseFloat(p) || 0);
    if (initialPreset?.factoryCogs !== undefined) return initialPreset.factoryCogs;
    return 18.00;
  });

  const [airShippingCost, setAirShippingCost] = useState<number>(() => {
    const p = initialParams?.get('air');
    if (typeof p === 'string') return Math.max(0, parseFloat(p) || 0);
    if (initialPreset?.airShippingCost !== undefined) return initialPreset.airShippingCost;
    return 7.50;
  });

  const [baseHtsDutyPercent, setBaseHtsDutyPercent] = useState<number>(() => {
    const p = initialParams?.get('hts');
    if (typeof p === 'string') return Math.max(0, parseFloat(p) || 0);
    if (initialPreset?.baseHtsDutyPercent !== undefined) return initialPreset.baseHtsDutyPercent;
    return 0.0;
  });

  const [section301DutyPercent, setSection301DutyPercent] = useState<number>(() => {
    const p = initialParams?.get('s301');
    if (typeof p === 'string') return Math.max(0, parseFloat(p) || 0);
    if (initialPreset?.section301DutyPercent !== undefined) return initialPreset.section301DutyPercent;
    return 7.5;
  });

  const [additional2026TariffPercent, setAdditional2026TariffPercent] = useState<number>(() => {
    if (initialPreset?.additional2026TariffPercent !== undefined) return initialPreset.additional2026TariffPercent;
    return 12.5;
  });

  const [entryFeeMode, setEntryFeeMode] = useState<'informal' | 'formal'>(() => {
    if (initialPreset?.entryFeeMode === 'formal' || initialPreset?.entryFeeMode === 'informal') return initialPreset.entryFeeMode;
    return 'informal';
  });
  const [postalEntryFee, setPostalEntryFee] = useState<number>(() => {
    const p = initialParams?.get('postal');
    if (typeof p === 'string') return Math.max(0, parseFloat(p) || 0);
    if (initialPreset?.postalEntryFee !== undefined) return initialPreset.postalEntryFee;
    return 2.77;
  });

  const [retailPrice, setRetailPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    if (typeof p === 'string') return Math.max(0, parseFloat(p) || 0);
    if (initialPreset?.retailPrice !== undefined) return initialPreset.retailPrice;
    return 55.00;
  });

  const [oceanFreightPerUnit, setOceanFreightPerUnit] = useState<number>(() => {
    const p = initialParams?.get('ocean');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 1.20;
  });

  const [domestic3plFulfillment, setDomestic3plFulfillment] = useState<number>(() => {
    const p = initialParams?.get('fba3pl');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 5.50;
  });

  const [enableEuCustomsReform, setEnableEuCustomsReform] = useState<boolean>(false);
  const [euVatRatePercent, setEuVatRatePercent] = useState<number>(20.0);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  // Handle HTS preset selection
  const handleSelectHts = (item: HtsCommodity) => {
    setSelectedHtsCode(item.code);
    setBaseHtsDutyPercent(item.baseHtsDuty);
    if (originCountry === 'CN') {
      setSection301DutyPercent(item.section301Duty);
      setAdditional2026TariffPercent(item.additional2026Duty);
    } else {
      setSection301DutyPercent(0);
      setAdditional2026TariffPercent(0);
    }
    setAirShippingCost(item.typicalAirFreight);
  };

  // Switch Country of Origin
  const handleOriginChange = (country: OriginCountry) => {
    setOriginCountry(country);
    if (country === 'CN') {
      const match = HTS_DATABASE.find((h) => h.code === selectedHtsCode);
      setSection301DutyPercent(match ? match.section301Duty : 7.5);
      setAdditional2026TariffPercent(match ? match.additional2026Duty : 12.5);
    } else if (country === 'MX') {
      // USMCA duty-free
      setBaseHtsDutyPercent(0);
      setSection301DutyPercent(0);
      setAdditional2026TariffPercent(0);
    } else {
      // Vietnam or India: MFN only, 0% Section 301
      setSection301DutyPercent(0);
      setAdditional2026TariffPercent(0);
      const match = HTS_DATABASE.find((h) => h.code === selectedHtsCode);
      if (match) setBaseHtsDutyPercent(match.baseHtsDuty);
    }
  };

  // Sync state to URL search parameters for stateless permalinks
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('origin', originCountry);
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
    originCountry,
    factoryCogs,
    airShippingCost,
    baseHtsDutyPercent,
    section301DutyPercent,
    postalEntryFee,
    retailPrice,
    oceanFreightPerUnit,
    domestic3plFulfillment,
  ]);

  // Compute 2026 landed economics
  const totalTariffRatePercent = useMemo(() => {
    return round2(baseHtsDutyPercent + section301DutyPercent + additional2026TariffPercent);
  }, [baseHtsDutyPercent, section301DutyPercent, additional2026TariffPercent]);

  const effectiveEntryFee = useMemo(() => {
    if (entryFeeMode === 'formal') {
      // Formal Entry: 0.3464% Merchandise Processing Fee (min $34.58) + $5 broker filing fee
      const mpf = Math.max(34.58, round2(factoryCogs * 0.003464));
      return round2(mpf + 5.00);
    }
    return postalEntryFee;
  }, [entryFeeMode, postalEntryFee, factoryCogs]);

  const euDutyFee = useMemo(() => {
    if (!enableEuCustomsReform) return 0;
    // EU July 2026 reform: €3.00 flat duty per category + IOSS destination VAT
    const flatDuty = 3.25; // ~$3.25 USD (€3.00)
    const vat = round2((factoryCogs + airShippingCost + flatDuty) * (euVatRatePercent / 100));
    return round2(flatDuty + vat);
  }, [enableEuCustomsReform, factoryCogs, airShippingCost, euVatRatePercent]);

  const totalTariffDollar = useMemo(() => {
    return round2(factoryCogs * (totalTariffRatePercent / 100));
  }, [factoryCogs, totalTariffRatePercent]);

  const post2026AirLandedCost = useMemo(() => {
    return round2(factoryCogs + airShippingCost + totalTariffDollar + effectiveEntryFee + euDutyFee);
  }, [factoryCogs, airShippingCost, totalTariffDollar, effectiveEntryFee, euDutyFee]);

  const pre2026DutyFreeLandedCost = useMemo(() => {
    return round2(factoryCogs + airShippingCost);
  }, [factoryCogs, airShippingCost]);

  const landedCostIncreaseDollar = useMemo(() => {
    return round2(post2026AirLandedCost - pre2026DutyFreeLandedCost);
  }, [post2026AirLandedCost, pre2026DutyFreeLandedCost]);

  const landedCostIncreasePercent = useMemo(() => {
    return pre2026DutyFreeLandedCost > 0
      ? round2((landedCostIncreaseDollar / pre2026DutyFreeLandedCost) * 100)
      : 0;
  }, [landedCostIncreaseDollar, pre2026DutyFreeLandedCost]);

  // Margin Erosion Analysis
  const oldNetProfit = useMemo(() => round2(retailPrice - pre2026DutyFreeLandedCost), [retailPrice, pre2026DutyFreeLandedCost]);
  const oldNetMarginPercent = useMemo(() => (retailPrice > 0 ? round2((oldNetProfit / retailPrice) * 100) : 0), [oldNetProfit, retailPrice]);

  const newNetProfit = useMemo(() => round2(retailPrice - post2026AirLandedCost), [retailPrice, post2026AirLandedCost]);
  const newNetMarginPercent = useMemo(() => (retailPrice > 0 ? round2((newNetProfit / retailPrice) * 100) : 0), [newNetProfit, retailPrice]);
  const marginErosionPercent = useMemo(() => round2(oldNetMarginPercent - newNetMarginPercent), [oldNetMarginPercent, newNetMarginPercent]);

  // Required Retail Price to Maintain Original Gross Margin %
  const requiredRetailPrice = useMemo(() => {
    const targetMarginRatio = oldNetMarginPercent / 100;
    if (targetMarginRatio >= 1) return post2026AirLandedCost * 2;
    return round2(post2026AirLandedCost / (1 - targetMarginRatio));
  }, [oldNetMarginPercent, post2026AirLandedCost]);

  const requiredPriceHikeDollar = useMemo(() => {
    return round2(Math.max(0, requiredRetailPrice - retailPrice));
  }, [requiredRetailPrice, retailPrice]);

  // Domestic 3PL Bulk Ocean Alternative
  const bulkCustomsDuty = totalTariffDollar;
  const bulkTotalLandedCost = useMemo(() => {
    return round2(factoryCogs + oceanFreightPerUnit + bulkCustomsDuty + domestic3plFulfillment);
  }, [factoryCogs, oceanFreightPerUnit, bulkCustomsDuty, domestic3plFulfillment]);

  const oceanSavingsPerUnit = useMemo(() => {
    return round2(post2026AirLandedCost - bulkTotalLandedCost);
  }, [post2026AirLandedCost, bulkTotalLandedCost]);

  const handleReset = () => {
    setOriginCountry('CN');
    handleSelectHts(HTS_DATABASE[0]);
    setFactoryCogs(18.00);
    setAirShippingCost(7.50);
    setPostalEntryFee(2.77);
    setRetailPrice(55.00);
    setOceanFreightPerUnit(1.20);
    setDomestic3plFulfillment(5.50);
    setEnableEuCustomsReform(false);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const presetRow = (
    <div className="space-y-2.5 pb-3 border-b border-[var(--line)]">
      {/* Origin Country Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-bold whitespace-nowrap mr-1 flex items-center gap-1">
          <Flag className="w-3.5 h-3.5 text-amber-500" />
          Country of Origin:
        </span>
        {[
          { code: 'CN' as OriginCountry, label: 'China (CN) • S301 + 2026 Tariffs' },
          { code: 'VN' as OriginCountry, label: 'Vietnam (VN) • 0% S301' },
          { code: 'MX' as OriginCountry, label: 'Mexico (MX) • USMCA Duty-Free' },
          { code: 'IN' as OriginCountry, label: 'India (IN) • Standard MFN' },
        ].map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => handleOriginChange(c.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              originCountry === c.code
                ? 'bg-slate-900 text-white shadow-2xs font-bold'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Commodity Quick Selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold whitespace-nowrap mr-1">
          HTS Chapters:
        </span>
        {HTS_DATABASE.map((item) => {
          const isSelected = selectedHtsCode === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => handleSelectHts(item)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h2 className="text-sm font-bold font-display text-[var(--ink)]">
            2026 Customs Valuation &amp; Tariff Stack
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            FOB factory value, HTS duty rates &amp; post-de minimis entry fees
          </p>
        </div>
        <button
          onClick={handleReset}
          className="text-xs font-mono text-[var(--ink-3)] hover:text-[var(--ink)] flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <NumberField
          id="factoryCogs"
          label="Factory Wholesale COGS (FOB)"
          helpText="Ex-factory unit cost paid to manufacturer (customs base)"
          value={factoryCogs}
          onChange={setFactoryCogs}
          prefix={currencySymbol}
          step={0.50}
          min={0}
        />

        <NumberField
          id="airShippingCost"
          label="Direct Air Express Shipping"
          helpText="Single-parcel air courier cost (YunExpress/DHL/ePacket)"
          value={airShippingCost}
          onChange={setAirShippingCost}
          prefix={currencySymbol}
          step={0.25}
          min={0}
        />
      </div>

      {/* Duty Rates Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NumberField
          id="baseHtsDutyPercent"
          label="Base HTS Duty (%)"
          helpText="Standard MFN category tariff"
          value={baseHtsDutyPercent}
          onChange={setBaseHtsDutyPercent}
          suffix="%"
          step={0.5}
          min={0}
          max={100}
        />

        <NumberField
          id="section301DutyPercent"
          label="Section 301 Duty (%)"
          helpText="China trade remedy surcharge (7.5%–25%)"
          value={section301DutyPercent}
          onChange={setSection301DutyPercent}
          suffix="%"
          step={0.5}
          min={0}
          max={50}
        />

        <NumberField
          id="additional2026TariffPercent"
          label="2026 New Tariff Layer (%)"
          helpText="HTS 9903.05.31 / IEEPA trade adjustment"
          value={additional2026TariffPercent}
          onChange={setAdditional2026TariffPercent}
          suffix="%"
          step={0.5}
          min={0}
          max={50}
        />
      </div>

      {/* Entry Fee Mode & Retail Price */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            CBP Entry Fee Protocol
          </label>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <button
              type="button"
              onClick={() => setEntryFeeMode('informal')}
              className={`p-2 rounded-lg text-xs font-semibold border text-center transition-all cursor-pointer ${
                entryFeeMode === 'informal'
                  ? 'bg-amber-100 border-amber-400 text-amber-950 font-bold'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Informal ($2.77 Postal)
            </button>
            <button
              type="button"
              onClick={() => setEntryFeeMode('formal')}
              className={`p-2 rounded-lg text-xs font-semibold border text-center transition-all cursor-pointer ${
                entryFeeMode === 'formal'
                  ? 'bg-amber-100 border-amber-400 text-amber-950 font-bold'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Formal (MPF + Broker)
            </button>
          </div>
          <span className="text-[11px] text-slate-400 block">
            {entryFeeMode === 'informal'
              ? 'Automated postal clearance fee levied per inbound direct parcel.'
              : 'Merchandise Processing Fee (0.3464% min $34.58) + $5 entry filing.'}
          </span>
        </div>

        <NumberField
          id="retailPrice"
          label="Customer Retail Selling Price"
          helpText="Selling price charged to end consumer on store"
          value={retailPrice}
          onChange={setRetailPrice}
          prefix={currencySymbol}
          step={1.00}
          min={0}
        />
      </div>

      {/* EU Customs Reform Toggle */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={enableEuCustomsReform}
            onChange={(e) => setEnableEuCustomsReform(e.target.checked)}
            className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
          />
          <span className="text-xs font-bold text-slate-800">
            Apply EU July 2026 Low-Value Reform (€3.00 Duty + Destination IOSS VAT)
          </span>
        </label>
        {enableEuCustomsReform && (
          <div className="pt-2 border-t border-slate-200/80 flex items-center gap-3">
            <span className="text-xs text-slate-600">Destination EU VAT Rate:</span>
            <input
              type="number"
              value={euVatRatePercent}
              onChange={(e) => setEuVatRatePercent(parseFloat(e.target.value) || 0)}
              className="w-20 px-2 py-1 rounded bg-white border border-slate-300 font-mono text-xs"
            />
            <span className="text-xs text-slate-400 font-mono">% (Germany 19%, France 20%, Sweden 25%)</span>
          </div>
        )}
      </div>

      {/* Domestic 3PL Bulk Alternative */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <div className="flex items-center gap-2">
          <Ship className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-slate-900">
            US 3PL Ocean Freight Benchmark (Local Warehouse Arbitrage)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberField
            id="oceanFreightPerUnit"
            label="Bulk Sea Freight / Unit"
            helpText="Consolidated container ocean shipping ($1–$2/unit)"
            value={oceanFreightPerUnit}
            onChange={setOceanFreightPerUnit}
            prefix={currencySymbol}
            step={0.10}
            min={0}
          />
          <NumberField
            id="domestic3plFulfillment"
            label="Domestic 3PL Pick &amp; Pack"
            helpText="US warehouse pick, pack & domestic carrier label ($4–$7)"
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
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              2026 Total Direct Landed Cost ({originCountry})
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tracking-tight">
                {formatCurrency(post2026AirLandedCost, currencySymbol)}
              </span>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                +{formatCurrency(landedCostIncreaseDollar, currencySymbol)} (+{formatPercent(landedCostIncreasePercent)})
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Pre-2026 duty-free baseline was {formatCurrency(pre2026DutyFreeLandedCost, currencySymbol)} under Section 321 de minimis.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="p-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors flex items-center gap-1.5 text-xs font-mono cursor-pointer"
            title="Copy scenario permalink"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        {/* Detailed KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-200">
          <KpiTile
            label="Tariff & Duties"
            value={formatCurrency(totalTariffDollar, currencySymbol)}
            subtext={`${formatPercent(totalTariffRatePercent)} on COGS`}
          />
          <KpiTile
            label="Entry Processing"
            value={formatCurrency(effectiveEntryFee, currencySymbol)}
            subtext={entryFeeMode === 'informal' ? 'Postal per parcel' : 'Commercial MPF'}
          />
          <KpiTile
            label="2026 Net Profit"
            value={formatCurrency(newNetProfit, currencySymbol)}
            subtext={`${formatPercent(newNetMarginPercent)} margin`}
            trend={newNetProfit > 0 ? 'positive' : 'negative'}
          />
          <KpiTile
            label="Required Price Hike"
            value={`+${formatCurrency(requiredPriceHikeDollar, currencySymbol)}`}
            subtext={`Target MSRP ${formatCurrency(requiredRetailPrice, currencySymbol)}`}
          />
        </div>
      </div>

      {/* Margin Impact Comparison Card */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono flex items-center gap-1.5">
          <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
          Side-by-Side Margin Erosion Audit
        </h3>

        <div className="grid grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Pre-2026 Duty-Free Margin</span>
            <div className="text-lg font-bold text-slate-800">{formatPercent(oldNetMarginPercent)}</div>
            <div className="text-[11px] text-slate-500">{formatCurrency(oldNetProfit, currencySymbol)} net cash / order</div>
          </div>

          <div className="p-3 rounded-lg bg-rose-50/60 border border-rose-200 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-rose-700 block">2026 Post-Tariff Margin</span>
            <div className="text-lg font-bold text-rose-900">{formatPercent(newNetMarginPercent)}</div>
            <div className="text-[11px] text-rose-700">Erosion: -{formatPercent(marginErosionPercent)} margin pts</div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          To preserve your original {formatPercent(oldNetMarginPercent)} net margin, raise your retail selling price from{' '}
          <strong>{formatCurrency(retailPrice, currencySymbol)}</strong> to{' '}
          <strong className="text-emerald-700">{formatCurrency(requiredRetailPrice, currencySymbol)}</strong>.
        </p>
      </div>

      {/* Direct Air vs Local 3PL Bulk Showdown */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            Air Dropship vs. Ocean 3PL Arbitrage
          </h3>
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
              oceanSavingsPerUnit > 0
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}
          >
            {oceanSavingsPerUnit > 0 ? 'Recommend: US 3PL Ocean' : 'Recommend: Direct Air'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-blue-500" />
                Direct Air Dropship
              </span>
              <span>{formatCurrency(post2026AirLandedCost, currencySymbol)}</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Product COGS:</span>
                <span>{formatCurrency(factoryCogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Air Freight:</span>
                <span>{formatCurrency(airShippingCost, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tariffs &amp; Duties:</span>
                <span>{formatCurrency(totalTariffDollar, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Entry Processing:</span>
                <span>{formatCurrency(effectiveEntryFee, currencySymbol)}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="flex items-center gap-1.5">
                <Ship className="w-3.5 h-3.5 text-emerald-500" />
                Domestic US 3PL Bulk
              </span>
              <span>{formatCurrency(bulkTotalLandedCost, currencySymbol)}</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Product COGS:</span>
                <span>{formatCurrency(factoryCogs, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Sea Freight:</span>
                <span>{formatCurrency(oceanFreightPerUnit, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>Customs Duties:</span>
                <span>{formatCurrency(bulkCustomsDuty, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>US 3PL Pick/Pack:</span>
                <span>{formatCurrency(domestic3plFulfillment, currencySymbol)}</span>
              </div>
            </div>
          </div>
        </div>

        {oceanSavingsPerUnit > 0 && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Consolidating into US 3PL ocean freight saves {formatCurrency(oceanSavingsPerUnit, currencySymbol)} per unit</strong> over individual direct air parcels.
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="2026 Customs Compliance"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      showModeToggle={false}
      stickyHud={null}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="2026 De Minimis Suspension & US Tariff Compliance Guide"
          takeaways={DE_MINIMIS_TAKEAWAYS}
        >
          <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed text-left">
            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                US Tariff Exclusion Changes &amp; HTS Chapters 84 and 85
              </h2>
              <p>
                Under revised U.S. trade policy and executive actions under 19 U.S.C. § 1321, parcels containing products subject to Section 301 trade remedies are excluded from the $800 de minimis duty-free threshold. For consumer electronics and component hardware classified under HTS Chapter 84 (laptops, peripherals, automated data processing) and Chapter 85 (smartphones, audio gear, PCBs, battery chargers), direct-from-China shipments now face mandatory CBP informal entry filings, base MFN category rates, and Section 301 List 3/4A tariffs.
              </p>
            </section>

            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                Country of Origin Diversification: China vs. Vietnam vs. Mexico vs. India
              </h2>
              <p className="mb-3">
                Section 301 tariffs apply strictly to goods whose country of origin is China. By shifting assembly or final manufacturing to alternative trading partners, e-commerce brands completely bypass Section 301:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Vietnam (VN):</strong> Pays standard MFN duties (typically 0%–6% on electronics and 16% on apparel) with 0% Section 301 surcharge.
                </li>
                <li>
                  <strong>Mexico (MX):</strong> Goods qualifying under the USMCA rules of origin enter the United States completely duty-free (0% tariff).
                </li>
                <li>
                  <strong>India (IN):</strong> Benefits from standard MFN classification without punitive Chinese trade remedy duties.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                EU July 2026 Customs Reform on Low-Value Parcels (&lt;€150)
              </h2>
              <p>
                European Union customs authorities have enacted a parallel reform targeting low-value consumer imports. Starting in 2026, the historic €150 duty-free threshold is replaced by a flat €3.00 duty fee per tariff subheading plus destination member-state VAT (19%–27%) collected via the Import One-Stop Shop (IOSS). Sellers shipping directly to European customers must collect and remit VAT at checkout to prevent courier clearance delays.
              </p>
            </section>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} />}
    />
  );
};

export default DeMinimisTariffCalculatorPage;
