import React, { useState, useRef, useEffect, useMemo } from 'react';
import { CATEGORIES, CategoryDefinition, ToolItem } from '../../config/categories';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Check,
  Menu,
  X,
  Search
} from 'lucide-react';
import { CategoryHeaderSvg } from './CategoryHeaderSvg';

interface HeaderProps {
  currentPath: string;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  onOpenProModal: () => void;
}

/* --- AUTHENTIC COUNTRY SVG FLAGS --- */

const FlagUS: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 640 480" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <path fill="#bd3d44" d="M0 0h640v480H0"/>
    <path stroke="#fff" strokeWidth="37" d="M0 55.4h640M0 129.2h640M0 203.1h640M0 277h640M0 350.8h640M0 424.6h640"/>
    <path fill="#192f5d" d="M0 0h260v258.5H0z"/>
    <g fill="#fff">
      {[...Array(5)].map((_, r) => (
        <g key={r} transform={`translate(20, ${28 + r * 48})`}>
          {[...Array(6)].map((_, c) => (
            <circle key={c} cx={c * 40} cy="0" r="7" />
          ))}
        </g>
      ))}
      {[...Array(4)].map((_, r) => (
        <g key={r} transform={`translate(40, ${52 + r * 48})`}>
          {[...Array(5)].map((_, c) => (
            <circle key={c} cx={c * 40} cy="0" r="7" />
          ))}
        </g>
      ))}
    </g>
  </svg>
);

const FlagUK: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 30" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <clipPath id="uk-clip"><path d="M0 0v30h60V0z"/></clipPath>
    <path d="M0 0v30h60V0z" fill="#012169"/>
    <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6"/>
    <path d="M0 0l60 30m0-30L0 30" clipPath="url(#uk-clip)" stroke="#C8102E" strokeWidth="2"/>
    <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10"/>
    <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6"/>
  </svg>
);

const FlagEU: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 810 540" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect fill="#003399" width="810" height="540"/>
    <g fill="#ffcc00" transform="translate(405,270)">
      {[...Array(12)].map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x = Math.sin(angle) * 160;
        const y = -Math.cos(angle) * 160;
        return (
          <polygon
            key={i}
            points="0,-16 5,-4 16,-4 7,3 11,15 0,8 -11,15 -7,3 -16,-4 -5,-4"
            transform={`translate(${x},${y})`}
          />
        );
      })}
    </g>
  </svg>
);

const FlagCA: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 600 300" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="150" height="300" fill="#d80027"/>
    <rect x="150" width="300" height="300" fill="#ffffff"/>
    <rect x="450" width="150" height="300" fill="#d80027"/>
    <path fill="#d80027" d="M300 65 l16 32 26 -6 -10 26 30 14 -28 18 8 26 -22 -6 -12 36 -8 0 -12 -36 -22 6 8 -26 -28 -18 30 -14 -10 -26 26 6 16 -32 z M296 210 h8 v26 h-8 z"/>
  </svg>
);

const FlagAU: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 30" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="60" height="30" fill="#00008b"/>
    <g transform="scale(0.5)">
      <path d="M0 0v30h60V0z" fill="#012169"/>
      <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6"/>
      <path d="M0 0l60 30m0-30L0 30" stroke="#C8102E" strokeWidth="2"/>
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10"/>
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6"/>
    </g>
    <circle cx="15" cy="22" r="3.5" fill="#fff" />
    <circle cx="45" cy="7" r="1.5" fill="#fff"/>
    <circle cx="50" cy="11" r="1.5" fill="#fff"/>
    <circle cx="45" cy="22" r="1.5" fill="#fff"/>
    <circle cx="40" cy="16" r="1.5" fill="#fff"/>
    <circle cx="47" cy="17" r="1" fill="#fff"/>
  </svg>
);

const FlagPK: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 40" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="60" height="40" fill="#01411C"/>
    <rect width="15" height="40" fill="#FFFFFF"/>
    <circle cx="38" cy="20" r="11" fill="#FFFFFF"/>
    <circle cx="42" cy="16.5" r="9.5" fill="#01411C"/>
    <polygon
      fill="#FFFFFF"
      points="42,10 43.5,14 48,14 44.5,16.5 46,21 42,18 38,21 39.5,16.5 36,14 40.5,14"
      transform="rotate(22 42 15)"
    />
  </svg>
);

