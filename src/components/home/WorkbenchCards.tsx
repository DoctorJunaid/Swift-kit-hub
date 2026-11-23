import React, { useRef, useState, useEffect } from 'react';
import {
  CategoryDefinition,
  getCategoryPalette,
  countTools,
  countLiveTools,
  recordRecentTool,
  RegistryTool,
  TOTAL_TOOLS_COUNT,
} from '../../lib/tools-registry';
import {
  Bookmark,
  ArrowUpRight,
  ArrowRight,
  LayoutGrid,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { triggerHaptic } from '../mobile/MobilePrimitives';

/* ============================================================================
   1. SHARED PRIMITIVES: <PinButton />, <ArrowButton />, <CategoryPill />
============================================================================ */

export interface PinButtonProps {
  size?: 32 | 28;
  active: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  label: string;
  surface?: 'light' | 'suite';
}

export const PinButton: React.FC<PinButtonProps> = ({
  size = 32,
  active,
  onToggle,
  label,
  surface = 'light',
}) => {
  const dimClass =
    size === 32
      ? 'w-9 h-9 md:w-8 md:h-8'
      : 'w-8 h-8 md:w-7 md:h-7';
  const iconClass = size === 32 ? 'w-4 h-4 md:w-3.5 md:h-3.5' : 'w-3.5 h-3.5 md:w-3 md:h-3';

  if (surface === 'suite') {
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          triggerHaptic(6);
          onToggle(e);
        }}
        className={`relative z-20 ${dimClass} rounded-full flex items-center justify-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6BFF] shrink-0 cursor-pointer ${
          active
            ? 'bg-[#F0EBFC] border border-[#6929EC]/40 text-[#6929EC]'
            : 'bg-white/10 hover:bg-white/20 border border-white/15 text-white/75 hover:text-white'
        }`}
      >
        <Bookmark className={`${iconClass} ${active ? 'fill-[#6929EC] text-[#6929EC]' : ''}`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerHaptic(6);
        onToggle(e);
      }}
      className={`relative z-20 ${dimClass} rounded-full flex items-center justify-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6BFF] shrink-0 cursor-pointer ${
        active
          ? 'bg-[var(--yellow-soft)] border border-[var(--yellow-line)] text-[#D97706]'
          : 'bg-transparent hover:bg-[var(--chip-bg)] group-hover/most:border-[#14120A]/20 group-hover/most:text-[#14120A] border border-[var(--card-border)] text-[var(--ink-3)] hover:text-[var(--ink)]'
      }`}
    >
      <Bookmark className={`${iconClass} ${active ? 'fill-[#6929EC] text-[#6929EC]' : ''}`} />
    </button>
  );
};

export interface ArrowButtonProps {
  size?: 32 | 44;
  variant?: 'chip' | 'glass';
}

