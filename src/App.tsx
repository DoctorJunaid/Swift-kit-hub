import React, { useState, useEffect } from 'react';
import { ALL_ROUTES, RouteDefinition } from './config/routesData';
import { CATEGORIES, ToolItem } from './config/categories';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Breadcrumbs } from './components/common/Breadcrumbs';
import { AdSlot } from './components/common/AdSlot';
import { ProUpsellCard } from './components/common/ProUpsellCard';
import { ProPreviewModal } from './components/common/ProPreviewModal';
import { UniversalCalculator } from './components/calculator/UniversalCalculator';
import { BentoSeoSection } from './components/calculator/BentoSeoSection';
import { HomePage } from './components/pages/HomePage';
import { CategoryHubPage } from './components/pages/CategoryHubPage';
import { ComingSoonToolPage } from './components/common/ComingSoonToolPage';
import { ComparePlatformFeesPage } from './components/pages/ComparePlatformFeesPage';
import { ProductMarginCalculatorPage } from './components/pages/ProductMarginCalculatorPage';
import { MetaAdsProfitCalculatorPage } from './components/pages/MetaAdsProfitCalculatorPage';
import { BreakEvenCalculatorPage } from './components/pages/BreakEvenCalculatorPage';
import { RoasCalculatorPage } from './components/pages/RoasCalculatorPage';
import { EcommerceFormulasGuidePage } from './components/pages/EcommerceFormulasGuidePage';
import { AboutPage } from './components/pages/AboutPage';
import { PrivacyPolicyPage } from './components/pages/PrivacyPolicyPage';
import { TermsPage } from './components/pages/TermsPage';
import { ContactPage } from './components/pages/ContactPage';
import { ToolsDirectoryPage } from './components/pages/ToolsDirectoryPage';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname.replace(/\/$/, '') || '/';
    }
    return '/';
  });
  const [currency, setCurrency] = useState<string>('USD');
  const [isProModalOpen, setIsProModalOpen] = useState<boolean>(false);

  // Currency Symbols Map
  const currencySymbols: Record<string, string> = {
    USD: '$',
    GBP: '£',
    EUR: '€',
    CAD: 'CA$',
    AUD: 'A$',
    PKR: 'Rs ',
    INR: '₹'
  };
  const activeSymbol = currencySymbols[currency] || '$';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/$/, '') || '/';
      setCurrentPath(path);

      // Handle browser back/forward buttons
      const handlePopState = () => {
        const newPath = window.location.pathname.replace(/\/$/, '') || '/';
        setCurrentPath(newPath);
        window.scrollTo({ top: 0, behavior: 'instant' });
      };
      window.addEventListener('popstate', handlePopState);

      // Intercept local internal anchor clicks for instant SPA routing
      const handleAnchorClick = (e: MouseEvent) => {
        // Allow default browser behavior for modifier keys (Cmd/Ctrl/Shift/Alt/middle click)
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

        const target = (e.target as HTMLElement).closest('a');
        if (!target) return;
        const href = target.getAttribute('href');
        if (!href) return;

        // Skip external links, mailto, tel, target="_blank", or page hash jumps
        if (
          href.startsWith('http://') ||
          href.startsWith('https://') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          target.getAttribute('target') === '_blank' ||
          href.startsWith('#')
        ) {
          return;
        }

        try {
          const url = new URL(href, window.location.origin);
          // Only handle internal same-origin URLs
          if (url.origin === window.location.origin) {
            e.preventDefault();
            const cleanPath = url.pathname.replace(/\/$/, '') || '/';
            const currentCleanPath = window.location.pathname.replace(/\/$/, '') || '/';
            const isDifferentPath = cleanPath !== currentCleanPath;
            const isDifferentSearch = url.search !== window.location.search;

            if (isDifferentPath || isDifferentSearch) {
              window.history.pushState({}, '', url.pathname + url.search + url.hash);
              setCurrentPath(cleanPath);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }
          }
        } catch {
          // If URL parsing fails, fallback to default navigation
        }
      };

      document.addEventListener('click', handleAnchorClick);

      return () => {
        window.removeEventListener('popstate', handlePopState);
        document.removeEventListener('click', handleAnchorClick);
      };
    }
  }, []);

  // 1. Check if route is a Category Hub Page
  const matchedCategory = CATEGORIES.find(c => c.path === currentPath);

  // 2. Check if route is a Coming Soon Tool Page
  let comingSoonMatch: { tool: ToolItem; categorySlug: string } | null = null;
  for (const cat of CATEGORIES) {
    const t = cat.tools.find(tool => tool.path === currentPath && tool.status === 'coming-soon');
    if (t) {
      comingSoonMatch = { tool: t, categorySlug: cat.slug };
      break;
    }
  }

  // 3. Match Live Tool Route
  const activeRoute: RouteDefinition = ALL_ROUTES.find(r => {
    if (r.path === '/' && (currentPath === '/' || currentPath === '')) return true;
    return r.path === currentPath;
  }) || ALL_ROUTES[0];

  // Parent category for breadcrumb navigation
  const parentCategory = CATEGORIES.find(c =>
    c.tools.some(t => t.path === currentPath || (currentPath === '/' && t.path === '/break-even-roas-calculator'))
  ) || CATEGORIES[0];

  const quickPlatforms = [
    { name: 'Universal Hub', path: '/break-even-roas-calculator' },
    { name: 'TikTok Shop US', path: '/tiktok-shop-fee-calculator-us' },
    { name: 'TikTok Shop UK', path: '/tiktok-shop-fee-calculator-uk' },
    { name: 'Etsy', path: '/etsy-fee-calculator' },
    { name: 'Shopify', path: '/shopify-fee-calculator' },
    { name: 'Stripe', path: '/stripe-fee-calculator' },
    { name: 'Lemon Squeezy vs Gumroad', path: '/lemon-squeezy-vs-gumroad-calculator' },
    { name: 'PayPal', path: '/paypal-fee-calculator' },
    { name: 'Dropshipping', path: '/dropshipping-profit-calculator' },
    { name: 'Meta Ads Profit', path: '/meta-ads-profit-calculator' },
    { name: 'Product Margin', path: '/product-margin-calculator' },
    { name: 'Compare All Fees', path: '/compare-platform-fees' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased selection:bg-orange-100 selection:text-orange-900">
      {/* 1. Minimalist Top Utility Header */}
      <Header
        currentPath={currentPath}
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenProModal={() => setIsProModalOpen(true)}
      />

      {currentPath === '/tools' ? (
        <main className="flex-1 w-full">
          <ToolsDirectoryPage />
        </main>
      ) : currentPath === '/' || currentPath === '/popular' || currentPath === '/new' ? (
        <main className="flex-1 w-full">
          <HomePage />
        </main>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pt-6 sm:pb-12">
          {/* Route Branching */}
          {matchedCategory ? (
            <CategoryHubPage category={matchedCategory} />
          ) : comingSoonMatch ? (
            <ComingSoonToolPage
              tool={comingSoonMatch.tool}
              categorySlug={comingSoonMatch.categorySlug}
            />
          ) : activeRoute.slug === 'meta-ads-profit-calculator' ? (
            <MetaAdsProfitCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'break-even-roas-calculator' ? (
            <BreakEvenCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'roas-calculator' ? (
            <RoasCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'product-margin-calculator' ? (
            <ProductMarginCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'compare-platform-fees' ? (
            <ComparePlatformFeesPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'ecommerce-formulas-guide' ? (
            <EcommerceFormulasGuidePage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'about' ? (
            <AboutPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'privacy-policy' ? (
            <PrivacyPolicyPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'terms-of-service' ? (
            <TermsPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'contact' ? (
            <ContactPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : (
            /* Tool-First Landing Page Layout (Tool Above-the-fold, Text/Info Below) */
            <div className="max-w-6xl mx-auto">
              {/* Breadcrumb Navigation */}
              <Breadcrumbs
                items={[
                  { label: parentCategory.name, path: parentCategory.path },
                  { label: activeRoute.targetKeyword || activeRoute.h1 }
                ]}
              />

              {/* Tool Header (Clean spacing and high-contrast typographic hierarchy) */}
              {(() => {
                const colonIdx = activeRoute.h1.indexOf(':');
                const hasColon = colonIdx !== -1;
                const titleMain = hasColon ? activeRoute.h1.slice(0, colonIdx).trim() : activeRoute.h1;
                const titleSub = hasColon ? activeRoute.h1.slice(colonIdx + 1).trim() : null;

                return (
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-slate-200">
                    <div className="flex-1 min-w-0">
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-slate-900 tracking-tight leading-tight font-sans">
                        <span>{titleMain}</span>
                        {titleSub && (
                          <>
                            <span className="text-slate-300 font-light mx-2.5 hidden sm:inline">—</span>
                            <span className="text-slate-500 font-normal text-lg sm:text-2xl block sm:inline mt-1 sm:mt-0">
                              {titleSub}
                            </span>
                          </>
                        )}
                      </h1>
                      <p className="text-sm sm:text-base md:text-lg text-slate-500 font-light mt-2.5 max-w-3xl leading-relaxed font-sans">
                        {activeRoute.subtitle}
                      </p>
                    </div>

                    {/* Quick Platform Switcher Dropdown / Chip */}
                    <div className="shrink-0 self-start md:mt-1">
                      <a
                        href={parentCategory.path}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-3.5 py-2 transition-all shadow-xs"
                      >
                        All {parentCategory.name.split(' ')[0]} Tools →
                      </a>
                    </div>
                  </div>
                );
              })()}

              {/* Tool-First: Universal Calculator Immediately Rendered Above The Fold */}
              <UniversalCalculator route={activeRoute} currencySymbol={activeSymbol} />

              {/* In-Content Ad Placement (CLS Safe) */}
              <AdSlot position="mid-results" />

              {/* Explanatory Content, Formulas, Fee Tables, and FAQs for other tools */}
              {activeRoute.slug !== 'break-even-roas-calculator' && activeRoute.slug !== 'roas-calculator' && (
                <BentoSeoSection route={activeRoute} currencySymbol={activeSymbol} />
              )}
            </div>
          )}
        </main>
      )}

      {/* Footer */}
      <Footer />

      {/* Pro Preview Modal */}
      <ProPreviewModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
        toolSlug={activeRoute.slug}
      />
    </div>
  );
};

