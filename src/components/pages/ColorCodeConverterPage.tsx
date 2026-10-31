import React, { useState, useMemo, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Pipette,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Eye,
  Sliders,
  Code2,
  Palette,
  CheckCircle2,
  XCircle,
  FileCode,
  Zap,
  Info,
  Layers,
  Contrast,
  ArrowRight
} from 'lucide-react';

interface ColorCodeConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface RgbaColor {
  r: number; // 0 - 255
  g: number; // 0 - 255
  b: number; // 0 - 255
  a: number; // 0 - 1
}

interface HslColor {
  h: number; // 0 - 360
  s: number; // 0 - 100
  l: number; // 0 - 100
  a: number; // 0 - 1
}

interface HsvColor {
  h: number; // 0 - 360
  s: number; // 0 - 100
  v: number; // 0 - 100
}

interface CmykColor {
  c: number; // 0 - 100
  m: number; // 0 - 100
  y: number; // 0 - 100
  k: number; // 0 - 100
}

// Complete CSS standard color names dictionary
const CSS_NAMED_COLORS: Record<string, string> = {
  aliceblue: '#f0f8ff',
  antiquewhite: '#faebd7',
  aqua: '#00ffff',
  aquamarine: '#7fffd4',
  azure: '#f0ffff',
  beige: '#f5f5dc',
  bisque: '#ffe4c4',
  black: '#000000',
  blanchedalmond: '#ffebcd',
  blue: '#0000ff',
  blueviolet: '#8a2be2',
  brown: '#a52a2a',
  burlywood: '#deb887',
  cadetblue: '#5f9ea0',
  chartreuse: '#7fff00',
  chocolate: '#d2691e',
  coral: '#ff7f50',
  cornflowerblue: '#6495ed',
  cornsilk: '#fff8dc',
  crimson: '#dc143c',
  cyan: '#00ffff',
  darkblue: '#00008b',
  darkcyan: '#008b8b',
  darkgoldenrod: '#b8860b',
  darkgray: '#a9a9a9',
  darkgreen: '#006400',
  darkkhaki: '#bdb76b',
  darkmagenta: '#8b008b',
  darkolivegreen: '#556b2f',
  darkorange: '#ff8c00',
  darkorchid: '#9932cc',
  darkred: '#8b0000',
  darksalmon: '#e9967a',
  darkseagreen: '#8fbc8f',
  darkslateblue: '#483d8b',
  darkslategray: '#2f4f4f',
  darkturquoise: '#00ced1',
  darkviolet: '#9400d3',
  deeppink: '#ff1493',
  deepskyblue: '#00bfff',
  dimgray: '#696969',
  dodgerblue: '#1e90ff',
  firebrick: '#b22222',
  floralwhite: '#fffaf0',
  forestgreen: '#228b22',
  fuchsia: '#ff00ff',
  gainsboro: '#dcdcdc',
  ghostwhite: '#f8f8ff',
  gold: '#ffd700',
  goldenrod: '#daa520',
  gray: '#808080',
  green: '#008000',
  greenyellow: '#adff2f',
  honeydew: '#f0fff0',
  hotpink: '#ff69b4',
  indianred: '#cd5c5c',
  indigo: '#4b0082',
  ivory: '#fffff0',
  khaki: '#f0e68c',
  lavender: '#e6e6fa',
  lavenderblush: '#fff0f5',
  lawngreen: '#7cfc00',
  lemonchiffon: '#fffacd',
  lightblue: '#add8e6',
  lightcoral: '#f08080',
  lightcyan: '#e0ffff',
  lightgoldenrodyellow: '#fafad2',
  lightgray: '#d3d3d3',
  lightgreen: '#90ee90',
  lightpink: '#ffb6c1',
  lightsalmon: '#ffa07a',
  lightseagreen: '#20b2aa',
  lightskyblue: '#87cefa',
  lightslategray: '#778899',
  lightsteelblue: '#b0c4de',
  lightyellow: '#ffffe0',
  lime: '#00ff00',
  limegreen: '#32cd32',
  linen: '#faf0e6',
  magenta: '#ff00ff',
  maroon: '#800000',
  mediumaquamarine: '#66cdaa',
  mediumblue: '#0000cd',
  mediumorchid: '#ba55d3',
  mediumpurple: '#9370db',
  mediumseagreen: '#3cb371',
  mediumslateblue: '#7b68ee',
  mediumspringgreen: '#00fa9a',
  mediumturquoise: '#48d1cc',
  mediumvioletred: '#c71585',
  midnightblue: '#191970',
  mintcream: '#f5fffa',
  mistyrose: '#ffe4e1',
  moccasin: '#ffe4b5',
  navajowhite: '#ffdead',
  navy: '#000080',
  oldlace: '#fdf5e6',
  olive: '#808000',
  olivedrab: '#6b8e23',
  orange: '#ffa500',
  orangered: '#ff4500',
  orchid: '#da70d6',
  palegoldenrod: '#eee8aa',
  palegreen: '#98fb98',
  paleturquoise: '#afeeee',
  palevioletred: '#db7093',
  papayawhip: '#ffefd5',
  peachpuff: '#ffdab9',
  peru: '#cd853f',
  pink: '#ffc0cb',
  plum: '#dda0dd',
  powderblue: '#b0e0e6',
  purple: '#800080',
  rebeccapurple: '#663399',
  red: '#ff0000',
  rosybrown: '#bc8f8f',
  royalblue: '#4169e1',
  saddlebrown: '#8b4513',
  salmon: '#fa8072',
  sandybrown: '#f4a460',
  seagreen: '#2e8b57',
  seashell: '#fff5ee',
  sienna: '#a0522d',
  silver: '#c0c0c0',
  skyblue: '#87ceeb',
  slateblue: '#6a5acd',
  slategray: '#708090',
  snow: '#fffafa',
  springgreen: '#00ff7f',
  steelblue: '#4682b4',
  tan: '#d2b48c',
  teal: '#008080',
  thistle: '#d8bfd8',
  tomato: '#ff6347',
  turquoise: '#40e0d0',
  violet: '#ee82ee',
  wheat: '#f5deb3',
  white: '#ffffff',
  whitesmoke: '#f5f5f5',
  yellow: '#ffff00',
  yellowgreen: '#9acd32',
};

// Inverted lookup map for hex -> name
const HEX_TO_NAMED: Record<string, string> = Object.entries(CSS_NAMED_COLORS).reduce(
  (acc, [name, hex]) => {
    acc[hex.toLowerCase()] = name;
    return acc;
  },
  {} as Record<string, string>
);

