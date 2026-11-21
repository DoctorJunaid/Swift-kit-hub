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
  { label: 'Calculators', path: '/#calculators', matchPath: '/' },
  { label: 'US Tariffs', path: '/us-cbp-de-minimis-800-suspension-calculator', matchPath: '/us-cbp-de-minimis-800-suspension-calculator' },
  { label: 'Etsy & Shopify', path: '/etsy-fee-calculator', matchPath: '/etsy-fee-calculator' },
  { label: 'CSV Audit', path: '/payout-statement-auditor', matchPath: '/payout-statement-auditor' },
];

const MOBILE_TOOLS = [
  { label: 'Profit Calculator (Home)', path: '/' },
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
      className={`sticky top-0 z-50 bg-[#F7F5FC]/90 backdrop-blur-md text-[#110E1B] transition-transform duration-200 ${
        isHidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="max-w-[1120px] mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-4">
        <a
          href="/"
          className="flex items-center gap-2.5 text-[#110E1B] hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="w-9 h-9 rounded-[10px] bg-[#6929EC] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor" aria-hidden="true">
              <path d="M12 2L14.3 8.4L21 7.2L16.2 12L21 16.8L14.3 15.6L12 22L9.7 15.6L3 16.8L7.8 12L3 7.2L9.7 8.4L12 2Z" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#110E1B]">
            SwiftKitHub
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-9" aria-label="Main Navigation">
          {PRIMARY_NAV.map((item) => {
            const active = currentPath === item.matchPath;
            return (
              <a
                key={item.path}
                href={item.path}
                className={`text-[14px] transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#6929EC] font-medium'
                    : 'text-[#3F3B52] hover:text-[#110E1B] font-normal'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div ref={currRef} className="relative">
            <button
              type="button"
              onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
              aria-label="Select currency"
              aria-expanded={isCurrencyOpen}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-[10px] hover:bg-white/80 text-[13px] font-normal text-[#3F3B52] transition-colors cursor-pointer tabular-nums"
            >
              <span className="font-medium text-[#6929EC]">{activeCurr.symbol}</span>
              <span>{activeCurr.code}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#86829A]" />
            </button>

            {isCurrencyOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-[#ECE9F6] shadow-[0_16px_40px_-12px_rgba(17,14,27,0.14)] py-1.5 z-50">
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
                      className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#F7F4FF] text-[#6929EC] font-medium'
                          : 'text-[#3F3B52] hover:bg-[#F7F5FC]'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span className="tabular-nums text-[12px]">{item.code}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href="/#calculators"
            className="hidden sm:inline-flex items-center h-10 px-5 rounded-[10px] bg-[#110C1D] hover:bg-[#6929EC] text-white text-[13px] font-medium transition-colors whitespace-nowrap"
          >
            All 13 Tools
          </a>

          <button
            type="button"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[10px] bg-white border border-[#ECE9F6] text-[#110E1B] hover:border-[#6929EC]/40 transition-colors cursor-pointer"
          >
            {isMobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isMobileOpen && (
        <div className="md:hidden border-t border-[#EAE7F5] bg-white px-6 py-4 max-h-[75vh] overflow-y-auto">
          <nav className="grid grid-cols-1 gap-1" aria-label="Mobile Tool Navigation">
            {MOBILE_TOOLS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={`px-3.5 py-2.5 rounded-[10px] text-[13px] transition-colors ${
                  currentPath === item.path
                    ? 'bg-[#F7F4FF] text-[#6929EC] font-medium'
                    : 'text-[#3F3B52] hover:bg-[#F7F5FC] font-normal'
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
