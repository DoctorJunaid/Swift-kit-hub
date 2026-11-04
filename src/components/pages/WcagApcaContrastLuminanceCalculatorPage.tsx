import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import {
  calculateWcagApcaContrastMetrics,
  round2,
} from '../../utils/calculatorMath';
import {
  Eye,
  CheckCircle,
  XCircle,
  Sparkles,
  Share2,
  Check,
  Copy,
  RotateCcw,
  Palette,
  Sliders,
  Type,
  ShieldCheck,
  Info,
} from 'lucide-react';

const WCAG_APCA_TAKEAWAYS = [
  'European Accessibility Act (EAA 2025/2026): Enforces mandatory WCAG 2.2 AA conformance for all commercial e-commerce websites and digital software under threat of severe civil fines.',
  'Legacy WCAG 2 vs. Modern APCA: WCAG 2.1 assumes symmetry between dark-on-light and light-on-dark, while APCA models human visual psychophysics (light adaptation, cone saturation, and spatial frequency).',
  'Body Text vs. Large Text Thresholds: 4.5:1 ratio is mandatory for regular text (<18pt/24px or <14pt/18.5px bold), whereas large headings pass at 3.0:1.',
  'UI Components & Focus Indicators: WCAG 2.2 Criterion 1.4.11 requires 3.0:1 contrast for active button borders, checkbox outlines, and keyboard focus rings against adjacent backgrounds.',
];

const POPULAR_PALETTES = [
  { name: 'Pure Dark on White', fg: '#000000', bg: '#FFFFFF' },
  { name: 'Slate Gray on White', fg: '#475569', bg: '#FFFFFF' },
  { name: 'Indigo Accent on White', fg: '#4F46E5', bg: '#FFFFFF' },
  { name: 'Emerald on Mint Pastel', fg: '#065F46', bg: '#F0FDF4' },
  { name: 'Dark Slate Modern (White on Slate 900)', fg: '#F8FAFC', bg: '#0F172A' },
  { name: 'Amber on Dark (High Alert)', fg: '#FBBF24', bg: '#18181B' },
];

