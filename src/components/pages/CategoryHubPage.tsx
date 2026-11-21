import React, { useState } from 'react';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { CategoryDefinition, ToolItem, CATEGORIES } from '../../config/categories';
import { ArrowRight, Search, Layers } from 'lucide-react';

interface CategoryHubPageProps {
  category: CategoryDefinition;
}

// 6 Curated Friendly Pastel Themes directly inspired by tablet squircle card reference
const TOOL_PALETTES = [
  // 0. Soft Butter / Cream Yellow ("Draw landing" in reference)
  {
    bg: 'bg-[#FEFCE8]',
    border: 'border-[#FEF08A]',
    hoverBorder: 'hover:border-[#FDE047]',
    badgeBg: 'bg-white/90 text-[#854D0E] border border-[#FEF08A]',
    titleColor: 'text-[#713F12]',
    descColor: 'text-[#854D0E]/85',
    pillBtn: 'bg-white text-[#713F12] border border-[#FEF08A] hover:bg-[#FEF9C3]',
    glow: 'bg-amber-400/15',
    kicker: 'CORE UTILITY',
  },
  // 1. Soft Warm Peach / Apricot ("Download app" in reference)
  {
    bg: 'bg-[#FFF7ED]',
    border: 'border-[#FED7AA]',
    hoverBorder: 'hover:border-[#FDBA74]',
    badgeBg: 'bg-white/90 text-[#9A3412] border border-[#FED7AA]',
    titleColor: 'text-[#7C2D12]',
    descColor: 'text-[#9A3412]/85',
    pillBtn: 'bg-white text-[#7C2D12] border border-[#FED7AA] hover:bg-[#FFEDD5]',
    glow: 'bg-orange-400/15',
    kicker: 'MEDIA ENGINE',
  },
  // 2. Soft Blush Rose / Coral Pink ("Write an article" in reference)
  {
    bg: 'bg-[#FFF1F2]',
    border: 'border-[#FECDD3]',
    hoverBorder: 'hover:border-[#FDA4AF]',
    badgeBg: 'bg-white/90 text-[#9F1239] border border-[#FECDD3]',
    titleColor: 'text-[#881337]',
    descColor: 'text-[#9F1239]/85',
    pillBtn: 'bg-white text-[#881337] border border-[#FECDD3] hover:bg-[#FFE4E6]',
    glow: 'bg-rose-400/15',
    kicker: 'PRECISION SCALER',
  },
  // 3. Powder Sky Blue ("Website design" in reference)
  {
    bg: 'bg-[#F0F9FF]',
    border: 'border-[#BAE6FD]',
    hoverBorder: 'hover:border-[#7DD3FC]',
    badgeBg: 'bg-white/90 text-[#075985] border border-[#BAE6FD]',
    titleColor: 'text-[#0C4A6E]',
    descColor: 'text-[#075985]/85',
    pillBtn: 'bg-white text-[#0C4A6E] border border-[#BAE6FD] hover:bg-[#E0F2FE]',
    glow: 'bg-sky-400/15',
    kicker: 'CONVERSION RUNTIME',
  },
  // 4. Soft Lavender / Lilac ("Create user flow" in reference)
  {
    bg: 'bg-[#F5F3FF]',
    border: 'border-[#DDD6FE]',
    hoverBorder: 'hover:border-[#C4B5FD]',
    badgeBg: 'bg-white/90 text-[#5B21B6] border border-[#DDD6FE]',
    titleColor: 'text-[#4C1D95]',
    descColor: 'text-[#5B21B6]/85',
    pillBtn: 'bg-white text-[#4C1D95] border border-[#DDD6FE] hover:bg-[#EDE9FE]',
    glow: 'bg-purple-400/15',
    kicker: 'WORKSPACE PROTOCOL',
  },
  // 5. Fresh Mint / Aqua Teal ("Client meeting" in reference)
  {
    bg: 'bg-[#F0FDF4]',
    border: 'border-[#BBF7D0]',
    hoverBorder: 'hover:border-[#86EFAC]',
    badgeBg: 'bg-white/90 text-[#166534] border border-[#BBF7D0]',
    titleColor: 'text-[#14532D]',
    descColor: 'text-[#166534]/85',
    pillBtn: 'bg-white text-[#14532D] border border-[#BBF7D0] hover:bg-[#DCFCE7]',
    glow: 'bg-emerald-400/15',
    kicker: 'FINANCIAL AUDITOR',
  },
];

const getToolTheme = (index: number) => {
  return TOOL_PALETTES[index % TOOL_PALETTES.length];
};

