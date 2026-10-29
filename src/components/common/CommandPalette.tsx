import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ALL_REGISTRY_TOOLS,
  CATEGORIES,
  getCategoryPalette,
  getPinnedToolIds,
  togglePinnedToolId,
  getRecentToolEntries,
  recordRecentTool,
  CURRENCY_MAP,
  RegistryTool,
} from '../../lib/tools-registry';
import {
  Search,
  Bookmark,
  ArrowRight,
  CornerDownLeft,
  X,
  FolderKanban,
  Zap,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  currency?: string;
  onCurrencyChange?: (code: string) => void;
  theme?: string;
  onToggleTheme?: () => void;
  initialQuery?: string;
}

interface PaletteItem {
  id: string;
  type: 'tool' | 'category' | 'action';
  title: string;
  subtitle: string;
  badge?: string;
  isLive?: boolean;
  dotColor?: string;
  path?: string;
  toolId?: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  currency,
  onCurrencyChange,
  theme,
  onToggleTheme,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => getPinnedToolIds());
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setActiveIndex(0);
      setPinnedIds(getPinnedToolIds());
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    const handlePinsUpdate = () => setPinnedIds(getPinnedToolIds());
    window.addEventListener('swiftkithub-pins-updated', handlePinsUpdate);
    return () => window.removeEventListener('swiftkithub-pins-updated', handlePinsUpdate);
  }, []);

  const navigateTo = (path: string, toolId?: string) => {
    if (toolId) {
      recordRecentTool(toolId);
    }
    onClose();
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const sections = useMemo(() => {
    const q = query.toLowerCase().trim();

    if (!q) {
      // Default grouped view: Pinned, Recent, Live Tools, Categories, Quick Actions
      const recents = getRecentToolEntries()
        .map((r) => ALL_REGISTRY_TOOLS.find((t) => t.id === r.id))
        .filter((t): t is RegistryTool => Boolean(t))
        .slice(0, 4);

      const pinned = pinnedIds
        .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
        .filter((t): t is RegistryTool => Boolean(t))
        .slice(0, 5);

      const liveTools = ALL_REGISTRY_TOOLS.filter((t) => t.status === 'live').slice(0, 8);

      const mapTool = (t: RegistryTool, prefix: string): PaletteItem => ({
        id: `${prefix}-${t.id}`,
        type: 'tool',
        title: t.name,
        subtitle: t.categoryShortName,
        badge: t.status === 'live' ? 'LIVE' : 'SOON',
        isLive: t.status === 'live',
        dotColor: t.dotColor,
        path: t.path,
        toolId: t.id,
        onSelect: () => navigateTo(t.path, t.id),
      });

      const categoryItems: PaletteItem[] = CATEGORIES.map((c) => {
        const pal = getCategoryPalette(c.id);
        return {
          id: `cat-${c.id}`,
          type: 'category',
          title: c.name,
          subtitle: `${c.tools.length} tools in suite`,
          dotColor: pal.dotColor,
          path: c.path,
          onSelect: () => navigateTo(c.path),
        };
      });

      const actionItems: PaletteItem[] = [
        ...Object.keys(CURRENCY_MAP).map((code) => ({
          id: `action-curr-${code}`,
          type: 'action' as const,
          title: `Set Currency to ${code} (${CURRENCY_MAP[code].symbol})`,
          subtitle: CURRENCY_MAP[code].name,
          badge: currency === code ? 'ACTIVE' : code,
          onSelect: () => {
            onCurrencyChange?.(code);
            onClose();
          },
        })),
      ];

      return [
        { label: 'Pinned Instruments', items: pinned.map((t) => mapTool(t, 'pin')) },
        { label: 'Recent Sessions', items: recents.map((t) => mapTool(t, 'rec')) },
        { label: 'Live Calculators (15)', items: liveTools.map((t) => mapTool(t, 'live')) },
        { label: '10 Tool Suites', items: categoryItems },
        { label: 'Workbench Actions', items: actionItems },
      ].filter((s) => s.items.length > 0);
    }

    // Fuzzy search across tools, categories, and actions
    const matchingTools = ALL_REGISTRY_TOOLS.filter((t) => {
      const hay = `${t.name} ${t.description} ${t.categoryName} ${(t.keywords || []).join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((word) => hay.includes(word));
    }).sort((a, b) => {
      if (a.status === 'live' && b.status !== 'live') return -1;
      if (a.status !== 'live' && b.status === 'live') return 1;
      return 0;
    });

    const matchingCats = CATEGORIES.filter((c) =>
      `${c.name} ${c.description}`.toLowerCase().includes(q)
    );

    const results: { label: string; items: PaletteItem[] }[] = [];

    if (matchingTools.length > 0) {
      results.push({
        label: `Matching Tools (${matchingTools.length})`,
        items: matchingTools.slice(0, 14).map((t) => ({
          id: `search-${t.id}`,
          type: 'tool',
          title: t.name,
          subtitle: `${t.categoryShortName} — ${t.description}`,
          badge: t.status === 'live' ? 'LIVE' : 'SOON',
          isLive: t.status === 'live',
          dotColor: t.dotColor,
          path: t.path,
          toolId: t.id,
          onSelect: () => navigateTo(t.path, t.id),
        })),
      });
    }

    if (matchingCats.length > 0) {
      results.push({
        label: 'Matching Suites',
        items: matchingCats.map((c) => {
          const pal = getCategoryPalette(c.id);
          return {
            id: `search-cat-${c.id}`,
            type: 'category',
            title: c.name,
            subtitle: `${c.tools.length} tools`,
            dotColor: pal.dotColor,
            path: c.path,
            onSelect: () => navigateTo(c.path),
          };
        }),
      });
    }

    return results;
  }, [query, pinnedIds, currency, theme]);

  const flatItems = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Auto-scroll active item into view whenever activeIndex changes
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen, query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (flatItems.length > 0 ? (prev + 1) % flatItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          flatItems.length > 0 ? (prev - 1 + flatItems.length) % flatItems.length : 0
        );
      } else if (e.key === 'Enter' && flatItems[activeIndex]) {
        e.preventDefault();
        flatItems[activeIndex].onSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, flatItems, activeIndex, onClose]);

  let runningIdx = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-stretch md:items-start justify-center md:pt-[10vh] md:px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette Search"
        >
          {/* Smooth Blur Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Full-screen Sheet on Phones (<768px) / 640px Modal on Tablet & Desktop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full h-[100dvh] md:h-auto md:max-w-[640px] md:rounded-[24px] bg-white text-[#0E0E10] md:border md:border-black/10 shadow-[0_28px_70px_-12px_rgba(14,14,16,0.28)] flex flex-col overflow-hidden"
          >
            {/* Search Input Header (16px font prevents iOS zoom, 44px Cancel button on mobile) */}
            <div className="flex items-center px-4 sm:px-5 h-16 border-b border-black/10 gap-3 bg-white shrink-0">
              <Search className="w-5 h-5 text-[#0E0E10] shrink-0" />
              <input
                ref={inputRef}
                type="search"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-results"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 72 tools, formulas, or suites…"
                aria-activedescendant={flatItems[activeIndex]?.id}
                className="w-full bg-transparent text-[#0E0E10] placeholder-[#8C8A83] text-base font-sans focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="min-w-[44px] min-h-[44px] rounded-full text-[#8C8A83] hover:text-[#0E0E10] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="md:hidden min-h-[44px] px-3 rounded-full bg-[#F1F5F9] text-[#0E0E10] font-sans text-sm font-semibold shrink-0 cursor-pointer"
              >
                Cancel
              </button>
              <kbd className="hidden md:inline-flex items-center px-2 py-1 rounded-md bg-[#F1F5F9] border border-black/10 text-[11px] font-mono font-semibold text-[#55534D]">
                ESC
              </kbd>
            </div>

            {/* Results Scroll Container (56px touch rows on mobile) */}
            <div
              ref={listRef}
              role="listbox"
              id="command-palette-results"
              aria-label="Commands and Tools"
              className="flex-1 md:max-h-[62vh] overflow-y-auto overscroll-contain p-3 space-y-4 bg-white pb-safe-bar"
            >
              {flatItems.length === 0 ? (
                <div className="py-12 px-6 text-center">
                  <p className="font-display text-lg font-semibold text-[#0E0E10] mb-1">
                    No tool by "{query}". Want us to build it?
                  </p>
                  <p className="text-xs text-[#55534D] mb-5">
                    All 72 tools run 100% client-side. Request a custom calculator or utility below.
                  </p>
                  <a
                    href="/contact"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFC21A] text-[#14120A] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#FFB300] transition-colors"
                  >
                    <span>Request This Tool</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                sections.map((section) => (
                  <div key={section.label} role="group" aria-label={section.label}>
                    <div className="px-3 pb-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.08em] text-[#8C8A83] flex items-center justify-between">
                      <span>{section.label}</span>
                    </div>
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        runningIdx++;
                        const idx = runningIdx;
                        const isActive = idx === activeIndex;
                        const isPinned = item.toolId ? pinnedIds.includes(item.toolId) : false;

                        return (
                          <button
                            key={item.id}
                            id={item.id}
                            type="button"
                            role="option"
                            data-index={idx}
                            data-active={idx === activeIndex}
                            aria-selected={idx === activeIndex}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={item.onSelect}
                            className={`group min-h-[56px] w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[14px] cursor-pointer transition-colors duration-150 border-0 ${
                              isActive
                                ? 'bg-[#FFC21A] text-[#14120A]'
                                : 'bg-transparent text-[#0E0E10] hover:bg-[#F1F5F9]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {item.type === 'category' && (
                                <FolderKanban className="w-4 h-4 shrink-0 text-[#0E0E10]" />
                              )}
                              {item.type === 'action' && (
                                <Zap className="w-4 h-4 text-[#0E0E10] shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="text-sm font-semibold truncate flex items-center gap-2">
                                  <span className="truncate">{item.title}</span>
                                </div>
                                <div
                                  className={`text-xs truncate ${
                                    isActive ? 'text-[#14120A]/75' : 'text-[#55534D]'
                                  }`}
                                >
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {item.toolId && (
                                <span
                                  role="button"
                                  tabIndex={-1}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPinnedIds(togglePinnedToolId(item.toolId!));
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      setPinnedIds(togglePinnedToolId(item.toolId!));
                                    }
                                  }}
                                  title={isPinned ? 'Unpin from Workbench' : 'Pin to Workbench'}
                                  aria-label={isPinned ? 'Unpin from Workbench' : 'Pin to Workbench'}
                                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                                    isPinned
                                      ? isActive
                                        ? 'text-[#14120A] bg-[#14120A]/15'
                                        : 'text-[#14120A] bg-[#FFC21A]/35'
                                      : isActive
                                      ? 'text-[#14120A]/70 hover:text-[#14120A]'
                                      : 'text-[#8C8A83] opacity-0 group-hover:opacity-100 hover:text-[#0E0E10]'
                                  }`}
                                >
                                  <Bookmark className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                                </span>
                              )}
                              <CornerDownLeft
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isActive ? 'text-[#14120A] translate-x-0' : 'text-[#8C8A83]/50'
                                }`}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
