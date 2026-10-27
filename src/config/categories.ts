export interface ToolItem {
  id: string;
  name: string;
  slug: string;
  path: string;
  description: string;
  status: 'live' | 'coming-soon';
  badge?: string;
  estimatedTime?: string; // e.g. "Q4 2026" or "Coming Soon"
  keywords?: string[];
}

export interface CategoryDefinition {
  id: string;
  name: string;
  slug: string;
  path: string;
  description: string;
  iconName: string;
  badge?: string;
  tools: ToolItem[];
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'marketing-advertising',
    name: 'Marketing & Advertising Calculators',
    slug: 'marketing-advertising-calculators',
    path: '/category/marketing-advertising-calculators',
    description: 'Precision break-even ROAS, ad spend forecasting, and performance metrics for media buyers.',
    iconName: 'TrendingUp',
    badge: 'High Demand',
    tools: [
      {
        id: 'roas-calculator',
        name: 'ROAS Calculator',
        slug: 'roas-calculator',
        path: '/roas-calculator',
        description: 'Calculate target return on ad spend and revenue generated from advertising budgets.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['roas', 'ad spend', 'cpa', 'return on ad spend', 'advertising profit', 'target roas', 'media buying']
      },
      {
        id: 'break-even-roas',
        name: 'Break-Even ROAS Calculator',
        slug: 'break-even-roas-calculator',
        path: '/break-even-roas-calculator',
        description: 'Find the exact minimum ROAS floor needed to not lose money after COGS and fees.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['break even', 'roas floor', 'kill point', 'zero profit', 'cogs', 'poas', 'margin defense', 'breakeven']
      },
      {
        id: 'cpm-cpc-ctr',
        name: 'CPM, CPC and CTR Calculator',
        slug: 'cpm-cpc-ctr-calculator',
        path: '/cpm-cpc-ctr-calculator',
        description: 'Interlock impressions, clicks, click-through rates, and acquisition costs.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['cpm', 'cpc', 'ctr', 'click through rate', 'impressions', 'clicks', 'ad metrics', 'cost per click']
      },
      {
        id: 'product-margin-mkt',
        name: 'Product Margin & Markup Calculator',
        slug: 'product-margin-calculator',
        path: '/product-margin-calculator',
        description: 'Calculate gross margin, markup percentage, target retail pricing, and volume break-even.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'product margin',
          'margin calculator',
          'markup calculator',
          'gross margin',
          'target price',
          'profit margin',
          'cogs',
          'wholesale pricing',
          'retail markup',
          'margin vs markup'
        ]
      },
      {
        id: 'cpa-cost-per-lead',
        name: 'CPA and Cost-Per-Lead Calculator',
        slug: 'cpa-cost-per-lead-calculator',
        path: '/cpa-cost-per-lead-calculator',
        description: 'Calculate target cost per acquisition, CPL, sales closing rate, and max allowable lead cost.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['cpa', 'cpl', 'cost per lead', 'lead generation', 'customer acquisition', 'b2b leads', 'sales closing rate']
      },
      {
        id: 'ad-budget-forecast',
        name: 'Ad Budget & Conversion Forecast',
        slug: 'ad-budget-conversion-forecast',
        path: '/ad-budget-conversion-forecast',
        description: 'Model paid media traffic, funnel conversion rates, blended ROAS, and projected revenue.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['ad budget', 'media plan', 'conversion forecast', 'traffic model', 'ad spend projection', 'revenue forecast']
      },
      {
        id: 'tiktok-ads-performance',
        name: 'TikTok Ads Performance Calculator',
        slug: 'tiktok-ads-performance-calculator',
        path: '/tiktok-ads-performance-calculator',
        description: 'Simulate TikTok In-Feed and Spark ad unit economics, hook rates, and attribution overlap.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['tiktok ads', 'spark ads', 'hook rate', 'tiktok cpm', 'tiktok roas', 'in-feed ads', 'video views']
      },
      {
        id: 'meta-ads-profit',
        name: 'Meta Ads Profit Calculator',
        slug: 'meta-ads-profit-calculator',
        path: '/meta-ads-profit-calculator',
        description: 'Simulate Facebook & Instagram net profit, ROAS vs POAS, and Kill Point CPA.',
        status: 'live',
        badge: 'Live Tool'
      }
    ]
  },
  {
    id: 'ecommerce-shopify',
    name: 'E-commerce & Shopify Calculators',
    slug: 'ecommerce-shopify-calculators',
    path: '/category/ecommerce-shopify-calculators',
    description: 'Marketplace take-rates, payment processing cuts, and order profit margin models.',
    iconName: 'ShoppingCart',
    badge: 'Popular',
    tools: [
      {
        id: 'product-margin',
        name: 'Product Margin & Markup Calculator',
        slug: 'product-margin-calculator',
        path: '/product-margin-calculator',
        description: 'Calculate gross margin, markup percentage, target retail pricing, and volume break-even.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'product margin',
          'margin calculator',
          'markup calculator',
          'gross margin',
          'target price',
          'profit margin',
          'cogs',
          'wholesale pricing',
          'retail markup',
          'margin vs markup'
        ]
      },
      {
        id: 'shopify-fee',
        name: 'Shopify Profit & Fee Calculator',
        slug: 'shopify-fee-calculator',
        path: '/shopify-fee-calculator',
        description: 'Simulate Basic, Grow, and Advanced Shopify Payments fee structures.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'tiktok-shop-us',
        name: 'TikTok Shop US Fee Calculator',
        slug: 'tiktok-shop-fee-calculator-us',
        path: '/tiktok-shop-fee-calculator-us',
        description: 'Official 8% standard referral rate and 5% jewelry tier calculation.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'tiktok-shop-uk',
        name: 'TikTok Shop UK Fee Calculator',
        slug: 'tiktok-shop-fee-calculator-uk',
        path: '/tiktok-shop-fee-calculator-uk',
        description: 'UK marketplace referral fees (9%) with VAT adjustment toggles.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'etsy-fee',
        name: 'Etsy Seller Fee Calculator',
        slug: 'etsy-fee-calculator',
        path: '/etsy-fee-calculator',
        description: 'Comprehensive breakdown of listing, transaction, and processing fees.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'stripe-fee',
        name: 'Stripe Fee & Net-to-Gross Calculator',
        slug: 'stripe-fee-calculator',
        path: '/stripe-fee-calculator',
        description: 'Standard 2.9% + $0.30 fee calculations with reverse invoice gross-up.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'lemon-vs-gumroad',
        name: 'Lemon Squeezy vs Gumroad Calculator',
        slug: 'lemon-squeezy-vs-gumroad-calculator',
        path: '/lemon-squeezy-vs-gumroad-calculator',
        description: 'Side-by-side Merchant of Record fee comparison and profit delta.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'paypal-fee',
        name: 'PayPal Merchant Fee Calculator',
        slug: 'paypal-fee-calculator',
        path: '/paypal-fee-calculator',
        description: 'Calculate standard commercial rates (3.49% + $0.49) and international fees.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'dropshipping-profit',
        name: 'Dropshipping Profit Margin Calculator',
        slug: 'dropshipping-profit-calculator',
        path: '/dropshipping-profit-calculator',
        description: 'Model supplier landed costs, customer shipping, and ad CPA margins.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'tiktok-affiliate',
        name: 'TikTok Affiliate Creator Profit Tool',
        slug: 'tiktok-affiliate-profit-calculator',
        path: '/tiktok-affiliate-profit-calculator',
        description: 'Calculate creator earnings, sample sourcing costs, and affiliate net profit.',
        status: 'live',
        badge: 'Live Tool'
      },
      {
        id: 'shipping-cost-fee',
        name: 'Shipping Cost and Fee Calculator',
        slug: 'shipping-cost-fee-calculator',
        path: '/shipping-cost-fee-calculator',
        description: 'Estimate dimensional weight, postage surcharges, carrier fees, and fulfillment margins free online with no login.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'shipping calculator',
          'shipping calculator free online',
          'shipping cost calculator no login',
          'postage calculator',
          'dimensional weight',
          'dim weight',
          'carrier surcharges',
          'fulfillment cost',
          'free shipping threshold',
          'usps shipping',
          'fedex rates',
          'ups rates'
        ]
      },
      {
        id: 'discount-sale-price',
        name: 'Discount and Sale-Price Calculator',
        slug: 'discount-sale-price-calculator',
        path: '/discount-sale-price-calculator',
        description: 'Calculate promotional markdowns, coupon cuts, profit margins, and required volume surge free online with no login.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'discount calculator',
          'discount calculator free online',
          'sale price calculator no login',
          'sale price calculator',
          'promotional markdown',
          'stacked coupon',
          'volume lift',
          'margin retention',
          'bogo calculator',
          'black friday sale'
        ]
      }
    ]
  },
  {
    id: 'pdf-document',
    name: 'PDF & Document Tools',
    slug: 'pdf-document-tools',
    path: '/category/pdf-document-tools',
    description: 'High-speed browser-based PDF editing, merging, splitting, and conversion.',
    iconName: 'FileText',
    badge: 'Utility',
    tools: [
      {
        id: 'edit-pdf-online',
        name: 'Edit PDF Online',
        slug: 'edit-pdf-online',
        path: '/edit-pdf-online',
        description: 'Add text, signatures, highlights, and annotations directly in browser.',
        status: 'live',
        estimatedTime: 'Phase 3'
      },
      {
        id: 'sign-pdf',
        name: 'Sign PDF Online Free',
        slug: 'sign-pdf',
        path: '/sign-pdf',
        description: 'Sign PDF documents online free with zero login or signup. Create electronic signatures, place stamps, and sign contracts 100% private in-browser.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'sign pdf online free',
          'sign pdf free no login',
          'e-sign pdf online',
          'free electronic signature pdf',
          'sign contract pdf online',
          'sign pdf without account'
        ]
      },
      {
        id: 'merge-split-pdf',
        name: 'Merge and Split PDFs',
        slug: 'merge-split-pdf',
        path: '/merge-split-pdf',
        description: 'Merge multiple PDF files or split pages into an organized ZIP archive online free with zero login.',
        status: 'live',
        keywords: ['merge pdf', 'combine pdf', 'split pdf', 'online pdf merge free', 'split pdf no login', 'merge pdf fast']
      },
      {
        id: 'compress-pdf',
        name: 'Compress PDF',
        slug: 'compress-pdf',
        path: '/compress-pdf',
        description: 'Compress PDF online free with zero login or signup. Fast, 100% private in-browser document reducer.',
        status: 'live',
        keywords: ['online pdf compress', 'online pdf compress free', 'compress pdf no login', 'fast pdf compress', 'shrink pdf free', 'pdf size reducer']
      },
      {
        id: 'rotate-reorder-pdf',
        name: 'Delete, Rotate & Reorder Pages',
        slug: 'rotate-reorder-pdf',
        path: '/rotate-reorder-pdf',
        description: 'Rotate, reorder, and delete PDF pages online free with no login required. Fast visual drag-and-drop.',
        status: 'live',
        keywords: ['rotate pdf', 'reorder pdf', 'delete pdf pages', 'rotate pdf online free', 'reorder pdf no login', 'rotate pdf fast']
      },
      {
        id: 'image-to-pdf',
        name: 'Image to PDF Converter',
        slug: 'image-to-pdf',
        path: '/image-to-pdf',
        description: 'Convert JPG, PNG, and WebP images into clean multi-page PDF documents online free with zero login.',
        status: 'live',
        keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'image to pdf online free', 'image to pdf no login', 'convert photo to pdf']
      },
      {
        id: 'pdf-to-images',
        name: 'PDF to Images Converter',
        slug: 'pdf-to-images',
        path: '/pdf-to-images',
        description: 'Extract pages from PDF documents as high-resolution PNG or JPG images online free with no login.',
        status: 'live',
        keywords: ['pdf to images', 'pdf to png', 'pdf to jpg', 'pdf to images online free', 'pdf to image no login', 'extract pdf pages as images']
      }
    ]
  },
  {
    id: 'seo-website',
    name: 'SEO & Website Tools',
    slug: 'seo-website-tools',
    path: '/category/seo-website-tools',
    description: 'Preview SERP snippets, debug Open Graph social cards, and validate meta tags.',
    iconName: 'Search',
    tools: [
      {
        id: 'serp-preview',
        name: 'SERP Title & Meta Description Preview',
        slug: 'serp-preview',
        path: '/serp-preview',
        description: 'Simulate Google search desktop and mobile snippet appearance and pixel widths.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['serp preview', 'google search preview', 'meta title', 'meta description'],
        estimatedTime: 'Phase 4'
      },
      {
        id: 'open-graph-preview',
        name: 'Open Graph Social Card Preview',
        slug: 'open-graph-preview',
        path: '/open-graph-preview',
        description: 'Preview how URLs render on Twitter/X, Facebook, LinkedIn, and Slack.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['open graph', 'og image', 'social card preview', 'twitter card'],
        estimatedTime: 'Phase 4'
      },
      {
        id: 'meta-tag-checker',
        name: 'Meta-Tag Generator & Checker',
        slug: 'meta-tag-checker',
        path: '/meta-tag-checker',
        description: 'Build, validate, and copy HTML <head> tags, robots directives, and social cards.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['meta tag generator', 'meta tag checker', 'html head', 'robots meta'],
        estimatedTime: 'Phase 4'
      },
      {
        id: 'robots-txt-validator',
        name: 'Robots.txt Validator & Generator',
        slug: 'robots-txt-validator',
        path: '/robots-txt-validator',
        description: 'Test crawler allow/disallow syntax and sitemap declaration lines.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['robots.txt validator', 'robots generator', 'crawl budget', 'user-agent'],
        estimatedTime: 'Phase 4'
      },
      {
        id: 'sitemap-xml-validator',
        name: 'Sitemap XML Validator & Builder',
        slug: 'sitemap-xml-validator',
        path: '/sitemap-xml-validator',
        description: 'Validate sitemap XML schema, lastmod timestamps, and URL count limits.',
        status: 'live',
        badge: 'Live Tool',
        keywords: ['sitemap validator', 'sitemap builder', 'xml sitemap', 'seo audit'],
        estimatedTime: 'Phase 4'
      },
      {
        id: 'utm-link-builder',
        name: 'UTM Campaign Link Builder',
        slug: 'utm-link-builder',
        path: '/utm-link-builder',
        description: 'Generate standardized tracking URLs with source, medium, and campaign parameters.',
        status: 'live',
        estimatedTime: 'Phase 4'
      },
      {
        id: 'website-status-checker',
        name: 'Website HTTP Status Checker',
        slug: 'website-status-checker',
        path: '/website-status-checker',
        description: 'Inspect redirect chains, HTTP status codes, and server response headers.',
        status: 'live',
        estimatedTime: 'Phase 4'
      }
    ]
  },
  {
    id: 'image-media',
    name: 'Image & Media Tools',
    slug: 'image-media-tools',
    path: '/category/image-media-tools',
    description: 'Fast client-side image compression, conversion, and social media resizing.',
    iconName: 'Image',
    tools: [
      {
        id: 'image-compressor',
        name: 'Image Compressor (PNG, JPG, WebP)',
        shortTitle: 'Compress Image',
        slug: 'image-compressor',
        path: '/image-compressor',
        description: 'Compress PNG, JPG, and WebP images with zero quality loss in browser.',
        formula: 'Lossless WebP / Canvas Engine • Batch ZIP',
        category: 'image-media-tools',
        status: 'live',
        keywords: ['compress image', 'shrink photo', 'reduce image size', 'tinypng', 'optimize image'],
        badge: 'Zero Upload • In-Memory'
      },
      {
        id: 'image-resizer',
        name: 'Batch Image Resizer',
        slug: 'image-resizer',
        path: '/image-resizer',
        description: 'Resize images by pixel dimensions or percentages with aspect-ratio lock.',
        status: 'live',
        keywords: ['resize image', 'scale image', 'dimensions', 'crop photo'],
        estimatedTime: 'Phase 4'
      },
      {
        id: 'jpg-to-webp',
        name: 'JPG to WebP Converter',
        slug: 'jpg-to-webp-converter',
        path: '/jpg-to-webp-converter',
        description: 'Convert legacy images into next-gen WebP format for faster page speed.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 4'
      },
      {
        id: 'png-to-jpg',
        name: 'PNG to JPG Converter',
        slug: 'png-to-jpg-converter',
        path: '/png-to-jpg-converter',
        description: 'Convert transparent or heavy PNG files to standard JPG format.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 4'
      },
      {
        id: 'image-cropper',
        name: 'Image Cropper',
        slug: 'image-cropper',
        path: '/image-cropper',
        description: 'Crop photos to exact ratios (1:1, 16:9, 4:5, 9:16) with grid guide.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 4'
      },
      {
        id: 'social-media-resizer',
        name: 'Social Media Image Resizer',
        slug: 'social-media-image-resizer',
        path: '/social-media-image-resizer',
        description: 'Resize and crop pictures for Instagram, YouTube banner, TikTok, LinkedIn, Twitter, and Shopify free online with zero login.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'social media image resizer',
          'resize image for instagram',
          'youtube banner resizer',
          'resize image online free',
          'crop image 16:9 online',
          'social media image crop no login'
        ]
      },
      {
        id: 'image-steganography',
        name: 'Steganography Image Vault',
        slug: 'image-steganography',
        path: '/image-steganography',
        description: 'Hide encrypted secret messages and payloads invisibly inside PNG image pixels.',
        status: 'live',
        badge: 'Viral Security Tool',
        category: 'image-media-tools'
      }
    ]
  },
  {
    id: 'developer-utilities',
    name: 'Developer Utilities',
    slug: 'developer-utilities',
    path: '/category/developer-utilities',
    description: 'Zero-latency client-side tools for engineers and software architects.',
    iconName: 'Code2',
    tools: [
      {
        id: 'json-formatter',
        name: 'JSON Formatter & Validator',
        slug: 'json-formatter-validator',
        path: '/json-formatter-validator',
        description: 'Format, minify, and validate JSON payloads with syntax error detection.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'base64-converter',
        name: 'Base64 Encoder & Decoder',
        slug: 'base64-encoder-decoder',
        path: '/base64-encoder-decoder',
        description: 'Encode plain text or decode Base64 strings client-side.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'url-encoder',
        name: 'URL Encoder & Decoder',
        slug: 'url-encoder-decoder',
        path: '/url-encoder-decoder',
        description: 'Escape and unescape URI query string components reliably.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'unix-timestamp',
        name: 'Unix Timestamp Converter',
        slug: 'unix-timestamp-converter',
        path: '/unix-timestamp-converter',
        description: 'Convert epoch seconds and milliseconds to human-readable dates in UTC and local.',
        status: 'live',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'uuid-generator',
        name: 'UUID v4 Generator',
        slug: 'uuid-generator',
        path: '/uuid-generator',
        description: 'Generate bulk cryptographically secure UUID version-4 strings.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'regex-tester',
        name: 'Regex Tester & Matcher',
        slug: 'regex-tester', path: '/regex-tester', description: 'Test regular expressions against sample strings with instant highlight.', status: 'live',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'jwt-decoder',
        name: 'JWT Token Decoder',
        slug: 'jwt-decoder',
        path: '/jwt-decoder',
        description: 'Decode JSON Web Token headers and payloads without transmitting secrets.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      }
    ]
  },
  {
    id: 'social-media',
    name: 'Social Media Utilities',
    slug: 'social-media-utilities',
    path: '/category/social-media-utilities',
    description: 'Calculate engagement benchmarks, count caption characters, and organize tags.',
    iconName: 'Share2',
    tools: [
      {
        id: 'engagement-rate',
        name: 'Social Media Engagement Calculator',
        slug: 'social-media-engagement-calculator',
        path: '/social-media-engagement-calculator',
        description: 'Calculate true engagement rate based on followers, likes, comments, and shares.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'tiktok-engagement',
        name: 'TikTok Engagement Rate Calculator',
        slug: 'tiktok-engagement-rate-calculator',
        path: '/tiktok-engagement-rate-calculator',
        description: 'Measure TikTok video retention and engagement against niche benchmarks.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'youtube-engagement',
        name: 'YouTube Engagement Calculator',
        slug: 'youtube-engagement-calculator',
        path: '/youtube-engagement-calculator',
        description: 'Benchmark YouTube video like/view and comment/view ratios.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'caption-counter',
        name: 'Caption Character Counter',
        slug: 'caption-character-counter',
        path: '/caption-character-counter',
        description: 'Count characters and preview cutoff limits for Instagram, TikTok, and X.',
        status: 'live',
        estimatedTime: 'Phase 5'
      },
      {
        id: 'video-aspect-ratio',
        name: 'Video Aspect-Ratio Calculator',
        slug: 'video-aspect-ratio-calculator',
        path: '/video-aspect-ratio-calculator',
        description: 'Calculate dimensions for 9:16 vertical shorts, 16:9 widescreen, and 4:5 feeds.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 5'
      }
    ]
  },
  {
    id: 'everyday-calculators',
    name: 'Everyday Calculators',
    slug: 'everyday-calculators',
    path: '/category/everyday-calculators',
    description: 'Simple, fast, accessible math utilities for daily numbers and calculations.',
    iconName: 'Calculator',
    tools: [
      {
        id: 'percentage-calculator',
        name: 'Percentage Calculator',
        slug: 'percentage-calculator',
        path: '/percentage-calculator',
        description: 'Calculate percentage increase, decrease, proportion, and difference.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      },
      {
        id: 'discount-calculator',
        name: 'Discount & Sales Tax Calculator',
        slug: 'discount-calculator',
        path: '/discount-calculator',
        description: 'Determine final discounted price and sales tax with one click.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      },
      {
        id: 'age-calculator',
        name: 'Age & Birthday Calculator',
        slug: 'age-calculator',
        path: '/age-calculator',
        description: 'Calculate exact age in years, months, days, and time until next birthday.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      },
      {
        id: 'date-difference',
        name: 'Date Difference Calculator',
        slug: 'date-difference-calculator',
        path: '/date-difference-calculator',
        description: 'Count total calendar days, weekdays, and weeks between two dates.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      },
      {
        id: 'unit-converter',
        name: 'Universal Unit Converter',
        slug: 'unit-converter',
        path: '/unit-converter',
        description: 'Convert length, weight, temperature, volume, and data sizes.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      },
      {
        id: 'tip-calculator',
        name: 'Tip & Bill Splitter Calculator',
        slug: 'tip-calculator',
        path: '/tip-calculator',
        description: 'Calculate tip percentages and split restaurant checks evenly per person.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      },
      {
        id: 'compound-interest',
        name: 'Compound Interest Calculator',
        slug: 'compound-interest-calculator',
        path: '/compound-interest-calculator',
        description: 'Model savings growth over time with annual compounding and monthly deposits.',
        status: 'live',
        badge: 'Live Tool',
        badgeColor: 'emerald',
      }
    ]
  },
  {
    id: 'text-writing',
    name: 'Text & Writing Utilities',
    slug: 'text-writing-utilities',
    path: '/category/text-writing-utilities',
    description: 'Clean formatting, text analysis, and word count utilities for content creators.',
    iconName: 'AlignLeft',
    tools: [
      {
        id: 'word-counter',
        name: 'Word & Character Counter',
        slug: 'word-counter',
        path: '/word-counter',
        description: 'Count words, characters, sentences, paragraphs, reading time, and Flesch readability grade in real-time online free with zero login.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'word counter',
          'character counter',
          'word count online free',
          'character count with spaces',
          'flesch reading ease calculator',
          'word counter no ads'
        ]
      },
      {
        id: 'case-converter',
        name: 'Case Converter',
        slug: 'case-converter', path: '/case-converter', description: 'Convert text to UPPERCASE, lowercase, Title Case, camelCase, and kebab-case.', status: 'live',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'duplicate-line-remover',
        name: 'Duplicate Line Remover',
        slug: 'duplicate-line-remover',
        path: '/duplicate-line-remover',
        description: 'Deduplicate text lists, sort alphabetically, and remove blank rows.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'text-diff-checker',
        name: 'Text Diff Checker',
        slug: 'text-diff-checker',
        path: '/text-diff-checker',
        description: 'Compare two text blocks and highlight additions, deletions, and alterations.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'url-slug-generator',
        name: 'URL Slug Generator',
        slug: 'url-slug-generator',
        path: '/url-slug-generator',
        description: 'Convert headlines and titles into SEO-friendly, clean URL slugs.',
        status: 'live',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'whitespace-cleaner',
        name: 'Whitespace & Line Break Cleaner',
        slug: 'whitespace-cleaner',
        path: '/whitespace-cleaner',
        description: 'Strip leading/trailing spaces, multiple spaces, and excess line breaks.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      }
    ]
  },
  {
    id: 'generators-converters',
    name: 'Generic Generators & Converters',
    slug: 'generators-converters',
    path: '/category/generators-converters',
    description: 'Everyday generators for QR codes, strong passwords, color codes, and CSS styling.',
    iconName: 'Wand2',
    tools: [
      {
        id: 'qr-code-generator',
        name: 'QR Code Generator',
        slug: 'qr-code-generator',
        path: '/qr-code-generator',
        description: 'Create 100% free permanent QR codes for URLs, Wi-Fi networks, and vCard contact cards with vector SVG and high-res PNG download.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'qr code generator free',
          'free qr code no sign up',
          'qr code generator without expiration',
          'wifi qr code generator',
          'permanent qr code generator',
          'svg qr code generator'
        ]
      },
      {
        id: 'password-generator',
        name: 'Strong Password Generator',
        slug: 'password-generator',
        path: '/password-generator',
        description: 'Generate high-entropy random passwords with symbols, numbers, and custom length.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'color-code-converter',
        name: 'HEX, RGB & HSL Color Converter',
        slug: 'color-code-converter',
        path: '/color-code-converter',
        description: 'Convert color values between HEX, RGB, HSL, and CMYK with live preview.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'css-gradient-generator',
        name: 'CSS Gradient Generator',
        slug: 'css-gradient-generator', path: '/css-gradient-generator', description: 'Design linear and radial CSS gradients with visual stops and copyable CSS.', status: 'live',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'lorem-ipsum-generator',
        name: 'Lorem Ipsum Generator',
        slug: 'lorem-ipsum-generator',
        path: '/lorem-ipsum-generator',
        description: 'Generate placeholder text paragraphs, sentences, or word lists.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'random-number-generator',
        name: 'Random Number Generator',
        slug: 'random-number-generator',
        path: '/random-number-generator',
        description: 'Generate true random numbers in custom min/max ranges client-side.',
        status: 'live',
        badge: 'Live Tool',
        estimatedTime: 'Phase 6'
      },
      {
        id: 'css-box-shadow',
        name: 'CSS Box-Shadow Generator',
        slug: 'css-box-shadow-generator', path: '/css-box-shadow-generator', description: 'Craft subtle elevation shadows with blur, spread, and opacity controls.', status: 'live',
        estimatedTime: 'Phase 6'
      }
    ]
  }
];

export const ALL_TOOLS: ToolItem[] = CATEGORIES.flatMap(c => c.tools);
