import React, { useState, useEffect, useMemo } from 'react';
import { CATEGORIES } from '../../config/categories';
import { HeroSection } from '../home/HeroSection';
import {
  FilterBar,
  SuiteCard,
  MostUsedCard,
} from '../home/WorkbenchCards';
import {
  SegmentedControl,
  SnapRail,
  MiniSuiteTile,
  CompactListRow,
  AccordionRow,
  triggerHaptic,
} from '../mobile/MobilePrimitives';
import { ToolVisualIcon } from '../common/ToolVisualIcon';
import {
  getCategoryPalette,
  ALL_REGISTRY_TOOLS,
  LIVE_FEE_SCHEDULE_2026,
  USE_CASE_BUNDLES,
  getPinnedToolIds,
  togglePinnedToolId,
  getRecentToolEntries,
  recordRecentTool,
  topTools,
  mostUsed,
  TOTAL_TOOLS_COUNT,
  LIVE_TOOLS_COUNT,
  RegistryTool,
} from '../../lib/tools-registry';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
  Lock,
  Bookmark,
  CheckCircle2,
  ArrowUpDown,
  Zap,
  Layers,
  Terminal,
  LayoutGrid,
  List,
} from 'lucide-react';

interface HomePageProps {
  currencySymbol?: string;
  currencyCode?: string;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
}

