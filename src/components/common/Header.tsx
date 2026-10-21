import React, { useState, useRef, useEffect } from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { CATEGORIES } from '../../config/categories';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ArrowRight,
  Check,
  Menu,
  X
} from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  currency: string;
  onCurrencyChange: (currency: string) => void;
  onOpenProModal: () => void;
}

/* --- ISOMETRIC 3D VECTOR ILLUSTRATIONS (Ruul/Fintech Style) --- */

const IsometricInvoiceCoinsSvg: React.FC = () => (
  <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-36">
    {/* Shadow base */}
    <ellipse cx="120" cy="148" rx="85" ry="12" fill="#cbd5e1" opacity="0.5" />
    
    {/* Stacked 3D Banknotes Base */}
    <g transform="translate(45, 80)">
      <path d="M0 25 L65 0 L130 25 L65 50 Z" fill="#044b44" />
      <path d="M0 25 L65 50 L65 58 L0 33 Z" fill="#022e2a" />
      <path d="M130 25 L65 50 L65 58 L130 33 Z" fill="#011f1c" />
      <ellipse cx="65" cy="25" rx="18" ry="8" fill="#022e2a" stroke="#34d399" strokeWidth="1" />
    </g>

    {/* 3D Spreadsheet Document Sheet */}
    <g transform="translate(100, 20)">
      <path d="M15 15 L68 -12 L105 8 L52 35 Z" fill="#a7f3d0" />
      <path d="M15 15 L52 35 L52 95 L15 75 Z" fill="#6ee7b7" />
      <path d="M105 8 L52 35 L52 95 L105 68 Z" fill="#34d399" />
      {/* Spreadsheet Grid Lines */}
      <line x1="32" y1="24" x2="32" y2="84" stroke="#003e39" strokeWidth="1.5" strokeOpacity="0.4" />
      <line x1="22" y1="42" x2="46" y2="56" stroke="#003e39" strokeWidth="1.5" strokeOpacity="0.4" />
      <line x1="22" y1="57" x2="46" y2="71" stroke="#003e39" strokeWidth="1.5" strokeOpacity="0.4" />
      <line x1="65" y1="45" x2="95" y2="28" stroke="#003e39" strokeWidth="1.5" strokeOpacity="0.4" />
      <line x1="65" y1="60" x2="95" y2="43" stroke="#003e39" strokeWidth="1.5" strokeOpacity="0.4" />
    </g>

    {/* 3D Coin Stack */}
    <g transform="translate(50, 48)">
      {/* Coin 1 Bottom */}
      <path d="M10 45 C10 39 23 35 38 35 C53 35 66 39 66 45 L66 53 C66 59 53 63 38 63 C23 63 10 59 10 53 Z" fill="#012421" />
      <ellipse cx="38" cy="45" rx="28" ry="9" fill="#034841" stroke="#34d399" strokeWidth="1.5" />
      {/* Coin 2 Middle */}
      <path d="M10 32 C10 26 23 22 38 22 C53 22 66 26 66 32 L66 40 C66 46 53 50 38 50 C23 50 10 46 10 40 Z" fill="#012421" />
      <ellipse cx="38" cy="32" rx="28" ry="9" fill="#034841" stroke="#34d399" strokeWidth="1.5" />
      {/* Coin 3 Top */}
      <path d="M10 18 C10 12 23 8 38 8 C53 8 66 12 66 18 L66 26 C66 32 53 36 38 36 C23 36 10 32 10 26 Z" fill="#012421" />
      <ellipse cx="38" cy="18" rx="28" ry="9" fill="#3dd598" stroke="#a7f3d0" strokeWidth="1.5" />
      <ellipse cx="38" cy="18" rx="18" ry="5" fill="#10b981" />
      <text x="38" y="22" textAnchor="middle" fill="#001e1d" fontSize="11" fontWeight="bold">Σ</text>
    </g>
  </svg>
);

