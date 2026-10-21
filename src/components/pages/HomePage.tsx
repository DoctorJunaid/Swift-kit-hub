import React, { useState } from 'react';
import { CATEGORIES } from '../../config/categories';
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Cpu,
  Share2 as ShareIcon,
  TrendingUp,
  Percent,
  Lock,
  Coins,
  ChevronDown
} from 'lucide-react';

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
      gradient: 'from-[#003831] via-[#002722] to-[#001715]',
      border: 'border-emerald-500/20',
      badgeBg: 'bg-emerald-500/20 text-emerald-300',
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
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
          <linearGradient id="markBarLeft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="markBarRight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064e3b" />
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
            <path d="M0 20 L22 8 L44 20 L22 32 Z" fill="#a7f3d0" />
            <path d="M0 20 L22 32 L22 94 L0 82 Z" fill="#34d399" />
            <path d="M44 20 L22 32 L22 94 L44 82 Z" fill="#059669" />
          </g>
        </g>

        {/* 3D Bar 3 - lifts 5px */}
        <g transform="translate(115, 12)">
          <g className="transition-transform duration-300 ease-out delay-150 group-hover:-translate-y-3">
            <path d="M0 20 L22 8 L44 20 L22 32 Z" fill="#d1fae5" />
            <path d="M0 20 L22 32 L22 120 L0 108 Z" fill="#10b981" />
            <path d="M44 20 L22 32 L22 120 L44 108 Z" fill="#047857" />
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

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'live' | 'upcoming'>('all');

  // Interactive Live Unit Economics Simulator State
  const [simPrice, setSimPrice] = useState(50);
  const [simCogs, setSimCogs] = useState(15);
  const [simPlatform, setSimPlatform] = useState<'tiktok' | 'shopify' | 'etsy' | 'stripe'>('tiktok');

  const platformFeeRates = {
    tiktok: { name: 'TikTok', rate: 0.08, fixed: 0, label: '8.0%' },
    shopify: { name: 'Shopify', rate: 0.029, fixed: 0.30, label: '2.9% + $0.30' },
    etsy: { name: 'Etsy', rate: 0.095, fixed: 0.45, label: '6.5% + 3% + $0.45' },
    stripe: { name: 'Stripe', rate: 0.029, fixed: 0.30, label: '2.9% + $0.30' },
  };

  const currentFeeConfig = platformFeeRates[simPlatform];
  const simFee = simPrice * currentFeeConfig.rate + currentFeeConfig.fixed;
  const simGrossProfit = simPrice - simCogs - simFee;
  const simBreakEvenRoas = simGrossProfit > 0 ? (simPrice / simGrossProfit).toFixed(2) : null;
  const simMarginPct = simPrice > 0 ? Math.max(0, (simGrossProfit / simPrice) * 100).toFixed(1) : '0.0';
  const simMaxCpa = simGrossProfit > 0 ? simGrossProfit.toFixed(2) : '0.00';

  const filteredCategories = CATEGORIES.filter(category => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.tools.some(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const liveCount = category.tools.filter(t => t.status === 'live').length;

    if (activeFilter === 'live') return matchesSearch && liveCount > 0;
    if (activeFilter === 'upcoming') return matchesSearch && liveCount === 0;
    return matchesSearch;
  });

  const totalTools = CATEGORIES.reduce((acc, cat) => acc + cat.tools.length, 0);
  const totalLive = CATEGORIES.reduce((acc, cat) => acc + cat.tools.filter(t => t.status === 'live').length, 0);

  return (
    <div className="w-full flex flex-col">
      
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (Editorial Layout with Interactive Dynamic ROAS Console)  */}
      {/* ========================================================================= */}
      <section className="w-full min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] bg-[#f7f8f4] border-b border-slate-200/80 px-4 sm:px-8 lg:px-14 py-8 flex flex-col justify-center overflow-hidden relative">
        
        {/* Hero Center Grid: 3-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center w-full max-w-7xl mx-auto my-auto">
          
          {/* Column 1: Ultra-Bold Relevant Editorial Headline + CTA */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6 text-left">
            <h1 className="text-6xl sm:text-7xl lg:text-7xl xl:text-8xl font-black text-slate-950 tracking-tighter leading-[0.88] uppercase font-sans">
              ROAS &<br />PROFIT
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-sm">
              Official 2026 unit economics, break-even ROAS algorithms, and automated take-rate fee auditing for modern digital merchants.
            </p>
            <div>
              <a
                href="/break-even-roas-calculator"
                className="inline-flex items-center space-x-3 px-6 py-3.5 bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-bold text-xs uppercase tracking-wider rounded-full shadow-md hover:shadow-lg transition-all group active:scale-95"
              >
                <span>Launch Flagship ROAS</span>
                <span className="w-6 h-6 rounded-full bg-slate-950 text-white flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          </div>

          {/* Column 2: Interactive Dynamic ROAS & Margin Simulator Console */}
          <div className="lg:col-span-4 xl:col-span-4 flex items-center justify-center relative py-2">
            <div className="w-full max-w-[380px] bg-white rounded-[28px] border border-slate-200/90 p-5 sm:p-6 shadow-xl text-left select-none transition-all">
              
              {/* Console Header */}
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                    Live Margin Simulator
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                  Real-Time Math
                </span>
              </div>

              {/* Platform Selector Pills */}
              <div className="mb-4">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Platform Schedule
                </label>
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100/90 rounded-xl">
                  {(['tiktok', 'shopify', 'etsy', 'stripe'] as const).map((plat) => {
                    const names = {
                      tiktok: 'TikTok',
                      shopify: 'Shopify',
                      etsy: 'Etsy',
                      stripe: 'Stripe'
                    };
                    const active = simPlatform === plat;
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => setSimPlatform(plat)}
                        className={`py-1.5 text-center text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                          active
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {names[plat]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Slider */}
              <div className="mb-3.5">
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-slate-600">Sale Price:</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">${simPrice}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={200}
                  step={1}
                  value={simPrice}
                  onChange={(e) => setSimPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#003e39]"
                />
              </div>

              {/* COGS Slider */}
              <div className="mb-4">
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-slate-600">Product Cost (COGS):</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">${simCogs}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={Math.max(10, simPrice - 1)}
                  step={1}
                  value={Math.min(simCogs, simPrice - 1)}
                  onChange={(e) => setSimCogs(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#003e39]"
                />
              </div>

              {/* Dynamic Output Box */}
              <div className="bg-gradient-to-br from-[#002724] to-[#003831] rounded-2xl p-4 text-white">
                <div className="flex items-end justify-between mb-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider block">
                      Break-Even ROAS Floor
                    </span>
                    <div className="text-3xl font-black text-white font-mono tracking-tight mt-0.5">
                      {simBreakEvenRoas ? `${simBreakEvenRoas}x` : 'Unprofitable'}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-white/60 tracking-wider block">
                      Max Target CPA
                    </span>
                    <span className="text-xl font-bold text-emerald-300 font-mono">
                      ${simMaxCpa}
                    </span>
                  </div>
                </div>

                {/* Dynamic Status Bar */}
                <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden mt-3 p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      simBreakEvenRoas && Number(simBreakEvenRoas) < 2.0
                        ? 'bg-emerald-400'
                        : simBreakEvenRoas && Number(simBreakEvenRoas) < 3.5
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(15, Number(simMarginPct)))}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[10px] text-white/70 mt-2 font-medium">
                  <span>Gross Margin: {simMarginPct}%</span>
                  <span>Fee: {currentFeeConfig.label}</span>
                </div>
              </div>

              {/* Direct Calculator Launcher */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-medium">Need multi-variable scaling?</span>
                <a
                  href="/break-even-roas-calculator"
                  className="text-xs font-bold text-[#003e39] hover:text-emerald-700 flex items-center space-x-1"
                >
                  <span>Full Model</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

            </div>
          </div>

          {/* Column 3: Massive Outlined Display Typography (Phenomenon Studio Style) */}
          <div className="lg:col-span-3 hidden lg:flex flex-col justify-center items-end text-right select-none space-y-1 pr-2">
            <span className="text-5xl xl:text-6xl font-black text-slate-300/80 tracking-tighter uppercase font-sans">
              WORLD
            </span>
            <span className="text-5xl xl:text-6xl font-black text-[#003e39] tracking-tighter uppercase font-sans">
              MARGINS
            </span>
            <span className="text-5xl xl:text-6xl font-black text-slate-300/80 tracking-tighter uppercase font-sans">
              ROAS
            </span>
            <span className="text-5xl xl:text-6xl font-black text-slate-300/80 tracking-tighter uppercase font-sans">
              AUDIT
            </span>
          </div>

        </div>

      </section>

      {/* ========================================================================= */}
      {/* 2. 10 CATEGORY SUITES CATALOG (Redesigned Cards Inspired by Image 3)      */}
      {/* ========================================================================= */}
      <section id="suites-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        
        {/* Section Heading & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Full Suite Ecosystem Catalog</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              Explore All 10 Category Suites
            </h2>
            <p className="text-sm text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
              Curated tool suites covering paid advertising attribution, document processing, marketplace fees, and web utilities.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center space-x-4 text-xs shrink-0 bg-white border border-slate-200/90 rounded-2xl px-5 py-3 shadow-sm">
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Suites</span>
              <span className="text-base font-bold text-slate-900 tabular-nums">{CATEGORIES.length} Categories</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Active</span>
              <span className="text-base font-bold text-emerald-700 tabular-nums">{totalLive} Live Tools</span>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div>
              <span className="block text-[10px] uppercase font-semibold text-slate-400">Catalog</span>
              <span className="text-base font-bold text-slate-600 tabular-nums">{totalTools} Planned</span>
            </div>
          </div>
        </div>

        {/* Filter Buttons & Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div className="flex items-center space-x-2" role="tablist">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              All Suites ({CATEGORIES.length})
            </button>
            <button
              onClick={() => setActiveFilter('live')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === 'live'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Live Tools ({CATEGORIES.filter(c => c.tools.some(t => t.status === 'live')).length})
            </button>
            <button
              onClick={() => setActiveFilter('upcoming')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === 'upcoming'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Roadmap Pipeline
            </button>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search suites & calculators..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-full text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-2xs"
            />
          </div>
        </div>

        {/* 10 Category Suite Cards Grid (Kraving-Style Rounded Tactile Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredCategories.map((category) => {
            const theme = getCategoryTheme(category);

            return (
              <article
                key={category.id}
                className={`relative rounded-[32px] sm:rounded-[36px] bg-gradient-to-br ${theme.gradient} border ${theme.border} p-7 sm:p-8 flex flex-col justify-between min-h-[460px] sm:min-h-[480px] shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group overflow-hidden text-left`}
              >
                {/* Ambient Soft Glow Behind Card */}
                <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />

                {/* Top Section: Kicker Badge, Bold Heading, Small Description */}
                <div className="relative z-10">
                  <div className="flex items-center mb-3.5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${theme.badgeBg}`}>
                      {theme.kicker}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-[28px] font-extrabold text-white tracking-tight leading-snug">
                    <a href={category.path} className="hover:underline">
                      {theme.heading}
                    </a>
                  </h3>

                  <p className="text-xs sm:text-sm text-white/80 font-normal leading-relaxed mt-2.5">
                    {category.description}
                  </p>
                </div>

                {/* Center Section: Tactile 3D Illustration */}
                <div className="my-6 flex items-center justify-center relative z-10 transform group-hover:scale-105 transition-transform duration-300">
                  <CategoryArtwork categoryId={category.id} />
                </div>

                {/* Bottom Section: High-Contrast White Pill CTA Button (Kraving-Style) */}
                <div className="relative z-10 pt-2">
                  <a
                    href={category.path}
                    className="w-full py-3.5 px-6 rounded-full bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer group-hover:shadow-white/20"
                  >
                    <span>{theme.ctaText}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. VALUE PILLARS & ARCHITECTURAL GUARANTEE (Editorial Trust Cards + 3D PNGs)*/}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full" aria-labelledby="architecture-heading">
        
        {/* Section Header: Clean, Authoritative, Non-AI Editorial Tone */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>Architectural Guarantee & Trust Standard</span>
            </div>
            <h2 id="architecture-heading" className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              Deterministic Math. Zero Server Transmission.
            </h2>
            <p className="text-sm text-slate-600 font-normal mt-2 max-w-2xl leading-relaxed">
              Every formula executes client-side directly in your browser's V8 engine. Your unit costs, profit margins, and sales volumes are never sent to a cloud server or database.
            </p>
          </div>

          {/* Real Verification Telemetry Badges */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-full bg-white border border-slate-200/90 text-xs font-bold text-slate-800 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>21 Unit Tests Verified</span>
            </span>
            <span className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-full bg-white border border-slate-200/90 text-xs font-bold text-slate-800 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>100% Stateless</span>
            </span>
          </div>
        </div>

        {/* 3 Trust Pillars with Real High-Resolution 3D PNG Assets (bg-none / Transparent) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Pillar 1: 100% Client-Side Privacy */}
          <div className="bg-white rounded-[30px] sm:rounded-[34px] border border-slate-200/90 p-8 sm:p-9 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-emerald-500/40 transition-all duration-300 group text-left">
            <div>
              {/* Real 3D Emerald Privacy Vault PNG */}
              <div className="mb-6 flex items-center justify-start">
                <img
                  src="/assets/trust/privacy_vault.png"
                  alt="100% Client-Side Air-Gapped Privacy"
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain filter drop-shadow-md group-hover:scale-105 group-hover:-translate-y-1 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-800 border border-emerald-200/80 inline-block mb-3">
                AIR-GAPPED COMPUTE
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2.5 tracking-tight">
                100% Client-Side Privacy
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Your private revenue, margins, and supplier unit costs never leave your device. Zero server transmission, zero cloud databases, and zero tracking cookies.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Local Sandbox Only</span>
              <span className="text-emerald-700 font-bold">0 KB Cloud Payload ✓</span>
            </div>
          </div>

          {/* Pillar 2: Audited 2026 Fee Formulas */}
          <div className="bg-white rounded-[30px] sm:rounded-[34px] border border-slate-200/90 p-8 sm:p-9 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-sky-500/40 transition-all duration-300 group text-left">
            <div>
              {/* Real 3D Silicon Processor Chip PNG */}
              <div className="mb-6 flex items-center justify-start">
                <img
                  src="/assets/trust/audited_chip.png"
                  alt="Audited 2026 Platform Fee Formulas"
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain filter drop-shadow-md group-hover:scale-105 group-hover:-translate-y-1 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-sky-50 text-sky-800 border border-sky-200/80 inline-block mb-3">
                DETERMINISTIC FORMULAS
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2.5 tracking-tight">
                Audited 2026 Fee Schedules
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Every calculation is verified against active merchant schedules across TikTok Shop, Etsy, Shopify, Stripe, and Lemon Squeezy with automated test suites.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Automated Verification</span>
              <span className="text-sky-700 font-bold">21 Unit Tests Pass ✓</span>
            </div>
          </div>

          {/* Pillar 3: Reactive URL Permalinks */}
          <div className="bg-white rounded-[30px] sm:rounded-[34px] border border-slate-200/90 p-8 sm:p-9 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-amber-500/40 transition-all duration-300 group text-left">
            <div>
              {/* Real 3D Golden Permalink Node PNG */}
              <div className="mb-6 flex items-center justify-start">
                <img
                  src="/assets/trust/permalink_share.png"
                  alt="Reactive URL Permalinks Instant Share"
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain filter drop-shadow-md group-hover:scale-105 group-hover:-translate-y-1 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-50 text-amber-800 border border-amber-200/80 inline-block mb-3">
                STATELESS PERSISTENCE
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2.5 tracking-tight">
                Reactive URL Permalinks
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Share scenarios effortlessly. All calculator inputs cleanly serialize to URL query strings, allowing your team to reproduce exact financial models instantly.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Zero Database Required</span>
              <span className="text-amber-700 font-bold">1-Click Share ✓</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
