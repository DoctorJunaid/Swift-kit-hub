import React, { useState, useMemo } from 'react';
import { CATEGORIES, ToolItem } from '../../config/categories';
import { CategoryHeaderSvg } from '../common/CategoryHeaderSvg';
import { Breadcrumbs } from '../common/Breadcrumbs';
import {
  Search,
  ArrowRight,
  Sparkles,
  Layers,
  Filter,
  SlidersHorizontal,
  CheckCircle2,
  Clock,
  LayoutGrid,
  ListFilter,
  X
} from 'lucide-react';

interface EnrichedTool extends ToolItem {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  categoryPath: string;
}

export const ToolsDirectoryPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'coming-soon'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'name-desc' | 'category' | 'live-first'>('featured');
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grouped');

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
            // Live tools first, then original order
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* 1. Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'All Tools Directory' }
        ]}
      />

      {/* 2. Executive Hero Banner (Matte Black Theme) */}
      <header className="relative bg-[#1B1B1B] text-white rounded-3xl p-6 sm:p-10 mb-8 border border-[#3D3D3D] shadow-2xl overflow-hidden text-left">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center space-x-2.5 mb-3">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#3D3D3D] text-white border border-white/20">
              Universal Directory
            </span>
            <span className="text-slate-400 text-xs">•</span>
            <span className="text-xs text-slate-400 font-medium">10 Specialized Suites</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            All Free Online Tools & Calculators
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed mb-6">
            Search, filter, and sort across all 10 specialized suites. Every model executes 100% in your browser with zero server storage, zero login friction, and deterministic client-side mathematical precision.
          </p>

          {/* Quick Stats Chips */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#3D3D3D] text-xs">
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#2A2A2A] border border-[#3D3D3D] text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-bold text-white">{liveCount} Live Now</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#2A2A2A] border border-[#3D3D3D] text-slate-200">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span>{comingSoonCount} In Development</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#2A2A2A] border border-[#3D3D3D] text-slate-200">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>10 Specialized Suites</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#2A2A2A] border border-[#3D3D3D] text-slate-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
              <span>100% In-Browser Execution</span>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Interactive Controls Bar (Search, Status Filter, Sort, View Toggle) */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm mb-8 space-y-4 text-left">
        
        {/* Top Control Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Search Field */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools by name, keyword, or suite..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filters & Actions Group */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Status Filter Pills */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('live')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  statusFilter === 'live'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live ({liveCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('coming-soon')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  statusFilter === 'coming-soon'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Preview ({comingSoonCount})
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/80 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <label htmlFor="sort-select" className="text-slate-500 font-medium">Sort:</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-semibold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="name-asc">Name (A → Z)</option>
                <option value="name-desc">Name (Z → A)</option>
                <option value="category">Suite Category</option>
                <option value="live-first">Live Status First</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grouped'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Group by Category"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Dense Flat Grid"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

        {/* Category Horizontal Pills */}
        <div className="pt-2 border-t border-slate-100 flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#1B1B1B] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories ({totalCount})
          </button>

          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#1B1B1B] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <CategoryHeaderSvg categoryId={cat.id} className="w-4 h-4" />
                <span>{cat.name.replace(' Calculators', '').replace(' Tools', '').replace(' Utilities', '').replace(' Editors', '')}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {cat.tools.length}
                </span>
              </button>
            );
          })}
        </div>

      </section>

      {/* 4. Results Header & Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-slate-500">
        <div>
          Showing <span className="font-bold text-slate-900">{filteredTools.length}</span> of {totalCount} tools
          {selectedCategory !== 'all' && (
            <span> in <span className="font-semibold text-slate-800">{CATEGORIES.find(c => c.id === selectedCategory)?.name}</span></span>
          )}
          {statusFilter !== 'all' && (
            <span> ({statusFilter === 'live' ? 'Live Only' : 'Preview Only'})</span>
          )}
        </div>

        {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setStatusFilter('all');
            }}
            className="text-slate-700 font-semibold hover:text-[#1B1B1B] hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* 5. Tool Directory Render (Grouped or Flat Grid) */}
      {filteredTools.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">No matching tools found</h3>
          <p className="text-xs text-slate-500 mb-6">
            We couldn't find any tool matching "{searchQuery}". Try searching for terms like "ROAS", "Shopify", "PDF", or "Image".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setStatusFilter('all');
            }}
            className="px-4 py-2 bg-[#1B1B1B] text-white rounded-xl text-xs font-semibold hover:bg-[#3D3D3D] transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grouped' && selectedCategory === 'all' ? (
        /* Grouped Category Sections */
        <div className="space-y-12">
          {groupedCategories.map((cat) => (
            <section key={cat.id} id={cat.id} className="text-left">
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-5 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <CategoryHeaderSvg categoryId={cat.id} className="w-10 h-10" />
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <a
                  href={cat.path}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-700 hover:text-black transition-colors"
                >
                  <span>Explore Suite Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Category Tools Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {cat.matchingTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        /* Flat Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}

      {/* 6. Directory Bottom Info Banner */}
      <section className="mt-16 p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm text-left flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 block">
            Looking for a custom business calculation?
          </span>
          <h3 className="text-lg font-bold text-slate-900">
            Compare Multi-Platform Fee Schedules Side-by-Side
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Directly compare TikTok Shop US (6.0% + $0.30), TikTok Shop UK (5.0%), Etsy ($0.20 + 6.5% + 3%), Shopify Payments, and Stripe standard processing in one unified table.
          </p>
        </div>
        <a
          href="/compare-platform-fees"
          className="px-5 py-3 rounded-xl bg-[#1B1B1B] text-white hover:bg-[#3D3D3D] text-xs font-bold whitespace-nowrap shadow-md transition-colors shrink-0"
        >
          Open Fee Schedules →
        </a>
      </section>
    </div>
  );
};

/* --- STANDALONE TOOL CARD COMPONENT --- */
const ToolCard: React.FC<{ tool: EnrichedTool }> = ({ tool }) => {
  const isLive = tool.status === 'live';

  return (
    <article className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 hover:border-slate-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group text-left">
      <div>
        {/* Card Header: Category SVG + Status Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <CategoryHeaderSvg categoryId={tool.categoryId} className="w-7 h-7" />
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate max-w-[120px]">
              {tool.categoryName.replace(' Calculators', '').replace(' Tools', '').replace(' Utilities', '')}
            </span>
          </div>

          {isLive ? (
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[9px] font-medium shrink-0">
              <Clock className="w-2.5 h-2.5 text-slate-400" />
              <span>Preview</span>
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
          <a href={tool.path} className="hover:underline">
            {tool.name}
          </a>
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 leading-relaxed mt-1.5 line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* Bottom CTA Button */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <a
          href={tool.path}
          className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
            isLive
              ? 'bg-[#1B1B1B] text-white hover:bg-[#3D3D3D] shadow-2xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <span>{isLive ? 'Open Tool' : 'Preview Specs'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </a>
      </div>
    </article>
  );
};
