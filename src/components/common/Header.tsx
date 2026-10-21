import React, { useState, useRef, useEffect } from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { CATEGORIES } from '../../config/categories';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Calculator,
  Download,
  ArrowRight,
  TrendingUp,
  ShoppingCart,
  FileText,
  Globe,
  Code2,
  Share2,
  Check,
  Menu,
  X,
  Layers,
  Sparkles
} from 'lucide-react';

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
  const [activeMenu, setActiveMenu] = useState<'suites' | 'marketing' | 'ecommerce' | null>(null);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currencyRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar', region: 'United States' },
    { code: 'GBP', symbol: '£', name: 'British Pound', region: 'United Kingdom' },
    { code: 'EUR', symbol: '€', name: 'Euro', region: 'European Union' },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', region: 'Canada' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', region: 'Australia' }
  ];

  const currentCurrencyObj = currencies.find(c => c.code === currency) || currencies[0];

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Smooth hover handlers with debounced exit so menu doesn't flicker
  const handleMouseEnter = (menu: 'suites' | 'marketing' | 'ecommerce') => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setActiveMenu(menu);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 200);
  };

  const marketingCategory = CATEGORIES.find(c => c.id === 'marketing-advertising');
  const ecommerceCategory = CATEGORIES.find(c => c.id === 'ecommerce-shopify');

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* 1. Brand Logo */}
        <div className="flex items-center space-x-8">
          <a
            href="/"
            className="flex items-center space-x-2.5 text-slate-900 font-medium tracking-tight hover:text-slate-600 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center text-sm font-semibold shadow-xs font-sans">
              Σ
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-slate-900 leading-none">ROAS & Profit OS</span>
              <span className="text-[10px] text-slate-400 font-normal mt-0.5 hidden sm:inline">2026 Unit Economics</span>
            </div>
          </a>

          {/* 2. Desktop Navigation with Animated Hover-Expand Mega-Menus */}
          <nav ref={navRef} className="hidden lg:flex items-center space-x-1" onMouseLeave={handleMouseLeave}>
            {/* Nav Item: Tool Suites (Hover / Click Expand) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('suites')}
            >
              <button
                type="button"
                onClick={() => setActiveMenu(activeMenu === 'suites' ? null : 'suites')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeMenu === 'suites' || currentPath === '/'
                    ? 'text-slate-900 bg-slate-100 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                aria-expanded={activeMenu === 'suites'}
              >
                <span>All 10 Suites</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${activeMenu === 'suites' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Nav Item: Marketing (Hover / Click Expand) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('marketing')}
            >
              <button
                type="button"
                onClick={() => setActiveMenu(activeMenu === 'marketing' ? null : 'marketing')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeMenu === 'marketing' || currentPath.includes('roas') || currentPath.includes('cpm')
                    ? 'text-slate-900 bg-slate-100 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                aria-expanded={activeMenu === 'marketing'}
              >
                <span>Marketing</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${activeMenu === 'marketing' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Nav Item: E-Commerce (Hover / Click Expand) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('ecommerce')}
            >
              <button
                type="button"
                onClick={() => setActiveMenu(activeMenu === 'ecommerce' ? null : 'ecommerce')}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeMenu === 'ecommerce' || currentPath.includes('fee') || currentPath.includes('dropshipping')
                    ? 'text-slate-900 bg-slate-100 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                aria-expanded={activeMenu === 'ecommerce'}
              >
                <span>E-Commerce</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${activeMenu === 'ecommerce' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Direct Link: Compare Platform Fees */}
            <a
              href="/compare-platform-fees"
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                currentPath === '/compare-platform-fees'
                  ? 'text-slate-900 bg-slate-100 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Compare Fees
            </a>

            {/* Direct Link: Formulas Guide */}
            <a
              href="/ecommerce-formulas-guide"
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                currentPath === '/ecommerce-formulas-guide'
                  ? 'text-slate-900 bg-slate-100 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Formulas Guide
            </a>
          </nav>
        </div>

        {/* 3. Right Utility Bar: Currency Dropdown & Pro Button */}
        <div className="flex items-center space-x-3">
          {/* Currency Dropdown Selector */}
          <div className="relative" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setCurrencyOpen(!currencyOpen)}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-medium rounded-lg border border-slate-200 shadow-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              aria-label="Select Currency"
              aria-expanded={currencyOpen}
            >
              <span className="font-semibold text-slate-900">{currentCurrencyObj.symbol}</span>
              <span className="text-slate-600">{currentCurrencyObj.code}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${currencyOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Currency Dropdown Menu */}
            <AnimatePresence>
              {currencyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-50 text-xs"
                >
                  <div className="px-2.5 py-1 text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                    Select Display Currency
                  </div>
                  {currencies.map(c => {
                    const isSelected = c.code === currency;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          onCurrencyChange(c.code);
                          setCurrencyOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                          isSelected
                            ? 'bg-slate-100 text-slate-900 font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 font-normal'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-slate-900 w-5">{c.symbol}</span>
                          <div>
                            <span className="font-medium">{c.code}</span>
                            <span className="text-[10px] text-slate-400 block leading-tight">{c.name}</span>
                          </div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pro Toolkit Action */}
          <button
            onClick={onOpenProModal}
            className="hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 active:bg-black text-white text-xs font-medium rounded-lg shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            <Download className="w-3.5 h-3.5 text-slate-300" />
            <span>Pro Toolkit ($19)</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* 4. Full-Width Animated Hover-Expand Mega-Menu (Framer Motion) */}
      <AnimatePresence>
        {activeMenu && (
          <>
            {/* Smooth Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="hidden lg:block fixed inset-0 top-16 bg-slate-900/20 backdrop-blur-2xs z-30"
              onClick={() => setActiveMenu(null)}
            />

            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="hidden lg:block absolute top-16 inset-x-0 bg-white border-b border-slate-200 shadow-2xl z-40"
              onMouseEnter={() => {
                if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
              }}
              onMouseLeave={handleMouseLeave}
            >
            <div className="max-w-7xl mx-auto px-6 py-6">
              {/* Menu Variant 1: All 10 Suites */}
              {activeMenu === 'suites' && (
                <div className="grid grid-cols-12 gap-6">
                  {/* Left Highlight Card */}
                  <div className="col-span-3 bg-slate-50 border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-medium mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>10 General Suites</span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 mb-1">
                        Tools Directory
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed font-normal">
                        Explore dedicated mathematical calculators, fee audit models, and document tools. 100% client-side privacy.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-200/60">
                      <a
                        href="/"
                        className="text-xs font-semibold text-slate-900 hover:text-blue-600 inline-flex items-center space-x-1"
                      >
                        <span>View Full Catalog</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Right Categories Grid */}
                  <div className="col-span-9 grid grid-cols-3 gap-3">
                    {CATEGORIES.map(category => {
                      const liveCount = category.tools.filter(t => t.status === 'live').length;
                      return (
                        <a
                          key={category.id}
                          href={category.path}
                          onClick={() => setActiveMenu(null)}
                          className="p-3 rounded-lg border border-slate-100 bg-slate-50/80 hover:border-slate-300 hover:bg-slate-100 transition-all group"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 group-hover:text-blue-600 mb-0.5">
                            <span>{category.name}</span>
                            <span className="text-[10px] text-slate-400 font-normal tabular-nums">
                              {liveCount > 0 ? `${liveCount} live` : 'Roadmap'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-1 font-normal">
                            {category.description}
                          </p>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Menu Variant 2: Marketing Calculators */}
              {activeMenu === 'marketing' && marketingCategory && (
                <div className="grid grid-cols-12 gap-6">
                  {/* Left Column */}
                  <div className="col-span-4 bg-slate-50 border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider block mb-2">
                        Paid Media Benchmarks
                      </span>
                      <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
                        Performance Attribution Engine
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Calculate exact minimum ROAS thresholds and maximum customer acquisition costs across Meta, TikTok, and Google Ads before launching ad budget.
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-slate-900">
                      <span>Break-Even ROAS Floor: 1.90x</span>
                      <a href={marketingCategory.path} className="hover:text-blue-600 flex items-center space-x-1">
                        <span>All Marketing Tools</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Right Tools Grid */}
                  <div className="col-span-8 grid grid-cols-2 gap-3">
                    {marketingCategory.tools.map(tool => (
                      <a
                        key={tool.id}
                        href={tool.path}
                        className="p-3 rounded-lg border border-slate-100 hover:border-slate-300 bg-white hover:bg-slate-50/70 transition-all group"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-900 group-hover:text-blue-600 mb-1">
                          <span>{tool.name}</span>
                          {tool.status === 'live' ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[9px] font-medium border border-emerald-200">
                              Live
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[9px] font-medium border border-amber-200">
                              Phase 2
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-1 font-normal">
                          {tool.description}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Menu Variant 3: E-Commerce & Platform Fees */}
              {activeMenu === 'ecommerce' && ecommerceCategory && (
                <div className="grid grid-cols-12 gap-6">
                  {/* Left Column */}
                  <div className="col-span-4 bg-slate-50 border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider block mb-2">
                        Marketplace Economics
                      </span>
                      <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
                        Platform Take-Rate Schedules
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Audited against official 2026 merchant fee schedules for TikTok Shop, Shopify Payments, Etsy, Stripe, and Lemon Squeezy.
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-slate-900">
                      <span>9 Active Calculators</span>
                      <a href={ecommerceCategory.path} className="hover:text-blue-600 flex items-center space-x-1">
                        <span>Browse Suite</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Right Tools Grid */}
                  <div className="col-span-8 grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                    {ecommerceCategory.tools.map(tool => (
                      <a
                        key={tool.id}
                        href={tool.path}
                        className="p-3 rounded-lg border border-slate-100 hover:border-slate-300 bg-white hover:bg-slate-50/70 transition-all group"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-900 group-hover:text-blue-600 mb-1">
                          <span>{tool.name}</span>
                          {tool.status === 'live' ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[9px] font-medium border border-emerald-200">
                              Live
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[9px] font-medium border border-amber-200">
                              Upcoming
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-1 font-normal">
                          {tool.description}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 5. Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-6 space-y-4"
          >
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              Browse Categories
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.slice(0, 6).map(c => (
                <a
                  key={c.id}
                  href={c.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg bg-slate-50 text-xs font-medium text-slate-800 hover:bg-slate-100"
                >
                  {c.name}
                </a>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col space-y-2 text-xs font-medium text-slate-700">
              <a href="/break-even-roas-calculator" className="py-1">Break-Even ROAS Tool</a>
              <a href="/compare-platform-fees" className="py-1">Compare Platform Fees</a>
              <a href="/ecommerce-formulas-guide" className="py-1">Formulas & Tactics Guide</a>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenProModal();
                }}
                className="w-full py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg text-center"
              >
                Get Pro Seller Toolkit ($19)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
