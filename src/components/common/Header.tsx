import React, { useState, useRef, useEffect } from 'react';
import { CURRENCY_MAP } from '../../lib/tools-registry';
import { ChevronDown, Menu, X } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  onOpenProModal: () => void;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const PRIMARY_NAV = [
  { label: 'Ledger', path: '/' },
  { label: 'US Tariffs', path: '/us-cbp-de-minimis-800-suspension-calculator' },
  { label: 'Etsy', path: '/etsy-fee-calculator' },
  { label: 'Shopify', path: '/shopify-fee-calculator' },
  { label: 'CSV Auditor', path: '/payout-statement-auditor' },
  { label: 'About', path: '/about' },
];

const MOBILE_TOOLS = [
  { label: 'Seller Fee Ledger (Home)', path: '/' },
  { label: 'US CBP De Minimis ($800) Tariff', path: '/us-cbp-de-minimis-800-suspension-calculator' },
  { label: 'EU Parcel & IOSS Duty', path: '/eu-3-euro-low-value-parcel-duty-ioss' },
  { label: 'Etsy Seller Fee Calculator', path: '/etsy-fee-calculator' },
  { label: 'Shopify Plan & Fee Calculator', path: '/shopify-fee-calculator' },
  { label: 'TikTok Shop US Fees', path: '/tiktok-shop-fee-calculator-us' },
  { label: 'TikTok Shop UK Fees & VAT', path: '/tiktok-shop-fee-calculator-uk' },
  { label: 'Amazon FBA & Low-Inventory Fee', path: '/amazon-fba-low-inventory-fee-calculator' },
  { label: 'Stripe Processing & Reverse Bill', path: '/stripe-fee-calculator' },
  { label: 'PayPal Commercial Fees', path: '/paypal-fee-calculator' },
  { label: 'Stripe vs Lemon Squeezy vs Polar', path: '/stripe-vs-lemon-squeezy-vs-polar-mor' },
  { label: 'Product Margin & Markup', path: '/product-margin-calculator' },
  { label: 'Break-Even ROAS Calculator', path: '/break-even-roas-calculator' },
  { label: 'Payout Statement CSV Auditor', path: '/payout-statement-auditor' },
  { label: 'About & Primary Sources', path: '/about' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  currency,
  onCurrencyChange,
}) => {
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const lastScrollY = useRef(0);
  const currRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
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

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (currRef.current && !currRef.current.contains(e.target as Node)) {
        setIsCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeCurr = CURRENCY_MAP[currency] || CURRENCY_MAP.USD;

  return (
    <header
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200 text-slate-900 transition-transform duration-200 ${
        isHidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <a
            href="/"
            className="flex items-center gap-2 text-slate-900 hover:text-slate-700 transition-colors shrink-0"
          >
            <span className="w-6 h-6 rounded-md bg-slate-900 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                <path d="M5 6h14v2.5L13 12l6 3.5V18H5v-2.5L11 12 5 8.5V6z" fill="#FFFFFF" />
              </svg>
            </span>
            <span className="font-semibold text-[15px] tracking-tight text-slate-900">
              SwiftKitHub
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
            {PRIMARY_NAV.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Currency Picker (ISO Code, zero emojis) */}
          <div ref={currRef} className="relative">
            <button
              type="button"
              onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
              aria-label="Select currency"
              aria-expanded={isCurrencyOpen}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-mono text-slate-700 transition-colors cursor-pointer"
            >
              <span className="font-semibold text-emerald-700">{activeCurr.symbol}</span>
              <span>{activeCurr.code}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isCurrencyOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-50">
                {Object.values(CURRENCY_MAP).map((item) => {
                  const selected = item.code === activeCurr.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        onCurrencyChange(item.code);
                        setIsCurrencyOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 text-emerald-800 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span className="font-mono text-[11px]">{item.code}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {isMobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isMobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 max-h-[75vh] overflow-y-auto">
          <nav className="grid grid-cols-1 gap-1" aria-label="Mobile Tool Navigation">
            {MOBILE_TOOLS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  currentPath === item.path
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
