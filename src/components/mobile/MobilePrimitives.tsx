import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import {
  Home,
  LayoutGrid,
  Search,
  Bookmark,
  Receipt,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  X,
  ChevronUp,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryDefinition,
  getCategoryPalette,
  countTools,
  ALL_REGISTRY_TOOLS,
  RegistryTool,
  recordRecentTool,
} from '../../lib/tools-registry';

/* ============================================================================
   0. SUBTLE HAPTIC FEEDBACK HELPER (FEATURE-DETECTED)
============================================================================ */
export function triggerHaptic(durationMs = 6): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}

/* ============================================================================
   1. <BottomSheet /> — DRAG-TO-DISMISS, ESC + BACK BUTTON, FOCUS LOCK
============================================================================ */
export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) => {
  // Lock body scroll and support Escape + Android Back Button (popstate)
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Sheet Surface */}
          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.5 }}
            onDragEnd={handleDragEnd}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 w-full md:max-w-[540px] max-h-[85dvh] rounded-t-[24px] md:rounded-[24px] bg-[var(--surface)] text-[var(--ink)] border-t md:border border-[var(--card-border)] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0 cursor-grab active:cursor-grabbing">
              <span className="w-10 h-1.5 rounded-full bg-[var(--ink-3)]/35" />
            </div>

            {/* Header */}
            <div className="px-5 pt-2 pb-3.5 border-b border-[var(--card-border)] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="font-display font-bold text-lg text-[var(--ink)] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)] mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sheet"
                className="w-11 h-11 rounded-full bg-[var(--chip-bg)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
              {children}
            </div>

            {/* Optional Sticky Footer */}
            {footer && (
              <div className="px-5 pt-3 pb-safe-bar border-t border-[var(--card-border)] bg-[var(--surface)] shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/* ============================================================================
   2. <CategoryBottomSheet /> — 10 SUITES GRID OR SINGLE SUITE TOOL LIST
============================================================================ */
export interface CategoryBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategoryId: string | null;
  onSelectCategoryId: (categoryId: string | null) => void;
  pinnedIds: string[];
  onTogglePin: (e: React.MouseEvent, toolId: string) => void;
}

export const CategoryBottomSheet: React.FC<CategoryBottomSheetProps> = ({
  isOpen,
  onClose,
  selectedCategoryId,
  onSelectCategoryId,
  pinnedIds,
  onTogglePin,
}) => {
  const activeCategory: CategoryDefinition | undefined = selectedCategoryId
    ? CATEGORIES.find((c) => c.id === selectedCategoryId || c.slug === selectedCategoryId)
    : undefined;

  const activeTools: RegistryTool[] = activeCategory
    ? ALL_REGISTRY_TOOLS.filter((t) => t.categoryId === activeCategory.id)
    : [];

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={activeCategory ? getCategoryPalette(activeCategory.id).shortName : 'All 10 Tool Suites'}
      subtitle={
        activeCategory
          ? `${activeTools.length} tools in suite`
          : 'Tap a suite to browse tools or jump directly'
      }
      footer={
        activeCategory ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectCategoryId(null)}
              className="h-12 px-4 rounded-full bg-[var(--chip-bg)] text-[var(--ink)] font-mono text-xs font-semibold uppercase tracking-[0.06em] shrink-0 cursor-pointer"
            >
              ← All Suites
            </button>
            <a
              href={activeCategory.path}
              onClick={onClose}
              className="flex-1 h-12 px-5 rounded-full bg-[#FFC21A] text-[#14120A] font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 shadow-xs"
            >
              <span>Open Suite Page</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <a
            href="/tools"
            onClick={onClose}
            className="w-full h-12 px-5 rounded-full bg-[#111113] text-[#FFC21A] font-display font-bold text-[15px] inline-flex items-center justify-center gap-2"
          >
            <span>Open Full 72-Tool Directory</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        )
      }
    >
      {activeCategory ? (
        <div className="space-y-2">
          {activeTools.map((tool) => {
            const isPinned = pinnedIds.includes(tool.id);
            const isLive = tool.status === 'live';
            return (
              <div
                key={tool.id}
                className="relative min-h-[56px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] hover:bg-[#FFC21A] border border-[var(--card-border)] flex items-center justify-between gap-3 transition-colors group"
              >
                {isLive ? (
                  <a
                    href={tool.path}
                    onClick={() => {
                      recordRecentTool(tool.id);
                      onClose();
                    }}
                    className="min-w-0 flex-1 after:absolute after:inset-0 after:z-10"
                  >
                    <div className="font-display font-bold text-[15px] text-[var(--ink)] group-hover:text-[#14120A] truncate">
                      {tool.name}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--ink-2)] group-hover:text-[#14120A]/80 truncate mt-0.5">
                      {tool.formula}
                    </div>
                  </a>
                ) : (
                  <div className="min-w-0 flex-1 select-none cursor-default">
                    <div className="font-display font-bold text-[15px] text-[var(--ink-2)] truncate flex items-center gap-2">
                      <span>{tool.name}</span>
                      <span className="font-mono text-[9px] px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/10 text-[var(--ink-3)] uppercase">Soon</span>
                    </div>
                    <div className="font-mono text-[11px] text-[var(--ink-3)] truncate mt-0.5">
                      Specification In Development
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerHaptic(6);
                      onTogglePin(e, tool.id);
                    }}
                    className={`relative z-20 w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isPinned
                        ? 'text-[#D97706] group-hover:text-[#14120A]'
                        : 'text-[var(--ink-3)] group-hover:text-[#14120A]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
                  </button>
                  <ChevronRight className="w-4 h-4 text-[var(--ink-3)] group-hover:text-[#14120A]" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {CATEGORIES.map((cat) => {
            const pal = getCategoryPalette(cat.id);
            const total = countTools(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  triggerHaptic(6);
                  onSelectCategoryId(cat.id);
                }}
                style={{
                  background: `linear-gradient(145deg, ${pal.from} 0%, ${pal.to} 100%)`,
                }}
                className="touch-press text-left p-3.5 rounded-[16px] text-white min-h-[96px] flex flex-col justify-between shadow-xs cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/75 truncate">
                    {total} TOOLS
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0" />
                </div>
                <div className="font-display font-bold text-[15px] leading-tight text-white line-clamp-2 mt-2">
                  {pal.shortName}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
};

/* ============================================================================
   3. <BottomTabBar /> — FIXED PHONE THUMB-ZONE NAVIGATION (5 ITEMS)
============================================================================ */
export interface BottomTabBarProps {
  currentPath: string;
  pinnedCount: number;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
  onOpenPinned: () => void;
  hidden?: boolean;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  currentPath,
  pinnedCount,
  onOpenCategories,
  onOpenSearch,
  onOpenPinned,
  hidden = false,
}) => {
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Hide bottom tab bar when virtual keyboard opens on mobile
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vp = window.visualViewport;
    const handleResize = () => {
      setKeyboardOpen(vp.height < window.innerHeight * 0.76);
    };
    vp.addEventListener('resize', handleResize);
    return () => vp.removeEventListener('resize', handleResize);
  }, []);

  if (hidden || keyboardOpen) return null;

  const isHome = currentPath === '/' || currentPath === '';
  const isFees = currentPath === '/compare-platform-fees';
  const isTools = currentPath === '/tools' || currentPath.startsWith('/category/');

  return (
    <nav
      role="navigation"
      aria-label="Mobile Primary Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#111113]/95 backdrop-blur-md border-t border-white/10 text-[#F3F2EE] px-2 pt-1.5 pb-safe-bar"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {/* 1. Home */}
        <a
          href="/"
          aria-current={isHome ? 'page' : undefined}
          className={`touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            isHome ? 'text-[#FFC21A]' : 'text-[#F3F2EE]/70 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="font-mono text-[11px] font-medium leading-none">Home</span>
        </a>

        {/* 2. Tools (Opens Category Sheet) */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            onOpenCategories();
          }}
          className={`touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            isTools ? 'text-[#FFC21A]' : 'text-[#F3F2EE]/70 hover:text-white'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="font-mono text-[11px] font-medium leading-none">Suites</span>
        </button>

        {/* 3. Raised Center Search Button */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              onOpenSearch();
            }}
            aria-label="Search all 74 tools"
            className="touch-press -mt-3 w-12 h-12 rounded-full bg-[#FFC21A] text-[#14120A] shadow-[0_6px_20px_rgba(255,194,26,0.38)] flex flex-col items-center justify-center cursor-pointer border-2 border-[#111113]"
          >
            <Search className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* 4. Pinned */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            onOpenPinned();
          }}
          className="touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[#F3F2EE]/70 hover:text-white transition-colors cursor-pointer"
        >
          <div className="relative">
            <Bookmark className="w-5 h-5" />
            {pinnedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FFC21A] text-[#14120A] font-mono text-[10px] font-bold flex items-center justify-center">
                {pinnedCount}
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] font-medium leading-none">Pinned</span>
        </button>

        {/* 5. Fees */}
        <a
          href="/compare-platform-fees"
          aria-current={isFees ? 'page' : undefined}
          className={`touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            isFees ? 'text-[#FFC21A]' : 'text-[#F3F2EE]/70 hover:text-white'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="font-mono text-[11px] font-medium leading-none">Fees</span>
        </a>
      </div>
    </nav>
  );
};

/* ============================================================================
   4. <SegmentedControl /> — SLIDING THUMB SEGMENTED TABS (40PX+ TOUCH HEIGHT)
============================================================================ */
export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = false,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`grid sm:inline-flex p-1 rounded-[12px] bg-[var(--surface-2)] border border-[var(--card-border)] gap-1 ${
        fullWidth ? 'w-full' : 'w-full sm:w-auto'
      }`}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              triggerHaptic(5);
              onChange(opt.id);
            }}
            className={`min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-[9px] font-mono text-[11px] sm:text-xs font-semibold leading-none flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`tabular-nums text-[11px] ${
                  active ? 'text-[#FFC21A]' : 'text-[var(--ink-3)]'
                }`}
              >
                ({opt.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
   5. <SnapRail /> — HORIZONTAL MOMENTUM SNAP RAIL WITH PROGRESS DOTS
============================================================================ */
export interface SnapRailProps {
  ariaLabel: string;
  itemCount: number;
  children: React.ReactNode;
  className?: string;
  showDots?: boolean;
}

export const SnapRail: React.FC<SnapRailProps> = ({
  ariaLabel,
  itemCount,
  children,
  className = '',
  showDots = true,
}) => {
  const railRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const handleScroll = () => {
    const el = railRef.current;
    if (!el || el.children.length === 0) return;
    const firstChild = el.children[0] as HTMLElement;
    const cardWidth = firstChild.offsetWidth + 12;
    if (cardWidth > 0) {
      const idx = Math.round(el.scrollLeft / cardWidth);
      setActiveIdx(Math.max(0, Math.min(itemCount - 1, idx)));
    }
  };

  const scrollToIndex = (idx: number) => {
    const el = railRef.current;
    if (!el || !el.children[idx]) return;
    const target = el.children[idx] as HTMLElement;
    el.scrollTo({ left: target.offsetLeft - 16, behavior: 'smooth' });
  };

  return (
    <div>
      <div
        ref={railRef}
        role="region"
        aria-label={ariaLabel}
        onScroll={handleScroll}
        className={`flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 -mx-4 px-4 pb-2 ${className}`}
      >
        {children}
      </div>

      {showDots && itemCount > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2.5" aria-hidden="true">
          {Array.from({ length: itemCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              onClick={() => scrollToIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                i === activeIdx ? 'w-5 bg-[#111113] dark:bg-[#FFC21A]' : 'w-1.5 bg-[var(--ink-3)]/35'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   6. <MiniSuiteTile /> — COMPACT 2-COL MOBILE SUITE TILE (OPENS SHEET)
============================================================================ */
export interface MiniSuiteTileProps {
  category: CategoryDefinition;
  onOpenSheet: (categoryId: string) => void;
}

export const MiniSuiteTile: React.FC<MiniSuiteTileProps> = ({ category, onOpenSheet }) => {
  const theme = getCategoryPalette(category.id);
  const totalTools = countTools(category.id);

  return (
    <button
      type="button"
      onClick={() => {
        triggerHaptic(6);
        onOpenSheet(category.id);
      }}
      style={{
        background: `linear-gradient(145deg, ${theme.from} 0%, ${theme.to} 100%)`,
        color: theme.ink,
      }}
      className="touch-press relative min-h-[148px] p-4 rounded-[20px] text-left flex flex-col justify-between overflow-hidden workbench-card-grain shadow-xs cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 rounded-full bg-white/15 text-white truncate">
          {totalTools} Tools
        </span>
        <span className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      <div className="mt-3">
        <h3 className="font-display font-bold text-[17px] leading-[1.18] tracking-[-0.02em] text-white line-clamp-2">
          {theme.shortName}
        </h3>
        <p className="font-mono text-[11px] text-white/75 mt-1 truncate">
          Tap to view suite →
        </p>
      </div>
    </button>
  );
};

/* ============================================================================
   7. <CompactListRow /> — 72PX SCANNABLE RANKED ROW FOR MOBILE MOST-USED
============================================================================ */
export interface CompactListRowProps {
  tool: RegistryTool;
  rank: number;
  pinned: boolean;
  onTogglePin: (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => void;
}

export const CompactListRow: React.FC<CompactListRowProps> = ({
  tool,
  rank,
  pinned,
  onTogglePin,
}) => {
  const rankFormatted = String(rank).padStart(2, '0');
  const isLive = tool.status === 'live';

  return (
    <div className="touch-press group relative min-h-[74px] px-4 py-3 rounded-[16px] bg-[var(--card-bg)] hover:bg-[#FFC21A] active:bg-[#FFC21A] border border-[var(--card-border)] flex items-center justify-between gap-3 transition-colors">
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <span className="font-display font-bold text-[28px] leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)] group-hover:text-[#14120A] shrink-0 w-9">
          {rankFormatted}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="font-display font-bold text-[17px] leading-[1.2] tracking-[-0.02em] text-[var(--ink)] group-hover:text-[#14120A] truncate">
            {isLive ? (
              <a
                href={tool.path}
                onClick={() => recordRecentTool(tool.id)}
                className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none"
              >
                {tool.name}
              </a>
            ) : (
              <span className="select-none cursor-default">{tool.name}</span>
            )}
          </h3>
          <div className="font-mono text-[12px] text-[var(--ink-2)] group-hover:text-[#14120A]/80 truncate mt-0.5 tabular-nums">
            {isLive ? tool.formula : 'Specification In Dev'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
          aria-pressed={pinned}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            triggerHaptic(6);
            onTogglePin(e, tool.id);
          }}
          className={`relative z-20 w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            pinned
              ? 'text-[#D97706] group-hover:text-[#14120A]'
              : 'text-[var(--ink-3)] group-hover:text-[#14120A]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${pinned ? 'fill-current' : ''}`} />
        </button>
        <ChevronRight className="w-4 h-4 text-[var(--ink-3)] group-hover:text-[#14120A]" />
      </div>
    </div>
  );
};

