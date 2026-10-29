import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Binary,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Download,
  Dices
} from 'lucide-react';

interface RandomNumberGeneratorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

// Cryptographically secure integer generator with unbiased rejection sampling
function getSecureRandomIntRange(min: number, max: number): number {
  if (min >= max) return min;
  const range = max - min + 1;
  const array = new Uint32Array(1);
  const maxSafe = Math.floor(0xffffffff / range) * range;

  let randomVal: number;
  do {
    window.crypto.getRandomValues(array);
    randomVal = array[0];
  } while (randomVal >= maxSafe);

  return min + (randomVal % range);
}

export const RandomNumberGeneratorPage: React.FC<RandomNumberGeneratorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [min, setMin] = useState<number | string>(1);
  const [max, setMax] = useState<number | string>(100);
  const [quantity, setQuantity] = useState<number>(1);
  const [allowDuplicates, setAllowDuplicates] = useState<boolean>(true);
  const [sortResult, setSortResult] = useState<'none' | 'asc' | 'desc'>('none');
  const [numbers, setNumbers] = useState<number[]>([42]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCleanInput = (setter: (val: number | string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setter(raw);
  };

  const handleGenerate = () => {
    const rawMin = typeof min === 'number' ? min : parseInt(min) || 0;
    const rawMax = typeof max === 'number' ? max : parseInt(max) || 0;
    const validMin = Math.min(rawMin, rawMax);
    const validMax = Math.max(rawMin, rawMax);
    const rangeSize = validMax - validMin + 1;

    const count = !allowDuplicates ? Math.min(quantity, rangeSize) : quantity;
    const drawn: number[] = [];

    if (!allowDuplicates) {
      const set = new Set<number>();
      while (set.size < count) {
        set.add(getSecureRandomIntRange(validMin, validMax));
      }
      drawn.push(...Array.from(set));
    } else {
      for (let i = 0; i < count; i++) {
        drawn.push(getSecureRandomIntRange(validMin, validMax));
      }
    }

    if (sortResult === 'asc') {
      drawn.sort((a, b) => a - b);
    } else if (sortResult === 'desc') {
      drawn.sort((a, b) => b - a);
    }

    setNumbers(drawn);
  };

  const primaryNumber = numbers[0] !== undefined ? numbers[0] : 0;

  const handleCopy = () => {
    navigator.clipboard?.writeText(numbers.join(', '));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([numbers.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `random-numbers-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Sticky HUD
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
            <Binary className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              Range: [{min} to {max}] • Drawn: {numbers.length} {numbers.length === 1 ? 'Number' : 'Numbers'}
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Hardware CSPRNG • Unbiased Rejection Sampling
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerate}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Draw Again</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      {/* Range Configuration */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          Random Number Range &amp; Parameters
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Minimum Value</label>
            <input
              type="number"
              placeholder="0"
              value={min}
              onChange={handleCleanInput(setMin)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Maximum Value</label>
            <input
              type="number"
              placeholder="100"
              value={max}
              onChange={handleCleanInput(setMax)}
              className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-mono font-bold text-[var(--ink)]"
            />
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[var(--line)]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--ink)]">Quantity to Generate</label>
            <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {quantity}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Options */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--line)]">
          <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={allowDuplicates}
              onChange={(e) => setAllowDuplicates(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 accent-amber-500"
            />
            <span>Allow duplicate numbers in batch</span>
          </label>

          <div className="space-y-1 pt-1">
            <label className="text-xs font-bold text-[var(--ink)]">Sort Batch Output</label>
            <div className="flex gap-2">
              {[
                { id: 'none', label: 'None' },
                { id: 'asc', label: 'Ascending (1 → 9)' },
                { id: 'desc', label: 'Descending (9 → 1)' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortResult(s.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    sortResult === s.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
        >
          <Dices className="w-4 h-4" />
          <span>Generate Random Numbers</span>
        </button>
      </div>
    </div>
  );

  // Right Result Panel
  const resultPanel = (
    <div className="space-y-6">
      {/* Primary Display Hero */}
      <div className="p-8 rounded-[24px] bg-white border border-[var(--line)] shadow-card text-center space-y-4">
        <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
          Primary Drawn Number
        </span>

        <div className="text-5xl sm:text-7xl font-extrabold font-mono text-[var(--ink)] tracking-tight">
          {primaryNumber}
        </div>

        <div className="text-xs text-[var(--ink-3)] font-mono">
          Drawn from range [{min} to {max}] via hardware CSPRNG
        </div>
      </div>

      {/* Batch Numbers List (if quantity > 1) */}
      {numbers.length > 1 && (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Drawn Numbers ({numbers.length} Items)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="text-xs text-amber-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy All</span>
              </button>
              <button
                onClick={handleDownload}
                className="text-xs text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .txt</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1">
            {numbers.map((num, i) => (
              <span
                key={i}
                className="px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] font-mono text-sm font-bold text-[var(--ink)]"
              >
                {num}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Hardware CSPRNG • Unbiased Uniform Distribution
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Randomness is derived from <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">window.crypto.getRandomValues</code> using cryptographic rejection sampling to prevent modulo bias.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => {
        setMin(1);
        setMax(100);
        setQuantity(1);
        handleGenerate();
      }}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Quick Ranges:</span>
            {[
              { min: 1, max: 6, label: 'Dice (1–6)' },
              { min: 1, max: 2, label: 'Coin (1–2)' },
              { min: 1, max: 100, label: '1 to 100' },
              { min: 1, max: 1000, label: '1 to 1,000' }
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setMin(p.min);
                  setMax(p.max);
                  setQuantity(1);
                }}
                className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zero Modulo Bias • Hardware OS Cryptographic Entropy</span>
          </div>
        </div>
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};