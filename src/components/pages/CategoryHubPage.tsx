import React, { useState } from 'react';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { CategoryDefinition, ToolItem, CATEGORIES } from '../../config/categories';
import { ArrowRight, Search, Layers } from 'lucide-react';

interface CategoryHubPageProps {
  category: CategoryDefinition;
}

// 12 Curated Luxury Gradients for Maximum Visual Contrast and Vibrancy
const TOOL_PALETTES = [
  // 0. Electric Purple / Violet (Image Compressor)
  {
    gradient: 'from-[#7c3aed] via-[#6d28d9] to-[#3b0764]',
    border: 'border-purple-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-purple-500/25',
    kicker: 'COMPRESSION ENGINE',
  },
  // 1. Hot Rose / Sunset (Batch Resizer)
  {
    gradient: 'from-[#ff5875] via-[#f43f5e] to-[#9f1239]',
    border: 'border-rose-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-rose-500/25',
    kicker: 'DIMENSION SCALER',
  },
  // 2. Vivid Ocean / Sky Blue (JPG to WebP)
  {
    gradient: 'from-[#0284c7] via-[#0369a1] to-[#082f49]',
    border: 'border-sky-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-sky-500/25',
    kicker: 'NEXT-GEN WEBP',
  },
  // 3. Royal Indigo / Night (PNG to JPG)
  {
    gradient: 'from-[#4f46e5] via-[#4338ca] to-[#1e1b4b]',
    border: 'border-indigo-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-indigo-500/25',
    kicker: 'ALPHA CONVERTER',
  },
  // 4. Matte Black / Slate (was Emerald)
  {
    gradient: 'from-[#1B1B1B] via-[#2A2A2A] to-[#141414]',
    border: 'border-[#3D3D3D]',
    badgeBg: 'bg-[#3D3D3D] text-[#FFFFFF]',
    glow: 'bg-white/10',
    kicker: 'COMPOSITION CROP',
  },
  // 5. Rich Fuchsia / Berry (Social Resizer)
  {
    gradient: 'from-[#c026d3] via-[#a21caf] to-[#581c87]',
    border: 'border-fuchsia-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-fuchsia-500/25',
    kicker: 'SOCIAL MULTI-FORMAT',
  },
  // 6. Warm Amber / Bronze
  {
    gradient: 'from-[#d97706] via-[#b45309] to-[#78350f]',
    border: 'border-amber-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-amber-500/25',
    kicker: 'PRECISION ENGINE',
  },
  // 7. Dark Teal / Mint
  {
    gradient: 'from-[#0d9488] via-[#0f766e] to-[#115e59]',
    border: 'border-teal-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-teal-500/25',
    kicker: 'MEDIA UTILITY',
  },
  // 8. Flame Orange
  {
    gradient: 'from-[#ea580c] via-[#c2410c] to-[#7c2d12]',
    border: 'border-orange-400/30',
    badgeBg: 'bg-white/20 text-white',
    glow: 'bg-orange-500/25',
    kicker: 'HIGH SPEED',
  },
  // 9. Midnight Cyan / Slate
  {
    gradient: 'from-[#1e293b] via-[#0f172a] to-[#020617]',
    border: 'border-cyan-500/30',
    badgeBg: 'bg-cyan-500/20 text-cyan-200',
    glow: 'bg-cyan-500/25',
    kicker: 'CORE UTILITY',
  },
];

const getToolTheme = (index: number) => {
  return TOOL_PALETTES[index % TOOL_PALETTES.length];
};

const getToolKicker = (tool: ToolItem, index: number) => {
  const id = tool.id.toLowerCase();
  if (id.includes('compress')) return 'LOSSLESS COMPRESS';
  if (id.includes('resiz') && !id.includes('social')) return 'BATCH DIMENSIONS';
  if (id.includes('webp')) return 'NEXT-GEN WEBP';
  if (id.includes('png') || id.includes('convert')) return 'FORMAT CONVERTER';
  if (id.includes('crop')) return 'PRECISION CROP';
  if (id.includes('social')) return 'OMNICHANNEL SIZES';
  if (id.includes('roas')) return 'ROAS MULTIPLIER';
  if (id.includes('margin') || id.includes('break-even')) return 'MARGIN DEFENSE';
  if (id.includes('cpm') || id.includes('cpc') || id.includes('ctr')) return 'ACQUISITION METRICS';
  if (id.includes('tiktok')) return 'TIKTOK ENGINE';
  if (id.includes('etsy')) return 'ETSY COMMERCE';
  if (id.includes('shopify')) return 'SHOPIFY STORE';
  if (id.includes('stripe')) return 'PAYMENT NETTING';
  if (id.includes('pdf')) return 'PDF PROCESSOR';
  if (id.includes('json') || id.includes('code')) return 'DEV COMPILER';
  return TOOL_PALETTES[index % TOOL_PALETTES.length].kicker;
};

