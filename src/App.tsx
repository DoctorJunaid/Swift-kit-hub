import React, { useState, useEffect } from 'react';
import { ALL_ROUTES, RouteDefinition } from './config/routesData';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { AdSlot } from './components/common/AdSlot';
import { ProUpsellCard } from './components/common/ProUpsellCard';
import { ProPreviewModal } from './components/common/ProPreviewModal';
import { UniversalCalculator } from './components/calculator/UniversalCalculator';
import { BentoSeoSection } from './components/calculator/BentoSeoSection';
import { ComparePlatformFeesPage } from './components/pages/ComparePlatformFeesPage';
import { EcommerceFormulasGuidePage } from './components/pages/EcommerceFormulasGuidePage';
import { AboutPage } from './components/pages/AboutPage';
import { PrivacyPolicyPage } from './components/pages/PrivacyPolicyPage';
import { TermsPage } from './components/pages/TermsPage';
import { ContactPage } from './components/pages/ContactPage';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [currency, setCurrency] = useState<string>('USD');
  const [isProModalOpen, setIsProModalOpen] = useState<boolean>(false);

  // Currency Symbols Map
  const currencySymbols: Record<string, string> = {
    USD: '$',
    GBP: '£',
    EUR: '€',
    CAD: 'CA$',
    AUD: 'A$'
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

  // Match Route
  const activeRoute: RouteDefinition = ALL_ROUTES.find(r => {
    if (r.path === '/' && (currentPath === '/' || currentPath === '')) return true;
    return r.path === currentPath;
  }) || ALL_ROUTES[0];

  const quickPlatforms = [
    { name: 'Universal Hub', path: '/' },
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
        currentPath={activeRoute.path}
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenProModal={() => setIsProModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* 2. Editorial Hero Header (Clean Light Montserrat Typography) */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white border border-slate-200/80 text-slate-600 text-xs font-normal shadow-xs mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{activeRoute.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light text-slate-900 tracking-tight font-sans mb-3">
            {activeRoute.h1}
          </h1>

          <p className="text-sm sm:text-base text-slate-500 font-light leading-relaxed font-sans max-w-2xl mx-auto">
            {activeRoute.subtitle}
          </p>

          {/* Clean Platform Switcher Pills */}
          <div className="flex items-center justify-center flex-wrap gap-1.5 pt-6">
            {quickPlatforms.map(p => {
              const isActive = activeRoute.path === p.path;
              return (
                <a
                  key={p.path}
                  href={p.path}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white font-medium shadow-xs'
                      : 'bg-white/90 hover:bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 font-light'
                  }`}
                >
                  {p.name}
                </a>
              );
            })}
          </div>
        </div>

        {/* 3. Top Leaderboard AdSlot (CLS Safe) */}
        <AdSlot position="top-leaderboard" />

        {/* 4. Main Route Content */}
        {activeRoute.slug === 'compare-platform-fees' ? (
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
          <div>
            <UniversalCalculator route={activeRoute} currencySymbol={activeSymbol} />
            <AdSlot position="mid-results" />
            <BentoSeoSection route={activeRoute} currencySymbol={activeSymbol} />
          </div>
        )}

        {/* 5. Freemium Digital Product Upsell Card */}
        <ProUpsellCard
          toolSlug={activeRoute.slug}
          onOpenPreview={() => setIsProModalOpen(true)}
        />
      </main>

      {/* 6. Footer */}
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
