import { ALL_ROUTES as JS_ALL_ROUTES } from './routesData.js';

export interface RouteFAQ {
  question: string;
  answer: string;
}

export interface RouteWorkedExample {
  sellingPrice: number;
  cogs: number;
  shipping: number;
  platformFeeLabel: string;
  platformFeeAmount: number;
  adSpend: number;
  grossProfitBeforeAds: number;
  breakEvenRoas: number;
  netProfit: number;
  netMargin: number;
  narrativeSteps: Array<{ step: string; math: string; explanation: string }>;
}

export interface RouteDefinition {
  slug: string;
  path: string;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  targetKeyword: string;
  badge: string;
  category: 'core' | 'platform' | 'guide' | 'legal' | 'commerce' | 'marketing' | 'dev' | 'pdf' | 'seo' | 'social' | 'calc' | 'text' | 'converter' | string;
  shortTitle?: string;
  platformKey?: string;
  defaultInputs?: {
    price?: number;
    shippingCharged?: number;
    discount?: number;
    cogs?: number;
    shippingCost?: number;
    referralFeePercent?: number;
    listingFeeFixed?: number;
    processingFeePercent?: number;
    processingFeeFixed?: number;
    affiliatePercent?: number;
    offsiteAdsPercent?: number;
    surchargePercent?: number;
    adSpendCpa?: number;
    refundRatePercent?: number;
  };
  workedExample?: RouteWorkedExample;
  feeScheduleTable?: Array<{ feeType: string; __RATE2026_KEY__: string; condition: string }>;
  tacticsList?: Array<{ title: string; metricImpact: string; description: string }>;
  faqs: RouteFAQ[];
}

export const ALL_ROUTES = JS_ALL_ROUTES as RouteDefinition[];
