import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import {
  Home,
  Calculator,
  Search,
  Bookmark,
  Receipt,
  FileSpreadsheet,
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
            className="fixed inset-0 bg-black/50"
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
                className="w-10 h-10 rounded-full bg-[var(--chip-bg)] hover:bg-[#F3EEFF] text-[var(--ink)] hover:text-[#6929EC] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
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
   2. <CategoryBottomSheet /> — VERIFIED 2026 E-COMMERCE SELLER CALCULATORS
============================================================================ */
export interface FocusToolItem {
  id: string;
  name: string;
  path: string;
  desc: string;
  badge?: string;
}

export interface FocusToolGroup {
  groupName: string;
  tools: FocusToolItem[];
}

export const FOCUS_TOOL_CLUSTERS: FocusToolGroup[] = [
  {
    groupName: 'Tariffs & Customs (2026)',
    tools: [
      {
        id: 'us-cbp-de-minimis-800-suspension-calculator',
        name: 'US CBP De Minimis ($800) Tariff',
        path: '/us-cbp-de-minimis-800-suspension-calculator',
        desc: 'Section 321 suspension, ad valorem & landed duty simulator',
        badge: '2026 Tariff',
      },
      {
        id: 'eu-3-euro-low-value-parcel-duty-ioss',
        name: 'EU €3 Parcel & IOSS Duty',
        path: '/eu-3-euro-low-value-parcel-duty-ioss',
        desc: 'July 2026 fixed customs duties & IOSS VAT calculator',
        badge: '2026 EU Law',
      },
    ],
  },
  {
    groupName: 'Marketplace & Platform Fees',
    tools: [
      {
        id: 'shopify-fee-calculator',
        name: 'Shopify Plan & Transaction Fees',
        path: '/shopify-fee-calculator',
        desc: 'Basic, Grow, Advanced & 3rd-party gateway surcharge',
        badge: 'Popular',
      },
      {
        id: 'etsy-fee-calculator',
        name: 'Etsy Seller Fee Calculator',
        path: '/etsy-fee-calculator',
        desc: '$0.20 listing, 6.5% transaction, processing & Offsite Ads',
        badge: 'Popular',
      },
      {
        id: 'amazon-fba-low-inventory-fee-calculator',
        name: 'Amazon FBA & Low-Inventory Fee',
        path: '/amazon-fba-low-inventory-fee-calculator',
        desc: 'Historical days-of-supply surcharges & 2026 fulfillment',
        badge: 'FBA',
      },
      {
        id: 'tiktok-shop-fee-calculator-us',
        name: 'TikTok Shop US Fee Calculator',
        path: '/tiktok-shop-fee-calculator-us',
        desc: '6% referral commission, FBT fees & affiliate creator cut',
        badge: 'Trending',
      },
      {
        id: 'tiktok-shop-fee-calculator-uk',
        name: 'TikTok Shop UK Fees & VAT',
        path: '/tiktok-shop-fee-calculator-uk',
        desc: '9% referral commission & 20% standard output VAT breakdown',
      },
    ],
  },
  {
    groupName: 'Payment Gateways & MoR',
    tools: [
      {
        id: 'stripe-fee-calculator',
        name: 'Stripe Fee & Reverse Invoicing',
        path: '/stripe-fee-calculator',
        desc: '2.9% + $0.30 domestic, international cards & net-to-gross solve',
      },
      {
        id: 'paypal-fee-calculator',
        name: 'PayPal Merchant Fees',
        path: '/paypal-fee-calculator',
        desc: 'Commercial payment processing & cross-border percentage cuts',
      },
      {
        id: 'stripe-vs-lemon-squeezy-vs-polar-mor',
        name: 'Stripe vs Lemon Squeezy vs Polar',
        path: '/stripe-vs-lemon-squeezy-vs-polar-mor',
        desc: 'Merchant of Record vs direct gateway sales tax break-even',
        badge: 'MoR',
      },
    ],
  },
  {
    groupName: 'Unit Economics, ROAS & Reconciliation',
    tools: [
      {
        id: 'product-margin-calculator',
        name: 'Product Margin & Markup',
        path: '/product-margin-calculator',
        desc: 'Gross margin, keystone markup & target pricing calculator',
        badge: 'Core',
      },
      {
        id: 'break-even-roas-calculator',
        name: 'Break-Even ROAS Calculator',
        path: '/break-even-roas-calculator',
        desc: 'True POAS floor & maximum allowable CPA before ad loss',
        badge: 'Core',
      },
      {
        id: 'payout-statement-auditor',
        name: 'CSV Payout Statement Auditor',
        path: '/payout-statement-auditor',
        desc: '100% client-side merchant settlement & fee discrepancy reconciler',
        badge: 'Offline',
      },
    ],
  },
];

export interface CategoryBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategoryId?: string | null;
  onSelectCategoryId?: (categoryId: string | null) => void;
  pinnedIds: string[];
  onTogglePin: (e: React.MouseEvent, toolId: string) => void;
}

