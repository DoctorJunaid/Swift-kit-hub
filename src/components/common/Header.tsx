import React, { useState, useRef, useEffect } from 'react';
import {
  CATEGORIES,
  ALL_REGISTRY_TOOLS,
  getCategoryPalette,
  getPinnedToolIds,
  togglePinnedToolId,
  CURRENCY_MAP,
  LIVE_TOOLS_COUNT,
  TOTAL_TOOLS_COUNT,
} from '../../lib/tools-registry';
import {
  ChevronDown,
  ArrowRight,
  Check,
  Menu,
  X,
  Search,
  Bookmark,
  Sun,
  Moon,
} from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  onOpenProModal: () => void;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

/* --- COMPACT COUNTRY FLAGS --- */
const FlagIcon: React.FC<{ code: string }> = ({ code }) => {
  switch (code) {
    case 'GBP':
      return <span className="text-xs leading-none" aria-hidden="true">🇬🇧</span>;
    case 'EUR':
      return <span className="text-xs leading-none" aria-hidden="true">🇪🇺</span>;
    case 'CAD':
      return <span className="text-xs leading-none" aria-hidden="true">🇨🇦</span>;
    case 'AUD':
      return <span className="text-xs leading-none" aria-hidden="true">🇦🇺</span>;
    case 'PKR':
      return <span className="text-xs leading-none" aria-hidden="true">🇵🇰</span>;
    case 'INR':
      return <span className="text-xs leading-none" aria-hidden="true">🇮🇳</span>;
    default:
      return <span className="text-xs leading-none" aria-hidden="true">🇺🇸</span>;
  }
};

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  currency,
  onCurrencyChange,
  onOpenCommandPalette,
  theme = 'light',
  onToggleTheme,
}) => {
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [isPinsOpen, setIsPinsOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => getPinnedToolIds());

  const lastScrollY = useRef(0);
  const megaRef = useRef<HTMLDivElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const currRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncPins = () => setPinnedIds(getPinnedToolIds());
    window.addEventListener('swiftkithub-pins-updated', syncPins);
    return () => window.removeEventListener('swiftkithub-pins-updated', syncPins);
  }, []);

  // Scroll behavior: on mobile/tablet (<1024px) hide on scroll down & reveal on scroll up (250ms); on desktop shrink smoothly
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsCompact(y > 24);
      if (window.innerWidth < 1024 && !isMobileOpen) {
        if (y > 40 && y > lastScrollY.current + 4) {
          setIsHidden(true);
        } else if (y < lastScrollY.current - 4 || y <= 40) {
          setIsHidden(false);
        }
      } else {
        setIsHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobileOpen]);

  // Sync data-header-hidden attribute on root document and broadcast visibility event for sticky HUDs
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.headerHidden = isHidden ? 'true' : 'false';
      window.dispatchEvent(
        new CustomEvent('swiftkithub-header-visibility', { detail: { hidden: isHidden } })
      );
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.headerHidden = 'false';
      }
    };
  }, [isHidden]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setIsMegaOpen(false);
      if (pinsRef.current && !pinsRef.current.contains(e.target as Node)) setIsPinsOpen(false);
      if (currRef.current && !currRef.current.contains(e.target as Node)) setIsCurrencyOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const pinnedTools = pinnedIds
    .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const activeCurr = CURRENCY_MAP[currency] || CURRENCY_MAP.USD;

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'All Tools', path: '/tools' },
    { label: 'Platform Fees', path: '/compare-platform-fees' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 bg-[#111113]/95 backdrop-blur-[14px] border-b border-white/10 text-[#F3F2EE] transition-transform duration-250 ease-[var(--ease-out)] ${
        isHidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-2.5 transition-all duration-200 h-14 ${
          isCompact ? 'md:h-[60px]' : 'md:h-[68px] lg:h-[72px]'
        }`}
      >
        {/* LEFT: Brand Mark + Wordmark + Center Nav */}
        <div className="flex items-center gap-3 xl:gap-7 min-w-0">
          {/* Tablet (<1024px, >=768px) Slide-Over Drawer Button */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-label="Open navigation drawer"
            className="hidden md:inline-flex lg:hidden min-w-[44px] min-h-[44px] rounded-full bg-[#1B1B1F] border border-white/10 items-center justify-center text-white cursor-pointer"
          >
            {isMobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <a
            href="/"
            className="flex items-center gap-2.5 text-[#F3F2EE] hover:opacity-95 transition-opacity shrink-0 group min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-[12px] bg-[#1B1B1F] border border-white/15 flex items-center justify-center shadow-inner group-hover:border-[#FFC21A]/60 transition-colors">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
                <path d="M9 8h14v3.2l-7.5 4.8 7.5 4.8V24H9v-3.2l7.5-4.8L9 11.2V8z" fill="#FFFFFF" />
                <circle cx="23" cy="16" r="2.2" fill="#FFC21A" />
              </svg>
            </div>
            <div className="hidden min-[360px]:flex flex-col">
              <span className="font-display font-bold text-base sm:text-[19px] tracking-[-0.03em] text-white leading-none">
                SwiftKitHub
              </span>
            </div>
          </a>

          {/* Desktop Navigation Pills */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Main Navigation">
            <a
              href="/"
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all nav-roll-link ${
                currentPath === '/'
                  ? 'bg-[#1B1B1F] text-white border border-white/10 shadow-xs'
                  : 'text-[#F3F2EE]/75 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <span className="nav-roll-text" data-text="Home">
                Home
              </span>
            </a>

            {/* 10-Tile Categories Mega-Menu Trigger */}
            <div
              ref={megaRef}
              className="relative"
              onMouseEnter={() => setIsMegaOpen(true)}
              onMouseLeave={() => setIsMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsMegaOpen(!isMegaOpen)}
                aria-expanded={isMegaOpen}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  currentPath.startsWith('/category/') || isMegaOpen
                    ? 'bg-[#1B1B1F] text-white border border-white/10'
                    : 'text-[#F3F2EE]/75 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <span>Categories</span>
                <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 text-[#FFC21A]">
                  10
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isMegaOpen ? 'rotate-180 text-[#FFC21A]' : 'text-[#8C8A83]'
                  }`}
                />
              </button>

              {/* Mega-Menu 10-Tile Grid */}
              {isMegaOpen && (
                <div className="absolute left-0 top-full pt-2.5 w-[880px] xl:w-[980px] z-50">
                  <div className="rounded-[24px] bg-[#141417] border border-white/15 shadow-[0_28px_60px_-10px_rgba(0,0,0,0.75)] p-5">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/10">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8C8A83]">
                          THE WORKBENCH — 10 SPECIALIZED SUITES • {LIVE_TOOLS_COUNT} LIVE • {TOTAL_TOOLS_COUNT} TOTAL
                        </span>
                      </div>
                      <a
                        href="/tools"
                        onClick={() => setIsMegaOpen(false)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#FFC21A] hover:underline"
                      >
                        <span>Open Full Directory</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="grid grid-cols-2 xl:grid-cols-5 gap-2.5">
                      {CATEGORIES.map((cat) => {
                        const pal = getCategoryPalette(cat.id);
                        const top3 = cat.tools.slice(0, 3);
                        return (
                          <div
                            key={cat.id}
                            className="p-3 rounded-[16px] bg-[#1B1B1F]/70 hover:bg-[#1B1B1F] border border-white/[0.07] hover:border-white/15 transition-all flex flex-col justify-between"
                          >
                            <div>
                              <a
                                href={cat.path}
                                onClick={() => setIsMegaOpen(false)}
                                className="flex items-center justify-between gap-1.5 mb-2 group/cat"
                              >
                                <span className="flex items-center gap-1.5 font-display font-bold text-xs text-white group-hover/cat:text-[#FFC21A] transition-colors truncate">
                                  <span className="truncate">{pal.shortName}</span>
                                </span>
                                <span className="font-mono text-[10px] text-[#8C8A83] shrink-0">
                                  {cat.tools.length}
                                </span>
                              </a>
                              <ul className="space-y-1">
                                {top3.map((tool) => {
                                  const isLive = tool.status === 'live';
                                  return (
                                    <li key={tool.id}>
                                      {isLive ? (
                                        <a
                                          href={tool.path}
                                          onClick={() => setIsMegaOpen(false)}
                                          className="flex items-center justify-between gap-1 text-[11px] text-[#F3F2EE]/70 hover:text-white py-0.5 rounded transition-colors truncate"
                                        >
                                          <span className="truncate">{tool.name.replace(' Calculator', '')}</span>
                                        </a>
                                      ) : (
                                        <div className="flex items-center justify-between gap-1 text-[11px] text-[#F3F2EE]/40 py-0.5 select-none cursor-default truncate">
                                          <span className="truncate">{tool.name.replace(' Calculator', '')}</span>
                                          <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-white/10 text-white/50 shrink-0">Soon</span>
                                        </div>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {navLinks.slice(1).map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  className={`inline-flex px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all nav-roll-link ${
                    isActive
                      ? 'bg-[#1B1B1F] text-white border border-white/10 shadow-xs'
                      : 'text-[#F3F2EE]/75 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="nav-roll-text" data-text={item.label}>
                    {item.label}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* RIGHT: Command Palette Search Trigger + Pinned + Currency (44x44px touch targets) */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Global Command Search Trigger (⌘K) */}
          <button
            type="button"
            onClick={() => onOpenCommandPalette?.()}
            className="flex items-center justify-center sm:justify-between gap-3 bg-[#1B1B1F] hover:bg-white/[0.09] text-[#F3F2EE]/80 hover:text-white text-xs rounded-full sm:pl-3.5 sm:pr-2.5 min-w-[44px] min-h-[44px] sm:h-10 border border-white/10 hover:border-white/25 transition-all cursor-pointer w-11 sm:w-56 md:w-64 lg:w-72"
            aria-label="Search tools (Command + K)"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#FFC21A] shrink-0" />
              <span className="hidden sm:inline truncate text-[#8C8A83]">Search 72 tools…</span>
            </span>
            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.07] border border-white/10 font-mono text-[10px] text-[#F3F2EE]/80 shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Pinned Tools Dropdown */}
          <div ref={pinsRef} className="relative">
            <button
              type="button"
              onClick={() => setIsPinsOpen(!isPinsOpen)}
              title="Pinned Workbench Tools"
              aria-label="Pinned tools menu"
              className={`inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] sm:h-10 px-3 rounded-full border text-xs transition-all cursor-pointer ${
                isPinsOpen
                  ? 'bg-[#1B1B1F] border-[#FFC21A]/50 text-[#FFC21A]'
                  : 'bg-[#1B1B1F] border-white/10 text-[#F3F2EE]/80 hover:text-white hover:border-white/20'
              }`}
            >
              <Bookmark className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#FFC21A] fill-[#FFC21A]" />
              <span className="font-mono text-[11px]">{pinnedTools.length}</span>
            </button>

            {isPinsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-[20px] bg-[#141417] border border-white/15 shadow-2xl p-3 z-50">
                <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-white/10">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#8C8A83]">
                    PINNED INSTRUMENTS
                  </span>
                  <span className="font-mono text-[10px] text-[#FFC21A]">{pinnedTools.length} saved</span>
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {pinnedTools.map((t) => {
                    const isLive = t.status === 'live';
                    return (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[12px] hover:bg-white/[0.07] transition-colors"
                      >
                        {isLive ? (
                          <a
                            href={t.path}
                            onClick={() => setIsPinsOpen(false)}
                            className="flex items-center gap-2 text-xs text-white font-medium truncate flex-1 min-h-[40px]"
                          >
                            <span className="truncate">{t.name}</span>
                          </a>
                        ) : (
                          <div className="flex items-center justify-between gap-2 text-xs text-white/45 font-medium truncate flex-1 min-h-[40px] select-none cursor-default">
                            <span className="truncate">{t.name}</span>
                            <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/50">Soon</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setPinnedIds(togglePinnedToolId(t.id))}
                          className="text-[#8C8A83] hover:text-white p-1 cursor-pointer"
                          title="Unpin"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle (Sun / Moon) - visible on tablet/desktop; in drawer on phone */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              aria-label="Toggle color theme"
              className="hidden md:inline-flex min-w-[40px] min-h-[40px] items-center justify-center rounded-full bg-[#1B1B1F] border border-white/10 text-[#F3F2EE]/80 hover:text-[#FFC21A] hover:border-white/20 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Currency Selector Pill - visible on tablet/desktop */}
          <div ref={currRef} className="hidden md:block relative">
            <button
              type="button"
              onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
              aria-label="Select currency"
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:h-10 px-3 rounded-full bg-[#1B1B1F] border border-white/10 hover:border-white/25 text-xs font-mono text-[#F3F2EE] transition-all cursor-pointer"
            >
              <FlagIcon code={activeCurr.code} />
              <span className="font-semibold text-[#FFC21A]">{activeCurr.symbol.trim()}</span>
              <span className="hidden sm:inline text-[11px]">{activeCurr.code}</span>
              <ChevronDown className="w-3 h-3 text-[#8C8A83]" />
            </button>

            {isCurrencyOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-[20px] bg-[#141417] border border-white/15 shadow-2xl p-2 z-50">
                <div className="px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8C8A83] border-b border-white/10 mb-1">
                  GLOBAL CURRENCY
                </div>
                {Object.values(CURRENCY_MAP).map((c) => {
                  const isSelected = c.code === currency;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        onCurrencyChange(c.code);
                        setIsCurrencyOpen(false);
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-mono transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFC21A]/15 text-[#FFC21A] font-semibold'
                          : 'text-[#F3F2EE]/80 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <FlagIcon code={c.code} />
                        <span>{c.code}</span>
                        <span className="text-[#8C8A83]">({c.symbol.trim()})</span>
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#FFC21A]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tablet Left Slide-Over Drawer (360px wide) */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="relative z-10 w-[360px] max-w-[88vw] h-[100dvh] bg-[#111113] border-r border-white/10 p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="font-display font-bold text-lg text-white">SwiftKitHub</span>
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  aria-label="Close drawer"
                  className="w-11 h-11 rounded-full bg-[#1B1B1F] text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={() => setIsMobileOpen(false)}
                    className={`min-h-[44px] flex items-center px-4 py-2.5 rounded-[14px] font-display text-[15px] font-semibold ${
                      currentPath === link.path
                        ? 'bg-[#FFC21A] text-[#14120A]'
                        : 'text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10">
                <div className="px-2 pb-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8C8A83]">
                  10 TOOL SUITES
                </div>
                <div className="space-y-1.5">
                  {CATEGORIES.map((cat) => {
                    const pal = getCategoryPalette(cat.id);
                    return (
                      <a
                        key={cat.id}
                        href={cat.path}
                        onClick={() => setIsMobileOpen(false)}
                        className="min-h-[44px] flex items-center justify-between px-3.5 py-2 rounded-[12px] bg-[#1B1B1F] hover:bg-[#FFC21A] text-sm text-white hover:text-[#14120A] transition-colors"
                      >
                        <span className="font-medium truncate">{pal.shortName}</span>
                        <span className="font-mono text-[11px] opacity-75">{cat.tools.length}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
