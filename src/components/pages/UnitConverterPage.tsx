import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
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
  Square,
  Clock,
  Wind,
  Zap,
  FlaskConical,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface UnitConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type UnitCategory =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'digital'
  | 'speed'
  | 'volume'
  | 'area'
  | 'time'
  | 'pressure'
  | 'energy';

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
}

interface CategoryConfig {
  id: UnitCategory;
  name: string;
  icon: React.FC<{ size?: number; className?: string }>;
  defaultFrom: string;
  defaultTo: string;
  units: UnitDef[];
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'length',
    name: 'Length',
    icon: Ruler,
    defaultFrom: 'km',
    defaultTo: 'mile',
    units: [
      { id: 'km',   label: 'Kilometers (km)',   symbol: 'km' },
      { id: 'mile', label: 'Miles (mi)',        symbol: 'mi' },
      { id: 'm',    label: 'Meters (m)',        symbol: 'm'  },
      { id: 'cm',   label: 'Centimeters (cm)',  symbol: 'cm' },
      { id: 'mm',   label: 'Millimeters (mm)',  symbol: 'mm' },
      { id: 'inch', label: 'Inches (in)',       symbol: 'in' },
      { id: 'foot', label: 'Feet (ft)',         symbol: 'ft' },
      { id: 'yard', label: 'Yards (yd)',        symbol: 'yd' },
    ],
  },
  {
    id: 'weight',
    name: 'Weight',
    icon: Scale,
    defaultFrom: 'kg',
    defaultTo: 'lb',
    units: [
      { id: 'kg',    label: 'Kilograms (kg)',  symbol: 'kg' },
      { id: 'lb',    label: 'Pounds (lb)',     symbol: 'lb' },
      { id: 'g',     label: 'Grams (g)',       symbol: 'g'  },
      { id: 'mg',    label: 'Milligrams (mg)', symbol: 'mg' },
      { id: 'oz',    label: 'Ounces (oz)',     symbol: 'oz' },
      { id: 'ton',   label: 'Metric Ton (t)',  symbol: 't'  },
      { id: 'stone', label: 'Stone (st)',      symbol: 'st' },
    ],
  },
  {
    id: 'temperature',
    name: 'Temp',
    icon: Thermometer,
    defaultFrom: 'C',
    defaultTo: 'F',
    units: [
      { id: 'C', label: 'Celsius (°C)',    symbol: '°C' },
      { id: 'F', label: 'Fahrenheit (°F)', symbol: '°F' },
      { id: 'K', label: 'Kelvin (K)',     symbol: 'K'  },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    icon: Square,
    defaultFrom: 'm2',
    defaultTo: 'ft2',
    units: [
      { id: 'm2',      label: 'Sq. Meters (m²)',      symbol: 'm²'   },
      { id: 'ft2',     label: 'Sq. Feet (ft²)',        symbol: 'ft²'  },
      { id: 'km2',     label: 'Sq. Kilometers (km²)',  symbol: 'km²'  },
      { id: 'mi2',     label: 'Sq. Miles (mi²)',       symbol: 'mi²'  },
      { id: 'acre',    label: 'Acres (ac)',           symbol: 'ac'   },
      { id: 'hectare', label: 'Hectares (ha)',        symbol: 'ha'   },
      { id: 'yd2',     label: 'Sq. Yards (yd²)',       symbol: 'yd²'  },
      { id: 'in2',     label: 'Sq. Inches (in²)',      symbol: 'in²'  },
      { id: 'cm2',     label: 'Sq. Centimeters (cm²)', symbol: 'cm²'  },
      { id: 'mm2',     label: 'Sq. Millimeters (mm²)', symbol: 'mm²'  },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    icon: FlaskConical,
    defaultFrom: 'l',
    defaultTo: 'gallon',
    units: [
      { id: 'l',      label: 'Liters (L)',         symbol: 'L'    },
      { id: 'gallon', label: 'Gallons US (gal)',   symbol: 'gal'  },
      { id: 'ml',     label: 'Milliliters (ml)',    symbol: 'ml'   },
      { id: 'floz',   label: 'Fl. Ounces (fl oz)', symbol: 'fl oz'},
      { id: 'cup',    label: 'Cups (cup)',         symbol: 'cup'  },
      { id: 'pint',   label: 'Pints (pt)',         symbol: 'pt'   },
      { id: 'quart',  label: 'Quarts (qt)',        symbol: 'qt'   },
    ],
  },
  {
    id: 'digital',
    name: 'Storage',
    icon: HardDrive,
    defaultFrom: 'GB',
    defaultTo: 'TB',
    units: [
      { id: 'GB', label: 'Gigabytes (GB)', symbol: 'GB' },
      { id: 'TB', label: 'Terabytes (TB)', symbol: 'TB' },
      { id: 'MB', label: 'Megabytes (MB)', symbol: 'MB' },
      { id: 'KB', label: 'Kilobytes (KB)', symbol: 'KB' },
      { id: 'B',  label: 'Bytes (B)',     symbol: 'B'  },
      { id: 'PB', label: 'Petabytes (PB)', symbol: 'PB' },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    icon: Gauge,
    defaultFrom: 'mph',
    defaultTo: 'km/h',
    units: [
      { id: 'mph',   label: 'Miles per hr (mph)', symbol: 'mph'  },
      { id: 'km/h',  label: 'km per hour (km/h)', symbol: 'km/h' },
      { id: 'm/s',   label: 'Meters/sec (m/s)',   symbol: 'm/s'  },
      { id: 'knots', label: 'Knots (kn)',         symbol: 'kn'   },
    ],
  },
  {
    id: 'time',
    name: 'Time',
    icon: Clock,
    defaultFrom: 'hr',
    defaultTo: 'min',
    units: [
      { id: 'hr',    label: 'Hours (hr)',        symbol: 'hr'  },
      { id: 'min',   label: 'Minutes (min)',      symbol: 'min' },
      { id: 's',     label: 'Seconds (s)',       symbol: 's'   },
      { id: 'day',   label: 'Days (d)',          symbol: 'd'   },
      { id: 'week',  label: 'Weeks (wk)',        symbol: 'wk'  },
      { id: 'month', label: 'Months (mo)',       symbol: 'mo'  },
      { id: 'year',  label: 'Years (yr)',        symbol: 'yr'  },
      { id: 'ms',    label: 'Milliseconds (ms)', symbol: 'ms'  },
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    icon: Wind,
    defaultFrom: 'psi',
    defaultTo: 'bar',
    units: [
      { id: 'psi',  label: 'PSI (psi)',         symbol: 'psi'  },
      { id: 'bar',  label: 'Bar (bar)',         symbol: 'bar'  },
      { id: 'atm',  label: 'Atmosphere (atm)',  symbol: 'atm'  },
      { id: 'kpa',  label: 'Kilopascal (kPa)',  symbol: 'kPa'  },
      { id: 'pa',   label: 'Pascals (Pa)',      symbol: 'Pa'   },
      { id: 'mpa',  label: 'Megapascal (MPa)',  symbol: 'MPa'  },
      { id: 'mmhg', label: 'mmHg (mm Hg)',      symbol: 'mmHg' },
      { id: 'inhg', label: 'inHg (in Hg)',      symbol: 'inHg' },
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    icon: Zap,
    defaultFrom: 'kcal',
    defaultTo: 'kj',
    units: [
      { id: 'kcal', label: 'Kilocalories (kcal)', symbol: 'kcal' },
      { id: 'kj',   label: 'Kilojoules (kJ)',   symbol: 'kJ'   },
      { id: 'j',    label: 'Joules (J)',        symbol: 'J'    },
      { id: 'cal',  label: 'Calories (cal)',    symbol: 'cal'  },
      { id: 'wh',   label: 'Watt-hours (Wh)',   symbol: 'Wh'   },
      { id: 'kwh',  label: 'Kilowatt-hr (kWh)', symbol: 'kWh'  },
      { id: 'btu',  label: 'BTU (BTU)',         symbol: 'BTU'  },
      { id: 'ftlb', label: 'Foot-pounds (ft·lb)', symbol: 'ft·lb'},
      { id: 'ev',   label: 'Electronvolts (eV)', symbol: 'eV'   },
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
  { id: '5k-run',       name: '5K → mi',        category: 'length',      value: 5,    fromUnit: 'km',  toUnit: 'mile'   },
  { id: 'highway-speed',name: '65 mph → km/h',   category: 'speed',       value: 65,   fromUnit: 'mph', toUnit: 'km/h'   },
  { id: 'body-temp',    name: '98.6°F → °C',     category: 'temperature', value: 98.6, fromUnit: 'F',   toUnit: 'C'      },
  { id: 'baking-flour', name: '500 g → lb',      category: 'weight',      value: 500,  fromUnit: 'g',   toUnit: 'lb'     },
  { id: 'cloud-drive',  name: '1 TB → GB',       category: 'digital',     value: 1,    fromUnit: 'TB',  toUnit: 'GB'     },
];

function formatUnitValue(val: number, precision: number): string {
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e12 || (abs < 1e-4 && abs > 0)) {
    return val.toExponential(3);
  }
  const maxDec = precision === 0 ? 6 : precision;
  return val.toLocaleString('en-US', {
    maximumFractionDigits: maxDec,
    minimumFractionDigits: 0,
  });
}

export const UnitConverterPage: React.FC<UnitConverterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<UnitCategory>('length');
  const [fromValue, setFromValue]   = useState<string>('10');
  const [toValue, setToValue]       = useState<string>('');
  const [fromUnit, setFromUnit]     = useState<string>('km');
  const [toUnit, setToUnit]         = useState<string>('mile');
  const [precision, setPrecision]   = useState<number>(4);
  const [copiedValue, setCopiedValue]       = useState(false);
  const [copiedEquation, setCopiedEquation] = useState(false);
  const [copiedUnitId, setCopiedUnitId]     = useState<string | null>(null);
  const lastEditedRef = useRef<'from' | 'to'>('from');

  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const presetScrollRef = useRef<HTMLDivElement>(null);

  const currentCatConfig = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];

  const scrollContainer = (ref: React.RefObject<HTMLDivElement>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -130 : 130;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // ── Bidirectional calculation handlers ─────────────────────────────────────
  const handleFromChange = (raw: string) => {
    lastEditedRef.current = 'from';
    setFromValue(raw);
    const n = parseFloat(raw);
    if (!isNaN(n)) {
      const res = calculateUnitConversion({ category: selectedCategory, value: n, fromUnit, toUnit });
      const p = precision === 0 ? 8 : precision;
      setToValue(String(Number(res.result.toFixed(p))));
    } else {
      setToValue('');
    }
  };

  const handleToChange = (raw: string) => {
    lastEditedRef.current = 'to';
    setToValue(raw);
    const n = parseFloat(raw);
    if (!isNaN(n)) {
      const res = calculateUnitConversion({ category: selectedCategory, value: n, fromUnit: toUnit, toUnit: fromUnit });
      const p = precision === 0 ? 8 : precision;
      setFromValue(String(Number(res.result.toFixed(p))));
    } else {
      setFromValue('');
    }
  };

  // Recompute whenever units, category, or precision changes
  useEffect(() => {
    const raw = lastEditedRef.current === 'from' ? fromValue : toValue;
    const n = parseFloat(raw);
    if (!isNaN(n)) {
      const p = precision === 0 ? 8 : precision;
      if (lastEditedRef.current === 'from') {
        const res = calculateUnitConversion({ category: selectedCategory, value: n, fromUnit, toUnit });
        setToValue(String(Number(res.result.toFixed(p))));
      } else {
        const res = calculateUnitConversion({ category: selectedCategory, value: n, fromUnit: toUnit, toUnit: fromUnit });
        setFromValue(String(Number(res.result.toFixed(p))));
      }
    }
  }, [fromUnit, toUnit, selectedCategory, precision]); // eslint-disable-line react-hooks/exhaustive-deps

  // When switching categories, ALWAYS set fromUnit to unit 0 and toUnit to unit 1
  const handleCategoryChange = (cat: UnitCategory) => {
    const cfg = CATEGORIES.find((c) => c.id === cat) || CATEGORIES[0];
    setSelectedCategory(cat);
    const primaryUnit = cfg.units[0]?.id || cfg.defaultFrom;
    const secondaryUnit = cfg.units[1]?.id || cfg.defaultTo;
    setFromUnit(primaryUnit);
    setToUnit(secondaryUnit);
    setFromValue('10');
    lastEditedRef.current = 'from';
  };

  // Swap From and To units cleanly
  const handleSwapUnits = () => {
    const newFrom = toUnit;
    const newTo = fromUnit;
    setFromUnit(newFrom);
    setToUnit(newTo);
    setFromValue(toValue || '0');
    lastEditedRef.current = 'from';
  };

  // If user selects fromUnit that equals toUnit, automatically swap toUnit to previous fromUnit
  const handleFromUnitChange = (newFrom: string) => {
    lastEditedRef.current = 'from';
    if (newFrom === toUnit) {
      setToUnit(fromUnit);
    }
    setFromUnit(newFrom);
  };

  // If user selects toUnit that equals fromUnit, automatically swap fromUnit to previous toUnit
  const handleToUnitChange = (newTo: string) => {
    lastEditedRef.current = 'from';
    if (newTo === fromUnit) {
      setFromUnit(toUnit);
    }
    setToUnit(newTo);
  };

  const handleApplyPreset = (p: UnitPreset) => {
    const cfg = CATEGORIES.find((c) => c.id === p.category) || CATEGORIES[0];
    setSelectedCategory(p.category);
    setFromUnit(p.fromUnit);
    setToUnit(p.toUnit);
    setFromValue(String(p.value));
    lastEditedRef.current = 'from';

    const res = calculateUnitConversion({ category: p.category, value: p.value, fromUnit: p.fromUnit, toUnit: p.toUnit });
    const pp = precision === 0 ? 8 : precision;
    setToValue(String(Number(res.result.toFixed(pp))));
  };

  const handleReset = () => handleApplyPreset(UNIT_PRESETS[0]);

  // Derived metrics for UI
  const numFrom = parseFloat(fromValue) || 0;
  const liveMetrics = calculateUnitConversion({ category: selectedCategory, value: numFrom, fromUnit, toUnit });
  const displayResult = toValue !== '' ? toValue : '—';
  const formulaStr = liveMetrics.formula;

  const fromSymbol = currentCatConfig.units.find((u) => u.id === fromUnit)?.symbol || fromUnit;
  const toSymbol   = currentCatConfig.units.find((u) => u.id === toUnit)?.symbol   || toUnit;
  const equationStr = `${fromValue || '0'} ${fromSymbol} = ${displayResult} ${toSymbol}`;

  const copyText = (text: string, setter: (v: boolean) => void) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  // ── DESKTOP QUICK PRESETS ROW (Hidden on Mobile) ──
  const presetRow = (
    <div className="hidden md:flex w-full items-center gap-2 pb-2.5 border-b border-slate-200">
      <span className="text-xs font-sans font-bold uppercase tracking-[0.06em] text-slate-500 shrink-0">
        Quick Presets:
      </span>
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        {UNIT_PRESETS.map((p) => {
          const isSelected =
            p.category === selectedCategory &&
            p.fromUnit === fromUnit &&
            p.toUnit === toUnit &&
            p.value === parseFloat(fromValue);

          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-2xs'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>
    </div>
  );

  // ── LEFT PANEL: FAST BIDIRECTIONAL CONVERTER CARD ─────────────────────────
  const inputsPanel = (
    <div className="w-full h-full p-3.5 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col gap-2.5 sm:gap-4 text-left">
      {/* Category Selection: Mobile Carousel with tactile Left/Right arrows; 5x2 Grid on Desktop */}
      <div>
        {/* Mobile Horizontal Carousel (<768px) with Left/Right arrows */}
        <div className="flex md:hidden items-center gap-1.5 w-full">
          <button
            type="button"
            onClick={() => scrollContainer(categoryScrollRef, 'left')}
            className="w-7 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 border border-slate-300 shadow-2xs cursor-pointer transition-colors"
            title="Scroll categories left"
            aria-label="Previous categories"
          >
            <ChevronLeft size={16} className="stroke-[2.5]" />
          </button>

          <div
            ref={categoryScrollRef}
            className="flex-1 flex overflow-x-auto no-scrollbar scroll-smooth gap-1.5 py-0.5"
          >
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isCatSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer transition-all ${
                    isCatSelected
                      ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  <Icon size={13} className="shrink-0" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollContainer(categoryScrollRef, 'right')}
            className="w-7 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 border border-slate-300 shadow-2xs cursor-pointer transition-colors"
            title="Scroll categories right"
            aria-label="Next categories"
          >
            <ChevronRight size={16} className="stroke-[2.5]" />
          </button>
        </div>

        {/* Desktop 5-Column Grid (>=768px) */}
        <div className="hidden md:grid grid-cols-5 gap-1.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isCatSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                title={cat.name}
                onClick={() => handleCategoryChange(cat.id)}
                className={`py-2 px-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isCatSelected
                    ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200'
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="font-sans text-[11px] leading-none">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FROM Unit and Value (Enhanced dropdown with prominent arrow & yellow border) */}
      <div className="flex flex-col gap-1">
        <label htmlFor="from-value" className="font-sans text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide">
          From Unit &amp; Value
        </label>
        <div className="grid grid-cols-12 gap-2 items-center">
          <input
            id="from-value"
            type="number"
            inputMode="decimal"
            value={fromValue}
            onChange={(e) => handleFromChange(e.target.value)}
            className="col-span-5 h-11 px-3.5 rounded-xl bg-white border-2 border-slate-300 hover:border-slate-400 font-sans tabular-nums text-sm font-semibold text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/25 transition-all shadow-2xs"
            placeholder="0"
          />
          <div className="relative col-span-7">
            <select
              value={fromUnit}
              onChange={(e) => handleFromUnitChange(e.target.value)}
              className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-amber-100/80 hover:bg-amber-100 border-2 border-amber-400 hover:border-amber-500 font-sans text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/30 transition-all appearance-none cursor-pointer truncate shadow-2xs"
            >
              {currentCatConfig.units.map((u) => (
                <option key={u.id} value={u.id} className="bg-white text-slate-900 font-medium">{u.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-1.5 flex items-center pr-0.5">
              <div className="w-7 h-7 rounded-lg bg-amber-200 border border-amber-300 flex items-center justify-center text-amber-950 shadow-2xs">
                <ChevronDown className="w-4 h-4 stroke-[3]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Tactile Swap Button with Horizontal Divider Lines */}
      <div className="flex items-center gap-2 my-0.5 sm:my-1">
        <hr className="flex-1 border-slate-200" />
        <button
          type="button"
          onClick={handleSwapUnits}
          title="Swap units [S]"
          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-600 border border-slate-300 hover:border-amber-400 flex items-center justify-center shadow-2xs transition-all cursor-pointer shrink-0"
        >
          <ArrowLeftRight size={13} />
        </button>
        <hr className="flex-1 border-slate-200" />
      </div>

      {/* TO Unit and Value (Enhanced dropdown with prominent arrow & yellow border) */}
      <div className="flex flex-col gap-1">
        <label htmlFor="to-value" className="font-sans text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wide">
          To Unit (Reverse Editable)
        </label>
        <div className="grid grid-cols-12 gap-2 items-center">
          <input
            id="to-value"
            type="number"
            inputMode="decimal"
            value={toValue}
            onChange={(e) => handleToChange(e.target.value)}
            className="col-span-5 h-11 px-3.5 rounded-xl bg-white border-2 border-slate-300 hover:border-slate-400 font-sans tabular-nums text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/25 transition-all shadow-2xs"
            placeholder="Result"
          />
          <div className="relative col-span-7">
            <select
              value={toUnit}
              onChange={(e) => handleToUnitChange(e.target.value)}
              className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-amber-100/80 hover:bg-amber-100 border-2 border-amber-400 hover:border-amber-500 font-sans text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-400/30 transition-all appearance-none cursor-pointer truncate shadow-2xs"
            >
              {currentCatConfig.units.map((u) => (
                <option key={u.id} value={u.id} className="bg-white text-slate-900 font-medium">{u.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-1.5 flex items-center pr-0.5">
              <div className="w-7 h-7 rounded-lg bg-amber-200 border border-amber-300 flex items-center justify-center text-amber-950 shadow-2xs">
                <ChevronDown className="w-4 h-4 stroke-[3]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE INLINE RESULT & COPY BAR (Visible only on <768px right under inputs) */}
      <div className="md:hidden flex items-center justify-between gap-2 pt-1">
        <div className="flex-1 min-w-0 bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold truncate">
          {formulaStr}
        </div>
        <button
          type="button"
          onClick={() => copyText(displayResult !== '—' ? displayResult : '0', setCopiedValue)}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer transition-all border border-amber-500"
        >
          {copiedValue ? <Check size={13} className="text-slate-950" /> : <Copy size={13} />}
          <span>{copiedValue ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* MOBILE QUICK PRESETS CAROUSEL WITH ARROWS (<768px below inputs) */}
      <div className="md:hidden flex items-center gap-1.5 w-full pt-1">
        <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">Quick:</span>
        <button
          type="button"
          onClick={() => scrollContainer(presetScrollRef, 'left')}
          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 cursor-pointer"
          aria-label="Previous presets"
        >
          <ChevronLeft size={13} className="stroke-[2.5]" />
        </button>

        <div
          ref={presetScrollRef}
          className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
        >
          {UNIT_PRESETS.map((p) => {
            const isSelected =
              p.category === selectedCategory &&
              p.fromUnit === fromUnit &&
              p.toUnit === toUnit &&
              p.value === parseFloat(fromValue);

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-full font-sans text-[11px] font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollContainer(presetScrollRef, 'right')}
          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 cursor-pointer"
          aria-label="Next presets"
        >
          <ChevronRight size={13} className="stroke-[2.5]" />
        </button>
      </div>

      {/* Standard footer */}
      <div className="mt-auto pt-2.5 border-t border-slate-200 flex items-center justify-between font-sans text-[11px] text-slate-500">
        <span>
          Standard:{' '}
          <strong className="text-slate-800 font-semibold">
            {selectedCategory === 'digital' ? 'Binary (1024)' : 'International SI'}
          </strong>
        </span>
        <span>
          Engine:{' '}
          <strong className="text-amber-600 font-semibold">100% Client-Side</strong>
        </span>
      </div>
    </div>
  );

  // ── RIGHT PANEL: RESULT CARD & ALL-UNITS COMPARISON ───────────────────────
  const resultPanel = (
    <div className="w-full h-full p-3.5 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col gap-3.5 text-left">

      {/* Clean High-Contrast Light Result Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-slate-600 font-sans text-xs font-bold tracking-[0.06em] uppercase">
            CONVERTED RESULT
          </span>
          <span className="text-slate-700 bg-amber-100/70 border border-amber-300 px-2.5 py-1 rounded-md text-[13px] font-semibold tabular-nums">
            {fromValue || '0'} {fromSymbol}
          </span>
        </div>

        <div className="flex items-baseline gap-1 sm:gap-2 mb-1.5">
          <span className="text-slate-900 text-3xl sm:text-[42px] font-extrabold leading-[1.1] tabular-nums tracking-tight truncate">
            {displayResult}
          </span>
          <span className="text-amber-600 text-xl sm:text-2xl font-bold ml-2 shrink-0">
            {toSymbol}
          </span>
        </div>

        <div className="bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-lg text-xs font-semibold inline-block mt-1">
          {formulaStr}
        </div>
      </div>

      {/* Side-by-Side 2-Column Copy Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => copyText(displayResult !== '—' ? displayResult : '0', setCopiedValue)}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-sans font-bold text-xs sm:text-sm py-2 px-3 sm:px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all border border-amber-500"
        >
          {copiedValue ? <Check size={15} className="text-slate-950" /> : <Copy size={15} />}
          <span>{copiedValue ? 'Copied!' : 'Copy Value'}</span>
        </button>

        <button
          type="button"
          onClick={() => copyText(equationStr, setCopiedEquation)}
          className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-sans font-semibold text-xs sm:text-sm py-2 px-3 sm:px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs"
        >
          {copiedEquation ? <Check size={15} className="text-amber-600" /> : <Copy size={15} />}
          <span>{copiedEquation ? 'Copied!' : 'Copy Equation'}</span>
        </button>
      </div>

      {/* Compact Horizontal Decimal Precision Row */}
      <div className="flex items-center justify-between py-1 px-1 border-b border-slate-200">
        <span className="font-sans text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Decimal Precision
        </span>
        <div className="inline-flex rounded-lg border border-slate-300 p-0.5 bg-slate-100 gap-0.5">
          {[2, 4, 6, 8, 0].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPrecision(p)}
              className={`px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                precision === p
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/70 font-medium'
              }`}
            >
              {p === 0 ? 'Exact' : p}
            </button>
          ))}
        </div>
      </div>

      {/* All Equivalent Units Card (Directly in Right Column Above Fold) */}
      <div className="flex flex-col gap-1.5 pt-1 flex-1">
        <div className="flex items-center justify-between">
          <span className="font-sans text-xs font-bold uppercase tracking-wider text-slate-800">
            ALL {currentCatConfig.name.toUpperCase()} CONVERSIONS FOR {fromValue || '0'} {fromSymbol.toUpperCase()}
          </span>
          <span className="font-sans text-[11px] text-slate-500 hidden sm:inline">
            Click row to select target
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[300px] overflow-y-auto pr-0.5 no-scrollbar">
          {currentCatConfig.units.map((u) => {
            const conv = calculateUnitConversion({
              category: selectedCategory,
              value: numFrom,
              fromUnit,
              toUnit: u.id,
            });
            const formatted = formatUnitValue(conv.result, precision);
            const isTarget = u.id === toUnit;
            const isRowCopied = copiedUnitId === u.id;

            return (
              <div
                key={u.id}
                onClick={() => {
                  setToUnit(u.id);
                  lastEditedRef.current = 'from';
                }}
                className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                  isTarget
                    ? 'bg-amber-50 border-amber-300 shadow-2xs'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
                title={`Convert to ${u.label}`}
              >
                <div className="min-w-0 pr-2">
                  <span className={`block text-xs truncate ${isTarget ? 'text-amber-950 font-bold' : 'text-slate-600 font-medium'}`}>
                    {u.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`font-sans text-xs font-semibold tabular-nums ${isTarget ? 'text-amber-700' : 'text-slate-900'}`}>
                    {formatted}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyText(String(conv.result), () => {
                        setCopiedUnitId(u.id);
                        setTimeout(() => setCopiedUnitId(null), 1500);
                      });
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                    title={`Copy ${formatted}`}
                    aria-label={`Copy value in ${u.label}`}
                  >
                    {isRowCopied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ── SEO REFERENCE GUIDE SECTION ───────────────────────────────────────────
  const guideSection = (
    <GuideAccordion title="Measurement Conversion Reference Guide — Metric, Imperial & Digital">
      <div className="space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed text-left">
        <p>
          Units of measurement govern international trade, engineering specifications, culinary recipes, and computer storage systems. Converting seamlessly between the International System of Units (SI Metric) and United States Customary units ensures precision without arithmetic errors.
        </p>

        <h4 className="font-semibold text-slate-900 text-sm pt-1">
          Common Measurement &amp; Size Conversion Cheat Sheet
        </h4>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-xs font-sans border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left py-2.5 px-3.5 font-semibold text-slate-900 uppercase tracking-wide text-[10px]">Metric</th>
                <th className="text-center py-2.5 px-3.5 font-semibold text-slate-900 uppercase tracking-wide text-[10px]">→</th>
                <th className="text-left py-2.5 px-3.5 font-semibold text-slate-900 uppercase tracking-wide text-[10px]">Imperial / US</th>
                <th className="text-right py-2.5 px-3.5 font-semibold text-slate-900 uppercase tracking-wide text-[10px]">Exact Factor</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['1 cm', 'Inches (in)',        '0.393701'],
                ['1 kg', 'Pounds (lb)',         '2.20462'],
                ['1 km', 'Miles (mi)',           '0.621371'],
                ['0°C',  'Fahrenheit (°F)',      '32°F'],
                ['1 g',  'Ounces (oz)',          '0.035274'],
                ['1 L',  'Fl. Ounces (fl oz)',   '33.814'],
                ['1 m²', 'Sq. Feet (ft²)',       '10.7639'],
                ['1 km/h','Miles/hr (mph)',      '0.621371'],
                ['1 MB', 'Megabytes (binary)',   '1,048,576 bytes'],
                ['1 kPa','PSI (psi)',            '0.145038'],
              ].map(([metric, imperial, factor]) => (
                <tr key={metric} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="py-2.5 px-3.5 tabular-nums font-semibold text-slate-900">{metric}</td>
                  <td className="py-2.5 px-3.5 text-center text-slate-400">→</td>
                  <td className="py-2.5 px-3.5 text-slate-600">{imperial}</td>
                  <td className="py-2.5 px-3.5 text-right tabular-nums font-bold text-amber-600">{factor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 className="font-semibold text-slate-900 text-sm pt-1">
          Metric SI vs. Imperial Constants
        </h4>
        <p>
          Under international treaty since 1959, 1 international inch is legally defined as exactly 25.4 millimeters, and 1 avoirdupois pound is exactly 0.45359237 kilograms. Our converter uses exact certified floating-point constants to guarantee zero drift across multi-step unit conversions.
        </p>

        <h4 className="font-semibold text-slate-900 text-sm pt-1">
          Binary vs. Decimal Digital Storage
        </h4>
        <p>
          Operating systems measure in 1024 (KiB/GiB), while hard drive manufacturers market in 1000 (GB decimal). This is why a 1 TB hard drive appears as only ~931 GB in Windows File Explorer. Our digital storage converter uses the binary 1024 standard matching macOS, Windows, and Linux system tools.
        </p>

        <h4 className="font-semibold text-slate-900 text-sm pt-1">
          Temperature Quick Anchors
        </h4>
        <p>
          Memorize these reference points: <strong>0°C = 32°F</strong> (freezing), <strong>20°C = 68°F</strong> (room temperature), <strong>37°C = 98.6°F</strong> (human body temperature), <strong>100°C = 212°F</strong> (boiling at sea level). Formula: °F = (°C × 1.8) + 32.
        </p>
      </div>
    </GuideAccordion>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={() => copyText(typeof window !== 'undefined' ? window.location.href : '', setCopiedValue)}
      copiedLink={copiedValue}
      showModeToggle={false}
      stickyHud={undefined}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={guideSection}
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
