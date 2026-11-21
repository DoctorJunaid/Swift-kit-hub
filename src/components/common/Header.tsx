import React, { useState, useRef, useEffect } from 'react';
import { CURRENCY_MAP } from '../../lib/tools-registry';
import {
  ChevronDown,
  FileSpreadsheet,
  Menu,
  Percent,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AmazonLogo,
  EtsyLogo,
  EuFlagIcon,
  LemonSqueezyLogo,
  PayPalLogo,
  ShopifyLogo,
  StripeLogo,
  TikTokLogo,
  UsFlagIcon,
} from './BrandIcons';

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

const MARKETPLACE_DROPDOWN_LINKS = [
  { label: 'Shopify Fees', path: '/shopify-fee-calculator', icon: <ShopifyLogo className="w-4 h-4 shrink-0" /> },
  { label: 'Etsy Seller Fees', path: '/etsy-fee-calculator', icon: <EtsyLogo className="w-4 h-4 shrink-0" /> },
  { label: 'Amazon FBA Fees', path: '/amazon-fba-low-inventory-fee-calculator', icon: <AmazonLogo className="w-4 h-4 shrink-0" /> },
  { label: 'TikTok Shop US', path: '/tiktok-shop-fee-calculator-us', icon: <TikTokLogo className="w-4 h-4 shrink-0" /> },
  { label: 'TikTok Shop UK VAT', path: '/tiktok-shop-fee-calculator-uk', icon: <TikTokLogo className="w-4 h-4 shrink-0" /> },
  { label: 'Stripe Fees', path: '/stripe-fee-calculator', icon: <StripeLogo className="w-4 h-4 shrink-0" /> },
  { label: 'PayPal Fees', path: '/paypal-fee-calculator', icon: <PayPalLogo className="w-4 h-4 shrink-0" /> },
  { label: 'MoR vs Stripe', path: '/stripe-vs-lemon-squeezy-vs-polar-mor', icon: <LemonSqueezyLogo className="w-4 h-4 shrink-0" /> },
];