// Color Math Algorithms
function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

function hexToRgba(hex: string): RgbaColor | null {
  let clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]+$/.test(clean)) return null;

  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  } else if (clean.length === 4) {
    clean = clean.split('').map((c) => c + c).join('');
  }

  if (clean.length === 6) {
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return { r, g, b, a: 1 };
  } else if (clean.length === 8) {
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    const a = Math.round((parseInt(clean.substring(6, 8), 16) / 255) * 100) / 100;
    return { r, g, b, a };
  }
  return null;
}

function rgbaToHex(r: number, g: number, b: number, a = 1, includeAlpha = false): string {
  const rc = clamp(Math.round(r), 0, 255);
  const gc = clamp(Math.round(g), 0, 255);
  const bc = clamp(Math.round(b), 0, 255);
  const rHex = rc.toString(16).padStart(2, '0').toUpperCase();
  const gHex = gc.toString(16).padStart(2, '0').toUpperCase();
  const bHex = bc.toString(16).padStart(2, '0').toUpperCase();

  if (includeAlpha && a < 1) {
    const ac = clamp(Math.round(a * 255), 0, 255);
    const aHex = ac.toString(16).padStart(2, '0').toUpperCase();
    return `#${rHex}${gHex}${bHex}${aHex}`;
  }
  return `#${rHex}${gHex}${bHex}`;
}

function rgbaToHsl(r: number, g: number, b: number, a = 1): HslColor {
  const rNorm = clamp(r, 0, 255) / 255;
  const gNorm = clamp(g, 0, 255) / 255;
  const bNorm = clamp(b, 0, 255) / 255;

  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case rNorm:
        h = (gNorm - bNorm) / delta + (gNorm < bNorm ? 6 : 0);
        break;
      case gNorm:
        h = (bNorm - rNorm) / delta + 2;
        break;
      case bNorm:
        h = (rNorm - gNorm) / delta + 4;
        break;
    }
    h = Math.round(h * 60);
  }

  return {
    h: (h + 360) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
    a,
  };
}

function hslToRgba(h: number, s: number, l: number, a = 1): RgbaColor {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = clamp(s, 0, 100) / 100;
  const lNorm = clamp(l, 0, 100) / 100;

  if (sNorm === 0) {
    const val = Math.round(lNorm * 255);
    return { r: val, g: val, b: val, a };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tc = t;
    if (tc < 0) tc += 1;
    if (tc > 1) tc -= 1;
    if (tc < 1 / 6) return p + (q - p) * 6 * tc;
    if (tc < 1 / 2) return q;
    if (tc < 2 / 3) return p + (q - p) * (2 / 3 - tc) * 6;
    return p;
  };

  const q = lNorm < 0.5 ? lNorm * (1 + sNorm) : lNorm + sNorm - lNorm * sNorm;
  const p = 2 * lNorm - q;
  const hFraction = hNorm / 360;

  const r = Math.round(hue2rgb(p, q, hFraction + 1 / 3) * 255);
  const g = Math.round(hue2rgb(p, q, hFraction) * 255);
  const b = Math.round(hue2rgb(p, q, hFraction - 1 / 3) * 255);

  return { r, g, b, a };
}