const FlagIN: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 40" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="60" height="13.33" y="0" fill="#FF9933"/>
    <rect width="60" height="13.34" y="13.33" fill="#FFFFFF"/>
    <rect width="60" height="13.33" y="26.67" fill="#138808"/>
    <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="0.9"/>
    <circle cx="30" cy="20" r="1" fill="#000080"/>
    <g stroke="#000080" strokeWidth="0.4">
      {[...Array(12)].map((_, i) => (
        <line
          key={i}
          x1="30"
          y1="15.2"
          x2="30"
          y2="24.8"
          transform={`rotate(${i * 15} 30 20)`}
        />
      ))}
    </g>
  </svg>
);

/* Category Typography & Tagline Mapping */
const getCategoryMetadata = (id: string) => {
  switch (id) {
    case 'marketing-advertising':
      return {
        tagline: 'Scale ad spend & ROAS',
        shortTitle: 'Marketing & Ads'
      };
    case 'ecommerce-shopify':
      return {
        tagline: 'Store margins & fees',
        shortTitle: 'E-Commerce'
      };
    case 'pdf-document':
      return {
        tagline: 'In-browser processing',
        shortTitle: 'PDF Tools'
      };
    case 'seo-website':
      return {
        tagline: 'Search & crawl audits',
        shortTitle: 'SEO & Web'
      };
    case 'image-media':
      return {
        tagline: 'Edit, convert, compress',
        shortTitle: 'Image & Media'
      };
    case 'developer-utilities':
      return {
        tagline: 'Format & debug code',
        shortTitle: 'Development'
      };
    case 'social-media':
      return {
        tagline: 'Audience & engagement',
        shortTitle: 'Social Media'
      };
    case 'everyday-calculators':
      return {
        tagline: 'Quick math & tax',
        shortTitle: 'Calculators'
      };
    case 'text-writing':
      return {
        tagline: 'Improve your content',
        shortTitle: 'Text & Writing'
      };
    case 'generators-converters':
      return {
        tagline: 'File & data helpers',
        shortTitle: 'Converters'
      };
    default:
      return {
        tagline: 'Calculators & tools',
        shortTitle: 'Utilities'
      };
  }
};

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  currency,
  onCurrencyChange,
  onOpenProModal
}) => {
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileActiveCategory, setMobileActiveCategory] = useState<CategoryDefinition | null>(null);

  // Global Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currencyRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar', region: 'United States', Flag: FlagUS },
    { code: 'GBP', symbol: '£', name: 'British Pound', region: 'United Kingdom', Flag: FlagUK },
    { code: 'EUR', symbol: '€', name: 'Euro', region: 'European Union', Flag: FlagEU },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', region: 'Canada', Flag: FlagCA },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', region: 'Australia', Flag: FlagAU },
    { code: 'PKR', symbol: 'Rs ', name: 'Pakistani Rupee', region: 'Pakistan', Flag: FlagPK },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee', region: 'India', Flag: FlagIN }
  ];

  const currentCurrencyObj = currencies.find(c => c.code === currency) || currencies[0];

  // Flattened searchable tools with keyword matching & live tool prioritization
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    const results: Array<{ tool: ToolItem; category: CategoryDefinition }> = [];

    for (const cat of CATEGORIES) {
      for (const t of cat.tools) {
        const matchesKeyword = t.keywords && t.keywords.some(k => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()));
        if (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.slug.toLowerCase().includes(q) ||
          cat.name.toLowerCase().includes(q) ||
          matchesKeyword
        ) {
          results.push({ tool: t, category: cat });
        }
      }
    }
    // Sort so live tools appear before coming-soon tools in search dropdown
    results.sort((a, b) => {
      if (a.tool.status === 'live' && b.tool.status !== 'live') return -1;
      if (a.tool.status !== 'live' && b.tool.status === 'live') return 1;
      return 0;
    });
    return results.slice(0, 10);
  }, [searchQuery]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };

    // Keyboard shortcut ⌘K or / to focus search
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setIsSearchFocused(false);
        setCategoriesOpen(false);
        setCurrencyOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMouseEnterCategories = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setCurrencyOpen(false);
    setIsSearchFocused(false);
    setCategoriesOpen(true);
  };

  const handleMouseLeaveCategories = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setCategoriesOpen(false);
    }, 180);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#1B1B1B] border-b border-[#3D3D3D] text-white">
      
      {/* 1. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 overflow-hidden">
        
        {/* Left: Brand Logo & Desktop Navigation */}
        <div className="flex items-center space-x-3 sm:space-x-5 xl:space-x-7 min-w-0">
          
          {/* Logo */}
          <a
            href="/"
            className="flex items-center space-x-2 text-white transition-opacity hover:opacity-90 py-0.5 shrink-0"
          >
            {/* Precision Geometric SVG Logomark in Matte Black & Charcoal */}
            <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#1B1B1B" stroke="#3D3D3D" strokeWidth="1.5"/>
              <path d="M10 9h12v3l-7 4 7 4v3H10v-3l7-4-7-4V9z" fill="#FFFFFF"/>
              <circle cx="22" cy="16" r="2" fill="#3D3D3D"/>
            </svg>
            <div className="flex flex-col">
              <span className="text-sm sm:text-lg font-medium tracking-tight text-white leading-tight">
                SwiftKitHub
              </span>
              <span className="text-[10px] text-slate-400 font-normal tracking-wider uppercase hidden sm:inline">
                ROAS & Ad Profit Tools
              </span>
            </div>
          </a>

          {/* Desktop Nav Items */}
          <nav
            ref={navRef}
            className="hidden lg:flex items-center space-x-0.5 xl:space-x-1"
            onMouseLeave={handleMouseLeaveCategories}
          >
            {/* 1. Home */}
            <a
              href="/"
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                currentPath === '/'
                  ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
              }`}
            >
              Home
            </a>

            {/* 2. Categories ▾ (Triggers Mega Menu) */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnterCategories}
            >
              <button
                type="button"
                onClick={() => {
                  setCurrencyOpen(false);
                  setIsSearchFocused(false);
                  setCategoriesOpen(!categoriesOpen);
                }}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all cursor-pointer ${
                  categoriesOpen || (currentPath.startsWith('/category/') && currentPath !== '/category/marketing-advertising-calculators' && currentPath !== '/category/ecommerce-shopify-calculators')
                    ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
                }`}
                aria-expanded={categoriesOpen}
              >
                <span>Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${categoriesOpen ? 'rotate-180 text-white' : 'text-slate-400'}`} />
              </button>
            </div>

            {/* 3. Marketing & Ads (General Category) */}
            <a
              href="/category/marketing-advertising-calculators"
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                currentPath === '/category/marketing-advertising-calculators' || currentPath === '/meta-ads-profit-calculator' || (currentPath === '/roas-calculator' && currentPath !== '/') || currentPath === '/cpm-cpc-ctr-calculator'
                  ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
              }`}
            >
              Marketing & Ads
            </a>

            {/* 4. E-Commerce (General Category) */}
            <a
              href="/category/ecommerce-shopify-calculators"
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                currentPath === '/category/ecommerce-shopify-calculators' || currentPath === '/dropshipping-profit-calculator' || currentPath.includes('tiktok') || currentPath.includes('shopify') || currentPath.includes('etsy') || currentPath.includes('stripe') || currentPath.includes('paypal') || currentPath === '/product-margin-calculator'
                  ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
              }`}
            >
              E-Commerce
            </a>

            {/* 5. Platform Fees */}
            <a
              href="/compare-platform-fees"
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                currentPath === '/compare-platform-fees'
                  ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
              }`}
            >
              Platform Fees
            </a>

            {/* 6. Formulas Guide (Visible on XL) */}
            <a
              href="/ecommerce-formulas-guide"
              className={`hidden xl:inline-block px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                currentPath === '/ecommerce-formulas-guide'
                  ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
              }`}
            >
              Formulas Guide
            </a>

            {/* 7. All Tools Directory */}
            <a
              href="/tools"
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                currentPath === '/tools'
                  ? 'text-white font-medium bg-white/[0.1] border border-white/[0.08] shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06] font-normal'
              }`}
            >
              All Tools
            </a>

          </nav>
        </div>

        {/* Right Actions: Global Search + Currency Selector + Mobile Hamburger */}
        <div className="flex items-center space-x-1 sm:space-x-3 shrink-0">
          
          {/* Desktop Global Search Bar */}
          <div ref={searchContainerRef} className="relative hidden md:block w-40 lg:w-48 xl:w-60">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  setCategoriesOpen(false);
                  setIsSearchFocused(true);
                }}
                placeholder="Search tools..."
                className="w-full bg-[#242424] text-white placeholder-slate-400 text-xs rounded-xl pl-9 pr-9 py-2 border border-[#383838] focus:border-slate-400 focus:bg-[#282828] focus:outline-none transition-all font-normal"
              />
              {!searchQuery && (
                <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white/5 border border-white/10 rounded pointer-events-none">
                  ⌘K
                </kbd>
              )}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-white p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Live Search Results Popover */}
            <AnimatePresence>
              {isSearchFocused && searchQuery.trim() && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-80 lg:w-96 bg-[#1B1B1B] border border-[#383838] rounded-2xl shadow-2xl p-2 z-50 text-xs divide-y divide-[#383838]"
                >
                  <div className="px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Search Results ({searchResults.length})</span>
                    <span>Press Esc to close</span>
                  </div>

                  <div className="pt-1 max-h-80 overflow-y-auto space-y-1">
                    {searchResults.length > 0 ? (
                      searchResults.map(({ tool, category }) => {
                        const meta = getCategoryMetadata(category.id);
                        return (
                          <a
                            key={tool.id}
                            href={tool.path}
                            onClick={() => {
                              setIsSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/10 transition-colors group cursor-pointer"
                          >
                            <div className="flex items-center space-x-2.5">
                              <CategoryHeaderSvg categoryId={category.id} className="w-7 h-7" />
                              <div className="text-left">
                                <div className="text-white font-normal text-xs group-hover:text-white transition-colors">
                                  {tool.name}
                                </div>
                                <div className="text-[10px] text-slate-400 font-normal">
                                  {meta.shortTitle}
                                </div>
                              </div>
                            </div>
                            <span className={`text-[9px] font-medium px-2 py-0.5 rounded-full ${
                              tool.status === 'live'
                                ? 'bg-[#2E2E2E] text-white border border-white/20'
                                : 'bg-[#1B1B1B] text-slate-400 border border-[#383838]'
                            }`}>
                              {tool.status === 'live' ? 'Live' : 'Preview'}
                            </span>
                          </a>
                        );
                      })
                    ) : (
                      <div className="p-4 text-center text-slate-400 text-xs font-normal">
                        No tools found matching "{searchQuery}"
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Currency Dropdown Popover */}
          <div ref={currencyRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setCategoriesOpen(false);
                setIsSearchFocused(false);
                setCurrencyOpen(!currencyOpen);
              }}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-normal text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer border border-[#383838]"
              aria-label="Select Currency"
              aria-expanded={currencyOpen}
            >
              <currentCurrencyObj.Flag className="w-4 h-3 rounded-[2px]" />
              <span className="font-mono font-medium text-white">{currentCurrencyObj.symbol}</span>
              <span className="font-normal text-slate-300 hidden sm:inline">{currentCurrencyObj.code}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${currencyOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {currencyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-60 bg-[#1B1B1B] border border-[#383838] rounded-2xl shadow-2xl p-2 z-50 text-xs text-white divide-y divide-[#383838]"
                >
                  <div className="px-2.5 py-1.5 text-[10px] uppercase font-medium text-slate-400 tracking-wider">
                    Select Currency & Region
                  </div>
                  <div className="pt-1 space-y-0.5">
                    {currencies.map(c => {
                      const isSelected = c.code === currency;
                      const FlagComp = c.Flag;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            onCurrencyChange(c.code);
                            setCurrencyOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#2E2E2E] text-white font-medium border border-white/20'
                              : 'text-slate-300 hover:bg-[#2E2E2E]/50 hover:text-white font-normal'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <FlagComp className="w-5 h-3.5 rounded-[2px]" />
                            <div>
                              <div className="flex items-center space-x-1.5">
                                <span className="font-medium text-white">{c.code}</span>
                                <span className="text-slate-400 text-[11px]">({c.symbol.trim()})</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block leading-tight">{c.name}</span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Search Button */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(true);
            }}
            className="md:hidden p-2 text-slate-300 hover:text-white"
            aria-label="Search tools"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-300 hover:text-white transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MULTITOOLS DESKTOP MEGA MENU (Categories ▾ Multi-Column Grid)          */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {categoriesOpen && (
          <>
            {/* Smooth Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="hidden lg:block fixed inset-0 top-[64px] bg-black/50 backdrop-blur-xs z-30"
              onClick={() => setCategoriesOpen(false)}
            />

            {/* Mega-Menu Floating Tray Container */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="hidden lg:block absolute top-full inset-x-0 bg-[#1B1B1B] border-b border-[#3D3D3D] shadow-2xl z-40 py-7 px-6 sm:px-8 select-none"
              onMouseEnter={() => {
                if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
              }}
              onMouseLeave={handleMouseLeaveCategories}
            >
              <div className="max-w-7xl mx-auto">
                
                {/* Mega Menu Top Kicker Bar */}
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#383838] text-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-white font-medium tracking-tight">
                      All 10 Tool Suites
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400 font-normal">
                      10 Specialized Suites • 100% Client-Side Privacy
                    </span>
                  </div>
                  <a
                    href="/tools"
                    onClick={() => setCategoriesOpen(false)}
                    className="text-white hover:text-slate-300 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>All Tools Directory</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* 10 Category Columns (5 columns × 2 rows grid) */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-7">
                  {CATEGORIES.map((category) => {
                    const meta = getCategoryMetadata(category.id);
                    // Prioritize live tools first, then upcoming tools
                    const liveTools = category.tools.filter(t => t.status === 'live');
                    const upcomingTools = category.tools.filter(t => t.status !== 'live');
                    const topTools = [...liveTools, ...upcomingTools].slice(0, 5);

                    return (
                      <div key={category.id} className="flex flex-col justify-between text-left group/col">
                        <div>
                          {/* Custom Beautiful SVG Category Header */}
                          <div className="flex items-start space-x-3 pb-2.5 mb-2.5 border-b border-[#383838]">
                            <CategoryHeaderSvg
                              categoryId={category.id}
                              className="w-9 h-9 group-hover/col:scale-105 transition-transform duration-200"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-[12px] font-medium text-white tracking-wider uppercase group-hover/col:text-slate-200 transition-colors leading-snug">
                                {meta.shortTitle}
                              </h4>
                              <p className="text-[11px] text-slate-400 font-normal leading-tight mt-0.5 truncate">
                                {meta.tagline}
                              </p>
                            </div>
                          </div>

                          {/* List of Top Tools */}
                          <ul className="space-y-1.5 mt-2">
                            {topTools.map((tool) => (
                              <li key={tool.id}>
                                <a
                                  href={tool.path}
                                  onClick={() => setCategoriesOpen(false)}
                                  className="text-[12px] text-slate-300 hover:text-white flex items-center justify-between py-0.5 transition-colors group/item font-normal"
                                >
                                  <span className="truncate pr-1 group-hover/item:text-white">
                                    {tool.name}
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* View All Category Link */}
                        <a
                          href={category.path}
                          onClick={() => setCategoriesOpen(false)}
                          className="inline-flex items-center space-x-1 text-[11px] font-normal text-slate-400 hover:text-white transition-colors mt-3 pt-2 border-t border-[#383838]/60 cursor-pointer"
                        >
                          <span>View all</span>
                          <ArrowRight className="w-3 h-3" />
                        </a>
                      </div>
                    );
                  })}
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* 3. MULTITOOLS MOBILE DRAWER MENU (Compact Header + Drilldown Menu)       */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-x-0 top-14 sm:top-16 bottom-0 bg-[#1B1B1B] border-t border-[#3D3D3D] z-50 overflow-y-auto p-4 flex flex-col text-white"
          >
            {/* Search Input at Top */}
            <div className="relative mb-4">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all tools..."
                className="w-full bg-[#1B1B1B] text-white placeholder-slate-400 text-sm rounded-xl pl-9 pr-9 py-2.5 border border-[#3D3D3D] focus:border-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* If Mobile User is actively searching, show instant search list */}
            {searchQuery.trim() ? (
              <div className="space-y-1">
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">
                  Search Results ({searchResults.length})
                </div>
                {searchResults.map(({ tool, category }) => {
                  const meta = getCategoryMetadata(category.id);
                  return (
                    <a
                      key={tool.id}
                      href={tool.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#242424] border border-[#383838] text-left hover:bg-[#2E2E2E]"
                    >
                      <div className="flex items-center space-x-3">
                        <CategoryHeaderSvg categoryId={category.id} className="w-8 h-8" />
                        <div>
                          <div className="text-sm font-medium text-white">{tool.name}</div>
                          <div className="text-xs text-slate-400 font-normal">{meta.shortTitle}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </a>
                  );
                })}
              </div>
            ) : mobileActiveCategory ? (
              /* Mobile Screen 2: Drilldown Category Detail */
              <div className="flex flex-col flex-1">
                <button
                  type="button"
                  onClick={() => setMobileActiveCategory(null)}
                  className="flex items-center space-x-2 text-sm font-medium text-white hover:text-slate-300 mb-4 py-1 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Categories</span>
                </button>

                {/* Category Header */}
                <div className="flex items-center space-x-3 pb-3 mb-3 border-b border-[#383838]">
                  <CategoryHeaderSvg categoryId={mobileActiveCategory.id} className="w-11 h-11" />
                  <div>
                    <h3 className="text-base font-medium text-white">{mobileActiveCategory.name}</h3>
                    <p className="text-xs text-slate-400 font-normal">{getCategoryMetadata(mobileActiveCategory.id).tagline}</p>
                  </div>
                </div>

                {/* Category Tools List */}
                <div className="space-y-1.5 flex-1">
                  {mobileActiveCategory.tools.map((tool) => (
                    <a
                      key={tool.id}
                      href={tool.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#242424] border border-[#383838] hover:bg-[#2E2E2E] text-left"
                    >
                      <div>
                        <div className="text-sm font-medium text-white">{tool.name}</div>
                        <div className="text-xs text-slate-400 line-clamp-1 font-normal">{tool.description}</div>
                      </div>
                      {tool.status === 'live' ? (
                        <span className="text-[10px] font-medium text-white bg-[#2E2E2E] border border-white/20 px-2 py-0.5 rounded-full shrink-0">
                          Live
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-normal shrink-0">
                          Phase 2
                        </span>
                      )}
                    </a>
                  ))}
                </div>

                {/* View All Button */}
                <a
                  href={mobileActiveCategory.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 bg-[#2E2E2E] hover:bg-[#383838] text-white font-medium text-center rounded-xl block mt-4 border border-white/20"
                >
                  View all {mobileActiveCategory.name} →
                </a>
              </div>
            ) : (
              /* Mobile Screen 1: Top Navigation Links + All Categories List */
              <div className="space-y-4">
                
                {/* Quick Navigation Items */}
                <div className="grid grid-cols-2 gap-2 pb-3 border-b border-[#383838]">
                  <a
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl bg-[#242424] border border-[#383838] text-xs font-normal text-white hover:bg-[#2E2E2E] text-center"
                  >
                    Home
                  </a>
                  <a
                    href="/category/marketing-advertising-calculators"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl bg-[#242424] border border-[#383838] text-xs font-normal text-white hover:bg-[#2E2E2E] text-center"
                  >
                    Marketing & Ads
                  </a>
                  <a
                    href="/category/ecommerce-shopify-calculators"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl bg-[#242424] border border-[#383838] text-xs font-normal text-white hover:bg-[#2E2E2E] text-center"
                  >
                    E-Commerce
                  </a>
                  <a
                    href="/compare-platform-fees"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-xl bg-[#242424] border border-[#383838] text-xs font-normal text-white hover:bg-[#2E2E2E] text-center"
                  >
                    Platform Fees
                  </a>
                  <a
                    href="/ecommerce-formulas-guide"
                    onClick={() => setMobileMenuOpen(false)}
                    className="col-span-2 p-2.5 rounded-xl bg-[#242424] border border-[#383838] text-xs font-normal text-slate-300 hover:text-white hover:bg-[#2E2E2E] text-center"
                  >
                    Formulas & Guide →
                  </a>
                  <a
                    href="/tools"
                    onClick={() => setMobileMenuOpen(false)}
                    className="col-span-2 p-2.5 rounded-xl bg-[#242424] border border-[#383838] text-xs font-medium text-white hover:bg-[#2E2E2E] text-center"
                  >
                    All 10 Tool Suites Directory →
                  </a>
                </div>

                {/* Category Drilldown List */}
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">
                    Browse Categories
                  </div>
                  <div className="space-y-1.5">
                    {CATEGORIES.map((category) => {
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setMobileActiveCategory(category)}
                          className="w-full flex items-center justify-between p-3 rounded-xl bg-[#242424] border border-[#383838] hover:bg-[#2E2E2E] transition-colors cursor-pointer text-left"
                        >
                          <div className="flex items-center space-x-3">
                            <CategoryHeaderSvg categoryId={category.id} className="w-9 h-9" />
                            <div>
                              <div className="text-sm font-medium text-white">{category.name}</div>
                              <div className="text-[11px] text-slate-400 font-normal">{category.tools.length} Tools</div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Drawer Footer Trust Badge */}
                <div className="pt-4 mt-4 border-t border-[#383838]">
                  <div className="p-3 rounded-xl bg-[#242424] border border-[#383838] text-[11px] text-slate-400 text-center leading-tight font-normal">
                    100% In-Browser Execution. Zero Cloud Storage.
                  </div>
                </div>

              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
};
