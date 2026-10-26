import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Download,
  Trash2,
  Lock,
  Layers,
  Zap,
  Sliders,
  CheckCircle2,
  Sparkles,
  Cpu,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';

interface PasswordGeneratorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const AMBIGUOUS_CHARS = new Set(['l', '1', 'I', 'O', '0', 'o']);

// Cryptographically secure random integer in range [0, max)
function getSecureRandomInt(max: number): number {
  if (max <= 1) return 0;
  const array = new Uint32Array(1);
  const maxSafe = Math.floor(0xffffffff / max) * max;
  let randomVal: number;
  do {
    window.crypto.getRandomValues(array);
    randomVal = array[0];
  } while (randomVal >= maxSafe);
  return randomVal % max;
}

// Generate a random password adhering to constraints
function generateSecurePassword(
  length: number,
  useUpper: boolean,
  useLower: boolean,
  useNumbers: boolean,
  useSymbols: boolean,
  excludeAmbiguous: boolean
): string {
  let pool = '';
  const requiredChars: string[] = [];

  const filterPool = (chars: string) => {
    if (!excludeAmbiguous) return chars;
    return chars.split('').filter((c) => !AMBIGUOUS_CHARS.has(c)).join('');
  };

  const upper = filterPool(UPPERCASE_CHARS);
  const lower = filterPool(LOWERCASE_CHARS);
  const numbers = filterPool(NUMBER_CHARS);
  const symbols = filterPool(SYMBOL_CHARS);

  if (useUpper && upper.length > 0) {
    pool += upper;
    requiredChars.push(upper[getSecureRandomInt(upper.length)]);
  }
  if (useLower && lower.length > 0) {
    pool += lower;
    requiredChars.push(lower[getSecureRandomInt(lower.length)]);
  }
  if (useNumbers && numbers.length > 0) {
    pool += numbers;
    requiredChars.push(numbers[getSecureRandomInt(numbers.length)]);
  }
  if (useSymbols && symbols.length > 0) {
    pool += symbols;
    requiredChars.push(symbols[getSecureRandomInt(symbols.length)]);
  }

  if (pool.length === 0) {
    pool = filterPool(LOWERCASE_CHARS + NUMBER_CHARS);
  }

  const result: string[] = [...requiredChars];
  for (let i = result.length; i < length; i++) {
    result.push(pool[getSecureRandomInt(pool.length)]);
  }

  // Cryptographically shuffle using Fisher-Yates
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }

  return result.join('');
}

