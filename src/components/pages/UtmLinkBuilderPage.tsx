import React, { useState, useMemo, useEffect } from 'react';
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
  Globe,
  Share2,
  RotateCcw,
  Sparkles,
  Layers,
  FileSpreadsheet,
  Download,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

export interface UtmLinkBuilderPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
  initialPreset?: {
    baseUrl?: string;
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
    forceLowercase?: boolean;
  };
}

const UTM_BUILDER_TAKEAWAYS = [
  'GA4 Default Channel Grouping: Standardizes source and medium parameters (e.g. cpc, paid_social, email) for reliable Google Analytics attribution.',
  'Strict Lowercase Normalization: Eliminates duplicate fragmented campaign rows caused by case discrepancies like "Facebook" vs "facebook".',
  'Bulk Spreadsheet Mode: Generates up to 100 tracking links simultaneously with instant CSV export and one-click clipboard copying.',
  'Dynamic 2026 Platform Tokens: Instant presets for Google Ads ValueTrack, Meta Ad tags, TikTok dynamic macros, and Google Business Profile.',
];

interface PlatformPreset {
  id: string;
  label: string;
  platform: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
  description: string;
}

const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    id: 'google-ads',
    label: 'Google Ads (ValueTrack)',
    platform: 'Google Ads',
    source: 'google',
    medium: 'cpc',
    campaign: '{campaignid}',
    term: '{keyword}',
    content: '{creative}',
    description: 'Dynamic Google Ads ValueTrack macros for Search, PMax & Shopping',
  },
  {
    id: 'meta-ads',
    label: 'Meta / Facebook Ads',
    platform: 'Meta / Facebook',
    source: '{{site_source_name}}',
    medium: 'paid_social',
    campaign: '{{campaign.name}}',
    term: '{{adset.name}}',
    content: '{{ad.name}}',
    description: 'Dynamic Meta tags auto-populated at campaign launch',
  },
  {
    id: 'tiktok-ads',
    label: 'TikTok Ads Macros',
    platform: 'TikTok Ads',
    source: 'tiktok',
    medium: 'paid_social',
    campaign: '__CAMPAIGN_NAME__',
    term: '__AID_NAME__',
    content: '__CID_NAME__',
    description: 'TikTok Ads dynamic macro parameters for in-feed & spark ads',
  },
  {
    id: 'gmb-local',
    label: 'Google Business Profile (GMB)',
    platform: 'Local SEO / GMB',
    source: 'google',
    medium: 'organic',
    campaign: 'gbp_listing',
    term: '',
    content: 'website_button',
    description: 'Local Google Maps, knowledge card & website button tracking',
  },
  {
    id: 'email',
    label: 'Email Newsletter',
    platform: 'Email / CRM',
    source: 'newsletter',
    medium: 'email',
    campaign: 'weekly_digest',
    term: '',
    content: 'header_cta',
    description: 'Klaviyo, Beehiiv, Substack & Mailchimp email blasts',
  },
  {
    id: 'linkedin-ads',
    label: 'LinkedIn Ads',
    platform: 'LinkedIn',
    source: 'linkedin',
    medium: 'paid_social',
    campaign: 'b2b_lead_gen',
    term: 'job_title_target',
    content: 'sponsored_carousel',
    description: 'LinkedIn sponsored updates & message ads',
  },
];

interface BulkRow {
  id: string;
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
}

function sanitizeUtm(val: string): string {
  // If it's a dynamic macro like {{site_source_name}} or {campaignid} or __CAMPAIGN_NAME__, preserve it
  if (/^(\{\{|\{).*(\}\}|\})$/.test(val) || /^__.*__$/.test(val)) {
    return val.trim();
  }
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^\w\-_.~]/g, '');
}

