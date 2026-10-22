import React, { useState, useMemo } from 'react';
import { CATEGORIES, ToolItem } from '../../config/categories';
import { HeroSection } from '../home/HeroSection';
import { CategoryHeaderSvg } from '../common/CategoryHeaderSvg';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
  Cpu,
  Share2 as ShareIcon,
  TrendingUp,
  Percent,
  Lock,
  Coins,
  ChevronDown,
  LayoutGrid,
  Clock,
  Sparkles,
  Filter
} from 'lucide-react';

/* --- CATEGORY SHORT LABELS FOR CLEAN 1-2 LINE PILLS --- */
const CATEGORY_SHORT_NAMES: Record<string, string> = {
  'marketing-advertising': 'Marketing & Ads',
  'ecommerce-shopify': 'E-Commerce & Shopify',
  'pdf-document-tools': 'PDF Tools',
  'seo-webmaster-tools': 'SEO & Web',
  'image-media-tools': 'Image & Media',
  'developer-code-utilities': 'Development',
  'social-media-growth-calculators': 'Social Media',
  'finance-personal-calculators': 'Calculators',
  'text-writing-tools': 'Text & Writing',
  'converters-format-utilities': 'Converters',
};

/* --- TACTILE 3D ISOMETRIC CATEGORY ILLUSTRATIONS (Inspired by Kraving Mobile App Reference) --- */

interface CategoryTheme {
  gradient: string;
  border: string;
  badgeBg: string;
  kicker: string;
  heading: string;
  ctaText: string;
}

const getCategoryTheme = (category: { id: string; name: string }): CategoryTheme => {
  const id = category.id.toLowerCase();

  if (id.includes('marketing')) {
    return {
      gradient: 'from-[#1B1B1B] via-[#2A2A2A] to-[#141414]',
      border: 'border-[#3D3D3D]',
      badgeBg: 'bg-[#3D3D3D] text-[#FFFFFF]',
      kicker: 'ADVERTISING & ROAS',
      heading: 'Marketing & Ads',
      ctaText: 'Explore Marketing Suite'
    };
  }
  if (id.includes('ecommerce') || id.includes('shopify')) {
    return {
      gradient: 'from-[#ff5875] via-[#f43f5e] to-[#e11d48]',
      border: 'border-rose-400/30',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'MERCHANT SUITE',
      heading: 'E-Commerce & Shopify',
      ctaText: 'Explore E-Commerce Suite'
    };
  }
  if (id.includes('pdf')) {
    return {
      gradient: 'from-[#4338ca] via-[#3730a3] to-[#1e1b4b]',
      border: 'border-indigo-400/25',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'IN-BROWSER PRIVACY',
      heading: 'PDF & Documents',
      ctaText: 'Open PDF Suite'
    };
  }
  if (id.includes('seo')) {
    return {
      gradient: 'from-[#0284c7] via-[#0369a1] to-[#082f49]',
      border: 'border-sky-400/25',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'AUDIT & CRAWLING',
      heading: 'SEO & Web Auditing',
      ctaText: 'Launch SEO Tools'
    };
  }
  if (id.includes('social')) {
    return {
      gradient: 'from-[#f43f5e] via-[#e11d48] to-[#9f1239]',
      border: 'border-rose-400/25',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'CREATOR METRICS',
      heading: 'Social Media Analytics',
      ctaText: 'Calculate Engagement'
    };
  }
  if (id.includes('image') || id.includes('media')) {
    return {
      gradient: 'from-[#9333ea] via-[#7c3aed] to-[#4c1d95]',
      border: 'border-purple-400/25',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'CANVAS & PIXELS',
      heading: 'Image & Media Tools',
      ctaText: 'Open Media Suite'
    };
  }
  if (id.includes('developer')) {
    return {
      gradient: 'from-[#1e293b] via-[#0f172a] to-[#020617]',
      border: 'border-cyan-500/30',
      badgeBg: 'bg-cyan-500/20 text-cyan-300',
      kicker: 'OFFLINE & SECURE',
      heading: 'Developer Utilities',
      ctaText: 'Explore Dev Utilities'
    };
  }
  if (id.includes('everyday')) {
    return {
      gradient: 'from-[#0d9488] via-[#0f766e] to-[#115e59]',
      border: 'border-teal-400/25',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'RAPID UTILITIES',
      heading: 'Everyday Calculators',
      ctaText: 'Open Daily Calculators'
    };
  }
  if (id.includes('text')) {
    return {
      gradient: 'from-[#475569] via-[#334155] to-[#1e293b]',
      border: 'border-slate-400/25',
      badgeBg: 'bg-white/20 text-white',
      kicker: 'CLEAN EDITING',
      heading: 'Text & Writing Utilities',
      ctaText: 'Open Text Tools'
    };
  }
  return {
    gradient: 'from-[#d97706] via-[#b45309] to-[#78350f]',
    border: 'border-amber-400/25',
    badgeBg: 'bg-white/20 text-white',
    kicker: 'INSTANT ASSETS',
    heading: 'Generators & Converters',
    ctaText: 'Open Generators'
  };
};

