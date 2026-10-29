import React, { useState, useEffect, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const SERP_PREVIEW_TAKEAWAYS = [
  'Exact Pixel-Based Truncation: Previews search snippets using Google desktop (600px) and mobile (960px) pixel limits rather than raw character counts.',
  'Search CTR Optimization: Crafts compelling title hooks and meta descriptions that maximize organic click-through rates from search engine results.',
  'Rich Snippet Inspection: Simulates how published dates, breadcrumb hierarchies, and sitelinks appear in modern search results.',
];
import { CalculationMode } from '../../stores/roasStore';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { Monitor, Smartphone, Type, Link as LinkIcon, AlignLeft, Hash } from 'lucide-react';

interface SerpPreviewPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

// Arial 20px for Desktop Title, Arial 18px for Mobile Title
// Arial 14px for Description on Desktop & Mobile
function measureTextWidth(text: string, font: string): number {
  if (typeof window === 'undefined') return 0;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return 0;
  context.font = font;
  return context.measureText(text).width;
}

function truncateToWidth(text: string, font: string, maxWidth: number): string {
  if (measureTextWidth(text, font) <= maxWidth) return text;

  let truncated = text;
  while (measureTextWidth(truncated + '...', font) > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + '...';
}

function highlightKeyword(text: string, keyword: string) {
  if (!keyword.trim()) return text;

  // Escape special regex characters in the keyword to prevent syntax errors
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  try {
    const regex = new RegExp(`(${escapedKeyword})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) =>
      regex.test(part) ? <strong key={i} className="font-bold">{part}</strong> : part
    );
  } catch (e) {
    return text;
  }
}

export const SerpPreviewPage: React.FC<SerpPreviewPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [mode, setMode] = useState<CalculationMode>('unit-order');
  const [copiedLink, setCopiedLink] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // Input states
  const [title, setTitle] = useState("Serp Title Simulator & Pixel Width Checker Tool");
  const [slug, setSlug] = useState("serp-title-simulator");
  const [description, setDescription] = useState("Use our free SERP preview tool to check your meta title and description lengths. Optimize your search snippets for Google desktop and mobile.");
  const [keyword, setKeyword] = useState("SERP preview tool");

  // Metrics
  const [titleWidth, setTitleWidth] = useState(0);
  const [descWidth, setDescWidth] = useState(0);

  // Limits
  const MAX_TITLE_WIDTH = device === 'desktop' ? 600 : 600; // typically 600px
  const MAX_DESC_WIDTH = device === 'desktop' ? 960 : 680; // approximate for 2 lines

  useEffect(() => {
    // Title font on SERP is Arial 20px on desktop, Arial 20px or 18px on mobile depending on device. We use 20px Arial for approx.
    const tFont = device === 'desktop' ? '20px Arial' : '18px Arial';
    // Description font is Arial 14px on both
    const dFont = '14px Arial';

    setTitleWidth(measureTextWidth(title, tFont));
    setDescWidth(measureTextWidth(description, dFont));
  }, [title, description, device]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const onReset = () => {
    setTitle("Serp Title Simulator & Pixel Width Checker Tool");
    setSlug("serp-title-simulator");
    setDescription("Use our free SERP preview tool to check your meta title and description lengths. Optimize your search snippets for Google desktop and mobile.");
    setKeyword("SERP preview tool");
    setDevice('desktop');
  };

  const titleProgress = Math.min((titleWidth / MAX_TITLE_WIDTH) * 100, 100);
  const descProgress = Math.min((descWidth / MAX_DESC_WIDTH) * 100, 100);

  const titleStatus = titleWidth > MAX_TITLE_WIDTH ? 'error' : titleWidth > MAX_TITLE_WIDTH * 0.8 ? 'warning' : 'good';
  const descStatus = descWidth > MAX_DESC_WIDTH ? 'error' : descWidth > MAX_DESC_WIDTH * 0.8 ? 'warning' : 'good';

  const getProgressColor = (status: 'error' | 'warning' | 'good') => {
    if (status === 'error') return 'bg-[#F04438]';
    if (status === 'warning') return 'bg-[#FFC21A]';
    return 'bg-blue-500';
  };

  const getTextColor = (status: 'error' | 'warning' | 'good') => {
    if (status === 'error') return 'text-[#F04438]';
    if (status === 'warning') return 'text-[#FFC21A]';
    return 'text-blue-500';
  };

  const tFont = device === 'desktop' ? '20px Arial' : '18px Arial';
  const dFont = '14px Arial';

  const displayTitle = truncateToWidth(title || 'Example Title', tFont, MAX_TITLE_WIDTH);
  const displayDesc = truncateToWidth(description || 'Example Description', dFont, MAX_DESC_WIDTH);

  // Parse slug for breadcrumb display
  let displayUrl = 'https://www.example.com';
  try {
    if (slug.trim()) {
      // If it looks like a full URL, attempt to parse it
      if (slug.startsWith('http://') || slug.startsWith('https://')) {
        const urlObj = new URL(slug);
        const domain = urlObj.hostname.replace(/^www\./, '');
        const paths = urlObj.pathname.split('/').filter(Boolean);
        displayUrl = `${domain} ${paths.length > 0 ? '› ' + paths.join(' › ') : ''}`;
      } else {
        // Assume it's just a slug or domain + slug
        const cleaned = slug.replace(/^www\./, '').replace(/^\/+/, '');
        const parts = cleaned.split('/').filter(Boolean);
        if (parts.length > 0) {
          // If first part looks like a domain, use it, else use example
          if (parts[0].includes('.')) {
             displayUrl = `${parts[0]} ${parts.length > 1 ? '› ' + parts.slice(1).join(' › ') : ''}`;
          } else {
             displayUrl = `example.com › ${parts.join(' › ')}`;
          }
        }
      }
    }
  } catch (e) {
    // Fallback on error
    displayUrl = 'example.com › invalid-url';
  }

  const inputsPanel = (
    <div className="p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card h-full flex flex-col relative overflow-hidden text-left">
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />

      <h2 className="font-display text-lg font-bold text-[var(--ink)] mb-4">Snippet Data</h2>

      <div className="space-y-6 flex-1 relative z-10">
        {/* Meta Title Input & Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono font-bold text-[var(--ink)] flex items-center gap-1.5 uppercase tracking-wide">
              <Type className="w-3.5 h-3.5" />
              Meta Title
            </label>
            <span className={`text-[11px] font-mono font-bold ${getTextColor(titleStatus)}`}>
              {Math.round(titleWidth)} / {MAX_TITLE_WIDTH}px
            </span>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-[44px] px-3 bg-[var(--surface-2)] border border-[var(--line)] rounded-xl text-sm font-medium text-[var(--ink)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-[var(--ink-3)]"
            placeholder="Enter SEO title..."
          />
          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden border border-[var(--line)]">
            <div
              className={`h-full transition-all duration-300 ${getProgressColor(titleStatus)}`}
              style={{ width: `${titleProgress}%` }}
            />
          </div>
          {titleStatus === 'error' && (
             <p className="text-[11px] text-[#F04438] mt-1 font-mono">Title is too long and may be truncated.</p>
          )}
        </div>

        {/* URL Slug Input */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-[var(--ink)] flex items-center gap-1.5 uppercase tracking-wide">
            <LinkIcon className="w-3.5 h-3.5" />
            URL Slug
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full h-[44px] px-3 bg-[var(--surface-2)] border border-[var(--line)] rounded-xl text-sm font-medium text-[var(--ink)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-[var(--ink-3)]"
            placeholder="your-url-slug"
          />
        </div>

        {/* Meta Description Input & Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono font-bold text-[var(--ink)] flex items-center gap-1.5 uppercase tracking-wide">
              <AlignLeft className="w-3.5 h-3.5" />
              Meta Description
            </label>
            <span className={`text-[11px] font-mono font-bold ${getTextColor(descStatus)}`}>
              {Math.round(descWidth)} / {MAX_DESC_WIDTH}px
            </span>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full p-3 bg-[var(--surface-2)] border border-[var(--line)] rounded-xl text-sm font-medium text-[var(--ink)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all resize-none placeholder:text-[var(--ink-3)]"
            placeholder="Enter meta description..."
          />
          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden border border-[var(--line)]">
            <div
              className={`h-full transition-all duration-300 ${getProgressColor(descStatus)}`}
              style={{ width: `${descProgress}%` }}
            />
          </div>
          {descStatus === 'error' && (
             <p className="text-[11px] text-[#F04438] mt-1 font-mono">Description is too long and may be truncated.</p>
          )}
        </div>

        {/* Target Keyword Input */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-[var(--ink)] flex items-center gap-1.5 uppercase tracking-wide">
            <Hash className="w-3.5 h-3.5" />
            Target Keyword <span className="text-[var(--ink-3)] font-normal ml-1">(Highlighting)</span>
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full h-[44px] px-3 bg-[var(--surface-2)] border border-[var(--line)] rounded-xl text-sm font-medium text-[var(--ink)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-[var(--ink-3)]"
            placeholder="e.g. SEO tool"
          />
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col text-left">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-lg font-bold text-[var(--ink)]">Live Preview</h2>

        <div className="flex items-center bg-[var(--surface-2)] rounded-lg p-1 border border-[var(--line)]">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
              device === 'desktop'
                ? 'bg-blue-500 text-white shadow-sm'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
              device === 'mobile'
                ? 'bg-blue-500 text-white shadow-sm'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Mobile
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-[var(--surface-2)] rounded-xl border border-[var(--line)] p-4 sm:p-6">
        {/* Google SERP Card container */}
        <div className={`w-full max-w-[600px] bg-white rounded-[8px] p-4 font-sans text-left shadow-sm border border-gray-200 ${device === 'mobile' ? 'max-w-[375px]' : ''}`}>

          <div className="flex items-center gap-3 mb-1">
            <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center shrink-0 border border-gray-200">
              <span className="text-gray-500 text-[10px]">Logo</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[#202124] text-sm leading-tight">Example Domain</span>
              <span className="text-[#4d5156] text-xs leading-tight">{displayUrl}</span>
            </div>
          </div>

          <div className="mb-1">
            <h3 className="text-[#1a0dab] hover:underline cursor-pointer font-normal text-[20px] leading-[1.3] truncate max-w-full">
              {displayTitle}
            </h3>
          </div>

          <div className="text-[#4d5156] text-[14px] leading-[1.58] line-clamp-2">
            {highlightKeyword(displayDesc, keyword)}
          </div>

        </div>
      </div>
    </div>
  );

  const analysisTabs = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      <div className="p-5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] text-left">
        <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide font-mono mb-2">Desktop Limits</h4>
        <ul className="text-sm text-[var(--ink-2)] space-y-1.5 list-disc pl-4 font-mono">
          <li>Title: ~600px</li>
          <li>Description: ~960px (approx 2 lines)</li>
        </ul>
      </div>
      <div className="p-5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] text-left">
        <h4 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wide font-mono mb-2">Mobile Limits</h4>
        <ul className="text-sm text-[var(--ink-2)] space-y-1.5 list-disc pl-4 font-mono">
          <li>Title: ~600px</li>
          <li>Description: ~680px (approx 2 lines)</li>
        </ul>
      </div>
    </div>
  );

  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              SERP STATUS
            </span>
            <span className="font-mono text-xs font-bold text-white tracking-tight">
              {Math.round(titleWidth)}/600px • {Math.round(descWidth)}/{MAX_DESC_WIDTH}px
            </span>
          </div>
        </div>
        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
          titleStatus === 'error' || descStatus === 'error' ? 'bg-red-500/20 text-[#F04438]' : 'bg-emerald-500/20 text-emerald-400'
        }`}>
          {titleStatus === 'error' || descStatus === 'error' ? 'TRUNCATED' : 'OPTIMAL'}
        </span>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      stickyHud={stickyHud}
      mode={mode}
      onModeChange={(m) => setMode(m)}
      onReset={onReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      presetRow={<div />}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      showModeToggle={false}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="Understanding Google SERP Truncation & Optimization"
          takeaways={SERP_PREVIEW_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. Title Length & Pixel Widths</h3>
              <p>Google typically truncates titles after 600 pixels (roughly 50-60 characters) on desktop and mobile.</p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Meta Description Guidelines</h3>
              <p>Meta descriptions are usually truncated around 155-160 characters on desktop (about 960px) and 120 characters on mobile (about 680px).</p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