function rgbaToHsv(r: number, g: number, b: number): HsvColor {
  const rNorm = clamp(r, 0, 255) / 255;
  const gNorm = clamp(g, 0, 255) / 255;
  const bNorm = clamp(b, 0, 255) / 255;

  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const delta = max - min;

  let h = 0;
  const s = max === 0 ? 0 : delta / max;
  const v = max;

  if (delta !== 0) {
    switch (max) {
      case rNorm:
        h = (gNorm - bNorm) / delta + (gNorm < bNorm ? 6 : 0);
        break;
      case gNorm:
        h = (bNorm - rNorm) / delta + 2;
        break;
      case bNorm:
        h = (rNorm - gNorm) / delta + 4;
        break;
    }
    h = Math.round(h * 60);
  }

  return {
    h: (h + 360) % 360,
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

function hsvToRgba(h: number, s: number, v: number, a = 1): RgbaColor {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = clamp(s, 0, 100) / 100;
  const vNorm = clamp(v, 0, 100) / 100;

  const c = vNorm * sNorm;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = vNorm - c;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (hNorm >= 0 && hNorm < 60) {
    rPrime = c;
    gPrime = x;
  } else if (hNorm >= 60 && hNorm < 120) {
    rPrime = x;
    gPrime = c;
  } else if (hNorm >= 120 && hNorm < 180) {
    gPrime = c;
    bPrime = x;
  } else if (hNorm >= 180 && hNorm < 240) {
    gPrime = x;
    bPrime = c;
  } else if (hNorm >= 240 && hNorm < 300) {
    rPrime = x;
    bPrime = c;
  } else {
    rPrime = c;
    bPrime = x;
  }

  return {
    r: Math.round((rPrime + m) * 255),
    g: Math.round((gPrime + m) * 255),
    b: Math.round((bPrime + m) * 255),
    a,
  };
}

function rgbaToCmyk(r: number, g: number, b: number): CmykColor {
  const rNorm = clamp(r, 0, 255) / 255;
  const gNorm = clamp(g, 0, 255) / 255;
  const bNorm = clamp(b, 0, 255) / 255;

  const k = 1 - Math.max(rNorm, gNorm, bNorm);
  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = (1 - rNorm - k) / (1 - k);
  const m = (1 - gNorm - k) / (1 - k);
  const y = (1 - bNorm - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

function cmykToRgba(c: number, m: number, y: number, k: number, a = 1): RgbaColor {
  const cNorm = clamp(c, 0, 100) / 100;
  const mNorm = clamp(m, 0, 100) / 100;
  const yNorm = clamp(y, 0, 100) / 100;
  const kNorm = clamp(k, 0, 100) / 100;

  const r = Math.round(255 * (1 - cNorm) * (1 - kNorm));
  const g = Math.round(255 * (1 - mNorm) * (1 - kNorm));
  const b = Math.round(255 * (1 - yNorm) * (1 - kNorm));

  return { r, g, b, a };
}

// WCAG 2.1 Relative Luminance & Contrast
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(lum1: number, lum2: number): number {
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Smart WCAG 2.1 Auto-Fixer Algorithm (Adjusts Lightness while preserving Hue & Saturation)
function autoFixContrast(r: number, g: number, b: number, targetBgHex: string, targetRatio: number): RgbaColor {
  const bgParsed = hexToRgba(targetBgHex) || { r: 255, g: 255, b: 255, a: 1 };
  const bgLum = getLuminance(bgParsed.r, bgParsed.g, bgParsed.b);
  const curLum = getLuminance(r, g, b);
  const curRatio = getContrastRatio(bgLum, curLum);

  if (curRatio >= targetRatio) {
    return { r, g, b, a: 1 };
  }

  const hslVal = rgbaToHsl(r, g, b, 1);
  const shouldDarken = bgLum > 0.5;

  let low = shouldDarken ? 0 : hslVal.l;
  let high = shouldDarken ? hslVal.l : 100;
  let bestColor: RgbaColor = { r, g, b, a: 1 };

  for (let i = 0; i < 24; i++) {
    const mid = Math.round((low + high) / 2);
    const candidateRgba = hslToRgba(hslVal.h, hslVal.s, mid, 1);
    const candLum = getLuminance(candidateRgba.r, candidateRgba.g, candidateRgba.b);
    const ratio = getContrastRatio(bgLum, candLum);

    if (ratio >= targetRatio) {
      bestColor = candidateRgba;
      if (shouldDarken) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    } else {
      if (shouldDarken) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }
  }

  return bestColor;
}

// Industry Curated Presets
interface ColorPreset {
  id: string;
  name: string;
  hex: string;
  tag: string;
}

const COLOR_PRESETS: ColorPreset[] = [
  { id: 'tailwind-blue', name: 'Electric Blue', hex: '#3B82F6', tag: 'Tailwind 500' },
  { id: 'emerald-mint', name: 'Emerald Peak', hex: '#10B981', tag: 'Brand Green' },
  { id: 'swift-amber', name: 'Swift Amber', hex: '#FFC21A', tag: 'Accent Gold' },
  { id: 'cyber-purple', name: 'Neon Violet', hex: '#8B5CF6', tag: 'Creative' },
  { id: 'coral-crimson', name: 'Coral Flare', hex: '#EF4444', tag: 'High Energy' },
  { id: 'deep-slate', name: 'Obsidian Slate', hex: '#0F172A', tag: 'Dark Mode UI' },
  { id: 'clean-canvas', name: 'Clean Snow', hex: '#F8FAFC', tag: 'Light Canvas' },
  { id: 'indigo-dusk', name: 'Indigo Dusk', hex: '#6366F1', tag: 'Modern SaaS' },
];

export const ColorCodeConverterPage: React.FC<ColorCodeConverterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Core color state
  const [rgba, setRgba] = useState<RgbaColor>({ r: 59, g: 130, b: 246, a: 1 }); // #3B82F6

  // Input string state (allows seamless in-progress typing)
  const [hexInput, setHexInput] = useState<string>('#3B82F6');
  const [rgbInput, setRgbInput] = useState<string>('rgb(59, 130, 246)');
  const [hslInput, setHslInput] = useState<string>('hsl(217, 91%, 60%)');
  const [hsvInput, setHsvInput] = useState<string>('hsv(217, 76%, 96%)');
  const [cmykInput, setCmykInput] = useState<string>('cmyk(76%, 47%, 0%, 4%)');
  const [namedInput, setNamedInput] = useState<string>('dodgerblue');

  // Input format selection
  const [activeFormatTab, setActiveFormatTab] = useState<'hex' | 'rgb' | 'hsl' | 'hsv' | 'cmyk' | 'named'>('hex');
  const [activeHarmonyTab, setActiveHarmonyTab] = useState<
    'complementary' | 'monochromatic' | 'triadic' | 'analogous' | 'split' | 'tetradic'
  >('complementary');
  const [activeExportTab, setActiveExportTab] = useState<'css' | 'tailwind' | 'swift' | 'compose' | 'flutter'>('css');

  // Copied feedback key
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync all representation strings from an RGBA source
  const syncInputsFromRgba = useCallback((newRgba: RgbaColor) => {
    const hex = rgbaToHex(newRgba.r, newRgba.g, newRgba.b, newRgba.a, newRgba.a < 1);
    setHexInput(hex);

    if (newRgba.a < 1) {
      setRgbInput(`rgba(${newRgba.r}, ${newRgba.g}, ${newRgba.b}, ${newRgba.a})`);
    } else {
      setRgbInput(`rgb(${newRgba.r}, ${newRgba.g}, ${newRgba.b})`);
    }

    const hsl = rgbaToHsl(newRgba.r, newRgba.g, newRgba.b, newRgba.a);
    if (newRgba.a < 1) {
      setHslInput(`hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${hsl.a})`);
    } else {
      setHslInput(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
    }

    const hsv = rgbaToHsv(newRgba.r, newRgba.g, newRgba.b);
    setHsvInput(`hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`);

    const cmyk = rgbaToCmyk(newRgba.r, newRgba.g, newRgba.b);
    setCmykInput(`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`);

    const standardHex6 = rgbaToHex(newRgba.r, newRgba.g, newRgba.b).toLowerCase();
    const named = HEX_TO_NAMED[standardHex6];
    if (named) {
      setNamedInput(named);
    }
  }, []);

  const updateColor = useCallback(
    (newRgba: RgbaColor) => {
      setRgba(newRgba);
      syncInputsFromRgba(newRgba);
    },
    [syncInputsFromRgba]
  );

  // Derived formats
  const hex6 = useMemo(() => rgbaToHex(rgba.r, rgba.g, rgba.b), [rgba.r, rgba.g, rgba.b]);
  const hex8 = useMemo(() => rgbaToHex(rgba.r, rgba.g, rgba.b, rgba.a, true), [rgba]);
  const hsl = useMemo(() => rgbaToHsl(rgba.r, rgba.g, rgba.b, rgba.a), [rgba]);
  const hsv = useMemo(() => rgbaToHsv(rgba.r, rgba.g, rgba.b), [rgba]);
  const cmyk = useMemo(() => rgbaToCmyk(rgba.r, rgba.g, rgba.b), [rgba]);
  const matchingNamedColor = useMemo(() => HEX_TO_NAMED[hex6.toLowerCase()] || null, [hex6]);

  // WCAG 2.1 Contrast Calculations
  const [customBgHex, setCustomBgHex] = useState('#0F172A');
  const customBgParsed = useMemo(() => hexToRgba(customBgHex) || { r: 15, g: 23, b: 42, a: 1 }, [customBgHex]);
  const customBgLum = useMemo(() => getLuminance(customBgParsed.r, customBgParsed.g, customBgParsed.b), [customBgParsed]);
  const luminance = useMemo(() => getLuminance(rgba.r, rgba.g, rgba.b), [rgba.r, rgba.g, rgba.b]);
  const contrastVsWhite = useMemo(() => getContrastRatio(1.0, luminance), [luminance]);
  const contrastVsBlack = useMemo(() => getContrastRatio(luminance, 0.0), [luminance]);
  const contrastVsCustom = useMemo(() => getContrastRatio(luminance, customBgLum), [luminance, customBgLum]);

  // Copy helper
  const copyToClipboard = useCallback((text: string, key: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  }, []);

  // Native EyeDropper API
  const handleEyeDropper = async () => {
    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          const parsed = hexToRgba(result.sRGBHex);
          if (parsed) updateColor(parsed);
        }
      } catch {
        // User dismissed the eyedropper
      }
    }
  };

  // Cryptographically Secure Random Color Generator (as requested)
  const handleRandomColor = useCallback(() => {
    const array = new Uint8Array(3);
    window.crypto.getRandomValues(array);
    updateColor({ r: array[0], g: array[1], b: array[2], a: 1 });
  }, [updateColor]);

  // Reset to default
  const handleReset = useCallback(() => {
    updateColor({ r: 59, g: 130, b: 246, a: 1 });
  }, [updateColor]);

  // Native input changes
  const handleHexInputChange = (val: string) => {
    setHexInput(val);
    const parsed = hexToRgba(val);
    if (parsed) {
      setRgba(parsed);
      const hslVal = rgbaToHsl(parsed.r, parsed.g, parsed.b, parsed.a);
      setRgbInput(parsed.a < 1 ? `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${parsed.a})` : `rgb(${parsed.r}, ${parsed.g}, ${parsed.b})`);
      setHslInput(parsed.a < 1 ? `hsla(${hslVal.h}, ${hslVal.s}%, ${hslVal.l}%, ${hslVal.a})` : `hsl(${hslVal.h}, ${hslVal.s}%, ${hslVal.l}%)`);
      const hsvVal = rgbaToHsv(parsed.r, parsed.g, parsed.b);
      setHsvInput(`hsv(${hsvVal.h}, ${hsvVal.s}%, ${hsvVal.v}%)`);
      const cmykVal = rgbaToCmyk(parsed.r, parsed.g, parsed.b);
      setCmykInput(`cmyk(${cmykVal.c}%, ${cmykVal.m}%, ${cmykVal.y}%, ${cmykVal.k}%)`);
      const named = HEX_TO_NAMED[rgbaToHex(parsed.r, parsed.g, parsed.b).toLowerCase()];
      if (named) setNamedInput(named);
    }
  };

  const handleRgbInputChange = (val: string) => {
    setRgbInput(val);
    const match = val.match(/rgba?\(?\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([\d.]+))?\s*\)?/i);
    if (match) {
      const r = clamp(parseInt(match[1], 10), 0, 255);
      const g = clamp(parseInt(match[2], 10), 0, 255);
      const b = clamp(parseInt(match[3], 10), 0, 255);
      const a = match[4] !== undefined ? clamp(parseFloat(match[4]), 0, 1) : 1;
      updateColor({ r, g, b, a });
    }
  };

  const handleHslInputChange = (val: string) => {
    setHslInput(val);
    const match = val.match(/hsla?\(?\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*(?:,\s*([\d.]+))?\s*\)?/i);
    if (match) {
      const h = clamp(parseInt(match[1], 10), 0, 360);
      const s = clamp(parseInt(match[2], 10), 0, 100);
      const l = clamp(parseInt(match[3], 10), 0, 100);
      const a = match[4] !== undefined ? clamp(parseFloat(match[4]), 0, 1) : 1;
      const rgbFromHsl = hslToRgba(h, s, l, a);
      updateColor(rgbFromHsl);
    }
  };

  const handleNamedColorChange = (name: string) => {
    setNamedInput(name);
    const cleanName = name.trim().toLowerCase();
    const hex = CSS_NAMED_COLORS[cleanName];
    if (hex) {
      const parsed = hexToRgba(hex);
      if (parsed) updateColor(parsed);
    }
  };

  // Harmony Palettes Generation
  const palettes = useMemo(() => {
    const { h, s, l, a } = hsl;

    // Helper to format hex chips
    const chip = (hDeg: number, sPct: number, lPct: number, label: string) => {
      const normalizedH = ((hDeg % 360) + 360) % 360;
      const rgbStop = hslToRgba(normalizedH, sPct, lPct, a);
      return {
        hex: rgbaToHex(rgbStop.r, rgbStop.g, rgbStop.b),
        rgb: rgbStop,
        label,
        h: normalizedH,
        s: sPct,
        l: lPct,
      };
    };

    return {
      complementary: [
        chip(h, s, Math.max(l - 20, 10), 'Base Shade'),
        chip(h, s, l, 'Base (Active)'),
        chip(h, s, Math.min(l + 20, 95), 'Base Tint'),
        chip(h + 180, s, l, 'Complement'),
        chip(h + 180, s, Math.min(l + 20, 95), 'Complement Tint'),
      ],
      monochromatic: [
        chip(h, s, 15, 'Shade 900'),
        chip(h, s, 35, 'Shade 700'),
        chip(h, s, l, 'Current'),
        chip(h, s, 70, 'Tint 300'),
        chip(h, s, 90, 'Tint 100'),
      ],
      triadic: [
        chip(h, s, l, 'Primary'),
        chip(h + 120, s, l, 'Triad 2 (+120°)'),
        chip(h + 240, s, l, 'Triad 3 (+240°)'),
      ],
      analogous: [
        chip(h - 30, s, l, 'Harmonic -30°'),
        chip(h, s, l, 'Active Tone'),
        chip(h + 30, s, l, 'Harmonic +30°'),
      ],
      split: [
        chip(h, s, l, 'Active Base'),
        chip(h + 150, s, l, 'Split Complement A'),
        chip(h + 210, s, l, 'Split Complement B'),
      ],
      tetradic: [
        chip(h, s, l, 'Base 0°'),
        chip(h + 90, s, l, 'Square 90°'),
        chip(h + 180, s, l, 'Direct 180°'),
        chip(h + 270, s, l, 'Square 270°'),
      ],
    };
  }, [hsl]);

  // Code Export Strings
  const codeExports = useMemo(() => {
    const r = rgba.r;
    const g = rgba.g;
    const b = rgba.b;
    const a = rgba.a;

    const cssVars = `:root {
  --color-brand: ${hex6};
  --color-brand-rgb: ${r}, ${g}, ${b};
  --color-brand-hsl: ${hsl.h}deg ${hsl.s}% ${hsl.l}%;
  --color-brand-alpha: ${a};
}`;

    const tailwindSnippet = `// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '${hex6}',
          rgb: 'rgb(${r}, ${g}, ${b})',
          hsl: 'hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)',
        },
      },
    },
  },
};`;

    const swiftSnippet = `import SwiftUI

extension Color {
    /// Generated with SwiftKitHub Color Studio
    static let brandColor = Color(
        red: ${ (r / 255).toFixed(3) },
        green: ${ (g / 255).toFixed(3) },
        blue: ${ (b / 255).toFixed(3) },
        opacity: ${a.toFixed(2)}
    )
    
    // Hex initializer variant
    static let brandHex = Color(hex: "${hex6}")
}`;

    const composeSnippet = `import androidx.compose.ui.graphics.Color

// Jetpack Compose Color definitions
val BrandColor = Color(0x${Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase()}${hex6.replace('#', '')})

// Explicit RGBA channel format
val BrandColorExplicit = Color(
    red = ${r},
    green = ${g},
    blue = ${b},
    alpha = ${Math.round(a * 255)}
)`;

    const flutterSnippet = `import 'package:flutter/material.dart';

// Flutter Color instance (ARGB 0xAARRGGBB)
const Color brandColor = Color(0x${Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase()}${hex6.replace('#', '')});`;

    return {
      css: cssVars,
      tailwind: tailwindSnippet,
      swift: swiftSnippet,
      compose: composeSnippet,
      flutter: flutterSnippet,
    };
  }, [rgba, hex6, hsl]);

  // Sticky Output Bar HUD for Mobile & Desktop
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg border border-black/10 shadow-inner flex items-center justify-center shrink-0"
            style={{ backgroundColor: hex6 }}
          />
          <div>
            <div className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
              <span>{hex6}</span>
              {matchingNamedColor && (
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 font-bold">
                  {matchingNamedColor}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono truncate max-w-[200px] sm:max-w-none">
              rgb({rgba.r}, {rgba.g}, {rgba.b}) • hsl({hsl.h}°, {hsl.s}%, {hsl.l}%)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => copyToClipboard(hex6, 'hud-hex')}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copiedKey === 'hud-hex' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'hud-hex' ? 'Copied!' : 'Copy HEX'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Preset Row: Curated Swatches + Action Toolbar
  const presetRow = (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full bg-white dark:bg-slate-900 p-3.5 rounded-[20px] border border-[var(--line)] shadow-sm">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider shrink-0 mr-1">
          Quick Swatches:
        </span>
        {COLOR_PRESETS.map((preset) => {
          const isSelected = hex6.toLowerCase() === preset.hex.toLowerCase();
          return (
            <button
              key={preset.id}
              onClick={() => {
                const parsed = hexToRgba(preset.hex);
                if (parsed) updateColor(parsed);
              }}
              title={`${preset.name} (${preset.hex})`}
              className={`group flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-mono font-medium transition-all shrink-0 cursor-pointer ${
                isSelected
                  ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-bold'
                  : 'border-[var(--line)] bg-[var(--surface)] hover:bg-slate-100 text-[var(--ink)]'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0 shadow-xs"
                style={{ backgroundColor: preset.hex }}
              />
              <span className="hidden md:inline text-[11px] font-sans">{preset.name}</span>
              <span className="text-[10px] text-[var(--ink-3)] font-mono">{preset.hex}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--line)]">
        {typeof window !== 'undefined' && 'EyeDropper' in window && (
          <button
            type="button"
            onClick={handleEyeDropper}
            className="h-8 px-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-slate-100 text-xs text-[var(--ink)] font-medium flex items-center gap-1.5 transition-all cursor-pointer"
            title="Sample any pixel on your monitor screen"
          >
            <Pipette className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Eyedropper</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleRandomColor}
          className="h-8 px-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-slate-100 text-xs text-[var(--ink)] font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          title="Generate cryptographically random color"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Random</span>
        </button>
      </div>
    </div>
  );

  // Left Panel: Interactive Inputs & Sliders
  const inputsPanel = (
    <div className="space-y-6">
      {/* 1. Visual Color Stage Card */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Visual Color Stage</h2>
          </div>
          <span className="text-[11px] font-mono text-[var(--ink-3)] font-medium">
            Alpha: {Math.round(rgba.a * 100)}%
          </span>
        </div>

        {/* Big Preview Swatch + Native Wheel Button */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner h-32 flex flex-col justify-end p-4">
          {/* Checkered pattern background for transparent colors */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
            }}
          />
          {/* Active color layer */}
          <div
            className="absolute inset-0 transition-colors duration-150"
            style={{ backgroundColor: `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})` }}
          />

          {/* Overlay Bar inside preview */}
          <div className="relative z-10 flex items-center justify-between bg-black/40 backdrop-blur-md px-3 py-2 rounded-xl text-white">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm tracking-wider">{hex6}</span>
              {rgba.a < 1 && (
                <span className="text-xs font-mono text-white/80">({Math.round(rgba.a * 100)}% Opacity)</span>
              )}
            </div>

            {/* Native HTML5 Color Picker trigger */}
            <label
              htmlFor="native-color-picker"
              className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Pipette className="w-3.5 h-3.5" />
              <span>Palette Wheel</span>
              <input
                id="native-color-picker"
                type="color"
                value={hex6}
                onChange={(e) => {
                  const parsed = hexToRgba(e.target.value);
                  if (parsed) updateColor({ ...parsed, a: rgba.a });
                }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* Channel Sliders (RGB + Alpha) */}
        <div className="space-y-3 pt-2">
          {/* Red Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono font-medium mb-1">
              <span className="text-rose-600 font-bold">R (Red)</span>
              <span>{rgba.r}</span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              value={rgba.r}
              onChange={(e) => updateColor({ ...rgba, r: parseInt(e.target.value, 10) })}
              className="w-full accent-rose-500 cursor-pointer h-2 bg-slate-100 rounded-lg"
            />
          </div>

          {/* Green Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono font-medium mb-1">
              <span className="text-emerald-600 font-bold">G (Green)</span>
              <span>{rgba.g}</span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              value={rgba.g}
              onChange={(e) => updateColor({ ...rgba, g: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-100 rounded-lg"
            />
          </div>

          {/* Blue Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono font-medium mb-1">
              <span className="text-blue-600 font-bold">B (Blue)</span>
              <span>{rgba.b}</span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              value={rgba.b}
              onChange={(e) => updateColor({ ...rgba, b: parseInt(e.target.value, 10) })}
              className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-100 rounded-lg"
            />
          </div>

          {/* Alpha Opacity Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono font-medium mb-1">
              <span className="text-slate-600 font-bold">A (Alpha Opacity)</span>
              <span>{Math.round(rgba.a * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(rgba.a * 100)}
              onChange={(e) => updateColor({ ...rgba, a: parseInt(e.target.value, 10) / 100 })}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-100 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* 2. Direct Value Syntax Inputs */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Color Notation Inputs</h2>
          </div>
          <span className="text-[11px] text-[var(--ink-3)] font-mono">Editable Format</span>
        </div>

        {/* Format tabs */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl font-mono text-xs">
          {(['hex', 'rgb', 'hsl', 'hsv', 'cmyk', 'named'] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setActiveFormatTab(fmt)}
              className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center uppercase cursor-pointer ${
                activeFormatTab === fmt
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        {/* Dynamic Input based on Active Format Tab */}
        <div className="space-y-3 pt-1">
          {activeFormatTab === 'hex' && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1.5">
                Hexadecimal Code (#RRGGBB or #RRGGBBAA)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={hexInput}
                  onChange={(e) => handleHexInputChange(e.target.value)}
                  placeholder="#3B82F6"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500 pr-10 uppercase"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(hexInput, 'input-hex')}
                  className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Copy HEX"
                >
                  {copiedKey === 'input-hex' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-3)] mt-1.5">
                Supports 3, 4, 6, and 8-digit hexadecimal notations (e.g. #FFF, #00FFAA).
              </p>
            </div>
          )}

          {activeFormatTab === 'rgb' && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1.5">
                RGB / RGBA Functional Notation
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={rgbInput}
                  onChange={(e) => handleRgbInputChange(e.target.value)}
                  placeholder="rgb(59, 130, 246)"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(rgbInput, 'input-rgb')}
                  className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Copy RGB"
                >
                  {copiedKey === 'input-rgb' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-3)] mt-1.5">
                Paste values like <code className="font-mono text-slate-700">rgb(255, 128, 0)</code> or{' '}
                <code className="font-mono text-slate-700">rgba(59, 130, 246, 0.8)</code>.
              </p>
            </div>
          )}

          {activeFormatTab === 'hsl' && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1.5">
                HSL / HSLA Functional Notation
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={hslInput}
                  onChange={(e) => handleHslInputChange(e.target.value)}
                  placeholder="hsl(217, 91%, 60%)"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(hslInput, 'input-hsl')}
                  className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Copy HSL"
                >
                  {copiedKey === 'input-hsl' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-3)] mt-1.5">
                Hue (0-360°), Saturation (0-100%), Lightness (0-100%).
              </p>
            </div>
          )}

          {activeFormatTab === 'hsv' && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1.5">
                HSV / HSB (Hue, Saturation, Value/Brightness)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={hsvInput}
                  onChange={(e) => {
                    setHsvInput(e.target.value);
                    const match = e.target.value.match(/hsv\(?\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*\)?/i);
                    if (match) {
                      const h = clamp(parseInt(match[1], 10), 0, 360);
                      const s = clamp(parseInt(match[2], 10), 0, 100);
                      const v = clamp(parseInt(match[3], 10), 0, 100);
                      updateColor(hsvToRgba(h, s, v, rgba.a));
                    }
                  }}
                  placeholder="hsv(217, 76%, 96%)"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(hsvInput, 'input-hsv')}
                  className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Copy HSV"
                >
                  {copiedKey === 'input-hsv' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-3)] mt-1.5">
                Ideal for digital painting applications like Photoshop, Figma, and Procreate.
              </p>
            </div>
          )}

          {activeFormatTab === 'cmyk' && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1.5">
                CMYK Print Color Profile
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={cmykInput}
                  onChange={(e) => {
                    setCmykInput(e.target.value);
                    const match = e.target.value.match(/cmyk\(?\s*(\d+)%?\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*,\s*(\d+)%?\s*\)?/i);
                    if (match) {
                      const c = clamp(parseInt(match[1], 10), 0, 100);
                      const m = clamp(parseInt(match[2], 10), 0, 100);
                      const y = clamp(parseInt(match[3], 10), 0, 100);
                      const k = clamp(parseInt(match[4], 10), 0, 100);
                      updateColor(cmykToRgba(c, m, y, k, rgba.a));
                    }
                  }}
                  placeholder="cmyk(76%, 47%, 0%, 4%)"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(cmykInput, 'input-cmyk')}
                  className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Copy CMYK"
                >
                  {copiedKey === 'input-cmyk' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-3)] mt-1.5">
                Four-color process subtractive profile (Cyan, Magenta, Yellow, Key Black) for commercial offset printing.
              </p>
            </div>
          )}

          {activeFormatTab === 'named' && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1.5">
                CSS Standard Named Color Keyword
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={namedInput}
                  onChange={(e) => handleNamedColorChange(e.target.value)}
                  placeholder="e.g. crimson, dodgerblue, rebeccapurple"
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Quick CSS Names Chips */}
              <div className="mt-3">
                <span className="text-[11px] font-bold text-[var(--ink-3)] block mb-1.5">Popular CSS Keywords:</span>
                <div className="flex flex-wrap gap-1.5">
                  {['dodgerblue', 'crimson', 'rebeccapurple', 'coral', 'gold', 'teal', 'midnightblue', 'darkorange'].map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleNamedColorChange(name)}
                      className="px-2 py-1 rounded-md text-[11px] font-mono border border-[var(--line)] bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. In-Browser Privacy Guarantee Box */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>100% In-Browser Privacy — Zero Server Telemetry</span>
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          All color conversions, contrast computations, and palette generations run strictly client-side inside your
          browser engine using Web Assembly &amp; local JavaScript execution. No hex codes or design assets are ever
          transmitted to external servers.
        </p>
      </div>
    </div>
  );

  // Right Panel: Formats, WCAG 2.1 Contrast Checker, Harmony Palettes, and Code Exports
  const resultPanel = (
    <div className="space-y-6">
      {/* 1. Multi-Format Output Matrix Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--ink)]">Converted Format Matrix</h3>
            <p className="text-[11px] text-[var(--ink-3)]">Click any format row to copy immediately to your clipboard</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
            Live Synced
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            { label: 'HEX (#RRGGBB)', value: hex6, key: 'hex6' },
            { label: 'HEX Alpha (#RRGGBBAA)', value: hex8, key: 'hex8' },
            {
              label: 'RGB',
              value: rgba.a < 1 ? `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})` : `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`,
              key: 'rgb',
            },
            {
              label: 'HSL',
              value: rgba.a < 1 ? `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${hsl.a})` : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
              key: 'hsl',
            },
            { label: 'HSV / HSB', value: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`, key: 'hsv' },
            { label: 'CMYK (Print)', value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`, key: 'cmyk' },
            {
              label: 'CSS Keyword',
              value: matchingNamedColor || 'No exact match',
              key: 'named',
              isNamed: true,
            },
            {
              label: 'SwiftUI Hex',
              value: `Color(hex: "${hex6}")`,
              key: 'swift-short',
            },
          ].map((item) => (
            <div
              key={item.key}
              onClick={() => copyToClipboard(item.value, item.key)}
              className="p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:bg-slate-50 transition-all flex items-center justify-between cursor-pointer group"
            >
              <div className="min-w-0 pr-2">
                <span className="block text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
                  {item.label}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--ink)] truncate block mt-0.5 group-hover:text-amber-600 transition-colors">
                  {item.value}
                </span>
              </div>
              <button
                type="button"
                className="p-1.5 rounded-lg border border-[var(--line)] bg-white text-slate-500 group-hover:text-slate-900 group-hover:border-amber-400 shrink-0"
              >
                {copiedKey === item.key ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Live WCAG 2.1 Contrast Checker Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Contrast className="w-4 h-4 text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">Live WCAG 2.1 Contrast Checker</h3>
              <p className="text-[11px] text-[var(--ink-3)]">
                Relative luminance: <code className="font-mono">{luminance.toFixed(4)}</code>
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-500 font-semibold">ISO / IEC 40500</span>
        </div>

        {/* Side-by-side surface test cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Surface A: Against White (#FFFFFF) */}
          <div className="p-4 rounded-2xl border border-[var(--line)] bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Against Pure White (#FFF)</span>
              <span className="font-mono text-sm font-extrabold text-slate-900">
                {contrastVsWhite.toFixed(2)} : 1
              </span>
            </div>

            {/* Visual simulation preview box */}
            <div
              className="p-3.5 rounded-xl border border-slate-200 text-center font-display font-bold text-sm transition-all"
              style={{ backgroundColor: '#FFFFFF', color: hex6 }}
            >
              Sample Text on White Surface
            </div>

            {/* Badges for Normal, Large, UI */}
            <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono pt-1">
              <div
                className={`p-1.5 rounded-lg border font-bold ${
                  contrastVsWhite >= 7.0
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : contrastVsWhite >= 4.5
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                <div>Normal Text</div>
                <div className="text-[11px] font-extrabold mt-0.5">
                  {contrastVsWhite >= 7.0 ? 'AAA Pass' : contrastVsWhite >= 4.5 ? 'AA Pass' : 'Fail'}
                </div>
              </div>

              <div
                className={`p-1.5 rounded-lg border font-bold ${
                  contrastVsWhite >= 4.5
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : contrastVsWhite >= 3.0
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                <div>Large Text</div>
                <div className="text-[11px] font-extrabold mt-0.5">
                  {contrastVsWhite >= 4.5 ? 'AAA Pass' : contrastVsWhite >= 3.0 ? 'AA Pass' : 'Fail'}
                </div>
              </div>

              <div
                className={`p-1.5 rounded-lg border font-bold ${
                  contrastVsWhite >= 3.0
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                <div>UI Elements</div>
                <div className="text-[11px] font-extrabold mt-0.5">
                  {contrastVsWhite >= 3.0 ? 'AA Pass' : 'Fail'}
                </div>
              </div>
            </div>

            {/* 1-Click Auto-Fix Actions on White */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Auto-Fix:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateColor(autoFixContrast(rgba.r, rgba.g, rgba.b, '#FFFFFF', 4.5))}
                  disabled={contrastVsWhite >= 4.5}
                  className={`text-[10px] font-mono px-2 py-1 rounded-md font-bold transition-all ${
                    contrastVsWhite >= 4.5
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs'
                  }`}
                  title="Nudge lightness to pass WCAG AA (4.5:1)"
                >
                  Pass AA (4.5:1)
                </button>
                <button
                  type="button"
                  onClick={() => updateColor(autoFixContrast(rgba.r, rgba.g, rgba.b, '#FFFFFF', 7.0))}
                  disabled={contrastVsWhite >= 7.0}
                  className={`text-[10px] font-mono px-2 py-1 rounded-md font-bold transition-all ${
                    contrastVsWhite >= 7.0
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-xs'
                  }`}
                  title="Nudge lightness to pass WCAG AAA (7.0:1)"
                >
                  Pass AAA (7:1)
                </button>
              </div>
            </div>
          </div>

          {/* Surface B: Against Black (#000000) */}
          <div className="p-4 rounded-2xl border border-[var(--line)] bg-slate-900 text-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-100">Against Pure Black (#000)</span>
              <span className="font-mono text-sm font-extrabold text-amber-400">
                {contrastVsBlack.toFixed(2)} : 1
              </span>
            </div>

            {/* Visual simulation preview box */}
            <div
              className="p-3.5 rounded-xl border border-slate-700 text-center font-display font-bold text-sm transition-all"
              style={{ backgroundColor: '#000000', color: hex6 }}
            >
              Sample Text on Black Surface
            </div>

            {/* Badges for Normal, Large, UI */}
            <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono pt-1">
              <div
                className={`p-1.5 rounded-lg border font-bold ${
                  contrastVsBlack >= 7.0
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                    : contrastVsBlack >= 4.5
                    ? 'bg-amber-950/80 text-amber-300 border-amber-800'
                    : 'bg-rose-950/80 text-rose-300 border-rose-800'
                }`}
              >
                <div>Normal Text</div>
                <div className="text-[11px] font-extrabold mt-0.5">
                  {contrastVsBlack >= 7.0 ? 'AAA Pass' : contrastVsBlack >= 4.5 ? 'AA Pass' : 'Fail'}
                </div>
              </div>

              <div
                className={`p-1.5 rounded-lg border font-bold ${
                  contrastVsBlack >= 4.5
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                    : contrastVsBlack >= 3.0
                    ? 'bg-amber-950/80 text-amber-300 border-amber-800'
                    : 'bg-rose-950/80 text-rose-300 border-rose-800'
                }`}
              >
                <div>Large Text</div>
                <div className="text-[11px] font-extrabold mt-0.5">
                  {contrastVsBlack >= 4.5 ? 'AAA Pass' : contrastVsBlack >= 3.0 ? 'AA Pass' : 'Fail'}
                </div>
              </div>

              <div
                className={`p-1.5 rounded-lg border font-bold ${
                  contrastVsBlack >= 3.0
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                    : 'bg-rose-950/80 text-rose-300 border-rose-800'
                }`}
              >
                <div>UI Elements</div>
                <div className="text-[11px] font-extrabold mt-0.5">
                  {contrastVsBlack >= 3.0 ? 'AA Pass' : 'Fail'}
                </div>
              </div>
            </div>

            {/* 1-Click Auto-Fix Actions on Black */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Auto-Fix:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateColor(autoFixContrast(rgba.r, rgba.g, rgba.b, '#000000', 4.5))}
                  disabled={contrastVsBlack >= 4.5}
                  className={`text-[10px] font-mono px-2 py-1 rounded-md font-bold transition-all ${
                    contrastVsBlack >= 4.5
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 cursor-pointer shadow-xs'
                  }`}
                  title="Nudge lightness to pass WCAG AA (4.5:1)"
                >
                  Pass AA (4.5:1)
                </button>
                <button
                  type="button"
                  onClick={() => updateColor(autoFixContrast(rgba.r, rgba.g, rgba.b, '#000000', 7.0))}
                  disabled={contrastVsBlack >= 7.0}
                  className={`text-[10px] font-mono px-2 py-1 rounded-md font-bold transition-all ${
                    contrastVsBlack >= 7.0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer shadow-xs'
                  }`}
                  title="Nudge lightness to pass WCAG AAA (7.0:1)"
                >
                  Pass AAA (7:1)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Surface C: Custom Surface Canvas Tester */}
        <div className="mt-4 p-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--ink)]">Custom Background Canvas:</span>
              <input
                type="text"
                value={customBgHex}
                onChange={(e) => setCustomBgHex(e.target.value)}
                placeholder="#0F172A"
                maxLength={7}
                className="w-24 px-2 py-1 text-xs font-mono rounded-lg border border-[var(--line)] bg-white uppercase text-[var(--ink)]"
              />
              <input
                type="color"
                value={customBgHex.startsWith('#') && customBgHex.length === 7 ? customBgHex : '#0F172A'}
                onChange={(e) => setCustomBgHex(e.target.value.toUpperCase())}
                className="w-7 h-7 rounded border-0 cursor-pointer p-0 bg-transparent"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-[var(--ink)]">
                {contrastVsCustom.toFixed(2)} : 1
              </span>
              <button
                type="button"
                onClick={() => updateColor(autoFixContrast(rgba.r, rgba.g, rgba.b, customBgHex, 4.5))}
                disabled={contrastVsCustom >= 4.5}
                className={`text-[10px] font-mono px-2.5 py-1 rounded-md font-bold transition-all ${
                  contrastVsCustom >= 4.5
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs'
                }`}
              >
                Auto-Fix AA (4.5:1)
              </button>
            </div>
          </div>

          <div
            className="p-3.5 rounded-xl border border-slate-300 text-center font-display font-bold text-sm transition-all"
            style={{ backgroundColor: customBgHex, color: hex6 }}
          >
            Sample Text on Custom {customBgHex.toUpperCase()} Surface (Luminance: {customBgLum.toFixed(4)})
          </div>
        </div>
      </div>

      {/* 3. Harmony Palette Generator Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-[var(--ink)]">Color Harmony Palettes</h3>
          </div>

          {/* Palette Type Selector Tabs */}
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl text-xs font-mono">
            {[
              { id: 'complementary', label: 'Complement' },
              { id: 'monochromatic', label: 'Monochrome' },
              { id: 'triadic', label: 'Triadic' },
              { id: 'analogous', label: 'Analogous' },
              { id: 'split', label: 'Split-Comp' },
              { id: 'tetradic', label: 'Square' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveHarmonyTab(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeHarmonyTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Render Active Harmony Palette */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-1">
          {palettes[activeHarmonyTab].map((item, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:bg-slate-50 transition-all flex flex-col items-stretch space-y-2 group"
            >
              {/* Swatch */}
              <div
                className="h-16 rounded-xl border border-black/10 shadow-inner flex items-center justify-center relative cursor-pointer"
                style={{ backgroundColor: item.hex }}
                onClick={() => copyToClipboard(item.hex, `harmony-${item.hex}`)}
                title="Click to copy HEX"
              >
                <span className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-black/60 rounded-md text-white text-[10px] font-mono flex items-center gap-1">
                  {copiedKey === `harmony-${item.hex}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === `harmony-${item.hex}` ? 'Copied' : 'Copy'}</span>
                </span>
              </div>

              {/* Info */}
              <div className="text-center">
                <span className="block text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider truncate">
                  {item.label}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--ink)] block mt-0.5">
                  {item.hex}
                </span>
              </div>

              {/* Set as active color button */}
              <button
                type="button"
                onClick={() => updateColor(item.rgb)}
                className="w-full py-1 rounded-lg border border-[var(--line)] bg-white hover:bg-amber-500/10 hover:border-amber-500 text-[10px] font-bold text-[var(--ink)] transition-colors cursor-pointer"
              >
                Set as Active
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Multi-Framework Code Export Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-[var(--ink)]">Production Code Export</h3>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl text-xs font-mono">
            {[
              { id: 'css', label: 'CSS Variables' },
              { id: 'tailwind', label: 'Tailwind' },
              { id: 'swift', label: 'SwiftUI' },
              { id: 'compose', label: 'Compose' },
              { id: 'flutter', label: 'Flutter' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveExportTab(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeExportTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Code Block Container */}
        <div className="relative rounded-2xl bg-slate-950 p-4 border border-slate-800 text-slate-100 font-mono text-xs overflow-x-auto shadow-inner">
          <button
            type="button"
            onClick={() => copyToClipboard(codeExports[activeExportTab], `code-${activeExportTab}`)}
            className="absolute right-3 top-3 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {copiedKey === `code-${activeExportTab}` ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedKey === `code-${activeExportTab}` ? 'Copied!' : 'Copy Code'}</span>
          </button>

          <pre className="pt-6 sm:pt-0 leading-relaxed">
            <code>{codeExports[activeExportTab]}</code>
          </pre>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={() => {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(window.location.href);
          setCopiedKey('share-link');
          setTimeout(() => setCopiedKey(null), 1800);
        }
      }}
      copiedLink={copiedKey === 'share-link'}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
