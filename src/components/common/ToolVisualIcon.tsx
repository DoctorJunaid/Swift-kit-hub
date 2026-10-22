import React from 'react';

interface ToolVisualIconProps {
  toolId: string;
  className?: string;
}

export const ToolVisualIcon: React.FC<ToolVisualIconProps> = ({
  toolId,
  className = "w-16 h-16"
}) => {
  const id = toolId.toLowerCase();

  // ---------------------------------------------------------------------------
  // 1. GENERATORS & CONVERTERS
  // ---------------------------------------------------------------------------

  // QR Code Generator
  if (id.includes('qr-code')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Top-Left Finder */}
        <rect x="10" y="10" width="18" height="18" rx="4" fill="#FFFFFF" />
        <rect x="13" y="13" width="12" height="12" rx="2" fill="#18181B" />
        <rect x="16" y="16" width="6" height="6" rx="1" fill="#FFFFFF" />
        {/* Top-Right Finder */}
        <rect x="36" y="10" width="18" height="18" rx="4" fill="#FFFFFF" />
        <rect x="39" y="13" width="12" height="12" rx="2" fill="#18181B" />
        <rect x="42" y="16" width="6" height="6" rx="1" fill="#FFFFFF" />
        {/* Bottom-Left Finder */}
        <rect x="10" y="36" width="18" height="18" rx="4" fill="#FFFFFF" />
        <rect x="13" y="39" width="12" height="12" rx="2" fill="#18181B" />
        <rect x="16" y="42" width="6" height="6" rx="1" fill="#FFFFFF" />
        {/* QR Data Modules */}
        <rect x="32" y="32" width="5" height="5" rx="1" fill="#FFFFFF" />
        <rect x="40" y="32" width="5" height="5" rx="1" fill="#FACC15" />
        <rect x="48" y="32" width="6" height="6" rx="1" fill="#FFFFFF" />
        <rect x="32" y="40" width="5" height="5" rx="1" fill="#FFFFFF" />
        <rect x="48" y="40" width="6" height="6" rx="1" fill="#38BDF8" />
        <rect x="32" y="48" width="6" height="6" rx="1" fill="#FACC15" />
        <rect x="40" y="48" width="6" height="6" rx="1" fill="#FFFFFF" />
        <rect x="48" y="48" width="6" height="6" rx="1" fill="#FFFFFF" />
      </svg>
    );
  }

  // Strong Password Generator
  if (id.includes('password')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Security Shield */}
        <path d="M32 10 L48 16 C48 30 40 42 32 48 C24 42 16 30 16 16 Z" fill="#F59E0B" fillOpacity="0.25" stroke="#FBBF24" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Lock Shackle & Body */}
        <rect x="25" y="24" width="14" height="12" rx="3" fill="#FFFFFF" />
        <path d="M28 24 V19 C28 16.8 29.8 15 32 15 C34.2 15 36 16.8 36 19 V24" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="29" r="1.5" fill="#B45309" />
        <path d="M32 30.5 V33" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
        {/* Password Masked Dots */}
        <g transform="translate(14, 52)">
          <circle cx="6" cy="2" r="2.5" fill="#FFFFFF" />
          <circle cx="16" cy="2" r="2.5" fill="#FFFFFF" />
          <circle cx="26" cy="2" r="2.5" fill="#FBBF24" />
          <circle cx="36" cy="2" r="2.5" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  // Color Converter (HEX, RGB, HSL)
  if (id.includes('color') || id.includes('hex')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Color Wheel / Palette Swatches */}
        <circle cx="26" cy="24" r="8" fill="#EF4444" />
        <circle cx="38" cy="24" r="8" fill="#3B82F6" fillOpacity="0.9" />
        <circle cx="32" cy="34" r="8" fill="#10B981" fillOpacity="0.9" />
        {/* Precision Eyedropper Tool */}
        <g transform="translate(36, 12) rotate(45)">
          <path d="M0 0 L16 0 L14 4 L6 6 L4 14 L0 16 Z" fill="#FFFFFF" />
          <circle cx="13" cy="3" r="3" fill="#F59E0B" />
        </g>
      </svg>
    );
  }

  // CSS Gradient Generator
  if (id.includes('gradient')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="toolGradSample" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        {/* Gradient Swatch Bar */}
        <rect x="12" y="22" width="40" height="16" rx="8" fill="url(#toolGradSample)" stroke="#FFFFFF" strokeWidth="2" />
        {/* Color Stop Handles */}
        <polygon points="12,42 16,48 8,48" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1" />
        <polygon points="32,42 36,48 28,48" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="1" />
        <polygon points="52,42 56,48 48,48" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1" />
      </svg>
    );
  }

  // Lorem Ipsum / Box Shadow / Random
  if (id.includes('lorem')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="14" width="36" height="36" rx="6" fill="#FFFFFF" />
        <path d="M22 24 L27 38 M32 24 L27 38 M24 34 H30" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="36" y="24" width="10" height="2.5" rx="1" fill="#78350F" />
        <rect x="36" y="29" width="8" height="2" rx="1" fill="#92400E" />
        <rect x="22" y="42" width="22" height="2" rx="1" fill="#A8A29E" />
      </svg>
    );
  }

  if (id.includes('random') || id.includes('number')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* 3D Dice */}
        <rect x="16" y="16" width="32" height="32" rx="8" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="24" cy="24" r="3" fill="#D97706" />
        <circle cx="32" cy="32" r="3" fill="#D97706" />
        <circle cx="40" cy="40" r="3" fill="#D97706" />
        <circle cx="40" cy="24" r="3" fill="#D97706" />
        <circle cx="24" cy="40" r="3" fill="#D97706" />
      </svg>
    );
  }

  if (id.includes('shadow')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Shadow Casting Layer */}
        <rect x="20" y="26" width="28" height="24" rx="6" fill="#000000" fillOpacity="0.4" />
        {/* Floating Card */}
        <rect x="16" y="16" width="28" height="24" rx="6" fill="#FFFFFF" />
        <rect x="20" y="20" width="12" height="4" rx="2" fill="#F59E0B" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. MARKETING & ADVERTISING
  // ---------------------------------------------------------------------------

  if (id.includes('roas') && !id.includes('break-even')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Rising Profit Bars */}
        <rect x="14" y="34" width="7" height="16" rx="2" fill="#A1A1AA" />
        <rect x="25" y="26" width="7" height="24" rx="2" fill="#D4D4D8" />
        <rect x="36" y="16" width="7" height="34" rx="2" fill="#FFFFFF" />
        {/* Green Rocket Trend Arrow */}
        <path d="M14 36 L26 24 L36 18 L48 10" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="45,8 52,10 50,16" fill="#10B981" />
        {/* Gold Coin */}
        <circle cx="48" cy="24" r="5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1" />
        <text x="48" y="27" fill="#713F12" fontSize="7" fontWeight="bold" textAnchor="middle">$</text>
      </svg>
    );
  }

  if (id.includes('break-even')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Balance Scale */}
        <line x1="32" y1="14" x2="32" y2="48" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <line x1="16" y1="22" x2="48" y2="22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        {/* Left Pan (Ad Spend) */}
        <path d="M16 22 L11 36 H21 Z" fill="#EF4444" fillOpacity="0.8" stroke="#FFFFFF" strokeWidth="1.5" />
        {/* Right Pan (Revenue Floor) */}
        <path d="M48 22 L43 36 H53 Z" fill="#10B981" fillOpacity="0.8" stroke="#FFFFFF" strokeWidth="1.5" />
        {/* Base */}
        <rect x="24" y="46" width="16" height="4" rx="2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (id.includes('cpm') || id.includes('cpc') || id.includes('ctr')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Impression Eye */}
        <path d="M14 32 C18 20 46 20 50 32 C46 44 18 44 14 32 Z" fill="#FFFFFF" fillOpacity="0.2" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="7" fill="#38BDF8" />
        <circle cx="32" cy="32" r="3" fill="#0C4A6E" />
        {/* Mouse Click Cursor */}
        <polygon points="42,36 42,50 46,46 52,50 54,48 48,44 54,44" fill="#FACC15" stroke="#713F12" strokeWidth="1" />
      </svg>
    );
  }

  if (id.includes('cpa') || id.includes('lead')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Target Bullseye */}
        <circle cx="32" cy="32" r="18" stroke="#FFFFFF" strokeWidth="2.5" fill="#EF4444" fillOpacity="0.2" />
        <circle cx="32" cy="32" r="12" stroke="#FFFFFF" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.3" />
        <circle cx="32" cy="32" r="6" fill="#EF4444" />
        {/* User Lead Avatar */}
        <circle cx="44" cy="20" r="4" fill="#FACC15" />
        <path d="M40 30 C40 27 48 27 48 30" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id.includes('budget') || id.includes('forecast')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Funnel Inflow */}
        <polygon points="14,16 50,16 36,36 36,48 28,48 28,36" fill="#FFFFFF" fillOpacity="0.25" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="32" cy="16" r="4" fill="#38BDF8" />
        <circle cx="32" cy="54" r="3.5" fill="#10B981" />
      </svg>
    );
  }

  if (id.includes('tiktok') && id.includes('ads')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Smartphone Phone Body */}
        <rect x="20" y="10" width="24" height="44" rx="5" fill="#18181B" stroke="#FFFFFF" strokeWidth="2" />
        {/* TikTok Musical Note */}
        <path d="M34 20 V34 C34 37 31 39 28 38 C25 36 25 33 28 32 C30 31 33 32 33 32 V24 C37 27 40 25 40 25" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M33 21 V35 C33 38 30 40 27 39 C24 37 24 34 27 33 C29 32 32 33 32 33 V25 C36 28 39 26 39 26" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (id.includes('meta')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Meta Infinity Loop */}
        <path d="M16 36 C12 36 10 32 10 28 C10 22 16 20 22 26 L42 42 C48 48 54 44 54 36 C54 28 48 24 42 30 L22 46 C16 52 10 48 10 40" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. E-COMMERCE & SHOPIFY
  // ---------------------------------------------------------------------------

  if (id.includes('shopify')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Shopify Bag */}
        <path d="M22 20 L26 12 H38 L42 20 Z" fill="#95BF47" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="16" y="20" width="32" height="32" rx="4" fill="#95BF47" stroke="#FFFFFF" strokeWidth="2" />
        <text x="32" y="42" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">S</text>
      </svg>
    );
  }

  if (id.includes('etsy')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="14" width="36" height="36" rx="10" fill="#F97316" stroke="#FFFFFF" strokeWidth="2" />
        <text x="32" y="41" fill="#FFFFFF" fontSize="26" fontWeight="bold" fontStyle="italic" textAnchor="middle" fontFamily="serif">E</text>
      </svg>
    );
  }

  if (id.includes('stripe')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Credit Card with Chip */}
        <rect x="12" y="18" width="40" height="28" rx="6" fill="#6366F1" stroke="#FFFFFF" strokeWidth="2" />
        <line x1="12" y1="26" x2="52" y2="26" stroke="#1E1B4B" strokeWidth="4" />
        <rect x="18" y="32" width="8" height="6" rx="1.5" fill="#FACC15" />
      </svg>
    );
  }

  if (id.includes('lemon') || id.includes('gumroad')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Lemon Slice */}
        <circle cx="26" cy="32" r="12" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
        <path d="M26 22 L26 42 M16 32 L36 32" stroke="#FFFFFF" strokeWidth="1.5" />
        {/* Pink Gumroad G */}
        <circle cx="44" cy="32" r="10" fill="#FF90E8" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="44" y="38" fill="#18181B" fontSize="14" fontWeight="bold" textAnchor="middle">G</text>
      </svg>
    );
  }

  if (id.includes('paypal')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path d="M24 16 H36 C42 16 44 20 42 26 C40 32 35 34 30 34 H26 L22 50 H16 L24 16 Z" fill="#003087" />
        <path d="M30 22 H42 C48 22 50 26 48 32 C46 38 41 40 36 40 H32 L28 54 H22 L28 26 L30 22 Z" fill="#0079C1" fillOpacity="0.85" />
      </svg>
    );
  }

  if (id.includes('dropshipping')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Shipping Box */}
        <polygon points="32,14 50,24 32,34 14,24" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points="14,24 32,34 32,50 14,40" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points="50,24 32,34 32,50 50,40" fill="#92400E" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. PDF TOOLS
  // ---------------------------------------------------------------------------

  if (id.includes('pdf')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* PDF Document Paper */}
        <path d="M18 12 H38 L48 22 V52 H18 Z" fill="#FFFFFF" />
        <polygon points="38,12 48,22 38,22" fill="#E2E8F0" />
        {/* Red PDF Tag */}
        <rect x="14" y="32" width="22" height="10" rx="3" fill="#DC2626" />
        <text x="25" y="40" fill="#FFFFFF" fontSize="7" fontWeight="bold" textAnchor="middle">PDF</text>
        {/* Document Lines */}
        <rect x="22" y="24" width="12" height="2" rx="1" fill="#94A3B8" />
        <rect x="22" y="46" width="20" height="2" rx="1" fill="#94A3B8" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. SEO & WEBSITE TOOLS
  // ---------------------------------------------------------------------------

  if (id.includes('seo') || id.includes('serp') || id.includes('meta-tag') || id.includes('sitemap') || id.includes('robot')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Browser / Search Snippet */}
        <rect x="12" y="16" width="40" height="32" rx="6" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
        <circle cx="18" cy="22" r="2" fill="#EF4444" />
        <circle cx="24" cy="22" r="2" fill="#FACC15" />
        <circle cx="30" cy="22" r="2" fill="#10B981" />
        {/* Blue Search Title */}
        <rect x="18" y="28" width="24" height="3" rx="1.5" fill="#38BDF8" />
        {/* Green URL */}
        <rect x="18" y="34" width="16" height="2" rx="1" fill="#34D399" />
        {/* Grey Snippet */}
        <rect x="18" y="39" width="28" height="2" rx="1" fill="#94A3B8" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 6. IMAGE & MEDIA TOOLS
  // ---------------------------------------------------------------------------

  if (id.includes('image') || id.includes('jpg') || id.includes('png') || id.includes('media')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Picture Frame */}
        <rect x="14" y="14" width="36" height="36" rx="8" fill="#4C1D95" stroke="#A855F7" strokeWidth="2" />
        {/* Sun */}
        <circle cx="24" cy="24" r="4" fill="#FACC15" />
        {/* Mountains */}
        <polygon points="14,46 26,30 36,40 44,28 50,46" fill="#C084FC" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 7. DEVELOPER UTILITIES
  // ---------------------------------------------------------------------------

  if (id.includes('json') || id.includes('code') || id.includes('regex') || id.includes('jwt') || id.includes('uuid') || id.includes('base64')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Terminal Screen */}
        <rect x="12" y="14" width="40" height="36" rx="6" fill="#020617" stroke="#22D3EE" strokeWidth="2" />
        {/* Code Curly Brackets */}
        <text x="32" y="38" fill="#22D3EE" fontSize="20" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{"{ ; }"}</text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. SOCIAL MEDIA UTILITIES
  // ---------------------------------------------------------------------------

  if (id.includes('social') || id.includes('engagement') || id.includes('youtube') || id.includes('caption')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Heart & Share Bubble */}
        <path d="M32 44 L20 32 C16 28 16 22 22 18 C26 15 30 18 32 21 C34 18 38 15 42 18 C48 22 48 28 44 32 Z" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="44" cy="22" r="7" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="44" y="25" fill="#78350F" fontSize="8" fontWeight="bold" textAnchor="middle">%</text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 9. EVERYDAY CALCULATORS & MATHEMATICS
  // ---------------------------------------------------------------------------

  if (id.includes('percentage') || id.includes('age') || id.includes('unit') || id.includes('tip') || id.includes('discount')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Bold Percentage & Math Signs */}
        <circle cx="22" cy="24" r="5" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="1.5" />
        <line x1="18" y1="44" x2="46" y2="20" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <circle cx="42" cy="40" r="5" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 10. TEXT & WRITING TOOLS
  // ---------------------------------------------------------------------------

  if (id.includes('word') || id.includes('case') || id.includes('text') || id.includes('slug')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Typography A a */}
        <text x="24" y="42" fill="#FFFFFF" fontSize="28" fontWeight="bold" textAnchor="middle" fontFamily="serif">A</text>
        <text x="44" y="42" fill="#94A3B8" fontSize="22" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">a</text>
      </svg>
    );
  }

  // Default Fallback
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="14" fill="#FFFFFF" fillOpacity="0.25" />
      <polygon points="32,22 40,38 24,38" fill="#FACC15" />
    </svg>
  );
};