export function detectGa4ChannelGroup(source: string, medium: string): { group: string; color: string; desc: string } {
  const s = source.toLowerCase().trim();
  const m = medium.toLowerCase().trim();

  if (!s && !m) {
    return { group: 'Direct / Unset', color: 'bg-slate-100 text-slate-700 border-slate-300', desc: 'Direct navigation or missing UTM parameters' };
  }
  if (m === 'cpc' || m === 'ppc' || m === 'paidsearch') {
    return { group: 'Paid Search', color: 'bg-emerald-100 text-emerald-800 border-emerald-300', desc: 'Correctly maps to GA4 Paid Search' };
  }
  if (
    ['paid_social', 'paidsocial', 'paid-social'].includes(m) ||
    (['facebook', 'meta', 'instagram', 'tiktok', 'linkedin', 'twitter', 'x', 'pinterest', 'reddit'].some((p) => s.includes(p)) &&
      ['cpc', 'paid', 'ads', 'sponsored'].includes(m))
  ) {
    return { group: 'Paid Social', color: 'bg-blue-100 text-blue-800 border-blue-300', desc: 'Correctly maps to GA4 Paid Social' };
  }
  if (m === 'email' || m === 'newsletter' || s.includes('email') || s.includes('newsletter') || s.includes('klaviyo') || s.includes('mailchimp')) {
    return { group: 'Email', color: 'bg-amber-100 text-amber-800 border-amber-300', desc: 'Correctly maps to GA4 Email Channel' };
  }
  if (
    ['social', 'social-network', 'organic_social', 'organicsocial'].includes(m) ||
    ['facebook', 'instagram', 'tiktok', 'linkedin', 'twitter', 'x', 'youtube', 'pinterest'].some((p) => s.includes(p))
  ) {
    return { group: 'Organic Social', color: 'bg-purple-100 text-purple-800 border-purple-300', desc: 'Correctly maps to GA4 Organic Social' };
  }
  if (m === 'affiliate' || m === 'affiliates' || m === 'partner') {
    return { group: 'Affiliates', color: 'bg-cyan-100 text-cyan-800 border-cyan-300', desc: 'Correctly maps to GA4 Affiliates' };
  }
  if (m === 'referral') {
    return { group: 'Referral', color: 'bg-indigo-100 text-indigo-800 border-indigo-300', desc: 'Correctly maps to GA4 Referral' };
  }
  if (m === 'organic') {
    return { group: 'Organic Search', color: 'bg-teal-100 text-teal-800 border-teal-300', desc: 'Correctly maps to GA4 Organic Search' };
  }
  return { group: 'Unassigned', color: 'bg-rose-100 text-rose-800 border-rose-300', desc: 'Warning: Medium does not match GA4 standard rules and will appear as Unassigned' };
}

