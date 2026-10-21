import React, { useState } from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { ChevronDown, Calculator, ShieldCheck, Download, ExternalLink } from 'lucide-react';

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
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border shadow-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Tool Switcher */}
        <div className="flex items-center space-x-4">
          <a href="/" className="flex items-center space-x-2.5 text-slate-900 font-medium tracking-tight hover:text-brand-600 transition-colors">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-semibold shadow-subtle font-sans">
              Σ
            </div>
            <span className="text-base font-medium tracking-tight text-slate-900 hidden sm:inline">ROAS & Profit OS</span>
          </a>

          {/* Quick Tool Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-subtle hover:bg-slate-200/70 rounded-xl border border-border transition-colors shadow-xs"
              aria-expanded={dropdownOpen}
              aria-label="Select calculator route"
            >
              <Calculator className="w-4 h-4 text-slate-500" />
              <span>Switch Calculator</span>
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-surface rounded-2xl border border-border shadow-xl p-2.5 z-50 max-h-96 overflow-y-auto">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium px-3 py-1.5">
                    Core ROAS & Profit Tools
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
