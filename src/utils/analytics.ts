/**
 * Analytics instrumentation wrapper
 * Supports Google Analytics 4 (GA4), Microsoft Clarity, and Cloudflare Web Analytics
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    clarity?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

export interface AnalyticsEventParams {
  tool_slug?: string;
  currency?: string;
  net_margin_pct?: number;
  preset_name?: string;
  field_name?: string;
  custom_value?: number | string;
  share_type?: 'url' | 'summary' | 'pdf';
  offer_type?: string;
  price_shown?: string;
  [key: string]: any;
}

export function trackEvent(eventName: string, params: AnalyticsEventParams = {}): void {
  // 1. Google Analytics 4 (GA4)
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  // 2. Microsoft Clarity
  if (typeof window !== 'undefined' && typeof window.clarity === 'function') {
    window.clarity('event', eventName);
    if (params.tool_slug) {
      window.clarity('set', 'calculator_slug', params.tool_slug);
    }
  }

  // Log in dev environment for verification
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
    console.debug(`[Analytics Event] ${eventName}:`, params);
  }
}

// Debounce helper for input tracking
export function createDebouncedTracker(delayMs: number = 1000) {
  let timer: any = null;
  return (eventName: string, params: AnalyticsEventParams) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      trackEvent(eventName, params);
    }, delayMs);
  };
}

export const debouncedTrackCalculation = createDebouncedTracker(1000);
