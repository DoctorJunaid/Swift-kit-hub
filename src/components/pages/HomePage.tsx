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
  ShieldCheck,
  Cpu,
  Share2 as ShareIcon
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'live' | 'upcoming'>('all');

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-slate-900" />;
      case 'FileText': return <FileText className="w-5 h-5 text-slate-900" />;
      case 'ShoppingCart': return <ShoppingCart className="w-5 h-5 text-slate-900" />;
      case 'Globe': return <Globe className="w-5 h-5 text-slate-900" />;
      case 'Image': return <ImageIcon className="w-5 h-5 text-slate-900" />;
      case 'Code2': return <Code2 className="w-5 h-5 text-slate-900" />;
      case 'Share2': return <Share2 className="w-5 h-5 text-slate-900" />;
      case 'Calculator': return <Calculator className="w-5 h-5 text-slate-900" />;
      case 'Type': return <Type className="w-5 h-5 text-slate-900" />;
      case 'Wand2': return <Wand2 className="w-5 h-5 text-slate-900" />;
      default: return <Calculator className="w-5 h-5 text-slate-900" />;
    }
  };

  const filteredCategories = CATEGORIES.filter(category => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.tools.some(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const liveCount = category.tools.filter(t => t.status === 'live').length;

    if (activeFilter === 'live') return matchesSearch && liveCount > 0;
    if (activeFilter === 'upcoming') return matchesSearch && liveCount === 0;
    return matchesSearch;
  });

  const totalTools = CATEGORIES.reduce((acc, cat) => acc + cat.tools.length, 0);
  const totalLive = CATEGORIES.reduce((acc, cat) => acc + cat.tools.filter(t => t.status === 'live').length, 0);

  return (
    <div className="max-w-6xl mx-auto py-2">
      {/* 1. Header (Anti-AI-UI compliant, crisp, non-monotonous) */}
      <section className="pb-6 pt-2 border-b border-slate-200 mb-8" aria-labelledby="hub-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>General Utilities & Unit Economics Hub</span>
            </div>
            <h1 id="hub-heading" className="text-3xl sm:text-4xl font-light text-slate-900 tracking-tight font-sans">
              All Tools & Calculators Hub
            </h1>
            <p className="text-sm text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
              10 specialized tool suites covering paid media attribution, marketplace fee auditing, and developer utilities. Built with deterministic client-side calculation.
            </p>
          </div>

          {/* Quick Metrics Counter */}
          <div className="flex items-center space-x-4 text-xs shrink-0 bg-white border border-slate-200/90 rounded-lg px-4 py-2.5 shadow-2xs">
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Suites</span>
              <span className="text-base font-normal text-slate-900 tabular-nums">{CATEGORIES.length} Categories</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Active</span>
              <span className="text-base font-normal text-emerald-700 tabular-nums">{totalLive} Live Tools</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Catalog</span>
              <span className="text-base font-normal text-slate-600 tabular-nums">{totalTools} Planned</span>
            </div>
          </div>
        </div>

        {/* 2. Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6">
          <div className="flex items-center space-x-1.5" role="tablist" aria-label="Tool suite filter">
            <button
              onClick={() => setActiveFilter('all')}
              role="tab"
              aria-selected={activeFilter === 'all'}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                activeFilter === 'all'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              All Suites ({CATEGORIES.length})
            </button>
            <button
              onClick={() => setActiveFilter('live')}
              role="tab"
              aria-selected={activeFilter === 'live'}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                activeFilter === 'live'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Tools ({CATEGORIES.filter(c => c.tools.some(t => t.status === 'live')).length})
            </button>
            <button
              onClick={() => setActiveFilter('upcoming')}
              role="tab"
              aria-selected={activeFilter === 'upcoming'}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                activeFilter === 'upcoming'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Roadmap Pipeline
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
              aria-label="Search all categories and tools"
            />
          </div>
        </div>
      </section>

      {/* 3. Featured Flagship Tool Spotlight (Tactile Card, Asymmetric Split) */}
      <section className="mb-8 p-6 bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-150" aria-label="Flagship Tool">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[10px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Flagship Live Tool</span>
              </span>
              <span className="text-slate-300 text-xs">•</span>
              <span className="text-xs text-slate-500 font-normal">Official 2026 Platform Fee Schedules</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-light text-slate-900 tracking-tight font-sans">
              Break-Even ROAS & E-Commerce Profit Calculator
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-normal max-w-2xl leading-relaxed">
              Simulate paid media multipliers, fee deductions, and net cash take-home across TikTok Shop, Shopify, Etsy, and Stripe with 100% client-side precision.
            </p>
          </div>

          {/* Action & Quick Spec */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2 text-left sm:text-right text-xs">
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Tested Benchmark</span>
              <span className="font-semibold text-slate-900 tabular-nums">1.90x ROAS Floor</span>
            </div>
            <a
              href="/break-even-roas-calculator"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 active:bg-black text-white text-xs font-medium rounded-lg shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              <span>Launch Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 4. 10 Categories Grid (Inclusive Components Pseudo-Content Pattern) */}
      <section className="mb-12" aria-label="Tool Categories">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCategories.map((category) => {
            const liveTools = category.tools.filter(t => t.status === 'live');
            const comingSoonTools = category.tools.filter(t => t.status === 'coming-soon');

            return (
              <article
                key={category.id}
                className="relative bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 transition-all duration-150 hover:border-slate-400 hover:shadow-md focus-within:ring-2 focus-within:ring-slate-900 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200/60">
                        {getCategoryIcon(category.iconName)}
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-slate-900 tracking-tight font-sans">
                          {/* Semantic accessible link covering card */}
                          <a href={category.path} className="after:absolute after:inset-0 focus:outline-none hover:text-blue-600 transition-colors">
                            {category.name}
                          </a>
                        </h2>
                        <span className="text-[11px] text-slate-400 font-normal">
                          {liveTools.length > 0 ? `${liveTools.length} Live Tools Available` : 'Planned Suite'}
                        </span>
                      </div>
                    </div>

                    <div className="p-1.5 text-slate-400 group-hover:text-slate-900 rounded-lg transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 font-normal leading-relaxed mb-4">
                    {category.description}
                  </p>

                  {/* Sub-tools Chips (Interactive nested links with z-index elevation) */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-100 relative z-10">
                    <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mb-2">
                      Tools in this suite:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {category.tools.slice(0, 5).map(tool => (
                        <a
                          key={tool.id}
                          href={tool.path}
                          className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                            tool.status === 'live'
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium border border-slate-200/60'
                              : 'bg-slate-50 text-slate-500 hover:text-slate-800 border border-dashed border-slate-200'
                          }`}
                        >
                          {tool.status === 'live' ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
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
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {liveTools.length}/{category.tools.length} Ready
                  </span>
                  <span className="font-medium text-slate-800 inline-flex items-center space-x-1">
                    <span>Browse Suite</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Clean Value Pillars (Anti-AI-UI: Concrete proof, no hype) */}
      <section className="bg-white rounded-xl border border-slate-200/90 p-6 sm:p-8 mb-12 shadow-2xs" aria-labelledby="architecture-heading">
        <h2 id="architecture-heading" className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-6">
          Architectural Standard & Quality Guarantee
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/60 mt-0.5">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">100% Client-Side Execution</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Your private revenue, margins, and supplier unit costs never leave your browser. Zero server transmission, zero cloud databases, and zero tracking.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200/60 mt-0.5">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">Audited 2026 Fee Formulas</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Every calculation is backed by verified merchant schedules across TikTok Shop, Etsy, Shopify, Stripe, and Lemon Squeezy with passing unit test suites.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200/60 mt-0.5">
              <ShareIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">Reactive URL Permalinks</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Share scenarios effortlessly. All inputs cleanly serialize to query strings, letting teammates reproduce financial models with zero friction.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