const getToolKicker = (tool: ToolItem, index: number, categoryId?: string) => {
  const id = tool.id.toLowerCase();
  const cat = (categoryId || '').toLowerCase();

  // 1. PDF & Document Suite
  if (id === 'merge-split-pdf') return 'MULTI-FILE MERGE';
  if (id === 'compress-pdf') return 'PDF SHRINK ENGINE';
  if (id === 'rotate-reorder-pdf') return 'PAGE REORDER & ROTATE';
  if (id === 'edit-pdf-online') return 'BROWSER PDF EDITOR';
  if (id === 'sign-pdf') return 'E-SIGNATURE CANVAS';
  if (id === 'image-to-pdf') return 'IMAGES TO PDF COMPILER';
  if (id === 'pdf-to-images') return 'PDF PAGE EXTRACTION';

  // 2. SEO & Web Suite
  if (id === 'serp-preview') return 'GOOGLE SERP SIMULATOR';
  if (id === 'open-graph-preview') return 'SOCIAL CARD INSPECTOR';
  if (id === 'meta-tag-checker') return 'META & SEO AUDITOR';
  if (id === 'robots-txt-validator') return 'CRAWLER COMPLIANCE';
  if (id === 'sitemap-xml-validator') return 'SITEMAP VALIDATOR';
  if (id === 'utm-link-builder') return 'CAMPAIGN TRACKING';
  if (id === 'website-status-checker') return 'HTTP CODE DIAGNOSTICS';

  // 3. Developer Utilities
  if (id === 'json-formatter') return 'JSON SYNTAX VALIDATOR';
  if (id === 'base64-converter') return 'BASE64 DATA ENCODER';
  if (id === 'url-encoder') return 'URI ENCODING ENGINE';
  if (id === 'unix-timestamp') return 'EPOCH CONVERTER';
  if (id === 'uuid-generator') return 'RFC4122 V4 GENERATOR';
  if (id === 'regex-tester') return 'REGEX EXPRESSION TEST';
  if (id === 'jwt-decoder') return 'JWT PAYLOAD DECODER';

  // 4. Image & Media Tools
  if (id === 'image-compressor') return 'LOSSLESS COMPRESS';
  if (id === 'image-resizer') return 'BATCH DIMENSIONS';
  if (id === 'jpg-to-webp') return 'NEXT-GEN WEBP';
  if (id === 'png-to-jpg') return 'ALPHA CONVERTER';
  if (id === 'image-cropper') return 'PRECISION CROP';
  if (id === 'social-media-resizer') return 'OMNICHANNEL SIZES';

  // 5. Text & Writing Suite
  if (id === 'word-counter') return 'READING SPEED & METRICS';
  if (id === 'case-converter') return 'TYPOGRAPHIC CASE SHIFT';
  if (id === 'duplicate-line-remover') return 'DEDUPLICATION CLEANER';
  if (id === 'text-diff-checker') return 'SIDE-BY-SIDE DIFF';
  if (id === 'url-slug-generator') return 'SEO URL NORMALIZER';
  if (id === 'whitespace-cleaner') return 'WHITESPACE SANITIZER';

  // 6. Generic Generators & Converters
  if (id === 'qr-code-generator') return 'VECTOR QR MAKER';
  if (id === 'password-generator') return 'ENTROPY VAULT KEY';
  if (id === 'color-code-converter') return 'HEX / RGB / HSL MATRIX';
  if (id === 'css-gradient-generator') return 'CSS GRADIENT BUILDER';
  if (id === 'lorem-ipsum-generator') return 'TYPOGRAPHY FILLER';
  if (id === 'random-number-generator') return 'SECURE RNG ENGINE';
  if (id === 'css-box-shadow') return 'LAYERED ELEVATION';

  // 7. Social Media
  if (id === 'engagement-rate') return 'BLENDED ENGAGEMENT';
  if (id === 'tiktok-engagement') return 'TIKTOK ALGORITHM RATE';
  if (id === 'youtube-engagement') return 'YOUTUBE AUDIENCE METRIC';
  if (id === 'caption-counter') return 'CHARACTER LIMIT CHECK';
  if (id === 'video-aspect-ratio') return 'CANVAS RATIO CALCULATOR';

  // 8. Everyday Calculators
  if (id === 'percentage-calculator') return 'PERCENTAGE SOLVER';
  if (id === 'discount-calculator') return 'DISCOUNT & SALES TAX';
  if (id === 'age-calculator') return 'EXACT CHRONO AGE';
  if (id === 'date-difference') return 'CALENDAR DURATION';
  if (id === 'unit-converter') return 'METRIC / IMPERIAL';
  if (id === 'tip-calculator') return 'BILL SPLIT & GRATUITY';
  if (id === 'compound-interest') return 'WEALTH PROJECTION';

  // 9. Marketing & Advertising Suite
  if (id === 'roas-calculator') return 'ROAS MULTIPLIER';
  if (id === 'break-even-roas') return 'MARGIN DEFENSE';
  if (id === 'cpm-cpc-ctr') return 'ACQUISITION METRICS';
  if (id === 'product-margin-mkt') return 'GROSS PROFIT MATRIX';
  if (id === 'cpa-cost-per-lead') return 'ACQUISITION COST';
  if (id === 'ad-budget-forecast') return 'BLENDED TRAFFIC MODEL';
  if (id === 'tiktok-ads-performance') return 'TIKTOK ADS ENGINE';
  if (id === 'meta-ads-profit') return 'META AD PROFIT';

  // 10. E-commerce & Shopify Suite
  if (id === 'product-margin') return 'MARGIN & MARKUP';
  if (id === 'shopify-fee') return 'SHOPIFY STORE';
  if (id === 'tiktok-shop-us') return 'TIKTOK US COMMERCE';
  if (id === 'tiktok-shop-uk') return 'TIKTOK UK COMMERCE';
  if (id === 'etsy-fee') return 'ETSY COMMERCE';
  if (id === 'stripe-fee') return 'PAYMENT NETTING';
  if (id === 'lemon-vs-gumroad') return 'COMMERCE CHECKOUT';
  if (id === 'paypal-fee') return 'MERCHANT NETTING';
  if (id === 'dropshipping-profit') return 'DROPSHIP MARGIN';
  if (id === 'tiktok-affiliate') return 'AFFILIATE PAYOUT';
  if (id === 'shipping-cost-fee') return 'CARRIER FULFILLMENT';
  if (id === 'discount-sale-price') return 'MARKDOWN PROMOTIONS';

  // Heuristic fallbacks
  if (cat.includes('pdf')) return 'PDF PROCESSOR';
  if (cat.includes('seo')) return 'SEO AUDITOR';
  if (cat.includes('dev')) return 'DEV UTILITY';
  if (cat.includes('text')) return 'TEXT PROCESSOR';
  if (cat.includes('image')) return 'IMAGE ENGINE';

  return TOOL_PALETTES[index % TOOL_PALETTES.length].kicker;
};

