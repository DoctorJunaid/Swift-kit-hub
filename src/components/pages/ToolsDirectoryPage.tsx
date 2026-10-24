import React, { useState, useMemo } from 'react';
import { CATEGORIES, ToolItem } from '../../config/categories';
import { CategoryHeaderSvg } from '../common/CategoryHeaderSvg';
import { ToolVisualIcon } from '../common/ToolVisualIcon';
import { Breadcrumbs } from '../common/Breadcrumbs';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  Layers,
  LayoutGrid,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Cpu,
  Share2,
  ChevronDown,
  X,
  Sparkles,
  Filter,
  RotateCcw
} from 'lucide-react';

interface EnrichedTool extends ToolItem {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  categoryPath: string;
}

const CATEGORY_SHORT_NAMES: Record<string, string> = {
  'marketing-advertising': 'Marketing & Ads',
  'ecommerce-shopify': 'E-Commerce & Shopify',
  'pdf-document-tools': 'PDF Tools',
  'seo-website-tools': 'SEO & Web',
  'image-media-tools': 'Image & Media',
  'developer-utilities': 'Development',
  'social-media-utilities': 'Social Media',
  'everyday-calculators': 'Calculators',
  'text-writing-utilities': 'Text & Writing',
  'generators-converters': 'Converters',
};