/* ============================================================================
   8. <AccordionRow /> — SMOOTH GRID-HEIGHT ACCORDION (56PX+ TOUCH HEADER)
============================================================================ */
export interface AccordionRowProps {
  title: React.ReactNode;
  rightBadge?: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export const AccordionRow: React.FC<AccordionRowProps> = ({
  title,
  rightBadge,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <div className="rounded-[18px] bg-[var(--surface)] border border-[var(--line)] overflow-hidden transition-colors">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => {
          triggerHaptic(5);
          onToggle();
        }}
        className={`w-full min-h-[56px] px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
          isOpen
            ? 'bg-[#FFC21A] text-[#14120A]'
            : 'hover:bg-[#FFC21A]/25 text-[var(--ink)]'
        }`}
      >
        <div className="font-display font-bold text-[15px] sm:text-base leading-snug min-w-0 flex-1">
          {title}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {rightBadge}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#14120A]' : 'text-[var(--ink-3)]'
            }`}
          />
        </div>
      </button>

      <div className="accordion-grid" data-open={isOpen ? 'true' : 'false'}>
        <div className="accordion-inner">
          <div className="px-4 sm:px-5 pb-4 pt-3 text-sm text-[var(--ink-2)] leading-relaxed border-t border-[var(--line)]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   9. <StickyResultBar /> — MOBILE CALCULATOR BOTTOM RESULT BAR + SHEET
============================================================================ */
export interface StickyResultBarProps {
  primaryLabel: string;
  primaryValue: string;
  statusLabel: string;
  statusTone?: 'healthy' | 'warning' | 'loss';
  secondaryLabel?: string;
  secondaryValue?: string;
  onCopySummary?: () => void;
  onShareLink?: () => void;
  onReset?: () => void;
  breakdownRows?: { label: string; value: string; highlight?: boolean }[];
}

export const StickyResultBar: React.FC<StickyResultBarProps> = ({
  primaryLabel,
  primaryValue,
  statusLabel,
  secondaryLabel,
  secondaryValue,
  onCopySummary,
  onShareLink,
  onReset,
  breakdownRows = [],
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <div
        role="region"
        aria-live="polite"
        aria-label="Live Calculator Result Bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#111113] text-white border-t border-white/15 px-4 pt-2.5 pb-safe-bar shadow-[0_-10px_30px_rgba(0,0,0,0.35)]"
      >
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#8C8A83]">
                {primaryLabel}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#FFC21A] truncate">
                {statusLabel}
              </span>
            </div>
            <div className="flex items-baseline gap-3 mt-0.5">
              <span className="font-mono text-2xl font-extrabold text-[#FFC21A] tabular-nums leading-none">
                {primaryValue}
              </span>
              {secondaryLabel && secondaryValue && (
                <span className="font-mono text-xs text-white/75 tabular-nums truncate">
                  {secondaryLabel}: <strong className="text-white">{secondaryValue}</strong>
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setSheetOpen(true);
            }}
            className="touch-press min-h-[44px] px-4 rounded-full bg-[#FFC21A] text-[#14120A] font-display font-bold text-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span>Details</span>
            <ChevronUp className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      <BottomSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Full Order Audit & Breakdown"
        subtitle={`${primaryLabel}: ${primaryValue} • ${statusLabel}`}
        footer={
          <div className="grid grid-cols-3 gap-2">
            {onCopySummary && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onCopySummary();
                }}
                className="min-h-[44px] px-3 rounded-full bg-[var(--chip-bg)] text-[var(--ink)] font-mono text-xs font-semibold cursor-pointer"
              >
                Copy Audit
              </button>
            )}
            {onShareLink && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onShareLink();
                }}
                className="min-h-[44px] px-3 rounded-full bg-[#111113] text-[#FFC21A] font-mono text-xs font-semibold cursor-pointer"
              >
                Share URL
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(6);
                  onReset();
                  setSheetOpen(false);
                }}
                className="min-h-[44px] px-3 rounded-full bg-[var(--chip-bg)] text-[var(--ink-2)] font-mono text-xs font-semibold cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        }
      >
        <div className="space-y-2">
          {breakdownRows.map((row) => (
            <div
              key={row.label}
              className={`min-h-[44px] px-4 py-2.5 rounded-[12px] flex items-center justify-between gap-3 font-mono text-sm tabular-nums ${
                row.highlight
                  ? 'bg-[#111113] text-[#FFC21A] font-bold'
                  : 'bg-[var(--bg)] text-[var(--ink)] border border-[var(--card-border)]'
              }`}
            >
              <span>{row.label}</span>
              <span className="font-bold">{row.value}</span>
            </div>
          ))}
        </div>
      </BottomSheet>
    </>
  );
};
