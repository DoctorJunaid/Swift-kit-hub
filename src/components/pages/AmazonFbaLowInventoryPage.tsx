import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import {
  calculateAmazonFbaLowInventoryMetrics,
  calculateOrderMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { trackEvent } from '../../utils/analytics';
import {
  Boxes,
  Package,
  ShieldCheck,
  RotateCcw,
  Share2,
  Check,
  ChevronDown,
  Copy,
  Download,
  Receipt,
  Truck,
  Layers,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AMAZON_FBA_TAKEAWAYS = [
  'Jan 15, 2026 Per-FNSKU & Bulky Rule: Amazon evaluates the 28-day historical days-of-supply threshold individually per FNSKU variation ($0.32–$1.11 standard, up to $1.85+ bulky), not per parent ASIN. Amazon also scheduled a rolling 4-week shipment window change for Feb 1, 2027.',
  'Apr 17, 2026 3.5% Fuel Surcharge & Q4 Peak Stacking: Amazon levies a 3.5% fuel and logistics surcharge directly on top of FBA fulfillment fees—including higher Q4 holiday peak rates active Oct 15, 2026 – Jan 14, 2027.',
  'Jan 1, 2026 Prep End & AWD Exemption: Amazon discontinued US in-house prep and item labeling on Jan 1, 2026 (requiring factory or 3PL prep), while AWD auto-replenishment (≥70% of trailing 90d) still waives both low-inventory and inbound placement fees.',
];

interface AmazonFbaLowInventoryPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface AmazonPreset {
  id: string;
  name: string;
  description: string;
  monthlyUnitsSold: number;
  sizeTier: 'small_standard' | 'large_standard_under_3lb' | 'large_standard_over_3lb' | 'large_bulky';
  daysOfSupplyBracket: 'under_14' | '14_to_20' | '21_to_27' | '28_plus';
  inboundStrategy: 'amazon_optimized' | 'partial_split' | 'minimal_single';
  productPrice: number;
  standardFbaFee: number;
  includeFuelSurcharge: boolean;
  isHolidayPeak: boolean;
  thirdPartyPrepFeePerUnit: number;
}

const PRESETS: AmazonPreset[] = [
  {
    id: 'q4-peak-stockout',
    name: 'Q4 Peak (<14d)',
    description: 'Under 14d supply + Q4 peak + 3.5% fuel + single split + 3PL prep',
    monthlyUnitsSold: 500,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: 'under_14',
    inboundStrategy: 'minimal_single',
    productPrice: 29.99,
    standardFbaFee: 3.75,
    includeFuelSurcharge: true,
    isHolidayPeak: true,
    thirdPartyPrepFeePerUnit: 0.50,
  },
  {
    id: 'moderate-penalty',
    name: 'Moderate (14–20d)',
    description: '14–20d supply, partial split (2–3 locations), 3.5% fuel, non-peak',
    monthlyUnitsSold: 1000,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: '14_to_20',
    inboundStrategy: 'partial_split',
    productPrice: 34.99,
    standardFbaFee: 4.15,
    includeFuelSurcharge: true,
    isHolidayPeak: false,
    thirdPartyPrepFeePerUnit: 0.35,
  },
  {
    id: 'healthy-exempt',
    name: 'Healthy ($0 Penalty)',
    description: '28+ days supply, 4+ optimized splits, factory-prepped ($0 3PL)',
    monthlyUnitsSold: 800,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: '28_plus',
    inboundStrategy: 'amazon_optimized',
    productPrice: 29.99,
    standardFbaFee: 3.75,
    includeFuelSurcharge: true,
    isHolidayPeak: false,
    thirdPartyPrepFeePerUnit: 0.00,
  },
  {
    id: 'heavy-bulky',
    name: '3–20 lb / Bulky',
    description: '3–20 lb tier under 14d supply ($1.11 penalty) + Q4 peak + 3.5% fuel',
    monthlyUnitsSold: 300,
    sizeTier: 'large_standard_over_3lb',
    daysOfSupplyBracket: 'under_14',
    inboundStrategy: 'minimal_single',
    productPrice: 64.99,
    standardFbaFee: 5.40,
    includeFuelSurcharge: true,
    isHolidayPeak: true,
    thirdPartyPrepFeePerUnit: 0.85,
  },
];

const SIZE_TIERS = [
  { id: 'small_standard', label: 'Small Standard (< 16 oz)', baseFee: 3.22, weight: 'Max 16 oz' },
  { id: 'large_standard_under_3lb', label: 'Large Standard (< 3 lbs)', baseFee: 3.75, weight: 'Max 3 lbs' },
  { id: 'large_standard_over_3lb', label: 'Large Standard (3 to 20 lbs)', baseFee: 5.40, weight: '3 to 20 lbs' },
  { id: 'large_bulky', label: 'Large Bulky / Oversize', baseFee: 9.50, weight: 'Over 20 lbs' },
] as const;

const SUPPLY_BRACKETS = [
  { id: 'under_14', label: '< 14 Days', desc: 'Severe penalty' },
  { id: '14_to_20', label: '14–20 Days', desc: 'Moderate penalty' },
  { id: '21_to_27', label: '21–27 Days', desc: 'Minor penalty' },
  { id: '28_plus', label: '28+ Days', desc: '100% Exempt' },
] as const;

const INBOUND_STRATEGIES = [
  { id: 'amazon_optimized', label: 'Optimized (4+ Splits)', sub: '$0.00 placement' },
  { id: 'partial_split', label: 'Partial Split (2–3)', sub: 'Moderate surcharge' },
  { id: 'minimal_single', label: 'Single Destination', sub: 'Maximum surcharge' },
] as const;

function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  className?: string;
}

const NumericInput: React.FC<NumericInputProps> = ({
  id,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  placeholder,
  className = '',
}) => {
  const [localVal, setLocalVal] = useState<string>(() =>
    value === 0 && placeholder ? '' : String(value)
  );
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!isFocusedRef.current) {
      setLocalVal(value === 0 && placeholder ? '' : String(value));
    }
  }, [value, placeholder]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (raw.length > 1 && raw.startsWith('0') && !raw.startsWith('0.')) {
      raw = raw.replace(/^0+(?=\d)/, '');
    }
    setLocalVal(raw);

    if (raw === '' || raw === '.') {
      onChange(0);
      return;
    }

    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && isFinite(parsed)) {
      onChange(parsed);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    isFocusedRef.current = true;
    if (localVal === '0') {
      setLocalVal('');
    } else {
      e.target.select();
    }
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    if (localVal === '' || localVal === '.') {
      if (!placeholder) {
        setLocalVal(String(value));
      }
    } else {
      const parsed = parseFloat(localVal);
      if (!isNaN(parsed) && isFinite(parsed)) {
        setLocalVal(String(parsed));
        onChange(parsed);
      } else {
        setLocalVal(String(value));
      }
    }
  };

  return (
    <input
      id={id}
      type="number"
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

export const AmazonFbaLowInventoryPage: React.FC<AmazonFbaLowInventoryPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('q4-peak-stockout');
  const [viewMode, setViewMode] = useState<'monthly' | 'unit'>('monthly');
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'schedules' | 'placement' | 'buffer' | 'awd'>('schedules');
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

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
  const [includeFuelSurcharge, setIncludeFuelSurcharge] = useState<boolean>(() => {
    return initialParams?.get('fuel') !== '0';
  });
  const [isHolidayPeak, setIsHolidayPeak] = useState<boolean>(() => {
    return initialParams?.get('peak') !== '0';
  });
  const [thirdPartyPrepFeePerUnit, setThirdPartyPrepFeePerUnit] = useState<number>(() => {
    const p = initialParams?.get('prep');
    if (p === null || p === undefined) return 0.50;
    const parsed = parseFloat(p);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0.50;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [isTierDropdownOpen, setIsTierDropdownOpen] = useState<boolean>(false);
  const [dropdownFocusedIndex, setDropdownFocusedIndex] = useState<number>(-1);
  const tierDropdownRef = useRef<HTMLDivElement>(null);
  const showStickyHud = useStickyHudScroll();

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isTierDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (tierDropdownRef.current && !tierDropdownRef.current.contains(e.target as Node)) {
        setIsTierDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsTierDropdownOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDropdownFocusedIndex((prev) => (prev + 1) % SIZE_TIERS.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setDropdownFocusedIndex((prev) => (prev - 1 + SIZE_TIERS.length) % SIZE_TIERS.length);
      } else if (e.key === 'Enter' && dropdownFocusedIndex >= 0) {
        e.preventDefault();
        const target = SIZE_TIERS[dropdownFocusedIndex];
        if (target) {
          setSizeTier(target.id as any);
          setStandardFbaFee(target.baseFee);
          setActivePresetId('');
          setIsTierDropdownOpen(false);
        }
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
  }, [isTierDropdownOpen, dropdownFocusedIndex]);

  // Synchronize URL parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('units', monthlyUnitsSold.toString());
    params.set('tier', sizeTier);
    params.set('days', daysOfSupplyBracket);
    params.set('inbound', inboundStrategy);
    params.set('price', productPrice.toString());
    params.set('fba', standardFbaFee.toString());
    params.set('fuel', includeFuelSurcharge ? '1' : '0');
    params.set('peak', isHolidayPeak ? '1' : '0');
    params.set('prep', thirdPartyPrepFeePerUnit.toFixed(2));

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [monthlyUnitsSold, sizeTier, daysOfSupplyBracket, inboundStrategy, productPrice, standardFbaFee, includeFuelSurcharge, isHolidayPeak, thirdPartyPrepFeePerUnit]);

  const outputs = useMemo(() => {
    return calculateAmazonFbaLowInventoryMetrics({
      monthlyUnitsSold,
      sizeTier,
      daysOfSupplyBracket,
      inboundStrategy,
      productPrice,
      standardFbaFee,
      includeFuelSurcharge,
      isHolidayPeak,
      thirdPartyPrepFeePerUnit,
    });
  }, [monthlyUnitsSold, sizeTier, daysOfSupplyBracket, inboundStrategy, productPrice, standardFbaFee, includeFuelSurcharge, isHolidayPeak, thirdPartyPrepFeePerUnit]);

  const handleApplyPreset = (preset: AmazonPreset) => {
    setActivePresetId(preset.id);
    setMonthlyUnitsSold(preset.monthlyUnitsSold);
    setSizeTier(preset.sizeTier);
    setDaysOfSupplyBracket(preset.daysOfSupplyBracket);
    setInboundStrategy(preset.inboundStrategy);
    setProductPrice(preset.productPrice);
    setStandardFbaFee(preset.standardFbaFee);
    setIncludeFuelSurcharge(preset.includeFuelSurcharge);
    setIsHolidayPeak(preset.isHolidayPeak);
    setThirdPartyPrepFeePerUnit(preset.thirdPartyPrepFeePerUnit);
    trackEvent('amazon_preset_applied', { preset: preset.id });
  };

  const handleReset = () => {
    handleApplyPreset(PRESETS[0]);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('amazon_scenario_shared', { slug: route.slug });
  };

  const handleCopySummary = () => {
    const lines = [
      `Amazon FBA 2026 Fee, Fuel & Inventory Audit (${PRESETS.find((p) => p.id === activePresetId)?.name || 'Custom'})`,
      `Monthly Order Volume: ${monthlyUnitsSold.toLocaleString()} units`,
      `Size Tier: ${SIZE_TIERS.find((t) => t.id === sizeTier)?.label || sizeTier}`,
      `Days of Supply Ratio (FNSKU): ${SUPPLY_BRACKETS.find((b) => b.id === daysOfSupplyBracket)?.label || daysOfSupplyBracket}`,
      `Inbound Strategy: ${INBOUND_STRATEGIES.find((s) => s.id === inboundStrategy)?.label || inboundStrategy}`,
      `Base FBA Pick & Pack Fee: ${formatMoney(standardFbaFee, currencySymbol)}/unit`,
      `Q4 Holiday Peak Delta: ${formatMoney(outputs.holidayPeakSurchargePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyPeakSurcharge, currencySymbol)}/mo)`,
      `3.5% Fuel & Logistics Surcharge: ${formatMoney(outputs.fuelSurchargePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyFuelSurcharge, currencySymbol)}/mo)`,
      `3PL Prep & FNSKU Labeling: ${formatMoney(outputs.thirdPartyPrepFeePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyPrepCost, currencySymbol)}/mo)`,
      `Low-Inventory Fee Surcharge: ${formatMoney(outputs.lowInventoryFeePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyLowInventoryPenalty, currencySymbol)}/mo)`,
      `Inbound Placement Surcharge: ${formatMoney(outputs.inboundPlacementFeePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyInboundPlacementCost, currencySymbol)}/mo)`,
      `Total Landed FBA Cost: ${formatMoney(outputs.totalFbaFeesPerUnit, currencySymbol)}/unit`,
      `Combined 2026 Fee Drag: ${formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)}/mo (${formatMoney(outputs.annualFeeDrag, currencySymbol)}/yr; ${formatMoney(outputs.monthlyAvoidableSurcharges, currencySymbol)}/mo avoidable)`,
      `Gross Margin Erosion: ${formatPercent(outputs.marginErosionPercent)}`,
      `Safety Reorder Target: ${outputs.reorderTargetUnitsToExempt} units (35-day safety buffer)`,
      `Exemption Status: ${outputs.isPenaltyExempt ? '100% Low-Stock Exempt ($0.00)' : 'Active Low-Inventory Penalty'}`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    trackEvent('amazon_summary_copied', { preset: activePresetId });
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Amazon FBA Audit Metric', 'Amount / Value', 'Policy Specification'],
      ['Monthly Sales Volume', monthlyUnitsSold.toString(), 'Units / month'],
      ['Product Retail Price', productPrice.toFixed(2), currencySymbol],
      ['FBA Size Tier', SIZE_TIERS.find((t) => t.id === sizeTier)?.label || sizeTier, 'Amazon classification'],
      ['FNSKU Historical Supply Ratio', SUPPLY_BRACKETS.find((b) => b.id === daysOfSupplyBracket)?.label || daysOfSupplyBracket, 'Evaluated per FNSKU (Jan 15, 2026)'],
      ['Inbound Placement Strategy', INBOUND_STRATEGIES.find((s) => s.id === inboundStrategy)?.label || inboundStrategy, 'Fulfillment network split'],
      ['Standard FBA Pick & Pack Fee', standardFbaFee.toFixed(2), `${currencySymbol}/unit base fee`],
      ['Q4 Holiday Peak Surcharge', outputs.holidayPeakSurchargePerUnit.toFixed(2), isHolidayPeak ? 'Oct 15, 2026 – Jan 14, 2027 peak' : 'Disabled'],
      ['3.5% Fuel & Logistics Surcharge', outputs.fuelSurchargePerUnit.toFixed(2), includeFuelSurcharge ? '3.5% on base + peak (Apr 17, 2026)' : 'Disabled'],
      ['3PL Prep & FNSKU Labeling', outputs.thirdPartyPrepFeePerUnit.toFixed(2), 'US FBA prep discontinued Jan 1, 2026'],
      ['Low-Inventory Surcharge', outputs.lowInventoryFeePerUnit.toFixed(2), `${currencySymbol}/unit penalty`],
      ['Inbound Placement Surcharge', outputs.inboundPlacementFeePerUnit.toFixed(2), `${currencySymbol}/unit fee`],
      ['Total 2026 Surcharges (Per Unit)', outputs.totalNew2026FeesPerUnit.toFixed(2), `${currencySymbol}/unit combined`],
      ['Total Landed FBA Fee Per Unit', outputs.totalFbaFeesPerUnit.toFixed(2), `${currencySymbol}/unit total`],
      ['Monthly Avoidable Surcharges', outputs.monthlyAvoidableSurcharges.toFixed(2), 'Low-inventory + inbound placement'],
      ['Total Monthly 2026 Fee Drag', outputs.totalMonthly2026FeeDrag.toFixed(2), `${currencySymbol}/month`],
      ['Annual Profit Drag', outputs.annualFeeDrag.toFixed(2), `${currencySymbol}/year`],
      ['Product Margin Erosion', `${outputs.marginErosionPercent.toFixed(2)}%`, 'Percent of retail price'],
      ['Safety Reorder Buffer Target', `${outputs.reorderTargetUnitsToExempt} units`, '35-day run rate target'],
    ];

    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `amazon-fba-fee-audit-${sizeTier}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    trackEvent('amazon_csv_downloaded', { sizeTier });
  };

  // Receipt modal inputs and outputs mapping
  const receiptInputs: CalculatorInputs = useMemo(() => ({
    price: productPrice,
    shippingCharged: 0,
    discount: 0,
    cogs: 0,
    shippingCost: outputs.inboundPlacementFeePerUnit + outputs.thirdPartyPrepFeePerUnit,
    referralFeePercent: 15,
    listingFeeFixed:
      standardFbaFee +
      outputs.holidayPeakSurchargePerUnit +
      outputs.fuelSurchargePerUnit +
      outputs.lowInventoryFeePerUnit,
    processingFeePercent: 0,
    processingFeeFixed: 0,
    affiliatePercent: 0,
    offsiteAdsPercent: 0,
    surchargePercent: 0,
    refundRatePercent: 0,
    adSpendCpa: 0,
  }), [
    productPrice,
    outputs.inboundPlacementFeePerUnit,
    outputs.thirdPartyPrepFeePerUnit,
    outputs.holidayPeakSurchargePerUnit,
    outputs.fuelSurchargePerUnit,
    outputs.lowInventoryFeePerUnit,
    standardFbaFee,
  ]);

  const receiptOutputs: CalculatorOutputs = useMemo(() => {
    return calculateOrderMetrics(receiptInputs);
  }, [receiptInputs]);

  // Unit revenue allocation segments for Section B progress bar
  const feeAllocation = useMemo(() => {
    const price = Math.max(0.01, productPrice);
    const basePct = Math.min(100, (standardFbaFee / price) * 100);
    const structuralPct = Math.min(100 - basePct, (outputs.structuralSurchargesPerUnit / price) * 100);
    const avoidablePct = Math.min(100 - basePct - structuralPct, (outputs.avoidableSurchargesPerUnit / price) * 100);
    const remainingPct = Math.max(0, 100 - basePct - structuralPct - avoidablePct);
    return { basePct, structuralPct, avoidablePct, remainingPct };
  }, [productPrice, standardFbaFee, outputs.structuralSurchargesPerUnit, outputs.avoidableSurchargesPerUnit]);

  const stickyHud = (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 bg-[#110E1B]/95 backdrop-blur-md border-t border-white/10 px-4 py-3 text-white transition-all duration-300 md:hidden ${
        showStickyHud ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center justify-between gap-3 max-w-[1400px] mx-auto">
        <div>
          <div className="text-[11px] text-white/70 font-medium">2026 Fee Surcharge Drag</div>
          <div className="flex items-baseline gap-2">
            <span className="text-[16px] font-bold font-display text-white tabular-nums">
              {formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)}/mo
            </span>
            <span className="text-[11px] font-medium text-white/80 tabular-nums">
              +{formatMoney(outputs.totalNew2026FeesPerUnit, currencySymbol)}/u
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[11px] font-semibold transition-colors cursor-pointer"
          >
            {copiedSummary ? 'Copied' : 'Audit'}
          </button>
          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="p-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Share scenario"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={currencySymbol}
      badgeText="2026 Amazon Fee Audit"
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      recommendedRail={
        <RecommendedToolsRail
          currentSlug={route.slug}
          categorySlug="ecommerce-shopify-calculators"
          toolSlugs={[
            'product-margin-calculator',
            'shopify-fee-calculator',
            'us-cbp-de-minimis-800-suspension-calculator',
          ]}
        />
      }
      guideSection={
        <GuideAccordion
          title="Amazon FBA 2026 Low-Inventory, 3.5% Fuel & Inbound Guide"
          takeaways={AMAZON_FBA_TAKEAWAYS}
        >
          <div className="space-y-6 text-[13px] sm:text-[14px] text-[#3B374D] leading-relaxed text-left">
            <section>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-2">
                2026 Per-FNSKU Low-Inventory Rule &amp; Bulky Tier Expansion
              </h2>
              <p>
                Effective January 15, 2026, Amazon evaluates the 28-day historical days-of-supply threshold individually per <strong>FNSKU variation</strong> rather than at the parent-ASIN level, and includes small bulky and large bulky tiers. When both short-term (30-day) and long-term (90-day) supply fall under 28 days, every shipped unit of that FNSKU incurs $0.32–$1.85+ until replenished above 28 days (with Amazon&apos;s rolling 4-week shipment window change scheduled for February 1, 2027).
              </p>
            </section>

            <section>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-2">
                April 17, 2026 3.5% Fuel Surcharge Stacking on Q4 Holiday Peak Rates
              </h2>
              <p>
                On April 17, 2026, Amazon introduced a 3.5% fuel and logistics surcharge calculated directly on top of the FBA fulfillment fee (averaging ~$0.17/unit non-peak). During the October 15, 2026 – January 14, 2027 holiday peak window, that 3.5% surcharge stacks directly onto the higher peak fulfillment rates—adding ~$0.14 to $0.45+ per unit on top of the seasonal rate delta.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-2">
                January 1, 2026 End of US Prep/Labeling &amp; AWD Exemption
              </h2>
              <p>
                Amazon ended in-house FBA prep and item labeling services in the US on January 1, 2026, requiring sellers to poly-bag, bubble-wrap, and apply FNSKU barcodes upstream at the factory or a 3PL prep center. Meanwhile, sending bulk freight into Amazon Warehousing &amp; Distribution (AWD) with auto-replenishment (≥70% trailing 90 days) waives both low-inventory penalties and inbound placement split fees ($0.21–$2.16/unit).
              </p>
            </section>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <div className="space-y-8">
        {/* ========================================================================= */}
        {/* SECTION A: Dual-Card Studio Workbench (Inputs 7/12 | Cockpit 5/12)       */}
        {/* ========================================================================= */}
        <section aria-label="Amazon FBA Studio Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Input Studio (7 cols on desktop) */}
            <div className="lg:col-span-7 bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                {/* Header & Reset */}
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DCD8EC]">
                  <div className="flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-[#110E1B] shrink-0" />
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                      FBA Inventory &amp; Inbound Parameters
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

                {/* Segmented Preset Switcher */}
                <div className="mt-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC] gap-1">
                    {PRESETS.map((preset) => {
                      const active = activePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          title={preset.description}
                          className={`h-[34px] rounded-[8px] text-[12px] font-semibold transition-all cursor-pointer flex items-center justify-center truncate px-2 ${
                            active
                              ? 'bg-[#6929EC] text-white shadow-xs font-bold'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                        >
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Roomy 2-Column Inputs */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fba-monthly-units" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Monthly Units Sold
                    </label>
                    <NumericInput
                      id="fba-monthly-units"
                      value={monthlyUnitsSold}
                      onChange={setMonthlyUnitsSold}
                      step={50}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="fba-product-price" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Selling Price ({currencySymbol})
                    </label>
                    <NumericInput
                      id="fba-product-price"
                      value={productPrice}
                      onChange={setProductPrice}
                      step={1.00}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Historical Days of Supply Track */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                      Historical Days of Supply
                    </label>
                    <span className="text-[11.5px] text-[#5E5B70] font-medium">
                      Min(30-day, 90-day history)
                    </span>
                  </div>

                  <div className="grid grid-cols-4 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC]">
                    {SUPPLY_BRACKETS.map((b) => {
                      const selected = daysOfSupplyBracket === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setDaysOfSupplyBracket(b.id as any);
                            setActivePresetId('');
                          }}
                          className={`h-[38px] rounded-[9px] text-[12px] sm:text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                            selected
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                        >
                          {b.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[12px] px-1 pt-2 text-[#5E5B70]">
                    <span>
                      Low-stock surcharge:{' '}
                      <strong className="text-[#110E1B] font-bold">
                        {daysOfSupplyBracket === '28_plus'
                          ? '$0.00 / unit (Exempt)'
                          : `+${formatCurrency(outputs.lowInventoryFeePerUnit, currencySymbol)} / unit`}
                      </strong>
                    </span>
                    <span className="text-[#5E5B70] font-medium">
                      {daysOfSupplyBracket === '28_plus' ? '28+ days threshold met' : 'Need 28+ days to waive'}
                    </span>
                  </div>
                </div>

                {/* Inbound Placement Strategy Track */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                      Inbound Placement Strategy
                    </label>
                    <span className="text-[11.5px] text-[#5E5B70] font-medium">
                      Fulfillment network distribution
                    </span>
                  </div>

                  <div className="grid grid-cols-3 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC]">
                    {INBOUND_STRATEGIES.map((strat) => {
                      const selected = inboundStrategy === strat.id;
                      return (
                        <button
                          key={strat.id}
                          type="button"
                          onClick={() => {
                            setInboundStrategy(strat.id as any);
                            setActivePresetId('');
                          }}
                          className={`h-[38px] rounded-[9px] text-[11.5px] sm:text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center truncate px-1.5 ${
                            selected
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                        >
                          {strat.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[12px] px-1 pt-2 text-[#5E5B70]">
                    <span>
                      Placement fee:{' '}
                      <strong className="text-[#110E1B] font-bold">
                        {inboundStrategy === 'amazon_optimized'
                          ? '$0.00 / unit (Waived)'
                          : `+${formatCurrency(outputs.inboundPlacementFeePerUnit, currencySymbol)} / unit`}
                      </strong>
                    </span>
                    <span className="text-[#5E5B70] font-medium">
                      {inboundStrategy === 'amazon_optimized' ? '4+ splits optimal' : 'Split 4+ to waive fee'}
                    </span>
                  </div>
                </div>

                {/* Award-Winning Custom Dropdown & Base Fee */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Custom Studio Combobox Dropdown */}
                  <div>
                    <label htmlFor="fba-size-tier" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Amazon Size Tier
                    </label>
                    <div ref={tierDropdownRef} className="relative">
                      <button
                        type="button"
                        id="fba-size-tier"
                        role="combobox"
                        aria-expanded={isTierDropdownOpen}
                        aria-haspopup="listbox"
                        aria-controls="tier-listbox"
                        onClick={() => {
                          setIsTierDropdownOpen((prev) => !prev);
                          setDropdownFocusedIndex(SIZE_TIERS.findIndex((t) => t.id === sizeTier));
                        }}
                        className={`w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border px-4 flex items-center justify-between text-left transition-all cursor-pointer ${
                          isTierDropdownOpen
                            ? 'bg-white border-[#6929EC] ring-2 ring-[#6929EC]/20 shadow-xs'
                            : 'border-[#DCD8EC] hover:bg-white hover:border-[#6929EC]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Package className={`w-4 h-4 shrink-0 transition-colors ${isTierDropdownOpen ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                          <span className="text-[14px] font-semibold text-[#110E1B] truncate">
                            {SIZE_TIERS.find((t) => t.id === sizeTier)?.label || sizeTier}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11.5px] font-mono text-[#86829A] tabular-nums hidden sm:inline">
                            ${standardFbaFee.toFixed(2)}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isTierDropdownOpen ? 'rotate-180 text-[#6929EC]' : 'text-[#86829A]'
                            }`}
                          />
                        </div>
                      </button>

                      <AnimatePresence>
                        {isTierDropdownOpen && (
                          <motion.div
                            id="tier-listbox"
                            initial={{ opacity: 0, y: -4, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -4, scale: 0.98 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-[16px] border border-[#DCD8EC] shadow-[0_20px_50px_rgba(20,16,53,0.12)] p-2 space-y-1"
                            role="listbox"
                          >
                            <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#86829A] border-b border-[#DCD8EC]/60 pb-1.5 mb-1">
                              Select Classification
                            </div>
                            {SIZE_TIERS.map((tier, idx) => {
                              const selected = sizeTier === tier.id;
                              const isFocused = dropdownFocusedIndex === idx;
                              return (
                                <button
                                  key={tier.id}
                                  type="button"
                                  role="option"
                                  aria-selected={selected}
                                  onClick={() => {
                                    setSizeTier(tier.id as any);
                                    setStandardFbaFee(tier.baseFee);
                                    setActivePresetId('');
                                    setIsTierDropdownOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-left transition-all cursor-pointer ${
                                    selected
                                      ? 'bg-[#F5F2FD] text-[#6929EC] font-bold shadow-2xs'
                                      : isFocused
                                      ? 'bg-[#F8F7FA] text-[#110E1B]'
                                      : 'text-[#2B273C] hover:bg-[#F8F7FA] hover:text-[#110E1B]'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <Package className={`w-4 h-4 shrink-0 ${selected ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                                    <div className="truncate">
                                      <span className={`text-[13.5px] block truncate ${selected ? 'font-bold text-[#6929EC]' : 'font-semibold text-[#110E1B]'}`}>
                                        {tier.label}
                                      </span>
                                      <span className="text-[11px] text-[#86829A] font-normal">
                                        {tier.weight}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0 ml-2">
                                    <span className={`text-[12px] tabular-nums font-semibold ${selected ? 'text-[#5B1FD6]' : 'text-[#86829A]'}`}>
                                      ${tier.baseFee.toFixed(2)} base
                                    </span>
                                    {selected && <Check className="w-4 h-4 text-[#6929EC] shrink-0" />}
                                  </div>
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Base Pick & Pack Fee */}
                  <div>
                    <label htmlFor="fba-standard-fee" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Base Pick &amp; Pack Fee ({currencySymbol})
                    </label>
                    <NumericInput
                      id="fba-standard-fee"
                      value={standardFbaFee}
                      onChange={setStandardFbaFee}
                      step={0.25}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* 2026 Structural Fee Toggles: 3.5% Fuel, Q4 Peak & 3PL Prep */}
                <div className="mt-5 pt-4 border-t border-[#DCD8EC] grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeFuelSurcharge}
                    onClick={() => {
                      setIncludeFuelSurcharge((prev) => !prev);
                      setActivePresetId('');
                    }}
                    className={`p-3 rounded-[12px] border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      includeFuelSurcharge
                        ? 'bg-[#F5F2FD] border-[#6929EC]/50 text-[#110E1B]'
                        : 'bg-[#F8F7FA] border-[#DCD8EC] text-[#5E5B70]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold">3.5% Fuel Surcharge</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${includeFuelSurcharge ? 'bg-[#6929EC] text-white' : 'bg-[#DCD8EC] text-[#4E4A60]'}`}>
                        {includeFuelSurcharge ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#5E5B70] mt-1 tabular-nums">
                      Apr 17, 2026 ({formatMoney(outputs.fuelSurchargePerUnit, currencySymbol)}/u)
                    </span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isHolidayPeak}
                    onClick={() => {
                      setIsHolidayPeak((prev) => !prev);
                      setActivePresetId('');
                    }}
                    className={`p-3 rounded-[12px] border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isHolidayPeak
                        ? 'bg-[#F5F2FD] border-[#6929EC]/50 text-[#110E1B]'
                        : 'bg-[#F8F7FA] border-[#DCD8EC] text-[#5E5B70]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold">Q4 Peak Window</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${isHolidayPeak ? 'bg-[#6929EC] text-white' : 'bg-[#DCD8EC] text-[#4E4A60]'}`}>
                        {isHolidayPeak ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#5E5B70] mt-1 tabular-nums">
                      Oct 15–Jan 14 ({formatMoney(outputs.holidayPeakSurchargePerUnit, currencySymbol)}/u)
                    </span>
                  </button>

                  <div className="p-2.5 rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] flex flex-col justify-between">
                    <label htmlFor="fba-prep-fee" className="text-[12px] font-bold text-[#110E1B] block">
                      3PL Prep / Label ({currencySymbol}/u)
                    </label>
                    <NumericInput
                      id="fba-prep-fee"
                      value={thirdPartyPrepFeePerUnit}
                      onChange={(val) => {
                        setThirdPartyPrepFeePerUnit(Math.max(0, val));
                        setActivePresetId('');
                      }}
                      step={0.10}
                      className="w-full h-[32px] mt-1 rounded-[8px] bg-white border border-[#DCD8EC] px-2.5 text-[13px] font-semibold text-[#110E1B] tabular-nums focus:border-[#6929EC] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Quick Reference */}
              <div className="mt-6 pt-4 border-t border-[#DCD8EC] flex items-center justify-between text-[11.5px] text-[#5E5B70]">
                <span>Amazon FBA 2026 Stacked Schedule</span>
                <span className="font-semibold text-[#6929EC]">Per-FNSKU 28d • +3.5% Fuel • US Prep End</span>
              </div>
            </div>

            {/* Right Card: Electric Purple Studio Results Cockpit (5 cols on desktop) */}
            <div className="lg:col-span-5 rounded-[20px] bg-gradient-to-b from-[#6929EC] to-[#4F14C7] p-6 sm:p-7 text-white shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] flex flex-col justify-between relative overflow-hidden">
              <div className="space-y-4">
                {/* Cockpit Top Bar */}
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/20">
                  <span className="text-[13px] font-semibold text-white/90">
                    2026 Amazon Fee Drag &amp; Surcharge Audit
                  </span>

                  {/* Monthly vs Unit Toggle */}
                  <div className="inline-flex rounded-[8px] bg-white/10 p-0.5 border border-white/15">
                    <button
                      type="button"
                      onClick={() => setViewMode('monthly')}
                      className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer ${
                        viewMode === 'monthly'
                          ? 'bg-white text-[#110E1B] shadow-2xs'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      Monthly store
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('unit')}
                      className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer ${
                        viewMode === 'unit'
                          ? 'bg-white text-[#110E1B] shadow-2xs'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      Per unit
                    </button>
                  </div>
                </div>

                {/* Hero Total 2026 Surcharges & Landed FBA Display */}
                <div>
                  <span className="block text-[12px] font-medium text-white/80 uppercase tracking-wider">
                    {viewMode === 'monthly'
                      ? `Combined 2026 Surcharges (${monthlyUnitsSold.toLocaleString()} units/mo)`
                      : 'Combined 2026 Surcharges / Shipped Unit'}
                  </span>

                  <div className="flex items-baseline justify-between gap-2 mt-1 flex-wrap">
                    <div className="font-display text-[40px] sm:text-[46px] font-bold text-white tabular-nums tracking-tight leading-none">
                      <OdometerNumber
                        value={
                          viewMode === 'monthly'
                            ? formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)
                            : formatMoney(outputs.totalNew2026FeesPerUnit, currencySymbol)
                        }
                      />
                      <span className="text-[18px] sm:text-[20px] font-medium text-white/70 ml-1">
                        {viewMode === 'monthly' ? '/mo' : '/u'}
                      </span>
                    </div>

                    <div className="text-right">
                      <div className="text-[15px] font-bold text-white tabular-nums">
                        {outputs.totalMonthly2026FeeDrag > 0
                          ? `${formatMoney(outputs.annualFeeDrag, currencySymbol)}/yr impact`
                          : 'Surcharge Free'}
                      </div>
                      <div className="text-[12px] text-white/75 font-medium mt-0.5">
                        {outputs.monthlyAvoidableSurcharges > 0
                          ? `${formatMoney(outputs.monthlyAvoidableSurcharges, currencySymbol)}/mo avoidable (${outputs.marginErosionPercent.toFixed(1)}% drag)`
                          : `${outputs.marginErosionPercent.toFixed(1)}% structural drag`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 Clean Ruled Metric Columns (No Nested Card Boxes) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Low-Inventory</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.lowInventoryFeePerUnit, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      {outputs.isPenaltyExempt ? '$0 Exempt' : 'Per FNSKU'}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Inbound Split</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.inboundPlacementFeePerUnit, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      {inboundStrategy === 'amazon_optimized' ? '$0 Waived' : 'Placement fee'}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Fuel + Peak + Prep</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.structuralSurchargesPerUnit, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      +{formatMoney(outputs.fuelSurchargePerUnit, currencySymbol)} fuel
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Total FBA Fee</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.totalFbaFeesPerUnit, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      Base {formatMoney(standardFbaFee, currencySymbol)} + 2026
                    </span>
                  </div>
                </div>

                {/* Actionable Insights: Ruled Rows (No Nested Card Boxes) */}
                <div className="mt-4 pt-3 border-t border-white/15 space-y-2">
                  <div className="flex items-center justify-between text-[12px] font-bold text-white/90">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-white" />
                      {outputs.monthlyAvoidableSurcharges > 0
                        ? 'Ways to Eliminate Avoidable Surcharges'
                        : 'Low-Stock & Split Penalties Exempt'}
                    </span>
                    {outputs.monthlyAvoidableSurcharges > 0 && (
                      <span className="text-[11.5px] text-white/80 font-medium">
                        Saves {formatMoney(outputs.monthlyAvoidableSurcharges, currencySymbol)}/mo
                      </span>
                    )}
                  </div>

                  {outputs.monthlyAvoidableSurcharges > 0 ? (
                    <div className="divide-y divide-white/15 text-[13px] pt-1">
                      {/* Action 1: Reorder Buffer */}
                      <div className="py-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-white/70 font-medium">Reorder Target (Buffer)</div>
                          <div className="font-bold text-white tabular-nums">+{outputs.reorderTargetUnitsToExempt} units</div>
                        </div>
                        <div className="text-[11.5px] text-white/80 font-medium text-right">
                          Lifts FNSKU &gt;28d • Saves {formatMoney(outputs.monthlyLowInventoryPenalty, currencySymbol)}/mo
                        </div>
                      </div>

                      {/* Action 2: Placement Split */}
                      <div className="py-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-white/70 font-medium">Optimized Inbound</div>
                          <div className="font-bold text-white">4+ Split Locations / AWD</div>
                        </div>
                        <div className="text-[11.5px] text-white/80 font-medium text-right">
                          Waives placement • Saves {formatMoney(outputs.monthlyInboundPlacementCost, currencySymbol)}/mo
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 text-[12.5px] text-white/85 leading-relaxed">
                      Keeping 28+ days of FNSKU supply and 4+ split destinations saves <strong>{formatMoney(monthlyUnitsSold * (sizeTier === 'large_bulky' ? 4.01 : 1.39), currencySymbol)}/mo</strong> in avoidable penalties.
                    </div>
                  )}
                </div>
              </div>

              {/* Cockpit Actions Bar */}
              <div className="pt-4 mt-2 border-t border-white/20 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="px-3.5 py-2 rounded-[10px] bg-white text-[#110E1B] text-[12px] font-bold hover:bg-[#F4F1FF] transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-[#110E1B]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSummary ? 'Copied Audit' : 'Copy Audit Summary'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="px-3 py-2 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsReceiptModalOpen(true)}
                    className="px-3 py-2 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
                    title="Generate Shareable Audit Receipt"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="px-3 py-2 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION B: Unit Revenue Allocation Progress Bar                          */}
        {/* ========================================================================= */}
        <section aria-label="Unit Revenue Allocation" className="bg-white rounded-[20px] p-5 sm:p-7 border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] tracking-tight">
                Unit Revenue Allocation &amp; Fee Drag
              </h2>
              <p className="text-[12.5px] text-[#5E5B70] mt-0.5">
                Proportional breakdown of each {formatCurrency(productPrice, currencySymbol)} unit sale absorbed by Amazon fulfillment fees.
              </p>
            </div>
            <div className="text-right font-mono text-[13px] font-bold text-[#110E1B]">
              Total FBA Fee: {formatCurrency(outputs.totalFbaFeesPerUnit, currencySymbol)} ({((outputs.totalFbaFeesPerUnit / Math.max(0.01, productPrice)) * 100).toFixed(1)}%)
            </div>
          </div>

          {/* Multi-Segment Linear Bar */}
          <div className="w-full h-3 rounded-full bg-[#F4F1FA] overflow-hidden flex border border-[#DCD8EC]">
            <div
              style={{ width: `${feeAllocation.basePct}%` }}
              className="h-full bg-[#6929EC] transition-all duration-300"
              title={`Base Pick & Pack: ${feeAllocation.basePct.toFixed(1)}%`}
            />
            <div
              style={{ width: `${feeAllocation.structuralPct}%` }}
              className="h-full bg-[#A47DF6] transition-all duration-300"
              title={`Peak + 3.5% Fuel + 3PL Prep: ${feeAllocation.structuralPct.toFixed(1)}%`}
            />
            <div
              style={{ width: `${feeAllocation.avoidablePct}%` }}
              className="h-full bg-[#E5484D] transition-all duration-300"
              title={`Low-Inventory + Inbound Split: ${feeAllocation.avoidablePct.toFixed(1)}%`}
            />
            <div
              style={{ width: `${feeAllocation.remainingPct}%` }}
              className="h-full bg-[#E8E5F3] transition-all duration-300"
              title={`Gross Revenue Margin: ${feeAllocation.remainingPct.toFixed(1)}%`}
            />
          </div>

          {/* Typographic Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-3 border-t border-[#DCD8EC]/60 text-[12px]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#6929EC] shrink-0" />
              <div>
                <span className="text-[#5E5B70] block">Base FBA</span>
                <span className="font-bold text-[#110E1B] tabular-nums">
                  {formatCurrency(standardFbaFee, currencySymbol)} ({feeAllocation.basePct.toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A47DF6] shrink-0" />
              <div>
                <span className="text-[#5E5B70] block">Fuel + Peak + Prep</span>
                <span className="font-bold text-[#110E1B] tabular-nums">
                  {formatCurrency(outputs.structuralSurchargesPerUnit, currencySymbol)} ({feeAllocation.structuralPct.toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E5484D] shrink-0" />
              <div>
                <span className="text-[#5E5B70] block">Avoidable Penalties</span>
                <span className="font-bold text-[#110E1B] tabular-nums">
                  {formatCurrency(outputs.avoidableSurchargesPerUnit, currencySymbol)} ({feeAllocation.avoidablePct.toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#86829A] shrink-0" />
              <div>
                <span className="text-[#5E5B70] block">Revenue Retained</span>
                <span className="font-bold text-[#110E1B] tabular-nums">
                  {formatCurrency(Math.max(0, productPrice - outputs.totalFbaFeesPerUnit), currencySymbol)} ({feeAllocation.remainingPct.toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION C: 4-Tab Interactive Analysis Suite                             */}
        {/* ========================================================================= */}
        <section aria-label="Amazon FBA Deep Dive Analysis" className="bg-white rounded-[20px] p-5 sm:p-7 border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] text-left">
          {/* Tabs Navigation Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DCD8EC]">
            <div>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] tracking-tight">
                2026 Amazon Fee Schedules &amp; Inbound Architecture
              </h2>
              <p className="text-[12.5px] text-[#5E5B70] mt-0.5">
                Technical rate tables, buffer inventory modeling, and AWD waiver compliance.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F4F1FA] rounded-[10px] border border-[#DCD8EC] self-start sm:self-auto">
              {[
                { id: 'schedules', label: 'Fee Schedules', icon: BarChart3 },
                { id: 'placement', label: 'Placement Matrix', icon: Truck },
                { id: 'buffer', label: 'Buffer Optimization', icon: Layers },
                { id: 'awd', label: 'AWD Rules', icon: Sparkles },
              ].map((tab) => {
                const IconComponent = tab.icon;
                const active = activeAnalysisTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveAnalysisTab(tab.id as any)}
                    className={`h-[32px] px-3 rounded-[7px] text-[12px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-white text-[#110E1B] shadow-2xs font-bold'
                        : 'text-[#5E5B70] hover:text-[#110E1B]'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5 text-[#6929EC]" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab 1: Official Fee Schedules Table */}
          {activeAnalysisTab === 'schedules' && (
            <div className="mt-5 space-y-4">
              <div className="overflow-x-auto rounded-[14px] border border-[#DCD8EC]">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[#110E1B] font-bold">
                    <tr>
                      <th className="py-3 px-4">Historical Days of Supply</th>
                      <th className="py-3 px-4">Small Standard (&lt;16 oz)</th>
                      <th className="py-3 px-4">Large Standard (&lt;3 lbs)</th>
                      <th className="py-3 px-4">Large Standard (3–20 lbs)</th>
                      <th className="py-3 px-4">Large Bulky / Oversize</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC] text-[#2B273C]">
                    <tr className="hover:bg-[#FAF9FD]/50">
                      <td className="py-3 px-4 font-bold text-[#110E1B]">&lt; 14 Days</td>
                      <td className="py-3 px-4 font-semibold text-[#110E1B]">$0.89 / unit</td>
                      <td className="py-3 px-4 font-semibold text-[#110E1B]">$0.97 / unit</td>
                      <td className="py-3 px-4 font-semibold text-[#110E1B]">$1.11 / unit</td>
                      <td className="py-3 px-4 font-semibold text-[#110E1B]">$1.85 / unit</td>
                    </tr>
                    <tr className="hover:bg-[#FAF9FD]/50">
                      <td className="py-3 px-4 font-bold text-[#110E1B]">14–20 Days</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.63 / unit</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.70 / unit</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.87 / unit</td>
                      <td className="py-3 px-4 text-[#2B273C]">$1.25 / unit</td>
                    </tr>
                    <tr className="hover:bg-[#FAF9FD]/50">
                      <td className="py-3 px-4 font-bold text-[#110E1B]">21–27 Days</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.32 / unit</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.36 / unit</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.47 / unit</td>
                      <td className="py-3 px-4 text-[#2B273C]">$0.65 / unit</td>
                    </tr>
                    <tr className="bg-[#F5F2FD]/40 hover:bg-[#F5F2FD]/60">
                      <td className="py-3 px-4 font-bold text-[#6929EC]">28+ Days</td>
                      <td className="py-3 px-4 text-[#6929EC] font-bold">$0.00 (Exempt)</td>
                      <td className="py-3 px-4 text-[#6929EC] font-bold">$0.00 (Exempt)</td>
                      <td className="py-3 px-4 text-[#6929EC] font-bold">$0.00 (Exempt)</td>
                      <td className="py-3 px-4 text-[#6929EC] font-bold">$0.00 (Exempt)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[12px] text-[#5E5B70]">
                Note: Evaluated per individual FNSKU (Jan 15, 2026) whenever both 30-day and 90-day supply metrics drop below 28 days. Verify exact SKU tiering in Seller Central Fee Preview; a 3.5% fuel &amp; logistics surcharge (Apr 17, 2026) stacks separately on base &amp; Q4 peak fulfillment fees.
              </p>
            </div>
          )}

          {/* Tab 2: Inbound Placement Strategy Matrix */}
          {activeAnalysisTab === 'placement' && (
            <div className="mt-5 space-y-4">
              <div className="overflow-x-auto rounded-[14px] border border-[#DCD8EC]">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[#110E1B] font-bold">
                    <tr>
                      <th className="py-3 px-4">Placement Strategy</th>
                      <th className="py-3 px-4">Destinations</th>
                      <th className="py-3 px-4">Standard Size Fee</th>
                      <th className="py-3 px-4">Bulky / Oversize Fee</th>
                      <th className="py-3 px-4">Fee Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC] text-[#2B273C]">
                    <tr className="bg-[#F5F2FD]/40 hover:bg-[#F5F2FD]/60">
                      <td className="py-3 px-4 font-bold text-[#6929EC]">Amazon-Optimized</td>
                      <td className="py-3 px-4">4+ fulfillment centers</td>
                      <td className="py-3 px-4 font-bold text-[#6929EC]">$0.00 / unit</td>
                      <td className="py-3 px-4 font-bold text-[#6929EC]">$0.00 / unit</td>
                      <td className="py-3 px-4 font-bold text-[#6929EC]">100% Free</td>
                    </tr>
                    <tr className="hover:bg-[#FAF9FD]/50">
                      <td className="py-3 px-4 font-bold text-[#110E1B]">Partial Split</td>
                      <td className="py-3 px-4">2–3 fulfillment centers</td>
                      <td className="py-3 px-4">$0.12–$0.20 / unit</td>
                      <td className="py-3 px-4">$0.68 / unit</td>
                      <td className="py-3 px-4 text-[#5E5B70]">Standard Surcharge</td>
                    </tr>
                    <tr className="hover:bg-[#FAF9FD]/50">
                      <td className="py-3 px-4 font-bold text-[#110E1B]">Single Destination</td>
                      <td className="py-3 px-4">1 fulfillment center</td>
                      <td className="py-3 px-4 font-semibold text-[#110E1B]">$0.21–$0.42 / unit</td>
                      <td className="py-3 px-4 font-semibold text-[#110E1B]">$2.16 / unit</td>
                      <td className="py-3 px-4 text-[#110E1B] font-semibold">Maximum Fee</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Buffer Optimization */}
          {activeAnalysisTab === 'buffer' && (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6929EC] block mb-1">
                    Daily Sales Run Rate
                  </span>
                  <div className="text-[20px] font-bold text-[#110E1B] tabular-nums">
                    {(monthlyUnitsSold / 30).toFixed(1)} units/day
                  </div>
                  <p className="text-[12px] text-[#5E5B70] mt-1 leading-relaxed">
                    Based on current volume of {monthlyUnitsSold.toLocaleString()} units sold per 30-day billing cycle.
                  </p>
                </div>

                <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6929EC] block mb-1">
                    35-Day Exemption Buffer
                  </span>
                  <div className="text-[20px] font-bold text-[#110E1B] tabular-nums">
                    {outputs.reorderTargetUnitsToExempt} units
                  </div>
                  <p className="text-[12px] text-[#5E5B70] mt-1 leading-relaxed">
                    Target physical on-hand inventory required to maintain safe distance above the 28-day fee cliff.
                  </p>
                </div>

                <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6929EC] block mb-1">
                    Monthly Avoidable Savings
                  </span>
                  <div className="text-[20px] font-bold text-[#6929EC] tabular-nums">
                    {formatMoney(outputs.monthlyAvoidableSurcharges, currencySymbol)}/mo
                  </div>
                  <p className="text-[12px] text-[#5E5B70] mt-1 leading-relaxed">
                    Low-inventory &amp; placement fees recouped by keeping 28+ days per FNSKU and 4+ splits.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: AWD Automated Exemption Rules */}
          {activeAnalysisTab === 'awd' && (
            <div className="mt-5 space-y-4 text-[13px] text-[#3B374D] leading-relaxed">
              <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC] space-y-2">
                <h3 className="font-bold text-[#110E1B] text-[15px]">
                  Amazon Warehousing &amp; Distribution (AWD) Exemption Checklist
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-[#5E5B70]">
                  <li>
                    <strong>Automatic Fee Waiver:</strong> Products auto-replenished from AWD storage facilities into Prime FBA centers are 100% exempt from the low-inventory surcharge.
                  </li>
                  <li>
                    <strong>Zero Inbound Placement Fees:</strong> Sending palletized freight directly into AWD facilities avoids the $0.21–$0.42/unit single-destination fee.
                  </li>
                  <li>
                    <strong>Storage Cost Arbitrage:</strong> AWD off-site bulk storage rates ($0.48/cu ft) are significantly lower than peak Prime FBA storage rates ($2.40/cu ft).
                  </li>
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Shareable Receipt Canvas Modal */}
      <ReceiptCanvasModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        inputs={receiptInputs}
        outputs={receiptOutputs}
        platformName={`Amazon FBA: ${SIZE_TIERS.find((t) => t.id === sizeTier)?.label || sizeTier}`}
        currencySymbol={currencySymbol}
        toolTitle="Amazon FBA Fee & Surcharge Audit"
      />
    </ToolPageTemplate>
  );
};

export default AmazonFbaLowInventoryPage;