const CategoryArtwork: React.FC<{ categoryId: string }> = ({ categoryId }) => {
  const id = categoryId.toLowerCase();

  // 1. Marketing & Advertising: Staggered Rising Bars (2px, 4px, 6px lift) + Floating Coin (+3px) + Glowing Arrow
  if (id.includes('marketing')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="markShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="markBarTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="markBarLeft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#71717A" />
            <stop offset="100%" stopColor="#3D3D3D" />
          </linearGradient>
          <linearGradient id="markBarRight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3D3D3D" />
            <stop offset="100%" stopColor="#1B1B1B" />
          </linearGradient>
          <linearGradient id="markGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>
        </defs>

        {/* Ambient base shadow */}
        <ellipse cx="120" cy="142" rx="85" ry="14" fill="url(#markShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Bar 1 - lifts 2px */}
        <g transform="translate(45, 60)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <path d="M0 20 L22 8 L44 20 L22 32 Z" fill="url(#markBarTop)" />
            <path d="M0 20 L22 32 L22 72 L0 60 Z" fill="url(#markBarLeft)" />
            <path d="M44 20 L22 32 L22 72 L44 60 Z" fill="url(#markBarRight)" />
          </g>
        </g>

        {/* 3D Bar 2 - lifts 3.5px */}
        <g transform="translate(80, 38)">
          <g className="transition-transform duration-300 ease-out delay-75 group-hover:-translate-y-2">
            <path d="M0 20 L22 8 L44 20 L22 32 Z" fill="#E4E4E7" />
            <path d="M0 20 L22 32 L22 94 L0 82 Z" fill="#A1A1AA" />
            <path d="M44 20 L22 32 L22 94 L44 82 Z" fill="#52525B" />
          </g>
        </g>

        {/* 3D Bar 3 - lifts 5px */}
        <g transform="translate(115, 12)">
          <g className="transition-transform duration-300 ease-out delay-150 group-hover:-translate-y-3">
            <path d="M0 20 L22 8 L44 20 L22 32 Z" fill="#FFFFFF" />
            <path d="M0 20 L22 32 L22 120 L0 108 Z" fill="#D4D4D8" />
            <path d="M44 20 L22 32 L22 120 L44 108 Z" fill="#71717A" />
          </g>
        </g>

        {/* 3D Gold Coin - Lifts 3px with tiny 4deg shimmer */}
        <g transform="translate(160, 42)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-6" style={{ transformOrigin: '20px 20px' }}>
            <ellipse cx="20" cy="20" rx="18" ry="18" fill="url(#markGold)" stroke="#fef9c3" strokeWidth="1.5" />
            <ellipse cx="20" cy="20" rx="14" ry="14" fill="none" stroke="#713f12" strokeWidth="1" strokeDasharray="2 2" />
            <text x="20" y="26" textAnchor="middle" fill="#713f12" fontSize="16" fontWeight="900" fontFamily="sans-serif">$</text>
          </g>
        </g>

        {/* Growth Curve - Glows and thickens on hover */}
        <g className="transition-all duration-300 group-hover:brightness-110">
          <path
            d="M50 90 Q100 45 155 18"
            stroke="#3dd598"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            filter="drop-shadow(0 2px 8px rgba(61,213,152,0.8))"
          />
          <polygon points="152,10 166,16 156,26" fill="#3dd598" />
        </g>
      </svg>
    );
  }

  // 2. E-Commerce & Shopify: 3D Order Gift Box Gentle Lift (2px) + Swinging Price Tag + Coin Float
  if (id.includes('ecommerce') || id.includes('shopify')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="ecomShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="144" rx="80" ry="14" fill="url(#ecomShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Isometric Gift Box */}
        <g transform="translate(70, 32)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
            <path d="M50 0 L100 25 L50 50 L0 25 Z" fill="#ffffff" />
            <path d="M0 25 L50 50 L50 95 L0 70 Z" fill="#ffe4e6" />
            <path d="M100 25 L50 50 L50 95 L100 70 Z" fill="#fecdd3" />

            <path d="M25 12.5 L75 37.5 L67 41.5 L17 16.5 Z" fill="url(#goldRibbon)" />
            <path d="M75 12.5 L25 37.5 L33 41.5 L83 16.5 Z" fill="url(#goldRibbon)" />
            <path d="M21 35.5 L29 39.5 L29 84.5 L21 80.5 Z" fill="url(#goldRibbon)" />
            <path d="M71 39.5 L79 35.5 L79 80.5 L71 84.5 Z" fill="url(#goldRibbon)" />

            <ellipse cx="44" cy="20" rx="9" ry="5" fill="#fef08a" transform="rotate(-25 44 20)" />
            <ellipse cx="56" cy="20" rx="9" ry="5" fill="#fef08a" transform="rotate(25 56 20)" />
            <circle cx="50" cy="22" r="5" fill="#ca8a04" />

            {/* Merchant 2026 Tag - Smooth Pendulum Swing */}
            <g transform="translate(78, 48)">
              <g className="card-anim-tag">
                <polygon points="0,0 24,12 24,28 0,16" fill="#003e39" />
                <circle cx="6" cy="6" r="2" fill="#fff" />
                <text x="14" y="20" fill="#3dd598" fontSize="8" fontWeight="bold">2026</text>
              </g>
            </g>
          </g>
        </g>

        {/* Currency Coin - Smooth 2.5px hover lift */}
        <g transform="translate(170, 75)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2">
            <ellipse cx="14" cy="14" rx="12" ry="12" fill="url(#goldRibbon)" stroke="#fef08a" strokeWidth="1" />
            <text x="14" y="18" textAnchor="middle" fill="#713f12" fontSize="11" fontWeight="bold">₨</text>
          </g>
        </g>
      </svg>
    );
  }

  // 3. PDF & Documents: Fanning Paper Stack (left/mid/right 2px) + Red PDF Seal Lift
  if (id.includes('pdf')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="pdfShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pdfRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="142" rx="75" ry="14" fill="url(#pdfShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* Back Sheet - subtle fan left */}
        <g transform="translate(65, 20)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-x-1.5 group-hover:rotate-[-2deg]" style={{ transformOrigin: '30px 85px' }}>
            <polygon points="20,10 85,0 95,75 30,85" fill="#64748b" opacity="0.4" />
          </g>
        </g>

        {/* Middle Sheet - subtle lift */}
        <g transform="translate(75, 26)">
          <g className="transition-transform duration-300 ease-out delay-75 group-hover:-translate-y-1">
            <polygon points="15,10 80,0 90,80 25,90" fill="#cbd5e1" opacity="0.7" />
          </g>
        </g>

        {/* Front Main Sheet - subtle fan right */}
        <g transform="translate(85, 34)">
          <g className="transition-transform duration-300 ease-out delay-100 group-hover:translate-x-1 group-hover:-translate-y-1.5">
            <polygon points="0,15 70,0 85,85 15,100" fill="#ffffff" />
            <polygon points="70,0 85,85 70,16" fill="#e2e8f0" />
            <polygon points="70,0 85,15 70,15" fill="#cbd5e1" />

            <line x1="16" y1="28" x2="62" y2="18" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
            <line x1="18" y1="40" x2="66" y2="30" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <line x1="20" y1="52" x2="68" y2="42" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <line x1="22" y1="64" x2="55" y2="57" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />

            {/* Verified seal with pulse */}
            <circle cx="58" cy="74" r="8" fill="#10b981" className="transition-transform duration-300 group-hover:scale-105" style={{ transformOrigin: '58px 74px' }} />
            <path d="M54 74 L57 77 L62 71" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* Red 3D PDF Badge - Lifts 2px forward */}
        <g transform="translate(55, 80)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1.5" style={{ transformOrigin: '23px 13px' }}>
            <rect x="0" y="4" width="46" height="26" rx="6" fill="#7f1d1d" />
            <rect x="0" y="0" width="46" height="26" rx="6" fill="url(#pdfRed)" stroke="#fca5a5" strokeWidth="1" />
            <text x="23" y="18" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900" letterSpacing="1">PDF</text>
          </g>
        </g>
      </svg>
    );
  }

  // 4. SEO & Website: Turquoise Candle Breathing Flame + Sonar Radar Pulse
  if (id.includes('seo')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="candleShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="glassBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#0284c7" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0369a1" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="40%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="144" rx="70" ry="14" fill="url(#candleShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* Glass Vessel Body */}
        <g transform="translate(85, 25)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <ellipse cx="35" cy="95" rx="32" ry="12" fill="#082f49" />

            <path
              d="M3 35 C3 35 3 95 3 95 C3 102 67 102 67 95 C67 95 67 35 67 35 Z"
              fill="url(#glassBody)"
              stroke="#7dd3fc"
              strokeWidth="1.5"
            />

            <path
              d="M8 48 C8 48 8 90 8 90 C8 96 62 96 62 90 C62 90 62 48 62 48 Z"
              fill="#0284c7"
              opacity="0.85"
            />

            <ellipse cx="35" cy="35" rx="32" ry="12" fill="#bae6fd" stroke="#ffffff" strokeWidth="1.5" opacity="0.9" />
            <ellipse cx="35" cy="35" rx="26" ry="9" fill="#0369a1" />

            {/* Breathing Organic Flame */}
            <g className="card-anim-flame">
              <ellipse cx="35" cy="22" rx="9" ry="16" fill="url(#innerGlow)" />
              <circle cx="35" cy="24" r="5" fill="#fef9c3" />
            </g>

            <path d="M12 40 L12 88" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
            <path d="M18 45 L18 75" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
          </g>
        </g>

        {/* Radar Pin + Sonar Expanding Wave */}
        <g transform="translate(155, 60)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <circle cx="16" cy="16" r="14" fill="none" stroke="#3dd598" strokeWidth="2" className="card-anim-radar" />
            <circle cx="16" cy="16" r="14" fill="#003e39" stroke="#3dd598" strokeWidth="2" />
            <circle cx="16" cy="16" r="5" fill="#3dd598" />
          </g>
        </g>
      </svg>
    );
  }

  // 5. Social Media: 3D Glossy Puffy Heart Rhythmic Heartbeat + Rising +99k Pill
  if (id.includes('social')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="socShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#fda4af" />
            <stop offset="70%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#881337" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="144" rx="70" ry="14" fill="url(#socShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Heart - Rhythmic Heartbeat Pulse (centered on itself) */}
        <g transform="translate(70, 20)">
          <g className="card-anim-heart">
            <path
              d="M50 88 C15 65 0 45 0 26 C0 11 11 0 26 0 C36 0 45 6 50 15 C55 6 64 0 74 0 C89 0 100 11 100 26 C100 45 85 65 50 88 Z"
              fill="url(#heartGrad)"
              stroke="#fff1f2"
              strokeWidth="2"
              filter="drop-shadow(0 10px 15px rgba(136,19,55,0.4))"
            />

            <ellipse cx="25" cy="18" rx="14" ry="7" fill="#ffffff" opacity="0.6" transform="rotate(-30 25 18)" />
            <circle cx="16" cy="14" r="3" fill="#ffffff" opacity="0.8" />
          </g>
        </g>

        {/* +99k Engagement Pill - Lifts 2.5px */}
        <g transform="translate(140, 70)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-[-2deg]">
            <rect x="0" y="0" width="56" height="24" rx="12" fill="#ffffff" stroke="#fecdd3" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="5" fill="#f43f5e" />
            <text x="32" y="16" textAnchor="middle" fill="#881337" fontSize="10" fontWeight="900">+99k</text>
          </g>
        </g>
      </svg>
    );
  }

  // 6. Image & Media: Camera Shutter Press (-1.5px) + Lens Focus Pull (scale 1.05) + Polaroid Eject (3px)
  if (id.includes('image') || id.includes('media')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="camShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lensRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="50%" stopColor="#6b21a8" />
            <stop offset="100%" stopColor="#3b0764" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="142" rx="75" ry="14" fill="url(#camShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Camera Body */}
        <g transform="translate(65, 30)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <path d="M15 30 L65 8 L110 28 L60 50 Z" fill="#c084fc" />
            <path d="M15 30 L60 50 L60 90 L15 70 Z" fill="#7e22ce" />
            <path d="M110 28 L60 50 L60 90 L110 68 Z" fill="#581c87" />

            {/* Shutter Button - Depresses 1.5px like a real camera shutter click */}
            <g className="transition-transform duration-150 ease-out group-hover:translate-y-1">
              <path d="M35 18 L48 12 L53 14 L40 20 Z" fill="#fbbf24" />
              <path d="M35 18 L40 20 L40 24 L35 22 Z" fill="#d97706" />
            </g>

            <path d="M75 14 L90 8 L95 10 L80 16 Z" fill="#ffffff" />

            {/* Camera Lens - Optical Focus Pull (scale 1.05 around center) */}
            <g className="transition-transform duration-300 ease-out group-hover:scale-105" style={{ transformOrigin: '60px 62px' }}>
              <ellipse cx="60" cy="62" rx="24" ry="16" fill="url(#lensRing)" stroke="#ffffff" strokeWidth="2" />
              <ellipse cx="60" cy="62" rx="16" ry="10" fill="#0f172a" />
              <ellipse cx="60" cy="62" rx="10" ry="6" fill="#38bdf8" opacity="0.8" />
              <ellipse cx="58" cy="60" rx="3" ry="2" fill="#ffffff" />
            </g>
          </g>
        </g>

        {/* Ejecting Polaroid Snapshot - Slides out 3px */}
        <g transform="translate(150, 20)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-2 group-hover:-translate-y-2 group-hover:rotate-3" style={{ transformOrigin: '11px 50px' }}>
            <polygon points="5,5 38,0 44,45 11,50" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <polygon points="9,9 35,5 39,33 13,37" fill="#818cf8" />
            <circle cx="20" cy="18" r="4" fill="#fde047" />
          </g>
        </g>
      </svg>
    );
  }

  // 7. Developer Utilities: Terminal Monolith + Pulsing Cyan Code + Blinking LED
  if (id.includes('developer')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="devShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="144" rx="80" ry="14" fill="url(#devShadow)" className="transition-all duration-300 group-hover:opacity-40" />
        <ellipse cx="120" cy="142" rx="55" ry="8" fill="#06b6d4" opacity="0.15" />

        {/* Terminal Screen */}
        <g transform="translate(60, 25)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <path d="M15 25 L85 0 L125 22 L55 47 Z" fill="#334155" />
            <path d="M15 25 L55 47 L55 95 L15 73 Z" fill="#0f172a" />
            <path d="M125 22 L55 47 L55 95 L125 70 Z" fill="#020617" stroke="#06b6d4" strokeWidth="1.5" />

            {/* Status LEDs */}
            <circle cx="68" cy="46" r="2.5" fill="#ef4444" />
            <circle cx="76" cy="43" r="2.5" fill="#f59e0b" />
            <circle cx="84" cy="40" r="2.5" fill="#10b981" className="transition-opacity duration-300 group-hover:animate-pulse" />

            {/* Neon Glowing Code Glyphs </ > - Glows on hover */}
            <text
              x="88"
              y="68"
              fill="#38bdf8"
              fontSize="20"
              fontWeight="900"
              fontFamily="monospace"
              className="card-anim-code"
            >
              &lt;/&gt;
            </text>

            <line x1="68" y1="76" x2="108" y2="62" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
            <line x1="72" y1="84" x2="114" y2="70" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Cyber Hex Chip - Rotates 15deg on hover */}
        <g transform="translate(165, 45)">
          <g className="transition-transform duration-500 ease-out group-hover:rotate-12 group-hover:scale-105" style={{ transformOrigin: '12px 12px' }}>
            <polygon points="12,0 24,6 24,18 12,24 0,18 0,6" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="3" fill="#ffffff" />
          </g>
        </g>
      </svg>
    );
  }

  // 8. Everyday Calculators: Calculator Keys Depress (+1px) + Rotating ÷ Symbol
  if (id.includes('everyday')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="calcShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="144" rx="75" ry="14" fill="url(#calcShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* Calculator Body */}
        <g transform="translate(70, 22)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <path d="M15 28 L65 5 L105 24 L55 47 Z" fill="#99f6e4" />
            <path d="M15 28 L55 47 L55 98 L15 79 Z" fill="#0d9488" />
            <path d="M105 24 L55 47 L55 98 L105 75 Z" fill="#115e59" />

            {/* LCD Screen Display */}
            <path d="M35 30 L65 17 L88 28 L58 41 Z" fill="#042f2e" stroke="#2dd4bf" strokeWidth="1" />
            <text x="62" y="34" fill="#5eead4" fontSize="9" fontWeight="bold" fontFamily="monospace" className="transition-all duration-300 group-hover:brightness-125">100.00%</text>

            {/* Round Keys - Keypress wave depression */}
            <g className="transition-transform duration-200 ease-out group-hover:translate-y-[1px]">
              <ellipse cx="38" cy="52" rx="6" ry="4" fill="#ffffff" />
              <ellipse cx="52" cy="46" rx="6" ry="4" fill="#ffffff" />
              <ellipse cx="66" cy="40" rx="6" ry="4" fill="#ffffff" />

              <ellipse cx="44" cy="64" rx="6" ry="4" fill="#ffffff" />
              <ellipse cx="58" cy="58" rx="6" ry="4" fill="#ffffff" />
              <ellipse cx="72" cy="52" rx="6" ry="4" fill="#facc15" />

              <ellipse cx="50" cy="76" rx="6" ry="4" fill="#ffffff" />
              <ellipse cx="64" cy="70" rx="6" ry="4" fill="#38bdf8" />
              <ellipse cx="78" cy="64" rx="6" ry="4" fill="#f43f5e" />
            </g>
          </g>
        </g>

        {/* Floating Arithmetic Symbol - Smooth 45deg rotation on hover */}
        <g transform="translate(160, 48)">
          <g className="transition-transform duration-300 ease-out group-hover:rotate-45 group-hover:-translate-y-1" style={{ transformOrigin: '16px 16px' }}>
            <circle cx="16" cy="16" r="14" fill="#ffffff" stroke="#99f6e4" strokeWidth="2" />
            <text x="16" y="21" textAnchor="middle" fill="#0f766e" fontSize="16" fontWeight="bold">÷</text>
          </g>
        </g>
      </svg>
    );
  }

  // 9. Text & Writing: Typography Kerning Shift + Pen Nib Calligraphy Tilt
  if (id.includes('text') || id.includes('writing')) {
    return (
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
        <defs>
          <radialGradient id="txtShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="nibGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="144" rx="75" ry="14" fill="url(#txtShadow)" className="transition-all duration-300 group-hover:opacity-40" />

        {/* Typography Monolith "A" - Lifts 1.5px */}
        <g transform="translate(65, 30)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <text x="32" y="77" fill="#1e293b" fontSize="62" fontWeight="900" fontFamily="serif">A</text>
            <text x="30" y="75" fill="#f8fafc" fontSize="62" fontWeight="900" fontFamily="serif">A</text>
          </g>
        </g>

        {/* Lowercase "a" - Shifts 2px right */}
        <g transform="translate(115, 52)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1">
            <text x="16" y="49" fill="#0f172a" fontSize="42" fontWeight="900" fontFamily="serif">a</text>
            <text x="15" y="48" fill="#38bdf8" fontSize="42" fontWeight="900" fontFamily="serif">a</text>
          </g>
        </g>

        {/* Fountain Pen Nib - Cursive tilt motion (rotates -5deg around its tip) */}
        <g transform="translate(145, 20)">
          <g className="transition-transform duration-300 ease-out group-hover:rotate-[-6deg]" style={{ transformOrigin: '20px 45px' }}>
            <polygon points="15,0 35,40 25,60 15,60 5,40" fill="url(#nibGold)" stroke="#fef08a" strokeWidth="1" />
            <line x1="20" y1="10" x2="20" y2="45" stroke="#713f12" strokeWidth="1.5" />
            <circle cx="20" cy="45" r="2.5" fill="#713f12" />
          </g>
        </g>

        {/* Quotation Marks */}
        <g transform="translate(45, 35)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <text x="0" y="24" fill="#94a3b8" fontSize="32" fontWeight="bold">“</text>
          </g>
        </g>
      </svg>
    );
  }

  // 10. Generators & Converters: Magic Cube Float + Spinning Sparkle Stars
  return (
    <svg viewBox="0 0 240 160" fill="none" className="w-full h-40 drop-shadow-2xl overflow-visible">
      <defs>
        <radialGradient id="genShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="144" rx="75" ry="14" fill="url(#genShadow)" className="transition-all duration-300 group-hover:opacity-40" />

      {/* 3D Magic Cube - Lifts 2px */}
      <g transform="translate(75, 30)">
        <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-1" style={{ transformOrigin: '45px 44px' }}>
          <path d="M45 0 L90 22 L45 44 L0 22 Z" fill="#fbbf24" />
          <path d="M0 22 L45 44 L45 88 L0 66 Z" fill="#d97706" />
          <path d="M90 22 L45 44 L45 88 L90 66 Z" fill="#92400e" />

          <line x1="15" y1="15" x2="60" y2="37" stroke="#78350f" strokeWidth="1.5" />
          <line x1="30" y1="7" x2="75" y2="29" stroke="#78350f" strokeWidth="1.5" />
          <line x1="30" y1="29" x2="75" y2="7" stroke="#78350f" strokeWidth="1.5" />
          <line x1="15" y1="22" x2="60" y2="0" stroke="#78350f" strokeWidth="1.5" />

          <rect x="12" y="38" width="8" height="8" fill="#ffffff" />
          <rect x="25" y="44" width="8" height="8" fill="#fef08a" />
          <rect x="18" y="58" width="8" height="8" fill="#ffffff" />

          <rect x="55" y="44" width="8" height="8" fill="#38bdf8" />
          <rect x="68" y="38" width="8" height="8" fill="#ffffff" />
          <rect x="62" y="58" width="8" height="8" fill="#38bdf8" />
        </g>
      </g>

      {/* 4-Point Sparkle Stars - Spin smoothly on hover */}
      <g transform="translate(165, 30)">
        <g className="card-anim-star">
          <path d="M12 0 Q12 12 24 12 Q12 12 12 24 Q12 12 0 12 Q12 12 12 0 Z" fill="#fef08a" />
        </g>
      </g>
      <g transform="translate(50, 75)">
        <g className="card-anim-star">
          <path d="M8 0 Q8 8 16 8 Q8 8 8 16 Q8 8 0 8 Q8 8 8 0 Z" fill="#ffffff" />
        </g>
      </g>
    </svg>
  );
};

