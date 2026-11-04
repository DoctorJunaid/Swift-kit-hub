// src/utils/seoSchema.ts
// Dynamic Client-Side & Knowledge-Graph SEO Manager for SwiftKitHub
// Handles brand word-breakdowns, phonetic/spelling variations, regional merchant intent,
// and direct-URL tool schema injection across all 74 tools and 10 category suites.

import { ALL_ROUTES, RouteDefinition } from '../config/routesData';
import { CATEGORIES } from '../config/categories';
import { ALL_REGISTRY_TOOLS } from '../lib/tools-registry';

export const SITE_ORIGIN = 'https://swiftkithub.com';

export const NOINDEX_SCRAPER_TRAP_SLUGS = new Set([
  'unit-converter',
  'tip-calculator',
  'age-calculator',
  'percentage-calculator',
  'random-number-generator',
  'lorem-ipsum-generator',
  'discount-calculator',
]);

export const BRAND_ALTERNATE_NAMES = [
  'SwiftKitHub',
  'Swift Kit Hub',
  'SwiftKit Hub',
  'Swift KitHub',
  'SwiftKit',
  'Swift Kit',
  'Swift Hub',
  'SwiftKit Tools',
  'SwiftKit Calculators',
  'Swift Kit Calculators',
  'Swift Hub Calculators',
  'SwifKitHub',
  'SwiftKithub',
  'Swifkithub',
  'SwiftKitHub ROAS Calculator',
  'SwiftKitHub Ad Profit Workbench',
];

export const SERVED_REGIONS = [
  { '@type': 'Country', name: 'United States', identifier: 'US' },
  { '@type': 'Country', name: 'United Kingdom', identifier: 'GB' },
  { '@type': 'Country', name: 'Canada', identifier: 'CA' },
  { '@type': 'Country', name: 'Australia', identifier: 'AU' },
  { '@type': 'AdministrativeArea', name: 'European Union', identifier: 'EU' },
  { '@type': 'Country', name: 'Germany', identifier: 'DE' },
  { '@type': 'Country', name: 'France', identifier: 'FR' },
  { '@type': 'Country', name: 'India', identifier: 'IN' },
  { '@type': 'Country', name: 'Singapore', identifier: 'SG' },
  { '@type': 'Country', name: 'United Arab Emirates', identifier: 'AE' },
];

export function buildOrganizationAndWebsiteSchema() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'SwiftKitHub',
      alternateName: BRAND_ALTERNATE_NAMES,
      url: `${SITE_ORIGIN}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/og/default.png`,
      },
      description:
        'SwiftKitHub is a free, no-ads, no-signup online workbench of 72 client-side calculators across 10 specialized suites. Includes ROAS calculator online free, break-even ROAS calculator, CPM/CPC/CTR calculator, Meta Ads profit calculator, Facebook ads ROAS calculator, TikTok Shop fee calculator 2026, Shopify fee calculator, Etsy fee calculator, PDF tools, and developer utilities — instant results, 100% private, client-side.',
      areaServed: SERVED_REGIONS,
      knowsAbout: [
        'Return on Ad Spend (ROAS)',
        'Free ROAS Calculator Online No Ads',
        'Break-Even ROAS Calculation',
        'Break-Even ROAS Calculator Online Free',
        'Target ROAS Calculator',
        'Profit on Ad Spend (POAS)',
        'Meta Ads Profit Calculator Online Free',
        'Facebook Ads ROAS Calculator Free',
        'Instagram Ads ROI Calculator',
        'CPM Calculator Online Free',
        'CPC Calculator Online Free No Signup',
        'CTR Calculator Online',
        'Ad Campaign Performance Calculator',
        'Product Margin Calculator Online Free',
        'Free Online Product Margin Calculator',
        'Markup Calculator Online Free',
        'E-Commerce Unit Economics',
        'TikTok Shop Seller Fees 2026',
        'Shopify Payments Processing Rates',
        'Etsy Seller Transaction & Offsite Ad Fees',
        'Stripe & PayPal Merchant Processing Fees',
        'Free Online Calculators No Ads No Signup',
        'Client-Side Browser Utilities',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: 'Swift Kit Hub',
      alternateName: BRAND_ALTERNATE_NAMES,
      publisher: {
        '@id': `${SITE_ORIGIN}/#organization`,
      },
      inLanguage: 'en-US',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_ORIGIN}/tools?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