export const WcagApcaContrastLuminanceCalculatorPage: React.FC<{
  route: RouteDefinition;
  currencySymbol?: string;
}> = ({ route }) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [fgColor, setFgColor] = useState<string>(() => {
    const p = initialParams?.get('fg');
    return p ? `#${p.replace('#', '')}` : '#0F172A';
  });

  const [bgColor, setBgColor] = useState<string>(() => {
    const p = initialParams?.get('bg');
    return p ? `#${p.replace('#', '')}` : '#FFFFFF';
  });

  const [fontSize, setFontSize] = useState<number>(16);
  const [fontWeight, setFontWeight] = useState<'normal' | 'bold'>('normal');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL sync
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('fg', fgColor.replace('#', ''));
    params.set('bg', bgColor.replace('#', ''));
    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [fgColor, bgColor]);

  const metrics = useMemo(() => {
    return calculateWcagApcaContrastMetrics(fgColor, bgColor);
  }, [fgColor, bgColor]);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleInvert = () => {
    const temp = fgColor;
    setFgColor(bgColor);
    setBgColor(temp);
  };

  return (
    <ToolPageTemplate
      route={route}
      badge="W3C WCAG 2.2 + APCA Contrast • European Accessibility Act Ready • 100% Client-Side"
      actions={
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Share Palette'}</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Presets */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block">
            Popular Standard Accessible Palettes
          </span>
          <div className="flex flex-wrap gap-2">
            {POPULAR_PALETTES.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setFgColor(p.fg);
                  setBgColor(p.bg);
                }}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all flex items-center gap-2"
              >
                <span className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600" style={{ backgroundColor: p.fg }}></span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Primary Interactive Workbench Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-600" />
                Color & Typography Selectors
              </h3>
              <button
                type="button"
                onClick={handleInvert}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Invert Colors
              </button>
            </div>

            {/* Foreground Text Color */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Text / Foreground Color</span>
                <span className="font-mono text-slate-400">{fgColor.toUpperCase()}</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-12 h-10 rounded-[12px] border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent p-0.5"
                />
                <input
                  type="text"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-[14px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white"
                  placeholder="#0F172A"
                />
              </div>
            </div>

            {/* Background Color */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Background Color</span>
                <span className="font-mono text-slate-400">{bgColor.toUpperCase()}</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-12 h-10 rounded-[12px] border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent p-0.5"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-[14px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white"
                  placeholder="#FFFFFF"
                />
              </div>
            </div>

            {/* Typography Preview Options */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Type Simulation Sizing
              </label>
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  id="font-size"
                  label="Font Size (px)"
                  value={fontSize}
                  onChange={(val) => setFontSize(Math.max(10, Math.min(72, val)))}
                  min={10}
                  max={72}
                  step={1}
                />
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Font Weight
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFontWeight('normal')}
                      className={`flex-1 py-2 rounded-[14px] text-xs font-semibold transition-all ${
                        fontWeight === 'normal'
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      Regular
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontWeight('bold')}
                      className={`flex-1 py-2 rounded-[14px] text-xs font-semibold transition-all ${
                        fontWeight === 'bold'
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      Bold
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* KPI Summary Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile
                title="WCAG 2.2 Ratio"
                value={`${metrics.contrastRatio}:1`}
                subtitle={metrics.wcagAaNormal ? 'Passes AA Normal' : 'Fails AA Normal'}
                theme={metrics.wcagAaNormal ? 'mint' : 'blush'}
              />
              <KpiTile
                title="APCA Score"
                value={`Lc ${Math.round(Math.abs(metrics.apcaScore))}`}
                subtitle="Perceptual contrast"
                theme="sky"
              />
              <KpiTile
                title="WCAG AA"
                value={metrics.wcagAaNormal ? 'PASS' : 'FAIL'}
                subtitle="Standard text (>4.5:1)"
                theme={metrics.wcagAaNormal ? 'butter' : 'blush'}
              />
              <KpiTile
                title="WCAG AAA"
                value={metrics.wcagAaaNormal ? 'PASS' : 'FAIL'}
                subtitle="Enhanced text (>7.0:1)"
                theme={metrics.wcagAaaNormal ? 'lavender' : 'peach'}
              />
            </div>

            {/* Live Interactive Rendering Canvas */}
            <div
              style={{ backgroundColor: bgColor, color: fgColor }}
              className="p-6 sm:p-8 rounded-[28px] border border-slate-200/80 shadow-md transition-colors"
            >
              <span className="text-[10px] font-mono uppercase tracking-wider opacity-70 block mb-2">
                Live Render Sandbox ({fontSize}px, {fontWeight})
              </span>
              <h2
                style={{ fontSize: `${Math.max(20, fontSize * 1.5)}px`, fontWeight: '700' }}
                className="mb-2 leading-tight"
              >
                Accessible Design Builds Better Digital Products
              </h2>
              <p
                style={{
                  fontSize: `${fontSize}px`,
                  fontWeight: fontWeight === 'bold' ? '700' : '400',
                  lineHeight: '1.6',
                }}
                className="mb-4"
              >
                Every user deserves frictionless legibility. In accordance with W3C WCAG 2.2 and the European Accessibility Act, foreground content must maintain sufficient photometric separation from background luminance.
              </p>
              <div className="flex flex-wrap gap-3 items-center pt-2">
                <button
                  type="button"
                  style={{
                    backgroundColor: fgColor,
                    color: bgColor,
                  }}
                  className="px-4 py-2 rounded-[14px] text-xs font-bold"
                >
                  Primary CTA Button
                </button>
                <span
                  style={{
                    borderColor: fgColor,
                    color: fgColor,
                  }}
                  className="px-4 py-1.5 rounded-[14px] text-xs font-semibold border"
                >
                  Secondary Action
                </span>
              </div>
            </div>

            {/* Compliance Matrix Checklist */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                W3C WCAG 2.2 Criterion Audit
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                  <span>WCAG AA Normal Text (≥ 4.5:1)</span>
                  {metrics.wcagAaNormal ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> PASS
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> FAIL
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                  <span>WCAG AA Large Text (≥ 3.0:1)</span>
                  {metrics.wcagAaLarge ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> PASS
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> FAIL
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                  <span>WCAG AAA Normal Text (≥ 7.0:1)</span>
                  {metrics.wcagAaaNormal ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> PASS
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> FAIL
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between p-3 rounded-[16px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                  <span>UI Controls & Borders (≥ 3.0:1)</span>
                  {metrics.wcagUiComponent ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> PASS
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center gap-1">
                      <XCircle className="w-4 h-4" /> FAIL
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-[16px] bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 text-xs text-indigo-900 dark:text-indigo-200">
                <span className="font-bold block mb-0.5">APCA Modern Readability Tier:</span>
                {metrics.apcaTier}
              </div>
            </div>
          </div>
        </div>

        {/* Bento SEO Summary Cards */}
        <BentoSeoSection
          badge="Accessibility Mandate"
          title="WCAG 2.2 & APCA Compliance Standards"
          subtitle="How regulatory enforcement under the European Accessibility Act and ADA affects design choices."
          cards={WCAG_APCA_TAKEAWAYS.map((text, i) => ({
            id: String(i + 1),
            title: text.split(':')[0],
            description: text.split(':')[1] || text,
            badge: `Standard 0${i + 1}`,
          }))}
        />

        {/* Part 4: Formulas & Variable Breakdown */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
              Mathematical Framework
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Relative Luminance & Contrast Ratio Formulas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">sRGB Relative Luminance (L)</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                L = 0.2126 × R_lin + 0.7152 × G_lin + 0.0722 × B_lin
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Gamma de-linearization curve: C_lin = C &le; 0.04045 ? C / 12.92 : ((C + 0.055) / 1.055)^2.4.
              </p>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">WCAG 2 Contrast Ratio</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                CR = (L1 + 0.05) / (L2 + 0.05)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Where L1 is the relative luminance of the lighter color and L2 is the relative luminance of the darker color.
              </p>
            </div>
          </div>
        </section>

        {/* Part 5: Step-by-Step Worked Example */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
              Step-by-Step Walkthrough
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Real-World Worked Scenario: Slate 600 Text (#475569) on White Background (#FFFFFF)
          </h2>
          <div className="space-y-3 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">De-linearize RGB Coordinates</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">R:71, G:85, B:105 -&gt; R_lin:0.062, G_lin:0.091, B_lin:0.142</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                L_text = 0.089
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Compute Contrast Ratio</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">(1.00 + 0.05) / (0.089 + 0.05) = 1.05 / 0.139</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                7.55:1 (Passes AAA)
              </span>
            </div>
          </div>
        </section>

        {/* Part 6: 2026 Industry Benchmarks Table */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
              W3C Compliance Thresholds
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            WCAG 2.2 Level AA & AAA Contrast Threshold Matrix
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Content Type</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">WCAG AA Minimum</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">WCAG AAA Enhanced</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">APCA Equivalent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Body Text (&lt;18pt / 24px)</td>
                  <td className="p-3.5 text-emerald-600 font-bold">4.5:1</td>
                  <td className="p-3.5 text-indigo-600 font-bold">7.0:1</td>
                  <td className="p-3.5 text-slate-600">Lc 75 to Lc 90</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Large Headings (&ge;18pt or &ge;14pt Bold)</td>
                  <td className="p-3.5 text-emerald-600 font-bold">3.0:1</td>
                  <td className="p-3.5 text-indigo-600 font-bold">4.5:1</td>
                  <td className="p-3.5 text-slate-600">Lc 60</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">UI Components & Form Borders</td>
                  <td className="p-3.5 text-emerald-600 font-bold">3.0:1</td>
                  <td className="p-3.5 text-slate-400">N/A</td>
                  <td className="p-3.5 text-slate-600">Lc 45</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Part 7: 5 Niche FAQs */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <GuideAccordion items={route.faqs} />
        </section>

        {/* Sibling Rail */}
        <RecommendedToolsRail
          currentSlug="wcag-apca-contrast-luminance-calculator"
          categorySlug="developer-tools"
        />
      </div>
    </ToolPageTemplate>
  );
};
