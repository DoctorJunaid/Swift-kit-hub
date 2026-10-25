import React from 'react';

interface CategoryHeaderSvgProps {
  categoryId: string;
  className?: string;
}

export const CategoryHeaderSvg: React.FC<CategoryHeaderSvgProps> = ({
  categoryId,
  className = "w-9 h-9"
}) => {
  const id = categoryId.toLowerCase();

  // 1. Marketing & Advertising: Ascending 3D Bars + Trend Arrow + Gold Coin
  if (id.includes('marketing') || id.includes('ad')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrMktBar1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#71717A" />
            <stop offset="100%" stopColor="#3D3D3D" />
          </linearGradient>
          <linearGradient id="hdrMktBar2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A1A1AA" />
            <stop offset="100%" stopColor="#52525B" />
          </linearGradient>
          <linearGradient id="hdrMktBar3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#D4D4D8" />
          </linearGradient>
          <linearGradient id="hdrMktArrow" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <radialGradient id="hdrMktGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="36" cy="14" r="10" fill="url(#hdrMktGlow)" />
        <rect x="10" y="26" width="6" height="14" rx="2" fill="url(#hdrMktBar1)" />
        <rect x="19" y="19" width="6" height="21" rx="2" fill="url(#hdrMktBar2)" />
        <rect x="28" y="12" width="6" height="28" rx="2" fill="url(#hdrMktBar3)" />
        <path d="M9 28 L20 20 L28 15 L38 8" stroke="url(#hdrMktArrow)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="35,6 40,8 38,13" fill="#34D399" />
        <circle cx="36" cy="18" r="4.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
        <text x="36" y="20.5" fill="#713F12" fontSize="6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">$</text>
      </svg>
    );
  }

  // 2. E-Commerce & Shopify: 3D Shopping Gift Box with Gold Ribbon
  if (id.includes('ecommerce') || id.includes('shopify')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrEcomRibbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <radialGradient id="hdrEcomGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrEcomGlow)" />
        <path d="M24 10 L37 17 L24 24 L11 17 Z" fill="#FFFFFF" />
        <path d="M11 17 L24 24 L24 37 L11 30 Z" fill="#FDA4AF" />
        <path d="M37 17 L24 24 L24 37 L37 30 Z" fill="#FB7185" />
        <path d="M17.5 13.5 L30.5 20.5 L28 21.8 L15 14.8 Z" fill="url(#hdrEcomRibbon)" />
        <path d="M30.5 13.5 L17.5 20.5 L19.8 21.8 L32.8 14.8 Z" fill="url(#hdrEcomRibbon)" />
        <path d="M22.5 24 L25.5 24 L25.5 37 L22.5 37 Z" fill="url(#hdrEcomRibbon)" />
        <circle cx="24" cy="16" r="3" fill="#FACC15" stroke="#A16207" strokeWidth="0.8" />
      </svg>
    );
  }

  // 3. PDF Tools: 3D Folded Document Sheet with PDF Badge
  if (id.includes('pdf')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <radialGradient id="hdrPdfGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0284C7" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrPdfGlow)" />
        <rect x="14" y="9" width="20" height="28" rx="3" fill="#FFFFFF" />
        <path d="M28 9 L34 15 L28 15 Z" fill="#94A3B8" />
        <rect x="18" y="18" width="12" height="2" rx="1" fill="#CBD5E1" />
        <rect x="18" y="22" width="10" height="2" rx="1" fill="#CBD5E1" />
        <rect x="18" y="26" width="7" height="2" rx="1" fill="#CBD5E1" />
        <rect x="11" y="27" width="14" height="9" rx="2" fill="#EF4444" />
        <text x="18" y="34" fill="#FFFFFF" fontSize="6" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">PDF</text>
      </svg>
    );
  }

  // 4. SEO & Web: Illuminated Magnifier + Search Radar
  if (id.includes('seo') || id.includes('web')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrSeoLens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#7E22CE" />
          </linearGradient>
          <radialGradient id="hdrSeoGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrSeoGlow)" />
        <circle cx="22" cy="22" r="12" stroke="#4B5563" strokeWidth="1.2" fill="none" />
        <path d="M10 22 H34" stroke="#4B5563" strokeWidth="1" />
        <ellipse cx="22" cy="22" rx="6" ry="12" stroke="#4B5563" strokeWidth="1" fill="none" />
        <circle cx="25" cy="23" r="8" fill="#1E1E1E" stroke="url(#hdrSeoLens)" strokeWidth="2.5" />
        <circle cx="25" cy="23" r="5" fill="#A855F7" fillOpacity="0.25" />
        <path d="M31 29 L38 36" stroke="url(#hdrSeoLens)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="25" cy="23" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }

  // 5. Image & Media: Canvas Aperture & Glowing Horizon
  if (id.includes('image') || id.includes('media')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrImgGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#DB2777" />
          </linearGradient>
          <radialGradient id="hdrImgGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EC4899" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrImgGlow)" />
        <rect x="11" y="12" width="26" height="22" rx="4" fill="#1C1917" stroke="#44403C" strokeWidth="1.5" />
        <circle cx="18" cy="18" r="3" fill="#FACC15" />
        <path d="M12 30 L20 22 L27 28 L32 23 L36 29 L36 32 C36 33 35 34 34 34 L14 34 C13 34 12 33 12 32 Z" fill="url(#hdrImgGrad)" />
        <circle cx="34" cy="15" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }

  // 6. Developer Utilities: Isometric Terminal with Neon Brackets
  if (id.includes('developer') || id.includes('code')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrDevGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#0891B2" />
          </linearGradient>
          <radialGradient id="hdrDevGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrDevGlow)" />
        <rect x="10" y="11" width="28" height="24" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
        <circle cx="14" cy="15" r="1.2" fill="#EF4444" />
        <circle cx="18" cy="15" r="1.2" fill="#EAB308" />
        <circle cx="22" cy="15" r="1.2" fill="#10B981" />
        <path d="M17 21 L13 25 L17 29" stroke="url(#hdrDevGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 30 L27 19" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        <path d="M31 21 L35 25 L31 29" stroke="url(#hdrDevGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // 7. Social Media: Creator Speech Bubble + Heart + Notification
  if (id.includes('social')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrSocGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
          <radialGradient id="hdrSocGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrSocGlow)" />
        <path d="M12 21 C12 14.5 17.5 10 24 10 C30.5 10 36 14.5 36 21 C36 27.5 30.5 32 24 32 C21.5 32 19 31.2 17 29.8 L12 32 L13.5 27.2 C12.5 25.4 12 23.3 12 21 Z" fill="url(#hdrSocGrad)" />
        <path d="M24 25.5 C24 25.5 18 21.8 18 18.5 C18 16.5 19.5 15.2 21.2 15.2 C22.4 15.2 23.4 16 24 16.8 C24.6 16 25.6 15.2 26.8 15.2 C28.5 15.2 30 16.5 30 18.5 C30 21.8 24 25.5 24 25.5 Z" fill="#FFFFFF" />
        <circle cx="35" cy="12" r="3.5" fill="#FACC15" stroke="#1E1E1E" strokeWidth="1.5" />
      </svg>
    );
  }

  // 8. Everyday Calculators: Tactile FinTech Keypad + Mint LCD
  if (id.includes('calculator') || id.includes('everyday')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrCalcGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <radialGradient id="hdrCalcGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrCalcGlow)" />
        <rect x="13" y="10" width="22" height="28" rx="4" fill="#27272A" stroke="#3F3F46" strokeWidth="1.5" />
        <rect x="16" y="14" width="16" height="6" rx="1.5" fill="#18181B" stroke="#047857" strokeWidth="0.8" />
        <rect x="22" y="16" width="7" height="2" fill="#34D399" />
        <rect x="16" y="23" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="22" y="23" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="28" y="23" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="16" y="28" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="22" y="28" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="28" y="28" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="16" y="33" width="4" height="3" rx="1" fill="#3F3F46" />
        <rect x="22" y="33" width="10" height="3" rx="1" fill="url(#hdrCalcGold)" />
      </svg>
    );
  }

  // 9. Text & Writing: Gold Nib Fountain Pen & Manuscript
  if (id.includes('text') || id.includes('writing')) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="hdrPenGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <radialGradient id="hdrPenGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="12" fill="url(#hdrPenGlow)" />
        <rect x="11" y="11" width="18" height="26" rx="2" fill="#2A2A2A" stroke="#404040" strokeWidth="1" />
        <line x1="15" y1="16" x2="25" y2="16" stroke="#52525B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="15" y1="21" x2="23" y2="21" stroke="#52525B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="15" y1="26" x2="21" y2="26" stroke="#52525B" strokeWidth="1.5" strokeLinecap="round" />
        <g transform="translate(19, 10) rotate(22 10 10)">
          <path d="M7 0 L13 0 L14 16 L10 24 L6 16 Z" fill="#E4E4E7" stroke="#71717A" strokeWidth="1" />
          <path d="M6 14 L14 14 L10 23 Z" fill="url(#hdrPenGold)" />
          <line x1="10" y1="14" x2="10" y2="20" stroke="#713F12" strokeWidth="1" />
          <circle cx="10" cy="18" r="0.8" fill="#713F12" />
        </g>
      </svg>
    );
  }

  // 10. Generators & Converters: Data Loop Sync Cycle
  return (
    <svg viewBox="0 0 48 48" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id="hdrCnvGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <radialGradient id="hdrCnvGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="#242424" stroke="#3D3D3D" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="12" fill="url(#hdrCnvGlow)" />
      <path d="M24 12 C30.6 12 36 17.4 36 24 C36 26.5 35.2 28.8 33.8 30.7" stroke="url(#hdrCnvGrad)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <polygon points="34,25 38,31 31,32" fill="#2DD4BF" />
      <path d="M24 36 C17.4 36 12 30.6 12 24 C12 21.5 12.8 19.2 14.2 17.3" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <polygon points="14,23 10,17 17,16" fill="#CBD5E1" />
      <circle cx="24" cy="24" r="3.5" fill="#1E1E1E" stroke="url(#hdrCnvGrad)" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="1.5" fill="#2DD4BF" />
    </svg>
  );
};