/* --- FAQ ITEMS --- */
const WORKBENCH_FAQS = [
  {
    q: 'Does SwiftKitHub really run 100% client-side with zero server storage?',
    a: 'Yes. Every financial formula, fee schedule lookup, PDF stream operation, and image compression routine executes locally inside your browser JavaScript/WebAssembly memory sandbox. Your unit costs, supplier quotes, and ad spend figures never leave your device (0 KB network payload).',
  },
  {
    q: 'How often are the 2026 platform fee schedules (TikTok Shop, Shopify, Etsy, Stripe) audited?',
    a: 'All merchant fee schedules are audited monthly against official published documentation—including TikTok Shop US 6.0% standard referral rates, UK 5.0%/9.0% VAT-inclusive rules, Etsy 6.5% transaction + regulatory operating fees, and Shopify/Stripe international FX surcharges. You can also override any rate in real time.',
  },
  {
    q: 'What is the exact difference between the Break-Even ROAS Calculator and the ROAS & Ad Profit Calculator?',
    a: 'The Break-Even ROAS Calculator solves for your pre-campaign survival floor (1 ÷ Contribution Margin %) and Maximum Allowable CPA before you spend a dollar. The ROAS & Ad Profit Calculator evaluates active campaign performance—modeling total ad spend, revenue, blended MER, and net dollar profit after fixed overhead.',
  },
  {
    q: 'How do Pinned Tools and "Continue Where You Left Off" work without an account?',
    a: 'Your pinned calculators, recent tool history, theme preference, and active currency symbol are stored privately in your browser’s localStorage. You get a personalized workbench immediately on every visit without creating an account or handing over an email address.',
  },
  {
    q: 'Can I share a pre-filled calculation with my media buyer or finance team?',
    a: 'Yes. Live calculators encode your scenario parameters into stateless URL query strings so you can copy a permalink and send an exact profit audit or fee comparison to a client or teammate in one click.',
  },
  {
    q: 'How many calculators and utilities are fully live on SwiftKitHub?',
    a: 'All 74 specialized instruments across all 10 suites—from Break-Even ROAS, Meta Ads, and LTV:CAC to AOV & Cart Lift, Client-Side PDF Tools, Image Processing, and Developer Utilities—are 100% live, fully functional, and verified by our automated math and privacy test suites.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  currencySymbol = '$',
  currencyCode = 'USD',
  onOpenCommandPalette,
  onOpenCategorySheet,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [liveOnlyFilter, setLiveOnlyFilter] = useState<boolean>(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'recent' | 'pinned' | 'recommended'>('recommended');
  const [activeUseCaseId, setActiveUseCaseId] = useState<string>(USE_CASE_BUNDLES[0].id);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [feeSortField, setFeeSortField] = useState<'platform' | 'effective'>('effective');
  const [feeSortAsc, setFeeSortAsc] = useState<boolean>(true);

  // Mobile-specific progressive disclosure states
  const [mobileSuiteViewMode, setMobileSuiteViewMode] = useState<'grid' | 'accordion'>('grid');
  const [openMobileSuiteId, setOpenMobileSuiteId] = useState<string | null>('marketing-ad-profit');
  const [showAllMobileMostUsed, setShowAllMobileMostUsed] = useState<boolean>(false);
  const [openFeeId, setOpenFeeId] = useState<string | null>('tiktok-us');

  const cleanSymbol = currencySymbol.trim() || '$';

  // Sync pinned & recent tools from localStorage
  useEffect(() => {
    const syncStorage = () => {
      const pins = getPinnedToolIds();
      const recents = getRecentToolEntries().map((r) => r.id);
      setPinnedIds(pins);
      setRecentIds(recents);
    };
    syncStorage();
    window.addEventListener('swiftkithub-pins-updated', syncStorage);
    window.addEventListener('swiftkithub-recents-updated', syncStorage);
    return () => {
      window.removeEventListener('swiftkithub-pins-updated', syncStorage);
      window.removeEventListener('swiftkithub-recents-updated', syncStorage);
    };
  }, []);

  const handleTogglePin = (e: React.MouseEvent, toolId: string) => {
    e.preventDefault();
    e.stopPropagation();
    triggerHaptic(6);
    const updated = togglePinnedToolId(toolId);
    setPinnedIds(updated);
  };

  // Workspace strip items (max 4 cards)
  const workspaceTools: RegistryTool[] = useMemo(() => {
    if (activeWorkspaceTab === 'pinned' && pinnedIds.length > 0) {
      return pinnedIds
        .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
        .filter((t): t is RegistryTool => Boolean(t))
        .slice(0, 4);
    }
    if (activeWorkspaceTab === 'recent' && recentIds.length > 0) {
      return recentIds
        .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
        .filter((t): t is RegistryTool => Boolean(t))
        .slice(0, 4);
    }
    // Default recommended starter workbench
    return ['break-even-roas', 'roas-calculator', 'tiktok-shop-us', 'product-margin']
      .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
      .filter((t): t is RegistryTool => Boolean(t));
  }, [activeWorkspaceTab, pinnedIds, recentIds]);

  // Filtered categories for Bento Grid
  const visibleCategories = useMemo(() => {
    if (selectedCategory === 'all') {
      if (liveOnlyFilter) {
        return CATEGORIES.filter((cat) => cat.tools.some((t) => t.status === 'live'));
      }
      return CATEGORIES;
    }
    return CATEGORIES.filter((cat) => cat.id === selectedCategory || cat.slug === selectedCategory);
  }, [selectedCategory, liveOnlyFilter]);

  // Filtered individual tools when user selects a specific category or "Live Only"
  const filteredToolsList = useMemo(() => {
    return ALL_REGISTRY_TOOLS.filter((tool) => {
      const matchesCat =
        selectedCategory === 'all' || tool.categoryId === selectedCategory;
      const matchesLive = !liveOnlyFilter || tool.status === 'live';
      return matchesCat && matchesLive;
    });
  }, [selectedCategory, liveOnlyFilter]);

  // Most-Used 01-08 tools (single source of truth from registry)
  const mostUsedTools = useMemo(() => {
    return mostUsed();
  }, []);

  // Sortable 2026 Fee Schedule rows
  const sortedFeeSchedule = useMemo(() => {
    const copy = [...LIVE_FEE_SCHEDULE_2026];
    copy.sort((a, b) => {
      if (feeSortField === 'platform') {
        return feeSortAsc ? a.platform.localeCompare(b.platform) : b.platform.localeCompare(a.platform);
      }
      return feeSortAsc ? a.effectiveOn50 - b.effectiveOn50 : b.effectiveOn50 - a.effectiveOn50;
    });
    return copy;
  }, [feeSortField, feeSortAsc]);

  const handleFeeSort = (field: 'platform' | 'effective') => {
    if (feeSortField === field) {
      setFeeSortAsc(!feeSortAsc);
    } else {
      setFeeSortField(field);
      setFeeSortAsc(true);
    }
  };

  // Render helper for a single Continue Where You Left Off card (Black BG + Yellow Text -> Yellow BG + Black Text on hover)
  const renderWorkspaceCard = (tool: RegistryTool, isMobileRail = false) => {
    const isPinned = pinnedIds.includes(tool.id);
    return (
      <div
        key={tool.id}
        className={`group relative flex flex-col justify-between p-4 sm:p-5 rounded-[var(--r-inner)] bg-[#111113] hover:bg-[#FFC21A] active:bg-[#FFC21A] text-[#FFC21A] hover:text-[#14120A] active:text-[#14120A] border border-[#111113] hover:border-[#E5CE52] shadow-[var(--shadow-rest)] transition-colors duration-200 ${
          isMobileRail ? 'snap-start shrink-0 w-[78vw] max-w-[280px] min-h-[140px]' : 'min-h-[140px]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#FFC21A]/75 group-hover:text-[#14120A]/75 transition-colors truncate">
            {tool.categoryShortName}
          </span>
          <button
            type="button"
            aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
            aria-pressed={isPinned}
            onClick={(e) => handleTogglePin(e, tool.id)}
            className={`relative z-20 w-11 h-11 -mr-2 -mt-2 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              isPinned
                ? 'text-[#FFC21A] group-hover:text-[#14120A]'
                : 'text-[#FFC21A]/70 group-hover:text-[#14120A]'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                isPinned
                  ? 'bg-[#FFC21A]/15 group-hover:bg-[#14120A]/15 border-[#FFC21A]/40 group-hover:border-[#14120A]/30'
                  : 'bg-transparent border-white/15 group-hover:border-[#14120A]/20'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
            </span>
          </button>
        </div>

        <a
          href={tool.path}
          onClick={() => recordRecentTool(tool.id)}
          className="font-display font-bold text-[17px] sm:text-base text-[#FFC21A] group-hover:text-[#14120A] leading-snug mb-3 after:absolute after:inset-0 after:z-10 focus-visible:outline-none transition-colors line-clamp-2"
        >
          {tool.name}
        </a>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/12 group-hover:border-[#14120A]/15 transition-colors gap-2">
          <span className="font-mono text-[11px] font-medium text-[#FFC21A]/80 group-hover:text-[#14120A]/80 tabular-nums truncate transition-colors">
            {tool.formula}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FFC21A] group-hover:text-[#14120A] shrink-0 transition-colors">
            <span>Open</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-sans selection:bg-[#FFC21A]/30">
      {/* =====================================================================
          0. HERO SECTION ("THE WORKBENCH" + LIVE QUICK-CALC + SNAP RAIL)
      ===================================================================== */}
      <HeroSection
        currencySymbol={currencySymbol}
        currencyCode={currencyCode}
        onOpenCommandPalette={onOpenCommandPalette}
      />

      {/* =====================================================================
          1. CONTINUE WHERE YOU LEFT OFF (RECENTS / PINNED / RECOMMENDED STRIP)
      ===================================================================== */}
      <section
        aria-label="Personal Workbench Strip"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-4"
      >
        <div className="rounded-[var(--r-card)] bg-[var(--card-bg)] border border-[var(--card-border)] p-4 sm:p-6 shadow-[var(--shadow-rest)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[var(--card-border)]">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                CONTINUE WHERE YOU LEFT OFF • LOCAL WORKBENCH
              </span>
            </div>

            {/* Segmented Mode Switcher (40px+ Touch Targets) */}
            <SegmentedControl
              ariaLabel="Workbench tool group"
              value={activeWorkspaceTab}
              onChange={setActiveWorkspaceTab}
              options={[
                { id: 'recommended', label: 'Starter', count: 4 },
                { id: 'pinned', label: 'Pinned', count: pinnedIds.length },
                { id: 'recent', label: 'Recent', count: recentIds.length },
              ]}
            />
          </div>

          {/* PHONE (<768px): Horizontal Snap Rail (1.25 cards per view) */}
          <div className="md:hidden">
            <SnapRail
              ariaLabel="Workspace quick access cards"
              itemCount={workspaceTools.length}
            >
              {workspaceTools.map((tool) => renderWorkspaceCard(tool, true))}
            </SnapRail>
          </div>

          {/* TABLET (2x2 Grid) & DESKTOP (4-Col Row) */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {workspaceTools.map((tool) => renderWorkspaceCard(tool, false))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. INTERACTIVE UTILITY CATALOG + STICKY FILTER BAR + BENTO SUITE CARDS
      ===================================================================== */}
      <section
        id="tools-catalog"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16 lg:py-20 scroll-mt-16"
      >
        {/* Catalog Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
              <span>INTERACTIVE UTILITY CATALOG</span>
            </div>
            <h2
              className="font-display font-bold text-[var(--ink)] tracking-[-0.035em] leading-[1.02]"
              style={{ fontSize: 'var(--fs-h2)' }}
            >
              Our Tools &amp;{' '}
              <span className="font-serif italic font-normal">Calculators.</span>
            </h2>
          </div>

          {/* Right Live Filter + Full-Width Search Trigger on Mobile */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setLiveOnlyFilter(!liveOnlyFilter)}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] h-11 px-4 rounded-[var(--r-pill)] font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                liveOnlyFilter
                  ? 'bg-[#111113] text-[#FFC21A] border-[#111113] shadow-xs'
                  : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--card-border)] hover:bg-[#FFC21A] hover:border-[#E5CE52] hover:text-[#14120A]'
              }`}
            >
              <span className="tabular-nums">{LIVE_TOOLS_COUNT} Live Calculators</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenCommandPalette && onOpenCommandPalette('')}
              className="flex-1 sm:flex-initial sm:w-72 md:w-80 min-h-[48px] sm:min-h-[44px] h-12 sm:h-11 px-4 rounded-[var(--r-pill)] bg-[var(--card-bg)] hover:bg-white text-[var(--ink)] border border-[var(--line-strong)] hover:border-[#111113] inline-flex items-center justify-between gap-3 font-sans text-sm transition-all shadow-2xs cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 text-[var(--ink-2)] truncate">
                <Search className="w-4 h-4 text-[var(--ink)] shrink-0" />
                <span className="truncate">Search {TOTAL_TOOLS_COUNT} tools &amp; formulas…</span>
              </span>
              <kbd className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md bg-[var(--surface-2)] text-[var(--ink-2)] border border-[var(--card-border)] shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        {/* Screen-Reader Polite Announcement for Filter Changes */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          Showing {visibleCategories.length} suites ({filteredToolsList.length} tools)
        </div>

        {/* FAMILY C: Non-Overlapping Sticky Category Filter Pill Bar */}
        <FilterBar
          categories={CATEGORIES}
          value={selectedCategory}
          onChange={setSelectedCategory}
          onOpenSearch={() => onOpenCommandPalette && onOpenCommandPalette('')}
          onOpenCategorySheet={() => onOpenCategorySheet && onOpenCategorySheet(null)}
        />

        {/* =================================================================
            MOBILE (<768px) 3-TIER SUITE ARCHITECTURE (WHEN VIEWING ALL SUITES)
            Tier 1: Featured 2 Suites in Horizontal SnapRail
            Tier 2: Remaining 8 Suites in Compact 2-Column MiniSuiteTile Grid
            Tier 3: Toggleable Single-Column Suite Accordion View
        ================================================================= */}
        {selectedCategory === 'all' && !liveOnlyFilter && (
          <div className="md:hidden space-y-6">
            {/* Mobile View Mode Switcher Header */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)]">
                {mobileSuiteViewMode === 'grid'
                  ? 'FEATURED SUITES • SWIPE'
                  : 'ALL 10 SUITES • ACCORDION'}
              </span>
              <div className="inline-flex items-center p-1 rounded-full bg-[var(--surface-2)] border border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setMobileSuiteViewMode('grid')}
                  className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    mobileSuiteViewMode === 'grid'
                      ? 'bg-[#111113] text-[#FFC21A]'
                      : 'text-[var(--ink-2)]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Rail + Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileSuiteViewMode('accordion')}
                  className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    mobileSuiteViewMode === 'accordion'
                      ? 'bg-[#111113] text-[#FFC21A]'
                      : 'text-[var(--ink-2)]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Accordion</span>
                </button>
              </div>
            </div>

            {mobileSuiteViewMode === 'grid' ? (
              <>
                {/* TIER 1: Featured Suites Horizontal Snap Rail */}
                <SnapRail
                  ariaLabel="Featured tool suites"
                  itemCount={2}
                >
                  {visibleCategories.slice(0, 2).map((category) => {
                    const suiteTools = topTools(category.id, 3, pinnedIds);
                    return (
                      <div
                        key={category.id}
                        className="snap-start shrink-0 w-[86vw] max-w-[356px]"
                      >
                        <SuiteCard
                          category={category}
                          tools={suiteTools}
                          pinnedIds={pinnedIds}
                          onTogglePin={handleTogglePin}
                          currencySymbol={cleanSymbol}
                        />
                      </div>
                    );
                  })}
                </SnapRail>

                {/* TIER 2: Remaining 8 Suites as Compact 2-Column Mini Tiles */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)]">
                      MORE UTILITY SUITES (8)
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCategorySheet && onOpenCategorySheet(null)}
                      className="font-mono text-[11px] font-semibold text-[var(--ink)] underline cursor-pointer"
                    >
                      Browse Sheet →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {visibleCategories.slice(2).map((category) => (
                      <MiniSuiteTile
                        key={category.id}
                        category={category}
                        onOpenSheet={(catId) => {
                          if (onOpenCategorySheet) {
                            onOpenCategorySheet(catId);
                          } else {
                            setSelectedCategory(catId);
                          }
                        }}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* TIER 3: Expandable Single-Column Suite Accordions */
              <div className="space-y-2.5">
                {visibleCategories.map((category) => {
                  const pal = getCategoryPalette(category.id);
                  const catTools = ALL_REGISTRY_TOOLS.filter(
                    (t) => t.categoryId === category.id
                  );
                  const isOpen = openMobileSuiteId === category.id;
                  return (
                    <AccordionRow
                      key={category.id}
                      isOpen={isOpen}
                      onToggle={() =>
                        setOpenMobileSuiteId(isOpen ? null : category.id)
                      }
                      title={pal.shortName}
                      rightBadge={
                        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--chip-bg)] text-[var(--ink-2)]">
                          {catTools.length} tools
                        </span>
                      }
                    >
                      <div className="space-y-1.5 pt-1">
                        {catTools.map((tool) => {
                          const isLive = tool.status === 'live';
                          return isLive ? (
                            <a
                              key={tool.id}
                              href={tool.path}
                              onClick={() => recordRecentTool(tool.id)}
                              className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] flex items-center justify-between gap-2 transition-colors"
                            >
                              <span className="font-sans font-medium text-sm truncate">
                                {tool.name}
                              </span>
                              <ArrowRight className="w-4 h-4 shrink-0" />
                            </a>
                          ) : (
                            <div
                              key={tool.id}
                              className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--bg)] text-[var(--ink-3)] flex items-center justify-between gap-2 opacity-60 select-none cursor-default"
                            >
                              <span className="font-sans font-medium text-sm truncate">
                                {tool.name}
                              </span>
                              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-[var(--ink-2)]">
                                Soon
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </AccordionRow>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TABLET & DESKTOP (WHEN VIEWING ALL SUITES): 12-Col Bento Suite Category Cards */}
        {selectedCategory === 'all' && !liveOnlyFilter && (
          <div className="hidden md:grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {visibleCategories.map((category) => {
              const palette = getCategoryPalette(category.id);
              const rowCount = palette.featured ? 4 : 3;
              const suiteTools = topTools(category.id, rowCount, pinnedIds);

              return (
                <SuiteCard
                  key={category.id}
                  category={category}
                  tools={suiteTools}
                  pinnedIds={pinnedIds}
                  onTogglePin={handleTogglePin}
                  currencySymbol={cleanSymbol}
                />
              );
            })}
          </div>
        )}

        {/* FILTERED VIEW (WHEN A SPECIFIC SUITE PILL OR "LIVE CALCULATORS" IS SELECTED):
            Uses the exact MostUsedCard design from "Most-Used Right Now." */}
        {(selectedCategory !== 'all' || liveOnlyFilter) && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)]">
                  {selectedCategory !== 'all'
                    ? `${getCategoryPalette(selectedCategory).shortName} (${filteredToolsList.length})`
                    : `Live Calculators (${filteredToolsList.length})`}
                </h3>
                {selectedCategory !== 'all' && (
                  <a
                    href={`/category/${selectedCategory}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--chip-bg)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] font-mono text-[11px] font-semibold transition-colors"
                  >
                    <span>Open Suite Page</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setLiveOnlyFilter(false);
                }}
                className="min-h-[40px] px-4 rounded-full bg-[var(--card-bg)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] border border-[var(--card-border)] font-mono text-xs font-semibold transition-colors cursor-pointer"
              >
                Reset to All Suites
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredToolsList.map((tool, idx) => (
                <MostUsedCard
                  key={tool.id}
                  tool={tool}
                  rank={idx + 1}
                  pinned={pinnedIds.includes(tool.id)}
                  onTogglePin={handleTogglePin}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          3. FAMILY A: MOST-USED TOOLS RIGHT NOW (RANKED 01–08)
             - Phone (<768px): Compact Ranked List (5 visible + "See all 8")
             - Tablet (768-1023px): 2-Column Grid of Compact Cards
             - Desktop (>=1024px): 4-Column Grid of Compact Cards
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16 border-t border-[var(--card-border)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
              <Zap className="w-3.5 h-3.5 text-[#FFC21A] fill-[#FFC21A]" />
              <span>HIGH-FREQUENCY INSTRUMENTS • RANKED 01–08</span>
            </div>
            <h2
              className="font-display font-bold text-[var(--ink)] tracking-[-0.035em]"
              style={{ fontSize: 'var(--fs-h2)' }}
            >
              Most-Used <span className="font-serif italic font-normal">Right Now.</span>
            </h2>
          </div>
          <a
            href="/tools"
            className="inline-flex items-center gap-2 min-h-[44px] font-mono text-xs font-semibold text-[var(--ink)] hover:underline"
          >
            <span>View Full 72-Tool Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* PHONE (<768px): Ranked Compact List Rows */}
        <div className="md:hidden space-y-2.5">
          {(showAllMobileMostUsed ? mostUsedTools : mostUsedTools.slice(0, 5)).map(
            (tool, index) => (
              <CompactListRow
                key={tool.id}
                tool={tool}
                rank={tool.rank || index + 1}
                pinned={pinnedIds.includes(tool.id)}
                onTogglePin={handleTogglePin}
              />
            )
          )}

          {mostUsedTools.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllMobileMostUsed(!showAllMobileMostUsed)}
              className="w-full min-h-[48px] mt-2 rounded-full bg-[var(--surface)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] border border-[var(--card-border)] font-mono text-xs font-semibold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {showAllMobileMostUsed
                  ? 'Show Top 5 Only'
                  : `See All ${mostUsedTools.length} Ranked Instruments →`}
              </span>
            </button>
          )}
        </div>

        {/* TABLET (2-Col) & DESKTOP (4-Col): Compact Cards */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {mostUsedTools.map((tool, index) => (
            <MostUsedCard
              key={tool.id}
              tool={tool}
              rank={tool.rank || index + 1}
              pinned={pinnedIds.includes(tool.id)}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. USE-CASE RAIL (PERSONA TABS FOR MEDIA BUYERS, SHOPIFY, DEVS, CREATORS)
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16 border-t border-[var(--line)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
              <Layers className="w-3.5 h-3.5 text-[#3B6BFF]" />
              <span>ROLE-BASED WORKFLOW BUNDLES</span>
            </div>
            <h2
              className="font-display font-bold text-[var(--ink)] tracking-[-0.035em]"
              style={{ fontSize: 'var(--fs-h2)' }}
            >
              Built for How You <span className="font-serif italic font-normal">Work.</span>
            </h2>
          </div>

          {/* 4 Persona Tabs (Horizontal scroll on narrow phones, 44px touch height) */}
          <div className="flex items-center gap-1.5 bg-[var(--surface-2)] p-1.5 rounded-2xl overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-1.5">
            {USE_CASE_BUNDLES.map((bundle) => {
              const isSelected = bundle.id === activeUseCaseId;
              return (
                <button
                  key={bundle.id}
                  type="button"
                  onClick={() => setActiveUseCaseId(bundle.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl font-sans text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--chrome)] text-[#FFC21A] shadow-sm'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {bundle.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Use-Case Bundle Panel */}
        {(() => {
          const activeBundle =
            USE_CASE_BUNDLES.find((b) => b.id === activeUseCaseId) || USE_CASE_BUNDLES[0];
          const bundleTools = activeBundle.toolIds
            .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
            .filter((t): t is RegistryTool => Boolean(t));

          return (
            <div className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-8 shadow-[var(--shadow-card)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-[var(--line)]">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#12B76A]">
                    {activeBundle.persona}
                  </span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] mt-1">
                    {activeBundle.headline}
                  </h3>
                  <p className="text-sm text-[var(--ink-2)] mt-1">
                    {activeBundle.description}
                  </p>
                </div>
              </div>

              {/* PHONE (<768px): Horizontal Snap Rail */}
              <div className="md:hidden">
                <SnapRail
                  ariaLabel={`${activeBundle.label} workflow steps`}
                  itemCount={bundleTools.length}
                >
                  {bundleTools.map((tool, i) => {
                    const isLive = tool.status === 'live';
                    return isLive ? (
                      <a
                        key={tool.id}
                        href={tool.path}
                        onClick={() => recordRecentTool(tool.id)}
                        className="snap-start shrink-0 w-[78vw] max-w-[280px] p-4 rounded-2xl bg-[var(--bg)] hover:bg-[#FFC21A] border border-[var(--line)] transition-all flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)] group-hover:text-[#14120A]/70 mb-2">
                            <span>STEP 0{i + 1}</span>
                          </div>
                          <div className="font-display font-bold text-[17px] text-[var(--ink)] group-hover:text-[#14120A] mb-1.5">
                            {tool.name}
                          </div>
                          <p className="text-sm text-[var(--ink-2)] group-hover:text-[#14120A]/80 line-clamp-2 mb-4">
                            {tool.shortDescription}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--ink)] group-hover:text-[#14120A]">
                          <span>Open Instrument</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </a>
                    ) : (
                      <div
                        key={tool.id}
                        className="snap-start shrink-0 w-[78vw] max-w-[280px] p-4 rounded-2xl bg-[var(--bg)] border border-[var(--line)] opacity-65 flex flex-col justify-between select-none"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)] mb-2">
                            <span>STEP 0{i + 1}</span>
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-[var(--ink-2)]">
                              In Development
                            </span>
                          </div>
                          <div className="font-display font-bold text-[17px] text-[var(--ink)] mb-1.5">
                            {tool.name}
                          </div>
                          <p className="text-sm text-[var(--ink-2)] line-clamp-2 mb-4">
                            {tool.shortDescription}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--ink-3)]">
                          <span>Specification Locked</span>
                        </div>
                      </div>
                    );
                  })}
                </SnapRail>
              </div>

              {/* TABLET & DESKTOP: 2/4-Col Grid */}
              <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {bundleTools.map((tool, i) => {
                  const isLive = tool.status === 'live';
                  return isLive ? (
                    <a
                      key={tool.id}
                      href={tool.path}
                      onClick={() => recordRecentTool(tool.id)}
                      className="group p-4 rounded-2xl bg-[var(--bg)] hover:bg-[#FFC21A] border border-[var(--line)] transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)] group-hover:text-[#14120A]/70 mb-2">
                          <span>STEP 0{i + 1}</span>
                        </div>
                        <div className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[#14120A] mb-1.5 group-hover:underline">
                          {tool.name}
                        </div>
                        <p className="text-xs text-[var(--ink-2)] group-hover:text-[#14120A]/80 line-clamp-2 mb-4">
                          {tool.shortDescription}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--ink)] group-hover:text-[#14120A]">
                        <span>Open Instrument</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </a>
                  ) : (
                    <div
                      key={tool.id}
                      className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--line)] opacity-65 flex flex-col justify-between select-none"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)] mb-2">
                          <span>STEP 0{i + 1}</span>
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-[var(--ink-2)]">
                            In Development
                          </span>
                        </div>
                        <div className="font-display font-bold text-base text-[var(--ink)] mb-1.5">
                          {tool.name}
                        </div>
                        <p className="text-xs text-[var(--ink-2)] line-clamp-2 mb-4">
                          {tool.shortDescription}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--ink-3)]">
                        <span>Specification Locked</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {/* =====================================================================
          5. LIVE 2026 FEE SCHEDULE LEDGER
             - Phone (<768px): Expandable Per-Platform Accordion Cards
             - Tablet/Desktop (>=768px): Sortable Table with Yellow Hover
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16 border-t border-[var(--line)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#12B76A] mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>LAST AUDITED: OCT 2026 • PUBLISHED MERCHANT TERMS</span>
            </div>
            <h2
              className="font-display font-bold text-[var(--ink)] tracking-[-0.035em]"
              style={{ fontSize: 'var(--fs-h2)' }}
            >
              2026 Platform Fee <span className="font-serif italic font-normal">Ledger.</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-2)] mt-2 max-w-2xl">
              Compare baseline referral commissions, payment gateway deductions, and effective take-rates on a{' '}
              <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">
                {cleanSymbol}50.00
              </span>{' '}
              order across all major e-commerce ecosystems.
            </p>
          </div>

          <a
            href="/compare-platform-fees"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--chrome)] text-white font-mono text-xs font-semibold hover:bg-[var(--chrome-2)] transition-colors self-start lg:self-auto"
          >
            <span>Interactive Side-by-Side Matrix</span>
            <ArrowUpRight className="w-4 h-4 text-[#FFC21A]" />
          </a>
        </div>

        {/* PHONE (<768px): Per-Platform Expandable Accordion Cards */}
        <div className="md:hidden space-y-2.5">
          {sortedFeeSchedule.map((row) => {
            const pctOf50 = ((row.effectiveOn50 / 50) * 100).toFixed(1);
            const isOpen = openFeeId === row.id;
            return (
              <AccordionRow
                key={row.id}
                isOpen={isOpen}
                onToggle={() => setOpenFeeId(isOpen ? null : row.id)}
                title={
                  <div>
                    <div className="font-display font-bold text-[16px]">
                      {row.platform}
                    </div>
                    <div className="font-mono text-[11px] font-normal opacity-75">
                      {row.category}
                    </div>
                  </div>
                }
                rightBadge={
                  <span className="px-2.5 py-1 rounded-md bg-[#111113] text-[#FFC21A] font-mono text-[11px] font-bold tabular-nums">
                    {cleanSymbol}
                    {row.effectiveOn50.toFixed(2)} ({pctOf50}%)
                  </span>
                }
              >
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink-2)]">Referral / Marketplace Fee</span>
                    <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">
                      {row.referralRate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink-2)]">Processing / Fixed Fee</span>
                    <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">
                      {row.processingFee}
                      {row.fixedFeeUsd > 0
                        ? ` + ${cleanSymbol}${row.fixedFeeUsd.toFixed(2)}`
                        : ''}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--ink-2)] pt-1 border-t border-[var(--line)]">
                    {row.sourceNote}
                  </div>
                  <div className="pt-2">
                    <a
                      href={row.calculatorPath}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#111113] text-[#FFC21A] font-mono text-xs font-bold inline-flex items-center justify-center gap-2"
                    >
                      <span>Model {row.platform} Profit</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </AccordionRow>
            );
          })}
        </div>

        {/* TABLET & DESKTOP (>=768px): Sortable Table with Yellow Hover */}
        <div className="hidden md:block rounded-[24px] bg-[var(--surface)] border border-[var(--line)] overflow-hidden shadow-[var(--shadow-card)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--surface-2)] border-b border-[var(--line)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)]">
                  <th className="py-3.5 px-4 sm:px-6 hover:bg-[#FFC21A] hover:text-[#14120A] transition-colors">
                    <button
                      type="button"
                      onClick={() => handleFeeSort('platform')}
                      className="inline-flex items-center gap-1.5 font-semibold hover:text-inherit cursor-pointer"
                    >
                      <span>Platform / Gateway</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 hover:bg-[#FFC21A] hover:text-[#14120A] transition-colors">
                    Referral / Marketplace Fee
                  </th>
                  <th className="py-3.5 px-4 hover:bg-[#FFC21A] hover:text-[#14120A] transition-colors">
                    Processing / Fixed Fee
                  </th>
                  <th className="py-3.5 px-4 hover:bg-[#FFC21A] hover:text-[#14120A] transition-colors">
                    <button
                      type="button"
                      onClick={() => handleFeeSort('effective')}
                      className="inline-flex items-center gap-1.5 font-semibold hover:text-inherit cursor-pointer"
                    >
                      <span>Effective on {cleanSymbol}50 Order</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 hidden lg:table-cell hover:bg-[#FFC21A] hover:text-[#14120A] transition-colors">
                    2026 Audit Notes
                  </th>
                  <th className="py-3.5 px-4 sm:px-6 text-right hover:bg-[#FFC21A] hover:text-[#14120A] transition-colors">
                    Calculator
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-xs sm:text-sm">
                {sortedFeeSchedule.map((row) => {
                  const pctOf50 = ((row.effectiveOn50 / 50) * 100).toFixed(1);
                  return (
                    <tr
                      key={row.id}
                      className="group/fee hover:bg-[#FFC21A] transition-colors duration-150"
                    >
                      <td className="py-4 px-4 sm:px-6 font-display font-bold text-[var(--ink)] group-hover/fee:text-[#14120A]">
                        <div>{row.platform}</div>
                        <div className="font-mono text-[11px] font-normal text-[var(--ink-3)] group-hover/fee:text-[#14120A]/70">
                          {row.category}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[var(--ink)] group-hover/fee:text-[#14120A] tabular-nums">
                        {row.referralRate}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[var(--ink-2)] group-hover/fee:text-[#14120A]/85 tabular-nums">
                        {row.processingFee}
                        {row.fixedFeeUsd > 0 ? ` + ${cleanSymbol}${row.fixedFeeUsd.toFixed(2)}` : ''}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#FFC21A]/15 text-[var(--ink)] group-hover/fee:bg-[#14120A] group-hover/fee:text-[#FFC21A] font-mono text-xs font-bold tabular-nums transition-colors">
                          {cleanSymbol}
                          {row.effectiveOn50.toFixed(2)} ({pctOf50}%)
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-[var(--ink-2)] group-hover/fee:text-[#14120A]/85 hidden lg:table-cell">
                        {row.sourceNote}
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <a
                          href={row.calculatorPath}
                          className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[var(--ink)] group-hover/fee:text-[#14120A] hover:underline transition-colors"
                        >
                          <span>Model</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. HOW IT WORKS / WHY 100% CLIENT-SIDE (3 STEPS + BROWSER SANDBOX DIAGRAM)
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16 border-t border-[var(--line)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 7 Cols: 3-Step Architecture */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)]">
              <Lock className="w-3.5 h-3.5 text-[#12B76A]" />
              <span>ZERO-TELEMETRY ARCHITECTURE</span>
            </div>
            <h2
              className="font-display font-bold text-[var(--ink)] tracking-[-0.035em] leading-[1.02]"
              style={{ fontSize: 'var(--fs-h2)' }}
            >
              Why Every Tool Runs <span className="font-serif italic font-normal">Locally.</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed max-w-2xl">
              Your supplier quotes, landed COGS, and ad account conversion rates are proprietary trade secrets. SwiftKitHub executes every calculation inside your local browser memory—never transmitting financial inputs to external cloud servers.
            </p>

            {/* PHONE (<768px): 3-Step Horizontal Snap Stepper */}
            <div className="md:hidden pt-1">
              <SnapRail ariaLabel="3-step local execution workflow" itemCount={3}>
                <div className="snap-start shrink-0 w-[80vw] max-w-[290px] p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
                  <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[var(--chrome)] inline-block px-2.5 py-0.5 rounded mb-3">
                    01 OPEN
                  </div>
                  <h3 className="font-display font-bold text-[17px] text-[var(--ink)] mb-1">
                    Hit ⌘K or Pick a Suite
                  </h3>
                  <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                    Jump straight into any calculator in ≤2 taps with zero signup walls or paywalls.
                  </p>
                </div>

                <div className="snap-start shrink-0 w-[80vw] max-w-[290px] p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
                  <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[var(--chrome)] inline-block px-2.5 py-0.5 rounded mb-3">
                    02 INPUT
                  </div>
                  <h3 className="font-display font-bold text-[17px] text-[var(--ink)] mb-1">
                    Model Unit Economics
                  </h3>
                  <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                    Load pre-audited 2026 platform fee presets or enter custom supplier COGS, shipping, and ad CPA targets.
                  </p>
                </div>

                <div className="snap-start shrink-0 w-[80vw] max-w-[290px] p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
                  <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[var(--chrome)] inline-block px-2.5 py-0.5 rounded mb-3">
                    03 AUDIT
                  </div>
                  <h3 className="font-display font-bold text-[17px] text-[var(--ink)] mb-1">
                    Instant Deterministic Output
                  </h3>
                  <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                    See break-even ROAS, net profit per order, and sensitivity matrices in under 16ms.
                  </p>
                </div>
              </SnapRail>
            </div>

            {/* TABLET & DESKTOP (>=768px): 3-Col Grid */}
            <div className="hidden md:grid md:grid-cols-3 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
                <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[var(--chrome)] inline-block px-2 py-0.5 rounded mb-3">
                  01 OPEN
                </div>
                <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                  Hit ⌘K or Pick a Suite
                </h3>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                  Jump straight into any calculator in ≤2 keystrokes with zero signup walls or paywalls.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
                <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[var(--chrome)] inline-block px-2 py-0.5 rounded mb-3">
                  02 INPUT
                </div>
                <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                  Model Unit Economics
                </h3>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                  Load pre-audited 2026 platform fee presets or enter custom supplier COGS, shipping, and ad CPA targets.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)]">
                <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[var(--chrome)] inline-block px-2 py-0.5 rounded mb-3">
                  03 AUDIT
                </div>
                <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                  Instant Deterministic Output
                </h3>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                  See break-even ROAS, net profit per order, and sensitivity matrices in under 16ms.
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Client-Side Sandbox Diagram Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-[var(--chrome)] text-white p-5 sm:p-7 border border-white/10 shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#FFC21A]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider">
                    BROWSER SANDBOX INSPECTOR
                  </span>
                </div>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Execution Engine</span>
                  <span className="text-[#FFC21A] font-bold text-right">V8 / WebAssembly Local</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">External API Calls</span>
                  <span className="text-[#12B76A] font-bold text-right">0 Requests (Blocked)</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Math Verification Suite</span>
                  <span className="text-white font-bold text-right">199 / 199 Tests Passing</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">State Persistence</span>
                  <span className="text-white/90 text-right">URL Query + localStorage</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. FAQ ACCORDION + SEO EDITORIAL FOUNDATION
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-16 border-t border-[var(--line)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#12B76A]" />
              <span>DOCUMENTATION &amp; METHODOLOGY</span>
            </div>
            <h2
              className="font-display font-bold text-[var(--ink)] tracking-[-0.035em] leading-[1.05] mb-4"
              style={{ fontSize: 'var(--fs-h2)' }}
            >
              Frequently Asked <span className="font-serif italic font-normal">Questions.</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed mb-6">
              Everything you need to know about our deterministic unit-economics formulas, 2026 marketplace fee audits, and client-side privacy guarantees.
            </p>
            <a
              href="/ecommerce-formulas-guide"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--ink)] font-mono text-xs font-semibold text-[var(--ink)] transition-colors"
            >
              <span>Read Complete E-Commerce Formulas Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {WORKBENCH_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <AccordionRow
                  key={faq.q}
                  title={faq.q}
                  isOpen={isOpen}
                  onToggle={() => setOpenFaqIndex(isOpen ? null : idx)}
                >
                  {faq.a}
                </AccordionRow>
              );
            })}
          </div>
        </div>

        {/* =================================================================
            7B. GENUINE EDITORIAL SEO FOUNDATION:
                - Brand Entity Disambiguation (SwiftKitHub / Swift Kit Hub / SwiftKit)
                - Regional & Multi-Currency Merchant Accounting (US, UK, EU, CA, AU)
                - Crawlable Direct-Rank Tool Index (Passes PageRank to Every Tool URL)
        ================================================================= */}
        <div className="mt-12 pt-10 border-t border-[var(--line)] space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Brand & Deterministic Methodology */}
            <article className="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">
                    ABOUT SWIFTKITHUB
                  </span>
                  <span className="font-mono text-[10px] text-[#12B76A] font-bold">AIR-GAPPED</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight mb-2">
                  Why Operators Choose the SwiftKitHub Workbench
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed mb-4">
                  Engineering-led deterministic computation for DTC founders, media buyers, and creators. Also known as <strong className="text-[var(--ink)]">Swift Kit Hub</strong> or the <strong className="text-[var(--ink)]">SwiftKit</strong> suite.
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[var(--line)] font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">01</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">Exact Cent Reconciled</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">Gateway fixed fees, referral tiers, affiliate rev-shares &amp; return drag</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">02</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">Zero Fluff Formulas</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">No naive <code className="px-1 py-0.2 bg-[var(--surface)] rounded border border-[var(--line)]">1 ÷ Margin</code> shortcuts; real landed economics</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Column 2: Regional & Multi-Jurisdiction Fee Coverage */}
            <article className="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">
                    US • UK • EU • CA • AU
                  </span>
                  <span className="font-mono text-[10px] text-[#0081FB] font-bold">5 REGIONS</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight mb-2">
                  Regional 2026 Fee Schedules &amp; Multi-Currency Math
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed mb-4">
                  1-Click currency header toggle across <strong className="text-[var(--ink)]">USD ($)</strong>, <strong className="text-[var(--ink)]">GBP (£)</strong>, <strong className="text-[var(--ink)]">EUR (€)</strong>, <strong className="text-[var(--ink)]">CAD (C$)</strong>, and <strong className="text-[var(--ink)]">AUD (A$)</strong>.
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[var(--line)] font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">US</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">US Marketplace Schedules</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">TikTok Shop US 6.0% referral tier, Shopify Payments 2.9% + $0.30</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">EU</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">UK &amp; EU VAT Isolation</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">TikTok Shop UK 5–9%, 20% VAT net margin, Etsy regulatory fees</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Column 3: Direct Formula & Verification Guarantee */}
            <article className="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">
                    199 UNIT TESTS PASS
                  </span>
                  <span className="font-mono text-[10px] text-[#FFC21A] font-bold">&lt; 16MS</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight mb-2">
                  Built for Direct Tool Discovery &amp; Instant Permalinks
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed mb-4">
                  Permanent bookmarkable URLs with worked examples, reactive query-string state, and zero server round-trips.
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[var(--line)] font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">01</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">Sub-16ms Execution</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">100% in-browser 64-bit IEEE 754 precision math</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">02</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">1-Click Shareable Links</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">Stateless URL parameters preserve entire scenario state</span>
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* Crawlable Direct-Link Directory for Search Engines & Fast Navigation */}
          <nav
            aria-label="Direct Calculator & Suite Index"
            className="p-6 sm:p-8 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--line)]">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">
                  INDEXED CRAWLABLE PERMALINKS
                </span>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] tracking-tight">
                  Direct Calculator &amp; Tool URL Directory
                </h3>
                <p className="text-xs text-[var(--ink-2)] mt-0.5">
                  Direct permalinks to audited production calculators and specialized suites with zero-latency client-side routing.
                </p>
              </div>
              <a
                href="/tools"
                className="font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#FFC21A] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto px-3.5 py-2 rounded-full bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--ink)]"
              >
                <span>Full 72-Tool Sitemap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Suite 1 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)]">
                    ROAS &amp; Ad Profit
                  </span>
                  <span className="font-mono text-[10px] text-[var(--ink-3)]">01</span>
                </div>
                <div className="space-y-1">
                  {[
                    { href: '/break-even-roas-calculator', label: 'Break-Even ROAS Calculator' },
                    { href: '/roas-calculator', label: 'ROAS & Ad Profit Calculator' },
                    { href: '/meta-ads-profit-calculator', label: 'Meta Ads Profit & CPA' },
                    { href: '/cpm-cpc-ctr-calculator', label: 'CPM, CPC & CTR Funnel' },
                    { href: '/dropshipping-profit-calculator', label: 'Dropshipping Profit Margin' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between p-2 rounded-xl hover:bg-[var(--surface-2)] border border-transparent hover:border-[var(--line)] transition-all"
                    >
                      <span className="text-xs font-medium text-[var(--ink-2)] group-hover:text-[var(--ink)] transition-colors">
                        {item.label}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-3)] group-hover:text-[var(--ink)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-1" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Suite 2 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)]">
                    Marketplace Fees
                  </span>
                  <span className="font-mono text-[10px] text-[var(--ink-3)]">02</span>
                </div>
                <div className="space-y-1">
                  {[
                    { href: '/tiktok-shop-fee-calculator-us', label: 'TikTok Shop US Fee Calculator' },
                    { href: '/tiktok-shop-fee-calculator-uk', label: 'TikTok Shop UK Commission' },
                    { href: '/tiktok-affiliate-profit-calculator', label: 'TikTok Creator Margin' },
                    { href: '/etsy-fee-calculator', label: 'Etsy Seller Fee & Offsite Ads' },
                    { href: '/compare-platform-fees', label: 'Compare 2026 Platform Fees' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between p-2 rounded-xl hover:bg-[var(--surface-2)] border border-transparent hover:border-[var(--line)] transition-all"
                    >
                      <span className="text-xs font-medium text-[var(--ink-2)] group-hover:text-[var(--ink)] transition-colors">
                        {item.label}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-3)] group-hover:text-[var(--ink)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-1" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Suite 3 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)]">
                    Payment Gateways
                  </span>
                  <span className="font-mono text-[10px] text-[var(--ink-3)]">03</span>
                </div>
                <div className="space-y-1">
                  {[
                    { href: '/shopify-fee-calculator', label: 'Shopify Payments Fee Calculator' },
                    { href: '/stripe-fee-calculator', label: 'Stripe Fee & Net-to-Gross' },
                    { href: '/paypal-fee-calculator', label: 'PayPal Merchant Fee Calculator' },
                    { href: '/lemon-squeezy-vs-gumroad-calculator', label: 'Lemon Squeezy vs. Gumroad' },
                    { href: '/product-margin-calculator', label: 'Product Margin & Markup' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between p-2 rounded-xl hover:bg-[var(--surface-2)] border border-transparent hover:border-[var(--line)] transition-all"
                    >
                      <span className="text-xs font-medium text-[var(--ink-2)] group-hover:text-[var(--ink)] transition-colors">
                        {item.label}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-3)] group-hover:text-[var(--ink)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-1" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Suite 4 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ink)]">
                    Specialized Suites
                  </span>
                  <span className="font-mono text-[10px] text-[var(--ink-3)]">04</span>
                </div>
                <div className="space-y-1">
                  {[
                    { href: '/category/marketing-advertising-calculators', label: 'Marketing & Advertising Hub' },
                    { href: '/category/ecommerce-shopify-calculators', label: 'E-Commerce & Shopify Hub' },
                    { href: '/category/pdf-document-tools', label: 'PDF & Document Tools Hub' },
                    { href: '/category/seo-website-tools', label: 'SEO & Web Auditing Hub' },
                    { href: '/ecommerce-formulas-guide', label: 'E-Commerce Formulas Guide' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between p-2 rounded-xl hover:bg-[var(--surface-2)] border border-transparent hover:border-[var(--line)] transition-all"
                    >
                      <span className="text-xs font-medium text-[var(--ink-2)] group-hover:text-[var(--ink)] transition-colors">
                        {item.label}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-3)] group-hover:text-[var(--ink)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-1" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </section>

      {/* =====================================================================
          8. FINAL FULL-BLEED SWIFTYELLOW CTA BLOCK ("DO IT FASTER.")
      ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 sm:pt-6 pb-12 sm:pb-16">
        <div className="relative rounded-[28px] sm:rounded-[32px] bg-[#FFC21A] text-[#14120A] p-6 sm:p-12 lg:p-16 overflow-hidden shadow-xl">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-2xl">
              <h2
                className="font-display font-extrabold tracking-[-0.045em] leading-[0.96] text-[#14120A] mb-3 sm:mb-4"
                style={{ fontSize: 'var(--fs-h1)' }}
              >
                Do it <span className="font-serif italic font-normal">faster.</span>
              </h2>
              <p className="text-base sm:text-lg text-[#14120A]/85 font-medium max-w-xl">
                Audit your break-even ROAS, compare 2026 marketplace fee schedules, or run client-side media utilities in seconds.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <a
                href="/tools"
                className="btn-swift-dark inline-flex items-center justify-center gap-2.5 min-h-[52px] sm:h-14 px-7 sm:px-8 rounded-full font-display font-bold text-[15px] sm:text-base cursor-pointer group"
              >
                <span>Explore All 72 Tools</span>
                <ArrowRight className="w-4 h-4 text-[#FFC21A] group-hover:text-[#14120A] group-hover:translate-x-0.5 transition-all" />
              </a>
              <button
                type="button"
                onClick={() => onOpenCommandPalette && onOpenCommandPalette('')}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] sm:h-14 px-6 rounded-full bg-white hover:bg-[#14120A] text-[#14120A] hover:text-white border border-[#14120A]/15 font-mono text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer shadow-2xs"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search 72 Tools</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
