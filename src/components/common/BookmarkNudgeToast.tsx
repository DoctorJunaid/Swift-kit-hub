import React, { useState, useEffect } from 'react';
import { Bookmark, X, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'swiftkithub_bookmark_nudge_dismissed_v1';

export const BookmarkNudgeToast: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check platform
    const platform = window.navigator.platform || '';
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(platform));

    // Check if dismissed before
    try {
      const dismissed = localStorage.getItem(STORAGE_KEY);
      if (dismissed === 'true') return;
    } catch {
      return;
    }

    // Show after 35 seconds of engagement
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 35000);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {}
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Bookmark reminder"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm w-[calc(100vw-32px)] sm:w-auto p-3 sm:p-3.5 rounded-xl bg-stone-900/95 backdrop-blur-md text-stone-100 shadow-xl border border-stone-700/80 animate-in fade-in slide-in-from-bottom-4 duration-300 text-left"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-stone-800 text-stone-200 border border-stone-700 flex items-center justify-center shrink-0 font-medium shadow-2xs">
          <Bookmark size={14} className="fill-stone-300 text-stone-300" />
        </div>

        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-1.5 font-sans font-medium text-[11px] text-stone-300 tracking-wider uppercase">
            <Sparkles size={11} className="text-stone-400" />
            Quick Work Tip
          </div>
          <p className="font-sans text-xs text-stone-300 mt-0.5 leading-relaxed">
            Press <kbd className="px-1.5 py-0.5 rounded bg-stone-800 border border-stone-600 font-mono text-[11px] font-semibold text-stone-200">{isMac ? '⌘ + D' : 'Ctrl + D'}</kbd> to bookmark SwiftKitHub for instant ad-free access.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleDismiss}
              className="px-2.5 py-1 rounded-md bg-stone-100 hover:bg-white text-stone-950 font-sans text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            >
              Got it!
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-2 py-1 rounded-md text-stone-400 hover:text-stone-200 font-sans text-xs transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="text-stone-400 hover:text-stone-200 p-1 -mr-1 -mt-1 rounded-md transition-colors cursor-pointer shrink-0"
          aria-label="Close notification"
        >
          <X size={14} />
        </button>
      </div>
    </aside>
  );
};
