import React, { useState, useMemo, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { Copy, Check } from 'lucide-react';

interface PxToRemConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface TailwindScaleItem {
  px: number;
  rem: number;
  tailwindSpacing: string;
  tailwindFontSize?: string;
  commonUse: string;
}

const TAILWIND_SCALE: TailwindScaleItem[] = [
  { px: 0, rem: 0, tailwindSpacing: '0', commonUse: 'Zero margin/padding' },
  { px: 1, rem: 0.0625, tailwindSpacing: 'px', commonUse: 'Hairline border' },
  { px: 2, rem: 0.125, tailwindSpacing: '0.5', commonUse: 'Micro badge padding' },
  { px: 4, rem: 0.25, tailwindSpacing: '1', commonUse: 'Tight icon gap' },
  { px: 6, rem: 0.375, tailwindSpacing: '1.5', commonUse: 'Small chip spacing' },
  { px: 8, rem: 0.5, tailwindSpacing: '2', commonUse: 'Compact button padding' },
  { px: 10, rem: 0.625, tailwindSpacing: '2.5', commonUse: 'Form field gap' },
  { px: 12, rem: 0.75, tailwindSpacing: '3', tailwindFontSize: 'text-xs', commonUse: 'Caption / small tag' },
  { px: 14, rem: 0.875, tailwindSpacing: '3.5', tailwindFontSize: 'text-sm', commonUse: 'Subtext / meta info' },
  { px: 16, rem: 1.0, tailwindSpacing: '4', tailwindFontSize: 'text-base', commonUse: 'Standard body text / default gap' },
  { px: 18, rem: 1.125, tailwindSpacing: '4.5', tailwindFontSize: 'text-lg', commonUse: 'Lead paragraph / subtitle' },
  { px: 20, rem: 1.25, tailwindSpacing: '5', tailwindFontSize: 'text-xl', commonUse: 'Card heading / medium button' },
  { px: 24, rem: 1.5, tailwindSpacing: '6', tailwindFontSize: 'text-2xl', commonUse: 'Section title / modal padding' },
  { px: 28, rem: 1.75, tailwindSpacing: '7', commonUse: 'Wide container spacing' },
  { px: 32, rem: 2.0, tailwindSpacing: '8', tailwindFontSize: 'text-3xl', commonUse: 'Page title / hero subtitle' },
  { px: 36, rem: 2.25, tailwindSpacing: '9', tailwindFontSize: 'text-4xl', commonUse: 'Major headline' },
  { px: 40, rem: 2.5, tailwindSpacing: '10', commonUse: 'Hero section vertical gap' },
  { px: 44, rem: 2.75, tailwindSpacing: '11', commonUse: 'Mobile touch target height' },
  { px: 48, rem: 3.0, tailwindSpacing: '12', tailwindFontSize: 'text-5xl', commonUse: 'Display headline / nav bar' },
  { px: 56, rem: 3.5, tailwindSpacing: '14', commonUse: 'Sidebar / avatar width' },
  { px: 64, rem: 4.0, tailwindSpacing: '16', tailwindFontSize: 'text-6xl', commonUse: 'Hero display / large banner' },
  { px: 80, rem: 5.0, tailwindSpacing: '20', commonUse: 'Page container padding' },
  { px: 96, rem: 6.0, tailwindSpacing: '24', commonUse: 'Landing page section gap' },
  { px: 128, rem: 8.0, tailwindSpacing: '32', commonUse: 'Ultra-wide hero container' },
];

export const PxToRemConverterPage: React.FC<PxToRemConverterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [baseFontSize, setBaseFontSize] = useState<number>(16);
  const [pxInput, setPxInput] = useState<string>('16');
  const [remInput, setRemInput] = useState<string>('1');
  const [activeDirection, setActiveDirection] = useState<'px-to-rem' | 'rem-to-px'>('px-to-rem');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tableSearch, setTableSearch] = useState<string>('');

  const numPx = Number(pxInput) || 0;
  const numRem = Number(remInput) || 0;

  const currentRem = useMemo(() => {
    if (activeDirection === 'px-to-rem') {
      return baseFontSize > 0 ? numPx / baseFontSize : 0;
    }
    return numRem;
  }, [activeDirection, numPx, numRem, baseFontSize]);

  const currentPx = useMemo(() => {
    if (activeDirection === 'rem-to-px') {
      return numRem * baseFontSize;
    }
    return numPx;
  }, [activeDirection, numRem, numPx, baseFontSize]);

  const currentPt = currentPx * 0.75;

  const matchingTailwind = useMemo(() => {
    const match = TAILWIND_SCALE.find((item) => item.px === Math.round(currentPx));
    if (match) {
      return {
        spacing: match.tailwindSpacing,
        font: match.tailwindFontSize,
        exact: true,
      };
    }
    const remStr = currentRem.toFixed(3).replace(/\.?0+$/, '');
    return {
      spacing: `[${remStr}rem]`,
      font: `text-[${remStr}rem]`,
      exact: false,
    };
  }, [currentPx, currentRem]);

  const copyToClipboard = useCallback((text: string, key: string) => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }, []);

  const handlePxChange = (val: string) => {
    setPxInput(val);
    setActiveDirection('px-to-rem');
    const n = Number(val);
    if (!isNaN(n) && baseFontSize > 0) {
      const calculatedRem = Number((n / baseFontSize).toFixed(4));
      setRemInput(calculatedRem.toString());
    }
  };

  const handleRemChange = (val: string) => {
    setRemInput(val);
    setActiveDirection('rem-to-px');
    const n = Number(val);
    if (!isNaN(n)) {
      const calculatedPx = Number((n * baseFontSize).toFixed(2));
      setPxInput(calculatedPx.toString());
    }
  };

  const handleBaseChange = (newBase: number) => {
    setBaseFontSize(newBase);
    if (activeDirection === 'px-to-rem') {
      const calculatedRem = Number((numPx / newBase).toFixed(4));
      setRemInput(calculatedRem.toString());
    } else {
      const calculatedPx = Number((numRem * newBase).toFixed(2));
      setPxInput(calculatedPx.toString());
    }
  };

  const filteredScale = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return TAILWIND_SCALE;
    return TAILWIND_SCALE.filter(
      (item) =>
        item.px.toString().includes(q) ||
        item.rem.toString().includes(q) ||
        item.tailwindSpacing.toLowerCase().includes(q) ||
        (item.tailwindFontSize && item.tailwindFontSize.toLowerCase().includes(q)) ||
        item.commonUse.toLowerCase().includes(q)
    );
  }, [tableSearch]);

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="Responsive Units • Tailwind CSS Scale"
      showModeToggle={false}
      theme="light"
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <div className="w-full space-y-4 my-2 text-left">
        {/* Friendly Top Hero Card — Light Mode (Zero Emoji) */}
        <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-purple-50/90 via-indigo-50/70 to-blue-50/80 border border-purple-100 text-stone-900 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
                PX to REM &amp; Tailwind Converter
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Instant bi-directional responsive conversion with official Tailwind CSS scale.
              </p>
            </div>

            {/* Base Font Selector Chips */}
            <div className="flex items-center gap-1.5 p-1 rounded-full bg-stone-200/80 border border-stone-300/60 self-start sm:self-auto">
              {[14, 16, 18, 20].map((base) => (
                <button
                  key={base}
                  type="button"
                  onClick={() => handleBaseChange(base)}
                  className={`px-3 py-1 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer ${
                    baseFontSize === base
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {base}px {base === 16 ? '(Default)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Friendly Stat Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 mt-4 pt-4 border-t border-purple-100">
            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs text-center">
              <div className="text-xl sm:text-2xl font-bold font-mono text-stone-900">
                {baseFontSize}px
              </div>
              <div className="text-[11px] text-stone-500 font-medium mt-0.5">
                Root Base Font (1rem)
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs text-center">
              <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-700">
                {currentRem.toFixed(4).replace(/\.?0+$/, '')}rem
              </div>
              <div className="text-[11px] text-stone-500 font-medium mt-0.5">
                Calculated REM Value
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 backdrop-blur-md p-3 border border-purple-100/90 shadow-2xs text-center col-span-2 sm:col-span-1">
              <div className="text-xl sm:text-2xl font-bold font-mono text-purple-700">
                p-{matchingTailwind.spacing}
              </div>
              <div className="text-[11px] text-stone-500 font-medium mt-0.5">
                Tailwind Spacing Match
              </div>
            </div>
          </div>
        </div>

        {/* Dual Friendly Pastel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* Card 1: Pixels (px) — Butter Cream Pastel */}
          <div className="rounded-3xl p-5 sm:p-6 bg-[#FEF9C3] text-[#78350F] border border-amber-200/80 flex flex-col justify-between space-y-4 shadow-2xs">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-amber-900/10">
                <span className="font-bold text-base sm:text-lg tracking-tight">
                  Pixels (px)
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDE68A] text-[#78350F]">
                  Screen Unit
                </span>
              </div>

              <div className="mt-3 relative">
                <input
                  type="number"
                  step="any"
                  value={pxInput}
                  onChange={(e) => handlePxChange(e.target.value)}
                  className="w-full text-3xl sm:text-4xl font-mono font-bold py-2 px-3 rounded-2xl bg-white/80 border border-amber-900/15 focus:outline-none focus:ring-2 focus:ring-amber-900 text-stone-900"
                  placeholder="16"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-stone-400">
                  px
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-amber-900/10 flex items-center justify-between text-xs font-mono">
              <span className="text-[#92400E]">Quick Presets:</span>
              <div className="flex gap-1">
                {[12, 14, 16, 20, 24, 32].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePxChange(p.toString())}
                    className="px-2 py-0.5 rounded-lg bg-amber-900/10 hover:bg-amber-900/20 text-[#78350F] font-semibold transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Root EM (rem) — Fresh Mint Pastel */}
          <div className="rounded-3xl p-5 sm:p-6 bg-[#D1FAE5] text-[#064E3B] border border-teal-200/80 flex flex-col justify-between space-y-4 shadow-2xs">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-teal-900/10">
                <span className="font-bold text-base sm:text-lg tracking-tight">
                  Root EM (rem)
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#A7F3D0] text-[#064E3B]">
                  Scalable Unit
                </span>
              </div>

              <div className="mt-3 relative">
                <input
                  type="number"
                  step="0.0625"
                  value={remInput}
                  onChange={(e) => handleRemChange(e.target.value)}
                  className="w-full text-3xl sm:text-4xl font-mono font-bold py-2 px-3 rounded-2xl bg-white/80 border border-teal-900/15 focus:outline-none focus:ring-2 focus:ring-teal-900 text-stone-900"
                  placeholder="1"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-stone-400">
                  rem
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-teal-900/10 flex items-center justify-between text-xs font-mono">
              <span className="text-[#065F46]">CSS Declaration:</span>
              <button
                type="button"
                onClick={() => copyToClipboard(`font-size: ${currentRem}rem;`, 'css-rem')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-900/10 hover:bg-teal-900/20 font-bold transition-colors cursor-pointer"
              >
                {copiedKey === 'css-rem' ? <Check className="w-3.5 h-3.5 text-teal-800" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'css-rem' ? 'Copied' : `font-size: ${currentRem}rem;`}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Friendly Pastel Utility Chips (Sky, Peach, Lavender, Rose) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => copyToClipboard(`p-${matchingTailwind.spacing}`, 'tw-p')}
            className="rounded-2xl p-4 bg-[#E0F2FE] text-[#0C4A6E] border border-sky-200/80 hover:brightness-95 transition-all text-left shadow-2xs cursor-pointer"
          >
            <div className="text-[11px] font-bold text-[#0369A1] uppercase tracking-wider mb-1">
              Padding
            </div>
            <div className="flex items-center justify-between font-mono font-bold text-base sm:text-lg">
              <span>p-{matchingTailwind.spacing}</span>
              {copiedKey === 'tw-p' ? <Check className="w-4 h-4 text-sky-800" /> : <Copy className="w-4 h-4 opacity-60" />}
            </div>
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard(`m-${matchingTailwind.spacing}`, 'tw-m')}
            className="rounded-2xl p-4 bg-[#FFEDD5] text-[#7C2D12] border border-orange-200/80 hover:brightness-95 transition-all text-left shadow-2xs cursor-pointer"
          >
            <div className="text-[11px] font-bold text-[#9A3412] uppercase tracking-wider mb-1">
              Margin
            </div>
            <div className="flex items-center justify-between font-mono font-bold text-base sm:text-lg">
              <span>m-{matchingTailwind.spacing}</span>
              {copiedKey === 'tw-m' ? <Check className="w-4 h-4 text-orange-800" /> : <Copy className="w-4 h-4 opacity-60" />}
            </div>
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard(matchingTailwind.font || `text-[${currentRem.toFixed(3)}rem]`, 'tw-font')}
            className="rounded-2xl p-4 bg-[#EDE9FE] text-[#4C1D95] border border-purple-200/80 hover:brightness-95 transition-all text-left shadow-2xs cursor-pointer"
          >
            <div className="text-[11px] font-bold text-[#5B21B6] uppercase tracking-wider mb-1">
              Font Size
            </div>
            <div className="flex items-center justify-between font-mono font-bold text-base sm:text-lg">
              <span className="truncate max-w-[120px]">{matchingTailwind.font || `text-[${currentRem.toFixed(2)}rem]`}</span>
              {copiedKey === 'tw-font' ? <Check className="w-4 h-4 text-purple-800" /> : <Copy className="w-4 h-4 opacity-60" />}
            </div>
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard(`w-${matchingTailwind.spacing} h-${matchingTailwind.spacing}`, 'tw-wh')}
            className="rounded-2xl p-4 bg-[#FCE7F3] text-[#831843] border border-pink-200/80 hover:brightness-95 transition-all text-left shadow-2xs cursor-pointer"
          >
            <div className="text-[11px] font-bold text-[#9D174D] uppercase tracking-wider mb-1">
              Width / Height
            </div>
            <div className="flex items-center justify-between font-mono font-bold text-base sm:text-lg">
              <span>w-{matchingTailwind.spacing}</span>
              {copiedKey === 'tw-wh' ? <Check className="w-4 h-4 text-pink-800" /> : <Copy className="w-4 h-4 opacity-60" />}
            </div>
          </button>
        </div>

        {/* Reference Scale Table Card */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs text-stone-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-3 border-b border-stone-100">
            <div>
              <span className="font-bold text-xs uppercase tracking-wider text-stone-700">
                Tailwind &amp; REM Conversion Scale
              </span>
              <span className="text-[11px] font-mono text-stone-400 ml-2">
                (relative to {baseFontSize}px base)
              </span>
            </div>
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Search px, rem, class..."
              className="px-3 py-1.5 text-xs font-mono rounded-full border border-stone-200 bg-stone-50 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-purple-400 w-48"
            />
          </div>

          <div className="overflow-x-auto max-h-[240px] overflow-y-auto rounded-2xl border border-stone-100">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead className="bg-stone-50 text-stone-500 sticky top-0 border-b border-stone-100">
                <tr>
                  <th className="py-2 px-3 font-medium">Pixels</th>
                  <th className="py-2 px-3 font-medium">REM</th>
                  <th className="py-2 px-3 font-medium">Spacing</th>
                  <th className="py-2 px-3 font-medium">Font Class</th>
                  <th className="py-2 px-3 font-medium">Common Usage</th>
                  <th className="py-2 px-3 text-right font-medium">Select</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredScale.map((row) => {
                  const isCurrent = Math.round(currentPx) === row.px;
                  return (
                    <tr
                      key={row.px}
                      className={`transition-colors ${
                        isCurrent
                          ? 'bg-purple-50 font-bold text-purple-900'
                          : 'hover:bg-stone-50 text-stone-600'
                      }`}
                    >
                      <td className="py-1.5 px-3 font-semibold text-stone-900">{row.px}px</td>
                      <td className="py-1.5 px-3 font-medium text-purple-700">
                        {((row.px / baseFontSize)).toFixed(4).replace(/\.?0+$/, '')}rem
                      </td>
                      <td className="py-1.5 px-3">{row.tailwindSpacing}</td>
                      <td className="py-1.5 px-3">{row.tailwindFontSize || '—'}</td>
                      <td className="py-1.5 px-3 font-sans text-[11px] text-stone-500">{row.commonUse}</td>
                      <td className="py-1.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setPxInput(row.px.toString());
                            handlePxChange(row.px.toString());
                          }}
                          className="px-2 py-0.5 text-[10px] rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ToolPageTemplate>
  );
};