// =========================================================================
// CONTEXTUAL CTA LABELS FOR ALL SUITES & TOOLS (AVOIDS GENERIC "CALCULATOR")
// =========================================================================
export const getToolCtaLabel = (tool: ToolItem, categoryId?: string): string => {
  const id = tool.id.toLowerCase();
  const name = tool.name.toLowerCase();

  const ID_MAP: Record<string, string> = {
    // PDF & Document Tools
    'edit-pdf-online': 'Edit PDF Online',
    'sign-pdf': 'Sign PDF Online',
    'merge-split-pdf': 'Merge & Split PDFs',
    'compress-pdf': 'Compress PDF File',
    'rotate-reorder-pdf': 'Organize & Rotate Pages',
    'image-to-pdf': 'Convert Images to PDF',
    'pdf-to-images': 'Extract PDF to Images',

    // SEO & Website Tools
    'serp-preview': 'Preview SERP Snippet',
    'open-graph-preview': 'Preview Social Cards',
    'meta-tag-checker': 'Generate & Check Tags',
    'robots-txt-validator': 'Validate Robots.txt',
    'sitemap-xml-validator': 'Validate Sitemap XML',
    'utm-link-builder': 'Build Campaign Links',
    'website-status-checker': 'Check HTTP Status',

    // Image & Media Tools
    'image-compressor': 'Compress Images',
    'image-resizer': 'Resize Images',
    'jpg-to-webp': 'Convert to WebP',
    'png-to-jpg': 'Convert to JPG',
    'image-cropper': 'Crop Images',
    'social-media-resizer': 'Resize for Socials',

    // Developer Utilities
    'json-formatter': 'Format & Validate JSON',
    'base64-converter': 'Encode / Decode Base64',
    'url-encoder': 'Encode / Decode URL',
    'unix-timestamp': 'Convert Unix Timestamp',
    'uuid-generator': 'Generate UUIDs',
    'regex-tester': 'Test Regex Pattern',
    'jwt-decoder': 'Decode JWT Token',

    // Social Media Utilities
    'engagement-rate': 'Calculate Engagement Rate',
    'tiktok-engagement': 'Calculate TikTok Engagement',
    'youtube-engagement': 'Calculate YouTube Engagement',
    'caption-counter': 'Count Caption Characters',
    'video-aspect-ratio': 'Calculate Aspect Ratio',

    // Everyday Calculators
    'percentage-calculator': 'Calculate Percentage',
    'discount-calculator': 'Calculate Discount & Tax',
    'age-calculator': 'Calculate Exact Age',
    'date-difference': 'Calculate Date Difference',
    'unit-converter': 'Convert Measurement Units',
    'tip-calculator': 'Calculate Tip & Bill Split',
    'compound-interest': 'Calculate Compound Interest',

    // Text & Writing Utilities
    'word-counter': 'Count Words & Reading Time',
    'case-converter': 'Convert Text Case',
    'duplicate-line-remover': 'Remove Duplicate Lines',
    'text-diff-checker': 'Compare Text Differences',
    'url-slug-generator': 'Generate URL Slug',
    'whitespace-cleaner': 'Clean Whitespace & Breaks',

    // Generic Generators & Converters
    'qr-code-generator': 'Generate QR Code',
    'password-generator': 'Generate Strong Password',
    'color-code-converter': 'Convert Color Codes',
    'css-gradient-generator': 'Generate CSS Gradient',
    'lorem-ipsum-generator': 'Generate Placeholder Text',
    'random-number-generator': 'Generate Random Numbers',
    'css-box-shadow': 'Generate CSS Box-Shadow',

    // Marketing & Advertising Calculators
    'roas-calculator': 'Launch ROAS Calculator',
    'break-even-roas': 'Calculate Break-Even ROAS',
    'cpm-cpc-ctr': 'Calculate CPM, CPC & CTR',
    'product-margin-mkt': 'Calculate Profit Margin',
    'cpa-cost-per-lead': 'Calculate CPA & CPL',
    'ad-budget-forecast': 'Model Ad Conversions',
    'tiktok-ads-performance': 'Analyze TikTok Ads',
    'meta-ads-profit': 'Calculate Meta Ad Profit',

    // E-commerce & Shopify Calculators
    'product-margin': 'Calculate Gross Margin',
    'shopify-fee': 'Calculate Shopify Profit',
    'tiktok-shop-us': 'Calculate TikTok US Fees',
    'tiktok-shop-uk': 'Calculate TikTok UK Fees',
    'etsy-fee': 'Calculate Etsy Seller Profit',
    'stripe-fee': 'Calculate Stripe Fees',
    'lemon-vs-gumroad': 'Compare Platform Fees',
    'paypal-fee': 'Calculate PayPal Fees',
    'dropshipping-profit': 'Calculate Dropship Margin',
    'tiktok-affiliate': 'Calculate Creator Payout',
    'shipping-cost-fee': 'Calculate Shipping Cost',
    'discount-sale-price': 'Calculate Sale Price',
  };

  if (ID_MAP[id]) {
    return ID_MAP[id];
  }

  // Fallbacks based on category or name heuristics
  if (categoryId === 'pdf-document' || id.includes('pdf')) {
    if (name.includes('edit')) return 'Edit PDF Online';
    if (name.includes('sign')) return 'Sign PDF Online';
    if (name.includes('merge') || name.includes('split')) return 'Merge & Split PDFs';
    if (name.includes('compress')) return 'Compress PDF File';
    if (name.includes('rotate') || name.includes('reorder')) return 'Organize & Rotate Pages';
    return 'Open PDF Tool';
  }

  if (categoryId === 'image-media' || name.includes('image')) {
    if (name.includes('compress')) return 'Compress Images';
    if (name.includes('resiz')) return 'Resize Images';
    if (name.includes('crop')) return 'Crop Images';
    return 'Launch Image Tool';
  }

  if (categoryId === 'seo-website') {
    if (name.includes('preview')) return 'Preview SEO Card';
    if (name.includes('validator') || name.includes('checker')) return 'Validate Web Tags';
    return 'Launch SEO Tool';
  }

  if (categoryId === 'developer-utilities') {
    if (name.includes('format')) return 'Format & Clean Code';
    if (name.includes('encode') || name.includes('decode')) return 'Encode / Decode Data';
    return 'Launch Developer Tool';
  }

  if (categoryId === 'text-writing') {
    if (name.includes('count')) return 'Count Words & Text';
    if (name.includes('diff')) return 'Compare Text';
    return 'Launch Text Utility';
  }

  if (categoryId === 'generators-converters') {
    if (name.includes('generate')) return `Generate ${tool.name.replace(/Generator/i, '').trim() || 'Output'}`;
    if (name.includes('convert')) return `Convert ${tool.name.replace(/Converter/i, '').trim() || 'Data'}`;
    return 'Launch Generator';
  }

  if (name.includes('calculator')) return `Launch ${tool.name}`;

  return `Open ${tool.name}`;
};