const IsometricShieldCashSvg: React.FC = () => (
  <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-36">
    {/* Shadow base */}
    <ellipse cx="120" cy="142" rx="75" ry="14" fill="#e2e8f0" opacity="0.6" />

    {/* Stack of Isometric Green Banknotes */}
    <g transform="translate(50, 65)">
      {/* Bottom bill */}
      <path d="M0 38 L65 8 L130 38 L65 68 Z" fill="#003e39" />
      <path d="M0 38 L65 68 L65 74 L0 44 Z" fill="#002724" />
      <path d="M130 38 L65 68 L65 74 L130 44 Z" fill="#001a18" />
      {/* Top bill */}
      <path d="M0 28 L65 -2 L130 28 L65 58 Z" fill="#004d46" />
      <path d="M0 28 L65 58 L65 66 L0 36 Z" fill="#003e39" />
      <path d="M130 28 L65 58 L65 66 L130 36 Z" fill="#002724" />
      {/* Denomination circle */}
      <ellipse cx="65" cy="28" rx="20" ry="9" fill="#003e39" stroke="#6ee7b7" strokeWidth="1.5" />
      <text x="65" y="32" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="bold">$</text>
    </g>

    {/* 3D Shield Floating Above */}
    <g transform="translate(95, 20)">
      <path d="M26 0 L52 10 V34 C52 50 40 64 26 69 C12 64 0 50 0 34 V10 L26 0 Z" fill="#003e39" />
      <path d="M26 3 L48 12 V34 C48 47 38 59 26 64 C14 59 4 47 4 34 V12 L26 3 Z" fill="#004d46" />
      <circle cx="26" cy="32" r="14" fill="#34d399" />
      <path d="M19 32 L23 36 L33 26" stroke="#001e1d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

const IsometricCryptoCardSvg: React.FC = () => (
  <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-36">
    {/* Shadow base */}
    <ellipse cx="120" cy="144" rx="75" ry="14" fill="#e2e8f0" opacity="0.6" />

    {/* Isometric Payment Card */}
    <g transform="translate(35, 75)">
      <path d="M0 32 L85 -8 L155 24 L70 64 Z" fill="#003e39" />
      <path d="M0 32 L70 64 L70 71 L0 39 Z" fill="#002724" />
      <path d="M155 24 L70 64 L70 71 L155 31 Z" fill="#001a18" />
      <text x="45" y="48" fill="#a7f3d0" fontSize="10" fontWeight="bold" letterSpacing="1" transform="rotate(22 45 48)">PAY 2026</text>
    </g>

    {/* 3D Coins Stack on Right */}
    <g transform="translate(130, 48)">
      {/* Bottom coin */}
      <path d="M10 40 C10 34 22 30 36 30 C50 30 62 34 62 40 L62 47 C62 53 50 57 36 57 C22 57 10 53 10 47 Z" fill="#002724" />
      <ellipse cx="36" cy="40" rx="26" ry="8" fill="#003e39" stroke="#34d399" strokeWidth="1.5" />
      {/* Middle coin */}
      <path d="M10 27 C10 21 22 17 36 17 C50 17 62 21 62 27 L62 34 C62 40 50 44 36 44 C22 44 10 40 10 34 Z" fill="#002724" />
      <ellipse cx="36" cy="27" rx="26" ry="8" fill="#003e39" stroke="#34d399" strokeWidth="1.5" />
      {/* Top coin */}
      <path d="M10 14 C10 8 22 4 36 4 C50 4 62 8 62 14 L62 21 C62 27 50 31 36 31 C22 31 10 27 10 21 Z" fill="#002724" />
      <ellipse cx="36" cy="14" rx="26" ry="8" fill="#3dd598" stroke="#a7f3d0" strokeWidth="1.5" />
      <text x="36" y="18" textAnchor="middle" fill="#001e1d" fontSize="11" fontWeight="bold">₮</text>
    </g>
  </svg>
);

const IsometricAnalyticsGrowthSvg: React.FC = () => (
  <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-36">
    {/* Shadow base */}
    <ellipse cx="120" cy="142" rx="75" ry="14" fill="#e2e8f0" opacity="0.6" />

    {/* 3D Isometric Bar 1 (Short) */}
    <g transform="translate(55, 78)">
      <path d="M12 0 L28 -8 L44 0 L28 8 Z" fill="#a7f3d0" />
      <path d="M12 0 L28 8 L28 42 L12 34 Z" fill="#34d399" />
      <path d="M44 0 L28 8 L28 42 L44 34 Z" fill="#10b981" />
    </g>

    {/* 3D Isometric Bar 2 (Medium) */}
    <g transform="translate(95, 52)">
      <path d="M12 0 L28 -8 L44 0 L28 8 Z" fill="#6ee7b7" />
      <path d="M12 0 L28 8 L28 66 L12 58 Z" fill="#059669" />
      <path d="M44 0 L28 8 L28 66 L44 58 Z" fill="#047857" />
    </g>

    {/* 3D Isometric Bar 3 (Tall) */}
    <g transform="translate(135, 26)">
      <path d="M12 0 L28 -8 L44 0 L28 8 Z" fill="#3dd598" />
      <path d="M12 0 L28 8 L28 92 L12 84 Z" fill="#004d46" />
      <path d="M44 0 L28 8 L28 92 L44 84 Z" fill="#003e39" />
    </g>

    {/* Trajectory dotted curve */}
    <path d="M68 70 Q115 35 155 18" stroke="#3dd598" strokeWidth="2.5" strokeDasharray="3 3" fill="none" />
    <polygon points="158,15 162,23 153,22" fill="#3dd598" />
  </svg>
);

/* --- AUTHENTIC COUNTRY SVG FLAGS --- */

const FlagUS: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 640 480" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <path fill="#bd3d44" d="M0 0h640v480H0"/>
    <path stroke="#fff" strokeWidth="37" d="M0 55.4h640M0 129.2h640M0 203.1h640M0 277h640M0 350.8h640M0 424.6h640"/>
    <path fill="#192f5d" d="M0 0h260v258.5H0z"/>
    <g fill="#fff">
      {[...Array(5)].map((_, r) => (
        <g key={r} transform={`translate(20, ${28 + r * 48})`}>
          {[...Array(6)].map((_, c) => (
            <circle key={c} cx={c * 40} cy="0" r="7" />
          ))}
        </g>
      ))}
      {[...Array(4)].map((_, r) => (
        <g key={r} transform={`translate(40, ${52 + r * 48})`}>
          {[...Array(5)].map((_, c) => (
            <circle key={c} cx={c * 40} cy="0" r="7" />
          ))}
        </g>
      ))}
    </g>
  </svg>
);

