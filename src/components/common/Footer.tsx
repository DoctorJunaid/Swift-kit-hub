import React from 'react';
import { ArrowRight, ArrowUp, Lock, Zap, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const marketplaceFeeLinks = [
    { label: 'Etsy Fee Calculator', path: '/etsy-fee-calculator' },
    { label: 'Shopify Fee Calculator', path: '/shopify-fee-calculator' },
    { label: 'TikTok Shop US Fees', path: '/tiktok-shop-fee-calculator-us' },
    { label: 'TikTok Shop UK Fees', path: '/tiktok-shop-fee-calculator-uk' },
    { label: 'Stripe Fee Calculator', path: '/stripe-fee-calculator' },
    { label: 'PayPal Fee Calculator', path: '/paypal-fee-calculator' },
  ];

  const tariffAndProfitLinks = [
    { label: 'US De Minimis ($800) Tariff', path: '/us-cbp-de-minimis-800-suspension-calculator' },
    { label: 'Product Margin & Markup', path: '/product-margin-calculator' },
    { label: 'Dropshipping Profit Margin', path: '/dropshipping-profit-calculator' },
    { label: 'Break-Even ROAS Calculator', path: '/break-even-roas-calculator' },
    { label: 'ROAS & Ad Profit Calculator', path: '/roas-calculator' },
    { label: 'Unit Economics Waterfall', path: '/ecommerce-unit-economics-waterfall' },
  ];

  const trustLinks = [
    { label: 'E-Commerce & Seller Suite', path: '/category/ecommerce-shopify-calculators', nofollow: false },
    { label: 'Compare 2026 Platform Fees', path: '/compare-platform-fees', nofollow: false },
    { label: 'Amazon FBA Fee Calculator', path: '/amazon-fba-low-inventory-fee-calculator', nofollow: false },
    { label: 'About SwiftKitHub', path: '/about', nofollow: false },
    { label: 'Privacy Policy', path: '/privacy-policy', nofollow: false },
    { label: 'Terms of Use', path: '/terms-of-service', nofollow: false },
    { label: 'Contact Us', path: '/contact', nofollow: false },
    { label: 'More Free Utilities', path: '/tools', nofollow: true },
  ];

  return (
    <footer className="bg-[#111113] text-[#F3F2EE] border-t border-white/10 pt-12 sm:pt-16 pb-safe-page overflow-hidden text-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Top Workbench Status Banner */}
        <div className="p-5 sm:p-7 rounded-[24px] bg-[#1B1B1F] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 mb-10 sm:mb-14">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#FFC21A] text-[#14120A] flex items-center justify-center shrink-0 font-display font-extrabold text-lg shadow-sm">
              <Zap className="w-5 h-5 fill-[#14120A]" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-base sm:text-lg tracking-tight flex flex-wrap items-center gap-2.5">
                <span>SwiftKitHub • Seller Fee, Tariff &amp; Profit Workbench</span>
              </div>
              <p className="text-white/65 text-xs sm:text-sm mt-1 leading-relaxed max-w-2xl">
                Source-verified 2026 marketplace fee, customs tariff, and unit economics calculators. 100% in-browser execution with zero cloud storage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <a
              href="/category/ecommerce-shopify-calculators"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full bg-[#FFC21A] hover:bg-[#FFB300] text-[#14120A] font-display font-bold text-xs transition-colors"
            >
              <span>Seller Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/ecommerce-formulas-guide"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-medium border border-white/10 transition-colors"
            >
              <span>Formulas Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Clean Responsive 4-Column Semantic Hierarchy (Rendered Once in DOM) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10 sm:mb-14">
          {/* Column 1: Brand & Privacy Promise */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] font-semibold text-[#FFC21A] uppercase tracking-[0.08em]">
              Brand &amp; Privacy Promise
            </h3>
            <p className="text-white/65 text-xs sm:text-sm leading-relaxed">
              SwiftKitHub is engineered for speed, privacy, and mathematical certainty. Calculations execute strictly in your local browser sandbox.
            </p>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5 font-mono text-[11px]">
              <div className="flex items-center gap-2 text-[#12B76A] font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>100% Client-Side Engine</span>
              </div>
              <div className="text-white/70">
                0 KB server upload. Zero remote database telemetry.
              </div>
              <div className="flex items-center gap-2 text-white/50 pt-1 border-t border-white/10">
                <Cpu className="w-3.5 h-3.5 text-[#FFC21A]" />
                <span>WebAssembly &amp; V8 Local Engine</span>
              </div>
            </div>
          </div>

          {/* Column 2: Marketplace & Gateway Fees */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Marketplace &amp; Gateway Fees
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {marketplaceFeeLinks.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-white/65 hover:text-white transition-colors block py-0.5"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Tariffs, Profit & ROAS */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Tariffs, Profit &amp; ROAS
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {tariffAndProfitLinks.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-white/65 hover:text-white transition-colors block py-0.5"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Guides, Hubs & Legal */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Guides, Hubs &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {trustLinks.map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    rel={link.nofollow ? 'nofollow' : undefined}
                    className="text-white/65 hover:text-white transition-colors block py-0.5"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/10 font-mono text-[11px] text-white/45">
              Keyboard Shortcut: <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">⌘K</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">/</kbd>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimers & Back-to-Top */}
        <div className="pt-6 pb-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-white/55 text-xs gap-4">
          <p className="max-w-2xl text-center md:text-left leading-relaxed">
            © 2026 SwiftKitHub. 100% Client-Side Privacy Guaranteed. Financial outputs are deterministic estimates based on user inputs and published 2026 merchant fee schedules.
          </p>
          <p className="text-center md:text-left text-white/40">
            Built &amp; designed by{' '}
            <a
              href="https://muhammadjunaid.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-[#FFC21A] transition-colors underline underline-offset-2"
            >
              Muhammad Junaid
            </a>
            {' '}— Full Stack Engineer
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-[11px] shrink-0">
            <a href="/privacy-policy" className="hover:text-white transition-colors py-1">
              Privacy
            </a>
            <span>•</span>
            <a href="/terms-of-service" className="hover:text-white transition-colors py-1">
              Terms
            </a>
            <span>•</span>
            <a href="/contact" className="hover:text-white transition-colors py-1">
              Contact
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top of page"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-white/10 hover:bg-[#FFC21A] text-white hover:text-[#14120A] font-mono text-[11px] font-semibold transition-colors cursor-pointer ml-1"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Giant Wordmark Bleeding Off the Bottom Edge */}
      <div
        aria-hidden="true"
        className="select-none pointer-events-none w-full overflow-hidden flex justify-center leading-none -mb-[0.18em]"
      >
        <span
          className="font-display font-extrabold tracking-[-0.055em] text-white/[0.045] whitespace-nowrap"
          style={{ fontSize: 'clamp(4.2rem, 15.5vw, 15.5rem)' }}
        >
          SwiftKitHub
        </span>
      </div>
    </footer>
  );
};