export const PasswordGeneratorPage: React.FC<PasswordGeneratorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Generator configuration states
  const [length, setLength] = useState<number>(18);
  const [useUpper, setUseUpper] = useState<boolean>(true);
  const [useLower, setUseLower] = useState<boolean>(true);
  const [useNumbers, setUseNumbers] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [showPassword, setShowPassword] = useState<boolean>(true);

  // Generated passwords list
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);

  // Regenerate passwords
  const handleGenerate = useCallback(() => {
    const list: string[] = [];
    for (let i = 0; i < quantity; i++) {
      list.push(
        generateSecurePassword(
          length,
          useUpper,
          useLower,
          useNumbers,
          useSymbols,
          excludeAmbiguous
        )
      );
    }
    setPasswords(list);
    setCopiedIndex(null);
    setCopiedAll(false);
  }, [length, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous, quantity]);

  // Initial generation
  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  // Primary active password
  const primaryPassword = passwords[0] || '';

  // Entropy & Security calculations
  const securityMetrics = useMemo(() => {
    let poolSize = 0;
    if (useUpper) poolSize += 26;
    if (useLower) poolSize += 26;
    if (useNumbers) poolSize += 10;
    if (useSymbols) poolSize += 32;
    if (excludeAmbiguous) poolSize = Math.max(1, poolSize - 6);

    const pool = Math.max(poolSize, 2);
    // Shannon entropy: L * log2(N)
    const entropyBits = Math.round(length * Math.log2(pool));

    let scoreLabel = 'Very Weak';
    let scoreColor = 'text-rose-500';
    let barColor = 'bg-rose-500';
    let progressPct = Math.min(100, Math.round((entropyBits / 128) * 100));

    if (entropyBits >= 100) {
      scoreLabel = 'Military Grade';
      scoreColor = 'text-emerald-500';
      barColor = 'bg-emerald-500';
    } else if (entropyBits >= 80) {
      scoreLabel = 'Very Strong';
      scoreColor = 'text-emerald-500';
      barColor = 'bg-emerald-500';
    } else if (entropyBits >= 60) {
      scoreLabel = 'Strong';
      scoreColor = 'text-amber-500';
      barColor = 'bg-amber-500';
    } else if (entropyBits >= 40) {
      scoreLabel = 'Moderate';
      scoreColor = 'text-amber-500';
      barColor = 'bg-amber-500';
    } else {
      scoreLabel = 'Weak';
      scoreColor = 'text-rose-500';
      barColor = 'bg-rose-500';
    }

    // Theoretical crack time estimates (assuming 100 billion guesses/sec offline hashcat rig)
    let crackTime = 'Instantly';
    if (entropyBits > 110) crackTime = '100+ Quintillion Years';
    else if (entropyBits > 90) crackTime = 'Trillions of Years';
    else if (entropyBits > 75) crackTime = 'Millions of Years';
    else if (entropyBits > 60) crackTime = 'Several Centuries';
    else if (entropyBits > 50) crackTime = 'Several Months';
    else if (entropyBits > 40) crackTime = 'A Few Hours';
    else if (entropyBits > 30) crackTime = 'A Few Minutes';

    return {
      poolSize: pool,
      entropyBits,
      scoreLabel,
      scoreColor,
      barColor,
      progressPct,
      crackTime
    };
  }, [length, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous]);

  // Copy single password
  const handleCopySingle = (text: string, index: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Copy all generated passwords
  const handleCopyAll = () => {
    navigator.clipboard?.writeText(passwords.join('\n'));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Download passwords as text file
  const handleDownload = () => {
    const blob = new Blob([passwords.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiftkithub-passwords-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Preset Handlers
  const applyPreset = (type: 'web' | 'max' | 'pin' | 'readable') => {
    if (type === 'web') {
      setLength(16);
      setUseUpper(true);
      setUseLower(true);
      setUseNumbers(true);
      setUseSymbols(true);
      setExcludeAmbiguous(false);
    } else if (type === 'max') {
      setLength(32);
      setUseUpper(true);
      setUseLower(true);
      setUseNumbers(true);
      setUseSymbols(true);
      setExcludeAmbiguous(false);
    } else if (type === 'pin') {
      setLength(6);
      setUseUpper(false);
      setUseLower(false);
      setUseNumbers(true);
      setUseSymbols(false);
      setExcludeAmbiguous(false);
    } else if (type === 'readable') {
      setLength(20);
      setUseUpper(true);
      setUseLower(true);
      setUseNumbers(true);
      setUseSymbols(false);
      setExcludeAmbiguous(true);
    }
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
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {length} Chars • {securityMetrics.entropyBits} Bits Entropy ({securityMetrics.scoreLabel})
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Hardware CSPRNG • Crack Time: {securityMetrics.crackTime}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCopySingle(primaryPassword, 0)}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copiedIndex === 0 ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedIndex === 0 ? 'Copied' : 'Copy Password'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left inputs panel
  const inputsPanel = (
    <div className="space-y-6">
      {/* Primary Display Stage */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-500" />
            Generated Password
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="text-xs text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center gap-1 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPassword ? 'Hide' : 'Show'}</span>
            </button>
            <button
              onClick={handleGenerate}
              className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
          </div>
        </div>

        {/* Display Box */}
        <div className="relative p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between gap-3 overflow-hidden">
          <div className="font-mono text-base sm:text-lg font-bold text-[var(--ink)] break-all select-all tracking-wider">
            {showPassword ? primaryPassword : '•'.repeat(Math.min(primaryPassword.length, 32))}
          </div>
          <button
            onClick={() => handleCopySingle(primaryPassword, 0)}
            className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 shrink-0 transition-colors cursor-pointer"
            title="Copy password"
          >
            {copiedIndex === 0 ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Entropy Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--ink-2)]">Cryptographic Strength:</span>
            <span className={`font-bold ${securityMetrics.scoreColor}`}>
              {securityMetrics.scoreLabel} ({securityMetrics.entropyBits} Bits)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              style={{ width: `${securityMetrics.progressPct}%` }}
              className={`h-full transition-all duration-300 rounded-full ${securityMetrics.barColor}`}
            />
          </div>
        </div>
      </div>

      {/* Configuration Controls */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          Password Length &amp; Character Rules
        </h2>

        {/* Length Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--ink)]">Password Length</label>
            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-mono text-xs font-bold">
              {length} characters
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[var(--ink-3)] font-mono">
            <span>4 (Short)</span>
            <span>16 (Standard)</span>
            <span>32 (Strong)</span>
            <span>64 (Max)</span>
          </div>
        </div>

        {/* Character Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            { id: 'upper', label: 'Uppercase Letters (A-Z)', checked: useUpper, set: setUseUpper },
            { id: 'lower', label: 'Lowercase Letters (a-z)', checked: useLower, set: setUseLower },
            { id: 'numbers', label: 'Numbers (0-9)', checked: useNumbers, set: setUseNumbers },
            { id: 'symbols', label: 'Symbols (!@#$%^&*)', checked: useSymbols, set: setUseSymbols },
            { id: 'ambiguous', label: 'Exclude Ambiguous (1, l, 0, O)', checked: excludeAmbiguous, set: setExcludeAmbiguous }
          ].map((item) => (
            <label
              key={item.id}
              className="flex items-center gap-2.5 p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink)] font-medium cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="w-4 h-4 rounded border-[var(--line)] text-amber-500 focus:ring-amber-500 accent-amber-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        {/* Batch Quantity Selector */}
        <div className="pt-2 border-t border-[var(--line)] space-y-2">
          <label className="text-xs font-bold text-[var(--ink)]">Batch Generation Quantity</label>
          <div className="flex flex-wrap gap-2">
            {[1, 5, 10, 20].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuantity(num)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  quantity === num
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {num} {num === 1 ? 'Password' : 'Passwords'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Right result panel
  const resultPanel = (
    <div className="space-y-6">
      {/* 4 Security KPI Tiles */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            NIST Entropy
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--ink)] my-1">
            {securityMetrics.entropyBits} Bits
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Pool: {securityMetrics.poolSize} characters</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Crack Resistance
          </div>
          <div className="text-sm sm:text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 my-1 truncate">
            {securityMetrics.crackTime}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">@ 100B guesses/sec</div>
        </div>
      </div>

      {/* Batch List (if quantity > 1) */}
      {quantity > 1 && (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-500" />
              Batch Output ({passwords.length} Items)
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyAll}
                className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAll ? 'Copied All' : 'Copy All'}</span>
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

          <div className="max-h-72 overflow-y-auto space-y-2 pr-1 divide-y divide-[var(--line)]">
            {passwords.map((pw, i) => (
              <div key={i} className="pt-2 first:pt-0 flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[var(--ink)] break-all select-all">{pw}</span>
                <button
                  onClick={() => handleCopySingle(pw, i)}
                  className="p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--ink-2)] shrink-0 transition-colors cursor-pointer"
                  title="Copy password"
                >
                  {copiedIndex === i ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guaranteed Privacy & Hardware CSPRNG Callout */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Hardware CSPRNG
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Every password generated on SwiftKitHub is derived from your operating system&apos;s cryptographic entropy pool via the modern Web Cryptography API (<code className="px-1 py-0.5 rounded bg-slate-100 text-[11px] font-mono">window.crypto.getRandomValues</code>).
        </p>
        <div className="space-y-1.5 pt-1 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Zero server logging or telemetry cookies</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Unbiased cryptographic rejection sampling</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Air-gapped operation (works 100% offline)</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleGenerate}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Quick Presets:</span>
            {[
              { id: 'web', label: 'Web Standard (16 Chars)' },
              { id: 'max', label: 'Max Security (32 Chars)' },
              { id: 'readable', label: 'No Ambiguous (20 Chars)' },
              { id: 'pin', label: '6-Digit PIN' }
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id as any)}
                className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Hardware CSPRNG • Zero Cloud Transmission</span>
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