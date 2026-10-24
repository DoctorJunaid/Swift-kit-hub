import React, { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Search,
  GripHorizontal,
} from 'lucide-react';
import { TOTAL_TOOLS_COUNT } from '../../lib/tools-registry';

interface HeroSectionProps {
  currencySymbol?: string;
  currencyCode?: string;
  onOpenCommandPalette?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currencySymbol = '$',
  currencyCode = 'USD',
  onOpenCommandPalette,
}) => {
  // 1. Live Quick-Calc State (Break-Even ROAS Workbench)
  const [priceStr, setPriceStr] = useState<string>('55.00');
  const [cogsStr, setCogsStr] = useState<string>('16.50');
  const [feePctStr, setFeePctStr] = useState<string>('6.0');
  const [activeQuickPreset, setActiveQuickPreset] = useState<'tiktok' | 'shopify' | 'etsy'>('tiktok');

  // 2. Orbiting Widgets State
  const [activePlatform, setActivePlatform] = useState<'tiktok' | 'shopify' | 'stripe'>('tiktok');
  const [badgeChecked, setBadgeChecked] = useState(true);

  // 3. Subtle Cursor Parallax State
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const sectionRef = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: normX * 22, y: normY * 18 });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  // Compute live Break-Even ROAS in Quick-Calc
  const quickMetrics = useMemo(() => {
    const price = Math.max(0, parseFloat(priceStr) || 0);
    const cogs = Math.max(0, parseFloat(cogsStr) || 0);
    const feePct = Math.max(0, Math.min(95, parseFloat(feePctStr) || 0));
    const fixedFee = activeQuickPreset === 'etsy' ? 0.45 : 0.30;

    const feeAmount = price > 0 ? price * (feePct / 100) + fixedFee : 0;
    const contribution = price - cogs - feeAmount;
    const breakEvenRoas = contribution > 0 ? price / contribution : null;
    const marginPct = price > 0 ? (contribution / price) * 100 : 0;

    let status: 'healthy' | 'tight' | 'loss' = 'healthy';
    let statusLabel = 'Profitable Floor';
    if (contribution <= 0) {
      status = 'loss';
      statusLabel = 'Below Cost';
    } else if (marginPct < 25) {
      status = 'tight';
      statusLabel = 'Tight Margin';
    } else {
      status = 'healthy';
      statusLabel = `Max CPA ${currencySymbol}${contribution.toFixed(2)}`;
    }

    return {
      price,
      cogs,
      feePct,
      feeAmount,
      contribution,
      breakEvenRoas,
      marginPct,
      status,
      statusLabel,
    };
  }, [priceStr, cogsStr, feePctStr, activeQuickPreset, currencySymbol]);

  const applyQuickPreset = (preset: 'tiktok' | 'shopify' | 'etsy') => {
    setActiveQuickPreset(preset);
    if (preset === 'tiktok') setFeePctStr('6.0');
    if (preset === 'shopify') setFeePctStr('2.9');
    if (preset === 'etsy') setFeePctStr('9.5');
  };

  const platformData = {
    tiktok: {
      name: 'TikTok Shop',
      rate: `6.0% + ${currencySymbol}0.30`,
      tag: 'Referral Fee',
      notes: 'Standard 2026 US rate',
    },
    shopify: {
      name: 'Shopify Payments',
      rate: `2.9% + ${currencySymbol}0.30`,
      tag: 'Online Card',
      notes: 'Basic Shopify plan',
    },
    stripe: {
      name: 'Stripe Gateway',
      rate: `2.9% + ${currencySymbol}0.30`,
      tag: 'Standard Card',
      notes: 'Domestic checkout',
    },
  };

  const currentPlatform = platformData[activePlatform];

  const handleScrollToCatalog = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const catalogElement = document.getElementById('suites-catalog') || document.getElementById('tools-catalog');
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full min-h-[calc(100vh-72px)] bg-workbench-dots border-b border-[var(--line)] relative flex flex-col justify-center items-center py-12 lg:py-16 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Subtle Radial Paper Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 45%, rgba(14,14,16,0.035) 100%)',
        }}
      />

      {/* ========================================================================= */}
      {/* 4 ORBITING DESKTOP WORKBENCH WIDGETS (High Contrast AA, Tilt <= 2deg)     */}
      {/* ========================================================================= */}

      {/* 1. TOP-LEFT: Draggable Pinned Yellow Sticky Note (Caveat Handwriting) */}
      <motion.div
        drag
        dragConstraints={{ left: -40, right: 40, top: -30, bottom: 40 }}
        style={{
          transform: `translate3d(${parallax.x * -0.45}px, ${parallax.y * -0.45}px, 0)`,
        }}
        className="hidden xl:block absolute top-8 left-6 2xl:left-12 z-10 animate-hero-float-1 cursor-grab active:cursor-grabbing"
      >
        <div className="relative w-[268px]">
          <div className="relative bg-[#FFF29C] text-[#14120A] border border-[#E5CE52] rounded-[16px] shadow-[0_14px_32px_-8px_rgba(20,18,10,0.16)] p-4.5 -rotate-[1.5deg] hover:rotate-0 transition-transform duration-300">
            {/* Red Pushpin & Drag Handle */}
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#5C4E08]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F04438] border border-white shadow-xs" />
                WORKBENCH NOTE
              </span>
              <GripHorizontal className="w-3.5 h-3.5 text-[#8A7612]" />
            </div>

            <p className="font-handwriting text-[20px] font-bold text-[#14120A] leading-[1.22]">
              “Pin your go-to ROAS & fee calculators here — 100% runs inside your browser, zero server logs.”
            </p>

            <div className="mt-3 pt-2.5 border-t border-[#E5CE52]/80 flex items-center justify-between font-mono text-[10px] font-semibold text-[#5C4E08] uppercase tracking-[0.06em]">
              <span>DRAG ME</span>
              <span>0 KB CLOUD</span>
            </div>
          </div>

          {/* Interactive Status Check Pill */}
          <button
            type="button"
            onClick={() => setBadgeChecked(!badgeChecked)}
            title="Toggle verification badge"
            className="absolute -bottom-3 -left-3 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] shadow-md hover:scale-105 transition-transform cursor-pointer"
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-white transition-colors ${
                badgeChecked ? 'bg-[#12B76A]' : 'bg-[#8C8A83]'
              }`}
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span className="font-mono text-[10px] font-semibold text-[var(--ink)] pr-1">
              {badgeChecked ? 'Pinned' : 'Saved'}
            </span>
          </button>
        </div>
      </motion.div>

      {/* 2. TOP-RIGHT: Interactive 2026 Fee Schedules Widget */}
      <div
        style={{
          transform: `translate3d(${parallax.x * 0.5}px, ${parallax.y * -0.4}px, 0)`,
        }}
        className="hidden xl:block absolute top-8 right-6 2xl:right-12 z-10 animate-hero-float-2"
      >
        <div className="w-[276px] bg-[var(--surface)] text-[var(--ink)] rounded-[16px] border border-[var(--line)] shadow-card p-4 rotate-[1.5deg] hover:rotate-0 transition-transform duration-300">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-display text-sm font-bold text-[var(--ink)]">
              Fee Schedules
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-3)]">
              2026 LIVE
            </span>
          </div>

          {/* Segmented Platform Switcher */}
          <div
            role="tablist"
            aria-label="Platform fee preview"
            className="grid grid-cols-3 gap-1 p-1 bg-[var(--surface-2)] rounded-[12px] mb-3 border border-[var(--line)]"
          >
            {(['tiktok', 'shopify', 'stripe'] as const).map((plat) => {
              const labels = { tiktok: 'TikTok', shopify: 'Shopify', stripe: 'Stripe' };
              const active = activePlatform === plat;
              return (
                <button
                  key={plat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActivePlatform(plat)}
                  className={`py-1.5 text-center font-mono text-[11px] font-semibold rounded-[9px] transition-all cursor-pointer ${
                    active
                      ? 'bg-[#111113] text-white shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {labels[plat]}
                </button>
              );
            })}
          </div>

          {/* Active Rate Readout */}
          <div className="bg-[var(--surface-2)]/70 rounded-[12px] p-3 border border-[var(--line)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-2)]">
                {currentPlatform.name}
              </span>
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFC21A]/25 text-[var(--ink)]">
                {currentPlatform.tag}
              </span>
            </div>
            <div className="font-mono text-xl font-bold text-[var(--ink)] mt-1 tabular-nums">
              {currentPlatform.rate}
            </div>
            <div className="text-xs text-[var(--ink-3)] mt-0.5">{currentPlatform.notes}</div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM-LEFT: Today's ROAS Targets Widget (Tabular Progress Bars) */}
      <div
        style={{
          transform: `translate3d(${parallax.x * -0.35}px, ${parallax.y * 0.45}px, 0)`,
        }}
        className="hidden xl:block absolute bottom-8 left-6 2xl:left-12 z-10 animate-hero-float-3"
      >
        <div className="w-[272px] bg-[var(--surface)] text-[var(--ink)] rounded-[16px] border border-[var(--line)] shadow-card p-4 -rotate-[1deg] hover:rotate-0 transition-transform duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-sm font-bold text-[var(--ink)]">
              Today’s Targets
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#12B76A] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#12B76A]" />
              PROFITABLE
            </span>
          </div>

          <div className="space-y-3">
            {/* Row 1: TikTok Shop */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)] mb-1">
                <span>TikTok Shop In-Feed</span>
                <span className="font-mono font-bold tabular-nums">3.80x</span>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-2)] mb-1.5">
                <span>Floor 1.80x</span>
                <span className="text-[#12B76A] font-semibold">+2.00x buffer</span>
              </div>
              <div className="w-full bg-[var(--surface-2)] h-2 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '74%' }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-[#111113] dark:bg-[#FFC21A] rounded-full"
                />
              </div>
            </div>

            {/* Row 2: Meta Advantage+ */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)] mb-1">
                <span>Meta Advantage+</span>
                <span className="font-mono font-bold tabular-nums">4.20x</span>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-2)] mb-1.5">
                <span>Floor 2.10x</span>
                <span className="text-[#12B76A] font-semibold">112% Goal</span>
              </div>
              <div className="w-full bg-[var(--surface-2)] h-2 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '88%' }}
                  transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-[#12B76A] rounded-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM-RIGHT: Audited Gateways Widget */}
      <div
        style={{
          transform: `translate3d(${parallax.x * 0.4}px, ${parallax.y * 0.5}px, 0)`,
        }}
        className="hidden xl:block absolute bottom-8 right-6 2xl:right-12 z-10 animate-hero-float-4"
      >
        <div className="w-[272px] bg-[var(--surface)] text-[var(--ink)] rounded-[16px] border border-[var(--line)] shadow-card p-4 rotate-[1deg] hover:rotate-0 transition-transform duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-sm font-bold text-[var(--ink)]">
              Audited Gateways
            </span>
            <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--ink-2)]">
              {currencyCode} ({currencySymbol.trim()})
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 py-1.5">
            {/* TikTok */}
            <a
              href="/tiktok-shop-fee-calculator-us"
              title="TikTok Shop Calculator"
              className="h-11 rounded-[12px] bg-[var(--surface-2)] hover:bg-[#111113] text-[var(--ink)] hover:text-white flex items-center justify-center transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3-.002.6.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.3 6.3 0 0 0 1.95-4.57V8.5a8.28 8.28 0 0 0 4.82 1.55v-3.36a4.85 4.85 0 0 1-1-.001Z" />
              </svg>
            </a>

            {/* Shopify */}
            <a
              href="/shopify-fee-calculator"
              title="Shopify Fee Calculator"
              className="h-11 rounded-[12px] bg-[var(--surface-2)] hover:bg-[#5E8E3E] text-[#5E8E3E] hover:text-white flex items-center justify-center transition-colors"
            >
              <span className="font-display font-extrabold text-sm">S</span>
            </a>

            {/* Stripe */}
            <a
              href="/stripe-fee-calculator"
              title="Stripe Fee Calculator"
              className="h-11 rounded-[12px] bg-[var(--surface-2)] hover:bg-[#635BFF] text-[#635BFF] hover:text-white flex items-center justify-center transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.66-1.322 2.512-3.268 2.512-5.555 0-4.382-2.583-6.146-6.578-7.482z" />
              </svg>
            </a>

            {/* Meta */}
            <a
              href="/meta-ads-profit-calculator"
              title="Meta Ads Profit Calculator"
              className="h-11 rounded-[12px] bg-[var(--surface-2)] hover:bg-[#0081FB] text-[#0081FB] hover:text-white flex items-center justify-center transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.5 4C14.28 4 12.83 5.43 12 6.5C11.17 5.43 9.72 4 7.5 4C3.89 4 1 7.13 1 11.23C1 16.03 5.17 20 9.24 20C11.17 20 12.78 18.91 13.9 17.58L16.2 14.73C17.06 13.66 17.84 12.88 18.73 12.88C19.89 12.88 20.78 13.78 20.78 15C20.78 16.22 19.89 17.12 18.73 17.12C18.17 17.12 17.65 16.91 17.25 16.55L15.82 18.13C16.6 18.84 17.61 19.25 18.73 19.25C21.16 19.25 23 17.34 23 15C23 12.66 21.16 10.75 18.73 10.75C17.02 10.75 15.65 11.83 14.62 13.08L12.38 15.8C11.5 16.89 10.5 17.88 9.24 17.88C6.39 17.88 3.12 14.86 3.12 11.23C3.12 8.35 5.14 6.13 7.5 6.13C9.07 6.13 10.3 7.16 11.05 8.38L12.68 11.02L14.31 8.38C15.06 7.16 16.29 6.13 17.86 6.13C18.88 6.13 19.82 6.55 20.5 7.23L21.92 5.65C20.84 4.6 19.37 4 17.86 4H16.5Z" />
              </svg>
            </a>
          </div>

          <div className="font-mono text-[11px] text-[var(--ink-2)] text-center mt-2">
            Pre-configured 2026 fee schedules
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CENTER HERO WORKBENCH STACK                                               */}
      {/* ========================================================================= */}
      <div className="relative z-20 flex flex-col items-center text-center max-w-[780px] mx-auto my-auto">
        {/* Mega Display Headline with Instrument Serif Italic "Platform." */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ fontSize: 'var(--fs-mega)' }}
          className="font-display font-bold text-[var(--ink)] tracking-[-0.045em] leading-[0.94]"
        >
          Powerful Online Tools.
          <span className="block mt-1">
            One Simple{' '}
            <span className="relative inline-block font-serif-italic font-normal tracking-normal px-1">
              Platform.
              <svg
                viewBox="0 0 220 16"
                fill="none"
                className="absolute -bottom-1 left-0 w-full h-3 sm:h-4 pointer-events-none"
                aria-hidden="true"
              >
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.75, delay: 0.35, ease: 'easeOut' }}
                  d="M4 11.5C58 4.5 148 3.5 216 10.5"
                  stroke="#FFC21A"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </motion.h1>

        {/* Sub-copy (max 52ch, big and fully readable on mobile & desktop) */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-[var(--ink-2)] text-base sm:text-lg max-w-[52ch] mx-auto mt-5 font-normal leading-[1.55]"
        >
          Calculate profits, model ad ROAS, and optimize media with fast, 100% client-side tools that run private in your browser.
        </motion.p>

        {/* ===================================================================== */}
        {/* WORKING 3-FIELD QUICK-CALC WIDGET (Try in 3 Seconds)                  */}
        {/* ===================================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16 }}
          className="w-full max-w-[650px] mt-7 bg-[var(--surface)] text-[var(--ink)] rounded-[24px] border border-[var(--line)] shadow-card p-4 sm:p-5 text-left"
        >
          {/* Widget Header & Preset Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--line)]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                INSTANT BREAK-EVEN ROAS WORKBENCH
              </span>
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'tiktok', label: 'TikTok 6%' },
                  { id: 'shopify', label: 'Shopify 2.9%' },
                  { id: 'etsy', label: 'Etsy 9.5%' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyQuickPreset(p.id)}
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold transition-colors cursor-pointer ${
                    activeQuickPreset === p.id
                      ? 'bg-[#111113] text-white'
                      : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Inputs + Live Result Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
            {/* Selling Price */}
            <div className="sm:col-span-3">
              <label
                htmlFor="hero-quick-price"
                className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1"
              >
                SALE PRICE
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-[var(--ink-3)]">
                  {currencySymbol.trim()}
                </span>
                <input
                  id="hero-quick-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={priceStr}
                  onChange={(e) => setPriceStr(e.target.value)}
                  className="w-full h-11 pl-7 pr-2.5 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm font-bold text-[var(--ink)] tabular-nums focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>
            </div>

            {/* Landed COGS */}
            <div className="sm:col-span-3">
              <label
                htmlFor="hero-quick-cogs"
                className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1"
              >
                LANDED COGS
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-[var(--ink-3)]">
                  {currencySymbol.trim()}
                </span>
                <input
                  id="hero-quick-cogs"
                  type="number"
                  step="0.01"
                  min="0"
                  value={cogsStr}
                  onChange={(e) => setCogsStr(e.target.value)}
                  className="w-full h-11 pl-7 pr-2.5 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm font-bold text-[var(--ink)] tabular-nums focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>
            </div>

            {/* Platform Fee % */}
            <div className="sm:col-span-2">
              <label
                htmlFor="hero-quick-fee"
                className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1"
              >
                FEE %
              </label>
              <div className="relative">
                <input
                  id="hero-quick-fee"
                  type="number"
                  step="0.1"
                  min="0"
                  max="95"
                  value={feePctStr}
                  onChange={(e) => setFeePctStr(e.target.value)}
                  className="w-full h-11 pl-2.5 pr-6 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] font-mono text-sm font-bold text-[var(--ink)] tabular-nums focus:bg-[var(--surface)] focus:outline-none"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--ink-3)]">
                  %
                </span>
              </div>
            </div>

            {/* Live Output Readout */}
            <div
              aria-live="polite"
              className="sm:col-span-4 rounded-[14px] bg-[#111113] text-white px-3.5 py-2 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#8C8A83]">
                  BREAK-EVEN ROAS
                </span>
                <span className="font-mono text-[10px] font-semibold text-[#FFC21A]">
                  {quickMetrics.statusLabel}
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-0.5">
                <span className="font-mono text-2xl font-extrabold text-[#FFC21A] tabular-nums tracking-tight">
                  {quickMetrics.breakEvenRoas ? `${quickMetrics.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                </span>
                <a
                  href={`/break-even-roas-calculator?price=${quickMetrics.price}&cogs=${quickMetrics.cogs}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-white hover:text-[#FFC21A] transition-colors"
                >
                  <span>Full Audit</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Primary & Secondary CTAs */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#suites-catalog"
            onClick={handleScrollToCatalog}
            className="btn-swift-yellow inline-flex items-center justify-center gap-2.5 h-14 px-8 rounded-full font-display font-bold text-base cursor-pointer group"
          >
            <span>Explore All Tools</span>
            <ArrowDown className="w-4 h-4 stroke-[2.5] group-hover:translate-y-0.5 transition-transform" />
          </a>

          <button
            type="button"
            onClick={() => onOpenCommandPalette?.()}
            className="inline-flex items-center justify-center gap-2.5 h-14 px-6 rounded-full bg-[var(--surface)] hover:bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--line)] font-mono text-xs font-semibold uppercase tracking-[0.06em] transition-all cursor-pointer shadow-2xs"
          >
            <Search className="w-3.5 h-3.5 text-[var(--ink-2)]" />
            <span>Press ⌘K to search</span>
          </button>
        </div>

        {/* Mono Trust Row */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
          <span>100% CLIENT-SIDE</span>
          <span>NO SIGNUP</span>
          <span>2026 FEE SCHEDULES</span>
          <span>{TOTAL_TOOLS_COUNT} TOOLS</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MOBILE / TABLET SCROLL-SNAP WIDGET STRIP (xl:hidden)                      */}
      {/* ========================================================================= */}
      <div className="w-full max-w-2xl mx-auto mt-8 flex xl:hidden overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 px-2 pb-2">
        <div className="w-[260px] shrink-0 snap-center bg-[#FFF29C] text-[#14120A] border border-[#E5CE52] rounded-[16px] p-4 text-left">
          <div className="font-mono text-[10px] font-bold uppercase text-[#5C4E08] mb-1">
            WORKBENCH NOTE
          </div>
          <p className="font-handwriting text-lg font-bold leading-snug">
            “Pin your go-to calculators — 100% private in-browser execution.”
          </p>
        </div>

        <div className="w-[260px] shrink-0 snap-center bg-[var(--surface)] border border-[var(--line)] rounded-[16px] p-4 text-left">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display text-xs font-bold text-[var(--ink)]">
              {currentPlatform.name}
            </span>
            <span className="font-mono text-[10px] text-[#12B76A] font-semibold">2026 RATE</span>
          </div>
          <div className="font-mono text-lg font-bold text-[var(--ink)] tabular-nums">
            {currentPlatform.rate}
          </div>
          <div className="text-[11px] text-[var(--ink-3)] mt-0.5">{currentPlatform.notes}</div>
        </div>

        <div className="w-[260px] shrink-0 snap-center bg-[var(--surface)] border border-[var(--line)] rounded-[16px] p-4 text-left">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)] mb-1">
            <span>TikTok Shop Target</span>
            <span className="font-mono text-[#12B76A]">3.80x ROAS</span>
          </div>
          <div className="w-full bg-[var(--surface-2)] h-2 rounded-full overflow-hidden my-1.5">
            <div className="h-full bg-[#12B76A] rounded-full w-[78%]" />
          </div>
          <div className="font-mono text-[10px] text-[var(--ink-2)]">Break-even floor: 1.80x</div>
        </div>
      </div>
    </section>
  );
};
