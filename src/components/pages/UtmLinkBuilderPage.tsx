import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Link2, Copy, Check, ExternalLink, ShieldCheck, Sparkles, Tag, Globe, Share2, Layers } from 'lucide-react';

interface UtmLinkBuilderPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const PRESETS = [
  { label: 'Google Search Ads', source: 'google', medium: 'cpc', campaign: 'brand_search_2026' },
  { label: 'Facebook / Meta Ads', source: 'facebook', medium: 'paid_social', campaign: 'retargeting_q2' },
  { label: 'TikTok Video Bio', source: 'tiktok', medium: 'organic_social', campaign: 'spring_drop' },
  { label: 'Newsletter Blast', source: 'newsletter', medium: 'email', campaign: 'weekly_digest_vol12' },
  { label: 'YouTube Description', source: 'youtube', medium: 'video', campaign: 'product_walkthrough' },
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

  const copyToClipboard = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApplyPreset = (p: typeof PRESETS[0]) => {
    setUtmSource(p.source);
    setUtmMedium(p.medium);
    setUtmCampaign(p.campaign);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Marketing Attribution"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Link2 className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold font-mono text-white truncate max-w-[200px] sm:max-w-xs md:max-w-md">
                {fullUrl || 'Enter URL below...'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(fullUrl, 'hud')}
              disabled={!fullUrl}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'hud' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'hud' ? 'Copied' : 'Copy URL'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-amber-400" /> Channel Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handleApplyPreset(p)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" /> Destination & UTM Parameters
            </h2>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400 font-mono flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSanitize}
                  onChange={(e) => setAutoSanitize(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-amber-400 focus:ring-0"
                />
                <span>Auto-Sanitize Lowercase</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
              Website Target URL <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://yourbrand.com/landing-page"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
                Campaign Source (<code className="text-amber-400">utm_source</code>) <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                placeholder="google, facebook, newsletter"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Referrer (e.g. google, newsletter, tiktok)</span>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
                Campaign Medium (<code className="text-amber-400">utm_medium</code>) <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                placeholder="cpc, paid_social, email"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Marketing channel (e.g. cpc, email, banner)</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
              Campaign Name (<code className="text-amber-400">utm_campaign</code>) <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="summer_sale_2026, retargeting"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Product, promo code, or slogan</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
                Campaign Term (<code className="text-slate-400">utm_term</code>) <span className="text-slate-500 text-[10px]">Optional</span>
              </label>
              <input
                type="text"
                value={utmTerm}
                onChange={(e) => setUtmTerm(e.target.value)}
                placeholder="running+shoes, keyword"
                className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Paid search target keyword</span>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
                Campaign Content (<code className="text-slate-400">utm_content</code>) <span className="text-slate-500 text-[10px]">Optional</span>
              </label>
              <input
                type="text"
                value={utmContent}
                onChange={(e) => setUtmContent(e.target.value)}
                placeholder="logolink, textlink, hero_cta"
                className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Differentiates creative variants or ad links</span>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Generated Tracking URL
            </h2>
            <button
              onClick={() => copyToClipboard(fullUrl, 'res')}
              disabled={!fullUrl}
              className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1 disabled:opacity-50"
            >
              {copiedKey === 'res' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'res' ? 'Copied' : 'Copy Full URL'}
            </button>
          </div>

          {/* Generated URL Box */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/20 via-slate-900 to-slate-950 border border-amber-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-mono text-amber-400 font-semibold tracking-wider flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5" /> GA4 Ready Link
              </span>
              {fullUrl && (
                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-mono transition-colors"
                >
                  Test Link <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 font-mono text-xs text-slate-200 break-all select-all leading-relaxed">
              {fullUrl || <span className="text-slate-600 italic">Enter a destination URL to generate link</span>}
            </div>
          </div>

          {/* Breakdown Parameter Badges */}
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 block">Parameter Breakdown:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">Source</span>
                <span className="font-bold text-amber-400">{utmSource || '-'}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">Medium</span>
                <span className="font-bold text-cyan-400">{utmMedium || '-'}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">Campaign</span>
                <span className="font-bold text-white">{utmCampaign || '-'}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">Content</span>
                <span className="font-bold text-slate-300">{utmContent || '-'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Pure client-side URL formatting. No tracking links or query parameters are ever logged.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="utm-link-builder" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default UtmLinkBuilderPage;
