import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { OdometerNumber } from '../common/OdometerNumber';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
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
  Package,
  Layers,
  Flag,
  ChevronDown,
  Download,
  Info,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

const ORIGIN_COUNTRIES: { code: OriginCountry; label: string; sub: string }[] = [
  { code: 'CN', label: 'China (CN)', sub: 'S301 + 2026 Tariffs' },
  { code: 'VN', label: 'Vietnam (VN)', sub: '0% S301 Surcharge' },
  { code: 'MX', label: 'Mexico (MX)', sub: 'USMCA Duty-Free' },
  { code: 'IN', label: 'India (IN)', sub: 'Standard MFN' },
];

const formatMoney = (val: number, sym: string = '$'): string => {
  if (!isFinite(val) || isNaN(val)) return `${sym}0.00`;
  return `${sym}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * NumericInput ensures smooth user input:
 * Auto-selects text on focus (eliminates the "01" typing bug).
 */
const NumericInput: React.FC<{
  id: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  className?: string;
}> = ({ id, value, onChange, min = 0, max, step = 1, placeholder, className }) => {
  const [localVal, setLocalVal] = useState<string>(value.toString());

  useEffect(() => {
    if (parseFloat(localVal) !== value && !isNaN(value)) {
      setLocalVal(value.toString());
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalVal(raw);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      if (min !== undefined && parsed < min) {
        onChange(min);
      } else if (max !== undefined && parsed > max) {
        onChange(max);
      } else {
        onChange(parsed);
      }
    } else if (raw === '' || raw === '-') {
      onChange(0);
    }
  };

  const handleBlur = () => {
    const parsed = parseFloat(localVal);
    if (isNaN(parsed) || (min !== undefined && parsed < min)) {
      const fallback = min ?? 0;
      setLocalVal(fallback.toString());
      onChange(fallback);
    } else {
      setLocalVal(parsed.toString());
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <input
      type="number"
      id={id}
      min={min}
      max={max}
      step={step}
      value={localVal}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      placeholder={placeholder}
      className={className}
    />
  );
};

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

  const [isHtsDropdownOpen, setIsHtsDropdownOpen] = useState<boolean>(false);
  const htsDropdownRef = useRef<HTMLDivElement>(null);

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
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  // Close HTS dropdown on click outside or Escape
  useEffect(() => {
    if (!isHtsDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (htsDropdownRef.current && !htsDropdownRef.current.contains(e.target as Node)) {
        setIsHtsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsHtsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isHtsDropdownOpen]);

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
    setIsHtsDropdownOpen(false);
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
      const mpf = Math.max(34.58, round2(factoryCogs * 0.003464));
      return round2(mpf + 5.00);
    }
    return postalEntryFee;
  }, [entryFeeMode, postalEntryFee, factoryCogs]);

  const euDutyFee = useMemo(() => {
    if (!enableEuCustomsReform) return 0;
    const flatDuty = 3.25;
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

  const currentHts = HTS_DATABASE.find((h) => h.code === selectedHtsCode) || HTS_DATABASE[0];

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

  const handleCopySummary = () => {
    const lines = [
      `US CBP 2026 De Minimis ($800) Tariff & Landed Cost Audit`,
      `Country of Origin: ${originCountry === 'CN' ? 'China' : originCountry === 'VN' ? 'Vietnam' : originCountry === 'MX' ? 'Mexico' : 'India'}`,
      `HTS Classification: ${selectedHtsCode} (${currentHts.name})`,
      `Factory COGS (FOB): ${formatMoney(factoryCogs, currencySymbol)}`,
      `Air Express Shipping: ${formatMoney(airShippingCost, currencySymbol)}`,
      `Total Tariff Rate: ${formatPercent(totalTariffRatePercent)} (${formatMoney(totalTariffDollar, currencySymbol)}/unit)`,
      `CBP Entry Fee: ${formatMoney(effectiveEntryFee, currencySymbol)} (${entryFeeMode === 'informal' ? 'Postal per parcel' : 'Commercial MPF'})`,
      `2026 Total Landed Cost (Air): ${formatMoney(post2026AirLandedCost, currencySymbol)}/unit`,
      `Pre-2026 Baseline Cost: ${formatMoney(pre2026DutyFreeLandedCost, currencySymbol)}/unit (+${formatMoney(landedCostIncreaseDollar, currencySymbol)} hike)`,
      `2026 Net Profit: ${formatMoney(newNetProfit, currencySymbol)} (${formatPercent(newNetMarginPercent)} margin)`,
      `Margin Erosion: -${formatPercent(marginErosionPercent)} margin points`,
      `Required Price Hike: +${formatMoney(requiredPriceHikeDollar, currencySymbol)} (Target MSRP: ${formatMoney(requiredRetailPrice, currencySymbol)})`,
      `Domestic 3PL Ocean Landed Cost: ${formatMoney(bulkTotalLandedCost, currencySymbol)}/unit`,
      `Ocean Arbitrage Savings: ${oceanSavingsPerUnit > 0 ? formatMoney(oceanSavingsPerUnit, currencySymbol) + '/unit saved' : '$0.00'}`,
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Notes'],
      ['Country of Origin', originCountry, 'Origin classification'],
      ['HTS Code', selectedHtsCode, currentHts.name],
      ['Factory COGS (FOB)', factoryCogs.toFixed(2), `${currencySymbol} Customs base valuation`],
      ['Air Express Shipping', airShippingCost.toFixed(2), `${currencySymbol} Direct parcel air freight`],
      ['Base HTS Duty', `${baseHtsDutyPercent.toFixed(1)}%`, 'Category MFN rate'],
      ['Section 301 Duty', `${section301DutyPercent.toFixed(1)}%`, 'China trade remedy tariff'],
      ['2026 New Tariff Layer', `${additional2026TariffPercent.toFixed(1)}%`, 'Executive trade adjustment'],
      ['Total Tariff Stack', `${totalTariffRatePercent.toFixed(1)}%`, `${currencySymbol}${totalTariffDollar.toFixed(2)} total duties`],
      ['CBP Entry Clearance Fee', effectiveEntryFee.toFixed(2), entryFeeMode === 'informal' ? 'Postal per parcel' : 'Commercial MPF'],
      ['2026 Landed Cost (Air)', post2026AirLandedCost.toFixed(2), `${currencySymbol}/unit total`],
      ['Pre-2026 Baseline Cost', pre2026DutyFreeLandedCost.toFixed(2), 'Section 321 duty-free'],
      ['Cost Jump', `+${landedCostIncreaseDollar.toFixed(2)}`, `+${landedCostIncreasePercent.toFixed(1)}%`],
      ['2026 Net Profit', newNetProfit.toFixed(2), `${currencySymbol} per order`],
      ['2026 Net Margin', `${newNetMarginPercent.toFixed(1)}%`, 'Post-tariff net margin'],
      ['Margin Erosion', `-${marginErosionPercent.toFixed(1)}%`, 'Erosion from duty-free baseline'],
      ['Required Price Hike', `+${requiredPriceHikeDollar.toFixed(2)}`, `Target MSRP: ${currencySymbol}${requiredRetailPrice.toFixed(2)}`],
      ['Bulk 3PL Ocean Landed Cost', bulkTotalLandedCost.toFixed(2), `${currencySymbol} consolidated ocean container`],
      ['Ocean Freight Arbitrage Savings', oceanSavingsPerUnit.toFixed(2), `${currencySymbol}/unit potential savings`],
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.map((cell) => `"${cell}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `us-de-minimis-tariff-audit-${originCountry.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const stickyHud = showStickyHud ? (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[540px] bg-[#110E1B]/95 text-white backdrop-blur-md px-5 py-3 rounded-[16px] shadow-[0_12px_36px_rgba(0,0,0,0.35)] border border-white/10 flex items-center justify-between">
      <div>
        <span className="block text-[11px] text-[#A29DB8] font-medium">2026 Landed Cost ({originCountry})</span>
        <div className="text-[17px] sm:text-[19px] font-bold text-white tabular-nums">
          {formatMoney(post2026AirLandedCost, currencySymbol)}
          <span className="text-[12px] font-medium text-[#A29DB8] ml-1">/unit</span>
        </div>
      </div>
      <div className="text-right">
        <span className="block text-[11px] text-[#A29DB8] font-medium">Margin Erosion</span>
        <span className="text-[14px] sm:text-[15px] font-bold text-rose-400 tabular-nums">
          -{formatPercent(marginErosionPercent)} pts
        </span>
      </div>
      <button
        type="button"
        onClick={handleCopyShareUrl}
        className="ml-2 px-3 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[12px] font-semibold transition-colors cursor-pointer"
      >
        {copiedLink ? 'Copied!' : 'Share'}
      </button>
    </div>
  ) : null;

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={currencySymbol}
      badgeText="2026 Customs Compliance"
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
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
    >
      <div className="space-y-10">
        {/* Dual-Card High-Impact Studio Workbench */}
        <section aria-label="US CBP De Minimis Landed Cost Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Card: Input Studio */}
            <div className="bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                {/* Mobile-Only Hero POV Result Banner */}
                <div className="lg:hidden rounded-[16px] bg-gradient-to-b from-[#6929EC] to-[#4F14C7] p-4 text-white shadow-[0_10px_24px_-6px_rgba(105,41,236,0.35)] mb-5">
                  <div className="pb-2 border-b border-white/20 flex items-center justify-between">
                    <span className="text-[12.5px] text-white/90 font-medium">
                      2026 Landed Cost ({originCountry})
                    </span>
                    <span className="text-[11.5px] text-white/90 font-bold tabular-nums">
                      +{formatCurrency(landedCostIncreaseDollar, currencySymbol)} (+{formatPercent(landedCostIncreasePercent)})
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 mt-2">
                    <div className="font-display text-[28px] sm:text-[32px] font-bold text-white tabular-nums tracking-tight">
                      <OdometerNumber value={formatMoney(post2026AirLandedCost, currencySymbol)} />
                      <span className="text-[16px] font-medium text-white/80">/unit</span>
                    </div>
                    <div className="text-[12px] font-medium text-white/80 tabular-nums">
                      {newNetProfit > 0 ? `${formatMoney(newNetProfit, currencySymbol)} profit` : 'Margin loss'}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-white/20 text-center">
                    <div>
                      <span className="block text-[10.5px] text-white/70">Tariff Stack</span>
                      <span className="text-[12.5px] font-bold text-white tabular-nums">
                        {formatMoney(totalTariffDollar, currencySymbol)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10.5px] text-white/70">Entry Fee</span>
                      <span className="text-[12.5px] font-bold text-white tabular-nums">
                        {formatMoney(effectiveEntryFee, currencySymbol)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10.5px] text-white/70">Net Margin</span>
                      <span className="text-[12.5px] font-bold text-white tabular-nums">
                        {formatPercent(newNetMarginPercent)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Header & Reset */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DCD8EC]">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-[#110E1B] shrink-0" />
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                      Customs Valuation &amp; Tariff Stack
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[12px] font-semibold text-[#86829A] hover:text-[#110E1B] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Country of Origin Segmented Track */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                      Country of Origin
                    </label>
                    <span className="text-[11.5px] text-[#5E5B70] font-medium">
                      Section 301 &amp; Trade Remedy Rules
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC] gap-1">
                    {ORIGIN_COUNTRIES.map((c) => {
                      const selected = originCountry === c.code;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleOriginChange(c.code)}
                          className={`h-[38px] rounded-[9px] text-[12px] sm:text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center truncate px-2 ${
                            selected
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Clean Contextual Status Caption */}
                  <div className="flex items-center justify-between text-[12px] px-1 pt-2 text-[#5E5B70]">
                    <span>
                      Trade remedy:{' '}
                      <strong className={originCountry === 'MX' ? 'text-emerald-700 font-extrabold' : originCountry === 'CN' ? 'text-rose-700 font-bold' : 'text-[#110E1B] font-bold'}>
                        {originCountry === 'CN'
                          ? 'Section 301 List 3/4A + 2026 Tariffs'
                          : originCountry === 'MX'
                          ? '✓ USMCA Duty-Free Waiver ($0)'
                          : originCountry === 'VN'
                          ? 'Standard MFN (0% S301 Surcharge)'
                          : 'Standard MFN Classification'}
                      </strong>
                    </span>
                    <span className={originCountry === 'MX' ? 'text-emerald-700 font-semibold' : 'text-[#6929EC] font-semibold'}>
                      {totalTariffRatePercent > 0 ? `${formatPercent(totalTariffRatePercent)} total duty` : '0% Duty-Free'}
                    </span>
                  </div>
                </div>

                {/* HTS Commodity Classification: Custom Dropdown */}
                <div className="mt-4">
                  <label htmlFor="hts-commodity-select" className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B] mb-1.5">
                    HTS Commodity Classification
                  </label>

                  <div ref={htsDropdownRef} className="relative">
                    <button
                      type="button"
                      id="hts-commodity-select"
                      role="combobox"
                      aria-expanded={isHtsDropdownOpen}
                      aria-haspopup="listbox"
                      onClick={() => setIsHtsDropdownOpen((prev) => !prev)}
                      className={`w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border px-4 flex items-center justify-between text-left transition-all cursor-pointer ${
                        isHtsDropdownOpen
                          ? 'bg-white border-[#6929EC] ring-2 ring-[#6929EC]/20 shadow-xs'
                          : 'border-[#DCD8EC] hover:bg-white hover:border-[#6929EC]/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Package className={`w-4 h-4 shrink-0 ${isHtsDropdownOpen ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                        <span className="text-[14px] font-semibold text-[#110E1B] truncate">
                          {currentHts.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span className="text-[12px] font-bold text-[#6929EC] tabular-nums hidden sm:inline">
                          {currentHts.baseHtsDuty}% base
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isHtsDropdownOpen ? 'rotate-180 text-[#6929EC]' : 'text-[#86829A]'
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence>
                      {isHtsDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.98 }}
                          transition={{ duration: 0.15, ease: 'easeOut' }}
                          className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-white rounded-[14px] border border-[#DCD8EC] shadow-xl shadow-[#110E1B]/8 p-1.5 space-y-0.5 max-h-[300px] overflow-y-auto"
                          role="listbox"
                        >
                          {HTS_DATABASE.map((item) => {
                            const isSelected = selectedHtsCode === item.code;
                            return (
                              <button
                                key={item.code}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleSelectHts(item)}
                                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-left transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#F5F2FD] text-[#6929EC] font-bold shadow-2xs'
                                    : 'text-[#2B273C] hover:bg-[#F8F7FA] hover:text-[#110E1B]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <Package className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                                  <div className="truncate">
                                    <div className={`text-[13.5px] truncate ${isSelected ? 'font-bold text-[#6929EC]' : 'font-semibold text-[#110E1B]'}`}>
                                      {item.name}
                                    </div>
                                    <div className="text-[11px] text-[#86829A] font-medium">
                                      HTS {item.code} • {item.chapter}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 ml-2">
                                  <span className={`text-[12px] tabular-nums font-semibold ${isSelected ? 'text-[#5B1FD6]' : 'text-[#86829A]'}`}>
                                    {item.baseHtsDuty}% base
                                  </span>
                                  {isSelected && <Check className="w-4 h-4 text-[#6929EC] shrink-0" />}
                                </div>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Primary Roomy 2-Column Inputs */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="factory-cogs" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Factory Wholesale COGS ({currencySymbol})
                    </label>
                    <NumericInput
                      id="factory-cogs"
                      value={factoryCogs}
                      onChange={setFactoryCogs}
                      step={0.50}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                    <span className="text-[11px] text-[#86829A] mt-1 block">
                      FOB unit cost paid to factory (customs valuation)
                    </span>
                  </div>

                  <div>
                    <label htmlFor="air-shipping-cost" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Direct Air Express Shipping ({currencySymbol})
                    </label>
                    <NumericInput
                      id="air-shipping-cost"
                      value={airShippingCost}
                      onChange={setAirShippingCost}
                      step={0.25}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                    <span className="text-[11px] text-[#86829A] mt-1 block">
                      Single-parcel express air courier (YunExpress/DHL)
                    </span>
                  </div>
                </div>

                {/* Retail Price & Entry Protocol */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="retail-selling-price" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Customer Retail Selling Price ({currencySymbol})
                    </label>
                    <NumericInput
                      id="retail-selling-price"
                      value={retailPrice}
                      onChange={setRetailPrice}
                      step={1.00}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      CBP Entry Clearance Protocol
                    </label>
                    <div className="grid grid-cols-2 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC] h-[48px] sm:h-[50px] items-center">
                      <button
                        type="button"
                        onClick={() => setEntryFeeMode('informal')}
                        className={`h-[38px] rounded-[9px] text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                          entryFeeMode === 'informal'
                            ? 'bg-[#6929EC] text-white shadow-xs'
                            : 'text-[#4E4A60] hover:text-[#110E1B]'
                        }`}
                      >
                        Informal ($2.77)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEntryFeeMode('formal')}
                        className={`h-[38px] rounded-[9px] text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                          entryFeeMode === 'formal'
                            ? 'bg-[#6929EC] text-white shadow-xs'
                            : 'text-[#4E4A60] hover:text-[#110E1B]'
                        }`}
                      >
                        Formal (MPF)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tariff Stack Fine-Tuning */}
                <div className="mt-4 pt-3 border-t border-[#DCD8EC]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-bold text-[#110E1B] uppercase tracking-wider">
                      Tariff Stack Breakdown (%)
                    </span>
                    <span className="text-[11.5px] text-[#6929EC] font-bold">
                      Combined: {formatPercent(totalTariffRatePercent)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label htmlFor="base-hts-rate" className="block text-[11px] font-medium text-[#5E5B70] mb-1 truncate">
                        Base HTS MFN
                      </label>
                      <NumericInput
                        id="base-hts-rate"
                        value={baseHtsDutyPercent}
                        onChange={setBaseHtsDutyPercent}
                        step={0.5}
                        className="w-full h-[38px] rounded-[9px] bg-[#F8F7FA] border border-[#DCD8EC] px-2.5 text-[13.5px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-1 focus:ring-[#6929EC] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sec-301-rate" className="block text-[11px] font-medium text-[#5E5B70] mb-1 truncate">
                        Section 301
                      </label>
                      <NumericInput
                        id="sec-301-rate"
                        value={section301DutyPercent}
                        onChange={setSection301DutyPercent}
                        step={0.5}
                        className="w-full h-[38px] rounded-[9px] bg-[#F8F7FA] border border-[#DCD8EC] px-2.5 text-[13.5px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-1 focus:ring-[#6929EC] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="new-2026-rate" className="block text-[11px] font-medium text-[#5E5B70] mb-1 truncate">
                        2026 Adjustment
                      </label>
                      <NumericInput
                        id="new-2026-rate"
                        value={additional2026TariffPercent}
                        onChange={setAdditional2026TariffPercent}
                        step={0.5}
                        className="w-full h-[38px] rounded-[9px] bg-[#F8F7FA] border border-[#DCD8EC] px-2.5 text-[13.5px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-1 focus:ring-[#6929EC] outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Ocean 3PL Freight Benchmark */}
                <div className="mt-4 p-3.5 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC]">
                  <div className="flex items-center gap-2 mb-2">
                    <Ship className="w-4 h-4 text-[#6929EC]" />
                    <span className="text-[12.5px] font-bold text-[#110E1B]">
                      US 3PL Ocean Freight Benchmark (Local Warehouse Arbitrage)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ocean-freight-unit" className="block text-[11px] font-medium text-[#5E5B70] mb-1">
                        Sea Freight / Unit ({currencySymbol})
                      </label>
                      <NumericInput
                        id="ocean-freight-unit"
                        value={oceanFreightPerUnit}
                        onChange={setOceanFreightPerUnit}
                        step={0.10}
                        className="w-full h-[38px] rounded-[9px] bg-white border border-[#DCD8EC] px-2.5 text-[13.5px] font-semibold text-[#110E1B] tabular-nums focus:border-[#6929EC] focus:ring-1 focus:ring-[#6929EC] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="domestic-3pl-unit" className="block text-[11px] font-medium text-[#5E5B70] mb-1">
                        Domestic 3PL Pick &amp; Pack ({currencySymbol})
                      </label>
                      <NumericInput
                        id="domestic-3pl-unit"
                        value={domestic3plFulfillment}
                        onChange={setDomestic3plFulfillment}
                        step={0.25}
                        className="w-full h-[38px] rounded-[9px] bg-white border border-[#DCD8EC] px-2.5 text-[13.5px] font-semibold text-[#110E1B] tabular-nums focus:border-[#6929EC] focus:ring-1 focus:ring-[#6929EC] outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* EU July 2026 Reform Option */}
                <div className="mt-3.5 pt-3 border-t border-[#DCD8EC]">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={enableEuCustomsReform}
                      onChange={(e) => setEnableEuCustomsReform(e.target.checked)}
                      className="rounded border-[#DCD8EC] text-[#6929EC] focus:ring-[#6929EC] cursor-pointer"
                    />
                    <span className="text-[12px] font-bold text-[#110E1B]">
                      Include EU July 2026 Reform (€3.00 Flat Duty + Destination IOSS VAT)
                    </span>
                  </label>
                  {enableEuCustomsReform && (
                    <div className="mt-2 flex items-center gap-3 pl-6">
                      <span className="text-[11.5px] text-[#5E5B70]">EU Destination VAT:</span>
                      <NumericInput
                        id="eu-vat-rate"
                        value={euVatRatePercent}
                        onChange={setEuVatRatePercent}
                        step={1}
                        className="w-20 h-[32px] rounded-[6px] bg-[#F8F7FA] border border-[#DCD8EC] px-2 text-[12px] font-semibold text-[#110E1B] tabular-nums text-center"
                      />
                      <span className="text-[11px] text-[#86829A]">%(DE 19%, FR 20%, SE 25%)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Quick Reference */}
              <div className="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[11.5px] text-[#5E5B70]">
                <span>19 U.S.C. § 1321 Trade Compliance</span>
                <span className="font-semibold text-[#6929EC]">Vietnam/Mexico bypass Section 301</span>
              </div>
            </div>

            {/* Right Card: Electric Purple Studio Results Cockpit */}
            <div className="bg-[#6929EC] text-white rounded-[20px] p-5 sm:p-7 shadow-[0_16px_48px_rgba(105,41,236,0.22)] border border-[#5B1FD6] flex flex-col justify-between relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <Plane className="w-4 h-4 text-white shrink-0" />
                    <span className="text-[13px] font-semibold text-white/90">
                      2026 Post-De Minimis Landed Cost Audit
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="p-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    title="Share scenario"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Hero Total Landed Cost */}
                <div>
                  <span className="block text-[12px] font-medium text-white/80">
                    2026 Total Direct Landed Cost ({originCountry})
                  </span>
                  <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                    <div className="font-display text-[38px] sm:text-[46px] font-bold text-white tabular-nums tracking-tight leading-none">
                      <OdometerNumber value={formatMoney(post2026AirLandedCost, currencySymbol)} />
                    </div>
                    <span className="text-[16px] font-medium text-white/80">/unit</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-bold bg-white/20 text-white border border-white/30 backdrop-blur-xs">
                      +{formatCurrency(landedCostIncreaseDollar, currencySymbol)} (+{formatPercent(landedCostIncreasePercent)})
                    </span>
                  </div>
                  <p className="text-[11.5px] text-white/70 mt-1.5">
                    Pre-2026 duty-free baseline was {formatCurrency(pre2026DutyFreeLandedCost, currencySymbol)} under Section 321 de minimis.
                  </p>
                </div>

                {/* 4 High-Impact Metric Tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white/10 rounded-[14px] p-3 border border-white/10 backdrop-blur-xs">
                    <span className="block text-[11px] text-white/75 font-medium">Tariffs &amp; Duties</span>
                    <div className="text-[18px] sm:text-[20px] font-bold text-white tabular-nums mt-0.5">
                      {formatCurrency(totalTariffDollar, currencySymbol)}
                    </div>
                    <span className="block text-[10.5px] text-white/70 mt-0.5">
                      {formatPercent(totalTariffRatePercent)} on FOB cost
                    </span>
                  </div>

                  <div className="bg-white/10 rounded-[14px] p-3 border border-white/10 backdrop-blur-xs">
                    <span className="block text-[11px] text-white/75 font-medium">CBP Entry Fee</span>
                    <div className="text-[18px] sm:text-[20px] font-bold text-white tabular-nums mt-0.5">
                      {formatCurrency(effectiveEntryFee, currencySymbol)}
                    </div>
                    <span className="block text-[10.5px] text-white/70 mt-0.5">
                      {entryFeeMode === 'informal' ? 'Postal per parcel' : 'Commercial MPF'}
                    </span>
                  </div>

                  <div className="bg-white/10 rounded-[14px] p-3 border border-white/10 backdrop-blur-xs">
                    <span className="block text-[11px] text-white/75 font-medium">2026 Net Profit</span>
                    <div className={`text-[18px] sm:text-[20px] font-bold tabular-nums mt-0.5 ${
                      newNetProfit > 0 ? 'text-white' : 'text-rose-200'
                    }`}>
                      {formatCurrency(newNetProfit, currencySymbol)}
                    </div>
                    <span className="block text-[10.5px] text-white/70 mt-0.5">
                      {formatPercent(newNetMarginPercent)} net margin
                    </span>
                  </div>

                  <div className="bg-white/10 rounded-[14px] p-3 border border-white/10 backdrop-blur-xs">
                    <span className="block text-[11px] text-white/75 font-medium">Required Price Hike</span>
                    <div className="text-[18px] sm:text-[20px] font-bold text-white tabular-nums mt-0.5">
                      +{formatCurrency(requiredPriceHikeDollar, currencySymbol)}
                    </div>
                    <span className="block text-[10.5px] text-white/70 mt-0.5 truncate">
                      Target MSRP: {formatCurrency(requiredRetailPrice, currencySymbol)}
                    </span>
                  </div>
                </div>

                {/* Side-by-Side Margin Erosion Audit Card */}
                <div className="bg-white/10 rounded-[14px] p-3.5 border border-white/15">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-white/90 uppercase tracking-wider mb-2">
                    <TrendingDown className="w-3.5 h-3.5 text-rose-300" />
                    <span>Side-by-Side Margin Erosion Audit</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 rounded-[10px] bg-white/10 border border-white/15">
                      <span className="block text-[10px] text-white/70 font-semibold uppercase">Pre-2026 Margin</span>
                      <span className="text-[16px] font-extrabold text-white tabular-nums">
                        {formatPercent(oldNetMarginPercent)}
                      </span>
                      <span className="block text-[10px] text-white/75 mt-0.5">
                        {formatCurrency(oldNetProfit, currencySymbol)} net cash
                      </span>
                    </div>

                    <div className="p-2.5 rounded-[10px] bg-rose-500/20 border border-rose-300/30">
                      <span className="block text-[10px] text-rose-200 font-semibold uppercase">2026 Post-Tariff</span>
                      <span className="text-[16px] font-extrabold text-white tabular-nums">
                        {formatPercent(newNetMarginPercent)}
                      </span>
                      <span className="block text-[10px] text-rose-200 mt-0.5">
                        Erosion: -{formatPercent(marginErosionPercent)} pts
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-white/80 mt-2">
                    To preserve your original {formatPercent(oldNetMarginPercent)} net margin, raise retail selling price from{' '}
                    <strong>{formatCurrency(retailPrice, currencySymbol)}</strong> to{' '}
                    <strong className="text-white underline">{formatCurrency(requiredRetailPrice, currencySymbol)}</strong>.
                  </p>
                </div>

                {/* Fulfillment Arbitrage Showdown: Air Dropship vs Ocean 3PL */}
                <div className="bg-white/10 rounded-[14px] p-3.5 border border-white/15">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-white/90 uppercase tracking-wider">
                      <Layers className="w-3.5 h-3.5 text-amber-300" />
                      <span>Air Dropship vs. US 3PL Ocean</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/20">
                      {oceanSavingsPerUnit > 0 ? 'Recommend: US 3PL Ocean' : 'Recommend: Direct Air'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                    <div className="p-2 rounded-[8px] bg-white/10">
                      <div className="flex items-center justify-between font-bold">
                        <span>Direct Air</span>
                        <span>{formatCurrency(post2026AirLandedCost, currencySymbol)}</span>
                      </div>
                    </div>
                    <div className="p-2 rounded-[8px] bg-emerald-500/20 border border-emerald-300/30">
                      <div className="flex items-center justify-between font-bold text-emerald-200">
                        <span>US 3PL Ocean</span>
                        <span>{formatCurrency(bulkTotalLandedCost, currencySymbol)}</span>
                      </div>
                    </div>
                  </div>

                  {oceanSavingsPerUnit > 0 ? (
                    <div className="mt-2 text-[11.5px] text-emerald-200 flex items-center gap-1 font-semibold">
                      <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                      <span>Consolidating into US 3PL ocean saves {formatCurrency(oceanSavingsPerUnit, currencySymbol)}/unit.</span>
                    </div>
                  ) : (
                    <div className="mt-2 text-[11px] text-white/75">
                      Direct air dropship remains cost-effective for single low-weight parcels.
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="relative z-10 pt-4 mt-2 border-t border-white/20 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="h-[38px] px-3.5 rounded-[10px] bg-white text-[#110E1B] hover:bg-white/90 text-[12px] font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSummary ? 'Copied to Clipboard!' : 'Copy Audit Summary'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="h-[38px] px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="h-[38px] px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </ToolPageTemplate>
  );
};

export default DeMinimisTariffCalculatorPage;
