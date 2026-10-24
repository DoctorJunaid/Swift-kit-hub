import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES } from '../../config/categories';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { ToolVisualIcon } from '../common/ToolVisualIcon';
import {
  ALL_REGISTRY_TOOLS,
  RegistryTool,
  getCategoryPalette,
  getPinnedToolIds,
  togglePinnedToolId,
  recordRecentTool,
  TOTAL_TOOLS_COUNT,
  LIVE_TOOLS_COUNT,
} from '../../lib/tools-registry';
import {
  SuiteCard,
  MostUsedCard,
  CategoryPill,
  PinButton,
  ArrowButton,
} from '../home/WorkbenchCards';
import { triggerHaptic } from '../mobile/MobilePrimitives';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  Layers,
  LayoutGrid,
  RotateCcw,
  ChevronDown,
  X,
  Lock,
  ShieldCheck,
  Share2,
  Bookmark,
  Check,
} from 'lucide-react';

interface ToolsDirectoryPageProps {
  currencySymbol?: string;
  currencyCode?: string;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
}

export const ToolsDirectoryPage: React.FC<ToolsDirectoryPageProps> = ({
  currencySymbol = '$',
  currencyCode = 'USD',
  onOpenCommandPalette,
  onOpenCategorySheet,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'coming-soon'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'name-desc' | 'category' | 'live-first'>('featured');
  // 3 View Modes: 'suites' (10 colorful Bento SuiteCards), 'grid' (all 72 colorful 3D tool cards), 'grouped' (category sections)
  const [viewMode, setViewMode] = useState<'suites' | 'grid' | 'grouped'>('suites');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => getPinnedToolIds());

  const cleanSymbol = currencySymbol.trim() || '$';

  // Synchronize pinned tools with global state and header
  useEffect(() => {
    const syncPins = () => setPinnedIds(getPinnedToolIds());
    window.addEventListener('swiftkithub-pins-updated', syncPins);
    return () => window.removeEventListener('swiftkithub-pins-updated', syncPins);
  }, []);

  const handleTogglePin = (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => {
    e.preventDefault();
    e.stopPropagation();
    triggerHaptic(6);
    const updated = togglePinnedToolId(toolId);
    setPinnedIds(updated);
    window.dispatchEvent(new Event('swiftkithub-pins-updated'));
  };

  const totalCount = ALL_REGISTRY_TOOLS.length;
  const liveCount = ALL_REGISTRY_TOOLS.filter((t) => t.status === 'live').length;
  const comingSoonCount = totalCount - liveCount;

  // Curated Quick-Access Workbench tools (pinned or top recommended)
  const quickWorkbenchTools: RegistryTool[] = useMemo(() => {
    if (pinnedIds.length >= 2) {
      const pins = pinnedIds
        .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
        .filter((t): t is RegistryTool => Boolean(t))
        .slice(0, 4);
      if (pins.length > 0) return pins;
    }
    return ['break-even-roas', 'roas-calculator', 'tiktok-shop-us', 'product-margin']
      .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
      .filter((t): t is RegistryTool => Boolean(t));
  }, [pinnedIds]);

  // Filter and sort all registry tools
  const filteredTools = useMemo(() => {
    return ALL_REGISTRY_TOOLS.filter((tool) => {
      // 1. Category filter
      if (selectedCategory !== 'all' && tool.categoryId !== selectedCategory) {
        return false;
      }

      // 2. Status filter
      if (statusFilter !== 'all' && tool.status !== statusFilter) {
        return false;
      }

      // 3. Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = tool.name.toLowerCase().includes(q);
        const matchDesc = tool.description.toLowerCase().includes(q);
        const matchCat = tool.categoryName.toLowerCase().includes(q);
        const matchTag = tool.shortTag.toLowerCase().includes(q);
        const matchFormula = tool.formula.toLowerCase().includes(q);
        const matchKeyword =
          tool.keywords &&
          tool.keywords.some((k) => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()));
        if (!matchName && !matchDesc && !matchCat && !matchTag && !matchFormula && !matchKeyword) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'category':
          return a.categoryName.localeCompare(b.categoryName) || a.name.localeCompare(b.name);
        case 'live-first':
          if (a.status === 'live' && b.status !== 'live') return -1;
          if (a.status !== 'live' && b.status === 'live') return 1;
          return a.name.localeCompare(b.name);
        case 'featured':
        default:
          return (a.rank || 999) - (b.rank || 999);
      }
    });
  }, [selectedCategory, statusFilter, searchQuery, sortBy]);

  // Group filtered tools by Category
  const groupedCategories = useMemo(() => {
    return CATEGORIES.map((category) => {
      const tools = filteredTools.filter((t) => t.categoryId === category.id);
      return {
        ...category,
        matchingTools: tools,
      };
    }).filter((cat) => cat.matchingTools.length > 0);
  }, [filteredTools]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setStatusFilter('all');
    setSortBy('featured');
  };

  const directoryFaqs = [
    {
      q: 'How many specialized tool suites and utilities are cataloged in SwiftKitHub?',
      a: 'SwiftKitHub organizes 72 free digital utilities across 10 purpose-built suites: Marketing & Advertising, E-Commerce & Platform Fees, PDF & Document Management, SEO & Webmaster Auditing, Image & Media Canvas, Developer & Code Utilities, Social Media Analytics, Everyday Financial Math, Text & Writing Tools, and Converters.',
    },
    {
      q: 'Are calculations and file transformations executed client-side or sent to a server?',
      a: 'Every tool in this directory runs 100% inside your local browser sandbox via modern JavaScript, HTML5 Canvas, and WebAssembly APIs. Your financial margins, customer order numbers, proprietary PDF documents, and image files never leave your device and are never sent to a remote cloud database (0 KB cloud payload).',
    },
    {
      q: 'How often are marketplace fee rates and platform commission schedules updated?',
      a: 'Our team continuously monitors official merchant terms, payment provider schedules, and developer guidelines across TikTok Shop, Shopify Payments, Etsy, Stripe, PayPal, and Lemon Squeezy. Default presets reflect documented 2026 rates and remain fully editable for custom negotiated contract tiers.',
    },
    {
      q: 'Are all tools in this directory completely free with no usage limits?',
      a: 'Yes. Every calculator and online utility is free to use with unlimited operations, zero required registrations, and zero paywalls. You can bookmark any tool URL directly or share exact calculation models with colleagues using reactive URL permalinks.',
    },
    {
      q: 'What is the difference between Live Tools and Preview / Coming Soon Tools?',
      a: 'Live tools (15 currently audited) are fully functional computational apps ready for instant production use. Preview tools are in active development with documented mathematical formulas, specifications, and upcoming feature architectures.',
    },
    {
      q: 'Can I share pre-configured scenarios with team members or clients?',
      a: 'Yes. Our financial calculators automatically serialize all input parameters into clean URL query strings. Clicking "Copy Scenario Link" or sharing the browser URL allows your colleagues or clients to open the exact same model instantly on their own devices.',
    },
    {
      q: 'Do I need to install any browser extensions, desktop apps, or plugins?',
      a: 'No. All tools are universal web utilities that function seamlessly on desktop, tablet, and mobile browsers (Chrome, Safari, Firefox, Edge) without requiring downloads, extensions, or third-party plugins.',
    },
    {
      q: 'How can I suggest a new calculator or report a platform rate update?',
      a: 'Visit our Contact page to submit platform fee change notices, official policy links, or requests for specialized industry utilities. Our engineering team reviews submissions weekly.',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--ink)] font-sans antialiased pb-24 overflow-x-hidden">
      {/* ========================================================================= */}
      {/* 1. MASTER WORKBENCH HERO BANNER                                           */}
      {/* ========================================================================= */}
      <section className="w-full bg-workbench-dots border-b border-[var(--line)] relative py-12 lg:py-16 px-4 sm:px-6 lg:px-10 overflow-hidden">
        {/* Subtle Radial Paper Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, transparent 45%, rgba(14,14,16,0.035) 100%)',
          }}
        />

        <div className="relative z-20 max-w-5xl mx-auto text-center flex flex-col items-center">
          {/* Breadcrumbs Navigation */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-4"
          >
            <Breadcrumbs items={[{ label: 'All Tools Directory' }]} />
          </motion.div>

          {/* Master Display Headline with Animated Underline */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[56px] text-[var(--ink)] tracking-[-0.04em] leading-[1.0] [text-wrap:balance]"
          >
            Universal Tools{' '}
            <span className="relative inline-block font-serif-italic font-normal tracking-normal px-1">
              Directory.
              <svg
                viewBox="0 0 220 16"
                fill="none"
                className="absolute -bottom-1 left-0 w-full h-3 sm:h-4 pointer-events-none"
                aria-hidden="true"
              >
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
                  d="M4 11.5C58 4.5 148 3.5 216 10.5"
                  stroke="#FFC21A"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          {/* Editorial Sub-copy */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-[var(--ink-2)] text-base sm:text-lg max-w-[62ch] mx-auto mt-4 font-normal leading-[1.55] [text-wrap:pretty]"
          >
            Search, filter, and launch across 10 specialized tool suites and {totalCount} utilities. 100% client-side execution, zero server telemetry, and instant mathematical precision.
          </motion.p>

          {/* Mono Trust Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            <span>100% CLIENT-SIDE</span>
            <span>0 KB SERVER LOGS</span>
            <span>2026 AUDITED SCHEDULES</span>
            <span>{totalCount} TOOLS TOTAL</span>
          </div>

          {/* Executive 4-Stat Scorecard */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8 w-full max-w-4xl text-left">
            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <span className="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">
                TOTAL UTILITIES
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums">
                  {totalCount} Tools
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">Across 10 curated suites</p>
            </div>

            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <span className="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">
                LIVE CALCULATORS
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#12B76A]" />
                  {liveCount} Live
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">199/199 math tests pass</p>
            </div>

            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <span className="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">
                PRIVACY STANDARD
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
                  100% Local
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">0 KB cloud payload</p>
            </div>

            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#FFC21A]/50 transition-colors">
              <span className="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">
                PLATFORM PRESETS
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight">
                  2026 Live
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">TikTok, Shopify, Etsy & Stripe</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. QUICK-ACCESS WORKBENCH STRIP (MATCHING HOMEPAGE SECTION 2)             */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              FAST LAUNCH • LOCAL WORKBENCH
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink-2)]">
            Hover to invert
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickWorkbenchTools.map((tool) => {
            const isPinned = pinnedIds.includes(tool.id);
            return (
              <div
                key={tool.id}
                className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-[20px] bg-[#111113] hover:bg-[#FFC21A] active:bg-[#FFC21A] text-[#FFC21A] hover:text-[#14120A] active:text-[#14120A] border border-[#111113] hover:border-[#E5CE52] shadow-card transition-all duration-200 min-h-[148px]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#FFC21A]/80 group-hover:text-[#14120A]/80 transition-colors truncate">
                    {tool.categoryShortName}
                  </span>
                  <button
                    type="button"
                    aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                    aria-pressed={isPinned}
                    onClick={(e) => handleTogglePin(e, tool.id)}
                    className="relative z-20 p-1 -mr-1 -mt-1 rounded-full text-[#FFC21A] group-hover:text-[#14120A] transition-colors cursor-pointer"
                  >
                    <Bookmark className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <a
                  href={tool.path}
                  onClick={() => recordRecentTool(tool.id)}
                  className="font-display font-bold text-[17px] text-[#FFC21A] group-hover:text-[#14120A] leading-snug mb-3 after:absolute after:inset-0 after:z-10 focus-visible:outline-none transition-colors line-clamp-2"
                >
                  {tool.name}
                </a>

                <div className="flex items-center justify-between pt-2.5 border-t border-white/12 group-hover:border-[#14120A]/15 transition-colors gap-2">
                  <span className="font-mono text-[11px] font-medium text-[#FFC21A]/85 group-hover:text-[#14120A]/85 tabular-nums truncate transition-colors">
                    {tool.formula}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FFC21A] group-hover:text-[#14120A] shrink-0 transition-colors">
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE COCKPIT CONTROLS (SEARCH, FILTERS, SORTS & TABS)           */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 relative z-30">
        <section className="bg-[var(--surface)] rounded-[24px] border border-[var(--line)] shadow-card p-4 sm:p-5 space-y-3.5 text-left">
          {/* Top Row: Search Input + Status Filter + Sort + View Mode */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 text-[#FFC21A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 72 tools by name, formula, or platform (e.g. ROAS, Shopify, PDF)..."
                className="w-full h-11 pl-10 pr-9 bg-[var(--surface-2)] border border-[var(--line)] rounded-full sm:rounded-[14px] text-xs sm:text-sm text-[var(--ink)] placeholder-[var(--ink-3)] focus:bg-[var(--surface)] focus:outline-none focus:border-[#FFC21A] transition-all font-sans"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Actions: Status Filter Pills + Sort Select + View Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Status Segmented Tabs */}
              <div className="inline-flex p-1 bg-[var(--surface-2)] rounded-full border border-[var(--line)] gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                    statusFilter === 'all'
                      ? 'bg-[#111113] text-white shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  All ({totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('live')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                    statusFilter === 'live'
                      ? 'bg-[#111113] text-white shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#12B76A]" />
                  <span>Live ({liveCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('coming-soon')}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                    statusFilter === 'coming-soon'
                      ? 'bg-[#111113] text-white shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  Preview ({comingSoonCount})
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="inline-flex items-center gap-1.5 bg-[var(--surface-2)] px-3 py-1.5 rounded-full border border-[var(--line)] text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--ink-3)]" />
                <label htmlFor="directory-sort" className="font-mono text-[10px] uppercase text-[var(--ink-3)] font-semibold">
                  Sort:
                </label>
                <select
                  id="directory-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent font-medium text-xs text-[var(--ink)] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured First</option>
                  <option value="live-first">Live Status First</option>
                  <option value="name-asc">Name (A → Z)</option>
                  <option value="name-desc">Name (Z → A)</option>
                  <option value="category">Category Suite</option>
                </select>
              </div>

              {/* View Mode Switcher: 3 Options (10 Bento Suites, 72 Colorful Tools, Grouped List) */}
              <div className="inline-flex p-1 bg-[var(--surface-2)] rounded-full border border-[var(--line)] text-xs gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('suites')}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'suites'
                      ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                  title="10 Curated Bento Suites View (Like Home)"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">10 Suites</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'grid'
                      ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                  title="72 High-Quality 3D Tools Grid"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">72 Tools</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grouped')}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'grouped'
                      ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                  title="Grouped by Category Sections"
                >
                  <span className="hidden sm:inline">Grouped</span>
                  <span className="sm:hidden">Grp</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Row: Category Filter Pills (10 Suites + All Suites) */}
          <div className="pt-3 border-t border-[var(--line)] flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(5);
                setSelectedCategory('all');
              }}
              className={`shrink-0 min-h-[38px] h-[38px] px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-semibold leading-none transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[var(--ink)] text-[var(--bg)] border border-[var(--ink)] shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)]'
              }`}
            >
              <span>All Suites</span>
              <span className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-[var(--surface)] text-[var(--ink-3)]'}`}>
                {totalCount}
              </span>
            </button>

            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const palette = getCategoryPalette(cat.id);
              const toolCount = ALL_REGISTRY_TOOLS.filter((t) => t.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(5);
                    setSelectedCategory(isSelected ? 'all' : cat.id);
                  }}
                  className={`shrink-0 min-h-[38px] h-[38px] px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-semibold leading-none transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--ink)] text-[var(--bg)] border border-[var(--ink)] shadow-xs'
                      : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)]'
                  }`}
                >
                  <span>{palette.shortName}</span>
                  <span className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-[var(--surface)] text-[var(--ink-3)]'}`}>
                    {toolCount}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Results Counter & Reset Filter Link */}
        <div className="flex items-center justify-between text-xs text-[var(--ink-2)] px-2 pt-4">
          <div>
            Showing <span className="font-bold text-[var(--ink)]">{filteredTools.length}</span> of {totalCount} tools
            {selectedCategory !== 'all' && (
              <span> in <strong className="text-[var(--ink)]">{CATEGORIES.find((c) => c.id === selectedCategory)?.name}</strong></span>
            )}
            {searchQuery && (
              <span> matching "<strong>{searchQuery}</strong>"</span>
            )}
            {statusFilter !== 'all' && (
              <span> ({statusFilter === 'live' ? 'Live Only' : 'Preview Only'})</span>
            )}
          </div>

          {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all' || sortBy !== 'featured') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--ink)] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. MAIN CARDS PRESENTATION (SUITES BENTO / 3D CARDS GRID / GROUPED)       */}
      {/* ========================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {filteredTools.length === 0 ? (
          <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--line)] p-12 text-center max-w-lg mx-auto shadow-card">
            <div className="w-12 h-12 rounded-full bg-[var(--surface-2)] flex items-center justify-center mx-auto mb-4 text-[#FFC21A]">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--ink)] mb-1">No matching tools found</h3>
            <p className="text-xs text-[var(--ink-2)] mb-6 leading-relaxed">
              We couldn't find any tool matching "{searchQuery}". Try searching for terms like "ROAS", "Shopify", "PDF", "Margin", or "CPM".
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-swift-yellow px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer shadow-xs"
            >
              Clear All Filters
            </button>
          </div>
        ) : viewMode === 'suites' && selectedCategory === 'all' && !searchQuery && statusFilter === 'all' ? (
          /* ===================================================================== */
          /* 4A. VIEW 1: THE RICH, COLORFUL 10 BENTO SUITE CARDS (FROM HOMEPAGE)   */
          /* ===================================================================== */
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2 px-1">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">
                  10 CURATED WORKBENCH SUITES
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
                  Specialized Digital Suites
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#FFC21A] transition-colors cursor-pointer"
              >
                <span>View all individual cards →</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
              {CATEGORIES.map((cat) => {
                const tools = ALL_REGISTRY_TOOLS.filter((t) => t.categoryId === cat.id);
                return (
                  <SuiteCard
                    key={cat.id}
                    category={cat}
                    tools={tools}
                    pinnedIds={pinnedIds}
                    onTogglePin={handleTogglePin}
                    currencySymbol={cleanSymbol}
                  />
                );
              })}
            </div>
          </div>
        ) : viewMode === 'grouped' ? (
          /* ===================================================================== */
          /* 4B. VIEW 2: GROUPED CATEGORIES WITH COLORFUL 3D TACTILE TOOL CARDS    */
          /* ===================================================================== */
          <div className="space-y-12">
            {groupedCategories.map((cat, catIdx) => {
              const pal = getCategoryPalette(cat.id);
              return (
                <section key={cat.id} id={cat.id} className="text-left">
                  {/* Category Header */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 mb-6 border-b border-[var(--line)]">
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">
                        SUITE #{String(catIdx + 1).padStart(2, '0')} • {pal.eyebrow}
                      </span>
                      <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
                        {cat.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--ink-2)] max-w-2xl leading-relaxed mt-1">
                        {cat.description}
                      </p>
                    </div>

                    <a
                      href={cat.path}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#FFC21A] transition-colors shrink-0 self-start sm:self-end"
                    >
                      <span>Explore Suite Hub</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* 4-Column Responsive Grid of Colorful 3D Tool Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {cat.matchingTools.map((tool, idx) => (
                      <ColorfulTactileToolCard
                        key={tool.id}
                        tool={tool}
                        rank={tool.rank || idx + 1}
                        pinned={pinnedIds.includes(tool.id)}
                        onTogglePin={handleTogglePin}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          /* ===================================================================== */
          /* 4C. VIEW 3: FLAT GRID OF 72 HIGH-QUALITY COLORFUL 3D TOOL CARDS       */
          /* ===================================================================== */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredTools.map((tool, idx) => (
              <ColorfulTactileToolCard
                key={tool.id}
                tool={tool}
                rank={tool.rank || idx + 1}
                pinned={pinnedIds.includes(tool.id)}
                onTogglePin={handleTogglePin}
              />
            ))}
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* 5. COMPREHENSIVE BENTO SEO & PLATFORM ARCHITECTURE OVERVIEW               */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 text-left">
        <div className="bg-[var(--surface)] text-[var(--ink)] rounded-[24px] border border-[var(--line)] shadow-card p-6 sm:p-8 lg:p-10 space-y-10">
          {/* Header */}
          <div className="max-w-3xl">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-2">
              UNIVERSAL ARCHITECTURE &amp; DIRECTORY STANDARD
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
              Deterministic Computing Across 10 Digital Suites
            </h2>
            <p className="text-sm text-[var(--ink-2)] font-normal mt-2.5 leading-relaxed">
              SwiftKitHub organizes {totalCount} specialized tools into 10 digital suites. Unlike traditional SaaS applications that upload proprietary sales metrics, confidential customer orders, and sensitive media files to remote servers, our platform executes 100% of arithmetic, data transformations, and media formatting inside your local browser memory sandbox.
            </p>
          </div>

          {/* 10 Tool Suites Overview Grid with Palette Gradients */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat, idx) => {
              const pal = getCategoryPalette(cat.id);
              const toolCount = ALL_REGISTRY_TOOLS.filter((t) => t.categoryId === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="p-5 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] hover:border-[#FFC21A]/50 transition-all flex flex-col justify-between group/hub relative overflow-hidden"
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ background: `linear-gradient(90deg, ${pal.from}, ${pal.to})` }}
                  />
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase">
                        SUITE #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--line)] font-semibold text-[var(--ink)]">
                        {toolCount} Tools
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[var(--ink)] mb-1 group-hover/hub:text-[#FFC21A] transition-colors">
                      {pal.shortName}
                    </h3>
                    <p className="text-xs text-[var(--ink-2)] leading-relaxed font-normal">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between">
                    <a
                      href={cat.path}
                      className="font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#FFC21A] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>View Suite Hub</span>
                      <span>→</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Core Trust Pillars */}
          <div className="pt-8 border-t border-[var(--line)]">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h3 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
                Platform Integrity &amp; Security Guarantees
              </h3>
              <p className="text-xs text-[var(--ink-2)] mt-1">
                Zero server telemetry, audited arithmetic formulas, and instant stateless sharing.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Pillar 1 */}
              <div className="p-6 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] flex flex-col justify-between text-left">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#12B76A]/10 text-[#12B76A] flex items-center justify-center mb-4">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-sm text-[var(--ink)] mb-1.5">
                    100% Client-Side Air-Gapped Privacy
                  </h4>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed font-normal">
                    Zero telemetry. Your financial margins, customer order volumes, and supplier costs never touch a remote server or cloud database.
                  </p>
                </div>
                <span className="mt-4 font-mono text-[10px] font-bold text-[#12B76A] uppercase tracking-wider">
                  0 KB Cloud Payload ✓
                </span>
              </div>

              {/* Pillar 2 */}
              <div className="p-6 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] flex flex-col justify-between text-left">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#0081FB]/10 text-[#0081FB] flex items-center justify-center mb-4">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-sm text-[var(--ink)] mb-1.5">
                    Documented 2026 Fee Schedules
                  </h4>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed font-normal">
                    Pre-configured with published merchant rates for TikTok Shop (US/UK), Shopify Payments, Stripe, and Etsy. Validated with 199 unit tests.
                  </p>
                </div>
                <span className="mt-4 font-mono text-[10px] font-bold text-[#0081FB] uppercase tracking-wider">
                  199 Math Tests Pass ✓
                </span>
              </div>

              {/* Pillar 3 */}
              <div className="p-6 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] flex flex-col justify-between text-left">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#FFC21A]/10 text-[#FFC21A] flex items-center justify-center mb-4">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-sm text-[var(--ink)] mb-1.5">
                    Reactive Stateless Permalinks
                  </h4>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed font-normal">
                    All calculation variables serialize directly to the browser URL query string. Share exact audit models with teammates with zero login friction.
                  </p>
                </div>
                <span className="mt-4 font-mono text-[10px] font-bold text-[#FFC21A] uppercase tracking-wider">
                  Stateless 1-Click Share ✓
                </span>
              </div>
            </div>
          </div>

          {/* 8 Expandable Frequently Asked Questions */}
          <div className="pt-8 border-t border-[var(--line)]">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">
                SEARCH &amp; USAGE GUIDANCE
              </span>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] tracking-tight">
                Frequently Asked Questions About All Tools
              </h3>
            </div>

            <div className="space-y-2.5 max-w-4xl mx-auto">
              {directoryFaqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="border border-[var(--line)] rounded-[16px] overflow-hidden transition-all bg-[var(--surface-2)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full py-4 px-5 text-left font-display font-bold text-[var(--ink)] flex justify-between items-center text-sm hover:bg-[var(--surface)] transition-colors cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--ink-3)] transition-transform duration-200 shrink-0 ml-4 ${
                          isOpen ? 'rotate-180 text-[#FFC21A]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed border-t border-[var(--line)] bg-[var(--surface)]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Direct Links to Core Live Tools */}
          <div className="pt-6 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-[var(--ink-2)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[var(--ink)] uppercase">Featured Tools:</span>
              <a href="/break-even-roas-calculator" className="hover:text-[var(--ink)] hover:underline">Break-Even ROAS</a>
              <span>•</span>
              <a href="/roas-calculator" className="hover:text-[var(--ink)] hover:underline">ROAS Calculator</a>
              <span>•</span>
              <a href="/meta-ads-profit-calculator" className="hover:text-[var(--ink)] hover:underline">Meta Ads Profit</a>
              <span>•</span>
              <a href="/product-margin-calculator" className="hover:text-[var(--ink)] hover:underline">Product Margin</a>
              <span>•</span>
              <a href="/compare-platform-fees" className="hover:text-[var(--ink)] hover:underline">Platform Fees</a>
            </div>
            <a
              href="/compare-platform-fees"
              className="inline-flex items-center gap-1.5 font-bold text-[var(--ink)] hover:text-[#FFC21A] transition-colors"
            >
              <span>Compare 2026 Take-Rates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   COLORFUL, HIGH-QUALITY TACTILE 3D TOOL CARD (AWWWARDS-LEVEL INTERACTIVE CARD)
============================================================================ */
interface ColorfulTactileToolCardProps {
  tool: RegistryTool;
  rank: number;
  pinned: boolean;
  onTogglePin: (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => void;
}

const ColorfulTactileToolCard: React.FC<ColorfulTactileToolCardProps> = ({
  tool,
  rank,
  pinned,
  onTogglePin,
}) => {
  const isLive = tool.status === 'live';
  const theme = getCategoryPalette(tool.categoryId);
  const rankFormatted = String(rank).padStart(2, '0');

  return (
    <article className="group/card relative rounded-[22px] bg-[var(--surface)] border border-[var(--line)] hover:border-[#FFC21A]/60 p-5 flex flex-col justify-between overflow-hidden shadow-card hover:shadow-[0_20px_35px_-10px_rgba(0,0,0,0.12)] transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-1.5 min-h-[310px]">
      {/* Top Category Vibrant Gradient Highlight Stripe */}
      <div
        className="absolute top-0 left-0 right-0 h-1.5 opacity-80 group-hover/card:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, ${theme.from}, ${theme.to})`,
        }}
      />

      {/* Card Header: Category Pill Left | Rank + Pin Right */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="px-2.5 py-1 rounded-[8px] font-mono text-[10px] font-bold uppercase tracking-[0.06em] truncate"
            style={{
              backgroundColor: `${theme.to}18`,
              color: theme.to,
              border: `1px solid ${theme.to}35`,
            }}
          >
            {tool.categoryShortName}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {isLive ? (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#12B76A] bg-[#12B76A]/10 px-2 py-0.5 rounded-full border border-[#12B76A]/20">
                <span className="w-1.5 h-1.5 rounded-full bg-[#12B76A]" />
                LIVE
              </span>
            ) : (
              <span className="font-mono text-[10px] font-medium text-[var(--ink-3)] bg-[var(--surface-2)] px-2 py-0.5 rounded-full border border-[var(--line)]">
                SOON
              </span>
            )}

            <PinButton
              size={28}
              active={pinned}
              label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
              onToggle={(e) => onTogglePin(e, tool.id)}
              surface="light"
            />
          </div>
        </div>

        {/* Center: Tactile 3D Icon within Ambient Gradient Glow Container */}
        <div className="my-3.5 flex items-center justify-between">
          <div
            className="w-16 h-16 rounded-[16px] flex items-center justify-center p-2 border border-[var(--line)] transition-all duration-300 group-hover/card:scale-105 group-hover/card:shadow-md"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${theme.to}15, var(--surface-2) 85%)`,
            }}
          >
            <ToolVisualIcon toolId={tool.id} className="w-11 h-11 drop-shadow-md" />
          </div>

          {/* Large Tabular Rank Display */}
          <div className="text-right">
            <span className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink-3)] group-hover/card:text-[var(--ink)] tabular-nums transition-colors duration-200">
              {rankFormatted}
            </span>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-3)]">
              {tool.shortTag}
            </div>
          </div>
        </div>

        {/* Title (Stretched Link covers entire card) */}
        <h3 className="font-display font-bold text-[18px] sm:text-[19px] leading-[1.25] tracking-[-0.02em] text-[var(--ink)] group-hover/card:text-[#FFC21A] line-clamp-2 transition-colors duration-200">
          <a
            href={tool.path}
            onClick={() => recordRecentTool(tool.id)}
            className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none"
          >
            {tool.name}
          </a>
        </h3>

        {/* Description */}
        <p className="text-xs text-[var(--ink-2)] font-normal leading-relaxed mt-1.5 line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* Bottom Footer: Formula Chip + Arrow Button */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
        <code className="flex-1 min-w-0 truncate px-2.5 py-1 rounded-[8px] bg-[var(--surface-2)] font-mono text-[11px] font-medium text-[var(--ink-2)] border border-[var(--line)] tabular-nums">
          {tool.formula}
        </code>

        <span
          aria-hidden="true"
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] group-hover/card:bg-[#111113] group-hover/card:text-[#FFC21A] text-[var(--ink)] flex items-center justify-center transition-all duration-300 ease-[var(--ease-out)] group-hover/card:rotate-45 shrink-0"
        >
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </article>
  );
};
