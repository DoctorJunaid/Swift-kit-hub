import { CATEGORIES, CategoryDefinition, ToolItem } from '../config/categories';
import { INDEXABLE_KEEP_SLUGS } from '../config/indexableSlugs';

export interface CategoryThemeToken {
  id: string;
  shortName: string;
  eyebrow: string;
  from: string;
  to: string;
  ink: string;
  accent: string;
  dotColor: string;
  badgeBgLight: string;
  badgeTextLight: string;
  featured: boolean;
  bentoSpan: 'large' | 'medium' | 'compact';
  colSpanClass: string;
}

/**
 * Single Source of Truth for all 10 Category Themes (Section 2 of Continuation Spec).
 * Keyed by canonical category.id from categories.ts + spec aliases.
 */
export const CATEGORY_THEME: Record<string, CategoryThemeToken> = {
  'marketing-advertising': {
    id: 'marketing-advertising',
    shortName: 'Marketing & Ads',
    eyebrow: 'ADVERTISING & ROAS',
    from: '#1B1B1F',
    to: '#303036',
    ink: '#F5F4F0',
    accent: '#FFC21A',
    dotColor: '#1B1B1F',
    badgeBgLight: 'rgba(27, 27, 31, 0.10)',
    badgeTextLight: '#1B1B1F',
    featured: true,
    bentoSpan: 'large',
    colSpanClass: 'lg:col-span-6',
  },
  'ecommerce-shopify': {
    id: 'ecommerce-shopify',
    shortName: 'E-Commerce & Shopify',
    eyebrow: 'MERCHANT SUITE',
    from: '#FF5A6E',
    to: '#E11D48',
    ink: '#FFFFFF',
    accent: '#FFE08A',
    dotColor: '#E11D48',
    badgeBgLight: 'rgba(225, 29, 72, 0.11)',
    badgeTextLight: '#B91C1C',
    featured: true,
    bentoSpan: 'large',
    colSpanClass: 'lg:col-span-6',
  },
  'pdf-document': {
    id: 'pdf-document',
    shortName: 'PDF & Documents',
    eyebrow: 'IN-BROWSER PRIVACY',
    from: '#4F46E5',
    to: '#2E2397',
    ink: '#FFFFFF',
    accent: '#C7D2FE',
    dotColor: '#4F46E5',
    badgeBgLight: 'rgba(79, 70, 229, 0.12)',
    badgeTextLight: '#3730A3',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'seo-website': {
    id: 'seo-website',
    shortName: 'SEO & Web Auditing',
    eyebrow: 'AUDIT & CRAWLING',
    from: '#0A7CC9',
    to: '#075A9A',
    ink: '#FFFFFF',
    accent: '#BAE6FD',
    dotColor: '#0A7CC9',
    badgeBgLight: 'rgba(10, 124, 201, 0.12)',
    badgeTextLight: '#075985',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'image-media': {
    id: 'image-media',
    shortName: 'Image & Media',
    eyebrow: 'CANVAS & PIXELS',
    from: '#9333EA',
    to: '#6B21A8',
    ink: '#FFFFFF',
    accent: '#E9D5FF',
    dotColor: '#9333EA',
    badgeBgLight: 'rgba(147, 51, 234, 0.12)',
    badgeTextLight: '#6B21A8',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'developer-utilities': {
    id: 'developer-utilities',
    shortName: 'Developer Utilities',
    eyebrow: 'OFFLINE & SECURE',
    from: '#0F172A',
    to: '#1E293B',
    ink: '#F1F5F9',
    accent: '#5EEAD4',
    dotColor: '#0F172A',
    badgeBgLight: 'rgba(15, 23, 42, 0.10)',
    badgeTextLight: '#0F172A',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'social-media': {
    id: 'social-media',
    shortName: 'Social Media',
    eyebrow: 'CREATOR TOOLKIT',
    from: '#EA580C',
    to: '#C2410C',
    ink: '#FFFFFF',
    accent: '#FED7AA',
    dotColor: '#EA580C',
    badgeBgLight: 'rgba(234, 88, 12, 0.12)',
    badgeTextLight: '#9A3412',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'everyday-calculators': {
    id: 'everyday-calculators',
    shortName: 'Everyday Calculators',
    eyebrow: 'DAILY UTILITIES',
    from: '#0D9488',
    to: '#0F766E',
    ink: '#FFFFFF',
    accent: '#99F6E4',
    dotColor: '#0D9488',
    badgeBgLight: 'rgba(13, 148, 136, 0.12)',
    badgeTextLight: '#115E59',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'text-writing': {
    id: 'text-writing',
    shortName: 'Text & Writing',
    eyebrow: 'WORDS & EDITING',
    from: '#B45309',
    to: '#78350F',
    ink: '#FFFFFF',
    accent: '#FEF08A',
    dotColor: '#CA8A04',
    badgeBgLight: 'rgba(180, 83, 9, 0.12)',
    badgeTextLight: '#92400E',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
  'generators-converters': {
    id: 'generators-converters',
    shortName: 'Generators & Converters',
    eyebrow: 'CONVERT & CREATE',
    from: '#4D7C0F',
    to: '#365314',
    ink: '#FFFFFF',
    accent: '#D9F99D',
    dotColor: '#65A30D',
    badgeBgLight: 'rgba(77, 124, 15, 0.12)',
    badgeTextLight: '#3F6212',
    featured: false,
    bentoSpan: 'compact',
    colSpanClass: 'lg:col-span-4',
  },
};

// Backwards-compatible alias map for any slug or shorthand lookup
const THEME_ALIASES: Record<string, string> = {
  'marketing-ads': 'marketing-advertising',
  'marketing-advertising-calculators': 'marketing-advertising',
  'ecommerce': 'ecommerce-shopify',
  'ecommerce-shopify-calculators': 'ecommerce-shopify',
  'pdf-documents': 'pdf-document',
  'pdf-document-tools': 'pdf-document',
  'seo-web': 'seo-website',
  'seo-website-tools': 'seo-website',
  'image-media-tools': 'image-media',
  'developer': 'developer-utilities',
  'social-media-utilities': 'social-media',
  'everyday': 'everyday-calculators',
  'text-writing-utilities': 'text-writing',
  'generators': 'generators-converters',
};

export const CATEGORY_PALETTES = CATEGORY_THEME;
export type CategoryPalette = CategoryThemeToken;

export function getCategoryPalette(categoryIdOrSlug: string): CategoryThemeToken {
  const key = THEME_ALIASES[categoryIdOrSlug] || categoryIdOrSlug;
  return CATEGORY_THEME[key] || CATEGORY_THEME['marketing-advertising'];
}

/* --- CURATED RANK & FORMULA METADATA FOR TOOLS --- */
export const TOOL_CURATED_META: Record<
  string,
  { rank: number; shortTag: string; formula: string }
> = {
  'break-even-roas': {
    rank: 1,
    shortTag: 'Ad Floor',
    formula: 'BE-ROAS = 1 ÷ Unit Margin %',
  },
  'roas-calculator': {
    rank: 2,
    shortTag: 'Blended MER',
    formula: 'Net ROAS = (Rev − Spend − COGS) ÷ Spend',
  },
  'meta-ads-profit': {
    rank: 3,
    shortTag: 'Auction Funnel',
    formula: 'CPA = CPM ÷ (1000 × CTR × CVR)',
  },
  'product-margin': {
    rank: 4,
    shortTag: 'Markup vs Margin',
    formula: 'Margin % = (Price − COGS) ÷ Price',
  },
  'tiktok-shop-us': {
    rank: 5,
    shortTag: '2026 US Terms',
    formula: '6.0% Referral + FBT Weight Tiers',
  },
  'shopify-fee': {
    rank: 6,
    shortTag: 'Payments',
    formula: '2.9% + $0.30 + Currency FX Spread',
  },
  'stripe-fee': {
    rank: 7,
    shortTag: 'Reverse Invoice',
    formula: 'Gross = (Target + $0.30) ÷ (1 − 0.029)',
  },
  'dropshipping-profit': {
    rank: 8,
    shortTag: 'Unit Audit',
    formula: 'Net = Price − Supplier COGS − Ad CPA',
  },
  'cpm-cpc-ctr': {
    rank: 9,
    shortTag: 'Media Math',
    formula: 'CPC = CPM ÷ (1000 × CTR%)',
  },
  'tiktok-shop-uk': {
    rank: 10,
    shortTag: '2026 UK VAT',
    formula: '5.0% Standard Commission (VAT inc.)',
  },
  'etsy-fee': {
    rank: 11,
    shortTag: 'Marketplace',
    formula: '6.5% Tx + 3%+$0.25 Pay + $0.20 List',
  },
  'lemon-vs-gumroad': {
    rank: 12,
    shortTag: 'MoR Compare',
    formula: '5%+$0.50 vs 10%+$0.50 Flat Cut',
  },
  'paypal-fee': {
    rank: 13,
    shortTag: 'Wallet Cut',
    formula: '3.49% + $0.49 Commercial Checkout',
  },
  'tiktok-affiliate': {
    rank: 14,
    shortTag: 'Creator Split',
    formula: 'Net = GMV − Creator % − Shop Fee %',
  },
  'cpa-cost-per-lead': {
    rank: 15,
    shortTag: 'Lead Gen',
    formula: 'CPA = CPL ÷ Sales Close Rate %',
  },
  'ltv-cac-ratio-calculator': {
    rank: 15,
    shortTag: 'LTV : CAC',
    formula: 'LTV:CAC = (Revenue LTV × Gross Margin %) ÷ CAC',
  },
  'ltv-cac-ratio': {
    rank: 15,
    shortTag: 'LTV : CAC',
    formula: 'LTV:CAC = (Revenue LTV × Gross Margin %) ÷ CAC',
  },
  'average-order-value-calculator': {
    rank: 16,
    shortTag: 'AOV & Cart Lift',
    formula: 'AOV = Total Revenue ÷ Total Orders; Allowable CAC Lift = ΔAOV × Gross Margin %',
  },
  'ad-budget-forecast': {
    rank: 16,
    shortTag: 'Media Plan',
    formula: 'Revenue = (Spend ÷ CPM × 1000) × CTR × CVR × AOV',
  },
  'tiktok-ads-performance': {
    rank: 17,
    shortTag: 'TikTok Auction',
    formula: 'ROAS = Realized Revenue ÷ TikTok Spend',
  },
  'percentage-calculator': {
    rank: 18,
    shortTag: 'Percentages',
    formula: 'P% = (Part ÷ Whole) × 100',
  },
  'discount-calculator': {
    rank: 19,
    shortTag: 'Stacked Sale',
    formula: 'Price = Original × (1 − d₁) × (1 − d₂) + Tax',
  },
  'shipping-cost-fee': {
    rank: 20,
    shortTag: 'DIM Freight',
    formula: 'Billable Wt = Max(Scale, L×W×H ÷ 139)',
  },
  'discount-sale-price': {
    rank: 21,
    shortTag: 'Margin Retention',
    formula: 'Volume Lift % = (Original GP ÷ New GP − 1) × 100',
  },
  'age-calculator': {
    rank: 20,
    shortTag: 'Exact Age',
    formula: 'Years, Months, Days & Next Birthday',
  },
  'date-difference': {
    rank: 21,
    shortTag: 'Calendar Days',
    formula: 'Total Days & Business Weekdays',
  },
  'unit-converter': {
    rank: 22,
    shortTag: 'Universal Units',
    formula: 'Metric, Imperial, Digital & Temperature',
  },
  'tip-calculator': {
    rank: 23,
    shortTag: 'Split Check',
    formula: 'Share = (Bill + Tax + Tip) ÷ People',
  },
  'compound-interest': {
    rank: 24,
    shortTag: 'Compound DCA',
    formula: 'A = P(1 + r/n)ⁿᵗ + PMT × [((1+r/n)ⁿᵗ − 1) ÷ (r/n)]',
  },
  'ai-token-cost-calculator': {
    rank: 15,
    shortTag: 'AI Pricing',
    formula: 'Cost = (Tokens ÷ 1M) × Rate − Cache Discount',
  },
  'px-to-rem-converter': {
    rank: 16,
    shortTag: 'Responsive Units',
    formula: 'REM = Pixels ÷ Root Base (16px)',
  },
  'de-minimis-tariff-dropshipping-calculator': {
    rank: 12,
    shortTag: '2026 Tariff',
    formula: 'Landed = COGS + Air + Tariff Duty + Postal Fee',
  },
  'tiktok-shop-sample-roi-calculator': {
    rank: 13,
    shortTag: 'Sample ROI',
    formula: 'Cost/Video = Outlay ÷ (Sent × Post Rate %)',
  },
  'polar-vs-lemon-squeezy-fee-calculator': {
    rank: 14,
    shortTag: 'MoR Showdown',
    formula: 'Net Payout = MRR − (4% + $0.40 Polar vs 5%+$0.50 Lemon)',
  },
  'stan-store-vs-beacons-calculator': {
    rank: 15,
    shortTag: '$212 Crossover',
    formula: 'Crossover = ($29 Stan − $10 Beacons) ÷ 9%',
  },
  'skool-vs-kajabi-fee-calculator': {
    rank: 16,
    shortTag: 'Community Math',
    formula: 'Hobby 10% vs Pro 2.9% | Crossover $1,268 MRR',
  },
  'amazon-fba-low-inventory-fee-calculator': {
    rank: 17,
    shortTag: 'Amazon 2026',
    formula: 'Drag = Low Inventory (<28d) + Inbound Placement',
  },
  'temu-local-seller-profit-calculator': {
    rank: 18,
    shortTag: 'Temu Local',
    formula: 'Profit = Price − Landed − 20% UK VAT − 3PL − Commission',
  },
  'whatnot-fee-calculator': {
    rank: 19,
    shortTag: 'Whatnot Live',
    formula: 'Fee = Category Cut (8%/5%/4%) + 2.9%+$0.30 + Giveaways',
  },
  'background-remover': {
    rank: 5,
    shortTag: 'WebGPU AI',
    formula: 'Neural Segmentation on Local Graphics Core',
  },
  'whisper-transcriber': {
    rank: 6,
    shortTag: 'Local Whisper',
    formula: 'WASM Speech-to-Text with .SRT Timestamps',
  },
  'pdf-redaction-metadata-sanitizer': {
    rank: 7,
    shortTag: 'True Redaction',
    formula: 'High-DPI Rasterization + XMP/C2PA Purge',
  },
  'thermal-label-barcode-studio': {
    rank: 8,
    shortTag: 'ZPL & FNSKU',
    formula: 'ZPL II Emulation + Avery 5160 30-Up',
  },
  'tiktok-safe-zone-checker': {
    rank: 9,
    shortTag: 'TikTok Mask',
    formula: '1080×1920 (9:16) Safe Margin Exclusion',
  },
  'instagram-reels-safe-zone-checker': {
    rank: 10,
    shortTag: 'Reels Mask',
    formula: '4:5 Feed Crop & Audio Pill Clearance',
  },
  'youtube-shorts-safe-zone-checker': {
    rank: 11,
    shortTag: 'Shorts Mask',
    formula: 'Right-Rail Thumbs & Subscribe Pill Clear',
  },
  'meta-ads-9x16-safe-zone-preview': {
    rank: 12,
    shortTag: 'Meta Ads',
    formula: 'Sponsored Header & Bottom CTA Clear Zone',
  },
  'c2pa-ai-credentials-inspector': {
    rank: 25,
    shortTag: 'AI Provenance',
    formula: 'JUMBF Claim Verification & Canvas Wipe',
  },
  'tiktok-reels-safe-zone-checker': {
    rank: 26,
    shortTag: 'Safe Zone UI',
    formula: '9:16 Creator Safe Area & Collision Alert',
  },
  'whatsapp-chat-viewer-pdf-export': {
    rank: 27,
    shortTag: 'WhatsApp PDF',
    formula: '0 KB Upload Local Parser & Legal Export',
  },
  'eu-gpsr-label-generator': {
    rank: 28,
    shortTag: 'EU Compliance',
    formula: 'Regulation (EU) 2023/988 Thermal Label & DoC',
  },
  'ats-resume-parser-debugger': {
    rank: 29,
    shortTag: 'ATS Debugger',
    formula: 'Workday/Greenhouse Stream Order & Keyword Score',
  },
  'tailwind-v3-to-v4-converter': {
    rank: 30,
    shortTag: 'Tailwind v4',
    formula: 'v3 JS Config to v4 @theme CSS & OKLCH',
  },
  'youtube-thumbnail-preview-tester': {
    rank: 31,
    shortTag: 'Thumbnail A/B',
    formula: 'Desktop/Mobile Live Feed & Truncation Check',
  },
  'bulk-heic-avif-converter': {
    rank: 32,
    shortTag: 'Bulk Image',
    formula: '100% In-Browser Batch HEIC/AVIF to JPG/PNG',
  },
};

export interface RegistryTool extends ToolItem {
  categoryId: string;
  categoryName: string;
  categoryShortName: string;
  categoryPath: string;
  dotColor: string;
  shortTag: string;
  formula: string;
  rank: number;
  shortDescription: string;
}

export const ALL_REGISTRY_TOOLS: RegistryTool[] = CATEGORIES.flatMap((cat, catIdx) => {
  const palette = getCategoryPalette(cat.id);
  return cat.tools.map((tool, toolIdx) => {
    const normalizedId = tool.id.replace(/-calculator$/, '').replace(/-fee$/, '');
    const meta =
      TOOL_CURATED_META[tool.id] ||
      TOOL_CURATED_META[tool.slug] ||
      TOOL_CURATED_META[normalizedId];
    return {
      ...tool,
      categoryId: cat.id,
      categorySlug: cat.slug,
      categoryName: cat.name,
      categoryShortName: palette.shortName,
      categoryPath: cat.path,
      dotColor: palette.dotColor,
      shortTag: meta?.shortTag || (tool.status === 'live' ? 'Live Tool' : palette.shortName),
      formula: meta?.formula || tool.formulaOrSpecs || '100% Client-Side Execution',
      formulaOrSpecs: tool.formulaOrSpecs || meta?.formula || '100% Client-Side Execution',
      rank: meta?.rank ?? 100 + catIdx * 20 + toolIdx,
      shortDescription: tool.shortDescription || tool.description,
    };
  });
});

/**
 * Returns strictly siloed sibling tools for a given tool or slug.
 * All returned tools belong strictly to the SAME categorySlug, are 'live', and exclude the current tool.
 */
export function getSiloedRelatedTools(
  currentSlugOrTool: string | RegistryTool | ToolItem,
  limit: number = 4
): RegistryTool[] {
  const currentSlug = typeof currentSlugOrTool === 'string' ? currentSlugOrTool : currentSlugOrTool.slug;
  const tool = ALL_REGISTRY_TOOLS.find((t) => t.slug === currentSlug || t.id === currentSlug);
  if (!tool) return [];

  const isCurrentKeep = INDEXABLE_KEEP_SLUGS.has(tool.slug);
  const siblings = ALL_REGISTRY_TOOLS.filter(
    (t) =>
      t.categorySlug === tool.categorySlug &&
      t.slug !== tool.slug &&
      t.status === 'live' &&
      (!isCurrentKeep || INDEXABLE_KEEP_SLUGS.has(t.slug))
  );

  let picked: RegistryTool[] = [];
  if (tool.relatedToolSlugs && tool.relatedToolSlugs.length > 0) {
    const prioritized = tool.relatedToolSlugs
      .map((slug) => siblings.find((s) => s.slug === slug || s.id === slug))
      .filter((t): t is RegistryTool => Boolean(t));
    const remaining = siblings.filter((s) => !tool.relatedToolSlugs.includes(s.slug));
    picked = [...prioritized, ...remaining].slice(0, limit);
  } else {
    picked = siblings.slice(0, limit);
  }

  if (picked.length < limit && isCurrentKeep) {
    const fallbackKeep = ALL_REGISTRY_TOOLS.filter(
      (t) =>
        t.slug !== tool.slug &&
        t.status === 'live' &&
        INDEXABLE_KEEP_SLUGS.has(t.slug) &&
        !picked.some((p) => p.slug === t.slug)
    );
    picked = [...picked, ...fallbackKeep].slice(0, limit);
  }

  return picked;
}

export function getRegistryTool(slug: string): RegistryTool | undefined {
  return ALL_REGISTRY_TOOLS.find((t) => t.slug === slug || t.id === slug);
}

/**
 * Single count helpers so counts never disagree across Hero, FilterBar, SuiteCard, or Directory.
 */
export function countTools(categoryId?: string): number {
  if (!categoryId || categoryId === 'all') {
    return ALL_REGISTRY_TOOLS.length;
  }
  const cat = CATEGORIES.find((c) => c.id === categoryId || c.slug === categoryId);
  return cat ? cat.tools.length : 0;
}

export function countLiveTools(categoryId?: string): number {
  if (!categoryId || categoryId === 'all') {
    return ALL_REGISTRY_TOOLS.filter((t) => t.status === 'live').length;
  }
  const cat = CATEGORIES.find((c) => c.id === categoryId || c.slug === categoryId);
  return cat ? cat.tools.filter((t) => t.status === 'live').length : 0;
}

export const TOTAL_TOOLS_COUNT = countTools('all');
export const LIVE_TOOLS_COUNT = countLiveTools('all');

/**
 * Returns top `n` tools for a category, ordered by:
 * 1. Pinned by user (`sk:pins`)
 * 2. Live status (`status === 'live'`)
 * 3. Curated rank (`tool.rank`)
 */
export function topTools(
  categoryId: string,
  n: number,
  pinnedIds: string[] = []
): RegistryTool[] {
  const catTools = ALL_REGISTRY_TOOLS.filter((t) => t.categoryId === categoryId);
  const sorted = [...catTools].sort((a, b) => {
    const aPinned = pinnedIds.includes(a.id) ? 1 : 0;
    const bPinned = pinnedIds.includes(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;

    const aLive = a.status === 'live' ? 1 : 0;
    const bLive = b.status === 'live' ? 1 : 0;
    if (aLive !== bLive) return bLive - aLive;

    return a.rank - b.rank;
  });
  return sorted.slice(0, n);
}

/**
 * Returns the 8 Most-Used tools ordered strictly by their curated `rank` (1..8).
 */
export function mostUsed(): RegistryTool[] {
  return ALL_REGISTRY_TOOLS.filter((t) => t.rank >= 1 && t.rank <= 8).sort(
    (a, b) => a.rank - b.rank
  );
}

export const MOST_USED_TOOL_IDS = mostUsed().map((t) => t.id);

export const CURRENCY_MAP: Record<string, { symbol: string; code: string; name: string }> = {
  USD: { symbol: '$', code: 'USD', name: 'US Dollar' },
  GBP: { symbol: '£', code: 'GBP', name: 'British Pound' },
  EUR: { symbol: '€', code: 'EUR', name: 'Euro' },
  CAD: { symbol: 'CA$', code: 'CAD', name: 'Canadian Dollar' },
  AUD: { symbol: 'A$', code: 'AUD', name: 'Australian Dollar' },
  PKR: { symbol: 'Rs', code: 'PKR', name: 'Pakistani Rupee' },
  INR: { symbol: '₹', code: 'INR', name: 'Indian Rupee' },
};

/* --- LOCALSTORAGE PERSISTENCE (`sk:pins` & `sk:recents`) --- */
const PINNED_STORAGE_KEY = 'sk:pins';
const RECENT_STORAGE_KEY = 'sk:recents';

const DEFAULT_PINNED_IDS = [
  'break-even-roas',
  'meta-ads-profit',
  'roas-calculator',
  'tiktok-shop-us',
];

const DEFAULT_RECENT_ITEMS: {
  id: string;
  lastValue: string;
  sparkline: number[];
  timestamp: string;
}[] = [
  { id: 'break-even-roas', lastValue: '1.90x Floor', sparkline: [1.6, 2.1, 1.85, 2.3, 1.9], timestamp: '2m ago' },
  { id: 'meta-ads-profit', lastValue: '24.8% Net', sparkline: [14, 19, 22, 21, 24.8], timestamp: '14m ago' },
  { id: 'product-margin', lastValue: '62.5% Margin', sparkline: [48, 52, 55, 60, 62.5], timestamp: '1h ago' },
  { id: 'shopify-fee', lastValue: '2.9% + 0.30', sparkline: [3.4, 3.2, 3.1, 2.9, 2.9], timestamp: 'Today' },
];

export function getPinnedToolIds(): string[] {
  if (typeof window === 'undefined') return DEFAULT_PINNED_IDS;
  try {
    const raw = window.localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return DEFAULT_PINNED_IDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PINNED_IDS;
  } catch {
    return DEFAULT_PINNED_IDS;
  }
}

export function togglePinnedToolId(toolId: string): string[] {
  const current = getPinnedToolIds();
  const next = current.includes(toolId)
    ? current.filter((id) => id !== toolId)
    : [toolId, ...current].slice(0, 16);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('swiftkithub-pins-updated', { detail: next }));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function recordRecentTool(toolId: string, lastValue = 'Active Session') {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    const existing: typeof DEFAULT_RECENT_ITEMS = raw ? JSON.parse(raw) : DEFAULT_RECENT_ITEMS;
    const filtered = existing.filter((item) => item.id !== toolId);
    const matchDefault = DEFAULT_RECENT_ITEMS.find((d) => d.id === toolId);
    const next = [
      {
        id: toolId,
        lastValue: matchDefault?.lastValue || lastValue,
        sparkline: matchDefault?.sparkline || [18, 24, 21, 29, 32],
        timestamp: 'Just now',
      },
      ...filtered,
    ].slice(0, 6);
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('swiftkithub-recents-updated', { detail: next }));
  } catch {
    // ignore
  }
}

export function getRecentToolEntries() {
  if (typeof window === 'undefined') return DEFAULT_RECENT_ITEMS;
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return DEFAULT_RECENT_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RECENT_ITEMS;
  } catch {
    return DEFAULT_RECENT_ITEMS;
  }
}

/* --- LIVE 2026 PLATFORM FEE SCHEDULE DATA --- */
export interface PlatformFeeRow {
  id: string;
  platform: string;
  category: string;
  referralRate: string;
  processingFee: string;
  fixedFeeUsd: number;
  effectiveOn50: number;
  lastAudited: string;
  calculatorPath: string;
  sourceNote: string;
}

export const LIVE_FEE_SCHEDULE_2026: PlatformFeeRow[] = [
  {
    id: 'tiktok-us',
    platform: 'TikTok Shop US',
    category: 'Social Commerce',
    referralRate: '6.0%',
    processingFee: 'Included in Referral',
    fixedFeeUsd: 0.3,
    effectiveOn50: 3.3,
    lastAudited: 'Oct 2026',
    calculatorPath: '/tiktok-shop-fee-calculator-us',
    sourceNote: 'TikTok Seller Center US Schedule',
  },
  {
    id: 'shopify-basic',
    platform: 'Shopify Payments',
    category: 'DTC Storefront',
    referralRate: '0.0%',
    processingFee: '2.9%',
    fixedFeeUsd: 0.3,
    effectiveOn50: 1.75,
    lastAudited: 'Oct 2026',
    calculatorPath: '/shopify-fee-calculator',
    sourceNote: 'Shopify Basic US Online Card',
  },
  {
    id: 'etsy',
    platform: 'Etsy Marketplace',
    category: 'Handmade & Vintage',
    referralRate: '6.5%',
    processingFee: '3.0%',
    fixedFeeUsd: 0.45,
    effectiveOn50: 5.2,
    lastAudited: 'Oct 2026',
    calculatorPath: '/etsy-fee-calculator',
    sourceNote: '6.5% Tx + 3%+$0.25 Pay + $0.20 Listing',
  },
  {
    id: 'stripe',
    platform: 'Stripe Gateway',
    category: 'Payment Processor',
    referralRate: '0.0%',
    processingFee: '2.9%',
    fixedFeeUsd: 0.3,
    effectiveOn50: 1.75,
    lastAudited: 'Oct 2026',
    calculatorPath: '/stripe-fee-calculator',
    sourceNote: 'Standard US Domestic Card',
  },
  {
    id: 'tiktok-uk',
    platform: 'TikTok Shop UK',
    category: 'Social Commerce',
    referralRate: '5.0%',
    processingFee: 'Included (VAT inc.)',
    fixedFeeUsd: 0.0,
    effectiveOn50: 2.5,
    lastAudited: 'Oct 2026',
    calculatorPath: '/tiktok-shop-fee-calculator-uk',
    sourceNote: 'UK Seller Standard Commission',
  },
  {
    id: 'lemon-squeezy',
    platform: 'Lemon Squeezy',
    category: 'Merchant of Record',
    referralRate: '5.0%',
    processingFee: 'Included in MoR',
    fixedFeeUsd: 0.5,
    effectiveOn50: 3.0,
    lastAudited: 'Oct 2026',
    calculatorPath: '/lemon-squeezy-vs-gumroad-calculator',
    sourceNote: 'Global Tax & Compliance MoR',
  },
  {
    id: 'paypal',
    platform: 'PayPal Checkout',
    category: 'Digital Wallet',
    referralRate: '0.0%',
    processingFee: '3.49%',
    fixedFeeUsd: 0.49,
    effectiveOn50: 2.24,
    lastAudited: 'Oct 2026',
    calculatorPath: '/paypal-fee-calculator',
    sourceNote: 'US Commercial Digital Checkout',
  },
];

/* --- USE-CASE CURATED BUNDLES --- */
export interface UseCaseBundle {
  id: string;
  label: string;
  persona: string;
  headline: string;
  description: string;
  toolIds: string[];
}

export const USE_CASE_BUNDLES: UseCaseBundle[] = [
  {
    id: 'media-buyers',
    label: 'For Media Buyers',
    persona: 'PAID ACQUISITION & ROAS',
    headline: 'Stop scaling blind. Know your exact CPA kill-floor before raising ad budgets.',
    description:
      'Model attribution overlap, break-even ROAS floors, and full-funnel CPM/CTR/CVR sensitivity in seconds.',
    toolIds: ['break-even-roas', 'meta-ads-profit', 'roas-calculator', 'cpm-cpc-ctr'],
  },
  {
    id: 'shopify-sellers',
    label: 'For Shopify & DTC Sellers',
    persona: 'MERCHANT UNIT ECONOMICS',
    headline: 'Audit every marketplace cut, gateway fee, and creator commission per SKU.',
    description:
      'Compare net payouts across Shopify Payments, TikTok Shop, Etsy, and dropshipping fulfillment.',
    toolIds: ['shopify-fee', 'tiktok-shop-us', 'product-margin', 'dropshipping-profit'],
  },
  {
    id: 'developers',
    label: 'For Developers & SEOs',
    persona: 'CLEAN IN-BROWSER WORKBENCH',
    headline: 'Format JSON, inspect SERP snippets, and validate sitemaps with zero cloud logging.',
    description:
      'Air-gapped developer and technical SEO utilities that never send proprietary payloads over the network.',
    toolIds: ['json-formatter', 'jwt-decoder', 'serp-preview', 'robots-txt-validator'],
  },
  {
    id: 'creators-students',
    label: 'For Creators & Ops',
    persona: 'DAILY MEDIA & DOCUMENTS',
    headline: 'Calculate affiliate commissions, compress media, and process PDFs privately.',
    description:
      'Fast client-side document, image, and creator rate calculators built for zero-wait daily workflows.',
    toolIds: ['tiktok-affiliate', 'lemon-vs-gumroad', 'compress-pdf', 'image-compressor'],
  },
];

export { CATEGORIES };
export type { CategoryDefinition, ToolItem };
