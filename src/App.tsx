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
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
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
    { name: 'Compare All Fees', path: '/compare-platform-fees' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F2F5] text-slate-900 font-sans antialiased selection:bg-orange-100 selection:text-orange-900">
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
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          {/* Route Branching */}
          {matchedCategory ? (
            <CategoryHubPage category={matchedCategory} />
          ) : comingSoonMatch ? (
            <ComingSoonToolPage
              tool={comingSoonMatch.tool}
              categorySlug={comingSoonMatch.categorySlug}
            />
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
            <div>
              {/* Breadcrumb Navigation */}
              <Breadcrumbs
                items={[
                  { label: parentCategory.name, path: parentCategory.path },
                  { label: activeRoute.targetKeyword || activeRoute.h1 }
                ]}
              />

              {/* Compact Tool Header (Clean matte aesthetic, elevated typography) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex items-center space-x-2 mb-1.5">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-semibold tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{activeRoute.badge || '2026 Verified'}</span>
                    </span>
                    <span className="text-slate-300 text-xs">•</span>
                    <span className="text-xs text-slate-500 font-medium font-sans">100% Client-Side Engine</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight font-sans">
                    {activeRoute.h1}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5 max-w-2xl leading-relaxed">
                    {activeRoute.subtitle}
                  </p>
                </div>

                {/* Quick Platform Switcher Dropdown / Chip */}
                <div className="flex items-center space-x-2 shrink-0">
                  <a
                    href={parentCategory.path}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-3.5 py-2 transition-all shadow-xs"
                  >
                    All {parentCategory.name.split(' ')[0]} Tools →
                  </a>
                </div>
              </div>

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

