import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculateUnitConversion } from '../../utils/calculatorMath';
import {
  ArrowLeftRight,
  Ruler,
  Scale,
  Thermometer,
  HardDrive,
  Gauge,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';

interface UnitConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type UnitCategory = 'length' | 'weight' | 'temperature' | 'digital' | 'speed';

interface CategoryConfig {
  id: UnitCategory;
  name: string;
  icon: React.FC<{ size?: number; className?: string }>;
  units: { id: string; label: string }[];
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'length',
    name: 'Length',
    icon: Ruler,
    units: [
      { id: 'mm', label: 'Millimeters (mm)' },
      { id: 'cm', label: 'Centimeters (cm)' },
      { id: 'm', label: 'Meters (m)' },
      { id: 'km', label: 'Kilometers (km)' },
      { id: 'inch', label: 'Inches (in)' },
      { id: 'foot', label: 'Feet (ft)' },
      { id: 'yard', label: 'Yards (yd)' },
      { id: 'mile', label: 'Miles (mi)' },
    ],
  },
  {
    id: 'weight',
    name: 'Weight',
    icon: Scale,
    units: [
      { id: 'mg', label: 'Milligrams (mg)' },
      { id: 'g', label: 'Grams (g)' },
      { id: 'kg', label: 'Kilograms (kg)' },
      { id: 'ton', label: 'Metric Ton (t)' },
      { id: 'oz', label: 'Ounces (oz)' },
      { id: 'lb', label: 'Pounds (lb)' },
      { id: 'stone', label: 'Stone (st)' },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    icon: Thermometer,
    units: [
      { id: 'C', label: 'Celsius (°C)' },
      { id: 'F', label: 'Fahrenheit (°F)' },
      { id: 'K', label: 'Kelvin (K)' },
    ],
  },
  {
    id: 'digital',
    name: 'Digital Storage',
    icon: HardDrive,
    units: [
      { id: 'B', label: 'Bytes (B)' },
      { id: 'KB', label: 'Kilobytes (KB - 1024)' },
      { id: 'MB', label: 'Megabytes (MB)' },
      { id: 'GB', label: 'Gigabytes (GB)' },
      { id: 'TB', label: 'Terabytes (TB)' },
      { id: 'PB', label: 'Petabytes (PB)' },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    icon: Gauge,
    units: [
      { id: 'km/h', label: 'Kilometers per hour (km/h)' },
      { id: 'mph', label: 'Miles per hour (mph)' },
      { id: 'm/s', label: 'Meters per second (m/s)' },
      { id: 'knots', label: 'Knots (kn)' },
    ],
  },
];

interface UnitPreset {
  id: string;
  name: string;
  category: UnitCategory;
  value: number;
  fromUnit: string;
  toUnit: string;
}

const UNIT_PRESETS: UnitPreset[] = [
  { id: '5k-run', name: '5K Race (5 km to mi)', category: 'length', value: 5, fromUnit: 'km', toUnit: 'mile' },
  { id: 'body-temp', name: 'Body Temp (98.6°F to °C)', category: 'temperature', value: 98.6, fromUnit: 'F', toUnit: 'C' },
  { id: 'baking-flour', name: 'Baking (500g to lb)', category: 'weight', value: 500, fromUnit: 'g', toUnit: 'lb' },
  { id: 'cloud-drive', name: 'Cloud Drive (1 TB to GB)', category: 'digital', value: 1, fromUnit: 'TB', toUnit: 'GB' },
  { id: 'highway-speed', name: 'Speed (65 mph to km/h)', category: 'speed', value: 65, fromUnit: 'mph', toUnit: 'km/h' },
];

export const UnitConverterPage: React.FC<UnitConverterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<UnitCategory>('length');
  const [value, setValue] = useState<number>(10);
  const [fromUnit, setFromUnit] = useState<string>('km');
  const [toUnit, setToUnit] = useState<string>('mile');
  const [activePreset, setActivePreset] = useState<string>('5k-run');

  const [activeTab, setActiveTab] = useState<'matrix' | 'standards'>('matrix');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const currentCategoryConfig = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];

  const handleCategoryChange = (cat: UnitCategory) => {
    setSelectedCategory(cat);
    const catConfig = CATEGORIES.find((c) => c.id === cat) || CATEGORIES[0];
    setFromUnit(catConfig.units[0].id);
    setToUnit(catConfig.units[Math.min(1, catConfig.units.length - 1)].id);
  };

  const handleApplyPreset = (p: UnitPreset) => {
    setActivePreset(p.id);
    setSelectedCategory(p.category);
    setValue(p.value);
    setFromUnit(p.fromUnit);
    setToUnit(p.toUnit);
  };

  const handleReset = () => {
    handleApplyPreset(UNIT_PRESETS[0]);
  };

  const handleSwapUnits = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  const metrics = calculateUnitConversion({
    category: selectedCategory,
    value,
    fromUnit,
    toUnit,
  });

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('cat', selectedCategory);
      url.searchParams.set('val', value.toString());
      url.searchParams.set('from', fromUnit);
      url.searchParams.set('to', toUnit);
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Sticky HUD for Mobile
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              CONVERTED RESULT
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {metrics.roundedResult} {toUnit}
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#12B76A]/20 text-[#12B76A]">
                {selectedCategory}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="h-8 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5 text-white/80" />}
            <span className="text-[11px] font-bold">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsHudExpanded(!isHudExpanded)}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Toggle HUD details"
          >
            {isHudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isHudExpanded && (
        <div className="px-4 pb-3 pt-1 border-t border-white/10 bg-[#161619] grid grid-cols-2 gap-2 text-left font-mono text-xs">
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Formula</span>
            <span className="text-white font-bold">{metrics.formula}</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Input</span>
            <span className="text-[#FFC21A] font-bold">{value} {fromUnit}</span>
          </div>
        </div>
      )}
    </div>
  );

  // Preset Row
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          QUICK CONVERSIONS:
        </span>
        {UNIT_PRESETS.map((p) => {
          const isSelected = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold shrink-0">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">CATEGORY:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px] uppercase">
          {selectedCategory}
        </span>
      </div>
    </div>
  );

  // Inputs Panel
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · MEASUREMENT CATEGORY &amp; UNITS
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            SI &amp; Imperial Standard
          </span>
        </div>

        {/* Category Pill Switcher */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1.5 bg-[var(--surface-2)] rounded-xl border border-[var(--line)] mb-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`py-2 px-2 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Input Value */}
        <div className="mb-4">
          <NumberField
            id="unit-value"
            label={`Value to Convert (${fromUnit})`}
            value={value}
            onChange={(val) => setValue(val)}
            step={selectedCategory === 'digital' ? 1 : 0.5}
            helpText="Enter the quantity to convert"
          />
        </div>

        {/* Unit Dropdowns + Swap Button */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto,1fr] gap-2 items-center">
          <div>
            <label htmlFor="unit-from" className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1">
              From Unit
            </label>
            <select
              id="unit-from"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
            >
              {currentCategoryConfig.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-center sm:pt-5">
            <button
              type="button"
              onClick={handleSwapUnits}
              className="h-10 w-10 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--line)] border border-[var(--line)] flex items-center justify-center text-[var(--ink)] transition-colors cursor-pointer"
              title="Swap From and To units"
            >
              <ArrowLeftRight size={16} />
            </button>
          </div>

          <div>
            <label htmlFor="unit-to" className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1">
              To Unit
            </label>
            <select
              id="unit-to"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
            >
              {currentCategoryConfig.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Standard: <strong className="text-[var(--ink)]">{selectedCategory === 'digital' ? 'Binary (1024)' : 'International SI'}</strong></span>
        <span>Precision: <strong className="text-[#12B76A]">Certified</strong></span>
      </div>
    </div>
  );

  // Result Panel
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              CONVERTED EQUIVALENT
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className="text-[#12B76A]">
                {toUnit}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[38px] sm:text-[48px] lg:text-[56px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A] truncate">
              {metrics.roundedResult} <span className="text-xl sm:text-2xl text-[var(--ink-2)]">{toUnit}</span>
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{value} {fromUnit} = {metrics.roundedResult} {toUnit}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[#FFC21A]">{metrics.formula}</span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Converted Value"
            value={metrics.roundedResult.toString()}
            subnote={toUnit}
            formula="Math factor"
            tooltipText="Precise calculated output in the destination unit."
          />
          <KpiTile
            label="Input Value"
            value={value.toString()}
            subnote={fromUnit}
            formula="Starting base"
            tooltipText="The original input quantity."
          />
          <KpiTile
            label="Category"
            value={selectedCategory.toUpperCase()}
            subnote="Physical dimension"
            formula="SI / Imperial"
            tooltipText="Physical measurement domain."
          />
          <KpiTile
            label="Storage Standard"
            value={selectedCategory === 'digital' ? '1024 Base' : 'SI Base'}
            subnote="Certified scale"
            formula="Multipliers"
            tooltipText="Standard calculation methodology applied."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Unit Relationship Formula:</span>
            <span className="font-bold text-[var(--ink)]">{metrics.formula}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Engineering Standard:</span>
            <span className="font-bold text-[var(--ink)]">
              {selectedCategory === 'digital' ? 'Binary KiB/GiB (1024)' : 'International BIPM Treaty'}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Raw Floating Precision:</span>
            <span className="font-bold text-[#12B76A] truncate max-w-[220px]">{metrics.result}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex-1 min-h-[44px] flex items-center justify-center gap-2 text-xs font-mono font-bold bg-[#111113] text-[#FFC21A] hover:bg-[#222226] rounded-xl transition-all cursor-pointer shadow-xs"
        >
          {copiedLink ? <Check size={14} /> : <Copy size={14} />}
          <span>{copiedLink ? 'Link Copied!' : 'Copy Conversion Result'}</span>
        </button>
      </div>
    </div>
  );

  // Analysis Tabs
  const analysisTabs = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-6 shadow-card text-left">
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-3 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Multi-Unit Comparison Matrix
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('standards')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'standards'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Conversion Standards
        </button>
      </div>

      {activeTab === 'matrix' && (
        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-3">
            {value} {fromUnit} CONVERTED ACROSS ALL {selectedCategory.toUpperCase()} UNITS
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            {currentCategoryConfig.units.map((u) => {
              const conv = calculateUnitConversion({
                category: selectedCategory,
                value,
                fromUnit,
                toUnit: u.id,
              });
              return (
                <div key={u.id} className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
                  <span className="text-[var(--ink-3)] block text-[10px] uppercase truncate">{u.label}</span>
                  <span className="text-base font-bold text-[var(--ink)] truncate block">{conv.roundedResult}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'standards' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Binary vs Decimal Storage:</span>
            <p className="text-[var(--ink-2)]">This calculator uses the operating system standard (1024 bytes = 1 KB), matching Windows file explorers and server RAM allocation.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Temperature Reference Points:</span>
            <p className="text-[var(--ink-2)]">0°C = 32°F (Freezing point of water). 100°C = 212°F (Boiling point at standard atmospheric sea level).</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion title="The 2026 International Metric & Imperial Conversion Guide">
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Units of measurement govern international trade, engineering specifications, culinary recipes, and computer storage systems. Converting seamlessly between the International System of Units (SI Metric) and United States Customary units ensures precision without arithmetic errors.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Metric SI vs. Imperial Constants</h4>
            <p>
              Under international treaty since 1959, 1 international inch is legally defined as exactly 25.4 millimeters, and 1 avoirdupois pound is exactly 0.45359237 kilograms. Our converter uses exact certified floating-point constants to guarantee zero drift across multi-step unit conversions.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