const FlagUK: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 30" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <clipPath id="uk-clip"><path d="M0 0v30h60V0z"/></clipPath>
    <path d="M0 0v30h60V0z" fill="#012169"/>
    <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6"/>
    <path d="M0 0l60 30m0-30L0 30" clipPath="url(#uk-clip)" stroke="#C8102E" strokeWidth="2"/>
    <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10"/>
    <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6"/>
  </svg>
);

const FlagEU: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 810 540" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect fill="#003399" width="810" height="540"/>
    <g fill="#ffcc00" transform="translate(405,270)">
      {[...Array(12)].map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x = Math.sin(angle) * 160;
        const y = -Math.cos(angle) * 160;
        return (
          <polygon
            key={i}
            points="0,-16 5,-4 16,-4 7,3 11,15 0,8 -11,15 -7,3 -16,-4 -5,-4"
            transform={`translate(${x},${y})`}
          />
        );
      })}
    </g>
  </svg>
);

const FlagCA: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 600 300" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="150" height="300" fill="#d80027"/>
    <rect x="150" width="300" height="300" fill="#ffffff"/>
    <rect x="450" width="150" height="300" fill="#d80027"/>
    <path fill="#d80027" d="M300 65 l16 32 26 -6 -10 26 30 14 -28 18 8 26 -22 -6 -12 36 -8 0 -12 -36 -22 6 8 -26 -28 -18 30 -14 -10 -26 26 6 16 -32 z M296 210 h8 v26 h-8 z"/>
  </svg>
);

const FlagAU: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 30" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="60" height="30" fill="#00008b"/>
    <g transform="scale(0.5)">
      <path d="M0 0v30h60V0z" fill="#012169"/>
      <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6"/>
      <path d="M0 0l60 30m0-30L0 30" stroke="#C8102E" strokeWidth="2"/>
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10"/>
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6"/>
    </g>
    <circle cx="15" cy="22" r="3.5" fill="#fff" />
    <circle cx="45" cy="7" r="1.5" fill="#fff"/>
    <circle cx="50" cy="11" r="1.5" fill="#fff"/>
    <circle cx="45" cy="22" r="1.5" fill="#fff"/>
    <circle cx="40" cy="16" r="1.5" fill="#fff"/>
    <circle cx="47" cy="17" r="1" fill="#fff"/>
  </svg>
);

