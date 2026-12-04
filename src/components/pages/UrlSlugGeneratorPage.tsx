import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Link2, Copy, Check, ShieldCheck, Sparkles, Filter, Trash2, ArrowRight } from 'lucide-react';

interface UrlSlugPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const COMMON_STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'did', 'do', 'does', 'doing', 'don', 'down', 'during', 'each', 'few', 'for', 'from', 'further',
  'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his',
  'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most', 'my',
  'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 's', 'same', 'she', 'should', 'so', 'some', 'such', 't', 'than',
  'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn', 'we', 'were', 'weren',
  'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'won', 'would'
]);

const PRESETS = [
  { label: 'Blog Article Headline', text: '10 Essential E-Commerce Tips & Strategies for 2026: The Ultimate Guide!' },
  { label: 'Product Title', text: 'Ultra-Lightweight Ergonomic Wireless Mouse (Black Edition) - 20% Off' },
  { label: 'Documentation Section', text: 'How to Authenticate with JWT Tokens and Handle Expired Sessions' },
  { label: 'International / Accents', text: 'Café & Crème Brûlée: A Guide to Montréal’s Best Pâtisseries' },
];

function generateSlug(
  text: string,
  separator: '-' | '_',
  removeStopWords: boolean,
  lowercase: boolean
): string {
  if (!text) return '';

  // 1. Normalize unicode accents (é -> e, ü -> u, etc.)
  let str = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (lowercase) {
    str = str.toLowerCase();
  }

  // 2. Remove symbols and non-alphanumeric chars (keep spaces and hyphens)
  str = str.replace(/[^a-zA-Z0-9\s-_]/g, ' ');

  // 3. Split into words
  let words = str.trim().split(/[\s-_]+/);

  // 4. Optionally filter stop words
  if (removeStopWords) {
    words = words.filter((w) => !COMMON_STOP_WORDS.has(w.toLowerCase()));
  }

  // 5. Join with chosen separator
  return words.join(separator);
}

export const UrlSlugGeneratorPage: React.FC<UrlSlugPageProps> = ({ route }) => {
  const [inputText, setInputText] = useState<string>(PRESETS[0].text);
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [removeStopWords, setRemoveStopWords] = useState<boolean>(true);
  const [lowercase, setLowercase] = useState<boolean>(true);
  const [prefixDomain, setPrefixDomain] = useState<string>('https://swiftkithub.com/blog/');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const slug = useMemo(() => {
    return generateSlug(inputText, separator, removeStopWords, lowercase);
  }, [inputText, separator, removeStopWords, lowercase]);

  const fullUrl = useMemo(() => {
    const base = prefixDomain.trim().replace(/\/+$/, '');
    return `${base}/${slug}`;
  }, [prefixDomain, slug]);

  const copyToClipboard = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="SEO Permalink Studio"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Link2 className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold font-mono text-white truncate max-w-[220px] sm:max-w-xs md:max-w-md">
                /{slug || 'generated-slug'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-amber-400 hidden sm:inline">
              {slug.length} Chars
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(slug, 'hud')}
              disabled={!slug}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'hud' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'hud' ? 'Copied' : 'Copy Slug'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Title Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => setInputText(p.text)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Link2 className="w-4 h-4 text-amber-400" /> Title & Content Source
            </h2>
            <button
              onClick={() => setInputText('')}
              className="text-xs text-slate-400 hover:text-rose-400 font-mono flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
              Headline, Article Title, or Raw String
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={4}
              placeholder="Paste article title or headline here..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl p-3 text-white font-mono text-sm outline-none transition-colors resize-y leading-relaxed"
            />
          </div>

          {/* Configuration Controls */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Word Separator Character:</span>
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-slate-800">
                <button
                  onClick={() => setSeparator('-')}
                  className={`px-3 py-1 rounded ${separator === '-' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'}`}
                >
                  Hyphen (-)
                </button>
                <button
                  onClick={() => setSeparator('_')}
                  className={`px-3 py-1 rounded ${separator === '_' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'}`}
                >
                  Underscore (_)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-slate-300">Remove English Stop Words (a, the, in, of):</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeStopWords}
                  onChange={(e) => setRemoveStopWords(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-amber-400 focus:ring-0"
                />
                <span className="ml-2 text-slate-400">{removeStopWords ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-slate-300">Force Lowercase:</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={lowercase}
                  onChange={(e) => setLowercase(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-amber-400 focus:ring-0"
                />
                <span className="ml-2 text-slate-400">{lowercase ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <label className="text-slate-400 block mb-1">Preview Domain Prefix (Optional):</label>
              <input
                type="text"
                value={prefixDomain}
                onChange={(e) => setPrefixDomain(e.target.value)}
                placeholder="https://yourdomain.com/blog/"
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-white font-mono text-xs outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              SEO Slug Output
            </h2>
            <button
              onClick={() => copyToClipboard(slug, 'slug-btn')}
              disabled={!slug}
              className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1 disabled:opacity-50"
            >
              {copiedKey === 'slug-btn' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'slug-btn' ? 'Copied' : 'Copy Slug'}
            </button>
          </div>

          {/* Primary Slug Box */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/20 via-slate-900 to-slate-950 border border-amber-500/20 space-y-2">
            <span className="text-[10px] uppercase font-mono text-amber-400 font-bold tracking-wider">
              Normalized URL Slug
            </span>
            <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 font-mono text-sm text-amber-300 break-all select-all font-semibold">
              {slug || <span className="text-slate-600 italic">Generated slug appears here</span>}
            </div>
          </div>

          {/* Full URL Preview */}
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Complete Canonical URL</span>
              <button
                onClick={() => copyToClipboard(fullUrl, 'full-url')}
                className="text-slate-400 hover:text-white flex items-center gap-1"
              >
                {copiedKey === 'full-url' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'full-url' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="text-slate-300 bg-slate-900/60 p-2.5 rounded border border-slate-800/80 break-all select-all">
              {fullUrl}
            </div>
          </div>

          {/* SERP Search Snippet Preview */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-sans space-y-1 text-left">
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-2">
              Google Search Result Preview
            </span>
            <div className="text-xs text-slate-400 truncate font-mono">{fullUrl}</div>
            <div className="text-base text-blue-400 font-medium hover:underline truncate cursor-pointer">
              {inputText || 'Article Title'}
            </div>
            <div className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
              Clean URL permalinks provide clear search intent and improve click-through rates across search results.
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Pure client-side string transformation. Accents stripped locally.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="url-slug-generator" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default UrlSlugGeneratorPage;
