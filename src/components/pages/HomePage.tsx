import React, { useState } from 'react';
import { CATEGORIES } from '../../config/categories';
import {
  TrendingUp,
  FileText,
  ShoppingCart,
  Globe,
  Image as ImageIcon,
  Code2,
  Share2,
  Calculator,
  Type,
  Wand2,
  ArrowRight,
  CheckCircle2,
  Clock,
  Search,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';

interface HomePageProps {
  onSelectCategory?: (slug: string) => void;
}

export const HomePage: React.FC<HomePageProps> = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'live' | 'upcoming'>('all');

  // Icon mapping
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-slate-800" />;
      case 'FileText': return <FileText className="w-5 h-5 text-slate-800" />;
      case 'ShoppingCart': return <ShoppingCart className="w-5 h-5 text-slate-800" />;
      case 'Globe': return <Globe className="w-5 h-5 text-slate-800" />;
      case 'Image': return <ImageIcon className="w-5 h-5 text-slate-800" />;
      case 'Code2': return <Code2 className="w-5 h-5 text-slate-800" />;
      case 'Share2': return <Share2 className="w-5 h-5 text-slate-800" />;
      case 'Calculator': return <Calculator className="w-5 h-5 text-slate-800" />;
      case 'Type': return <Type className="w-5 h-5 text-slate-800" />;
      case 'Wand2': return <Wand2 className="w-5 h-5 text-slate-800" />;
      default: return <Calculator className="w-5 h-5 text-slate-800" />;
    }
  };

  const filteredCategories = CATEGORIES.filter(category => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.tools.some(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const liveCount = category.tools.filter(t => t.status === 'live').length;

    if (activeFilter === 'live') {
      return matchesSearch && liveCount > 0;
    }
    if (activeFilter === 'upcoming') {
      return matchesSearch && liveCount === 0;
    }
    return matchesSearch;
  });

  const totalTools = CATEGORIES.reduce((acc, cat) => acc + cat.tools.length, 0);
  const totalLive = CATEGORIES.reduce((acc, cat) => acc + cat.tools.filter(t => t.status === 'live').length, 0);

  return (
    <div className="max-w-6xl mx-auto py-2">
      {/* 1. Ultra-Compact Editorial Intro Header (Anti-AI-UI compliant, no bloated margins) */}
      <div className="pb-6 pt-2 border-b border-slate-200 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>General Utilities & Precision Calculators • 100% Client-Side</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-light text-slate-900 tracking-tight font-sans">
              All Tools & Calculators Hub
            </h1>
            <p className="text-sm text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
              Explore 10 specialized tool suites covering marketing attribution, e-commerce fee auditing, document processing, and developer utilities. Fast, deterministic, and privacy-first.
            </p>
          </div>

          {/* Quick Metrics Counter */}
          <div className="flex items-center space-x-4 text-xs shrink-0 bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-2xs">
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Categories</span>
              <span className="text-base font-normal text-slate-900 tabular-nums">{CATEGORIES.length} Suites</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Total Live</span>
              <span className="text-base font-normal text-emerald-700 tabular-nums">{totalLive} Active</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Catalog</span>
              <span className="text-base font-normal text-slate-600 tabular-nums">{totalTools} Planned</span>
            </div>
          </div>
        </div>

        {/* 2. Search & Category Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                activeFilter === 'all'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              All Suites ({CATEGORIES.length})
            </button>
            <button
              onClick={() => setActiveFilter('live')}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                activeFilter === 'live'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Tools ({CATEGORIES.filter(c => c.tools.some(t => t.status === 'live')).length})
            </button>
            <button
              onClick={() => setActiveFilter('upcoming')}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                activeFilter === 'upcoming'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Roadmap Only
            </button>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search across all categories & tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* Featured Flagship Tool Spotlight (Instant Access, Tool-First) */}
      <div className="mb-8 p-5 sm:p-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Flagship Live Tool</span>
            </span>
            <span className="text-slate-300 text-xs">•</span>
            <span className="text-xs text-slate-500 font-normal">2026 Verified Merchant Fee Engine</span>
          </div>
          <h2 className="text-lg font-medium text-slate-900 tracking-tight font-sans">
            Break-Even ROAS & Profit Calculator
          </h2>
          <p className="text-xs text-slate-600 font-normal mt-0.5 max-w-xl">
            Simulate exact break-even advertising multipliers, payment processing deductions, and margin thresholds with 100% client-side precision.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <a
            href="/break-even-roas-calculator"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
          >
            <span>Launch Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 3. 10 Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
        {filteredCategories.map((category) => {
          const liveTools = category.tools.filter(t => t.status === 'live');
          const comingSoonTools = category.tools.filter(t => t.status === 'coming-soon');

          return (
            <div
              key={category.id}
              className="bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 p-5 sm:p-6 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200/60">
                      {getCategoryIcon(category.iconName)}
                    </div>
                    <div>
                      <h2 className="text-base font-medium text-slate-900 tracking-tight font-sans">
                        <a href={category.path} className="hover:text-blue-600 transition-colors">
                          {category.name}
                        </a>
                      </h2>
                      <span className="text-[11px] text-slate-400 font-normal">
                        {liveTools.length > 0 ? `${liveTools.length} Live Tools Available` : 'Planned Suite'}
                      </span>
                    </div>
                  </div>

                  <a
                    href={category.path}
                    className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-200 transition-colors"
                    title={`View ${category.name}`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <p className="text-xs text-slate-600 font-normal leading-relaxed mb-4">
                  {category.description}
                </p>

                {/* Sub-tools Chips */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mb-2">
                    Included Tools:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {category.tools.slice(0, 5).map(tool => (
                      <a
                        key={tool.id}
                        href={tool.path}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                          tool.status === 'live'
                            ? 'bg-slate-100/90 hover:bg-slate-200 text-slate-800 font-medium border border-slate-200/60'
                            : 'bg-slate-50 text-slate-500 hover:text-slate-800 border border-dashed border-slate-200'
                        }`}
                      >
                        {tool.status === 'live' ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        )}
                        <span>{tool.name}</span>
                      </a>
                    ))}
                    {category.tools.length > 5 && (
                      <a
                        href={category.path}
                        className="inline-flex items-center px-2 py-1 rounded-md text-[11px] text-blue-600 hover:underline font-medium"
                      >
                        +{category.tools.length - 5} more →
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">
                  {liveTools.length}/{category.tools.length} Ready
                </span>
                <a
                  href={category.path}
                  className="font-medium text-slate-900 hover:text-blue-600 transition-colors inline-flex items-center space-x-1"
                >
                  <span>Browse Suite</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
