import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Tag,
  Globe,
  Share2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface UtmLinkBuilderPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const UTM_BUILDER_TAKEAWAYS = [
  'GA4 Default Channel Grouping: Standardizes source and medium parameters (e.g. cpc, paid_social, email) for reliable Google Analytics attribution.',
  'Strict Lowercase Normalization: Eliminates duplicate fragmented campaign rows caused by case discrepancies like "Facebook" vs "facebook".',
  'Client-Side URL Formatting: Generated 100% locally in your browser with zero server logging, redirects, or third-party tracking.',
];

interface PlatformPreset {
  id: string;
  label: string;
  platform: string;
  source: string;
  medium: string;
  defaultCampaign?: string;
  description: string;
}

const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    id: 'google-ads',
    label: 'Google Ads',
    platform: 'Google Ads',
    source: 'google',
    medium: 'cpc',
    defaultCampaign: 'search_intent_2026',
    description: 'Google Search, Shopping & Performance Max',
  },
  {
    id: 'meta-ads',
    label: 'Meta Ads',
    platform: 'Meta / Facebook',
    source: 'facebook',
    medium: 'paid_social',
    defaultCampaign: 'retargeting_catalog',
    description: 'Facebook & Instagram sponsored campaigns',
  },
  {
    id: 'tiktok-ads',
    label: 'TikTok Ads',
    platform: 'TikTok Ads',
    source: 'tiktok',
    medium: 'paid_social',
    defaultCampaign: 'spark_feed_promo',
    description: 'In-feed ads, Spark ads & TopView video campaigns',
  },
  {
    id: 'email',
    label: 'Email Newsletter',
    platform: 'Email / CRM',
    source: 'newsletter',
    medium: 'email',
    defaultCampaign: 'weekly_digest_blast',
    description: 'Klaviyo, Mailchimp & CRM promotional flows',
  },
  {
    id: 'linkedin-ads',
    label: 'LinkedIn Ads',
    platform: 'LinkedIn',
    source: 'linkedin',
    medium: 'paid_social',
    defaultCampaign: 'b2b_lead_gen',
    description: 'Sponsored content & InMail campaigns',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    platform: 'YouTube',
    source: 'youtube',
    medium: 'video',
    defaultCampaign: 'channel_description',
    description: 'Video descriptions, pinned comments & cards',
  },
  {
    id: 'x-twitter',
    label: 'X / Twitter',
    platform: 'X (Twitter)',
    source: 'twitter',
    medium: 'paid_social',
    defaultCampaign: 'brand_announcement',
    description: 'Promoted posts & profile bio links',
  },
];

function sanitizeUtm(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^\w\-_.~]/g, '');
}

