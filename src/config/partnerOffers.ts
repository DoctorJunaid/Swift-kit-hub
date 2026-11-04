export interface PartnerOffer {
  id: string;
  name: string;
  category: 'attribution' | 'mor' | 'freight' | 'vat' | 'ad-spend';
  headline: string;
  description: string;
  ctaText: string;
  badge: string;
  targetUrl: string;
  logoInitial: string;
  accentColor: string;
}

export interface PartnerConfig {
  enabled: boolean;
  offers: Record<string, PartnerOffer>;
}

// Global monetization registry with master killswitch
// Default to false until official affiliate partner links or sponsorship agreements are populated
export const PARTNER_CONFIG: PartnerConfig = {
  enabled: false,
  offers: {
    'roas-attribution': {
      id: 'triple-whale',
      name: 'Triple Whale',
      category: 'attribution',
      headline: 'Automate 1st-Party Pixel Attribution & Real-Time Blended MER',
      description: 'Track server-side Meta, TikTok, and Google Ads conversions with 0% attribution loss. Sync true order POAS across all Shopify storefronts.',
      ctaText: 'Explore Triple Whale',
      badge: 'Certified Attribution Partner',
      targetUrl: 'https://www.triplewhale.com',
      logoInitial: 'TW',
      accentColor: 'indigo',
    },
    'merchant-of-record': {
      id: 'polar-sh',
      name: 'Polar.sh',
      category: 'mor',
      headline: 'Developer-First Merchant of Record: 4.0% + $0.40 Flat',
      description: 'Sell digital software and SaaS globally without handling global VAT, sales tax, or local invoicing compliance. Zero setup fees.',
      ctaText: 'Visit Polar.sh',
      badge: 'Recommended MoR',
      targetUrl: 'https://polar.sh',
      logoInitial: 'P',
      accentColor: 'blue',
    },
    'freight-fulfillment': {
      id: 'shipbob',
      name: 'ShipBob Omnichannel Fulfillment',
      category: 'freight',
      headline: '2-Day Shipping & Automated US Customs Clearance',
      description: 'Distribute inventory across 50+ US, UK, and European fulfillment hubs to bypass Section 301 container congestion and lower last-mile delivery costs.',
      ctaText: 'Get Freight Quote',
      badge: 'Logistics Partner',
      targetUrl: 'https://www.shipbob.com',
      logoInitial: 'SB',
      accentColor: 'amber',
    },
    'vat-accounting': {
      id: 'osome-vat',
      name: 'Osome UK',
      category: 'vat',
      headline: 'Automated UK HMRC VAT Filing for TikTok Shop Sellers',
      description: 'Reconcile 20% output VAT, FBT warehouse deductions, and TikTok referral commission invoices into Making Tax Digital (MTD) compliant returns.',
      ctaText: 'Automate UK VAT',
      badge: 'HMRC Recognized Partner',
      targetUrl: 'https://osome.com/uk/',
      logoInitial: 'O',
      accentColor: 'emerald',
    },
  },
};

/**
 * Helper to retrieve an offer for a given tool slug or vertical
 */
export function getPartnerOfferForSlug(slug: string): PartnerOffer | null {
  if (!PARTNER_CONFIG.enabled) return null;

  if (slug.includes('roas') || slug.includes('ad-spend') || slug.includes('cpa') || slug.includes('poas')) {
    return PARTNER_CONFIG.offers['roas-attribution'] || null;
  }
  if (slug.includes('payout') || slug.includes('lemon') || slug.includes('polar') || slug.includes('fee')) {
    return PARTNER_CONFIG.offers['merchant-of-record'] || null;
  }
  if (slug.includes('tariff') || slug.includes('shipping') || slug.includes('dropshipping') || slug.includes('freight')) {
    return PARTNER_CONFIG.offers['freight-fulfillment'] || null;
  }
  if (slug.includes('uk-vat') || slug.includes('vat') || slug.includes('tax')) {
    return PARTNER_CONFIG.offers['vat-accounting'] || null;
  }

  return null;
}