/* --- INDIVIDUAL TOOL CARD COMPONENT FOR HOME EXPLORER --- */
const HomePageToolCard: React.FC<{
  tool: ToolItem;
  categoryId: string;
  categoryName: string;
}> = ({ tool, categoryId, categoryName }) => {
  const isLive = tool.status === 'live';

  return (
    <article className="bg-white rounded-[24px] p-5 sm:p-6 border border-slate-200/90 hover:border-slate-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group text-left">
      <div>
        {/* Top bar: Category SVG + Status Badge */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center space-x-2">
            <CategoryHeaderSvg categoryId={categoryId} className="w-7 h-7" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate max-w-[120px]">
              {CATEGORY_SHORT_NAMES[categoryId] || categoryName}
            </span>
          </div>

          {isLive ? (
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Tool</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-medium shrink-0">
              <Clock className="w-2.5 h-2.5 text-slate-400" />
              <span>Preview</span>
            </span>
          )}
        </div>

        {/* Title */}
        <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2 leading-snug">
          <a href={tool.path} className="hover:underline">
            {tool.name}
          </a>
        </h4>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
          {tool.description}
        </p>
      </div>

      {/* Action CTA */}
      <div className="pt-3 border-t border-slate-100 mt-2">
        <a
          href={tool.path}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
            isLive
              ? 'bg-[#1B1B1B] text-white hover:bg-[#3D3D3D] shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <span>{isLive ? 'Launch Calculator' : 'View Tool Specs'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>
    </article>
  );
};

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('categories');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live'>('all');

  // Flatten all tools across all categories
  const allTools = useMemo(() => {
    return CATEGORIES.flatMap(cat =>
      cat.tools.map(tool => ({
        ...tool,
        categoryId: cat.id,
        categoryName: cat.name
      }))
    );
  }, []);

  const totalTools = allTools.length;
  const totalLive = allTools.filter(t => t.status === 'live').length;

  // Active category object if a specific category pill is selected
  const activeCategoryObj = useMemo(() => {
    if (selectedCategory === 'categories') return null;
    return CATEGORIES.find(c => c.id === selectedCategory) || null;
  }, [selectedCategory]);

  // Filter tools based on active category, search query, and status filter
  const displayedTools = useMemo(() => {
    return allTools.filter(tool => {
      // 1. Category filter (if not on 'categories' suite overview)
      if (selectedCategory !== 'categories' && tool.categoryId !== selectedCategory) {
        return false;
      }

      // 2. Status filter
      if (statusFilter === 'live' && tool.status !== 'live') {
        return false;
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = tool.name.toLowerCase().includes(q);
        const matchesDesc = tool.description.toLowerCase().includes(q);
        const matchesCat = tool.categoryName.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) {
          return false;
        }
      }

      return true;
    });
  }, [allTools, selectedCategory, statusFilter, searchQuery]);

  return (
    <div className="w-full flex flex-col">
      
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (ChronoTask Style with Interactive Floating SVG Cards)    */}
      {/* ========================================================================= */}
      <HeroSection />

      {/* ========================================================================= */}
      {/* 2. OUR TOOLS & CALCULATORS (Interactive Category Pills & Cards Explorer)  */}
      {/* ========================================================================= */}
      <section id="suites-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 w-full">
        
        {/* Section Heading */}
        <div className="mb-8 pb-5 border-b border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-4 text-left">
          <div>
            <div className="inline-flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-[#1B1B1B] mb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#1B1B1B]" />
              <span>Interactive Utility Catalog</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              Our Tools & Calculators
            </h2>
            <p className="text-sm text-slate-600 font-normal mt-1 max-w-2xl leading-relaxed">
              Explore client-side calculators, conversion utilities, and media processors. Select a category below or search across all tools.
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs text-slate-500 shrink-0">
            <span className="inline-flex items-center space-x-1 font-semibold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{totalLive} Live Calculators</span>
            </span>
            <span className="text-slate-400">•</span>
            <span>{totalTools} Total in Catalog</span>
          </div>
        </div>

        {/* Category Pills Filter Bar (1 or 2 clean lines) */}
        <div className="flex flex-col gap-4 mb-8">
          
          {/* 11 Filter Pills: Pill 1 = 'Categories' (Default), Pills 2–11 = Category Types */}
          <div className="flex flex-wrap items-center gap-2" role="tablist">
            
            {/* Pill 1: Categories (Default View) */}
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('categories');
                setSearchQuery('');
              }}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === 'categories'
                  ? 'bg-[#1B1B1B] text-white shadow-sm ring-2 ring-[#1B1B1B]/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Categories</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                selectedCategory === 'categories' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {CATEGORIES.length}
              </span>
            </button>

            {/* Pills 2–11: Category Suites */}
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const shortName = CATEGORY_SHORT_NAMES[cat.id] || cat.name;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSearchQuery('');
                  }}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B1B1B] text-white shadow-sm ring-2 ring-[#1B1B1B]/20'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <CategoryHeaderSvg categoryId={cat.id} className="w-4 h-4" />
                  <span>{shortName}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {cat.tools.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Live Filter Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  selectedCategory === 'categories'
                    ? "Search all 80+ tools & calculators..."
                    : `Search in ${activeCategoryObj?.name || 'tools'}...`
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-full text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B1B1B] shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setStatusFilter(prev => prev === 'live' ? 'all' : 'live')}
                className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  statusFilter === 'live'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusFilter === 'live' ? 'bg-white' : 'bg-emerald-500 animate-pulse'}`} />
                <span>Live Tools Only</span>
                {statusFilter === 'live' && <span className="ml-1 text-[10px] font-bold">✓</span>}
              </button>

              <a
                href="/tools"
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 transition-colors"
              >
                <span>Full Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

        </div>

        {/* Dynamic Display Area: Categories Suites Overview VS Category Tool Cards */}
        {selectedCategory === 'categories' && !searchQuery.trim() && statusFilter === 'all' ? (
          
          /* 1. Default View: 10 Category Suite Cards with Direct "View Tools" CTA */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {CATEGORIES.map((category) => {
              const theme = getCategoryTheme(category);
              const liveInCat = category.tools.filter(t => t.status === 'live').length;

              return (
                <article
                  key={category.id}
                  className={`relative rounded-[32px] sm:rounded-[36px] bg-gradient-to-br ${theme.gradient} border ${theme.border} p-7 sm:p-8 flex flex-col justify-between min-h-[460px] sm:min-h-[480px] shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group overflow-hidden text-left`}
                >
                  {/* Ambient Soft Glow Behind Card */}
                  <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />

                  {/* Top Section: Kicker Badge, Bold Heading, Small Description */}
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3.5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${theme.badgeBg}`}>
                        {theme.kicker}
                      </span>
                      {liveInCat > 0 && (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>{liveInCat} Live</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl sm:text-[28px] font-extrabold text-white tracking-tight leading-snug">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(category.id)}
                        className="hover:underline text-left cursor-pointer"
                      >
                        {theme.heading}
                      </button>
                    </h3>

                    <p className="text-xs sm:text-sm text-white/80 font-normal leading-relaxed mt-2.5">
                      {category.description}
                    </p>
                  </div>

                  {/* Center Section: Tactile 3D Illustration */}
                  <div
                    onClick={() => setSelectedCategory(category.id)}
                    className="my-6 flex items-center justify-center relative z-10 transform group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                  >
                    <CategoryArtwork categoryId={category.id} />
                  </div>

                  {/* Bottom Section: View Tools Button (switches pill to category) + Hub Page Link */}
                  <div className="relative z-10 pt-2 flex items-center space-x-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category.id)}
                      className="flex-1 py-3 px-5 rounded-full bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer group-hover:shadow-white/20"
                    >
                      <span>Explore {category.tools.length} Tools</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <a
                      href={category.path}
                      title={`Visit ${category.name} Hub`}
                      className="p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
                      aria-label={`Visit ${category.name} Hub`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

        ) : (

          /* 2. Specific Category Selected OR Filter/Search Active: Show Tool Cards */
          <div>
            {/* Category Context Banner when a specific category is selected */}
            {activeCategoryObj && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 p-5 rounded-2xl bg-slate-50 border border-slate-200/90 text-left">
                <div className="flex items-center space-x-3.5">
                  <CategoryHeaderSvg categoryId={activeCategoryObj.id} className="w-10 h-10 shrink-0" />
                  <div>
                    <div className="flex items-center space-x-2.5">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        {activeCategoryObj.name}
                      </h3>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
                        {displayedTools.length} Tools
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {activeCategoryObj.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('categories');
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    ← All Categories
                  </button>
                  <a
                    href={activeCategoryObj.path}
                    className="px-3.5 py-1.5 rounded-xl bg-[#1B1B1B] text-white text-xs font-bold hover:bg-[#3D3D3D] transition-colors"
                  >
                    Category Hub →
                  </a>
                </div>
              </div>
            )}

            {/* Filter Summary when searching or filtering on Categories view */}
            {!activeCategoryObj && (
              <div className="flex items-center justify-between mb-6 text-xs text-slate-600">
                <span>
                  Showing <strong className="text-slate-900">{displayedTools.length}</strong> matching tools
                  {searchQuery && <> for "<strong>{searchQuery}</strong>"</>}
                  {statusFilter === 'live' && ' (Live Only)'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="font-semibold text-slate-700 hover:text-black hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            )}

            {/* Tool Cards Grid */}
            {displayedTools.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs my-8">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-500">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">No matching tools found</h3>
                <p className="text-xs text-slate-500 mb-6">
                  No tools found matching your current filter. Try adjusting your search query or reset filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setSelectedCategory('categories');
                  }}
                  className="px-4 py-2 rounded-full bg-[#1B1B1B] text-white text-xs font-bold hover:bg-[#3D3D3D] transition-colors cursor-pointer"
                >
                  View All Categories
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {displayedTools.map((tool) => (
                  <HomePageToolCard
                    key={tool.id}
                    tool={tool}
                    categoryId={tool.categoryId}
                    categoryName={tool.categoryName}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* 3. VALUE PILLARS & ARCHITECTURAL GUARANTEE (Refined Minimal Trust Cards)   */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full" aria-labelledby="architecture-heading">
        
        {/* Section Header: Centered, Authoritative Editorial Tone (Removed Top-Right Badges) */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#1B1B1B] block mb-2.5">
            Architectural Guarantee & Trust Standard
          </span>
          <h2 id="architecture-heading" className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
            Deterministic Math. Zero Server Transmission.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-3 leading-relaxed">
            Every formula executes client-side directly in your browser's V8 engine. Your unit costs, profit margins, and sales volumes are never sent to a cloud server or database.
          </p>
        </div>

        {/* 3 Trust Pillars: Centered 3D Assets, Refined Proportions, No Highlighted Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Pillar 1: 100% Client-Side Privacy */}
          <div className="bg-white rounded-[32px] sm:rounded-[36px] border border-slate-200/90 p-8 sm:p-10 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-[#3D3D3D] transition-all duration-300 group text-center">
            <div>
              {/* Centered Real 3D Emerald Privacy Vault PNG */}
              <div className="mb-7 flex items-center justify-center">
                <img
                  src="/assets/trust/privacy_vault.png"
                  alt="100% Client-Side Air-Gapped Privacy"
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain filter drop-shadow-md group-hover:scale-105 group-hover:-translate-y-1.5 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3 tracking-tight">
                100% Client-Side Privacy
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-sm mx-auto">
                Your private revenue, margins, and supplier unit costs never leave your device. Zero server transmission, zero cloud databases, and zero tracking cookies.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Local Sandbox Only</span>
              <span className="text-[#1B1B1B] font-bold">0 KB Cloud Payload ✓</span>
            </div>
          </div>

          {/* Pillar 2: Audited 2026 Fee Formulas */}
          <div className="bg-white rounded-[32px] sm:rounded-[36px] border border-slate-200/90 p-8 sm:p-10 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-sky-500/40 transition-all duration-300 group text-center">
            <div>
              {/* Centered Real 3D Silicon Processor Chip PNG */}
              <div className="mb-7 flex items-center justify-center">
                <img
                  src="/assets/trust/audited_chip.png"
                  alt="Audited 2026 Platform Fee Formulas"
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain filter drop-shadow-md group-hover:scale-105 group-hover:-translate-y-1.5 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3 tracking-tight">
                Audited 2026 Fee Schedules
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-sm mx-auto">
                Every calculation is verified against active merchant schedules across TikTok Shop, Etsy, Shopify, Stripe, and Lemon Squeezy with automated test suites.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Automated Verification</span>
              <span className="text-sky-700 font-bold">21 Unit Tests Pass ✓</span>
            </div>
          </div>

          {/* Pillar 3: Reactive URL Permalinks */}
          <div className="bg-white rounded-[32px] sm:rounded-[36px] border border-slate-200/90 p-8 sm:p-10 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-amber-500/40 transition-all duration-300 group text-center">
            <div>
              {/* Centered Real 3D Golden Permalink Node PNG */}
              <div className="mb-7 flex items-center justify-center">
                <img
                  src="/assets/trust/permalink_share.png"
                  alt="Reactive URL Permalinks Instant Share"
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain filter drop-shadow-md group-hover:scale-105 group-hover:-translate-y-1.5 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3 tracking-tight">
                Reactive URL Permalinks
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-sm mx-auto">
                Share scenarios effortlessly. All calculator inputs cleanly serialize to URL query strings, allowing your team to reproduce exact financial models instantly.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Zero Database Required</span>
              <span className="text-amber-700 font-bold">1-Click Share ✓</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
