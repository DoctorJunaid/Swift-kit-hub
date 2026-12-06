// src/utils/seoSchema.ts
// Dynamic Client-Side & Knowledge-Graph SEO Manager for SwiftKitHub
// Handles brand word-breakdowns, phonetic/spelling variations, regional merchant intent,
// and direct-URL tool schema injection across all 74 tools and 10 category suites.

import { ALL_ROUTES, RouteDefinition } from '../config/routesData';
import { CATEGORIES } from '../config/categories';
import { ALL_REGISTRY_TOOLS } from '../lib/tools-registry';
import { INDEXABLE_KEEP_SLUGS, INDEXABLE_CATEGORY_SLUGS } from '../config/indexableSlugs';
import { OFFICIAL_SOURCES } from '../config/officialSources';

function toIsoDate(verifiedDate?: string, fallback = '2026-12-04'): string {
  if (!verifiedDate) return fallback;
  const parsed = new Date(`${verifiedDate} UTC`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString().split('T')[0];
}

export { INDEXABLE_KEEP_SLUGS, INDEXABLE_CATEGORY_SLUGS };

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
        url: `${SITE_ORIGIN}/logo.png`,
        width: 512,
        height: 512,
      },
      description:
        'SwiftKitHub is a privacy-first, client-side e-commerce seller fee, import tariff, margin, and payout ledger platform covering Etsy, Shopify, TikTok Shop, Amazon FBA, Stripe, PayPal, US CBP Section 321 De Minimis tariffs, EU IOSS parcel duties, Break-Even ROAS, and CSV payout reconciliation.',
      areaServed: SERVED_REGIONS,
      knowsAbout: [
        'E-Commerce Seller Fees',
        'US CBP Section 321 De Minimis Tariffs',
        'EU IOSS & Low-Value Parcel Customs Duties',
        'Merchant of Record Pricing',
        'Shopify, Etsy, TikTok Shop & Amazon FBA Fees',
        'Stripe & PayPal Payment Processing Fees',
        'Break-Even ROAS & Unit Economics',
        'Marketplace Payout CSV Reconciliation',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: 'SwiftKitHub',
      alternateName: BRAND_ALTERNATE_NAMES,
      publisher: {
        '@id': `${SITE_ORIGIN}/#organization`,
      },
      inLanguage: 'en-US',
    },
  ];
}

export function buildHomeItemListSchema() {
  const sellerTools = ALL_REGISTRY_TOOLS.filter(
    (t) =>
      t.status === 'live' &&
      INDEXABLE_KEEP_SLUGS.has(t.slug) &&
      t.slug !== '' &&
      t.categorySlug !== 'legal'
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'SwiftKitHub 2026 Seller Fee, Tariff & Payout Calculators',
    description:
      'Direct canonical links to SwiftKitHub 2026 e-commerce seller fee, US/EU import tariff, margin, and CSV payout auditing calculators.',
    numberOfItems: sellerTools.length,
    itemListElement: sellerTools.map((tool, index) => ({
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

  let title = 'SwiftKitHub — 2026 Seller Fee, Tariff & Payout Calculators';
  let description =
    'Compare 2026 Etsy, Shopify, TikTok Shop, Amazon FBA, Stripe, and PayPal fees plus US $800 De Minimis and EU IOSS tariffs. 100% client-side in-browser.';
  let canonicalUrl = `${SITE_ORIGIN}${isHome ? '/' : cleanPath}`;
  let keywords =
    '2026 Etsy fee calculator, Shopify fee calculator, TikTok Shop fee calculator, US CBP De Minimis 800 tariff calculator, EU IOSS parcel duty calculator, Amazon FBA fee calculator, Stripe fee calculator, PayPal merchant fee calculator, payout statement CSV auditor, SwiftKitHub';

  const isSpecialNav = cleanPath === '/tools' || cleanPath === '/popular' || cleanPath === '/new';
  const is404 = !isHome && !isSpecialNav && !matchedRoute && !matchedCategory && !matchedTool;

  if (is404) {
    title = '404: Page Not Found | SwiftKitHub';
    description = 'The tool or resource you are looking for does not exist on SwiftKitHub. Explore 74 client-side calculators and utilities.';
    keywords = '404, page not found, swiftkithub, calculators, tools';
  } else if (matchedRoute) {
    title = matchedRoute.title;
    description = matchedRoute.metaDescription;
    keywords = `${matchedRoute.targetKeyword}, ${matchedRoute.h1}, SwiftKitHub, 2026 seller fee calculator`;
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

  // Set robots meta: noindex for coming soon, 404, or non-keep Phase 1 routes/categories
  const routeSlug = cleanPath.replace(/^\//, '');
  const isComingSoon = matchedTool ? matchedTool.status !== 'live' : false;
  const isIndexable = isHome
    ? true
    : matchedCategory
    ? INDEXABLE_CATEGORY_SLUGS.has(matchedCategory.slug)
    : INDEXABLE_KEEP_SLUGS.has(routeSlug);
  if (isComingSoon || is404) {
    setMeta('name', 'robots', 'noindex, nofollow');
  } else if (!isIndexable) {
    setMeta('name', 'robots', 'noindex, follow');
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

    if (INDEXABLE_KEEP_SLUGS.has(routeSlug) && !isComingSoon && !is404) {
      schemas.push({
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
        dateModified: toIsoDate(OFFICIAL_SOURCES[routeSlug]?.verifiedDate, '2026-12-04'),
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        areaServed: SERVED_REGIONS,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      });
    }

    schemas.push(
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: matchedTool?.name || matchedRoute?.shortTitle || appName,
            item: canonicalUrl,
          },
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