export const UtmLinkBuilderPage: React.FC<UtmLinkBuilderPageProps> = ({ route, initialPreset }) => {
  const [mode, setMode] = useState<'single' | 'bulk'>('single');

  // Single Mode State
  const [websiteUrl, setWebsiteUrl] = useState<string>(initialPreset?.baseUrl || 'https://swiftkithub.com');
  const [utmSource, setUtmSource] = useState<string>(initialPreset?.source || 'google');
  const [utmMedium, setUtmMedium] = useState<string>(initialPreset?.medium || 'cpc');
  const [utmCampaign, setUtmCampaign] = useState<string>(initialPreset?.campaign || '{campaignid}');
  const [utmTerm, setUtmTerm] = useState<string>(initialPreset?.term || '{keyword}');
  const [utmContent, setUtmContent] = useState<string>(initialPreset?.content || '{creative}');
  const [autoSanitize, setAutoSanitize] = useState<boolean>(initialPreset?.forceLowercase ?? true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string>('google-ads');

  // Bulk Mode State
  const [bulkRows, setBulkRows] = useState<BulkRow[]>([
    { id: '1', baseUrl: 'https://swiftkithub.com', source: 'google', medium: 'cpc', campaign: 'brand_search_2026', term: 'swiftkithub', content: 'headline_1' },
    { id: '2', baseUrl: 'https://swiftkithub.com', source: 'facebook', medium: 'paid_social', campaign: 'summer_drop', term: 'broad_audience', content: 'video_ugc_01' },
    { id: '3', baseUrl: 'https://swiftkithub.com', source: 'newsletter', medium: 'email', campaign: 'weekly_recap', term: '', content: 'footer_link' },
  ]);

  // Read URL query params on initial mount for shareable permalinks
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const u = params.get('url');
    const s = params.get('utm_source');
    const m = params.get('utm_medium');
    const c = params.get('utm_campaign');
    const t = params.get('utm_term');
    const ct = params.get('utm_content');

    if (u) setWebsiteUrl(u);
    if (s) setUtmSource(s);
    if (m) setUtmMedium(m);
    if (c) setUtmCampaign(c);
    if (t) setUtmTerm(t);
    if (ct) setUtmContent(ct);
  }, []);

  // Sync state to URL search parameters for stateless permalinks
  useEffect(() => {
    if (typeof window === 'undefined' || mode !== 'single') return;
    const params = new URLSearchParams();
    if (websiteUrl && websiteUrl !== 'https://swiftkithub.com') params.set('url', websiteUrl);
    if (utmSource) params.set('utm_source', utmSource);
    if (utmMedium) params.set('utm_medium', utmMedium);
    if (utmCampaign) params.set('utm_campaign', utmCampaign);
    if (utmTerm) params.set('utm_term', utmTerm);
    if (utmContent) params.set('utm_content', utmContent);

    const query = params.toString();
    const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [websiteUrl, utmSource, utmMedium, utmCampaign, utmTerm, utmContent, mode]);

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

  const channelGroup = useMemo(() => {
    return detectGa4ChannelGroup(utmSource, utmMedium);
  }, [utmSource, utmMedium]);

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
    setUtmCampaign(p.campaign);
    if (p.term !== undefined) setUtmTerm(p.term);
    if (p.content !== undefined) setUtmContent(p.content);
  };

  const handleReset = () => {
    handleApplyPreset(PLATFORM_PRESETS[0]);
    setWebsiteUrl('https://swiftkithub.com');
  };

  // Bulk mode helpers
  const handleAddBulkRow = () => {
    setBulkRows((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        baseUrl: 'https://swiftkithub.com',
        source: 'google',
        medium: 'cpc',
        campaign: 'campaign_' + (prev.length + 1),
        term: '',
        content: '',
      },
    ]);
  };

  const handleRemoveBulkRow = (id: string) => {
    setBulkRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleUpdateBulkRow = (id: string, field: keyof BulkRow, value: string) => {
    setBulkRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const bulkGeneratedUrls = useMemo(() => {
    return bulkRows.map((row) => {
      let base = row.baseUrl.trim();
      if (!base) return '';
      if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
      try {
        const u = new URL(base);
        const cleanVal = (v: string) => (autoSanitize ? sanitizeUtm(v) : v.trim());
        if (row.source) u.searchParams.set('utm_source', cleanVal(row.source));
        if (row.medium) u.searchParams.set('utm_medium', cleanVal(row.medium));
        if (row.campaign) u.searchParams.set('utm_campaign', cleanVal(row.campaign));
        if (row.term) u.searchParams.set('utm_term', cleanVal(row.term));
        if (row.content) u.searchParams.set('utm_content', cleanVal(row.content));
        return u.toString();
      } catch {
        return '';
      }
    });
  }, [bulkRows, autoSanitize]);

  const handleCopyAllBulk = () => {
    const text = bulkGeneratedUrls.filter(Boolean).join('\n');
    copyToClipboard(text, 'bulk-copy-all');
  };

  const handleExportCsv = () => {
    const headers = 'Base URL,Source,Medium,Campaign,Term,Content,Final Tracking URL\n';
    const lines = bulkRows.map((r, i) => {
      const escaped = (v: string) => `"${(v || '').replace(/"/g, '""')}"`;
      return [
        escaped(r.baseUrl),
        escaped(r.source),
        escaped(r.medium),
        escaped(r.campaign),
        escaped(r.term),
        escaped(r.content),
        escaped(bulkGeneratedUrls[i] || ''),
      ].join(',');
    });
    const blob = new Blob([headers + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'swiftkithub_utm_campaigns.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  // Preset Row: Platform Presets
  const presetRow = (
    <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
      {/* Mode Switcher */}
      <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => setMode('single')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            mode === 'single'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Single Campaign
        </button>
        <button
          type="button"
          onClick={() => setMode('bulk')}
          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            mode === 'bulk'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" />
          Bulk CSV Mode
        </button>
      </div>

      {mode === 'single' ? (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
          <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-400 shrink-0 hidden md:inline mr-1">
            Presets:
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
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddBulkRow}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Row
          </button>
          <button
            type="button"
            onClick={handleCopyAllBulk}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-amber-400 border border-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-500 transition-all cursor-pointer"
          >
            {copiedKey === 'bulk-copy-all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedKey === 'bulk-copy-all' ? 'Copied All' : 'Copy All URLs'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      )}
    </div>
  );

  // Inputs Panel for Single Mode
  const singleInputsPanel = (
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
            <span className="font-medium text-slate-700">Force lowercase &amp; underscore spaces</span>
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
              placeholder="hero_cta, banner_variant_b"
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15 text-slate-800 font-mono text-xs transition-all shadow-2xs"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">A/B test variant or link position identifier</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Result Panel for Single Mode
  const singleResultPanel = (
    <div className="w-full h-full p-4 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between text-left">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
          <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2 · Generated URL &amp; GA4 Grouping
          </span>
          {/* GA4 Channel Group Badge */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-bold uppercase">GA4 Channel:</span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${channelGroup.color}`}>
              {channelGroup.group}
            </span>
          </div>
        </div>

        {/* Complete Generated Tracking URL */}
        <div>
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5 font-sans">
            Complete Tracking URL
          </label>
          <div className="relative">
            <div className="w-full min-h-[88px] max-h-36 overflow-y-auto p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 break-all select-all leading-relaxed">
              {fullUrl || <span className="text-slate-400 italic">Enter target URL and campaign parameters...</span>}
            </div>
            {fullUrl && (
              <a
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-2xs transition-all"
                title="Open in new tab to test"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Action Buttons: Copy Full URL & Copy Query String Only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => copyToClipboard(fullUrl, 'full')}
            disabled={!fullUrl}
            className="w-full h-11 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-sans text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95 border border-amber-500 shadow-2xs cursor-pointer"
          >
            {copiedKey === 'full' ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4" />}
            <span>{copiedKey === 'full' ? 'Copied Full URL!' : 'Copy Full URL'}</span>
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard(queryStringOnly, 'query')}
            disabled={!queryStringOnly}
            className="w-full h-11 px-4 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 font-sans text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95 border border-slate-300 shadow-2xs cursor-pointer"
          >
            {copiedKey === 'query' ? <Check className="w-4 h-4 stroke-[3] text-emerald-600" /> : <Link2 className="w-4 h-4 text-slate-500" />}
            <span>{copiedKey === 'query' ? 'Copied Suffix!' : 'Copy Query Suffix Only'}</span>
          </button>
        </div>

        {/* Parameter Breakdown Grid */}
        <div className="pt-2 border-t border-slate-200/80">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2 font-sans">
            Decoded Parameter Preview
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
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

  // Bulk Mode Component (Spreadsheet View)
  const bulkModePanel = (
    <div className="w-full p-4 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-amber-600" />
            Bulk Campaign URL Generator (Up to 100 Rows)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate multiple campaign URLs simultaneously. Edit inline, copy all, or export as CSV.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddBulkRow}
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 font-bold text-xs text-slate-950 flex items-center gap-1 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Row
          </button>
          <button
            type="button"
            onClick={handleCopyAllBulk}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-xs text-slate-800 flex items-center gap-1 transition-all cursor-pointer"
          >
            {copiedKey === 'bulk-copy-all' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            Copy All URLs
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 font-bold text-xs text-white flex items-center gap-1 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Spreadsheet Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
            <tr>
              <th className="p-2.5 w-10 text-center">#</th>
              <th className="p-2.5 min-w-[200px]">Target Website URL</th>
              <th className="p-2.5 min-w-[120px]">Source</th>
              <th className="p-2.5 min-w-[110px]">Medium</th>
              <th className="p-2.5 min-w-[140px]">Campaign</th>
              <th className="p-2.5 min-w-[100px]">Term</th>
              <th className="p-2.5 min-w-[100px]">Content</th>
              <th className="p-2.5 min-w-[100px]">GA4 Channel</th>
              <th className="p-2.5 w-12 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {bulkRows.map((row, idx) => {
              const ga4 = detectGa4ChannelGroup(row.source, row.medium);
              return (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="p-2.5 text-center font-mono text-slate-400">{idx + 1}</td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.baseUrl}
                      onChange={(e) => handleUpdateBulkRow(row.id, 'baseUrl', e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-white border border-slate-200 font-mono text-xs"
                      placeholder="https://..."
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.source}
                      onChange={(e) => handleUpdateBulkRow(row.id, 'source', e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-white border border-slate-200 font-mono text-xs"
                      placeholder="google"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.medium}
                      onChange={(e) => handleUpdateBulkRow(row.id, 'medium', e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-white border border-slate-200 font-mono text-xs"
                      placeholder="cpc"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.campaign}
                      onChange={(e) => handleUpdateBulkRow(row.id, 'campaign', e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-white border border-slate-200 font-mono text-xs"
                      placeholder="campaign_name"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.term}
                      onChange={(e) => handleUpdateBulkRow(row.id, 'term', e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-white border border-slate-200 font-mono text-xs"
                      placeholder="keyword"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={row.content}
                      onChange={(e) => handleUpdateBulkRow(row.id, 'content', e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-white border border-slate-200 font-mono text-xs"
                      placeholder="variant_a"
                    />
                  </td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold border inline-block ${ga4.color}`}>
                      {ga4.group}
                    </span>
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveBulkRow(row.id)}
                      disabled={bulkRows.length <= 1}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                      title="Delete row"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
      inputsPanel={mode === 'single' ? singleInputsPanel : bulkModePanel}
      resultPanel={mode === 'single' ? singleResultPanel : undefined}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="UTM Parameter Builder Guide — Attribution & GA4 Best Practices"
          takeaways={UTM_BUILDER_TAKEAWAYS}
        >
          <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed text-left">
            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                Bulk UTM Link Builder &amp; GA4 Channel Grouping Validator
              </h2>
              <p>
                The SwiftKitHub UTM Link Builder operates 100% inside your browser memory sandbox. Whether generating single links or managing 100+ ad sets in Bulk CSV mode, zero URLs are uploaded or logged. The real-time validator inspects your <code>utm_source</code> and <code>utm_medium</code> against Google Analytics 4 (GA4) official default channel grouping specifications, instantly alerting you if a parameter discrepancy will cause campaign traffic to be misclassified into &quot;Unassigned&quot;.
              </p>
            </section>

            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                Dynamic UTM Parameters Cheat Sheet (Google Ads, Meta Ads &amp; TikTok Ads)
              </h2>
              <p className="mb-3">
                Modern ad platforms automatically inject campaign, ad set, and creative names into landing page URLs using dynamic macro tokens. Use these verified parameters directly in your ad tracking templates:
              </p>
              <div className="overflow-x-auto border border-slate-200 rounded-xl mb-4">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Ad Platform</th>
                      <th className="p-2.5">Recommended Source</th>
                      <th className="p-2.5">Medium</th>
                      <th className="p-2.5">Dynamic Campaign Macro</th>
                      <th className="p-2.5">Dynamic Ad Set / Ad Content</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    <tr>
                      <td className="p-2.5 font-bold font-sans">Google Ads (ValueTrack)</td>
                      <td className="p-2.5">google</td>
                      <td className="p-2.5">cpc</td>
                      <td className="p-2.5">&#123;campaignid&#125;</td>
                      <td className="p-2.5">&#123;creative&#125; / &#123;keyword&#125;</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold font-sans">Meta / Facebook Ads</td>
                      <td className="p-2.5">&#123;&#123;site_source_name&#125;&#125;</td>
                      <td className="p-2.5">paid_social</td>
                      <td className="p-2.5">&#123;&#123;campaign.name&#125;&#125;</td>
                      <td className="p-2.5">&#123;&#123;adset.name&#125;&#125; / &#123;&#123;ad.name&#125;&#125;</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold font-sans">TikTok Ads</td>
                      <td className="p-2.5">tiktok</td>
                      <td className="p-2.5">paid_social</td>
                      <td className="p-2.5">__CAMPAIGN_NAME__</td>
                      <td className="p-2.5">__AID_NAME__ / __CID_NAME__</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold font-sans">LinkedIn Ads</td>
                      <td className="p-2.5">linkedin</td>
                      <td className="p-2.5">paid_social</td>
                      <td className="p-2.5">[Campaign_Name]</td>
                      <td className="p-2.5">[Creative_ID]</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                How to Create UTM Tracking Links for Google Business Profile (GMB)
              </h2>
              <p className="mb-2">
                Without custom UTM tracking, organic visits from Google Business Profile (Google Maps, local 3-pack, and knowledge panels) are frequently lumped into generic Google Organic search. To accurately measure how many phone calls, appointment bookings, and orders originate from your local listing:
              </p>
              <ul className="list-disc pl-5 space-y-1 mb-2">
                <li><strong>Website Button URL:</strong> <code>https://yourdomain.com/?utm_source=google&amp;utm_medium=organic&amp;utm_campaign=gbp_listing&amp;utm_content=website_button</code></li>
                <li><strong>Appointment Link:</strong> <code>https://yourdomain.com/book?utm_source=google&amp;utm_medium=organic&amp;utm_campaign=gbp_listing&amp;utm_content=appointment_link</code></li>
                <li><strong>Menu / Catalog Link:</strong> <code>https://yourdomain.com/menu?utm_source=google&amp;utm_medium=organic&amp;utm_campaign=gbp_listing&amp;utm_content=menu_button</code></li>
              </ul>
              <p>
                In GA4, filter your acquisition reports by <code>utm_campaign = gbp_listing</code> to isolate local foot traffic revenue from global organic SEO traffic.
              </p>
            </section>

            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                UTM Source vs. UTM Medium vs. UTM Campaign: Official GA4 Mapping Rules
              </h2>
              <p className="mb-2">
                Google Analytics 4 uses strict rule ordering to assign traffic to channel groupings. Violating these rules pushes traffic into &quot;Unassigned&quot;:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Paid Search:</strong> Requires <code>utm_medium</code> to equal <code>cpc</code>, <code>ppc</code>, or <code>paidsearch</code>.
                </li>
                <li>
                  <strong>Paid Social:</strong> Requires <code>utm_medium</code> to equal <code>paid_social</code> or <code>paidsocial</code>, OR a recognized social platform as <code>utm_source</code> with medium containing <code>paid</code> or <code>cpc</code>.
                </li>
                <li>
                  <strong>Email:</strong> Requires <code>utm_source</code> or <code>utm_medium</code> to contain <code>email</code> or <code>newsletter</code>.
                </li>
                <li>
                  <strong>Case Sensitivity Rule:</strong> GA4 is strictly case-sensitive. <code>cpc</code> is Paid Search, but <code>CPC</code> or <code>Cpc</code> may fall into Unassigned. Always enforce lowercase strings.
                </li>
              </ul>
            </section>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} />}
    />
  );
};

export default UtmLinkBuilderPage;