export function buildHomeItemListSchema() {
  const liveTools = ALL_REGISTRY_TOOLS.filter((t) => t.status === 'live');
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'SwiftKitHub Live Online Calculators & Direct Tool Links',
    description:
      'Direct canonical links to SwiftKitHub live e-commerce profit, break-even ROAS, and 2026 marketplace fee calculators.',
    numberOfItems: liveTools.length,
    itemListElement: liveTools.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: tool.name,
      description: tool.shortDescription,
      url: `${SITE_ORIGIN}${tool.path}`,
    })),
  };
}

export function syncDocumentHeadForPath(currentPath: string) {
  if (typeof document === 'undefined') return;

  const cleanPath = currentPath.replace(/\/$/, '') || '/';
  const isHome = cleanPath === '/';

  // 1. Resolve matching route, category, or registry tool
  const matchedRoute: RouteDefinition | undefined = ALL_ROUTES.find((r) =>
    r.path === '/' ? isHome : r.path === cleanPath
  );
  const matchedCategory = CATEGORIES.find((c) => c.path === cleanPath);
  const matchedTool = ALL_REGISTRY_TOOLS.find((t) => t.path === cleanPath);

  let title =
    'SwiftKitHub — Free Tools for Marketers, Sellers & Builders';
  let description =
    '74+ calculators & converters. ROAS, TikTok Shop fees, unit converter, UTM builder, PDF tools & more. No login. No ads. Built for speed.';
  let canonicalUrl = `${SITE_ORIGIN}${isHome ? '/' : cleanPath}`;
  let keywords =
    'SwiftKitHub, Swift Kit Hub, free online calculators no ads, free online calculators no signup, ROAS calculator online free, ROAS calculator online free no ads, ROAS calculator online free no signup, break even ROAS calculator free, break even ROAS calculator online, target ROAS calculator, CPM calculator online free, CPC calculator online free no signup, CTR calculator online, cpm cpc ctr calculator free, meta ads profit calculator online free, facebook ads profit calculator free, facebook ROAS calculator free, meta ads CPA calculator, ecommerce profit calculator online free, ad profit calculator free no ads, TikTok Shop fee calculator 2026, Shopify fee calculator, Etsy fee calculator, Stripe fee calculator';

  const isSpecialNav = cleanPath === '/tools' || cleanPath === '/popular' || cleanPath === '/new';
  const is404 = !isHome && !isSpecialNav && !matchedRoute && !matchedCategory && !matchedTool;

  if (is404) {
    title = '404: Page Not Found | SwiftKitHub';
    description = 'The tool or resource you are looking for does not exist on SwiftKitHub. Explore 74 client-side calculators and utilities.';
    keywords = '404, page not found, swiftkithub, calculators, tools';
  } else if (matchedRoute) {
    title = isHome
      ? 'SwiftKitHub — Free Tools for Marketers, Sellers & Builders'
      : matchedRoute.title;
    description = matchedRoute.metaDescription;
    keywords = `${matchedRoute.targetKeyword}, ${matchedRoute.h1}, SwiftKitHub, Swift Kit Hub, free online, no ads, no signup, free, fast, online calculator, ${matchedRoute.targetKeyword} free, ${matchedRoute.targetKeyword} online, 2026 fee schedule, US UK Canada Australia`;
  } else if (matchedCategory) {
    title = `${matchedCategory.name} — Free Online Suite | SwiftKitHub`;
    description = `${matchedCategory.description} Run ${matchedCategory.tools.length} fast, 100% client-side ${matchedCategory.name.toLowerCase()} in your browser on SwiftKitHub.`;
    keywords = `${matchedCategory.name}, ${matchedCategory.tools.map((t) => t.name).join(', ')}, SwiftKitHub, Swift Kit Hub`;
  } else if (matchedTool) {
    title = `${matchedTool.name} — Free Online Tool (${matchedTool.formula}) | SwiftKitHub`;
    description = `${matchedTool.shortDescription} Formula: ${matchedTool.formula}. 100% client-side execution with zero server uploads on SwiftKitHub.`;
    keywords = `${matchedTool.name}, ${matchedTool.shortTag}, ${matchedTool.categoryName}, SwiftKitHub, Swift Kit Hub, free online tool`;
  }

  // Update <title>
  document.title = title;

  // Helper to upsert meta tags
  const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('name', 'description', description);
  setMeta('name', 'keywords', keywords);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:site_name', 'Swift Kit Hub');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);

  // Set robots meta: noindex for coming soon, 404, or generic scraper traps
  const routeSlug = cleanPath.replace(/^\//, '');
  const isComingSoon = matchedTool ? matchedTool.status !== 'live' : false;
  const isScraperTrap = NOINDEX_SCRAPER_TRAP_SLUGS.has(routeSlug);
  if (isComingSoon || is404) {
    setMeta('name', 'robots', 'noindex, nofollow');
  } else if (isScraperTrap) {
    setMeta('name', 'robots', 'noindex, follow, nocache');
  } else {
    setMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  }

  // Update <link rel="canonical">
  let canonicalEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute('href', canonicalUrl);

  // Build Dynamic JSON-LD Schema Graph for current route
  const schemas: Record<string, unknown>[] = [...buildOrganizationAndWebsiteSchema()];

  if (isHome) {
    schemas.push(buildHomeItemListSchema());
  } else if (matchedCategory) {
    schemas.push(
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: matchedCategory.name,
        description: matchedCategory.description,
        url: canonicalUrl,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: matchedCategory.name, item: canonicalUrl },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `${matchedCategory.name} on SwiftKitHub`,
        numberOfItems: matchedCategory.tools.length,
        itemListElement: matchedCategory.tools.map((t, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: t.name,
          description: t.description,
          url: `${SITE_ORIGIN}${t.path}`,
        })),
      }
    );
  } else if (cleanPath === '/tools') {
    schemas.push(
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Universal Tools Directory — 72 In-Browser Calculators & Utilities',
        description:
          'Comprehensive directory of 72 privacy-first online tools and deterministic calculators across 10 specialized suites. Zero server storage, runs 100% locally in your browser on SwiftKitHub.',
        url: canonicalUrl,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'SwiftKitHub', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'All Tools Directory', item: canonicalUrl },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'SwiftKitHub All 72 Online Tools & Utilities Catalog',
        description:
          'Exhaustive directory of all 72 client-side tools across 10 digital suites on SwiftKitHub.',
        numberOfItems: ALL_REGISTRY_TOOLS.length,
        itemListElement: ALL_REGISTRY_TOOLS.map((t, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: t.name,
          description: t.shortDescription || t.description,
          url: `${SITE_ORIGIN}${t.path}`,
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': ['WebApplication', 'SoftwareApplication'],
        name: matchedRoute?.h1 || 'Universal Tools Directory',
        url: canonicalUrl,
        description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. 100% client-side execution.',
        dateModified: '2026-10-31',
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        areaServed: SERVED_REGIONS,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      }
    );

    if (matchedRoute?.faqs && matchedRoute.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: matchedRoute.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }
  } else {
    const appName = matchedRoute?.h1 || matchedTool?.name || title;
    const isMarketingOrCommerce = matchedTool
      ? matchedTool.categorySlug === 'marketing-advertising-calculators' ||
        matchedTool.categorySlug === 'ecommerce-shopify-calculators'
      : (matchedRoute?.category as string) === 'marketing' || matchedRoute?.category === 'commerce';

    schemas.push(
      {
        '@context': 'https://schema.org',
        '@type': ['WebApplication', 'SoftwareApplication'],
        name: appName,
        alternateName: matchedRoute?.targetKeyword
          ? [matchedRoute.targetKeyword, `${matchedRoute.targetKeyword} SwiftKitHub`]
          : undefined,
        url: canonicalUrl,
        description,
        applicationCategory: isMarketingOrCommerce ? 'BusinessApplication' : 'UtilitiesApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. 100% client-side execution.',
        dateModified: '2026-10-31',
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        areaServed: SERVED_REGIONS,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          ...(matchedTool
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: matchedTool.categoryName,
                  item: `${SITE_ORIGIN}${matchedTool.categoryPath}`,
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: matchedTool.name,
                  item: canonicalUrl,
                },
              ]
            : [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: appName,
                  item: canonicalUrl,
                },
              ]),
        ],
      }
    );

    if (matchedRoute?.faqs && matchedRoute.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: matchedRoute.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }
  }

  let scriptEl = document.getElementById('swiftkithub-dynamic-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'swiftkithub-dynamic-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(schemas);
}