export const ToolsDirectoryPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'coming-soon'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'name-desc' | 'category' | 'live-first'>('featured');
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grouped');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Flatten all tools across all categories with parent metadata
  const allTools: EnrichedTool[] = useMemo(() => {
    return CATEGORIES.flatMap((category) =>
      category.tools.map((tool) => ({
        ...tool,
        categoryId: category.id,
        categoryName: category.name,
        categorySlug: category.slug,
        categoryPath: category.path
      }))
    );
  }, []);

  // Compute live count and total count
  const totalCount = allTools.length;
  const liveCount = allTools.filter(t => t.status === 'live').length;
  const comingSoonCount = totalCount - liveCount;

  // Filter and sort tools
  const filteredTools = useMemo(() => {
    return allTools
      .filter((tool) => {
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
          const matchKeyword = tool.keywords && tool.keywords.some(k => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()));
          if (!matchName && !matchDesc && !matchCat && !matchKeyword) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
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
            if (a.status === 'live' && b.status !== 'live') return -1;
            if (a.status !== 'live' && b.status === 'live') return 1;
            return 0;
        }
      });
  }, [allTools, selectedCategory, statusFilter, searchQuery, sortBy]);

  // Group filtered tools by category
  const groupedCategories = useMemo(() => {
    return CATEGORIES.map((category) => {
      const tools = filteredTools.filter(t => t.categoryId === category.id);
      return {
        ...category,
        matchingTools: tools
      };
    }).filter(cat => cat.matchingTools.length > 0);
  }, [filteredTools]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setStatusFilter('all');
    setSortBy('featured');
  };

  const directoryFaqs = [
    {
      q: "How many specialized tool suites and utilities are cataloged here?",
      a: "SwiftKitHub organizes over 100 free digital utilities into 10 purpose-built suites: Marketing & Advertising, E-Commerce & Platform Fees, PDF & Document Management, SEO & Webmaster Auditing, Image & Media Canvas, Developer & Code Utilities, Social Media Analytics, Everyday Financial Math, Text & Writing Tools, and Converters."
    },
    {
      q: "Are calculations and file transformations executed client-side or sent to a server?",
      a: "Every tool in this directory runs 100% inside your local browser sandbox via modern JavaScript, HTML5 Canvas, and WebAssembly APIs. Your financial margins, customer order numbers, proprietary PDF documents, and image files never leave your device and are never sent to a remote cloud database."
    },
    {
      q: "How often are marketplace fee rates and platform commission schedules updated?",
      a: "Our team continuously monitors official merchant terms, payment provider schedules, and developer guidelines across TikTok Shop, Shopify Payments, Etsy, Stripe, PayPal, and Lemon Squeezy. Default presets reflect documented October 2026 rates and remain fully editable for custom negotiated contract tiers."
    },
    {
      q: "Are all tools in this directory completely free with no usage limits?",
      a: "Yes. Every calculator and online utility is free to use with unlimited operations, zero required registrations, and zero paywalls. You can bookmark any tool URL directly or share exact calculation models with colleagues using reactive URL permalinks."
    },
    {
      q: "What is the difference between Live Tools and Preview / Coming Soon Tools?",
      a: "Live tools (marked with an emerald indicator) are fully functional computational apps ready for instant production use. Preview tools are in active development with documented mathematical formulas, specifications, and upcoming feature architectures."
    },
    {
      q: "Can I share pre-configured scenarios with team members or clients?",
      a: "Yes. Our financial calculators automatically serialize all input parameters into clean URL query strings. Clicking 'Copy Scenario Link' or sharing the browser URL allows your colleagues or clients to open the exact same model instantly on their own devices."
    },
    {
      q: "Do I need to install any browser extensions, desktop apps, or plugins?",
      a: "No. All tools are universal web utilities that function seamlessly on desktop, tablet, and mobile browsers (Chrome, Safari, Firefox, Edge) without requiring downloads, extensions, or third-party plugins."
    },
    {
      q: "How can I suggest a new calculator or report a platform rate update?",
      a: "Visit our Contact page to submit platform fee change notices, official policy links, or requests for specialized industry utilities. Our engineering team reviews submissions weekly."
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 font-sans bg-white text-slate-950 pb-16">
      {/* 1. Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'All Tools Directory' }
        ]}
      />

      {/* 2. Executive Hero Header (Consistent with Meta Ads & Break-Even Style) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
        <div>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 font-sans">
            Universal Online Tools & Calculators Directory
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
            Search, filter, and launch across 10 specialized tool suites and 100+ utilities. 100% client-side privacy, zero telemetry, and real-time mathematical precision.
          </p>
        </div>

        {/* Quick Filter Reset */}
        {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all' || sortBy !== 'featured') && (
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all text-xs font-medium shadow-xs cursor-pointer self-start md:self-end shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>

      {/* 3. Executive 4-Stat Ledger Scorecard (Monochromatic Slate Design) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Total Utilities
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
              {totalCount}+
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              100% Free
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across 10 distinct digital suites</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Live Calculators
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              {liveCount} Live
            </span>
            <span className="text-[11px] font-medium text-emerald-700">
              Tested
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Production audited & verified</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Privacy Standard
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              100%
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Local Only
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">0 KB server storage or logging</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Specialized Suites
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              10 Suites
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Curated
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">ROAS, Fees, PDF, Dev & Media</p>
        </div>
      </div>

      {/* 4. Interactive Controls Cockpit (Search, Status Filter, Sort, View Switcher) */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_24px_-4px_rgba(15,23,42,0.06),0_4px_12px_rgba(0,0,0,0.02)] p-4 sm:p-6 space-y-4 text-left">
        
        {/* Top Control Bar: Search Input + Status Pills + Sort + View */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 100+ tools by keyword, formula, or platform (e.g. ROAS, Shopify, PDF)..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-all font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Secondary Actions: Status Pills, Sort, View Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Status Tabs: Monochromatic Slate */}
            <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200/80 gap-1 text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 font-normal'
                }`}
              >
                All ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('live')}
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                  statusFilter === 'live'
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 font-normal'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live ({liveCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('coming-soon')}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                  statusFilter === 'coming-soon'
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 font-normal'
                }`}
              >
                Preview ({comingSoonCount})
              </button>
            </div>

            {/* Sort Select */}
            <div className="inline-flex items-center space-x-1.5 bg-slate-100 px-3 py-1.5 rounded-2xl border border-slate-200/80 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <label htmlFor="directory-sort" className="text-slate-500 font-medium">Sort:</label>
              <select
                id="directory-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-medium text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="live-first">Live Status First</option>
                <option value="name-asc">Name (A → Z)</option>
                <option value="name-desc">Name (Z → A)</option>
                <option value="category">Category Suite</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                  viewMode === 'grouped'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Group by Suite Category"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Dense Flat Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

        {/* Horizontal Category Filter Pills Bar */}
        <div className="pt-3 border-t border-slate-100 flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Suites ({totalCount})
          </button>

          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const shortName = CATEGORY_SHORT_NAMES[cat.id] || cat.name.replace(' Calculators', '').replace(' Tools', '').replace(' Utilities', '');
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <CategoryHeaderSvg categoryId={cat.id} className="w-3.5 h-3.5" />
                <span>{shortName}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {cat.tools.length}
                </span>
              </button>
            );
          })}
        </div>

      </section>

      {/* 5. Results Counter & Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div>
          Showing <span className="font-bold text-slate-900">{filteredTools.length}</span> of {totalCount} tools
          {selectedCategory !== 'all' && (
            <span> in <span className="font-semibold text-slate-800">{CATEGORIES.find(c => c.id === selectedCategory)?.name}</span></span>
          )}
          {searchQuery && (
            <span> matching "<strong>{searchQuery}</strong>"</span>
          )}
          {statusFilter !== 'all' && (
            <span> ({statusFilter === 'live' ? 'Live Only' : 'Preview Only'})</span>
          )}
        </div>

        {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-slate-700 font-semibold hover:text-slate-900 hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* 6. Tools Render: Grouped by Suite or Flat Grid */}
      {filteredTools.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">No matching tools found</h3>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            We couldn't find any tool matching "{searchQuery}". Try searching for terms like "ROAS", "Shopify", "PDF", "Margin", or "CPM".
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer shadow-xs"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grouped' && selectedCategory === 'all' ? (
        /* 6A. Grouped Suite Sections with Tactile 3D Cards */
        <div className="space-y-12">
          {groupedCategories.map((cat) => (
            <section key={cat.id} id={cat.id} className="text-left">
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-5 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <CategoryHeaderSvg categoryId={cat.id} className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <a
                  href={cat.path}
                  className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors shrink-0"
                >
                  <span>Explore Suite Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Category Tools Grid (Consistent with HomePageToolCard) */}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                {cat.matchingTools.map((tool) => (
                  <DirectoryToolCard
                    key={tool.id}
                    tool={tool}
                    categoryId={cat.id}
                    categoryName={cat.name}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        /* 6B. Dense Unified Grid */
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filteredTools.map((tool) => (
            <DirectoryToolCard
              key={tool.id}
              tool={tool}
              categoryId={tool.categoryId}
              categoryName={tool.categoryName}
            />
          ))}
        </div>
      )}

      {/* 7. Comprehensive Bento SEO & Architectural Overview Section */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 lg:p-10 text-left space-y-10 mt-12">
        
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 block mb-2">
            Universal Architecture & Directory Standard
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-sans">
            Deterministic Computing Across 10 Digital Suites
          </h2>
          <p className="text-sm text-slate-600 font-normal mt-2.5 leading-relaxed">
            SwiftKitHub unites 10 specialized tool suites into a single cohesive platform. Unlike cloud-dependent SaaS solutions that upload your proprietary metrics and customer records to remote databases, our architecture executes 100% of arithmetic, data transformations, and media formatting inside your local browser runtime.
          </p>
        </div>

        {/* 10 Tool Suites Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map((cat, idx) => {
            const shortTitle = CATEGORY_SHORT_NAMES[cat.id] || cat.name;
            return (
              <div
                key={cat.id}
                className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Suite #{idx + 1}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 font-medium text-slate-600">
                      {cat.tools.length} Tools
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                    <CategoryHeaderSvg categoryId={cat.id} className="w-4 h-4 shrink-0" />
                    <span>{shortTitle}</span>
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                  <a
                    href={cat.path}
                    className="text-xs font-semibold text-slate-900 hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Suite Hub</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3 Core Trust Pillars (Featuring Verified 3D Transparent PNGs) */}
        <div className="pt-8 border-t border-slate-200">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">
              Platform Integrity & Security Guarantees
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Zero server payload, audited arithmetic formulas, and instant stateless sharing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Pillar 1: Privacy Vault */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center justify-between shadow-xs hover:shadow-md transition-shadow">
              <div>
                <img
                  src="/assets/trust/privacy_vault.png"
                  alt="100% Client-Side Air-Gapped Privacy Vault"
                  className="w-20 h-20 object-contain mx-auto mb-4 filter drop-shadow-sm"
                  loading="lazy"
                />
                <h4 className="text-sm font-bold text-slate-900 mb-1.5">
                  100% Air-Gapped Client-Side Execution
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  Zero telemetry. Your financial margins, customer order volumes, and supplier costs never touch a remote server or cloud database.
                </p>
              </div>
              <span className="mt-4 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                0 KB Cloud Payload ✓
              </span>
            </div>

            {/* Pillar 2: Audited 2026 Formulas */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center justify-between shadow-xs hover:shadow-md transition-shadow">
              <div>
                <img
                  src="/assets/trust/audited_chip.png"
                  alt="Audited 2026 Platform Fee Formulas"
                  className="w-20 h-20 object-contain mx-auto mb-4 filter drop-shadow-sm"
                  loading="lazy"
                />
                <h4 className="text-sm font-bold text-slate-900 mb-1.5">
                  Documented 2026 Fee Schedules
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  Pre-configured with published merchant rates for TikTok Shop, Shopify Payments, Stripe, and Etsy. Validated with 199 unit tests.
                </p>
              </div>
              <span className="mt-4 text-[10px] font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                199 Math Tests Pass ✓
              </span>
            </div>

            {/* Pillar 3: Permalink Share */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center justify-between shadow-xs hover:shadow-md transition-shadow">
              <div>
                <img
                  src="/assets/trust/permalink_share.png"
                  alt="Reactive URL Permalinks Instant Share"
                  className="w-20 h-20 object-contain mx-auto mb-4 filter drop-shadow-sm"
                  loading="lazy"
                />
                <h4 className="text-sm font-bold text-slate-900 mb-1.5">
                  Reactive URL Permalinks
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  All calculation variables serialize directly to the browser URL query string. Share exact models with teammates without creating accounts.
                </p>
              </div>
              <span className="mt-4 text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                Stateless 1-Click Share ✓
              </span>
            </div>

          </div>
        </div>

        {/* 8 Expandable Frequently Asked Questions */}
        <div className="pt-8 border-t border-slate-200">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-1">
              Search & Usage Guidance
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Frequently Asked Questions About All Tools
            </h3>
          </div>

          <div className="space-y-3 max-w-4xl mx-auto">
            {directoryFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="border border-slate-200 rounded-2xl overflow-hidden transition-all bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full py-4 px-5 text-left font-semibold text-slate-900 flex justify-between items-center text-sm hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ml-4 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Direct Links to Core Live Tools */}
        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-900">Featured Calculators:</span>
            <a href="/roas-calculator" className="hover:text-slate-900 hover:underline">ROAS Calculator</a>
            <span>•</span>
            <a href="/break-even-roas-calculator" className="hover:text-slate-900 hover:underline">Break-Even ROAS</a>
            <span>•</span>
            <a href="/meta-ads-profit-calculator" className="hover:text-slate-900 hover:underline">Meta Ads Profit</a>
            <span>•</span>
            <a href="/product-margin-calculator" className="hover:text-slate-900 hover:underline">Product Margin</a>
            <span>•</span>
            <a href="/compare-platform-fees" className="hover:text-slate-900 hover:underline">Platform Fees</a>
          </div>
          <a
            href="/compare-platform-fees"
            className="inline-flex items-center space-x-1.5 font-bold text-slate-900 hover:underline"
          >
            <span>Compare Marketplace Take-Rates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </section>
    </div>
  );
};

/* --- STANDALONE DIRECTORY TOOL CARD COMPONENT (Clean, Standard White & Tactile 3D Icon) --- */
const DirectoryToolCard: React.FC<{
  tool: ToolItem;
  categoryId: string;
  categoryName: string;
}> = ({ tool, categoryId, categoryName }) => {
  const isLive = tool.status === 'live';
  const shortCategory = CATEGORY_SHORT_NAMES[categoryId] || categoryName.replace(' Calculators', '').replace(' Tools', '').replace(' Utilities', '');

  return (
    <a
      href={tool.path}
      className="group relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between min-h-[260px] sm:min-h-[295px] shadow-xs hover:shadow-xl hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer no-underline block overflow-hidden"
    >
      {/* Top Section: Category Badge & Live Status Badge */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-slate-100 text-slate-700 tracking-wide uppercase font-mono">
            {shortCategory}
          </span>

          {isLive ? (
            <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200/80 text-[10px] font-medium shrink-0">
              <Clock className="w-2.5 h-2.5 text-slate-400" />
              <span>Preview</span>
            </span>
          )}
        </div>

        {/* Center: Tactile 3D Icon within Soft Ambient Container */}
        <div className="my-3 sm:my-4 flex items-center justify-center">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-b from-slate-50 via-white to-slate-100/70 border border-slate-200/70 flex items-center justify-center p-2.5 shadow-2xs group-hover:scale-105 group-hover:shadow-md group-hover:border-slate-300 transition-all duration-300">
            <ToolVisualIcon toolId={tool.id} className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-sm" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight leading-snug line-clamp-1">
          {tool.name}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 font-normal leading-relaxed mt-1 line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* Bottom Section: Sleek Interactive Footer Button */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <div className="w-full py-2 px-3 rounded-xl bg-slate-50 group-hover:bg-[#1B1B1B] text-slate-700 group-hover:text-white border border-slate-200/70 group-hover:border-[#1B1B1B] text-xs font-semibold flex items-center justify-between transition-all duration-200 shadow-2xs">
          <span>{isLive ? 'Launch Calculator' : 'Preview Specs'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </a>
  );
};