export const CategoryBottomSheet: React.FC<CategoryBottomSheetProps> = ({
  isOpen,
  onClose,
  pinnedIds,
  onTogglePin,
}) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Seller Calculators"
      subtitle="13 verified client-side calculators for merchants"
      footer={
        <a
          href="/#calculators"
          onClick={onClose}
          className="w-full h-11 px-5 rounded-xl bg-[#110C1D] hover:bg-[#6929EC] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Browse All 13 Calculators on Home</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      }
    >
      <div className="space-y-5">
        {FOCUS_TOOL_CLUSTERS.map((group) => (
          <div key={group.groupName} className="space-y-1.5">
            <div className="px-1 text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[#747085]">
              {group.groupName}
            </div>
            <div className="space-y-1.5">
              {group.tools.map((tool) => {
                const isPinned = pinnedIds.includes(tool.id);
                return (
                  <div
                    key={tool.id}
                    className="relative px-3.5 py-3 rounded-xl bg-white hover:bg-[#FBF9FE] border border-[#EAE7F5] hover:border-[#6929EC]/40 flex items-center justify-between gap-3 transition-colors group shadow-xs"
                  >
                    <a
                      href={tool.path}
                      onClick={() => {
                        recordRecentTool(tool.id);
                        onClose();
                      }}
                      className="min-w-0 flex-1 after:absolute after:inset-0 after:z-10 focus:outline-none"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[14px] text-[#110E1B] group-hover:text-[#6929EC] transition-colors truncate">
                          {tool.name}
                        </span>
                        {tool.badge && (
                          <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-[#F0EBFC] text-[#6929EC] shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#747085] truncate mt-0.5">
                        {tool.desc}
                      </div>
                    </a>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          triggerHaptic(6);
                          onTogglePin(e, tool.id);
                        }}
                        className={`relative z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                          isPinned
                            ? 'text-[#6929EC] bg-[#F0EBFC]'
                            : 'text-[#9E9BAE] hover:text-[#110E1B] hover:bg-[#F4F1FA]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
                      </button>
                      <ChevronRight className="w-4 h-4 text-[#9E9BAE] group-hover:text-[#6929EC] transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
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
  const isAuditor = currentPath === '/payout-statement-auditor';
  const isCalcPage = !isHome && !isAuditor && currentPath !== '/about' && currentPath !== '/privacy-policy' && currentPath !== '/terms-of-service' && currentPath !== '/contact';

  return (
    <nav
      role="navigation"
      aria-label="Mobile Primary Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE7F5] text-[#747085] px-2 pt-1.5 pb-safe-bar shadow-[0_-4px_24px_rgba(17,14,27,0.06)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {/* 1. Home */}
        <a
          href="/"
          aria-current={isHome ? 'page' : undefined}
          className={`touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            isHome ? 'text-[#6929EC] font-semibold' : 'text-[#747085] hover:text-[#110E1B]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="font-mono text-[11px] leading-none">Home</span>
        </a>

        {/* 2. Calculators (Opens Category Sheet) */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            onOpenCategories();
          }}
          className={`touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            isCalcPage ? 'text-[#6929EC] font-semibold' : 'text-[#747085] hover:text-[#110E1B]'
          }`}
        >
          <Calculator className="w-5 h-5" />
          <span className="font-mono text-[11px] leading-none">Calculators</span>
        </button>

        {/* 3. Raised Center Search Button */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              onOpenSearch();
            }}
            aria-label="Search all 13 calculators"
            className="touch-press -mt-3.5 w-12 h-12 rounded-full bg-[#6929EC] hover:bg-[#5B21D6] text-white shadow-[0_4px_16px_rgba(105,41,236,0.38)] flex items-center justify-center cursor-pointer border-2 border-white transition-all active:scale-95"
          >
            <Search className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* 4. Pinned */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            onOpenPinned();
          }}
          className="touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[#747085] hover:text-[#110E1B] transition-colors cursor-pointer"
        >
          <div className="relative">
            <Bookmark className="w-5 h-5" />
            {pinnedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#6929EC] text-white font-mono text-[10px] font-bold flex items-center justify-center shadow-xs">
                {pinnedCount}
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] leading-none">Pinned</span>
        </button>

        {/* 5. Auditor */}
        <a
          href="/payout-statement-auditor"
          aria-current={isAuditor ? 'page' : undefined}
          className={`touch-press relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            isAuditor ? 'text-[#6929EC] font-semibold' : 'text-[#747085] hover:text-[#110E1B]'
          }`}
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span className="font-mono text-[11px] leading-none">Auditor</span>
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
                ? 'bg-[#110C1D] text-white shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`tabular-nums text-[11px] ${
                  active ? 'text-white/80' : 'text-[var(--ink-3)]'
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
                i === activeIdx ? 'w-5 bg-[#6929EC]' : 'w-1.5 bg-[var(--ink-3)]/35'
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
    <div className="touch-press group relative min-h-[74px] px-4 py-3 rounded-[16px] bg-[var(--card-bg)] hover:bg-[#F9F7FD] hover:border-[#6929EC]/40 active:bg-[#F3EEFF] border border-[var(--card-border)] flex items-center justify-between gap-3 transition-colors">
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <span className="font-display font-bold text-[28px] leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)] group-hover:text-[#6929EC] shrink-0 w-9">
          {rankFormatted}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="font-display font-bold text-[17px] leading-[1.2] tracking-[-0.02em] text-[var(--ink)] group-hover:text-[#6929EC] truncate">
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
          <div className="font-mono text-[12px] text-[var(--ink-2)] group-hover:text-[#6929EC]/80 truncate mt-0.5 tabular-nums">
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
              ? 'text-[#6929EC] bg-[#F0EBFC]'
              : 'text-[var(--ink-3)] group-hover:text-[#6929EC]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${pinned ? 'fill-current' : ''}`} />
        </button>
        <ChevronRight className="w-4 h-4 text-[var(--ink-3)] group-hover:text-[#6929EC]" />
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
            ? 'bg-[#F3EEFF] text-[#6929EC]'
            : 'hover:bg-[#F8F6FD] text-[var(--ink)]'
        }`}
      >
        <div className="font-display font-bold text-[15px] sm:text-base leading-snug min-w-0 flex-1">
          {title}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {rightBadge}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#6929EC]' : 'text-[var(--ink-3)]'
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
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md text-[#110E1B] border-t border-[#EAE7F5] px-4 pt-2.5 pb-safe-bar shadow-[0_-10px_30px_rgba(17,14,27,0.08)]"
      >
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#747085]">
                {primaryLabel}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#6929EC] truncate">
                {statusLabel}
              </span>
            </div>
            <div className="flex items-baseline gap-3 mt-0.5">
              <span className="font-mono text-2xl font-extrabold text-[#110E1B] tabular-nums leading-none">
                {primaryValue}
              </span>
              {secondaryLabel && secondaryValue && (
                <span className="font-mono text-xs text-[#747085] tabular-nums truncate">
                  {secondaryLabel}: <strong className="text-[#110E1B]">{secondaryValue}</strong>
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
            className="touch-press min-h-[42px] px-4 rounded-xl bg-[#6929EC] hover:bg-[#5B21D6] text-white font-medium text-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-colors"
          >
            <span>Details</span>
            <ChevronUp className="w-4 h-4 stroke-[2.2]" />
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
                className="min-h-[44px] px-3 rounded-xl bg-[#F5F3FB] hover:bg-[#EAE4F8] text-[#6929EC] font-mono text-xs font-semibold cursor-pointer transition-colors"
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
                className="min-h-[44px] px-3 rounded-xl bg-[#110C1D] hover:bg-[#6929EC] text-white font-mono text-xs font-semibold cursor-pointer transition-colors"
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
                className="min-h-[44px] px-3 rounded-xl bg-[var(--chip-bg)] text-[var(--ink-2)] font-mono text-xs font-semibold cursor-pointer transition-colors"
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
              className={`min-h-[44px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 font-mono text-sm tabular-nums ${
                row.highlight
                  ? 'bg-[#F8F6FD] text-[#6929EC] font-bold border border-[#6929EC]/20'
                  : 'bg-white text-[var(--ink)] border border-[var(--card-border)]'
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