const FlagPK: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 40" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="60" height="40" fill="#01411C"/>
    <rect width="15" height="40" fill="#FFFFFF"/>
    {/* Crescent Moon */}
    <circle cx="38" cy="20" r="11" fill="#FFFFFF"/>
    <circle cx="42" cy="16.5" r="9.5" fill="#01411C"/>
    {/* 5-pointed star pointing towards top right */}
    <polygon
      fill="#FFFFFF"
      points="42,10 43.5,14 48,14 44.5,16.5 46,21 42,18 38,21 39.5,16.5 36,14 40.5,14"
      transform="rotate(22 42 15)"
    />
  </svg>
);

const FlagIN: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 60 40" className={`${className} shrink-0 rounded-[2px] overflow-hidden shadow-xs border border-black/10`} aria-hidden="true">
    <rect width="60" height="13.33" y="0" fill="#FF9933"/>
    <rect width="60" height="13.34" y="13.33" fill="#FFFFFF"/>
    <rect width="60" height="13.33" y="26.67" fill="#138808"/>
    {/* Ashoka Chakra */}
    <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="0.9"/>
    <circle cx="30" cy="20" r="1" fill="#000080"/>
    <g stroke="#000080" strokeWidth="0.4">
      {[...Array(12)].map((_, i) => (
        <line
          key={i}
          x1="30"
          y1="15.2"
          x2="30"
          y2="24.8"
          transform={`rotate(${i * 15} 30 20)`}
        />
      ))}
    </g>
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  currency,
  onCurrencyChange,
  onOpenProModal
}) => {
  const [activeMenu, setActiveMenu] = useState<'solutions' | 'marketing' | 'ecommerce' | null>(null);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currencyRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar', region: 'United States', Flag: FlagUS },
    { code: 'GBP', symbol: '£', name: 'British Pound', region: 'United Kingdom', Flag: FlagUK },
    { code: 'EUR', symbol: '€', name: 'Euro', region: 'European Union', Flag: FlagEU },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', region: 'Canada', Flag: FlagCA },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', region: 'Australia', Flag: FlagAU },
    { code: 'PKR', symbol: 'Rs ', name: 'Pakistani Rupee', region: 'Pakistan', Flag: FlagPK },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee', region: 'India', Flag: FlagIN }
  ];

  const currentCurrencyObj = currencies.find(c => c.code === currency) || currencies[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseEnter = (menu: 'solutions' | 'marketing' | 'ecommerce') => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setCurrencyOpen(false);
    setActiveMenu(menu);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 180);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#001e1d] text-white">
      {/* 1. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-22 sm:h-24 py-4 sm:py-5 min-h-[88px] sm:min-h-[96px] flex items-center justify-between">
        
        {/* Brand Logo & Geometric Icon */}
        <div className="flex items-center space-x-10">
          <a
            href="/"
            className="flex items-center space-x-3.5 text-white transition-opacity hover:opacity-90 py-1"
          >
            {/* Minimalist Ruul-Style Geometric Slash Logo */}
            <svg className="w-8 h-8 text-white shrink-0" viewBox="0 0 28 28" fill="none">
              <path d="M4 5H20L16 10H0L4 5Z" fill="white" />
              <path d="M7 11H23L19 16H3L7 11Z" fill="white" />
              <path d="M10 17H26L22 22H6L10 17Z" fill="white" />
            </svg>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white leading-tight">ROAS & Profit OS</span>
              <span className="text-[11px] text-white/60 font-medium tracking-wider uppercase hidden sm:inline">2026 Unit Economics</span>
            </div>
          </a>

          {/* Clean Desktop Navigation (NO background boxes on hover) */}
          <nav
            ref={navRef}
            className="hidden lg:flex items-center space-x-8"
            onMouseLeave={handleMouseLeave}
          >
            {/* Item 1: Solutions (Toggles Mega-Menu) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('solutions')}
            >
              <button
                type="button"
                onClick={() => {
                  setCurrencyOpen(false);
                  setActiveMenu(activeMenu === 'solutions' ? null : 'solutions');
                }}
                className={`flex items-center space-x-1.5 py-3 text-[15px] font-medium transition-colors cursor-pointer bg-transparent hover:bg-transparent ${
                  activeMenu === 'solutions' ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
                }`}
                aria-expanded={activeMenu === 'solutions'}
              >
                <span>Solutions</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'solutions' ? 'rotate-180 text-white' : 'text-white/60'}`} />
              </button>
            </div>

            {/* Item 2: Marketing (Toggles Mega-Menu) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('marketing')}
            >
              <button
                type="button"
                onClick={() => {
                  setCurrencyOpen(false);
                  setActiveMenu(activeMenu === 'marketing' ? null : 'marketing');
                }}
                className={`flex items-center space-x-1.5 py-3 text-[15px] font-medium transition-colors cursor-pointer bg-transparent hover:bg-transparent ${
                  activeMenu === 'marketing' ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
                }`}
                aria-expanded={activeMenu === 'marketing'}
              >
                <span>Marketing</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'marketing' ? 'rotate-180 text-white' : 'text-white/60'}`} />
              </button>
            </div>

            {/* Item 3: E-Commerce (Toggles Mega-Menu) */}
            <div
              className="relative"
              onMouseEnter={() => handleMouseEnter('ecommerce')}
            >
              <button
                type="button"
                onClick={() => {
                  setCurrencyOpen(false);
                  setActiveMenu(activeMenu === 'ecommerce' ? null : 'ecommerce');
                }}
                className={`flex items-center space-x-1.5 py-3 text-[15px] font-medium transition-colors cursor-pointer bg-transparent hover:bg-transparent ${
                  activeMenu === 'ecommerce' ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
                }`}
                aria-expanded={activeMenu === 'ecommerce'}
              >
                <span>E-Commerce</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'ecommerce' ? 'rotate-180 text-white' : 'text-white/60'}`} />
              </button>
            </div>

            {/* Item 4: Compare Fees (Direct Link, NO background) */}
            <a
              href="/compare-platform-fees"
              className="py-3 text-[15px] font-medium text-white/80 hover:text-white transition-colors bg-transparent hover:bg-transparent"
            >
              Fee Schedules
            </a>

            {/* Item 5: Formulas Guide (Direct Link, NO background) */}
            <a
              href="/ecommerce-formulas-guide"
              className="py-3 text-[15px] font-medium text-white/80 hover:text-white transition-colors bg-transparent hover:bg-transparent"
            >
              Formulas Guide
            </a>
          </nav>
        </div>

        {/* Right Actions: Currency Selector & Pro Button */}
        <div className="flex items-center space-x-4">
          
          {/* Currency Dropdown (Clean rounded pill with real-world flag) */}
          <div ref={currencyRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                setCurrencyOpen(!currencyOpen);
              }}
              className="flex items-center space-x-2 px-3.5 py-2 text-xs font-medium text-white/90 hover:text-white rounded-full border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer shadow-xs"
              aria-label="Select Currency"
              aria-expanded={currencyOpen}
            >
              <currentCurrencyObj.Flag className="w-4 h-3 rounded-[2px]" />
              <span className="font-semibold text-emerald-300">{currentCurrencyObj.symbol}</span>
              <span className="text-white/90 font-medium">{currentCurrencyObj.code}</span>
              <ChevronDown className={`w-3 h-3 text-white/50 transition-transform duration-150 ${currencyOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Currency Dropdown Popover */}
            <AnimatePresence>
              {currencyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-60 bg-[#002724] border border-white/15 rounded-2xl shadow-2xl p-2 z-50 text-xs text-white divide-y divide-white/5"
                >
                  <div className="px-2.5 py-1.5 text-[10px] uppercase font-semibold text-emerald-300/70 tracking-wider">
                    Select Currency & Region
                  </div>
                  <div className="pt-1 space-y-0.5">
                    {currencies.map(c => {
                      const isSelected = c.code === currency;
                      const FlagComp = c.Flag;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            onCurrencyChange(c.code);
                            setCurrencyOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-white/15 text-white font-semibold'
                              : 'text-white/75 hover:bg-white/10 hover:text-white font-normal'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <FlagComp className="w-5 h-3.5 rounded-[2px]" />
                            <div>
                              <div className="flex items-center space-x-1.5">
                                <span className="font-medium text-white">{c.code}</span>
                                <span className="text-emerald-300 font-semibold text-[11px]">({c.symbol.trim()})</span>
                              </div>
                              <span className="text-[10px] text-white/50 block leading-tight">{c.name}</span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pro Seller Toolkit CTA Pill with improved border-radius & styling */}
          <button
            onClick={onOpenProModal}
            className="hidden sm:inline-flex items-center space-x-2.5 px-4 py-2.5 bg-white hover:bg-emerald-50 text-[#001e1d] font-semibold text-xs rounded-full border border-white/80 shadow-sm hover:shadow-md transition-all cursor-pointer group active:scale-[0.98]"
          >
            <span className="flex items-center space-x-1.5 tracking-tight">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
              </span>
              <span>Pro Toolkit</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#001e1d] text-emerald-300 text-[11px] font-bold tracking-tight group-hover:bg-[#003e39] transition-colors">
              $19
            </span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-white/80 hover:text-white transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* 3. Full-Width Animated Hover-Expand Mega-Menus (Ruul-Inspired Cards in #e9eae3 Tray) */}
      <AnimatePresence>
        {activeMenu && (
          <>
            {/* Smooth Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="hidden lg:block fixed inset-0 top-[88px] sm:top-[96px] bg-black/40 backdrop-blur-2xs z-30"
              onClick={() => setActiveMenu(null)}
            />

            {/* Mega-Menu Floating Tray Container */}
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="hidden lg:block absolute top-full inset-x-0 bg-[#e9eae3] border-b border-black/10 shadow-2xl z-40 py-8 px-6 sm:px-8"
              onMouseEnter={() => {
                if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
              }}
              onMouseLeave={handleMouseLeave}
            >
              <div className="max-w-7xl mx-auto">
                
                {/* MENU VARIANT 1: Solutions Overview */}
                {activeMenu === 'solutions' && (
                  <div className="grid grid-cols-4 gap-5">
                    {/* Card 1: Break-Even ROAS */}
                    <a
                      href="/"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Break-Even ROAS
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Interactive media attribution and unit economics calculation engine.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Flagship Model
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricInvoiceCoinsSvg />
                      </div>
                    </a>

                    {/* Card 2: Marketplace Fee Auditing */}
                    <a
                      href="/category/ecommerce-shopify-calculators"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Marketplace Fees
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          2026 take-rate schedules for Shopify, TikTok Shop, Etsy, and Stripe.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Live Audits
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricShieldCashSvg />
                      </div>
                    </a>

                    {/* Card 3: Paid Media Attribution */}
                    <a
                      href="/cpm-cpc-ctr-calculator"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Ad Spend & CTR
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          High-precision CPM, CPC, and CTR analytics for TikTok & Meta advertisers.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Instant Math
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricCryptoCardSvg />
                      </div>
                    </a>

                    {/* Card 4: All 10 General Suites */}
                    <a
                      href="/category/marketing-advertising-calculators"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          All 10 Suites
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Explore 71 planned tools across PDF, SEO, Developer utilities, and business math.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#003e39] group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Full Catalog
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricAnalyticsGrowthSvg />
                      </div>
                    </a>
                  </div>
                )}

                {/* MENU VARIANT 2: Marketing & Advertising Calculators */}
                {activeMenu === 'marketing' && (
                  <div className="grid grid-cols-4 gap-5">
                    {/* Card 1: ROAS Calculator */}
                    <a
                      href="/roas-calculator"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          ROAS Calculator
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Calculate target return on ad spend and gross margin with real-time feedback.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Target Multiplier
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricInvoiceCoinsSvg />
                      </div>
                    </a>

                    {/* Card 2: Break-Even ROAS */}
                    <a
                      href="/"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Break-Even Floor
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Identify your exact zero-profit multiplier so you never spend media at a loss.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Benchmark
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricShieldCashSvg />
                      </div>
                    </a>

                    {/* Card 3: CPM, CPC & CTR */}
                    <a
                      href="/cpm-cpc-ctr-calculator"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          CPM, CPC & CTR
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Diagnostic math for click-through rate, cost per mille, and creative efficiency.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Live Tool
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricCryptoCardSvg />
                      </div>
                    </a>

                    {/* Card 4: CPA & Cost-Per-Lead */}
                    <a
                      href="/category/marketing-advertising-calculators"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          CPA & Lead Cost
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Customer acquisition cost modeling and conversion rate budgeting for growth teams.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Roadmap
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricAnalyticsGrowthSvg />
                      </div>
                    </a>
                  </div>
                )}

                {/* MENU VARIANT 3: E-Commerce & Marketplace Fees */}
                {activeMenu === 'ecommerce' && (
                  <div className="grid grid-cols-4 gap-5">
                    {/* Card 1: Shopify Fees */}
                    <a
                      href="/shopify-fee-calculator"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Shopify Fees
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Simulate order volume, transaction rates, app overhead, and net seller payout.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Store Audits
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricInvoiceCoinsSvg />
                      </div>
                    </a>

                    {/* Card 2: TikTok Shop US & UK */}
                    <a
                      href="/tiktok-shop-fee-calculator-us"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          TikTok Shop
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Official 2026 referral fees, transaction take-rates, and creator affiliate cuts.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          US & UK
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricShieldCashSvg />
                      </div>
                    </a>

                    {/* Card 3: Etsy Seller Fee Audit */}
                    <a
                      href="/etsy-fee-calculator"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Etsy Seller Audit
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          6.5% transaction cuts, listing fees, and payment processing breakdown.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Live
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricCryptoCardSvg />
                      </div>
                    </a>

                    {/* Card 4: Stripe Reverse Invoice */}
                    <a
                      href="/stripe-fee-calculator"
                      onClick={() => setActiveMenu(null)}
                      className="bg-white rounded-2xl p-6 border border-slate-200/60 hover:border-transparent flex flex-col justify-between h-[360px] group transition-colors duration-200 hover:bg-[#003e39] hover:shadow-md relative overflow-hidden text-left"
                    >
                      <div>
                        <h3 className="text-2xl font-medium tracking-tight text-[#001e1d] group-hover:text-white transition-colors mb-2">
                          Stripe Invoice
                        </h3>
                        <p className="text-xs text-slate-500 group-hover:text-emerald-100/75 transition-colors leading-relaxed font-normal">
                          Reverse fee calculator to ensure you charge clients the exact required net amount.
                        </p>
                        <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full bg-[#003e39] text-white group-hover:bg-white/20 group-hover:text-white transition-colors text-[10px] font-semibold tracking-wider uppercase">
                          Live
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <IsometricAnalyticsGrowthSvg />
                      </div>
                    </a>
                  </div>
                )}

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 4. Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#002724] border-t border-white/10 px-4 py-6 space-y-4 text-white text-sm"
          >
            <div className="font-semibold text-xs uppercase tracking-wider text-emerald-300">
              Solutions & Calculators
            </div>
            <div className="flex flex-col space-y-2">
              <a href="/" className="py-1 text-white/90 hover:text-white">Break-Even ROAS Calculator</a>
              <a href="/roas-calculator" className="py-1 text-white/90 hover:text-white">ROAS Multiplier Calculator</a>
              <a href="/cpm-cpc-ctr-calculator" className="py-1 text-white/90 hover:text-white">CPM, CPC & CTR Tool</a>
              <a href="/category/ecommerce-shopify-calculators" className="py-1 text-white/90 hover:text-white">Marketplace Fee Calculators</a>
              <a href="/compare-platform-fees" className="py-1 text-white/90 hover:text-white">Compare Platform Fees</a>
              <a href="/ecommerce-formulas-guide" className="py-1 text-white/90 hover:text-white">Formulas & Tactics Guide</a>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenProModal();
                }}
                className="w-full py-3 bg-white text-[#001e1d] text-xs font-semibold rounded-full text-center cursor-pointer shadow-sm hover:bg-emerald-50 transition-colors flex items-center justify-center space-x-2"
              >
                <span>Get Pro Seller Toolkit</span>
                <span className="px-2 py-0.5 rounded-full bg-[#001e1d] text-emerald-300 text-[11px] font-bold">
                  $19
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