// =========================================================================
// TACTILE 3D ILLUSTRATION COMPONENT FOR HIGH CTR & VISUAL DELIGHT
// =========================================================================
export const ToolArtwork: React.FC<{ toolId: string; categoryId: string }> = ({ toolId }) => {
  const id = toolId.toLowerCase();

  // 1. Image Compressor Online: 3D Hydraulic / Vise Press Squeezing Image with -85% KB Badge
  if (id.includes('compress')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`cShadow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`cPlate-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <linearGradient id={`cPhoto-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id={`cNeon-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#cShadow-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Base Anvil Plate */}
        <g transform="translate(60, 88)">
          <path d="M10 12 L60 0 L110 12 L60 24 Z" fill="#334155" />
          <path d="M10 12 L60 24 L60 32 L10 20 Z" fill="#1e293b" />
          <path d="M110 12 L60 24 L60 32 L110 20 Z" fill="#0f172a" />
        </g>

        {/* Compressed Image File Layer */}
        <g transform="translate(68, 62)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-y-90" style={{ transformOrigin: '52px 30px' }}>
            <path d="M10 10 L52 0 L94 10 L52 20 Z" fill={`url(#cPhoto-${id})`} />
            <path d="M10 10 L52 20 L52 30 L10 20 Z" fill="#2563eb" />
            <path d="M94 10 L52 20 L52 30 L94 20 Z" fill="#1d4ed8" />
            <circle cx="38" cy="11" r="3.5" fill="#fef08a" />
            <polygon points="50,15 62,8 74,15" fill="#ffffff" fillOpacity="0.8" />
          </g>
        </g>

        {/* Hydraulic Piston & Top Press Plate */}
        <g transform="translate(60, 24)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-y-2">
            <rect x="54" y="0" width="12" height="24" rx="2" fill={`url(#cPlate-${id})`} />
            <path d="M10 24 L60 12 L110 24 L60 36 Z" fill={`url(#cPlate-${id})`} stroke="#cbd5e1" strokeWidth="1" />
            <path d="M10 24 L60 36 L60 42 L10 30 Z" fill="#64748b" />
            <path d="M110 24 L60 36 L60 42 L110 30 Z" fill="#475569" />
            <path d="M42 20 L42 27 M42 27 L39 24 M42 27 L45 24" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <path d="M78 20 L78 27 M78 27 L75 24 M78 27 L81 24" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Floating Neon Badge: -85% KB */}
        <g transform="translate(148, 36)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="58" height="24" rx="12" fill="#064e3b" stroke={`url(#cNeon-${id})`} strokeWidth="1.5" filter="drop-shadow(0 2px 8px rgba(16,185,129,0.5))" />
            <text x="29" y="16" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="900" fontFamily="sans-serif">-85% KB</text>
          </g>
        </g>
      </svg>
    );
  }

  // 2. Batch Image Resizer: 3D Photo Canvas with Scaling Corner Brackets + Dimension Ruler
  if (id.includes('resiz') && !id.includes('social')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`rShadow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rCanvas-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="50%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#9f1239" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#rShadow-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Isometric Photo Canvas */}
        <g transform="translate(65, 30)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105" style={{ transformOrigin: '55px 45px' }}>
            <path d="M10 25 L65 5 L110 22 L55 42 Z" fill="#ffffff" />
            <path d="M14 26 L63 8 L104 23 L55 39 Z" fill={`url(#rCanvas-${id})`} />
            <path d="M10 25 L55 42 L55 82 L10 65 Z" fill="#e2e8f0" />
            <path d="M110 22 L55 42 L55 82 L110 62 Z" fill="#cbd5e1" />

            {/* Corner Resize Bracket Nodes */}
            <path d="M14 31 L14 26 L22 23" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M60 9 L65 7 L70 9" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M96 20 L104 23 L104 28" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M47 36 L55 39 L63 36" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Center Aspect Ratio Padlock */}
            <g transform="translate(48, 18)">
              <rect x="3" y="6" width="10" height="8" rx="2" fill="#facc15" />
              <path d="M5 6 V4 A3 3 0 0 1 11 4 V6" stroke="#fef08a" strokeWidth="1.5" fill="none" />
            </g>
          </g>
        </g>

        {/* Floating Dimension Tag: 1920 × 1080 */}
        <g transform="translate(130, 80)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1">
            <rect x="0" y="0" width="84" height="22" rx="11" fill="#0f172a" stroke="#f43f5e" strokeWidth="1.2" />
            <text x="42" y="15" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="monospace">1920 × 1080</text>
          </g>
        </g>
      </svg>
    );
  }

  // 3. JPG to WebP Converter: Dual Angled Files with Conversion Ray & Speed Tag
  if (id.includes('webp') || (id.includes('jpg') && id.includes('convert'))) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`wShadow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`wJpg-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id={`wWebp-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="75" ry="12" fill={`url(#wShadow-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Left Document: Old JPG File */}
        <g transform="translate(38, 38)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-x-1">
            <rect x="0" y="0" width="52" height="66" rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <rect x="6" y="6" width="40" height="34" rx="4" fill={`url(#wJpg-${id})`} />
            <text x="26" y="27" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900" fontFamily="sans-serif">JPG</text>
            <text x="26" y="52" textAnchor="middle" fill="#64748b" fontSize="8" fontWeight="bold">3.8 MB</text>
          </g>
        </g>

        {/* Center Conversion Beam */}
        <g transform="translate(100, 58)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1">
            <circle cx="18" cy="14" r="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M12 14 H24 M20 10 L24 14 L20 18" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* Right Document: Fast Modern WebP File */}
        <g transform="translate(148, 28)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-y-[-2px] group-hover:scale-105" style={{ transformOrigin: '28px 35px' }}>
            <rect x="0" y="0" width="56" height="72" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" filter="drop-shadow(0 4px 12px rgba(56,189,248,0.4))" />
            <rect x="6" y="6" width="44" height="38" rx="4" fill={`url(#wWebp-${id})`} />
            <text x="28" y="29" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900" fontFamily="sans-serif">WEBP</text>
            <text x="28" y="58" textAnchor="middle" fill="#38bdf8" fontSize="8" fontWeight="bold">280 KB</text>
            <circle cx="48" cy="8" r="4" fill="#facc15" />
          </g>
        </g>
      </svg>
    );
  }

  // 4. PNG to JPG Converter: Transparency Alpha Grid Transitioning to Glossy Card
  if (id.includes('png') || (id.includes('jpg') && !id.includes('webp'))) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`pShadow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <pattern id={`alphaGrid-${id}`} width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="#e2e8f0" />
            <rect x="4" width="4" height="4" fill="#ffffff" />
            <rect y="4" width="4" height="4" fill="#ffffff" />
            <rect x="4" y="4" width="4" height="4" fill="#e2e8f0" />
          </pattern>
          <linearGradient id={`pGloss-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#pShadow-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Base Layer: Alpha Checkerboard Layer */}
        <g transform="translate(55, 42)">
          <rect x="0" y="0" width="80" height="60" rx="8" fill={`url(#alphaGrid-${id})`} stroke="#94a3b8" strokeWidth="1" />
          <rect x="8" y="8" width="64" height="44" rx="5" fill="#3b82f6" fillOpacity="0.25" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" />
          <text x="40" y="34" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="900">ALPHA</text>
        </g>

        {/* Top Lifting Layer: High Gloss JPG Image */}
        <g transform="translate(95, 26)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-[-3deg]" style={{ transformOrigin: '45px 35px' }}>
            <rect x="0" y="0" width="88" height="68" rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" filter="drop-shadow(0 6px 16px rgba(0,0,0,0.25))" />
            <rect x="6" y="6" width="76" height="46" rx="5" fill={`url(#pGloss-${id})`} />
            <circle cx="26" cy="20" r="5" fill="#fde047" />
            <polygon points="18,44 38,26 56,44" fill="#ffffff" fillOpacity="0.75" />
            <polygon points="42,44 60,30 74,44" fill="#ffffff" fillOpacity="0.9" />
            <text x="44" y="61" textAnchor="middle" fill="#1e293b" fontSize="9" fontWeight="bold">SOLID JPG</text>
          </g>
        </g>
      </svg>
    );
  }

  // 5. Image Cropper: Rule-of-Thirds Grid Frame with 4 L-Shaped Corner Handles + Reticle
  if (id.includes('crop')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`crShadow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`crGrad-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#crShadow-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Tilted Photo Frame */}
        <g transform="translate(62, 22)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105" style={{ transformOrigin: '58px 45px' }}>
            <rect x="0" y="0" width="116" height="90" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
            <rect x="6" y="6" width="104" height="78" rx="5" fill={`url(#crGrad-${id})`} />

            {/* Rule of Thirds Grid Lines */}
            <line x1="40" y1="6" x2="40" y2="84" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.5" />
            <line x1="76" y1="6" x2="76" y2="84" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.5" />
            <line x1="6" y1="32" x2="110" y2="32" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.5" />
            <line x1="6" y1="58" x2="110" y2="58" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.5" />

            {/* Tactile L-Shaped Crop Handles */}
            <path d="M2 14 V2 H14" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M102 2 H114 V14" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 76 V88 H14" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M102 88 H114 V76" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Center Focus Reticle */}
            <circle cx="58" cy="45" r="9" stroke="#facc15" strokeWidth="1.5" fill="none" />
            <circle cx="58" cy="45" r="2" fill="#facc15" />
          </g>
        </g>

        {/* Floating Aspect Ratio Tag */}
        <g transform="translate(142, 88)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1">
            <rect x="0" y="0" width="70" height="22" rx="11" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <text x="35" y="15" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="900">4:5 • 16:9</text>
          </g>
        </g>
      </svg>
    );
  }

  // 6. Social Media Resizer: 3 Layered Device Frames (Story 9:16, Post 1:1, Banner 16:9)
  if (id.includes('social')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`sShadow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`sStory-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="50%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <linearGradient id={`sSquare-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="75" ry="12" fill={`url(#sShadow-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Back Frame: 16:9 Banner */}
        <g transform="translate(42, 28)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-[-2px]">
            <rect x="0" y="0" width="100" height="54" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <rect x="4" y="4" width="92" height="46" rx="4" fill="#0284c7" fillOpacity="0.4" />
            <text x="50" y="30" textAnchor="middle" fill="#bae6fd" fontSize="8" fontWeight="bold">16:9 BANNER</text>
          </g>
        </g>

        {/* Center Frame: 1:1 Instagram Post */}
        <g transform="translate(85, 38)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-y-[-2px]">
            <rect x="0" y="0" width="68" height="68" rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" filter="drop-shadow(0 4px 12px rgba(0,0,0,0.2))" />
            <rect x="5" y="5" width="58" height="44" rx="5" fill={`url(#sSquare-${id})`} />
            <circle cx="16" cy="15" r="4" fill="#ffffff" fillOpacity="0.8" />
            <rect x="5" y="54" width="40" height="4" rx="2" fill="#cbd5e1" />
          </g>
        </g>

        {/* Front Frame: 9:16 Vertical Mobile Story */}
        <g transform="translate(150, 16)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-2" style={{ transformOrigin: '22px 50px' }}>
            <rect x="0" y="0" width="46" height="88" rx="9" fill="#0f172a" stroke="#f43f5e" strokeWidth="1.5" filter="drop-shadow(0 6px 16px rgba(244,63,94,0.35))" />
            <rect x="3" y="3" width="40" height="82" rx="7" fill={`url(#sStory-${id})`} />
            <circle cx="14" cy="14" r="5" fill="#ffffff" stroke="#fde047" strokeWidth="1" />
            <polygon points="21,46 29,51 21,56" fill="#ffffff" />
          </g>
        </g>
      </svg>
    );
  }

  // 7. Break-Even ROAS: 3D Balance Scale with Profit Equilibrium & ROAS Floor Tag
  if (id.includes('break-even')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`beSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`beGold-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="75" ry="12" fill={`url(#beSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Scale Base & Fulcrum */}
        <g transform="translate(100, 50)">
          <polygon points="20,10 40,60 0,60" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <polygon points="20,10 40,60 20,60" fill="#334155" />
          <circle cx="20" cy="10" r="5" fill="#facc15" stroke="#fef08a" strokeWidth="1" />
        </g>

        {/* 3D Lever Beam - Tips slightly on hover towards Profit */}
        <g transform="translate(45, 45)">
          <g className="transition-transform duration-300 ease-out group-hover:rotate-[-4deg]" style={{ transformOrigin: '75px 15px' }}>
            {/* Main Crossbar */}
            <rect x="0" y="12" width="150" height="6" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />

            {/* Left Pan: COGS & Fees (heavier/lower) */}
            <g transform="translate(15, 18)">
              <line x1="0" y1="0" x2="0" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="28" y1="0" x2="28" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
              <path d="M-6 28 Q14 42 34 28 Z" fill="#475569" stroke="#64748b" strokeWidth="1" />
              <rect x="2" y="18" width="24" height="10" rx="2" fill="#ef4444" />
              <text x="14" y="26" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold">COGS</text>
            </g>

            {/* Right Pan: Revenue / Profit (lifts higher/profitable) */}
            <g transform="translate(108, 6)">
              <line x1="0" y1="0" x2="0" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="28" y1="0" x2="28" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
              <path d="M-6 28 Q14 42 34 28 Z" fill="#0f766e" stroke="#14b8a6" strokeWidth="1" />
              <circle cx="14" cy="22" r="10" fill={`url(#beGold-${id})`} stroke="#fef9c3" strokeWidth="1" />
              <text x="14" y="26" textAnchor="middle" fill="#713f12" fontSize="9" fontWeight="900">$</text>
            </g>
          </g>
        </g>

        {/* Floating Floor Badge: 0.00% NET */}
        <g transform="translate(142, 24)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1">
            <rect x="0" y="0" width="76" height="22" rx="11" fill="#064e3b" stroke="#10b981" strokeWidth="1.2" />
            <text x="38" y="15" textAnchor="middle" fill="#a7f3d0" fontSize="9" fontWeight="bold" fontFamily="monospace">FLOOR 0% LOSS</text>
          </g>
        </g>
      </svg>
    );
  }

  // 8. CPM / CPC / CTR: 3D Eye Funnel with Pointer Click & CTR Badge
  if (id.includes('cpm') || id.includes('cpc') || id.includes('ctr')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`ctrSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`ctrEye-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="75" ry="12" fill={`url(#ctrSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Impression Funnel Rings */}
        <g transform="translate(68, 26)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105" style={{ transformOrigin: '52px 45px' }}>
            {/* Top Ring: Impressions (CPM) */}
            <ellipse cx="52" cy="18" rx="46" ry="14" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
            <ellipse cx="52" cy="18" rx="36" ry="10" fill="#0c4a6e" />
            <text x="52" y="21" textAnchor="middle" fill="#bae6fd" fontSize="8" fontWeight="bold">10,000 VIEWS</text>

            {/* Middle Ring: Clicks (CPC) */}
            <ellipse cx="52" cy="48" rx="32" ry="10" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.5" />
            <ellipse cx="52" cy="48" rx="24" ry="7" fill="#075985" />
            <text x="52" y="51" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">350 CLICKS</text>

            {/* Bottom Target: Conversions */}
            <ellipse cx="52" cy="74" rx="20" ry="7" fill="#10b981" stroke="#6ee7b7" strokeWidth="1.5" />
            <text x="52" y="77" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold">ACQUISITIONS</text>

            {/* Funnel Connecting Slopes */}
            <path d="M6 18 L20 48 L32 74" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
            <path d="M98 18 L84 48 L72 74" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
          </g>
        </g>

        {/* Floating Clicking Pointer Hand */}
        <g transform="translate(156, 52)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:translate-x-1">
            <rect x="0" y="0" width="64" height="24" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="32" y="16" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="900" fontFamily="sans-serif">3.50% CTR</text>
          </g>
        </g>
      </svg>
    );
  }

  // 9. Standard ROAS & Profit: 3D Ascending Bars & Gold Coin
  if (id.includes('roas') || id.includes('profit') || id.includes('fee')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`calcSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`calcCoin-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="75" ry="12" fill={`url(#calcSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Bar 1 */}
        <g transform="translate(55, 60)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
            <path d="M0 16 L20 6 L40 16 L20 26 Z" fill="#6ee7b7" />
            <path d="M0 16 L20 26 L20 56 L0 46 Z" fill="#10b981" />
            <path d="M40 16 L20 26 L20 56 L40 46 Z" fill="#047857" />
          </g>
        </g>

        {/* 3D Bar 2 */}
        <g transform="translate(85, 40)">
          <g className="transition-transform duration-300 ease-out delay-75 group-hover:-translate-y-2">
            <path d="M0 16 L20 6 L40 16 L20 26 Z" fill="#93c5fd" />
            <path d="M0 16 L20 26 L20 76 L0 66 Z" fill="#3b82f6" />
            <path d="M40 16 L20 26 L20 76 L40 66 Z" fill="#1d4ed8" />
          </g>
        </g>

        {/* 3D Bar 3 */}
        <g transform="translate(115, 18)">
          <g className="transition-transform duration-300 ease-out delay-150 group-hover:-translate-y-3">
            <path d="M0 16 L20 6 L40 16 L20 26 Z" fill="#fde047" />
            <path d="M0 16 L20 26 L20 98 L0 88 Z" fill="#eab308" />
            <path d="M40 16 L20 26 L20 98 L40 88 Z" fill="#a16207" />
          </g>
        </g>

        {/* Gold ROAS Coin */}
        <g transform="translate(155, 34)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-6" style={{ transformOrigin: '18px 18px' }}>
            <circle cx="18" cy="18" r="16" fill={`url(#calcCoin-${id})`} stroke="#fef9c3" strokeWidth="1.5" />
            <text x="18" y="24" textAnchor="middle" fill="#713f12" fontSize="15" fontWeight="900">$</text>
          </g>
        </g>
      </svg>
    );
  }

  // 12. Product Margin & Markup: 3D Retail Price Tag with % Margin Badge & Keystone 2x Multiplier
  if (id.includes('margin') || id.includes('markup')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`pmSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`pmTag-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id={`pmBadge-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="74" ry="12" fill={`url(#pmSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* 3D Isometric Retail Tag */}
        <g transform="translate(56, 18)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-1" style={{ transformOrigin: '64px 50px' }}>
            {/* Tag Base */}
            <path d="M20 0 L100 0 L128 48 L100 96 L20 96 L0 48 Z" fill={`url(#pmTag-${id})`} stroke="#93c5fd" strokeWidth="1.5" />
            {/* Tag Eyelet */}
            <circle cx="16" cy="48" r="7" fill="#1e293b" stroke="#ffffff" strokeWidth="2" />
            <circle cx="16" cy="48" r="3" fill="#ffffff" />
            {/* String Thread */}
            <path d="M16 41 Q0 20 -20 15" stroke="#e2e8f0" strokeWidth="2" fill="none" strokeDasharray="3 3" />

            {/* Inner Tag Content */}
            <rect x="36" y="20" width="72" height="28" rx="6" fill="#1e3a8a" fillOpacity="0.6" />
            <text x="72" y="38" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="sans-serif">+50% MARGIN</text>

            <rect x="36" y="54" width="72" height="24" rx="6" fill="#0f172a" fillOpacity="0.5" />
            <text x="72" y="70" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="bold" fontFamily="monospace">100% MARKUP</text>
          </g>
        </g>

        {/* Keystone 2.0x Floating Chip */}
        <g transform="translate(148, 70)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="70" height="24" rx="12" fill={`url(#pmBadge-${id})`} stroke="#6ee7b7" strokeWidth="1.2" />
            <text x="35" y="16" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="900">2.0x KEYSTONE</text>
          </g>
        </g>
      </svg>
    );
  }

  // Fallback: Modern 3D Isometric Geometric Engine Core
  return (
    <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
      <defs>
        <radialGradient id={`defSh-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`defCube-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#defSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

      <g transform="translate(85, 26)">
        <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1" style={{ transformOrigin: '35px 45px' }}>
          <path d="M35 0 L70 20 L35 40 L0 20 Z" fill={`url(#defCube-${id})`} stroke="#e0f2fe" strokeWidth="1" />
          <path d="M0 20 L35 40 L35 80 L0 60 Z" fill="#0284c7" />
          <path d="M70 20 L35 40 L35 80 L70 60 Z" fill="#0369a1" />
          <circle cx="35" cy="20" r="10" fill="#ffffff" fillOpacity="0.8" />
          <polygon points="32,15 42,20 32,25" fill="#0891b2" />
        </g>
      </g>
    </svg>
  );
};

// =========================================================================
// MAIN CATEGORY HUB PAGE COMPONENT
// =========================================================================
export const CategoryHubPage: React.FC<CategoryHubPageProps> = ({ category }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = category.tools.filter(tool => {
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto py-4">
      {/* 1. Breadcrumbs */}
      <Breadcrumbs items={[{ label: category.name }]} />

      {/* 2. Compact Above-the-Fold Header */}
      <div className="mb-10 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#1B1B1B] mb-1.5 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-[#1B1B1B]" />
              <span>Full Suite Ecosystem • {category.tools.length} Production Engines</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              {category.name}
            </h1>
            <p className="text-sm text-slate-600 font-normal mt-1.5 max-w-2xl leading-relaxed">
              {category.description}
            </p>
          </div>

          {/* Quick Category Jump Dropdown */}
          <div className="shrink-0">
            <label htmlFor="category-select" className="sr-only">Switch Category</label>
            <select
              id="category-select"
              value={category.slug}
              onChange={(e) => {
                const target = CATEGORIES.find(c => c.slug === e.target.value);
                if (target) window.location.href = target.path;
              }}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 shadow-2xs hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3. Search & Count Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-800 bg-white border border-slate-200 px-3.5 py-1.5 rounded-full shadow-2xs flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-700" />
              <span>All {category.tools.length} Specialized Engines</span>
            </span>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tools in this category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-full text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* 4. Tools Grid (Kraving-Style Tactile Cards with Unique Vibrant Colors & 3D SVGs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-14">
        {filteredTools.map((tool, index) => {
          const theme = getToolTheme(index);
          const kicker = getToolKicker(tool, index);
          const isLive = tool.status === 'live';

          const cardContent = (
            <>
              {/* Ambient Soft Glow Behind Card */}
              <div className={`absolute -top-14 -right-14 w-44 h-44 rounded-full ${theme.glow} blur-2xl pointer-events-none`} />

              {/* Top Section: Kicker Badge, Subtle Index Number, Bold Heading, Crisp Description */}
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3.5">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${theme.badgeBg}`}>
                    {kicker}
                  </span>
                  <div className="flex items-center space-x-2">
                    {isLive ? (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 text-[9px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Live</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/10 text-white/70 text-[9px] font-mono font-semibold uppercase">
                        Coming Soon
                      </span>
                    )}
                    <span className="text-[11px] font-mono font-bold text-white/50">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <h3 className={`text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug ${isLive ? 'group-hover:underline' : ''}`}>
                  {tool.name}
                </h3>

                <p className="text-xs sm:text-sm text-white/80 font-normal leading-relaxed mt-2.5 line-clamp-3">
                  {tool.description}
                </p>
              </div>

              {/* Center Section: Tactile 3D SVG Artwork with Hover Motion */}
              <div className={`my-5 flex items-center justify-center relative z-10 transform ${isLive ? 'group-hover:scale-105' : ''} transition-transform duration-300`}>
                <ToolArtwork toolId={tool.id} categoryId={category.id} />
              </div>

              {/* Bottom Section: High-Contrast White Pill CTA Button or Coming Soon notice */}
              <div className="relative z-10 pt-2">
                {isLive ? (
                  <div
                    className="w-full py-3.5 px-6 rounded-full bg-white text-slate-900 group-hover:bg-slate-100 font-bold text-xs sm:text-sm shadow-md group-hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 group-hover:shadow-white/20"
                  >
                    <span>Launch Calculator</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                ) : (
                  <div
                    className="w-full py-3 px-6 rounded-full bg-black/25 text-white/80 font-mono text-[11px] font-semibold flex items-center justify-center select-none"
                  >
                    <span>Coming Soon • In Development</span>
                  </div>
                )}
              </div>
            </>
          );

          return isLive ? (
            <a
              key={tool.id}
              href={tool.path}
              className={`relative flex flex-col justify-between p-7 sm:p-8 rounded-[30px] sm:rounded-[34px] bg-gradient-to-br ${theme.gradient} border ${theme.border} min-h-[440px] sm:min-h-[460px] shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group overflow-hidden text-left cursor-pointer no-underline block`}
            >
              {cardContent}
            </a>
          ) : (
            <div
              key={tool.id}
              className={`relative flex flex-col justify-between p-7 sm:p-8 rounded-[30px] sm:rounded-[34px] bg-gradient-to-br ${theme.gradient} border ${theme.border} min-h-[440px] sm:min-h-[460px] shadow-lg opacity-85 overflow-hidden text-left cursor-default select-none block`}
            >
              {cardContent}
            </div>
          );
        })}
      </div>

      {filteredTools.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
          <p className="text-sm text-slate-600">No tools matched your search query in this category.</p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-3 text-xs font-semibold text-[#1B1B1B] hover:underline cursor-pointer"
          >
            Clear search query
          </button>
        </div>
      )}
    </div>
  );
};
