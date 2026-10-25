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
  CategoryPill,
  PinButton,
} from '../home/WorkbenchCards';
import { AccordionRow, triggerHaptic } from '../mobile/MobilePrimitives';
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
  Terminal,
  CheckCircle2,
  Cpu,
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
  // 3 High-End Views: 'suites' (10 colorful Bento SuiteCards), 'grid' (all 72 colorful 3D tool cards), 'grouped' (suite sections)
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

  // Filter and sort all registry tools across all 10 suites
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
    <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--ink)] font-sans antialiased pb-28 overflow-x-hidden">
      {/* ========================================================================= */}
      {/* 1. MASTER EDITORIAL HERO BANNER                                           */}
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

          {/* Master Display Headline with Signature Yellow SVG Underline */}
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
                  stroke="#10B981"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          {/* Editorial Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-[var(--ink-2)] text-base sm:text-lg max-w-[62ch] mx-auto mt-4 font-normal leading-[1.55] [text-wrap:pretty]"
          >
            Search, filter, and launch across 10 specialized tool suites and {totalCount} utilities. 100% client-side execution, zero server telemetry, and instant mathematical precision.
          </motion.p>

          {/* Mono Trust Row */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-2)]">
            <span>100% CLIENT-SIDE</span>
            <span>0 KB SERVER LOGS</span>
            <span>2026 AUDITED SCHEDULES</span>
            <span>{totalCount} TOOLS TOTAL</span>
          </div>

          {/* Executive 4-Stat Scorecard */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8 w-full max-w-4xl text-left">
            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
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

            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
              <span className="font-mono text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-[0.08em]">
                LIVE CALCULATORS
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums">
                  {liveCount} Live
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">199/199 math tests pass</p>
            </div>

            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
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

            <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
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
      {/* 2. INTERACTIVE COCKPIT CONTROLS (SEARCH, FILTERS, SORTS & VIEW MODES)     */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-30">
        <section className="bg-[var(--surface)] rounded-[24px] border border-[var(--line)] shadow-card p-4 sm:p-5 space-y-3.5 text-left">
          {/* Top Row: Search Input + Status Filter + Sort + View Mode */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 text-[#10B981] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 72 tools by name, formula, or platform (e.g. ROAS, Shopify, PDF)..."
                className="w-full h-11 pl-10 pr-9 bg-[var(--surface-2)] border border-[var(--line)] rounded-full sm:rounded-[14px] text-xs sm:text-sm text-[var(--ink)] placeholder-[var(--ink-3)] focus:bg-[var(--surface)] focus:outline-none focus:border-[#10B981] transition-all font-sans"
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
              <div className="inline-flex p-1 bg-[var(--surface-2)] rounded-full border border-[#C8C8D0] dark:border-white/25 gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer ${
                    statusFilter === 'all'
                      ? 'bg-[#111113] text-[#10B981] shadow-xs'
                      : 'text-[var(--ink)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  All ({totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('live')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer ${
                    statusFilter === 'live'
                      ? 'bg-[#111113] text-[#10B981] shadow-xs'
                      : 'text-[var(--ink)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <span>Live ({liveCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('coming-soon')}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer ${
                    statusFilter === 'coming-soon'
                      ? 'bg-[#111113] text-[#10B981] shadow-xs'
                      : 'text-[var(--ink)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  Preview ({comingSoonCount})
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="inline-flex items-center gap-1.5 bg-[var(--surface-2)] px-3 py-1.5 rounded-full border border-[#C8C8D0] dark:border-white/25 text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#10B981]" />
                <label htmlFor="directory-sort" className="font-mono text-[10px] uppercase text-[var(--ink-3)] font-bold">
                  Sort:
                </label>
                <select
                  id="directory-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent font-bold text-xs text-[var(--ink)] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured First</option>
                  <option value="live-first">Live Status First</option>
                  <option value="name-asc">Name (A → Z)</option>
                  <option value="name-desc">Name (Z → A)</option>
                  <option value="category">Category Suite</option>
                </select>
              </div>

              {/* View Mode Switcher: 3 Options (10 Bento Suites, 72 Multicolor Cards, Grouped List) */}
              <div className="inline-flex p-1 bg-[var(--surface-2)] rounded-full border border-[#C8C8D0] dark:border-white/25 text-xs gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('suites')}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'suites'
                      ? 'bg-[#111113] text-[#10B981] shadow-xs'
                      : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                  title="Curated Bento Suites View"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Suites</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'grid'
                      ? 'bg-[#111113] text-[#10B981] shadow-xs'
                      : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                  title="Individual Multicolor Cards Grid"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grouped')}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'grouped'
                      ? 'bg-[#111113] text-[#10B981] shadow-xs'
                      : 'text-[var(--ink)] hover:bg-[var(--surface)]'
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
              className={`shrink-0 min-h-[38px] h-[38px] px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-bold leading-none transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#111113] text-[#10B981] border-2 border-[#111113] shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--ink)] hover:text-[#111113] hover:border-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 shadow-2xs'
              }`}
            >
              <span>All Suites</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full font-bold ${selectedCategory === 'all' ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--line)]'}`}>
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
                  className={`shrink-0 min-h-[38px] h-[38px] px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-bold leading-none transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#111113] text-[#10B981] border-2 border-[#111113] shadow-xs'
                      : 'bg-[var(--surface)] text-[var(--ink)] hover:text-[#111113] hover:border-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 shadow-2xs'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: `linear-gradient(135deg, ${palette.from}, ${palette.to})` }}
                  />
                  <span>{palette.shortName}</span>
                  <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full font-bold ${isSelected ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[var(--surface-2)] text-[var(--ink)] border border-[var(--line)]'}`}>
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
      {/* 3. MAIN CARDS PRESENTATION (SUITES BENTO / MULTICOLOR CARDS / GROUPED)    */}
      {/* ========================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {filteredTools.length === 0 ? (
          <div className="bg-[var(--surface)] rounded-[24px] border border-[var(--line)] p-12 text-center max-w-lg mx-auto shadow-card">
            <div className="w-12 h-12 rounded-full bg-[var(--surface-2)] flex items-center justify-center mx-auto mb-4 text-[#10B981]">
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
        ) : viewMode === 'suites' ? (
          /* ===================================================================== */
          /* 3A. VIEW 1: THE RICH BENTO SUITE CARDS (COLORFUL GRADIENTS + 3D)      */
          /* ===================================================================== */
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2 px-1">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">
                  {selectedCategory === 'all' ? 'CURATED WORKBENCH SUITES' : `${(CATEGORIES.find(c => c.id === selectedCategory)?.name || '').toUpperCase()} SUITE`}
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
                  {selectedCategory === 'all' ? 'Specialized Digital Suites' : CATEGORIES.find(c => c.id === selectedCategory)?.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#10B981] transition-colors cursor-pointer"
              >
                <span>Switch to 72 individual cards view →</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
              {(selectedCategory === 'all' ? CATEGORIES : CATEGORIES.filter(c => c.id === selectedCategory))
                .filter(cat => {
                  if (statusFilter !== 'all') {
                    return cat.tools.some(t => t.status === statusFilter);
                  }
                  return true;
                })
                .filter(cat => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase().trim();
                  return cat.name.toLowerCase().includes(q) || cat.tools.some(t =>
                    t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
                  );
                })
                .map((cat) => {
                  const tools = ALL_REGISTRY_TOOLS.filter((t) => {
                    if (t.categoryId !== cat.id) return false;
                    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
                    if (searchQuery.trim()) {
                      const q = searchQuery.toLowerCase().trim();
                      return t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
                    }
                    return true;
                  });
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
          /* 3B. VIEW 2: GROUPED SUITES WITH HIGH-END MULTICOLOR 3D TOOL CARDS     */
          /* ===================================================================== */
          <div className="space-y-12">
            {groupedCategories.map((cat, catIdx) => {
              const pal = getCategoryPalette(cat.id);
              return (
                <section key={cat.id} id={cat.id} className="text-left">
                  {/* Category Header with Authentic Gradient Accent */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 mb-6 border-b border-[var(--line)]">
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] block mb-1">
                        SUITE #{String(catIdx + 1).padStart(2, '0')} • {pal.eyebrow}
                      </span>
                      <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight flex items-center gap-3">
                        <span>{cat.name}</span>
                        <span
                          className="h-2.5 w-12 rounded-full hidden sm:inline-block"
                          style={{ background: `linear-gradient(90deg, ${pal.from}, ${pal.to})` }}
                        />
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--ink-2)] max-w-2xl leading-relaxed mt-1">
                        {cat.description}
                      </p>
                    </div>

                    <a
                      href={cat.path}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#10B981] transition-colors shrink-0 self-start sm:self-end"
                    >
                      <span>Explore Suite Hub</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* 4-Column Responsive Grid of High-End Multicolor 3D Tool Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {cat.matchingTools.map((tool, idx) => (
                      <HighEndMultiColorToolCard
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
          /* 3C. VIEW 3: FLAT GRID OF 72 HIGH-END MULTICOLOR 3D TOOL CARDS         */
          /* ===================================================================== */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredTools.map((tool, idx) => (
              <HighEndMultiColorToolCard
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
      {/* 4. MASTER ZERO-TELEMETRY ARCHITECTURE & SANDBOX ENGINE (HOME PAGE SYSTEM)  */}
      {/* ========================================================================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-24 pt-12 border-t border-[var(--line)] text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: 3-Step Execution Model & Trust Guarantees */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#12B76A]">
              <Lock className="w-3.5 h-3.5 text-[#12B76A]" />
              <span>ZERO-TELEMETRY ARCHITECTURE • 100% IN-BROWSER EXECUTION</span>
            </div>

            <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-[44px] text-[var(--ink)] tracking-[-0.035em] leading-[1.05]">
              Why Every Tool Runs{' '}
              <span className="font-serif italic font-normal text-[var(--ink)]">Locally.</span>
            </h2>

            <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed max-w-2xl">
              Your supplier quotes, confidential margins, and customer order metrics never touch remote servers. SwiftKitHub executes every arithmetic formula, PDF stream, and media converter strictly inside your device's browser memory sandbox.
            </p>

            {/* 3-Step Execution Workflow Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <div>
                  <div className="font-mono text-xs font-bold text-[#10B981] bg-[#111113] inline-block px-2.5 py-0.5 rounded-full mb-3">
                    01 OPEN
                  </div>
                  <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                    Hit ⌘K or Pick a Suite
                  </h3>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    Instant zero-latency launch across all 72 calculators with zero signup walls or forced accounts.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <div>
                  <div className="font-mono text-xs font-bold text-[#10B981] bg-[#111113] inline-block px-2.5 py-0.5 rounded-full mb-3">
                    02 INPUT
                  </div>
                  <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                    Model Unit Economics
                  </h3>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    Load pre-audited 2026 platform take-rates or enter custom landed COGS and ad CPA targets.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between">
                <div>
                  <div className="font-mono text-xs font-bold text-[#10B981] bg-[#111113] inline-block px-2.5 py-0.5 rounded-full mb-3">
                    03 AUDIT
                  </div>
                  <h3 className="font-display font-bold text-base text-[var(--ink)] mb-1">
                    Deterministic Output
                  </h3>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    Recalculates in under 16ms with 64-bit precision and exportable stateless URL permalinks.
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Core Security Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#12B76A]/15 text-[#12B76A] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--ink)]">0 KB Cloud Storage</div>
                  <div className="text-[11px] text-[var(--ink-2)]">Air-gapped privacy</div>
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#0081FB]/15 text-[#0081FB] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--ink)]">199 Math Tests</div>
                  <div className="text-[11px] text-[var(--ink-2)]">Audited formulas</div>
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#10B981]/20 text-[#D97706] dark:text-[#10B981] flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--ink)]">Stateless Permalinks</div>
                  <div className="text-[11px] text-[var(--ink-2)]">1-Click scenario share</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Browser Sandbox Inspector Terminal Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-[#111113] text-white p-6 sm:p-7 border border-white/10 shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#10B981]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider">
                    BROWSER SANDBOX INSPECTOR
                  </span>
                </div>
                <span className="inline-flex items-center font-mono text-[10px] text-[#12B76A] font-bold bg-[#12B76A]/15 px-2.5 py-0.5 rounded-full border border-[#12B76A]/30">
                  ACTIVE
                </span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Execution Engine</span>
                  <span className="text-[#10B981] font-bold text-right">V8 / WebAssembly Local</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Data Ingestion</span>
                  <span className="text-[#12B76A] font-bold text-right">0 KB Cloud Transmission</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Mathematical Precision</span>
                  <span className="text-white font-bold text-right">64-bit IEEE 754 Floating</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Platform Fee Presets</span>
                  <span className="text-[#10B981] font-bold text-right">2026 Merchant Terms</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                  <span className="text-white/70">Client Privacy Audit</span>
                  <span className="text-[#12B76A] font-bold text-right">100% Air-Gapped Sandbox</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                <span>Latency: &lt; 16ms</span>
                <span className="text-[#10B981] font-semibold">Zero-Log Architecture</span>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* 5. HOMEPAGE-ALIGNED FAQ ACCORDION + SMOOTH ANIMATION                   */}
        {/* ===================================================================== */}
        <div className="mt-20 pt-12 border-t border-[var(--line)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#12B76A]" />
                <span>DOCUMENTATION &amp; DIRECTORY METHODOLOGY</span>
              </div>
              <h2
                className="font-display font-bold text-[var(--ink)] tracking-[-0.035em] leading-[1.05] mb-4 text-3xl sm:text-4xl"
              >
                Frequently Asked <span className="font-serif italic font-normal">Questions.</span>
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed mb-6">
                Everything you need to know about our client-side sandboxing, 2026 marketplace take-rates, and shareable scenario permalinks across all 72 tools.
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
              {directoryFaqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <AccordionRow
                    key={faq.q}
                    title={faq.q}
                    isOpen={isOpen}
                    onToggle={() => setOpenFaqIndex(isOpen ? null : index)}
                  >
                    {faq.a}
                  </AccordionRow>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* 6. GENUINE EDITORIAL SEO FOUNDATION: LESS TEXT, MORE IMPACT CARDS      */}
        {/* ===================================================================== */}
        <div className="mt-16 pt-12 border-t border-[var(--line)] space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Brand & Deterministic Methodology */}
            <article className="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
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
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#10B981] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">01</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">Exact Cent Reconciled</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">Gateway fixed fees, referral tiers, affiliate rev-shares &amp; return drag</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#10B981] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">02</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">Zero Fluff Formulas</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">No naive <code className="px-1 py-0.2 bg-[var(--surface)] rounded border border-[var(--line)]">1 ÷ Margin</code> shortcuts; real landed economics</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Column 2: Regional & Multi-Jurisdiction Fee Coverage */}
            <article className="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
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
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#10B981] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">US</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">US Marketplace Schedules</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">TikTok Shop US 6.0% referral tier, Shopify Payments 2.9% + $0.30</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#10B981] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">EU</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">UK &amp; EU VAT Isolation</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">TikTok Shop UK 5–9%, 20% VAT net margin, Etsy regulatory fees</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Column 3: Direct Formula & Verification Guarantee */}
            <article className="p-6 sm:p-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between hover:border-[#10B981]/50 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)]">
                    199 UNIT TESTS PASS
                  </span>
                  <span className="font-mono text-[10px] text-[#10B981] font-bold">&lt; 16MS</span>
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
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#10B981] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">01</div>
                  <div>
                    <span className="font-bold text-[var(--ink)] block">Sub-16ms Execution</span>
                    <span className="text-[11px] text-[var(--ink-2)] font-sans">100% in-browser 64-bit IEEE 754 precision math</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#111113] text-[#10B981] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">02</div>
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
                className="font-mono text-xs font-semibold text-[var(--ink)] hover:text-[#10B981] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto px-3.5 py-2 rounded-full bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--ink)]"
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
    </div>
  );
};

/* ============================================================================
   HIGH-END MULTICOLOR 3D TOOL CARD (AWWWARDS-LEVEL INTERACTIVE CARD)
============================================================================ */
interface HighEndMultiColorToolCardProps {
  tool: RegistryTool;
  rank: number;
  pinned: boolean;
  onTogglePin: (e: React.MouseEvent<HTMLButtonElement>, toolId: string) => void;
}

const HighEndMultiColorToolCard: React.FC<HighEndMultiColorToolCardProps> = ({
  tool,
  rank,
  pinned,
  onTogglePin,
}) => {
  const isLive = tool.status === 'live';
  const theme = getCategoryPalette(tool.categoryId);
  const rankFormatted = String(rank).padStart(2, '0');

  return (
    <article className="group/card relative rounded-[22px] bg-[var(--surface)] border border-[var(--line)] hover:border-[#10B981]/70 flex flex-col justify-between overflow-hidden shadow-card hover:shadow-[0_22px_45px_-12px_rgba(0,0,0,0.18)] transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-1.5 min-h-[320px]">
      {/* Top Multi-Color Gradient Banner with 3D Icon & Category Eyebrow */}
      <div
        className="relative p-4 sm:p-5 text-white overflow-hidden transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
        }}
      >
        {/* Subtle decorative radial light */}
        <div
          className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full pointer-events-none opacity-25"
          style={{ background: theme.accent }}
        />

        {/* Top Eyebrow + Rank + Pin */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full bg-white/15 text-white/95 backdrop-blur-xs">
            {tool.categoryShortName}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {isLive ? (
              <span className="inline-flex items-center font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/25 text-[#7CF2B6] border border-emerald-400/40">
                LIVE
              </span>
            ) : (
              <span className="font-mono text-[10px] font-semibold text-white/70 bg-white/10 px-2 py-0.5 rounded-full">
                SOON
              </span>
            )}

            <PinButton
              size={28}
              active={pinned}
              label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
              onToggle={(e) => onTogglePin(e, tool.id)}
              surface="suite"
            />
          </div>
        </div>

        {/* Center: 3D Clay/Vector Art + Large Tabular Rank */}
        <div className="relative z-10 flex items-center justify-between pt-1">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center p-2 backdrop-blur-sm group-hover/card:scale-110 group-hover/card:rotate-2 transition-transform duration-300 shadow-lg">
            <ToolVisualIcon toolId={tool.id} className="w-10 h-10 drop-shadow-md" />
          </div>

          <div className="text-right">
            <span className="font-display font-extrabold text-3xl sm:text-4xl text-white/90 group-hover/card:text-white tabular-nums tracking-tight">
              {rankFormatted}
            </span>
            <div className="font-mono text-[10px] uppercase tracking-wider text-white/75">
              {tool.shortTag}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between text-left">
        <div>
          <h3 className="font-display font-bold text-[18px] sm:text-[19px] leading-[1.22] tracking-[-0.02em] text-[var(--ink)] group-hover/card:text-[#10B981] transition-colors line-clamp-2">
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

          <p className="text-xs text-[var(--ink-2)] font-normal leading-relaxed mt-1.5 line-clamp-2">
            {tool.description}
          </p>
        </div>

        {/* Formula Chip + Interactive Arrow Button or Soon Pill */}
        <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
          <code className="flex-1 min-w-0 truncate px-2.5 py-1 rounded-[8px] bg-[var(--surface-2)] font-mono text-[11px] font-medium text-[var(--ink-2)] border border-[var(--line)] tabular-nums">
            {isLive ? tool.formula : 'Specification Locked'}
          </code>

          {isLive ? (
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] group-hover/card:bg-[#111113] group-hover/card:text-[#10B981] text-[var(--ink)] flex items-center justify-center transition-all duration-300 ease-[var(--ease-out)] group-hover/card:rotate-45 shrink-0"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0 select-none">
              Soon
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
