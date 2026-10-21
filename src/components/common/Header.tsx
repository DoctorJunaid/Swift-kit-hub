import React, { useState } from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { CATEGORIES } from '../../config/categories';
import { ChevronDown, Calculator, ShieldCheck, Download, ExternalLink, Grid } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  onOpenProModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  currency,
  onCurrencyChange,
  onOpenProModal
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currencies = [
    { code: 'USD', symbol: '$', label: 'USD ($)' },
    { code: 'GBP', symbol: '£', label: 'GBP (£)' },
    { code: 'EUR', symbol: '€', label: 'EUR (€)' },
    { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)' },
    { code: 'AUD', symbol: 'A$', label: 'AUD (A$)' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Desktop Navigation */}
        <div className="flex items-center space-x-6">
          <a href="/" className="flex items-center space-x-2.5 text-slate-900 font-medium tracking-tight hover:text-slate-600 transition-colors">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-semibold shadow-xs font-sans">
              Σ
            </div>
            <span className="text-base font-medium tracking-tight text-slate-900 hidden sm:inline">ROAS & Profit OS</span>
          </a>

          {/* Quick Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-1 text-xs font-medium text-slate-600">
            <a
              href="/"
              className={`px-3 py-1.5 rounded-lg transition-colors ${currentPath === '/' ? 'text-slate-900 bg-slate-100 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
            >
              All Suites
            </a>
            <a
              href="/category/marketing-advertising-calculators"
              className={`px-3 py-1.5 rounded-lg transition-colors ${currentPath.includes('marketing') ? 'text-slate-900 bg-slate-100 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
            >
              Marketing
            </a>
            <a
              href="/category/ecommerce-shopify-calculators"
              className={`px-3 py-1.5 rounded-lg transition-colors ${currentPath.includes('ecommerce') ? 'text-slate-900 bg-slate-100 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
            >
              E-Commerce
            </a>
            <a
              href="/compare-platform-fees"
              className={`px-3 py-1.5 rounded-lg transition-colors ${currentPath === '/compare-platform-fees' ? 'text-slate-900 bg-slate-100 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'}`}
            >
              Compare Fees
            </a>
          </nav>

          {/* Quick Tool Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100/80 hover:bg-slate-200/70 rounded-xl border border-slate-200 transition-colors shadow-2xs"
              aria-expanded={dropdownOpen}
              aria-label="Select calculator or category"
            >
              <Calculator className="w-3.5 h-3.5 text-slate-500" />
              <span>Tools Directory</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-2.5 z-50 max-h-96 overflow-y-auto">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-3 py-1.5 flex items-center justify-between">
                    <span>10 Tool Suites</span>
                    <a href="/" className="text-blue-600 hover:underline normal-case font-medium text-[11px]">View All</a>
                  </div>
                  <div className="grid grid-cols-1 gap-0.5 mb-2">
                    {CATEGORIES.slice(0, 5).map(cat => (
                      <a
                        key={cat.id}
                        href={cat.path}
                        onClick={() => setDropdownOpen(false)}
                        className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          currentPath === cat.path ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {cat.tools.filter(t => t.status === 'live').length} live
                        </span>
                      </a>
                    ))}
                  </div>

                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-3 pt-2.5 py-1.5 border-t border-slate-100">
                    Active Precision Tools
                  </div>
                  {ALL_ROUTES.filter(r => r.category === 'core').map(route => (
                    <a
                      key={route.slug || 'home'}
                      href={route.path}
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        currentPath === route.path ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-700 hover:bg-subtle font-normal'
                      }`}
                    >
                      <span className="truncate">{route.targetKeyword}</span>
                      {currentPath === route.path && <span className="w-2 h-2 rounded-full bg-brand-600 ml-2" />}
                    </a>
                  ))}

                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium px-3 pt-3 py-1.5 border-t border-border mt-1.5">
                    Platform Fee Calculators
                  </div>
                  {ALL_ROUTES.filter(r => r.category === 'platform').map(route => (
                    <a
                      key={route.slug}
                      href={route.path}
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        currentPath === route.path ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-700 hover:bg-subtle font-normal'
                      }`}
                    >
                      <span className="truncate">{route.targetKeyword}</span>
                      {currentPath === route.path && <span className="w-2 h-2 rounded-full bg-brand-600 ml-2" />}
                    </a>
                  ))}

                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium px-3 pt-3 py-1.5 border-t border-border mt-1.5">
                    Comparisons & Reference
                  </div>
                  {ALL_ROUTES.filter(r => r.category === 'guide').map(route => (
                    <a
                      key={route.slug}
                      href={route.path}
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        currentPath === route.path ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-700 hover:bg-subtle font-normal'
                      }`}
                    >
                      <span className="truncate">{route.targetKeyword}</span>
                      {currentPath === route.path && <span className="w-2 h-2 rounded-full bg-brand-600 ml-2" />}
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Currency & Pro Action */}
        <div className="flex items-center space-x-3">
          {/* Currency Toggle */}
          <div className="flex items-center bg-subtle rounded-xl border border-border p-0.5">
            {currencies.map(c => (
              <button
                key={c.code}
                onClick={() => onCurrencyChange(c.code)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors tabular-nums ${
                  currency === c.code
                    ? 'bg-surface text-slate-900 shadow-subtle'
                    : 'text-slate-600 hover:text-slate-900 font-normal'
                }`}
                title={c.label}
              >
                {c.symbol}
              </button>
            ))}
          </div>

          {/* Pro Toolkit CTA Button */}
          <button
            onClick={onOpenProModal}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-xl shadow-subtle transition-all duration-150 active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-brand-400" />
            <span>Pro Toolkit ($19)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