export const UtmLinkBuilderPage: React.FC<UtmLinkBuilderPageProps> = ({ route }) => {
  const [websiteUrl, setWebsiteUrl] = useState<string>('https://swiftkithub.com');
  const [utmSource, setUtmSource] = useState<string>('google');
  const [utmMedium, setUtmMedium] = useState<string>('cpc');
  const [utmCampaign, setUtmCampaign] = useState<string>('summer_launch');
  const [utmTerm, setUtmTerm] = useState<string>('');
  const [utmContent, setUtmContent] = useState<string>('banner_hero');
  const [autoSanitize, setAutoSanitize] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string>('google-ads');

  const fullUrl = useMemo(() => {
    let base = websiteUrl.trim();
    if (!base) return '';
    if (!/^https?:\/\//i.test(base)) {
      base = 'https://' + base;
    }

    try {
      const url = new URL(base);
      const cleanVal = (v: string) => (autoSanitize ? sanitizeUtm(v) : v.trim());

      const src = cleanVal(utmSource);
      const med = cleanVal(utmMedium);
      const cmp = cleanVal(utmCampaign);
      const trm = cleanVal(utmTerm);
      const cnt = cleanVal(utmContent);

      if (src) url.searchParams.set('utm_source', src);
      if (med) url.searchParams.set('utm_medium', med);
      if (cmp) url.searchParams.set('utm_campaign', cmp);
      if (trm) url.searchParams.set('utm_term', trm);
      if (cnt) url.searchParams.set('utm_content', cnt);

      return url.toString();
    } catch {
      return '';
    }
  }, [websiteUrl, utmSource, utmMedium, utmCampaign, utmTerm, utmContent, autoSanitize]);

  const queryStringOnly = useMemo(() => {
    if (!fullUrl) return '';
    try {
      const url = new URL(fullUrl);
      return url.search;
    } catch {
      return '';
    }
  }, [fullUrl]);

  const copyToClipboard = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApplyPreset = (p: PlatformPreset) => {
    setActivePreset(p.id);
    setUtmSource(p.source);
    setUtmMedium(p.medium);
    if (!utmCampaign.trim() && p.defaultCampaign) {
      setUtmCampaign(p.defaultCampaign);
    }
  };

  const handleReset = () => {
    handleApplyPreset(PLATFORM_PRESETS[0]);
    setWebsiteUrl('https://swiftkithub.com');
    setUtmCampaign('summer_launch');
    setUtmTerm('');
    setUtmContent('banner_hero');
  };

  // Sticky HUD for Mobile
  const stickyHud = (
    <div className="lg:hidden sticky top-[var(--header-offset,56px)] z-40 w-full bg-white/95 text-slate-900 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all duration-300">
      <div className="max-w-[1280px] mx-auto px-4 h-[58px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link2 className="w-4 h-4 text-amber-600 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block leading-none mb-0.5">
              Tracking Link
            </span>
            <span className="text-xs font-semibold font-mono text-slate-900 truncate block max-w-[210px] sm:max-w-xs">
              {fullUrl || 'Enter URL below...'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => copyToClipboard(fullUrl, 'hud')}
            disabled={!fullUrl}
            className="h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-sans text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 border border-amber-500 shadow-2xs cursor-pointer"
          >
            {copiedKey === 'hud' ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'hud' ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Preset Row: Platform Presets (Google Ads, Meta Ads, TikTok Ads, Email, LinkedIn)
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-400 shrink-0 hidden md:inline mr-1">
          Platform Presets:
        </span>
        {PLATFORM_PRESETS.map((p) => {
          const isSelected = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap active:scale-95 ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 font-bold border border-amber-500 shadow-2xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 shadow-2xs'
              }`}
            >
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-slate-50 border border-slate-200 text-slate-700 text-xs font-sans font-semibold shrink-0">
        <span className="text-slate-400 text-[10px] uppercase tracking-wider">Channel:</span>
        <span className="font-bold text-amber-950 bg-amber-100/80 px-2 py-0.5 rounded-full text-[10px]">
          {PLATFORM_PRESETS.find((p) => p.id === activePreset)?.platform || 'Custom'}
        </span>
      </div>
    </div>
  );

  // Inputs Panel: Clean Light Mode Friendly Styling
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between text-left">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
          <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-slate-500">
            1 · Target URL &amp; Campaign Parameters
          </span>
          <label className="text-xs text-slate-600 font-sans flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoSanitize}
              onChange={(e) => setAutoSanitize(e.target.checked)}
              className="rounded border-slate-300 text-amber-500 focus:ring-amber-400 cursor-pointer"
            />
            <span className="font-medium text-slate-700">Auto-Sanitize Lowercase</span>
          </label>
        </div>

        {/* Website Target URL */}
        <div>
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5 font-sans">
            Website Target URL <span className="text-amber-600">*</span>
          </label>
          <input
            type="text"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://yourbrand.com/landing-page"
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-900 font-mono text-xs sm:text-sm transition-all shadow-2xs"
          />
        </div>

        {/* Campaign Source & Medium */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-sans">
                Campaign Source (<code className="text-amber-700 font-mono">utm_source</code>) <span className="text-amber-600">*</span>
              </label>
            </div>
            <input
              type="text"
              value={utmSource}
              onChange={(e) => setUtmSource(e.target.value)}
              placeholder="google, facebook, newsletter, linkedin"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-900 font-mono text-xs sm:text-sm transition-all shadow-2xs"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">Referrer platform (e.g. google, facebook, tiktok, newsletter)</span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-sans">
                Campaign Medium (<code className="text-amber-700 font-mono">utm_medium</code>) <span className="text-amber-600">*</span>
              </label>
            </div>
            <input
              type="text"
              value={utmMedium}
              onChange={(e) => setUtmMedium(e.target.value)}
              placeholder="cpc, paid_social, email, video"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-900 font-mono text-xs sm:text-sm transition-all shadow-2xs"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">Marketing medium (e.g. cpc, paid_social, email, banner)</span>
          </div>
        </div>

        {/* Campaign Name */}
        <div>
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5 font-sans">
            Campaign Name (<code className="text-amber-700 font-mono">utm_campaign</code>) <span className="text-amber-600">*</span>
          </label>
          <input
            type="text"
            value={utmCampaign}
            onChange={(e) => setUtmCampaign(e.target.value)}
            placeholder="summer_sale_2026, retargeting_q2"
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-900 font-mono text-xs sm:text-sm transition-all shadow-2xs"
          />
          <span className="text-[11px] text-slate-400 mt-1 block">Product launch, promo code, or seasonal theme</span>
        </div>

        {/* Optional Term & Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div>
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-1.5 font-sans">
              Campaign Term (<code className="text-slate-500 font-mono">utm_term</code>) <span className="text-slate-400 text-[10px]">Optional</span>
            </label>
            <input
              type="text"
              value={utmTerm}
              onChange={(e) => setUtmTerm(e.target.value)}
              placeholder="running+shoes, keyword"
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-800 font-mono text-xs transition-all shadow-2xs"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">Paid search target keyword identifier</span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-1.5 font-sans">
              Campaign Content (<code className="text-slate-500 font-mono">utm_content</code>) <span className="text-slate-400 text-[10px]">Optional</span>
            </label>
            <input
              type="text"
              value={utmContent}
              onChange={(e) => setUtmContent(e.target.value)}
              placeholder="hero_banner, video_cta, logolink"
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-800 font-mono text-xs transition-all shadow-2xs"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">A/B creative test variant or placement link</span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between font-sans text-[11px] text-slate-500">
        <span>Standard: <strong className="text-slate-800 font-semibold">GA4 Default Channel Grouping</strong></span>
        <span>Engine: <strong className="text-emerald-700 font-semibold">100% Client-Side Private</strong></span>
      </div>
    </div>
  );

  // Result Panel: Clean Light Mode Friendly Styling
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between text-left space-y-4">
      <div className="space-y-4">
        <div className="border-b border-slate-200/80 pb-3 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-sans">
            Generated Tracking URL
          </span>
          <button
            type="button"
            onClick={() => copyToClipboard(fullUrl, 'res')}
            disabled={!fullUrl}
            className="text-xs text-amber-700 hover:text-amber-900 font-sans font-bold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            {copiedKey === 'res' ? <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'res' ? 'Copied Full URL' : 'Copy Full URL'}</span>
          </button>
        </div>

        {/* Clean Light Result Card */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-sans text-amber-800 font-bold tracking-wider flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-amber-600" />
              GA4 Ready Tracking Link
            </span>
            {fullUrl && (
              <a
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 font-sans font-semibold transition-colors"
              >
                Test Link <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <div className="p-3.5 rounded-lg bg-white border border-slate-300 font-mono text-xs sm:text-sm text-slate-900 break-all select-all leading-relaxed shadow-3xs">
            {fullUrl || <span className="text-slate-400 italic">Enter a destination URL to generate link</span>}
          </div>
        </div>

        {/* Action Buttons: Copy Full URL + Copy Query String Only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => copyToClipboard(fullUrl, 'full')}
            disabled={!fullUrl}
            className="bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-sans font-bold text-xs py-2.5 px-3 rounded-xl shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 border border-amber-500"
          >
            {copiedKey === 'full' ? <Check size={14} className="stroke-[3]" /> : <Copy size={14} />}
            <span>{copiedKey === 'full' ? 'Link Copied!' : 'Copy Full URL'}</span>
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard(queryStringOnly, 'params')}
            disabled={!queryStringOnly}
            className="bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-200 font-sans font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-2xs"
            title="Copy query string only (?utm_source=...)"
          >
            {copiedKey === 'params' ? <Check size={14} className="text-emerald-600 stroke-[3]" /> : <Copy size={14} />}
            <span>{copiedKey === 'params' ? 'Parameters Copied!' : 'Copy Query Suffix Only'}</span>
          </button>
        </div>

        {/* Parameter Breakdown Cards */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-sans font-bold text-slate-500 block uppercase tracking-wide">
            Parameter Breakdown
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-sans text-xs">
            <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <span className="text-[10px] font-bold uppercase text-amber-800 block">Source</span>
              <span className="font-bold text-amber-950 truncate block">{utmSource || '—'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200/80">
              <span className="text-[10px] font-bold uppercase text-blue-800 block">Medium</span>
              <span className="font-bold text-blue-950 truncate block">{utmMedium || '—'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">Campaign</span>
              <span className="font-bold text-emerald-950 truncate block">{utmCampaign || '—'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/80">
              <span className="text-[10px] font-bold uppercase text-purple-800 block">Content</span>
              <span className="font-bold text-purple-950 truncate block">{utmContent || '—'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 font-sans">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Pure client-side formatting. No links or parameters are logged or sent to any remote server.</span>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Marketing Attribution"
      onReset={handleReset}
      onShare={() => copyToClipboard(typeof window !== 'undefined' ? window.location.href : '', 'share')}
      copiedLink={copiedKey === 'share'}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="UTM Parameter Builder Guide — Attribution & GA4 Best Practices"
          takeaways={UTM_BUILDER_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed text-left">
            <p>
              Urchin Tracking Module (UTM) parameters are query parameters appended to URLs to identify the marketing campaign, channel source, and creative content driving web visitors. Accurate UTM tags ensure Google Analytics 4 (GA4) correctly maps traffic to its default channel groupings.
            </p>

            <h4 className="font-bold text-slate-900 text-sm pt-2">
              The 5 Core UTM Parameters
            </h4>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
              <li>
                <strong className="text-slate-900">utm_source:</strong> The referrer or platform sending traffic (e.g. <code>google</code>, <code>facebook</code>, <code>tiktok</code>, <code>newsletter</code>).
              </li>
              <li>
                <strong className="text-slate-900">utm_medium:</strong> The marketing activity channel (e.g. <code>cpc</code>, <code>paid_social</code>, <code>email</code>, <code>organic_social</code>).
              </li>
              <li>
                <strong className="text-slate-900">utm_campaign:</strong> The specific promotion, product line, or seasonal sale (e.g. <code>summer_drop</code>, <code>retargeting_q2</code>).
              </li>
              <li>
                <strong className="text-slate-900">utm_term:</strong> The paid search keyword or audience identifier targeted.
              </li>
              <li>
                <strong className="text-slate-900">utm_content:</strong> Distinguishes individual ad creative variants, button placements, or links within the same creative.
              </li>
            </ul>

            <h4 className="font-bold text-slate-900 text-sm pt-2">
              Attribution Golden Rules
            </h4>
            <p>
              Always maintain consistent lowercase syntax to prevent fragmented reporting where &quot;Facebook&quot; and &quot;facebook&quot; appear on separate rows. Use hyphens or underscores instead of spaces, and never embed personally identifiable information (PII) like customer email addresses in UTM parameters.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} />}
    />
  );
};

export default UtmLinkBuilderPage;
