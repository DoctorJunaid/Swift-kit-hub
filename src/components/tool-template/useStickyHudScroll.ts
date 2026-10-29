import { useState, useEffect } from 'react';

interface UseStickyHudScrollResult {
  isVisible: boolean;
  isHeaderHidden: boolean;
  isStuck: boolean;
}

/**
 * Universal hook for Sticky Output Bars / Mobile HUDs across SwiftKitHub workbenches.
 *
 * Requirements:
 * 1. Touched to upper screen when scrolled down (`top: 0` when navbar hides, `top: 56px` when navbar reveals).
 * 2. Always visible while the user is actively working inside the calculator (inputs, outputs, breakdown tabs).
 * 3. Only disappears when user scrolls deep down past all inputs and outputs into the bottom guides/SEO content.
 */
export function useStickyHudScroll(): UseStickyHudScrollResult {
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [isHeaderHidden, setIsHeaderHidden] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-header-hidden') === 'true';
    }
    return false;
  });

  useEffect(() => {
    const handleHeaderVisibility = (e: Event) => {
      const customEvent = e as CustomEvent<{ hidden: boolean }>;
      if (customEvent.detail && typeof customEvent.detail.hidden === 'boolean') {
        setIsHeaderHidden(customEvent.detail.hidden);
      }
    };

    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;

        // Check if header is hidden
        const headerHidden =
          document.documentElement.getAttribute('data-header-hidden') === 'true';
        setIsHeaderHidden(headerHidden);

        // Check workbench boundary: disappears only when past all calculator inputs and outputs
        const boundaryEl = document.getElementById('calculator-workbench-boundary');
        if (boundaryEl) {
          const rect = boundaryEl.getBoundingClientRect();
          // rect.top is distance from top of viewport to bottom of calculator tools
          // When rect.top <= 60, calculator is scrolled off-screen and user is deep in guide/description
          setIsVisible(rect.top > 60);
        } else {
          setIsVisible(true);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('swiftkithub-header-visibility', handleHeaderVisibility);

    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('swiftkithub-header-visibility', handleHeaderVisibility);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return { isVisible, isHeaderHidden, isStuck: isHeaderHidden };
}