export const ArrowButton: React.FC<ArrowButtonProps> = ({
  size = 32,
  variant = 'chip',
}) => {
  if (variant === 'glass') {
    return (
      <span
        aria-hidden="true"
        className="w-10 h-10 rounded-full bg-white/16 group-hover/suite:bg-white text-white group-hover/suite:text-[#110E1B] border border-white/15 flex items-center justify-center transition-all duration-300 ease-[var(--ease-out)] group-hover/suite:rotate-45 shrink-0"
      >
        <ArrowUpRight className="w-4 h-4" />
      </span>
    );
  }

  const sizeClass = size === 44 ? 'w-10 h-10' : 'w-8 h-8';
  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} rounded-full bg-[var(--chip-bg)] group-hover/most:bg-[var(--ink)] text-[var(--ink)] group-hover/most:text-[var(--bg)] flex items-center justify-center transition-all duration-280 ease-[var(--ease-out)] group-hover/most:rotate-45 group-hover/most:translate-x-0.5 group-hover/most:-translate-y-0.5 shrink-0`}
    >
      <ArrowUpRight className="w-3.5 h-3.5" />
    </span>
  );
};

/* ============================================================================
   2. FAMILY C: <CategoryPill /> & <FilterBar /> (NON-OVERLAPPING STICKY BAR)
============================================================================ */

export interface CategoryPillProps {
  category: CategoryDefinition | 'all';
  count: number;
  active: boolean;
  onSelect: () => void;
  pillId?: string;
}

export const CategoryPill: React.FC<CategoryPillProps> = ({
  category,
  count,
  active,
  onSelect,
  pillId,
}) => {
  const isAll = category === 'all';
  const palette = isAll ? null : getCategoryPalette(category.id);
  const label = isAll ? 'All Suites' : palette!.shortName;

  return (
    <button
      id={pillId}
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => {
        triggerHaptic(5);
        onSelect();
      }}
      className={`shrink-0 min-h-[40px] h-10 px-4 rounded-[var(--r-pill)] inline-flex items-center gap-2 text-[13px] font-semibold leading-none transition-all duration-200 snap-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6BFF] cursor-pointer ${
        active
          ? 'bg-[var(--ink)] text-[var(--bg)] border border-[var(--ink)] shadow-xs'
          : 'bg-[var(--card-bg)] text-[var(--ink)] hover:border-[var(--card-border-hover)] border border-[var(--card-border)]'
      }`}
    >
      {isAll && (
        <LayoutGrid className="w-3.5 h-3.5 opacity-80 shrink-0" />
      )}
      <span className="whitespace-nowrap">{label}</span>
      <span
        className={`h-[22px] min-w-[22px] px-1.5 rounded-[var(--r-pill)] inline-flex items-center justify-center font-mono text-[11px] font-medium leading-none tracking-[0.06em] tabular-nums ${
          active
            ? 'bg-white/20 text-white dark:bg-black/25 dark:text-[var(--bg)]'
            : 'bg-[var(--chip-bg)] text-[var(--ink-2)]'
        }`}
      >
        {count}
      </span>
    </button>
  );
};

export interface FilterBarProps {
  categories: CategoryDefinition[];
  value: string;
  onChange: (categoryId: string) => void;
  onOpenSearch?: () => void;
  onOpenCategorySheet?: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  categories,
  value,
  onChange,
  onOpenCategorySheet,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
      },
      { threshold: 1, rootMargin: '-57px 0px 0px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Auto-center active pill horizontally inside scrollRef without scrolling the page vertically
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || typeof document === 'undefined') return;
    const activeEl = container.querySelector(`[data-pill-id="${value}"]`) as HTMLElement | null;
    if (activeEl) {
      const targetLeft = Math.max(
        0,
        activeEl.offsetLeft - container.clientWidth / 2 + activeEl.offsetWidth / 2
      );
      container.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [value]);

  const scrollByAmount = (delta: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const allIds = ['all', ...categories.map((c) => c.id)];
    const idx = allIds.indexOf(value);
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % allIds.length
        : (idx - 1 + allIds.length) % allIds.length;
    onChange(allIds[nextIdx]);
  };

  return (
    <>
      {/* Sentinel for IntersectionObserver sticky hairline detection */}
      <div ref={sentinelRef} className="h-px w-full pointer-events-none" aria-hidden="true" />

      <div
        className={`sticky top-14 md:top-[60px] z-30 min-h-[60px] py-2 -mx-4 px-4 sm:-mx-8 sm:px-8 flex items-center bg-[var(--bg)] transition-shadow duration-200 mb-6 ${
          isStuck ? 'border-b border-[var(--card-border)] shadow-xs' : ''
        }`}
      >
        <div className="w-full flex items-center gap-2">
          {/* Desktop scroll left button (hidden on touch/mobile) */}
          <button
            type="button"
            onClick={() => scrollByAmount(-260)}
            aria-label="Scroll categories left"
            className="hidden lg:inline-flex w-9 h-9 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-[#F3EEFF] hover:border-[#6929EC]/40 hover:text-[#6929EC] items-center justify-center text-[var(--ink-2)] shrink-0 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* 11 Category Pills (All Suites 72 + 10 Categories) */}
          <div
            ref={scrollRef}
            role="tablist"
            aria-label="Tool Suites Filter"
            onKeyDown={handleKeyDown}
            className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 px-0.5 mask-fade-edges"
          >
            <div data-pill-id="all" className="shrink-0 snap-start">
              <CategoryPill
                category="all"
                count={TOTAL_TOOLS_COUNT}
                active={value === 'all'}
                onSelect={() => onChange('all')}
              />
            </div>
            {categories.map((cat) => (
              <div key={cat.id} data-pill-id={cat.id} className="shrink-0 snap-start">
                <CategoryPill
                  category={cat}
                  count={countTools(cat.id)}
                  active={value === cat.id}
                  onSelect={() => onChange(value === cat.id ? 'all' : cat.id)}
                />
              </div>
            ))}
          </div>

          {/* Desktop scroll right button (hidden on touch/mobile) */}
          <button
            type="button"
            onClick={() => scrollByAmount(260)}
            aria-label="Scroll categories right"
            className="hidden lg:inline-flex w-9 h-9 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-[#F3EEFF] hover:border-[#6929EC]/40 hover:text-[#6929EC] items-center justify-center text-[var(--ink-2)] shrink-0 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Mobile/Tablet One-Handed "All Suites" Bottom Sheet Button (44x44px target) */}
          {onOpenCategorySheet && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(6);
                onOpenCategorySheet();
              }}
              aria-label="Browse all calculators in sheet"
              className="lg:hidden min-w-[44px] min-h-[44px] px-3 rounded-full bg-[#110C1D] text-white inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-semibold shrink-0 cursor-pointer hover:bg-[#6929EC] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Calculators</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};

/* ============================================================================
   3. FAMILY A: <MostUsedCard /> (FIXED 184PX HEIGHT, COMPACT & SCANNABLE)
============================================================================ */

export interface MostUsedCardProps {
  tool: RegistryTool;
  rank: number;
  pinned: boolean;
  onTogglePin: (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => void;
}

export const MostUsedCard: React.FC<MostUsedCardProps> = ({
  tool,
  rank,
  pinned,
  onTogglePin,
}) => {
  const isLive = tool.status === 'live';
  const rankFormatted = String(rank).padStart(2, '0');

  // Friendly pastel palette matching tablet card design
  const PASTEL_CYCLE = [
    { hoverBg: 'hover:bg-[#FEFCE8]', hoverBorder: 'hover:border-[#FDE047]', tag: 'bg-[#FEF9C3] text-[#854D0E] border-[#FEF08A]' },
    { hoverBg: 'hover:bg-[#FFF7ED]', hoverBorder: 'hover:border-[#FDBA74]', tag: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]' },
    { hoverBg: 'hover:bg-[#FFF1F2]', hoverBorder: 'hover:border-[#FDA4AF]', tag: 'bg-[#FFE4E6] text-[#9F1239] border-[#FECDD3]' },
    { hoverBg: 'hover:bg-[#F0F9FF]', hoverBorder: 'hover:border-[#7DD3FC]', tag: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]' },
    { hoverBg: 'hover:bg-[#F5F3FF]', hoverBorder: 'hover:border-[#C4B5FD]', tag: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]' },
    { hoverBg: 'hover:bg-[#F0FDF4]', hoverBorder: 'hover:border-[#86EFAC]', tag: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]' },
  ];
  const p = PASTEL_CYCLE[(rank - 1) % PASTEL_CYCLE.length];

  return (
    <article
      className={`group/most relative min-h-[188px] p-5 rounded-[22px] bg-white ${p.hoverBg} border border-slate-200/90 ${p.hoverBorder} shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between overflow-hidden`}
    >
      {/* Row 1: Rank Number Left | Friendly Tag Pill + Pin Right */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="font-display font-extrabold text-[32px] sm:text-[36px] leading-none tracking-[-0.04em] tabular-nums text-slate-800">
            {rankFormatted}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`h-6 px-2.5 rounded-full inline-flex items-center font-mono text-[10px] font-bold leading-none uppercase tracking-[0.06em] border ${p.tag}`}>
            {tool.shortTag}
          </span>

          <PinButton
            size={32}
            active={pinned}
            label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
            onToggle={(e) => onTogglePin(e, tool.id)}
            surface="light"
          />
        </div>
      </div>

      {/* Row 2: Title */}
      <div className="mt-auto pt-2">
        <h3 className="font-display font-bold text-[17px] lg:text-[19px] leading-[1.25] tracking-[-0.02em] text-slate-900 line-clamp-2 [text-wrap:balance]">
          {isLive ? (
            <a
              href={tool.path}
              onClick={() => recordRecentTool(tool.id)}
              className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none text-inherit hover:underline"
            >
              {tool.name}
            </a>
          ) : (
            <span className="text-inherit select-none cursor-default">{tool.name}</span>
          )}
        </h3>
      </div>

      {/* Hairline Divider + Row 3: Formula Chip + Arrow Button */}
      <div>
        <div className="h-px w-full bg-slate-100 my-2.5" />
        <div className="flex items-center justify-between gap-2.5">
          <code className="flex-1 min-w-0 line-clamp-1 lg:truncate min-h-[28px] px-2.5 py-1 rounded-full bg-slate-100/90 border border-slate-200/60 inline-flex items-center font-mono text-[11px] font-medium leading-[1.3] text-slate-600 tabular-nums">
            {isLive ? tool.formula : 'Specification In Dev'}
          </code>
          {isLive ? (
            <ArrowButton size={32} variant="chip" />
          ) : (
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-slate-100 text-slate-400">
              Soon
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

/* ============================================================================
   4. FAMILY B: <ToolRow /> & <SuiteCard /> (STRICT <=380PX / <=340PX BENTO)
============================================================================ */

export interface ToolRowProps {
  tool: RegistryTool;
  pinned: boolean;
  onTogglePin: (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => void;
}

export const ToolRow: React.FC<ToolRowProps> = ({ tool, pinned, onTogglePin }) => {
  const isLive = tool.status === 'live';

  if (!isLive) {
    return (
      <div
        aria-disabled="true"
        className="relative z-20 min-h-[42px] md:min-h-[38px] md:h-[38px] px-3.5 rounded-[var(--r-row)] bg-white/[0.05] border border-white/[0.06] flex items-center justify-between gap-2 opacity-65 select-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-sans text-[14px] md:text-[13px] font-medium leading-[1.2] text-white truncate">
            {tool.name}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold uppercase tracking-[0.06em] bg-white/10 text-white/80">
            SOON
          </span>
          <PinButton
            size={28}
            active={pinned}
            label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
            onToggle={(e) => onTogglePin(e, tool.id)}
            surface="suite"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="group/row relative z-20 min-h-[42px] md:min-h-[38px] md:h-[38px] px-3.5 rounded-[var(--r-row)] bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.08] hover:border-white/[0.24] flex items-center justify-between gap-2 transition-all duration-200">
      <a
        href={tool.path}
        onClick={() => recordRecentTool(tool.id)}
        className="flex items-center gap-2 min-w-0 flex-1 after:absolute after:inset-0 after:z-10 focus-visible:outline-none"
      >
        <span className="font-sans text-[14px] md:text-[13px] font-medium leading-[1.2] text-white truncate">
          {tool.name}
        </span>
      </a>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold uppercase tracking-[0.06em] bg-[rgba(18,183,106,0.22)] text-[#7CF2B6]">
          LIVE
        </span>
        <PinButton
          size={28}
          active={pinned}
          label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
          onToggle={(e) => onTogglePin(e, tool.id)}
          surface="suite"
        />
        <ArrowRight className="w-3.5 h-3.5 text-white/75 transition-transform duration-200 group-hover/row:translate-x-[3px] group-hover/row:text-white pointer-events-none" />
      </div>
    </div>
  );
};

/* --- COMPACT 88PX / 100PX CLAY-3D CATEGORY ARTWORK (NEVER OVERLAPS TEXT) --- */
const SuiteClayArtwork: React.FC<{
  categoryId: string;
  accentColor: string;
  currencySymbol: string;
  featured: boolean;
}> = ({ categoryId, accentColor, currencySymbol, featured }) => {
  const id = categoryId.toLowerCase();
  const cleanSymbol = currencySymbol.trim() || '$';
  const sizeClass = featured ? 'w-[88px] h-[68px]' : 'w-[78px] h-[62px]';

  // 1. Marketing & Ads: Rising 3D bars + Gold Coin
  if (id.includes('marketing')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="46" ry="8" fill="rgba(0,0,0,0.35)" />
        <rect x="20" y="52" width="16" height="32" rx="4" fill="rgba(255,255,255,0.45)" />
        <rect x="42" y="36" width="16" height="48" rx="4" fill="rgba(255,255,255,0.75)" />
        <rect x="64" y="18" width="16" height="66" rx="4" fill="#FFFFFF" />
        <path d="M22 46 Q52 24 84 12" stroke="#12B76A" strokeWidth="4" strokeLinecap="round" />
        <circle cx="92" cy="34" r="15" fill={accentColor} stroke="#FEF08A" strokeWidth="1.5" />
        <text
          x="92"
          y="39"
          textAnchor="middle"
          fill="#14120A"
          fontSize={cleanSymbol.length > 1 ? '10' : '13'}
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
        >
          {cleanSymbol}
        </text>
      </svg>
    );
  }

  // 2. E-Commerce & Shopify: Isometric Order Box + Currency Coin
  if (id.includes('ecommerce') || id.includes('shopify')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="46" ry="8" fill="rgba(0,0,0,0.32)" />
        <path d="M56 14 L92 32 L56 50 L20 32 Z" fill="#FFFFFF" />
        <path d="M20 32 L56 50 L56 82 L20 64 Z" fill="#FFE4E6" />
        <path d="M92 32 L56 50 L56 82 L92 64 Z" fill="#FECDD3" />
        <path d="M38 23 L74 41 L74 73" stroke="#FFC21A" strokeWidth="5" strokeLinecap="round" />
        <circle cx="92" cy="62" r="14" fill="#FFC21A" stroke="#FEF08A" strokeWidth="1.5" />
        <text
          x="92"
          y="67"
          textAnchor="middle"
          fill="#14120A"
          fontSize={cleanSymbol.length > 1 ? '9' : '12'}
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
        >
          {cleanSymbol}
        </text>
      </svg>
    );
  }

  // 3. PDF & Documents: Layered Document + Red PDF Seal
  if (id.includes('pdf')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
        <rect x="34" y="12" width="48" height="62" rx="6" fill="rgba(255,255,255,0.35)" transform="rotate(-6 34 12)" />
        <rect x="40" y="14" width="50" height="64" rx="6" fill="#FFFFFF" />
        <line x1="50" y1="28" x2="78" y2="28" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="38" x2="80" y2="38" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="50" y1="48" x2="70" y2="48" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="20" y="54" width="38" height="20" rx="5" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1" />
        <text x="39" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          PDF
        </text>
      </svg>
    );
  }

  // 4. SEO & Web Auditing: Search Radar + Signal Pin
  if (id.includes('seo')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
        <circle cx="54" cy="46" r="26" fill="rgba(255,255,255,0.16)" stroke="#BAE6FD" strokeWidth="2" />
        <circle cx="54" cy="46" r="14" fill="rgba(255,255,255,0.28)" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="54" cy="46" r="5" fill="#FFC21A" />
        <circle cx="84" cy="28" r="11" fill="#111113" stroke="#12B76A" strokeWidth="2" />
        <circle cx="84" cy="28" r="4" fill="#12B76A" />
      </svg>
    );
  }

  // 5. Social Media: Puffy Heart + Metric Pill (checked before 'media' to match 'social-media')
  if (id.includes('social')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
        <path
          d="M54 72 C28 54 18 38 18 24 C18 14 26 6 36 6 C44 6 50 10 54 17 C58 10 64 6 72 6 C82 6 90 14 90 24 C90 38 80 54 54 72 Z"
          fill="#FFFFFF"
        />
        <rect x="56" y="52" width="48" height="20" rx="10" fill="#111113" stroke="#FED7AA" strokeWidth="1.5" />
        <text x="80" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          +4.8x
        </text>
      </svg>
    );
  }

  // 6. Image & Media: 3D Camera Lens + Snapshot
  if (id.includes('image') || id.includes('media')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
        <rect x="24" y="24" width="64" height="48" rx="12" fill="rgba(255,255,255,0.92)" />
        <circle cx="56" cy="48" r="15" fill="#3B0764" stroke="#E9D5FF" strokeWidth="2.5" />
        <circle cx="56" cy="48" r="6" fill="#38BDF8" />
        <circle cx="76" cy="34" r="3.5" fill="#FFC21A" />
      </svg>
    );
  }

  // 7. Developer Utilities: Terminal Window
  if (id.includes('developer')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="44" ry="7" fill="rgba(0,0,0,0.45)" />
        <rect x="20" y="18" width="76" height="56" rx="10" fill="#020617" stroke="#5EEAD4" strokeWidth="1.5" />
        <circle cx="32" cy="28" r="2.5" fill="#EF4444" />
        <circle cx="40" cy="28" r="2.5" fill="#FFC21A" />
        <circle cx="48" cy="28" r="2.5" fill="#12B76A" />
        <text x="58" y="56" textAnchor="middle" fill="#5EEAD4" fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          &lt;/&gt;
        </text>
      </svg>
    );
  }

  // 8. Everyday Calculators: Tactile Keypad
  if (id.includes('everyday')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
        <rect x="30" y="14" width="56" height="64" rx="10" fill="#FFFFFF" />
        <rect x="38" y="22" width="40" height="14" rx="4" fill="#042F2E" />
        <circle cx="44" cy="48" r="4.5" fill="#0D9488" />
        <circle cx="58" cy="48" r="4.5" fill="#0D9488" />
        <circle cx="72" cy="48" r="4.5" fill="#FFC21A" />
        <circle cx="44" cy="62" r="4.5" fill="#0D9488" />
        <circle cx="58" cy="62" r="4.5" fill="#0D9488" />
        <circle cx="72" cy="62" r="4.5" fill="#111113" />
      </svg>
    );
  }

  // 9. Text & Writing: Editorial Serif Monogram
  if (id.includes('text') || id.includes('writing')) {
    return (
      <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
        <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
        <rect x="28" y="16" width="60" height="60" rx="14" fill="rgba(255,255,255,0.16)" stroke="#FEF08A" strokeWidth="1.5" />
        <text x="58" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="38" fontWeight="700" fontFamily="Instrument Serif, serif" fontStyle="italic">
          Aa
        </text>
      </svg>
    );
  }

  // 10. Generators & Converters: Isometric Cube
  return (
    <svg viewBox="0 0 120 100" fill="none" className={`${sizeClass} shrink-0 overflow-visible drop-shadow-xl`}>
      <ellipse cx="60" cy="90" rx="42" ry="7" fill="rgba(0,0,0,0.32)" />
      <path d="M60 14 L94 31 L60 48 L26 31 Z" fill="#FEF08A" />
      <path d="M26 31 L60 48 L60 80 L26 63 Z" fill="#FFFFFF" fillOpacity="0.9" />
      <path d="M94 31 L60 48 L60 80 L94 63 Z" fill="#D9F99D" fillOpacity="0.75" />
    </svg>
  );
};

export interface SuiteCardProps {
  category: CategoryDefinition;
  tools: RegistryTool[];
  pinnedIds: string[];
  onTogglePin: (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => void;
  currencySymbol?: string;
}

export const SuiteCard: React.FC<SuiteCardProps> = ({
  category,
  tools,
  pinnedIds,
  onTogglePin,
  currencySymbol = '$',
}) => {
  const theme = getCategoryPalette(category.id);
  const totalInSuite = countTools(category.id);
  const liveInSuite = countLiveTools(category.id);
  const isFeatured = theme.featured;

  // Responsive column spans with natural content-hugging height + equal grid row stretch (never clips footer buttons)
  const heightAndSpanClass = isFeatured
    ? 'md:col-span-6 xl:col-span-6 h-full'
    : 'md:col-span-6 xl:col-span-4 h-full';

  // Use concise category shortName so the title never truncates with an ellipsis
  const displayTitle = theme.shortName;

  return (
    <article
      style={{
        background: `linear-gradient(145deg, ${theme.from} 0%, ${theme.to} 100%)`,
        color: theme.ink,
      }}
      className={`group/suite relative rounded-[var(--r-card)] p-6 sm:p-7 overflow-hidden workbench-card-grain transition-all duration-300 ease-[var(--ease-out)] shadow-[var(--shadow-rest)] hover:shadow-[var(--shadow-hover)] flex flex-col justify-between gap-5 ${heightAndSpanClass}`}
    >
      {/* Top Radial Highlight Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 0% 0%, rgba(255,255,255,0.14) 0%, transparent 60%)',
        }}
      />

      {/* 1. HEADER ROW (24px): Eyebrow Pill Left + Live Count Badge Right */}
      <div className="relative z-10 flex items-center justify-between gap-2 h-6 shrink-0">
        <span
          style={{ color: theme.ink }}
          className="h-6 px-2.5 rounded-[var(--r-pill)] bg-white/[0.14] inline-flex items-center font-mono text-[11px] font-semibold leading-none uppercase tracking-[0.06em]"
        >
          {theme.eyebrow}
        </span>

        {liveInSuite > 0 ? (
          <span className="h-6 px-2.5 rounded-[var(--r-pill)] bg-[rgba(18,183,106,0.22)] text-[#7CF2B6] inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold leading-none uppercase tracking-[0.06em]">
            <span className="tabular-nums">{liveInSuite} LIVE</span>
          </span>
        ) : (
          <span className="h-6 px-2.5 rounded-[var(--r-pill)] bg-black/20 text-white/80 inline-flex items-center font-mono text-[11px] font-medium leading-none uppercase tracking-[0.06em] tabular-nums">
            {totalInSuite} TOOLS
          </span>
        )}
      </div>

      {/* 2. TITLE + DESCRIPTION (Left 72%) + CLAY-3D ILLUSTRATION (Right, Never Overlaps Text) */}
      <div className="relative z-10 flex items-center justify-between gap-3 shrink-0">
        <div className="w-full sm:w-[72%] min-w-0">
          <h3 className="font-display font-bold text-[22px] sm:text-[26px] leading-[1.08] tracking-[-0.025em] text-white">
            <a
              href={category.path}
              className="after:absolute after:inset-0 after:z-0 focus-visible:outline-none hover:underline decoration-white/40"
            >
              {displayTitle}
            </a>
          </h3>
          <p className="font-sans text-[14px] leading-[1.45] text-white/80 line-clamp-2 mt-1.5">
            {category.description}
          </p>
        </div>

        <div className="hidden sm:flex items-center justify-end shrink-0 transition-transform duration-500 ease-[var(--ease-out)] group-hover/suite:-translate-y-1.5 group-hover/suite:rotate-3 group-hover/suite:scale-[1.04]">
          <SuiteClayArtwork
            categoryId={category.id}
            accentColor={theme.accent}
            currencySymbol={currencySymbol}
            featured={isFeatured}
          />
        </div>
      </div>

      {/* 3. TOP TOOLS LIST CONTAINER */}
      <div className="relative z-20 flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-white/70">
            TOP TOOLS
          </span>
          <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-white/75 tabular-nums">
            {tools.length} of {totalInSuite}
          </span>
        </div>

        <div className="rounded-[var(--r-inner)] bg-black/[0.18] border border-white/[0.10] p-2 flex flex-col gap-1.5">
          {tools.map((tool) => (
            <ToolRow
              key={tool.id}
              tool={tool}
              pinned={pinnedIds.includes(tool.id)}
              onTogglePin={onTogglePin}
            />
          ))}
        </div>
      </div>

      {/* 4. FOOTER ROW (44px): White Pill CTA + Circular Glass Arrow Button */}
      <div className="relative z-20 flex items-center justify-between gap-3 pt-1 mt-auto shrink-0">
        <a
          href={category.path}
          className="min-h-[44px] px-5 rounded-[var(--r-pill)] bg-white hover:bg-[#F3EEFF] text-[#0E0E10] hover:text-[#6929EC] inline-flex items-center gap-2 font-sans text-[14px] font-semibold leading-none transition-colors duration-200 shadow-xs"
        >
          <span>Explore All {totalInSuite} Tools</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <a
          href={category.path}
          aria-label={`Open ${category.name}`}
          className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-full"
        >
          <ArrowButton size={44} variant="glass" />
        </a>
      </div>
    </article>
  );
};