const TARIFF_PROFIT_DROPDOWN_LINKS = [
  { label: 'US De Minimis ($800)', path: '/us-cbp-de-minimis-800-suspension-calculator', icon: <UsFlagIcon className="w-4 h-3 shrink-0" /> },
  { label: 'EU Parcel & IOSS', path: '/eu-3-euro-low-value-parcel-duty-ioss', icon: <EuFlagIcon className="w-4 h-3 shrink-0" /> },
  { label: 'CSV Payout Auditor', path: '/payout-statement-auditor', icon: <FileSpreadsheet className="w-4 h-4 text-[#059669] shrink-0" /> },
  { label: 'Product Margin', path: '/product-margin-calculator', icon: <Percent className="w-4 h-4 text-[#6929EC] shrink-0" /> },
  { label: 'Break-Even ROAS', path: '/break-even-roas-calculator', icon: <TrendingUp className="w-4 h-4 text-[#6929EC] shrink-0" /> },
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
  const [isCalcMenuOpen, setIsCalcMenuOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const lastScrollY = useRef(0);
  const calcRef = useRef<HTMLDivElement>(null);
  const currRef = useRef<HTMLDivElement>(null);
  const calcCloseTimer = useRef<number | null>(null);
  const currCloseTimer = useRef<number | null>(null);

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
      if (calcRef.current && !calcRef.current.contains(e.target as Node)) {
        setIsCalcMenuOpen(false);
      }
      if (currRef.current && !currRef.current.contains(e.target as Node)) {
        setIsCurrencyOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCalcMenuOpen(false);
        setIsCurrencyOpen(false);
        setIsMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      if (calcCloseTimer.current) window.clearTimeout(calcCloseTimer.current);
      if (currCloseTimer.current) window.clearTimeout(currCloseTimer.current);
    };
  }, []);

  const openCalcMenu = () => {
    if (calcCloseTimer.current) window.clearTimeout(calcCloseTimer.current);
    setIsCurrencyOpen(false);
    setIsCalcMenuOpen(true);
  };

  const scheduleCloseCalcMenu = () => {
    if (calcCloseTimer.current) window.clearTimeout(calcCloseTimer.current);
    calcCloseTimer.current = window.setTimeout(() => setIsCalcMenuOpen(false), 130);
  };

  const openCurrencyMenu = () => {
    if (currCloseTimer.current) window.clearTimeout(currCloseTimer.current);
    setIsCalcMenuOpen(false);
    setIsCurrencyOpen(true);
  };

  const scheduleCloseCurrencyMenu = () => {
    if (currCloseTimer.current) window.clearTimeout(currCloseTimer.current);
    currCloseTimer.current = window.setTimeout(() => setIsCurrencyOpen(false), 130);
  };

  const activeCurr = CURRENCY_MAP[currency] || CURRENCY_MAP.USD;

  return (
    <header
      className={`sticky top-0 z-50 bg-[#F7F5FC] border-b border-[#110E1B]/[0.05] text-[#110E1B] transition-transform duration-200 ${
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

        <nav className="hidden md:flex items-center gap-8" aria-label="Main Navigation">
          <div
            ref={calcRef}
            className="relative py-2"
            onMouseEnter={openCalcMenu}
            onMouseLeave={scheduleCloseCalcMenu}
          >
            <div className="inline-flex items-center gap-1">
              <a
                href="/#calculators"
                className={`text-[14px] transition-colors whitespace-nowrap ${
                  currentPath === '/'
                    ? 'text-[#6929EC] font-medium'
                    : 'text-[#3F3B52] hover:text-[#110E1B] font-normal'
                }`}
              >
                Calculators
              </a>
              <button
                type="button"
                aria-label="Toggle calculators menu"
                aria-expanded={isCalcMenuOpen}
                onClick={() => setIsCalcMenuOpen((prev) => !prev)}
                className="p-0.5 text-[#86829A] hover:text-[#6929EC] transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isCalcMenuOpen ? 'rotate-180 text-[#6929EC]' : 'rotate-0'
                  }`}
                />
              </button>
            </div>

            <div
              data-open={isCalcMenuOpen ? 'true' : 'false'}
              className="sk-dropdown-panel origin-top absolute left-0 top-full pt-2 z-50"
            >
              <div className="w-[500px] rounded-[20px] bg-white border border-[#110E1B]/[0.08] shadow-[0_24px_48px_-12px_rgba(17,14,27,0.14)] p-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86829A]">
                    Marketplace &amp; Payments
                  </div>
                  <div className="space-y-0.5">
                    {MARKETPLACE_DROPDOWN_LINKS.map((item) => (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={() => setIsCalcMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-[13px] transition-colors ${
                          currentPath === item.path
                            ? 'bg-[#F4F1FF] text-[#6929EC] font-medium'
                            : 'text-[#110E1B] hover:bg-[#F7F5FC]'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86829A]">
                    Tariffs &amp; Profit
                  </div>
                  <div className="space-y-0.5">
                    {TARIFF_PROFIT_DROPDOWN_LINKS.map((item) => (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={() => setIsCalcMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-[13px] transition-colors ${
                          currentPath === item.path
                            ? 'bg-[#F4F1FF] text-[#6929EC] font-medium'
                            : 'text-[#110E1B] hover:bg-[#F7F5FC]'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <a
            href="/us-cbp-de-minimis-800-suspension-calculator"
            className={`text-[14px] transition-colors whitespace-nowrap ${
              currentPath === '/us-cbp-de-minimis-800-suspension-calculator'
                ? 'text-[#6929EC] font-medium'
                : 'text-[#3F3B52] hover:text-[#110E1B] font-normal'
            }`}
          >
            US Tariffs
          </a>

          <a
            href="/etsy-fee-calculator"
            className={`text-[14px] transition-colors whitespace-nowrap ${
              currentPath === '/etsy-fee-calculator'
                ? 'text-[#6929EC] font-medium'
                : 'text-[#3F3B52] hover:text-[#110E1B] font-normal'
            }`}
          >
            Etsy &amp; Shopify
          </a>

          <a
            href="/payout-statement-auditor"
            className={`text-[14px] transition-colors whitespace-nowrap ${
              currentPath === '/payout-statement-auditor'
                ? 'text-[#6929EC] font-medium'
                : 'text-[#3F3B52] hover:text-[#110E1B] font-normal'
            }`}
          >
            CSV Audit
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            ref={currRef}
            className="relative py-2"
            onMouseEnter={openCurrencyMenu}
            onMouseLeave={scheduleCloseCurrencyMenu}
          >
            <button
              type="button"
              onClick={() => setIsCurrencyOpen((prev) => !prev)}
              aria-label="Select currency"
              aria-expanded={isCurrencyOpen}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-[10px] hover:bg-white text-[13px] font-normal text-[#3F3B52] transition-colors cursor-pointer tabular-nums"
            >
              <span className="font-medium text-[#6929EC]">{activeCurr.symbol}</span>
              <span>{activeCurr.code}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#86829A] transition-transform duration-200 ${
                  isCurrencyOpen ? 'rotate-180 text-[#6929EC]' : 'rotate-0'
                }`}
              />
            </button>

            <div
              data-open={isCurrencyOpen ? 'true' : 'false'}
              className="sk-dropdown-panel origin-top-right absolute right-0 top-full pt-1.5 z-50"
            >
              <div className="w-48 rounded-2xl bg-white border border-[#ECE9F6] shadow-[0_16px_40px_-12px_rgba(17,14,27,0.14)] py-1.5">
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
            </div>
          </div>

          <a
            href="/#calculators"
            className="sk-btn-matte hidden sm:inline-flex items-center h-10 px-5 rounded-[10px] bg-[#110C1D] hover:bg-[#6929EC] text-white text-[13px] font-medium whitespace-nowrap"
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
