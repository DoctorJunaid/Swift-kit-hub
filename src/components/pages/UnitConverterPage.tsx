import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const UNIT_CONVERTER_TAKEAWAYS = [
  'Multi-Standard Dimensional Conversion: Seamless conversion between Metric (SI), US Customary, and Imperial measurement standards.',
  'High-Precision Floating-Point Engine: Mitigates binary IEEE-754 rounding inaccuracies across science, engineering, and culinary calculations.',
  'Extensive Domain Coverage: Supports length, mass, temperature, area, volume, velocity, and digital byte storage units.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { calculateUnitConversion, UNIT_FACTORS } from '../../utils/calculatorMath';
import {
  ArrowUpDown,
  ChevronsUpDown,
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
  ChevronLeft,
  ChevronRight,
  Share2,
  History,
  Sparkles,
  Trophy,
  Trash2,
  Lightbulb,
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
  icon: React.ElementType;
  defaultFrom: string;
  defaultTo: string;
  units: UnitDef[];
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'length',
    name: 'Length',
    icon: Ruler,
    defaultFrom: 'm',
    defaultTo: 'cm',
    units: [
      { id: 'm',    label: 'Metre (m)',         symbol: 'm'  },
      { id: 'cm',   label: 'Centimetre (cm)',   symbol: 'cm' },
      { id: 'mm',   label: 'Millimetre (mm)',   symbol: 'mm' },
      { id: 'km',   label: 'Kilometre (km)',    symbol: 'km' },
      { id: 'inch', label: 'Inch (in)',         symbol: 'in' },
      { id: 'foot', label: 'Foot (ft)',         symbol: 'ft' },
      { id: 'yard', label: 'Yard (yd)',         symbol: 'yd' },
      { id: 'mile', label: 'Mile (mi)',         symbol: 'mi' },
    ],
  },
  {
    id: 'weight',
    name: 'Weight / Mass',
    icon: Scale,
    defaultFrom: 'kg',
    defaultTo: 'lb',
    units: [
      { id: 'kg',    label: 'Kilogram (kg)',     symbol: 'kg' },
      { id: 'lb',    label: 'Pound (lb)',        symbol: 'lb' },
      { id: 'g',     label: 'Gram (g)',          symbol: 'g'  },
      { id: 'mg',    label: 'Milligram (mg)',    symbol: 'mg' },
      { id: 'oz',    label: 'Ounce (oz)',        symbol: 'oz' },
      { id: 'ton',   label: 'Metric Ton (t)',    symbol: 't'  },
      { id: 'stone', label: 'Stone (st)',        symbol: 'st' },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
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
      { id: 'm2',      label: 'Square Metre (m²)',     symbol: 'm²'   },
      { id: 'ft2',     label: 'Square Foot (ft²)',      symbol: 'ft²'  },
      { id: 'km2',     label: 'Square Kilometre (km²)', symbol: 'km²'  },
      { id: 'mi2',     label: 'Square Mile (mi²)',      symbol: 'mi²'  },
      { id: 'acre',    label: 'Acre (ac)',             symbol: 'ac'   },
      { id: 'hectare', label: 'Hectare (ha)',          symbol: 'ha'   },
      { id: 'yd2',     label: 'Square Yard (yd²)',      symbol: 'yd²'  },
      { id: 'in2',     label: 'Square Inch (in²)',      symbol: 'in²'  },
      { id: 'cm2',     label: 'Square Centimetre (cm²)',symbol: 'cm²'  },
      { id: 'mm2',     label: 'Square Millimetre (mm²)',symbol: 'mm²'  },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    icon: FlaskConical,
    defaultFrom: 'l',
    defaultTo: 'gallon',
    units: [
      { id: 'l',      label: 'Litre (L)',           symbol: 'L'    },
      { id: 'gallon', label: 'Gallon US (gal)',     symbol: 'gal'  },
      { id: 'ml',     label: 'Millilitre (ml)',     symbol: 'ml'   },
      { id: 'floz',   label: 'Fluid Ounce (fl oz)', symbol: 'fl oz'},
      { id: 'cup',    label: 'Cup (cup)',           symbol: 'cup'  },
      { id: 'pint',   label: 'Pint (pt)',           symbol: 'pt'   },
      { id: 'quart',  label: 'Quart (qt)',          symbol: 'qt'   },
    ],
  },
  {
    id: 'digital',
    name: 'Digital Storage',
    icon: HardDrive,
    defaultFrom: 'GB',
    defaultTo: 'MB',
    units: [
      { id: 'GB', label: 'Gigabyte (GB)', symbol: 'GB' },
      { id: 'MB', label: 'Megabyte (MB)', symbol: 'MB' },
      { id: 'TB', label: 'Terabyte (TB)', symbol: 'TB' },
      { id: 'KB', label: 'Kilobyte (KB)', symbol: 'KB' },
      { id: 'B',  label: 'Byte (B)',     symbol: 'B'  },
      { id: 'PB', label: 'Petabyte (PB)', symbol: 'PB' },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    icon: Gauge,
    defaultFrom: 'mph',
    defaultTo: 'km/h',
    units: [
      { id: 'mph',   label: 'Miles per hour (mph)',   symbol: 'mph'  },
      { id: 'km/h',  label: 'Kilometres per hour (km/h)', symbol: 'km/h' },
      { id: 'm/s',   label: 'Metres per second (m/s)',symbol: 'm/s'  },
      { id: 'knots', label: 'Knot (kn)',              symbol: 'kn'   },
    ],
  },
  {
    id: 'time',
    name: 'Time',
    icon: Clock,
    defaultFrom: 'hr',
    defaultTo: 'min',
    units: [
      { id: 'hr',    label: 'Hour (hr)',        symbol: 'hr'  },
      { id: 'min',   label: 'Minute (min)',      symbol: 'min' },
      { id: 's',     label: 'Second (s)',       symbol: 's'   },
      { id: 'day',   label: 'Day (d)',          symbol: 'd'   },
      { id: 'week',  label: 'Week (wk)',        symbol: 'wk'  },
      { id: 'month', label: 'Month (mo)',       symbol: 'mo'  },
      { id: 'year',  label: 'Year (yr)',        symbol: 'yr'  },
      { id: 'ms',    label: 'Millisecond (ms)', symbol: 'ms'  },
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    icon: Wind,
    defaultFrom: 'psi',
    defaultTo: 'bar',
    units: [
      { id: 'psi',  label: 'Pound-force per sq in (psi)', symbol: 'psi'  },
      { id: 'bar',  label: 'Bar (bar)',                   symbol: 'bar'  },
      { id: 'atm',  label: 'Standard atmosphere (atm)',   symbol: 'atm'  },
      { id: 'kpa',  label: 'Kilopascal (kPa)',            symbol: 'kPa'  },
      { id: 'pa',   label: 'Pascal (Pa)',                 symbol: 'Pa'   },
      { id: 'mpa',  label: 'Megapascal (MPa)',            symbol: 'MPa'  },
      { id: 'mmhg', label: 'Millimetre of mercury (mmHg)',symbol: 'mmHg' },
      { id: 'inhg', label: 'Inch of mercury (inHg)',      symbol: 'inHg' },
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    icon: Zap,
    defaultFrom: 'kcal',
    defaultTo: 'kj',
    units: [
      { id: 'kcal', label: 'Kilocalorie (kcal)', symbol: 'kcal' },
      { id: 'kj',   label: 'Kilojoule (kJ)',     symbol: 'kJ'   },
      { id: 'j',    label: 'Joule (J)',          symbol: 'J'    },
      { id: 'cal',  label: 'Calorie (cal)',      symbol: 'cal'  },
      { id: 'wh',   label: 'Watt-hour (Wh)',     symbol: 'Wh'   },
      { id: 'kwh',  label: 'Kilowatt-hour (kWh)',symbol: 'kWh'  },
      { id: 'btu',  label: 'British thermal unit (BTU)', symbol: 'BTU' },
      { id: 'ftlb', label: 'Foot-pound (ft·lb)', symbol: 'ft·lb'},
      { id: 'ev',   label: 'Electronvolt (eV)',  symbol: 'eV'   },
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
  { id: '100cm-in',     name: '100 cm → in',     category: 'length',      value: 100,  fromUnit: 'cm',   toUnit: 'inch' },
  { id: '1kg-lb',       name: '1 kg → lb',       category: 'weight',      value: 1,    fromUnit: 'kg',   toUnit: 'lb'   },
  { id: '68f-c',        name: '68°F → °C',       category: 'temperature', value: 68,   fromUnit: 'F',    toUnit: 'C'    },
  { id: '100kmh-mph',   name: '100 km/h → mph',  category: 'speed',       value: 100,  fromUnit: 'km/h', toUnit: 'mph'  },
  { id: '1gb-mb',       name: '1 GB → MB',       category: 'digital',     value: 1,    fromUnit: 'GB',   toUnit: 'MB'   },
  { id: '5k-run',       name: '5 km → mi',       category: 'length',      value: 5,    fromUnit: 'km',   toUnit: 'mile' },
  { id: '1m-ft',        name: '1 m → ft',        category: 'length',      value: 1,    fromUnit: 'm',    toUnit: 'foot' },
  { id: '1gal-l',       name: '1 gal → L',       category: 'volume',      value: 1,    fromUnit: 'gallon', toUnit: 'l'  },
  { id: '100psi-bar',   name: '100 psi → bar',   category: 'pressure',    value: 100,  fromUnit: 'psi',  toUnit: 'bar'  },
  { id: '500g-lb',      name: '500 g → lb',      category: 'weight',      value: 500,  fromUnit: 'g',    toUnit: 'lb'   },
];

// Category-specific quick conversion pairs for contextual 1-click execution
const CATEGORY_POPULAR_PAIRS: Record<UnitCategory, Array<{ label: string; value: number; from: string; to: string }>> = {
  length: [
    { label: '100 cm → in', value: 100, from: 'cm', to: 'inch' },
    { label: '1 m → ft',    value: 1,   from: 'm',  to: 'foot' },
    { label: '5 km → mi',   value: 5,   from: 'km', to: 'mile' },
    { label: '1 in → mm',   value: 1,   from: 'inch', to: 'mm' },
    { label: '1 mi → km',   value: 1,   from: 'mile', to: 'km' },
  ],
  weight: [
    { label: '1 kg → lb',  value: 1,   from: 'kg', to: 'lb' },
    { label: '500 g → lb', value: 500, from: 'g',  to: 'lb' },
    { label: '1 lb → oz',  value: 1,   from: 'lb', to: 'oz' },
    { label: '1 ton → kg', value: 1,   from: 'ton', to: 'kg' },
    { label: '1 oz → g',   value: 1,   from: 'oz', to: 'g' },
  ],
  temperature: [
    { label: '68°F → °C (Room)',    value: 68,   from: 'F', to: 'C' },
    { label: '32°F → °C (Freeze)',  value: 32,   from: 'F', to: 'C' },
    { label: '98.6°F → °C (Body)',  value: 98.6, from: 'F', to: 'C' },
    { label: '100°C → °F (Boil)',   value: 100,  from: 'C', to: 'F' },
    { label: '0°C → K',             value: 0,    from: 'C', to: 'K' },
  ],
  digital: [
    { label: '1 GB → MB',    value: 1,    from: 'GB', to: 'MB' },
    { label: '1 TB → GB',    value: 1,    from: 'TB', to: 'GB' },
    { label: '1024 MB → GB', value: 1024, from: 'MB', to: 'GB' },
    { label: '1 MB → KB',    value: 1,    from: 'MB', to: 'KB' },
    { label: '100 GB → TB',  value: 100,  from: 'GB', to: 'TB' },
  ],
  speed: [
    { label: '100 km/h → mph', value: 100, from: 'km/h', to: 'mph' },
    { label: '65 mph → km/h',  value: 65,  from: 'mph',  to: 'km/h' },
    { label: '10 m/s → km/h',  value: 10,  from: 'm/s',   to: 'km/h' },
    { label: '1 knot → mph',   value: 1,   from: 'knots', to: 'mph' },
  ],
  volume: [
    { label: '1 gal → L',      value: 1,   from: 'gallon', to: 'l' },
    { label: '1 L → fl oz',    value: 1,   from: 'l',      to: 'floz' },
    { label: '1 cup → ml',     value: 1,   from: 'cup',    to: 'ml' },
    { label: '500 ml → cup',   value: 500, from: 'ml',     to: 'cup' },
  ],
  area: [
    { label: '1 m² → ft²',     value: 1,   from: 'm2',   to: 'ft2' },
    { label: '1 acre → sq ft', value: 1,   from: 'acre', to: 'ft2' },
    { label: '1 ha → acre',    value: 1,   from: 'hectare', to: 'acre' },
    { label: '1000 ft² → m²',  value: 1000,from: 'ft2',  to: 'm2' },
  ],
  time: [
    { label: '1 hr → min',     value: 1,   from: 'hr',  to: 'min' },
    { label: '1 day → hr',     value: 1,   from: 'day', to: 'hr' },
    { label: '1 week → day',   value: 1,   from: 'week', to: 'day' },
    { label: '60 s → min',     value: 60,  from: 's',   to: 'min' },
  ],
  pressure: [
    { label: '100 psi → bar',  value: 100, from: 'psi', to: 'bar' },
    { label: '1 atm → psi',    value: 1,   from: 'atm', to: 'psi' },
    { label: '1 bar → kPa',    value: 1,   from: 'bar', to: 'kpa' },
  ],
  energy: [
    { label: '1 kcal → kJ',    value: 1,   from: 'kcal', to: 'kj' },
    { label: '1 kWh → BTU',    value: 1,   from: 'kwh',  to: 'btu' },
    { label: '1000 J → cal',   value: 1000,from: 'j',    to: 'cal' },
  ],
};

export interface ConversionHistoryItem {
  id: string;
  category: UnitCategory;
  fromValue: string;
  fromUnit: string;
  toUnit: string;
  fromSymbol: string;
  toSymbol: string;
  displayResult: string;
  timestamp: number;
}

const CURIOSITY_FACTS: Record<UnitCategory, string[]> = {
  digital: [
    'Why is a 1 TB drive only 931 GB in Windows? Hard drive makers calculate in decimal 10¹² (1,000,000,000,000 bytes), while Windows measures in binary 1024³ (1,073,741,824 bytes per GB). You don\'t lose storage—it is just counted in GiB!',
    'A single Petabyte (PB) of digital data could hold over 3.4 million high-resolution photos or 500 million pages of standard text.',
  ],
  length: [
    'Under the 1959 International Treaty, 1 international inch is legally defined as exactly 25.4 millimeters. US Customary length is officially defined by SI metric!',
    'A nautical mile (1,852 m) is based on the Earth itself—it equals exactly 1/60th of a degree (1 arcminute) of latitude along any meridian.',
  ],
  temperature: [
    '-40° is the unique intersection point where Fahrenheit and Celsius are identical: -40°C = -40°F.',
    'Absolute zero (0 Kelvin / -273.15°C / -459.67°F) is the theoretical floor where all molecular thermal vibration ceases.',
  ],
  weight: [
    'A pound of feathers weighs MORE than a pound of gold! Feathers are weighed in avoirdupois pounds (453.6 g), while gold is weighed in troy pounds (373.2 g).',
    'The official international kilogram was defined by a physical platinum-iridium cylinder stored in France until 2019, when it was redefined using the Planck constant.',
  ],
  speed: [
    'The speed unit "knot" comes from 17th-century sailors throwing a wood log on a knotted rope behind the ship and counting how many knots passed through hands in 30 seconds.',
    'Mach 1 (the speed of sound) drops from 343 m/s at sea level to 295 m/s at airliner cruising altitude because sound travels slower in cold air.',
  ],
  volume: [
    'An Imperial UK gallon (4.546 L) is 20% larger than a US gallon (3.785 L) because the British defined it as the exact volume of 10 pounds of distilled water at 62°F.',
    'A standard US liquid measuring cup is 8 fluid ounces (236.6 ml), while a metric cup in Australia & New Zealand is calibrated to 250 ml.',
  ],
  area: [
    'An acre was historically defined as the amount of farmland a team of two oxen could plow in a single day (43,560 square feet).',
    'One hectare (10,000 m²) is roughly equal to an international association football (soccer) stadium pitch.',
  ],
  time: [
    'Due to tidal friction gradually slowing Earth’s rotation, a single Earth day 600 million years ago was only about 21 hours long.',
    'A microsecond is to one second what one second is to roughly 11.5 days.',
  ],
  pressure: [
    'Standard atmospheric air pressure at sea level (1 atm) exerts roughly 14.7 pounds of force onto every square inch of your skin.',
    'At the bottom of the Mariana Trench, water pressure exceeds 1,000 atmospheres—equivalent to the weight of an elephant balanced on a postage stamp.',
  ],
  energy: [
    'One dietary Calorie (capital C) is actually a kilocalorie (1,000 scientific calories)—enough thermal energy to raise 1 liter of water by 1°C.',
    'A standard AA alkaline battery stores approximately 9,000 Joules of electrochemical energy.',
  ],
};

interface ChallengeQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const CHALLENGES: ChallengeQuestion[] = [
  {
    question: 'How many feet are in 1 international statute mile?',
    options: ['5,000 ft', '5,280 ft', '5,400 ft', '6,000 ft'],
    correctIndex: 1,
    explanation: 'An international statute mile is legally defined as exactly 5,280 feet (or 1,760 yards / 1,609.344 meters).',
  },
  {
    question: 'At what exact temperature are Celsius and Fahrenheit identical?',
    options: ['0°', '-32°', '-40°', '100°'],
    correctIndex: 2,
    explanation: 'Using the formula °F = (°C × 1.8) + 32: at -40, (-40 × 1.8) + 32 = -72 + 32 = -40°!',
  },
  {
    question: 'Why does a 1 TB hard drive show ~931 GB in Windows?',
    options: ['Partition corruption', 'Windows system reserve', 'Decimal (1000) vs Binary (1024)', 'Bad sectors'],
    correctIndex: 2,
    explanation: 'Drive makers sell in decimal 10¹² (1,000,000,000,000 bytes), but Windows computes in binary 1024³ (1,073,741,824 bytes/GB). 1,000,000,000,000 ÷ 1,073,741,824 ≈ 931.32 GB.',
  },
  {
    question: 'How many kilometers is a standard 5K road race in miles?',
    options: ['2.5 miles', '3.1 miles', '3.8 miles', '4.2 miles'],
    correctIndex: 1,
    explanation: '5 kilometers equals approximately 3.107 miles (5 × 0.621371).',
  },
  {
    question: 'Which weighs more: 1 pound of feathers or 1 pound of gold?',
    options: ['1 lb gold', '1 lb feathers', 'They weigh the exact same', 'Depends on gravity'],
    correctIndex: 1,
    explanation: 'Feathers are weighed in avoirdupois pounds (453.6 g), while gold is weighed in troy pounds (373.2 g). A pound of feathers is heavier!',
  },
  {
    question: 'How many US fluid ounces in 1 standard US cup?',
    options: ['6 fl oz', '8 fl oz', '10 fl oz', '12 fl oz'],
    correctIndex: 1,
    explanation: 'One standard US liquid measuring cup is exactly 8 US fluid ounces (~236.6 ml).',
  },
];

function formatUnitValue(val: number, precision: number): string {
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e12 || (abs < 1e-4 && abs > 0)) {
    return val.toExponential(4);
  }
  const maxDec = precision === 0 ? 8 : precision;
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
  const [fromValue, setFromValue]   = useState<string>('1');
  const [toValue, setToValue]       = useState<string>('100');
  const [fromUnit, setFromUnit]     = useState<string>('m');
  const [toUnit, setToUnit]         = useState<string>('cm');
  const [precision, setPrecision]   = useState<number>(4);
  const [copiedValue, setCopiedValue]       = useState(false);
  const [copiedEquation, setCopiedEquation] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [copiedUnitId, setCopiedUnitId]     = useState<string | null>(null);
  const lastEditedRef = useRef<'from' | 'to'>('from');

  // Viral Curiosity & Challenge State
  const [curiosityIndex, setCuriosityIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Local Calculation Vault State (Persisted in localStorage)
  const [history, setHistory] = useState<ConversionHistoryItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('swiftkithub_unit_history_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const currentCatConfig = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];

  // ── URL Query Param Initialization (Stateless Shareable Permalinks) ────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat') || params.get('category');
    const fUnit = params.get('from') || params.get('fromUnit');
    const tUnit = params.get('to') || params.get('toUnit');
    const val = params.get('v') || params.get('value');

    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      const targetCat = cat as UnitCategory;
      setSelectedCategory(targetCat);
      const cfg = CATEGORIES.find((c) => c.id === targetCat)!;
      const validFrom = fUnit && cfg.units.some((u) => u.id === fUnit) ? fUnit : cfg.defaultFrom;
      const validTo = tUnit && cfg.units.some((u) => u.id === tUnit) ? tUnit : cfg.defaultTo;
      setFromUnit(validFrom);
      setToUnit(validTo);
      if (val && !isNaN(parseFloat(val))) {
        setFromValue(val);
        const res = calculateUnitConversion({ category: targetCat, value: parseFloat(val), fromUnit: validFrom, toUnit: validTo });
        setToValue(String(Number(res.result.toFixed(precision))));
      }
    } else if (val && !isNaN(parseFloat(val))) {
      setFromValue(val);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sync URL Search Params for 1-Click Sharing ─────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.set('cat', selectedCategory);
      url.searchParams.set('v', fromValue || '1');
      url.searchParams.set('from', fromUnit);
      url.searchParams.set('to', toUnit);
      window.history.replaceState({}, '', url.toString());
    }, 250);
    return () => clearTimeout(timer);
  }, [selectedCategory, fromValue, fromUnit, toUnit]);

  // ── Local Vault Storage Helpers ───────────────────────────────────────────
  const saveToHistory = (item: Omit<ConversionHistoryItem, 'id' | 'timestamp'>) => {
    if (!item.fromValue || item.fromValue === '0' || item.displayResult === '—') return;
    setHistory((prev) => {
      if (
        prev.length > 0 &&
        prev[0].fromValue === item.fromValue &&
        prev[0].fromUnit === item.fromUnit &&
        prev[0].toUnit === item.toUnit
      ) {
        return prev;
      }
      const newItem: ConversionHistoryItem = {
        ...item,
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
      };
      const updated = [newItem, ...prev.slice(0, 6)];
      try {
        localStorage.setItem('swiftkithub_unit_history_v1', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('swiftkithub_unit_history_v1');
    } catch {}
  };

  const handleRestoreHistory = (item: ConversionHistoryItem) => {
    setSelectedCategory(item.category);
    setFromUnit(item.fromUnit);
    setToUnit(item.toUnit);
    setFromValue(item.fromValue);
    setToValue(item.displayResult);
    lastEditedRef.current = 'from';
  };

  const scrollContainer = (ref: React.RefObject<HTMLDivElement>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -120 : 120;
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

  // When switching categories, cleanly initialize From & To defaults
  const handleCategoryChange = (cat: UnitCategory) => {
    const cfg = CATEGORIES.find((c) => c.id === cat) || CATEGORIES[0];
    setSelectedCategory(cat);
    const primaryUnit = cfg.units[0]?.id || cfg.defaultFrom;
    const secondaryUnit = cfg.units[1]?.id || cfg.defaultTo;
    setFromUnit(primaryUnit);
    setToUnit(secondaryUnit);
    setFromValue('1');
    lastEditedRef.current = 'from';

    const res = calculateUnitConversion({ category: cat, value: 1, fromUnit: primaryUnit, toUnit: secondaryUnit });
    const p = precision === 0 ? 8 : precision;
    setToValue(String(Number(res.result.toFixed(p))));
  };

  // Swap From and To units with tactile feedback
  const handleSwapUnits = () => {
    const newFrom = toUnit;
    const newTo = fromUnit;
    setFromUnit(newFrom);
    setToUnit(newTo);
    setFromValue(toValue || '1');
    lastEditedRef.current = 'from';
  };

  // Auto-swap guard when user picks matching fromUnit
  const handleFromUnitChange = (newFrom: string) => {
    lastEditedRef.current = 'from';
    if (newFrom === toUnit) {
      setToUnit(fromUnit);
    }
    setFromUnit(newFrom);
  };

  // Auto-swap guard when user picks matching toUnit
  const handleToUnitChange = (newTo: string) => {
    lastEditedRef.current = 'from';
    if (newTo === fromUnit) {
      setFromUnit(toUnit);
    }
    setToUnit(newTo);
  };

  const handleApplyPreset = (p: UnitPreset) => {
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

  const fromSymbol = currentCatConfig.units.find((u) => u.id === fromUnit)?.symbol || fromUnit;
  const toSymbol   = currentCatConfig.units.find((u) => u.id === toUnit)?.symbol   || toUnit;
  const equationStr = `${fromValue || '0'} ${fromSymbol} = ${displayResult} ${toSymbol}`;

  // Google-style natural formula description
  const getFormulaDescription = () => {
    if (selectedCategory === 'temperature') {
      if (fromUnit === 'C' && toUnit === 'F') return '(°C × 9/5) + 32 = °F';
      if (fromUnit === 'F' && toUnit === 'C') return '(°F − 32) × 5/9 = °C';
      if (fromUnit === 'C' && toUnit === 'K') return '°C + 273.15 = K';
      if (fromUnit === 'K' && toUnit === 'C') return 'K − 273.15 = °C';
      return `${fromValue || '0'}°${fromSymbol} = ${displayResult}°${toSymbol}`;
    }
    const catFactors = UNIT_FACTORS[selectedCategory]?.rates;
    if (!catFactors) return liveMetrics.formula;
    const fromRate = catFactors[fromUnit] || 1;
    const toRate = catFactors[toUnit] || 1;
    const factor = fromRate / toRate;
    if (factor === 1) return `1 ${fromSymbol} = 1 ${toSymbol}`;
    const formattedFactor = formatUnitValue(factor, 6);
    return `multiply the ${currentCatConfig.name.toLowerCase()} value by ${formattedFactor} (1 ${fromSymbol} = ${formattedFactor} ${toSymbol})`;
  };

  const formulaStr = getFormulaDescription();

  const copyText = (text: string, setter: (v: boolean) => void) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  const handleShareResult = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareTitle = `${fromValue || '0'} ${fromSymbol} = ${displayResult} ${toSymbol} | SwiftKitHub Unit Converter`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `Exact unit conversion: ${equationStr} (100% private, client-side on SwiftKitHub)`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    copyText(shareUrl, setCopiedShareLink);
  };

  // Auto-save active calculation to local vault after debounce
  useEffect(() => {
    if (!fromValue || fromValue === '0' || displayResult === '—') return;
    const timer = setTimeout(() => {
      saveToHistory({
        category: selectedCategory,
        fromValue,
        fromUnit,
        toUnit,
        fromSymbol,
        toSymbol,
        displayResult,
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [fromValue, fromUnit, toUnit, displayResult, selectedCategory, fromSymbol, toSymbol]);

  // ── LEFT PANEL: GOOGLE-INSPIRED UNIVERSAL CONVERTER CARD ─────────────────
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col gap-3.5 sm:gap-4 text-left">
      {/* Category Selection: Google-style Selector Dropdown + Apple Micro-Pill Carousel */}
      <div className="flex flex-col gap-2">
        {/* Google-style full width Category Dropdown */}
        <div className="relative w-full">
          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value as UnitCategory)}
            aria-label="Measurement Category"
            className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-slate-300 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 font-sans text-sm font-semibold text-slate-800 transition-all appearance-none cursor-pointer truncate shadow-2xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id} className="bg-white text-slate-900 font-medium">
                {c.name} ({c.units.length} units)
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
            <ChevronsUpDown className="w-4 h-4 stroke-[2.2]" />
          </div>
        </div>

        {/* Tactile Horizontal Category Pills with Smooth Scroll Arrows */}
        <div className="flex items-center gap-1.5 w-full">
          <button
            type="button"
            onClick={() => scrollContainer(categoryScrollRef, 'left')}
            className="w-6 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center shrink-0 border border-slate-200 transition-colors cursor-pointer"
            title="Scroll categories left"
            aria-label="Previous categories"
          >
            <ChevronLeft size={14} className="stroke-[2.5]" />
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
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer transition-all active:scale-95 ${
                    isCatSelected
                      ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-2xs'
                      : 'bg-slate-100/80 hover:bg-slate-200/80 text-slate-600 border border-slate-200/80'
                  }`}
                >
                  <Icon size={12} className="shrink-0" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollContainer(categoryScrollRef, 'right')}
            className="w-6 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center shrink-0 border border-slate-200 transition-colors cursor-pointer"
            title="Scroll categories right"
            aria-label="Next categories"
          >
            <ChevronRight size={14} className="stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Conversion Row 1: FROM Value & Unit */}
      <div className="grid grid-cols-12 gap-2 sm:gap-2.5 items-center">
        <div className="col-span-5 relative">
          <input
            id="from-value"
            type="number"
            inputMode="decimal"
            value={fromValue}
            onChange={(e) => handleFromChange(e.target.value)}
            className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 font-sans tabular-nums text-base sm:text-lg font-semibold text-slate-900 transition-all shadow-2xs"
            placeholder="0"
            aria-label="Value to convert"
          />
        </div>

        <div className="relative col-span-7">
          <select
            value={fromUnit}
            onChange={(e) => handleFromUnitChange(e.target.value)}
            aria-label="Unit to convert from"
            className="w-full h-12 pl-3.5 pr-10 rounded-xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-300 hover:border-slate-400 font-sans text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 transition-all appearance-none cursor-pointer truncate shadow-2xs"
          >
            {currentCatConfig.units.map((u) => (
              <option key={u.id} value={u.id} className="bg-white text-slate-900 font-medium">
                {u.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
            <ChevronsUpDown className="w-4 h-4 stroke-[2.2]" />
          </div>
        </div>
      </div>

      {/* Tactile Center Swap Divider */}
      <div className="flex items-center gap-2 my-0.5 sm:my-1">
        <hr className="flex-1 border-slate-200" />
        <button
          type="button"
          onClick={handleSwapUnits}
          title="Swap units [S]"
          className="group w-8 h-8 rounded-full bg-white hover:bg-amber-50 text-slate-500 hover:text-amber-700 border border-slate-200 hover:border-amber-300 flex items-center justify-center shadow-2xs transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
          aria-label="Swap from and to units"
        >
          <ArrowUpDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-180" />
        </button>
        <hr className="flex-1 border-slate-200" />
      </div>

      {/* Conversion Row 2: TO Value & Unit (Reverse Editable) */}
      <div className="grid grid-cols-12 gap-2 sm:gap-2.5 items-center">
        <div className="col-span-5 relative">
          <input
            id="to-value"
            type="number"
            inputMode="decimal"
            value={toValue}
            onChange={(e) => handleToChange(e.target.value)}
            className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 font-sans tabular-nums text-base sm:text-lg font-bold text-slate-900 transition-all shadow-2xs"
            placeholder="Result"
            aria-label="Converted value"
          />
        </div>

        <div className="relative col-span-7">
          <select
            value={toUnit}
            onChange={(e) => handleToUnitChange(e.target.value)}
            aria-label="Unit to convert to"
            className="w-full h-12 pl-3.5 pr-10 rounded-xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-300 hover:border-slate-400 font-sans text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 transition-all appearance-none cursor-pointer truncate shadow-2xs"
          >
            {currentCatConfig.units.map((u) => (
              <option key={u.id} value={u.id} className="bg-white text-slate-900 font-medium">
                {u.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
            <ChevronsUpDown className="w-4 h-4 stroke-[2.2]" />
          </div>
        </div>
      </div>

      {/* Google-Style Formula Bar & Quick ASMR Copy Button */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="shrink-0 px-2 py-0.5 rounded-md bg-amber-100/90 text-amber-950 border border-amber-200/90 text-[11px] font-bold tracking-wide uppercase">
            Formula
          </span>
          <span className="font-sans text-xs sm:text-sm font-medium text-slate-700 truncate" title={formulaStr}>
            {formulaStr}
          </span>
        </div>

        <button
          type="button"
          onClick={() => copyText(displayResult !== '—' ? displayResult : '0', setCopiedValue)}
          className="shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-500 active:scale-95 text-slate-950 font-sans text-xs font-bold transition-all shadow-2xs border border-amber-500 cursor-pointer"
          title="Copy converted value"
        >
          {copiedValue ? <Check size={13} className="stroke-[3]" /> : <Copy size={13} />}
          <span>{copiedValue ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Subtle Quick Presets Chips - Category Contextual */}
      {CATEGORY_POPULAR_PAIRS[selectedCategory] && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth pt-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
            {currentCatConfig.name} Presets:
          </span>
          {CATEGORY_POPULAR_PAIRS[selectedCategory].map((pair) => {
            const isSelected =
              pair.from === fromUnit &&
              pair.to === toUnit &&
              pair.value === parseFloat(fromValue);
            return (
              <button
                key={pair.label}
                type="button"
                onClick={() => {
                  setFromUnit(pair.from);
                  setToUnit(pair.to);
                  setFromValue(String(pair.value));
                  lastEditedRef.current = 'from';
                  const res = calculateUnitConversion({
                    category: selectedCategory,
                    value: pair.value,
                    fromUnit: pair.from,
                    toUnit: pair.to,
                  });
                  const pp = precision === 0 ? 8 : precision;
                  setToValue(String(Number(res.result.toFixed(pp))));
                }}
                className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-full font-sans text-[11px] font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap active:scale-95 ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-2xs'
                    : 'bg-slate-50 hover:bg-amber-50/70 text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-amber-300'
                }`}
              >
                {pair.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Minimal Footer Note */}
      <div className="mt-auto pt-2.5 border-t border-slate-100 flex items-center justify-between font-sans text-[11px] text-slate-400">
        <span>
          Standard: <strong className="text-slate-700 font-semibold">{selectedCategory === 'digital' ? 'Binary (1024)' : 'International SI'}</strong>
        </span>
        <span>
          Engine: <strong className="text-amber-700 font-semibold">100% Client-Side Private</strong>
        </span>
      </div>
    </div>
  );

  // ── RIGHT PANEL: RESULT HERO & LIVE ALL-UNITS MATRIX ───────────────────────
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col gap-3.5 text-left">
      {/* Clean Light Result Hero Card */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-slate-500 font-sans text-xs font-bold tracking-[0.06em] uppercase">
            CONVERTED RESULT
          </span>
          <span className="text-slate-700 bg-amber-100/70 border border-amber-200/80 px-2.5 py-0.5 rounded-md text-xs font-semibold tabular-nums">
            {fromValue || '0'} {fromSymbol}
          </span>
        </div>

        <div className="flex items-baseline gap-1 sm:gap-2 mb-1.5">
          <span className="text-slate-900 text-3xl sm:text-[44px] font-extrabold leading-none tabular-nums tracking-tight truncate">
            {displayResult}
          </span>
          <span className="text-amber-600 text-xl sm:text-2xl font-bold ml-2 shrink-0">
            {toSymbol}
          </span>
        </div>

        <div className="bg-amber-50/90 text-amber-950 border border-amber-200/80 px-2.5 py-1 rounded-md text-xs font-medium inline-block mt-1">
          {formulaStr}
        </div>
      </div>

      {/* 3-Column Action Buttons: Copy Value, Copy Equation, Share Result */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => copyText(displayResult !== '—' ? displayResult : '0', setCopiedValue)}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-sans font-bold text-xs py-2 px-3 rounded-xl shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 border border-amber-500"
        >
          {copiedValue ? <Check size={14} className="text-slate-950 stroke-[3]" /> : <Copy size={14} />}
          <span>{copiedValue ? 'Copied!' : 'Copy Value'}</span>
        </button>

        <button
          type="button"
          onClick={() => copyText(equationStr, setCopiedEquation)}
          className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-sans font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-2xs"
        >
          {copiedEquation ? <Check size={14} className="text-amber-600 stroke-[3]" /> : <Copy size={14} />}
          <span>{copiedEquation ? 'Copied!' : 'Copy Equation'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareResult}
          className="bg-slate-900 hover:bg-slate-800 text-white font-sans font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-2xs"
          title="Share direct link to this exact calculation"
        >
          {copiedShareLink ? <Check size={14} className="text-emerald-400 stroke-[3]" /> : <Share2 size={14} />}
          <span>{copiedShareLink ? 'Link Copied!' : 'Share Result'}</span>
        </button>
      </div>

      {/* Local Calculation Vault (Recent Conversions) */}
      {history.length > 0 && (
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-200/60 text-[11px] font-mono text-slate-500">
            <span className="flex items-center gap-1 font-bold text-slate-700 uppercase tracking-wider">
              <History size={12} className="text-amber-600" />
              Recent Vault ({history.length})
            </span>
            <button
              type="button"
              onClick={clearHistory}
              className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer flex items-center gap-1 text-[10px]"
              title="Clear calculation history"
            >
              <Trash2 size={10} /> Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {history.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => handleRestoreHistory(h)}
                className="inline-flex items-center gap-1 h-6 px-2 rounded-md bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50/60 text-slate-700 font-sans text-[11px] font-medium transition-all cursor-pointer active:scale-95 shadow-3xs"
                title={`Click to restore: ${h.fromValue} ${h.fromSymbol} = ${h.displayResult} ${h.toSymbol}`}
              >
                <span className="font-semibold text-slate-900">{h.fromValue} {h.fromSymbol}</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-amber-700">{h.displayResult} {h.toSymbol}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Decimal Precision Segmented Switcher */}
      <div className="flex items-center justify-between py-1 px-1 border-b border-slate-100">
        <span className="font-sans text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Decimal Precision
        </span>
        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100 gap-0.5">
          {[2, 4, 6, 8, 0].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPrecision(p)}
              className={`px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer active:scale-95 ${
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

      {/* Live All-Units Equivalence Grid */}
      <div className="flex flex-col gap-1.5 pt-1 flex-1">
        <div className="flex items-center justify-between">
          <span className="font-sans text-xs font-bold uppercase tracking-wider text-slate-800">
            ALL {currentCatConfig.name.toUpperCase()} CONVERSIONS FOR {fromValue || '0'} {fromSymbol.toUpperCase()}
          </span>
          <span className="font-sans text-[11px] text-slate-400 hidden sm:inline">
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
                    : 'bg-slate-50/70 hover:bg-amber-50/40 hover:border-amber-200 border-slate-200/80'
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
                    {isRowCopied ? <Check size={12} className="text-emerald-600 stroke-[3]" /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Curiosity Fact Hook (Category-Specific Trivia) */}
      {CURIOSITY_FACTS[selectedCategory] && CURIOSITY_FACTS[selectedCategory].length > 0 && (
        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-left">
          <div className="flex items-center justify-between mb-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
              <Lightbulb size={13} className="text-amber-600 shrink-0" />
              Did you know?
            </span>
            <button
              type="button"
              onClick={() => setCuriosityIndex((prev) => prev + 1)}
              className="text-[10px] font-bold text-amber-700 hover:text-amber-950 flex items-center gap-0.5 cursor-pointer underline"
            >
              <Sparkles size={10} /> Next insight
            </button>
          </div>
          <p className="text-xs text-amber-950/90 leading-relaxed font-sans">
            {CURIOSITY_FACTS[selectedCategory][curiosityIndex % CURIOSITY_FACTS[selectedCategory].length]}
          </p>
        </div>
      )}

      {/* Interactive Quiz Mode: Test Your Intuition - Light Mode Pastel Card */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 text-slate-900 shadow-2xs text-left">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 tracking-wide uppercase">
            <Trophy size={14} className="text-amber-600" />
            Quick Brain Challenge
          </span>
          <button
            type="button"
            onClick={() => {
              setShowQuiz(!showQuiz);
              if (!showQuiz) {
                setQuizRevealed(false);
                setSelectedQuizOption(null);
              }
            }}
            className="text-[11px] font-semibold text-slate-700 hover:text-slate-950 px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shadow-3xs"
          >
            {showQuiz ? 'Close Quiz' : 'Test Your Knowledge (Quiz Mode)'}
          </button>
        </div>

        {showQuiz ? (
          <div className="space-y-2.5 pt-1">
            <div className="text-xs font-semibold text-slate-900 leading-snug">
              {CHALLENGES[quizIndex % CHALLENGES.length].question}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CHALLENGES[quizIndex % CHALLENGES.length].options.map((opt, optIdx) => {
                const currentQ = CHALLENGES[quizIndex % CHALLENGES.length];
                const isSelected = selectedQuizOption === optIdx;
                const isCorrect = optIdx === currentQ.correctIndex;
                let btnStyle = 'bg-white hover:bg-slate-100/80 text-slate-800 border-slate-200';
                if (quizRevealed) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-50 text-emerald-950 font-bold border-emerald-300';
                  } else if (isSelected && !isCorrect) {
                    btnStyle = 'bg-rose-50 text-rose-950 border-rose-300';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizRevealed}
                    onClick={() => {
                      setSelectedQuizOption(optIdx);
                      setQuizRevealed(true);
                      if (isCorrect) setQuizScore((s) => s + 1);
                    }}
                    className={`py-1.5 px-2.5 rounded-lg border text-xs font-sans text-left transition-all cursor-pointer ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizRevealed && (
              <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-950 leading-snug">
                <span className="font-bold text-amber-900 block mb-0.5">
                  {selectedQuizOption === CHALLENGES[quizIndex % CHALLENGES.length].correctIndex ? 'Spot on!' : 'Not quite.'}
                </span>
                {CHALLENGES[quizIndex % CHALLENGES.length].explanation}
                <div className="mt-2.5 flex items-center justify-between border-t border-amber-200/60 pt-2">
                  <span className="text-[10px] font-mono text-amber-800">Score: {quizScore} pts</span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizIndex((i) => i + 1);
                      setSelectedQuizOption(null);
                      setQuizRevealed(false);
                    }}
                    className="px-3 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-all cursor-pointer active:scale-95 border border-amber-500 shadow-2xs"
                  >
                    Next Question →
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-slate-600 leading-normal">
            Can you guess how many feet are in a mile or why 1 TB is only 931 GB? Tap to test your intuition!
          </p>
        )}
      </div>
    </div>
  );

  // ── SEO REFERENCE GUIDE SECTION ───────────────────────────────────────────
  const guideSection = (
    <GuideAccordion
      title="Measurement Conversion Reference Guide — Metric, Imperial & Digital"
      takeaways={UNIT_CONVERTER_TAKEAWAYS}
    >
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

  // ── QUICK CONVERSION PRESET ROW ──────────────────────────────────────────
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500 shrink-0 hidden md:inline mr-1">
          Quick Conversions:
        </span>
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
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap active:scale-95 ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-2xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 shadow-2xs'
              }`}
            >
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>
    </div>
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
