import React, { useState } from 'react';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { CategoryDefinition, ToolItem, CATEGORIES } from '../../config/categories';
import { ArrowRight, Search, CheckCircle2, Clock, Sparkles } from 'lucide-react';

interface CategoryHubPageProps {
  category: CategoryDefinition;
}

export const CategoryHubPage: React.FC<CategoryHubPageProps> = ({ category }) => {
  const [filter, setFilter] = useState<'all' | 'live' | 'coming-soon'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = category.tools.filter(tool => {
    const matchesFilter = filter === 'all' || tool.status === filter;
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const liveCount = category.tools.filter(t => t.status === 'live').length;
  const comingSoonCount = category.tools.filter(t => t.status === 'coming-soon').length;

  return (
    <div className="max-w-6xl mx-auto py-4">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs items={[{ label: category.name }]} />

      {/* 2. Compact Above-the-Fold Header */}
      <div className="mb-8 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 mb-1.5 block">
              Tool Suite • {liveCount} Live • {comingSoonCount} Upcoming
            </span>
            <h1 className="text-2xl sm:text-3xl font-light text-slate-900 tracking-tight font-sans">
              {category.name}
            </h1>
            <p className="text-sm text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
              {category.description}
            </p>
          </div>

          {/* Quick Category Jump Dropdown */}
          <div className="shrink-0">
            <label htmlFor="category-select" className="sr-only">Switch Category</label>
            <select
              id="category-select"
              value={category.slug}
              onChange={(e) => {
                const target = CATEGORIES.find(c => c.slug === e.target.value);
                if (target) window.location.href = target.path;
              }}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 shadow-2xs hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3. Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                filter === 'all'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              All Tools ({category.tools.length})
            </button>
            <button
              onClick={() => setFilter('live')}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                filter === 'live'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Now ({liveCount})
            </button>
            <button
              onClick={() => setFilter('coming-soon')}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                filter === 'coming-soon'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              In Pipeline ({comingSoonCount})
            </button>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tools in this category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* 4. Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {filteredTools.map((tool) => {
          const isLive = tool.status === 'live';
          return (
            <article
              key={tool.id}
              className={`relative flex flex-col justify-between p-5 rounded-xl border bg-white transition-all duration-150 focus-within:ring-2 focus-within:ring-slate-900 ${
                isLive
                  ? 'border-slate-200/90 hover:border-slate-400 hover:shadow-md hover:-translate-y-0.5'
                  : 'border-slate-200/70 hover:border-slate-300 hover:shadow-sm opacity-90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  {isLive ? (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[10px] font-medium">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span>Live Tool</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 text-[10px] font-medium">
                      <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                      <span>{tool.estimatedTime || 'Coming Soon'}</span>
                    </span>
                  )}

                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                </div>

                <h3 className="text-sm font-semibold text-slate-900 tracking-tight mb-1">
                  <a href={tool.path} className="after:absolute after:inset-0 focus:outline-none hover:text-blue-600 transition-colors">
                    {tool.name}
                  </a>
                </h3>
                <p className="text-xs text-slate-500 font-normal leading-relaxed line-clamp-2">
                  {tool.description}
                </p>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Deterministic Client-Side</span>
                <span className="font-medium text-slate-700">
                  {isLive ? 'Launch Tool →' : 'View Spec →'}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {filteredTools.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200 p-8">
          <p className="text-sm text-slate-600">No tools matched your search query in this category.</p>
          <button
            onClick={() => { setFilter('all'); setSearchQuery(''); }}
            className="mt-3 text-xs font-medium text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};
