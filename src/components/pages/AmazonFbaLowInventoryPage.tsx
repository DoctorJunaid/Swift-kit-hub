import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { OdometerNumber } from '../common/OdometerNumber';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateAmazonFbaLowInventoryMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { trackEvent } from '../../utils/analytics';
import {
  Boxes,
  Package,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Share2,
  Check,
  ChevronDown,
  Copy,
  Download,
  Truck,
  TrendingDown,
  ArrowRight,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AMAZON_FBA_TAKEAWAYS = [
  'The 28-Day Historical Supply Cliff: Amazon levies a per-unit fee of $0.32–$1.11 whenever both your 30-day and 90-day historical supply ratios fall below 28 days.',
  'Inbound Placement Strategy: Shipping to a single fulfillment center (Minimal Split) incurs up to $0.42/unit ($2.16 on bulky items). Selecting 4+ split destinations waives this placement fee to $0.00.',
  'AWD Waiver Exemption: Enrolling inventory into Amazon Warehousing & Distribution (AWD) automatically waives low-inventory and inbound placement surcharges.',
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
}

const PRESETS: AmazonPreset[] = [
  {
    id: 'severe-stockout',
    name: 'Severe (<14d)',
    description: 'Under 14 days supply, single inbound destination',
    monthlyUnitsSold: 500,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: 'under_14',
    inboundStrategy: 'minimal_single',
    productPrice: 29.99,
    standardFbaFee: 3.75,
  },
  {
    id: 'moderate-penalty',
    name: 'Moderate (14–20d)',
    description: '14–20 days supply, partial split (2–3 locations)',
    monthlyUnitsSold: 1000,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: '14_to_20',
    inboundStrategy: 'partial_split',
    productPrice: 34.99,
    standardFbaFee: 4.15,
  },
  {
    id: 'healthy-exempt',
    name: 'Healthy ($0 Fee)',
    description: '28+ days supply, Amazon-optimized split (4+ locations)',
    monthlyUnitsSold: 800,
    sizeTier: 'large_standard_under_3lb',
    daysOfSupplyBracket: '28_plus',
    inboundStrategy: 'amazon_optimized',
    productPrice: 29.99,
    standardFbaFee: 3.75,
  },
  {
    id: 'bulky-stockout',
    name: 'Bulky Oversize',
    description: 'Large bulky product under 14 days supply',
    monthlyUnitsSold: 300,
    sizeTier: 'large_bulky',
    daysOfSupplyBracket: 'under_14',
    inboundStrategy: 'minimal_single',
    productPrice: 89.00,
    standardFbaFee: 9.50,
  },
];

const SIZE_TIERS = [
  { id: 'small_standard', label: 'Small Standard (< 16 oz)', baseFee: 3.22 },
  { id: 'large_standard_under_3lb', label: 'Large Standard (< 3 lbs)', baseFee: 3.75 },
  { id: 'large_standard_over_3lb', label: 'Large Standard (3 to 20 lbs)', baseFee: 4.85 },
  { id: 'large_bulky', label: 'Large Bulky / Oversize', baseFee: 9.50 },
] as const;

const SUPPLY_BRACKETS = [
  { id: 'under_14', label: '< 14 Days', penaltyText: 'Severe penalty' },
  { id: '14_to_20', label: '14–20 Days', penaltyText: 'Moderate penalty' },
  { id: '21_to_27', label: '21–27 Days', penaltyText: 'Minor penalty' },
  { id: '28_plus', label: '28+ Days', penaltyText: '100% Exempt' },
] as const;

const INBOUND_STRATEGIES = [
  {
    id: 'amazon_optimized',
    title: 'Amazon-Optimized',
    sub: '4+ locations (Waived)',
    isFree: true,
  },
  {
    id: 'partial_split',
    title: 'Partial Split',
    sub: '2–3 locations',
    isFree: false,
  },
  {
    id: 'minimal_single',
    title: 'Minimal Split',
    sub: 'Single destination',
    isFree: false,
  },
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

/**
 * Resilient NumericInput component:
 * 1. Auto-selects on focus (eliminates the "01" typing bug).
 * 2. Allows empty state while typing without immediately defaulting to 0.
 * 3. Strips redundant leading zeroes gracefully.
 */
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

  const [activePresetId, setActivePresetId] = useState<string>('severe-stockout');
  const [viewMode, setViewMode] = useState<'monthly' | 'unit'>('monthly');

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
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [isTierDropdownOpen, setIsTierDropdownOpen] = useState<boolean>(false);
  const tierDropdownRef = useRef<HTMLDivElement>(null);
  const showStickyHud = useStickyHudScroll();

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
  }, [isTierDropdownOpen]);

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
      `Amazon FBA 2026 Fee & Inventory Audit (${PRESETS.find((p) => p.id === activePresetId)?.name || 'Custom'})`,
      `Monthly Order Volume: ${monthlyUnitsSold.toLocaleString()} units`,
      `Size Tier: ${SIZE_TIERS.find((t) => t.id === sizeTier)?.label || sizeTier}`,
      `Days of Supply Ratio: ${SUPPLY_BRACKETS.find((b) => b.id === daysOfSupplyBracket)?.label || daysOfSupplyBracket}`,
      `Inbound Strategy: ${INBOUND_STRATEGIES.find((s) => s.id === inboundStrategy)?.title || inboundStrategy}`,
      `Low-Inventory Fee Surcharge: ${formatMoney(outputs.lowInventoryFeePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyLowInventoryPenalty, currencySymbol)}/mo)`,
      `Inbound Placement Surcharge: ${formatMoney(outputs.inboundPlacementFeePerUnit, currencySymbol)}/unit (${formatMoney(outputs.monthlyInboundPlacementCost, currencySymbol)}/mo)`,
      `Base FBA Pick & Pack Fee: ${formatMoney(standardFbaFee, currencySymbol)}/unit`,
      `Total Landed FBA Cost: ${formatMoney(outputs.totalFbaFeesPerUnit, currencySymbol)}/unit`,
      `Combined 2026 Fee Surcharge: ${formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)}/mo (${formatMoney(outputs.annualFeeDrag, currencySymbol)}/yr)`,
      `Gross Margin Erosion: ${formatPercent(outputs.marginErosionPercent)}`,
      `Safety Reorder Target: ${outputs.reorderTargetUnitsToExempt} units (35-day safety buffer)`,
      `Exemption Status: ${outputs.isPenaltyExempt ? '100% Exempt ($0.00)' : 'Active Surcharge Drag'}`,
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
      ['Historical Supply Ratio', SUPPLY_BRACKETS.find((b) => b.id === daysOfSupplyBracket)?.label || daysOfSupplyBracket, 'Min(30-day, 90-day)'],
      ['Inbound Placement Strategy', INBOUND_STRATEGIES.find((s) => s.id === inboundStrategy)?.title || inboundStrategy, 'Fulfillment network split'],
      ['Low-Inventory Surcharge', outputs.lowInventoryFeePerUnit.toFixed(2), `${currencySymbol}/unit penalty`],
      ['Inbound Placement Surcharge', outputs.inboundPlacementFeePerUnit.toFixed(2), `${currencySymbol}/unit fee`],
      ['Total 2026 Surcharges (Per Unit)', outputs.totalNew2026FeesPerUnit.toFixed(2), `${currencySymbol}/unit combined`],
      ['Standard FBA Pick & Pack Fee', standardFbaFee.toFixed(2), `${currencySymbol}/unit base fee`],
      ['Total Landed FBA Fee Per Unit', outputs.totalFbaFeesPerUnit.toFixed(2), `${currencySymbol}/unit total`],
      ['Monthly Avoidable Fee Drag', outputs.totalMonthly2026FeeDrag.toFixed(2), `${currencySymbol}/month`],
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
            <span className="text-[11px] font-medium text-[#56D39A] tabular-nums">
              +{formatMoney(outputs.totalNew2026FeesPerUnit, currencySymbol)}/u
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[11px] font-medium transition-colors cursor-pointer"
          >
            {copiedSummary ? 'Copied' : 'Audit'}
          </button>
          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="p-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Share scenario"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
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
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
    >
      <div className="space-y-10">
        {/* Dual-Card High-Impact Workbench */}
        <section aria-label="Amazon FBA Inventory & Placement Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Card: Input Studio */}
            <div className="bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                {/* Mobile-Only Hero POV Result Banner */}
                <div className="lg:hidden rounded-[16px] bg-gradient-to-b from-[#6929EC] to-[#4F14C7] p-4 text-white shadow-[0_10px_24px_-6px_rgba(105,41,236,0.35)] mb-5">
                  <div className="pb-2 border-b border-white/20 flex items-center justify-between">
                    <span className="text-[12.5px] text-white/90 font-medium">
                      2026 Amazon Fee Drag ({monthlyUnitsSold.toLocaleString()} units/mo)
                    </span>
                    <span className="text-[11.5px] text-white/90 font-bold tabular-nums">
                      {outputs.totalNew2026FeesPerUnit > 0
                        ? `+${formatCurrency(outputs.totalNew2026FeesPerUnit, currencySymbol)}/u`
                        : '$0 Fee Drag'}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 mt-2">
                    <div className="font-display text-[28px] sm:text-[32px] font-bold text-white tabular-nums tracking-tight">
                      <OdometerNumber value={formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)} />
                      <span className="text-[16px] font-medium text-white/80">/mo</span>
                    </div>
                    <div className="text-[12px] font-medium text-white/80 tabular-nums">
                      {outputs.totalNew2026FeesPerUnit > 0
                        ? `${formatMoney(outputs.annualFeeDrag, currencySymbol)}/yr`
                        : 'Exempt'}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-white/20 text-center">
                    <div>
                      <span className="block text-[10.5px] text-white/70">Low-Stock Fee</span>
                      <span className="text-[12.5px] font-bold text-white tabular-nums">
                        {formatMoney(outputs.lowInventoryFeePerUnit, currencySymbol)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10.5px] text-white/70">Inbound Split</span>
                      <span className="text-[12.5px] font-bold text-white tabular-nums">
                        {formatMoney(outputs.inboundPlacementFeePerUnit, currencySymbol)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10.5px] text-white/70">Total FBA Fee</span>
                      <span className="text-[12.5px] font-bold text-white tabular-nums">
                        {formatMoney(outputs.totalFbaFeesPerUnit, currencySymbol)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Header & Quick Presets */}
                <div className="space-y-3 pb-4 border-b border-[#DCD8EC]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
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

                  {/* Preset Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {PRESETS.map((preset) => {
                      const active = activePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          title={preset.description}
                          className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold transition-colors cursor-pointer border ${
                            active
                              ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-2xs'
                              : 'bg-white text-[#2B273C] border-[#DCD8EC] hover:border-[#6929EC]/40 hover:bg-[#FAF9FD]'
                          }`}
                        >
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Roomy 2-Column Inputs */}
                <div className="mt-5 grid grid-cols-2 gap-4">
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

                {/* Historical Days of Supply */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                      Historical Days of Supply
                    </label>
                    <span className="text-[11.5px] text-[#5E5B70] font-medium">
                      Min(30-day, 90-day history)
                    </span>
                  </div>

                  {/* Sleek Segmented Pill Track */}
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

                  {/* Clean Contextual Status Caption */}
                  <div className="flex items-center justify-between text-[12px] px-1 pt-2 text-[#5E5B70]">
                    <span>
                      Low-stock surcharge:{' '}
                      <strong className={daysOfSupplyBracket === '28_plus' ? 'text-emerald-700 font-extrabold' : 'text-[#110E1B] font-bold'}>
                        {daysOfSupplyBracket === '28_plus'
                          ? '$0.00 / unit (Exempt)'
                          : `+${formatCurrency(outputs.lowInventoryFeePerUnit, currencySymbol)} / unit`}
                      </strong>
                    </span>
                    <span className={daysOfSupplyBracket === '28_plus' ? 'text-emerald-700 font-semibold' : 'text-[#6929EC] font-semibold'}>
                      {daysOfSupplyBracket === '28_plus' ? '✓ Surcharge waived' : 'Need 28+ days to waive'}
                    </span>
                  </div>
                </div>

                {/* Inbound Placement Strategy */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                      Inbound Placement Strategy
                    </label>
                    <span className="text-[11.5px] text-[#5E5B70] font-medium">
                      Fulfillment destination splits
                    </span>
                  </div>

                  {/* Sleek Segmented Pill Track */}
                  <div className="grid grid-cols-3 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC]">
                    {[
                      { id: 'amazon_optimized', label: 'Optimized (4+ Splits)' },
                      { id: 'partial_split', label: 'Partial Split (2–3)' },
                      { id: 'minimal_single', label: 'Single Destination' },
                    ].map((strat) => {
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

                  {/* Clean Contextual Status Caption */}
                  <div className="flex items-center justify-between text-[12px] px-1 pt-2 text-[#5E5B70]">
                    <span>
                      Placement fee:{' '}
                      <strong className={inboundStrategy === 'amazon_optimized' ? 'text-emerald-700 font-extrabold' : 'text-[#110E1B] font-bold'}>
                        {inboundStrategy === 'amazon_optimized'
                          ? '$0.00 / unit (Waived)'
                          : `+${formatCurrency(outputs.inboundPlacementFeePerUnit, currencySymbol)} / unit`}
                      </strong>
                    </span>
                    <span className={inboundStrategy === 'amazon_optimized' ? 'text-emerald-700 font-semibold' : 'text-[#6929EC] font-semibold'}>
                      {inboundStrategy === 'amazon_optimized' ? '✓ Free across 4+ splits' : 'Split 4+ to waive fee'}
                    </span>
                  </div>
                </div>

                {/* Size Tier & Base FBA Fee */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        onClick={() => setIsTierDropdownOpen((prev) => !prev)}
                        className={`w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border px-4 flex items-center justify-between text-left transition-all cursor-pointer ${
                          isTierDropdownOpen
                            ? 'bg-white border-[#6929EC] ring-2 ring-[#6929EC]/20 shadow-xs'
                            : 'border-[#DCD8EC] hover:bg-white hover:border-[#6929EC]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Package className={`w-4 h-4 shrink-0 ${isTierDropdownOpen ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                          <span className="text-[14px] font-semibold text-[#110E1B] truncate">
                            {SIZE_TIERS.find((t) => t.id === sizeTier)?.label || sizeTier}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isTierDropdownOpen ? 'rotate-180 text-[#6929EC]' : 'text-[#86829A]'
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {isTierDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -4, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -4, scale: 0.98 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-white rounded-[14px] border border-[#DCD8EC] shadow-xl shadow-[#110E1B]/8 p-1.5 space-y-0.5"
                            role="listbox"
                          >
                            {SIZE_TIERS.map((tier) => {
                              const selected = sizeTier === tier.id;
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
                                      : 'text-[#2B273C] hover:bg-[#F8F7FA] hover:text-[#110E1B]'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <Package className={`w-4 h-4 shrink-0 ${selected ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                                    <span className={`text-[13.5px] truncate ${selected ? 'font-bold text-[#6929EC]' : 'font-semibold text-[#110E1B]'}`}>
                                      {tier.label}
                                    </span>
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
              </div>

              {/* Bottom Quick Reference Pill */}
              <div className="mt-6 pt-4 border-t border-[#DCD8EC] flex items-center justify-between text-[11.5px] text-[#5E5B70]">
                <span>Amazon FBA 2026 Policy v4.2</span>
                <span className="font-semibold text-[#6929EC]">28+ days avoids all low-stock drag</span>
              </div>
            </div>

            {/* Right Card: Result Studio (Electric Violet Gradient) */}
            <div className="rounded-[20px] bg-gradient-to-b from-[#6929EC] to-[#4F14C7] p-6 sm:p-7 text-white shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] flex flex-col justify-between relative overflow-hidden">
              <div>
                {/* Result Studio Top Bar */}
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-white">
                      2026 Amazon Fee Drag &amp; Surcharge Audit
                    </span>
                  </div>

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

                {/* Big Hero Result */}
                <div className="mt-5 pb-5 border-b border-white/20">
                  <div className="text-[13px] font-medium text-white/80">
                    {viewMode === 'monthly'
                      ? `Total Avoidable Surcharges (${monthlyUnitsSold.toLocaleString()} units/mo)`
                      : 'Combined 2026 Fee Surcharge (per shipped unit)'}
                  </div>

                  <div className="flex items-baseline justify-between gap-3 mt-1.5 flex-wrap">
                    <div className="font-display text-[44px] sm:text-[50px] font-bold text-white tracking-tight tabular-nums leading-none">
                      <OdometerNumber
                        value={
                          viewMode === 'monthly'
                            ? formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)
                            : formatMoney(outputs.totalNew2026FeesPerUnit, currencySymbol)
                        }
                      />
                      <span className="text-[20px] sm:text-[22px] font-medium text-white/70 ml-1">
                        {viewMode === 'monthly' ? '/mo' : '/u'}
                      </span>
                    </div>

                    <div className="text-right">
                      <div className="text-[16px] font-bold text-white tabular-nums">
                        {outputs.totalMonthly2026FeeDrag > 0
                          ? `${formatMoney(outputs.annualFeeDrag, currencySymbol)}/yr impact`
                          : '100% Surcharge Free'}
                      </div>
                      <div className="text-[12px] text-white/75 font-medium mt-0.5">
                        {outputs.totalNew2026FeesPerUnit > 0
                          ? `${outputs.marginErosionPercent.toFixed(1)}% margin impact`
                          : '$0.00 fee drag'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4-Item KPI Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  <div className="bg-white/10 backdrop-blur-xs rounded-[12px] p-3 border border-white/10">
                    <div className="text-[11px] text-white/70 font-medium truncate">Low-Inventory</div>
                    <div className="text-[16px] font-extrabold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.lowInventoryFeePerUnit, currencySymbol)}
                    </div>
                    <div className="text-[10px] text-white/60 mt-0.5 truncate">
                      {outputs.isPenaltyExempt ? '$0 Exempt' : 'Per unit penalty'}
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs rounded-[12px] p-3 border border-white/10">
                    <div className="text-[11px] text-white/70 font-medium truncate">Inbound Split</div>
                    <div className="text-[16px] font-extrabold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.inboundPlacementFeePerUnit, currencySymbol)}
                    </div>
                    <div className="text-[10px] text-white/60 mt-0.5 truncate">
                      {inboundStrategy === 'amazon_optimized' ? '$0 Waived' : 'Placement fee'}
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs rounded-[12px] p-3 border border-white/10">
                    <div className="text-[11px] text-white/70 font-medium truncate">Base Pick &amp; Pack</div>
                    <div className="text-[16px] font-extrabold text-white tabular-nums mt-0.5">
                      {formatMoney(standardFbaFee, currencySymbol)}
                    </div>
                    <div className="text-[10px] text-white/60 mt-0.5 truncate">
                      Standard FBA
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs rounded-[12px] p-3 border border-white/10">
                    <div className="text-[11px] text-white/70 font-medium truncate">Total FBA Fee</div>
                    <div className="text-[16px] font-extrabold text-white tabular-nums mt-0.5">
                      {formatMoney(outputs.totalFbaFeesPerUnit, currencySymbol)}
                    </div>
                    <div className="text-[10px] text-white/60 mt-0.5 truncate">
                      Per shipped unit
                    </div>
                  </div>
                </div>

                {/* Spacious Action Cards (High Impact, Less Text) */}
                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] font-bold text-white/90">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#56D39A]" />
                      {outputs.totalMonthly2026FeeDrag > 0
                        ? 'Ways to Eliminate Surcharges'
                        : 'Surcharge-Exempt Status Confirmed'}
                    </span>
                    {outputs.totalMonthly2026FeeDrag > 0 && (
                      <span className="text-[11px] text-emerald-300 font-semibold">
                        Saves up to {formatMoney(outputs.totalMonthly2026FeeDrag, currencySymbol)}/mo
                      </span>
                    )}
                  </div>

                  {outputs.totalMonthly2026FeeDrag > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Action 1: Reorder Buffer */}
                      <div className="bg-white/10 backdrop-blur-xs rounded-[14px] p-3.5 border border-white/12 flex flex-col justify-between">
                        <div>
                          <div className="text-[11.5px] text-white/70 font-medium">
                            Reorder Target (Buffer)
                          </div>
                          <div className="text-[17px] font-bold text-white tabular-nums mt-0.5">
                            +{outputs.reorderTargetUnitsToExempt} units
                          </div>
                        </div>
                        <div className="text-[11px] text-emerald-300 font-medium mt-2 pt-1.5 border-t border-white/10">
                          Lifts supply &gt;28d • Saves {formatMoney(outputs.monthlyLowInventoryPenalty, currencySymbol)}/mo
                        </div>
                      </div>

                      {/* Action 2: Placement Split or AWD */}
                      <div className="bg-white/10 backdrop-blur-xs rounded-[14px] p-3.5 border border-white/12 flex flex-col justify-between">
                        <div>
                          <div className="text-[11.5px] text-white/70 font-medium">
                            {inboundStrategy !== 'amazon_optimized' ? 'Optimized Inbound' : 'Amazon AWD Waiver'}
                          </div>
                          <div className="text-[17px] font-bold text-white tabular-nums mt-0.5">
                            {inboundStrategy !== 'amazon_optimized' ? '4+ Split Locations' : 'Auto-Replenish'}
                          </div>
                        </div>
                        <div className="text-[11px] text-emerald-300 font-medium mt-2 pt-1.5 border-t border-white/10">
                          {inboundStrategy !== 'amazon_optimized'
                            ? `Waives placement • Saves ${formatMoney(outputs.monthlyInboundPlacementCost, currencySymbol)}/mo`
                            : 'Exempts all connected SKUs from penalties'}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/10 backdrop-blur-xs rounded-[14px] p-4 border border-white/12 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[14px] font-bold text-white">
                          Zero Surcharge Status Maintained
                        </div>
                        <div className="text-[11.5px] text-white/80 mt-0.5 leading-relaxed">
                          28+ days of inventory and optimized splits save you <strong>{formatMoney(monthlyUnitsSold * (sizeTier === 'large_bulky' ? 3.27 : 1.39), currencySymbol)}/mo</strong> in avoidable Amazon fees.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Action Bar: Copy Audit, CSV Export, Share */}
              <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="px-3.5 py-2 rounded-[10px] bg-white text-[#110E1B] text-[12px] font-bold hover:bg-[#F4F1FF] transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSummary ? 'Copied Audit' : 'Copy Audit Summary'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="px-3.5 py-2 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="px-3 py-2 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Reference & Specifications Section (Clean, Non-Jumbled, High Contrast) */}
        <section aria-label="Amazon FBA Reference & Specifications" className="w-full">
          <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] space-y-6">
            <div>
              <h2 className="text-[18px] sm:text-[20px] font-bold text-[#110E1B] tracking-tight">
                Amazon FBA 2026 Low-Inventory Fee Schedules &amp; Policies
              </h2>
              <p className="text-[13px] text-[#5E5B70] mt-1">
                Official per-unit fee schedules based on historical days of supply and inbound fulfillment strategy.
              </p>
            </div>

            {/* Official Fee Schedule Table */}
            <div className="overflow-x-auto rounded-[14px] border border-[#DCD8EC]">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[#110E1B] font-bold">
                  <tr>
                    <th className="py-3 px-4">Historical Supply Bracket</th>
                    <th className="py-3 px-4">Small Standard (&lt;16 oz)</th>
                    <th className="py-3 px-4">Large Standard (&lt;3 lbs)</th>
                    <th className="py-3 px-4">Large Standard (3–20 lbs)</th>
                    <th className="py-3 px-4">Large Bulky / Oversize</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8EC] font-medium text-[#2B273C]">
                  <tr className="hover:bg-[#FAF9FD]/50">
                    <td className="py-3 px-4 font-bold text-[#110E1B]">&lt; 14 Days</td>
                    <td className="py-3 px-4 text-rose-700 font-bold">$0.89 / unit</td>
                    <td className="py-3 px-4 text-rose-700 font-bold">$0.97 / unit</td>
                    <td className="py-3 px-4 text-rose-700 font-bold">$0.97 / unit</td>
                    <td className="py-3 px-4 text-rose-700 font-bold">$1.11 / unit</td>
                  </tr>
                  <tr className="hover:bg-[#FAF9FD]/50">
                    <td className="py-3 px-4 font-bold text-[#110E1B]">14–20 Days</td>
                    <td className="py-3 px-4 text-amber-700 font-semibold">$0.63 / unit</td>
                    <td className="py-3 px-4 text-amber-700 font-semibold">$0.70 / unit</td>
                    <td className="py-3 px-4 text-amber-700 font-semibold">$0.70 / unit</td>
                    <td className="py-3 px-4 text-amber-700 font-semibold">$0.78 / unit</td>
                  </tr>
                  <tr className="hover:bg-[#FAF9FD]/50">
                    <td className="py-3 px-4 font-bold text-[#110E1B]">21–27 Days</td>
                    <td className="py-3 px-4 text-blue-700 font-medium">$0.32 / unit</td>
                    <td className="py-3 px-4 text-blue-700 font-medium">$0.36 / unit</td>
                    <td className="py-3 px-4 text-blue-700 font-medium">$0.36 / unit</td>
                    <td className="py-3 px-4 text-blue-700 font-medium">$0.41 / unit</td>
                  </tr>
                  <tr className="bg-emerald-50/50 hover:bg-emerald-50">
                    <td className="py-3 px-4 font-bold text-emerald-950">28+ Days</td>
                    <td className="py-3 px-4 text-emerald-700 font-bold">$0.00 (Exempt)</td>
                    <td className="py-3 px-4 text-emerald-700 font-bold">$0.00 (Exempt)</td>
                    <td className="py-3 px-4 text-emerald-700 font-bold">$0.00 (Exempt)</td>
                    <td className="py-3 px-4 text-emerald-700 font-bold">$0.00 (Exempt)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Inbound Placement Fee Table */}
            <div>
              <h3 className="text-[15px] font-bold text-[#110E1B] mb-2">
                Inbound Placement Service Fee Schedule
              </h3>
              <div className="overflow-x-auto rounded-[14px] border border-[#DCD8EC]">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[#110E1B] font-bold">
                    <tr>
                      <th className="py-2.5 px-4">Placement Option</th>
                      <th className="py-2.5 px-4">Destinations</th>
                      <th className="py-2.5 px-4">Standard Tier Surcharge</th>
                      <th className="py-2.5 px-4">Bulky Tier Surcharge</th>
                      <th className="py-2.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC] font-medium text-[#2B273C]">
                    <tr className="bg-emerald-50/40">
                      <td className="py-2.5 px-4 font-bold text-emerald-950">Amazon-Optimized</td>
                      <td className="py-2.5 px-4">4+ fulfillment centers</td>
                      <td className="py-2.5 px-4 font-bold text-emerald-700">$0.00 / unit</td>
                      <td className="py-2.5 px-4 font-bold text-emerald-700">$0.00 / unit</td>
                      <td className="py-2.5 px-4 text-emerald-700 font-semibold">100% Free</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-bold text-[#110E1B]">Partial Split</td>
                      <td className="py-2.5 px-4">2–3 fulfillment centers</td>
                      <td className="py-2.5 px-4">$0.12–$0.20 / unit</td>
                      <td className="py-2.5 px-4">$0.68 / unit</td>
                      <td className="py-2.5 px-4 text-amber-700">Moderate Surcharge</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-bold text-[#110E1B]">Minimal Split</td>
                      <td className="py-2.5 px-4">Single destination</td>
                      <td className="py-2.5 px-4 text-rose-700 font-bold">$0.21–$0.42 / unit</td>
                      <td className="py-2.5 px-4 text-rose-700 font-bold">$2.16 / unit</td>
                      <td className="py-2.5 px-4 text-rose-700 font-semibold">Highest Fee</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3 Core Logistics Rules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC] space-y-1.5">
                <div className="text-[13px] font-bold text-[#110E1B]">The 28-Day Supply Cliff</div>
                <p className="text-[12px] text-[#5E5B70] leading-relaxed">
                  Amazon measures both short-term (last 30 days) and long-term (last 90 days) historical days of supply. The surcharge only triggers when <strong>both</strong> metrics fall below 28 days.
                </p>
              </div>

              <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC] space-y-1.5">
                <div className="text-[13px] font-bold text-[#110E1B]">Inbound Split Routing</div>
                <p className="text-[12px] text-[#5E5B70] leading-relaxed">
                  Choosing single-destination shipment incurs up to $0.42/unit ($2.16 on bulky). Selecting 4+ split destinations completely waives placement fees to $0.00.
                </p>
              </div>

              <div className="p-4 rounded-[14px] bg-[#FAF9FD] border border-[#DCD8EC] space-y-1.5">
                <div className="text-[13px] font-bold text-[#110E1B]">AWD Automatic Waiver</div>
                <p className="text-[12px] text-[#5E5B70] leading-relaxed">
                  ASINs enrolled in Amazon Warehousing &amp; Distribution (AWD) with auto-replenishment are automatically exempt from both low-inventory and placement fees.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SEO Bento Section & Recommended Rail */}
        <BentoSeoSection route={route} currencySymbol={currencySymbol} />
        <RecommendedToolsRail currentSlug={route.slug} />
      </div>
    </ToolPageTemplate>
  );
};