// =========================================================================
// TACTILE 3D ILLUSTRATION COMPONENT FOR HIGH CTR & VISUAL DELIGHT
// =========================================================================
export const ToolArtwork: React.FC<{ toolId: string; categoryId: string }> = ({ toolId, categoryId }) => {
  const id = toolId.toLowerCase();

  // 1. PDF Suite Specialized 3D Visuals
  if (id === 'merge-split-pdf') {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`pdfMgSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`pdfPage1-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </linearGradient>
          <linearGradient id={`pdfPage2-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#pdfMgSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Left PDF Page */}
        <g transform="translate(48, 30)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-2">
            <path d="M0 16 L44 0 L74 18 L30 34 Z" fill={`url(#pdfPage1-${id})`} stroke="#cbd5e1" strokeWidth="1" />
            <path d="M0 16 L30 34 L30 74 L0 56 Z" fill="#e2e8f0" />
            <path d="M74 18 L30 34 L30 74 L74 58 Z" fill="#cbd5e1" />
            <rect x="10" y="24" width="18" height="6" rx="2" fill="#ef4444" transform="skewY(18)" />
            <line x1="10" y1="36" x2="26" y2="44" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <line x1="10" y1="44" x2="24" y2="51" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Right PDF Page */}
        <g transform="translate(118, 30)">
          <g className="transition-transform duration-300 ease-out group-hover:-translate-x-2">
            <path d="M0 16 L44 0 L74 18 L30 34 Z" fill={`url(#pdfPage2-${id})`} stroke="#cbd5e1" strokeWidth="1" />
            <path d="M0 16 L30 34 L30 74 L0 56 Z" fill="#cbd5e1" />
            <path d="M74 18 L30 34 L30 74 L74 58 Z" fill="#94a3b8" />
            <rect x="10" y="24" width="18" height="6" rx="2" fill="#ef4444" transform="skewY(18)" />
            <line x1="10" y1="36" x2="26" y2="44" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <line x1="10" y1="44" x2="24" y2="51" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Center Merge Node with Brand Yellow Accent */}
        <g transform="translate(106, 48)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-125">
            <circle cx="14" cy="14" r="14" fill="#FFC21A" stroke="#ffffff" strokeWidth="2" />
            <path d="M9 14 L19 14 M14 9 L14 19" stroke="#111113" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>

        {/* Floating MERGED Tag */}
        <g transform="translate(148, 18)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="62" height="22" rx="11" fill="#111113" stroke="#FFC21A" strokeWidth="1.2" />
            <text x="31" y="15" textAnchor="middle" fill="#FFC21A" fontSize="9" fontWeight="900">MERGE 1:1</text>
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'rotate-reorder-pdf') {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`pdfRotSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#pdfRotSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Behind Page (Page 2) */}
        <g transform="translate(100, 24)">
          <path d="M0 16 L50 0 L82 18 L32 34 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
          <path d="M0 16 L32 34 L32 76 L0 58 Z" fill="#94a3b8" />
          <path d="M82 18 L32 34 L32 76 L82 60 Z" fill="#64748b" />
          <circle cx="20" cy="38" r="6" fill="#475569" />
          <text x="20" y="41" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold">2</text>
        </g>

        {/* Foreground Page (Page 1) with Rotate Interaction */}
        <g transform="translate(56, 32)">
          <g className="transition-transform duration-500 ease-out group-hover:rotate-6 group-hover:-translate-y-1" style={{ transformOrigin: '40px 45px' }}>
            <path d="M0 16 L50 0 L82 18 L32 34 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M0 16 L32 34 L32 76 L0 58 Z" fill="#f1f5f9" />
            <path d="M82 18 L32 34 L32 76 L82 60 Z" fill="#e2e8f0" />
            <rect x="8" y="24" width="22" height="7" rx="2" fill="#ef4444" transform="skewY(18)" />
            <circle cx="20" cy="40" r="7" fill="#ef4444" />
            <text x="20" y="43" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">1</text>
            <line x1="12" y1="52" x2="28" y2="60" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="60" x2="24" y2="66" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Glowing 90° CW Rotation Arrow Chip */}
        <g transform="translate(142, 54)">
          <g className="transition-transform duration-500 ease-out group-hover:rotate-90" style={{ transformOrigin: '18px 18px' }}>
            <circle cx="18" cy="18" r="18" fill="#FFC21A" stroke="#111113" strokeWidth="2" />
            <path d="M12 18 A6 6 0 1 1 20 23 M20 23 L20 18 M20 23 L25 21" stroke="#111113" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </g>

        {/* ±90° Eyebrow Chip */}
        <g transform="translate(150, 20)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="58" height="22" rx="11" fill="#111113" stroke="#FFC21A" strokeWidth="1.2" />
            <text x="29" y="15" textAnchor="middle" fill="#FFC21A" fontSize="9" fontWeight="900">90° ROTATE</text>
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'compress-pdf') {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`pdfCpSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#pdfCpSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        {/* Anvil Base */}
        <g transform="translate(65, 86)">
          <path d="M10 12 L55 0 L100 12 L55 24 Z" fill="#334155" />
          <path d="M10 12 L55 24 L55 32 L10 20 Z" fill="#1e293b" />
          <path d="M100 12 L55 24 L55 32 L100 20 Z" fill="#0f172a" />
        </g>

        {/* PDF Stack Being Compressed */}
        <g transform="translate(70, 56)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-y-80" style={{ transformOrigin: '50px 30px' }}>
            <path d="M10 12 L50 0 L90 12 L50 24 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M10 12 L50 24 L50 36 L10 24 Z" fill="#ef4444" />
            <path d="M90 12 L50 24 L50 36 L90 24 Z" fill="#b91c1c" />
            <rect x="25" y="10" width="24" height="6" rx="2" fill="#ffffff" transform="skewY(12)" />
            <text x="37" y="15" textAnchor="middle" fill="#ef4444" fontSize="6" fontWeight="900" transform="skewY(12)">PDF</text>
          </g>
        </g>

        {/* Compression Piston Top */}
        <g transform="translate(65, 20)">
          <g className="transition-transform duration-300 ease-out group-hover:translate-y-2">
            <rect x="50" y="0" width="10" height="22" rx="2" fill="#94a3b8" />
            <path d="M10 22 L55 10 L100 22 L55 34 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <path d="M10 22 L55 34 L55 40 L10 28 Z" fill="#64748b" />
            <path d="M100 22 L55 34 L55 40 L100 28 Z" fill="#475569" />
          </g>
        </g>

        {/* Floating Neon -70% PDF Badge */}
        <g transform="translate(150, 36)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="62" height="24" rx="12" fill="#111113" stroke="#FFC21A" strokeWidth="1.5" />
            <text x="31" y="16" textAnchor="middle" fill="#FFC21A" fontSize="10" fontWeight="900">-70% PDF</text>
          </g>
        </g>
      </svg>
    );
  }

  if (id.includes('pdf')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`pdfGenSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#pdfGenSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        <g transform="translate(75, 26)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1">
            <path d="M0 16 L55 0 L90 18 L35 34 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M0 16 L35 34 L35 80 L0 62 Z" fill="#f8fafc" />
            <path d="M90 18 L35 34 L35 80 L90 64 Z" fill="#e2e8f0" />
            <rect x="8" y="24" width="24" height="8" rx="2" fill="#ef4444" transform="skewY(18)" />
            <text x="20" y="30" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="900" transform="skewY(18)">PDF</text>
            <line x1="10" y1="42" x2="30" y2="52" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="10" y1="52" x2="28" y2="61" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="10" y1="62" x2="24" y2="69" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>

        <g transform="translate(150, 48)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110">
            <circle cx="16" cy="16" r="16" fill="#111113" stroke="#FFC21A" strokeWidth="1.5" />
            <path d="M11 16 L15 20 L22 12" stroke="#FFC21A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    );
  }

  // 2. SEO & Website Tools 3D Visuals
  if (id.includes('serp') || id.includes('open-graph') || id.includes('meta-tag') || id.includes('sitemap') || id.includes('robots')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`seoSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#seoSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        <g transform="translate(68, 28)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1">
            <path d="M0 16 L65 0 L105 18 L40 34 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M0 16 L40 34 L40 76 L0 58 Z" fill="#f8fafc" />
            <path d="M105 18 L40 34 L40 76 L105 60 Z" fill="#e2e8f0" />
            <line x1="8" y1="28" x2="35" y2="40" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
            <line x1="8" y1="38" x2="28" y2="47" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="48" x2="34" y2="60" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="8" y1="56" x2="30" y2="66" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </g>

        <g transform="translate(150, 32)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="58" height="24" rx="12" fill="#111113" stroke="#FFC21A" strokeWidth="1.5" />
            <text x="29" y="16" textAnchor="middle" fill="#FFC21A" fontSize="10" fontWeight="900">RANK #1</text>
          </g>
        </g>
      </svg>
    );
  }

  // 3. Developer Utilities 3D Visuals
  if (id.includes('json') || id.includes('base64') || id.includes('jwt') || id.includes('regex') || id.includes('uuid') || id.includes('timestamp')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`codeSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#codeSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        <g transform="translate(70, 26)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1">
            <path d="M0 16 L60 0 L100 18 L40 34 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
            <path d="M0 16 L40 34 L40 76 L0 58 Z" fill="#0f172a" />
            <path d="M100 18 L40 34 L40 76 L100 60 Z" fill="#020617" />
            <circle cx="12" cy="24" r="2" fill="#ef4444" />
            <circle cx="18" cy="27" r="2" fill="#f59e0b" />
            <circle cx="24" cy="30" r="2" fill="#10b981" />
            <line x1="10" y1="38" x2="30" y2="47" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            <line x1="14" y1="48" x2="35" y2="58" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" />
            <line x1="14" y1="58" x2="28" y2="64" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        <g transform="translate(150, 42)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="58" height="24" rx="12" fill="#111113" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="29" y="16" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="900">{`{ CODE }`}</text>
          </g>
        </g>
      </svg>
    );
  }

  // 4. Generic Generators & Converters 3D Visuals
  if (id.includes('qr') || id.includes('password') || id.includes('color') || id.includes('gradient')) {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`genSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#genSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        <g transform="translate(75, 26)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1">
            <path d="M0 16 L55 0 L90 18 L35 34 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M0 16 L35 34 L35 76 L0 58 Z" fill="#f8fafc" />
            <path d="M90 18 L35 34 L35 76 L90 60 Z" fill="#e2e8f0" />
            <rect x="10" y="24" width="8" height="8" fill="#111113" transform="skewY(18)" />
            <rect x="22" y="29" width="8" height="8" fill="#111113" transform="skewY(18)" />
            <rect x="10" y="38" width="8" height="8" fill="#111113" transform="skewY(18)" />
          </g>
        </g>

        <g transform="translate(65, 52)">
          <line x1="0" y1="0" x2="80" y2="35" stroke="#FFC21A" strokeWidth="2.5" strokeLinecap="round" filter="drop-shadow(0 0 4px #FFC21A)" />
        </g>

        <g transform="translate(150, 36)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="56" height="24" rx="12" fill="#111113" stroke="#FFC21A" strokeWidth="1.5" />
            <text x="28" y="16" textAnchor="middle" fill="#FFC21A" fontSize="10" fontWeight="900">VECTOR</text>
          </g>
        </g>
      </svg>
    );
  }

  // 4b. Shipping Cost & Fee: 3D Isometric Corrugated Box with Barcode Label
  if (id === 'shipping-cost-fee') {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`shipSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#shipSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        <g transform="translate(68, 28)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1">
            <path d="M0 20 L52 0 L104 20 L52 40 Z" fill="#d97706" stroke="#b45309" strokeWidth="1" />
            <path d="M0 20 L52 40 L52 84 L0 64 Z" fill="#b45309" />
            <path d="M104 20 L52 40 L52 84 L104 64 Z" fill="#92400e" />

            <path d="M22 12 L74 32" stroke="#fef08a" strokeWidth="8" strokeOpacity="0.75" />

            <g transform="translate(10, 36) skewY(20)">
              <rect x="0" y="0" width="30" height="20" rx="2" fill="#ffffff" />
              <line x1="4" y1="4" x2="26" y2="4" stroke="#111113" strokeWidth="1.5" />
              <line x1="4" y1="8" x2="20" y2="8" stroke="#64748b" strokeWidth="1" />
              <line x1="4" y1="12" x2="4" y2="17" stroke="#111113" strokeWidth="1.2" />
              <line x1="7" y1="12" x2="7" y2="17" stroke="#111113" strokeWidth="1.2" />
              <line x1="10" y1="12" x2="10" y2="17" stroke="#111113" strokeWidth="2" />
              <line x1="14" y1="12" x2="14" y2="17" stroke="#111113" strokeWidth="1" />
              <line x1="17" y1="12" x2="17" y2="17" stroke="#111113" strokeWidth="1.8" />
              <line x1="21" y1="12" x2="21" y2="17" stroke="#111113" strokeWidth="1.2" />
              <line x1="25" y1="12" x2="25" y2="17" stroke="#111113" strokeWidth="1.5" />
            </g>
          </g>
        </g>

        <g transform="translate(148, 22)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="60" height="24" rx="12" fill="#111113" stroke="#FFC21A" strokeWidth="1.5" />
            <text x="30" y="16" textAnchor="middle" fill="#FFC21A" fontSize="9.5" fontWeight="900">DIM 139</text>
          </g>
        </g>
      </svg>
    );
  }

  // 4c. Discount & Sale Price: 3D Retail Price Tag with % Markdown Badge
  if (id === 'discount-sale-price') {
    return (
      <svg viewBox="0 0 240 140" fill="none" className="w-full h-32 sm:h-36 drop-shadow-xl overflow-visible">
        <defs>
          <radialGradient id={`discSh-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="126" rx="72" ry="12" fill={`url(#discSh-${id})`} className="transition-all duration-300 group-hover:opacity-40" />

        <g transform="translate(70, 24)">
          <g className="transition-transform duration-300 ease-out group-hover:rotate-6 group-hover:-translate-y-1" style={{ transformOrigin: '40px 40px' }}>
            <path d="M20 0 L70 0 L90 40 L40 40 Z" fill="#f43f5e" stroke="#e11d48" strokeWidth="1" />
            <path d="M40 40 L90 40 L90 85 L40 85 Z" fill="#e11d48" />
            <path d="M20 0 L40 40 L40 85 L20 45 Z" fill="#be123c" />
            <circle cx="32" cy="18" r="4" fill="#ffffff" />
            <text x="65" y="66" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="900" fontFamily="sans-serif">%</text>
          </g>
        </g>

        <g transform="translate(148, 30)">
          <g className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1">
            <rect x="0" y="0" width="62" height="24" rx="12" fill="#111113" stroke="#FFC21A" strokeWidth="1.5" />
            <text x="31" y="16" textAnchor="middle" fill="#FFC21A" fontSize="10" fontWeight="900">-20% SALE</text>
          </g>
        </g>
      </svg>
    );
  }

  // 5. Image Compressor Online: 3D Hydraulic / Vise Press Squeezing Image with -85% KB Badge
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

  const liveTools = filteredTools.filter((t) => t.status === 'live');
  const comingSoonTools = filteredTools.filter((t) => t.status !== 'live');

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

      {/* 4. Live Production Tools Grid */}
      {liveTools.length > 0 && (
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-200">
            <span className="w-2 h-2 rounded-full bg-[#12B76A]" />
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-800">
              Live Production Engines ({liveTools.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {liveTools.map((tool, index) => {
              const theme = getToolTheme(index);
              const kicker = getToolKicker(tool, index, category.id);

              return (
                <a
                  key={tool.id}
                  href={tool.path}
                  className={`relative flex flex-col justify-between p-7 sm:p-8 rounded-[28px] sm:rounded-[32px] ${theme.bg} border ${theme.border} ${theme.hoverBorder} min-h-[440px] sm:min-h-[460px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 group overflow-hidden text-left cursor-pointer no-underline block`}
                >
                  <div className={`absolute -top-14 -right-14 w-44 h-44 rounded-full ${theme.glow} pointer-events-none opacity-30`} />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3.5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${theme.badgeBg}`}>
                        {kicker}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-white/90 border border-emerald-300 text-emerald-800 text-[9px] font-bold shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Live</span>
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-400">
                          #{String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <h3 className={`text-xl sm:text-2xl font-bold ${theme.titleColor} tracking-tight leading-snug group-hover:underline`}>
                      {tool.name}
                    </h3>

                    <p className={`text-xs sm:text-sm ${theme.descColor} font-normal leading-relaxed mt-2.5 line-clamp-3`}>
                      {tool.description}
                    </p>
                  </div>

                  <div className="my-5 flex items-center justify-center relative z-10 transform group-hover:scale-105 transition-transform duration-300">
                    <ToolArtwork toolId={tool.id} categoryId={category.id} />
                  </div>

                  <div className="relative z-10 pt-2">
                    <div className={`w-full py-3.5 px-6 rounded-full font-bold text-xs sm:text-sm shadow-2xs group-hover:shadow-md transition-all duration-200 flex items-center justify-center space-x-2 ${theme.pillBtn}`}>
                      <span>{getToolCtaLabel(tool, category.id)}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Coming Soon Tools (Non-Clickable Cards - Zero Soft-404 Crawl Waste) */}
      {comingSoonTools.length > 0 && (
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-200">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-800">
              In Development &amp; Coming Soon ({comingSoonTools.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {comingSoonTools.map((tool, index) => {
              const theme = getToolTheme(index + liveTools.length);
              const kicker = getToolKicker(tool, index, category.id);

              return (
                <div
                  key={tool.id}
                  className={`relative flex flex-col justify-between p-7 sm:p-8 rounded-[28px] sm:rounded-[32px] ${theme.bg} border ${theme.border} min-h-[440px] sm:min-h-[460px] shadow-sm opacity-90 overflow-hidden text-left cursor-default select-none block`}
                >
                  <div className={`absolute -top-14 -right-14 w-44 h-44 rounded-full ${theme.glow} pointer-events-none opacity-30`} />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3.5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${theme.badgeBg}`}>
                        {kicker}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700 text-[9px] font-mono font-semibold uppercase">
                          Coming Soon
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-400">
                          #{String(index + 1 + liveTools.length).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <h3 className={`text-xl sm:text-2xl font-bold ${theme.titleColor} tracking-tight leading-snug`}>
                      {tool.name}
                    </h3>

                    <p className={`text-xs sm:text-sm ${theme.descColor} font-normal leading-relaxed mt-2.5 line-clamp-3`}>
                      {tool.description}
                    </p>
                  </div>

                  <div className="my-5 flex items-center justify-center relative z-10">
                    <ToolArtwork toolId={tool.id} categoryId={category.id} />
                  </div>

                  <div className="relative z-10 pt-2">
                    <div className="w-full py-3 px-6 rounded-full bg-slate-200/70 border border-slate-300/80 text-slate-600 font-mono text-[11px] font-semibold flex items-center justify-center select-none">
                      <span>Coming Soon • In Development</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
