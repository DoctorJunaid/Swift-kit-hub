import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const OPEN_GRAPH_TAKEAWAYS = [
  'Multi-Platform Social Cards: Live visual previews for Facebook, Twitter/X, LinkedIn, and Discord link shares.',
  'Image Aspect Ratio Verification: Ensures social preview images match the recommended 1200x630px 1.91:1 standard.',
  'Cache Invalidation Best Practices: Guidance on debugging Open Graph tags using platform crawler debugging tools.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { OpenGraphPreviewSeoSection } from '../calculator/OpenGraphPreviewSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { Check, Copy, Image as ImageIcon, MessageSquare } from 'lucide-react';

const Twitter = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const Facebook = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
  </svg>
);

const WhatsApp = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const Linkedin = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667h-3.554v-11.452h3.411v1.565h.048c.475-.9 1.637-1.85 3.365-1.85 3.605 0 4.27 2.372 4.27 5.455v6.282zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.924 2.065-2.064 2.065zm1.782 13.019h-3.566v-11.452h3.566v11.452zM22.225 0h-20.452c-.975 0-1.773.798-1.773 1.773v20.451c0 .975.798 1.776 1.773 1.776h20.452c.975 0 1.773-.801 1.773-1.776v-20.451c0-.975-.798-1.773-1.773-1.773z" />
  </svg>
);

interface OpenGraphPreviewPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const OpenGraphPreviewPage: React.FC<OpenGraphPreviewPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [inputs, setInputs] = useState({
    title: 'SwiftKitHub — Free Online Calculators, No Ads, No Signup',
    description: '72 free online calculators for ecommerce, marketing ROAS, margins, unit conversion, and SEO. 100% private and client-side.',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    url: 'https://swiftkithub.com/open-graph-preview',
  });

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'twitter' | 'linkedin' | 'facebook' | 'discord' | 'whatsapp'>('twitter');
  const [imageError, setImageError] = useState(false);
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  React.useEffect(() => {
    setImageError(false);
  }, [inputs.image]);

  const setInput = (key: keyof typeof inputs, value: string) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefaults = () => {
    setInputs({
      title: 'SwiftKitHub — Free Online Calculators, No Ads, No Signup',
      description: '72 free online calculators for ecommerce, marketing ROAS, margins, unit conversion, and SEO. 100% private and client-side.',
      image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      url: 'https://swiftkithub.com/open-graph-preview',
    });
  };

  const metaCode = `<!-- Primary Meta Tags -->
<title>${inputs.title}</title>
<meta name="title" content="${inputs.title}">
<meta name="description" content="${inputs.description}">

<!-- Open Graph / Facebook / LinkedIn -->
<meta property="og:type" content="website">
<meta property="og:url" content="${inputs.url}">
<meta property="og:title" content="${inputs.title}">
<meta property="og:description" content="${inputs.description}">
<meta property="og:image" content="${inputs.image}">

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:url" content="${inputs.url}">
<meta name="twitter:title" content="${inputs.title}">
<meta name="twitter:description" content="${inputs.description}">
<meta name="twitter:image" content="${inputs.image}">`;

  const handleCopyCode = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(metaCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return 'swiftkithub.com';
    }
  };

  const domain = getHostname(inputs.url);

  // Mobile Sticky HUD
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
              OG CARD PREVIEW
            </span>
            <span className="font-mono text-xs font-bold text-white tracking-tight truncate max-w-[200px]">
              {activeTab.toUpperCase()} • {inputs.title.length}/60 chars
            </span>
          </div>
        </div>
        <button
          onClick={handleCopyCode}
          className="px-2.5 py-1 bg-[#FFC21A] text-slate-950 font-mono text-xs font-bold rounded cursor-pointer shrink-0"
        >
          {copiedCode ? 'COPIED' : 'COPY TAGS'}
        </button>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            METADATA CONFIGURATION
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5 font-mono">
              og:title
            </label>
            <input
              type="text"
              value={inputs.title}
              onChange={(e) => setInput('title', e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--line)] rounded-xl px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[#0A7CC9] transition-colors"
              placeholder="e.g. 10 Best SEO Tools for 2026"
            />
            <div className="flex justify-end mt-1">
              <span className={`text-[10px] font-mono ${inputs.title.length > 60 ? 'text-rose-500 font-semibold' : 'text-[var(--ink-3)]'}`}>
                {inputs.title.length}/60 chars (Truncation warning above 60)
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5 font-mono">
              og:description
            </label>
            <textarea
              value={inputs.description}
              onChange={(e) => setInput('description', e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--line)] rounded-xl px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[#0A7CC9] transition-colors resize-none h-24"
              placeholder="Enter a compelling description that encourages clicks..."
            />
            <div className="flex justify-end mt-1">
              <span className={`text-[10px] font-mono ${inputs.description.length > 155 ? 'text-rose-500 font-semibold' : 'text-[var(--ink-3)]'}`}>
                {inputs.description.length}/155 chars
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5 font-mono">
              og:image (Absolute URL)
            </label>
            <div className="relative">
              <input
                type="text"
                value={inputs.image}
                onChange={(e) => setInput('image', e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--line)] rounded-xl pl-9 pr-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[#0A7CC9] transition-colors"
                placeholder="https://yourdomain.com/og-image.jpg"
              />
              <ImageIcon className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5 font-mono">
              Target URL
            </label>
            <input
              type="text"
              value={inputs.url}
              onChange={(e) => setInput('url', e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--line)] rounded-xl px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[#0A7CC9] transition-colors"
              placeholder="https://yourdomain.com/article"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderPreviewCard = () => {
    switch (activeTab) {
      case 'twitter':
        return (
          <div className="max-w-[504px] w-full mx-auto font-sans">
            <div className="border border-[#cfd9de] dark:border-[#333639] rounded-2xl overflow-hidden bg-white dark:bg-black cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors text-left">
              <div className="aspect-[1.91/1] w-full border-b border-[#cfd9de] dark:border-[#333639] bg-[#f7f9f9] dark:bg-[#16181c]">
                {inputs.image && !imageError ? (
                  <img src={inputs.image} alt={inputs.title} className="w-full h-full object-cover" onError={() => setImageError(true)} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400"><ImageIcon className="w-12 h-12 opacity-20" /></div>
                )}
              </div>
              <div className="p-3">
                <div className="text-[13px] text-[#536471] dark:text-[#71767b] mb-0.5 truncate">{domain}</div>
                <div className="text-[15px] font-semibold text-[#0f1419] dark:text-[#e7e9ea] leading-tight line-clamp-1">{inputs.title || 'Title goes here'}</div>
                <div className="text-[13px] text-[#536471] dark:text-[#71767b] leading-tight mt-0.5 line-clamp-2">{inputs.description || 'Description goes here'}</div>
              </div>
            </div>
          </div>
        );
      case 'linkedin':
        return (
          <div className="max-w-[552px] w-full mx-auto font-sans">
            <div className="bg-[#eef3f8] dark:bg-[#1b1f23] rounded-t-sm text-left">
              <div className="aspect-[1.91/1] w-full bg-[#f3f2ef] dark:bg-[#38434f]">
                {inputs.image && !imageError ? (
                  <img src={inputs.image} alt={inputs.title} className="w-full h-full object-cover" onError={() => setImageError(true)} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400"><ImageIcon className="w-12 h-12 opacity-20" /></div>
                )}
              </div>
              <div className="p-3 border-x border-b border-[#cdcfd2] dark:border-[#38434f] bg-white dark:bg-[#1d2226]">
                <div className="text-base font-semibold text-black/90 dark:text-white/90 leading-tight line-clamp-2 hover:text-[#0a66c2] hover:underline cursor-pointer">{inputs.title || 'Title goes here'}</div>
                <div className="text-xs text-black/60 dark:text-white/60 mt-1 uppercase tracking-wider">{domain}</div>
              </div>
            </div>
          </div>
        );
      case 'facebook':
        return (
          <div className="max-w-[500px] w-full mx-auto font-sans">
            <div className="border border-[#ced0d4] dark:border-[#3e4042] bg-[#f0f2f5] dark:bg-[#242526] cursor-pointer text-left">
              <div className="aspect-[1.91/1] w-full bg-[#e4e6eb] dark:bg-[#3a3b3c]">
                {inputs.image && !imageError ? (
                  <img src={inputs.image} alt={inputs.title} className="w-full h-full object-cover" onError={() => setImageError(true)} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400"><ImageIcon className="w-12 h-12 opacity-20" /></div>
                )}
              </div>
              <div className="px-3 py-2.5 bg-[#f0f2f5] dark:bg-[#242526] border-t border-[#ced0d4] dark:border-[#3e4042]">
                <div className="text-[12px] text-[#65676b] dark:text-[#b0b3b8] uppercase truncate">{domain}</div>
                <div className="text-[16px] font-semibold text-[#050505] dark:text-[#e4e6eb] leading-tight mt-1 line-clamp-1">{inputs.title || 'Title goes here'}</div>
                <div className="text-[14px] text-[#65676b] dark:text-[#b0b3b8] leading-tight mt-1 line-clamp-1">{inputs.description || 'Description goes here'}</div>
              </div>
            </div>
          </div>
        );
      case 'whatsapp':
        return (
          <div className="max-w-[400px] w-full mx-auto font-sans">
            <div className="bg-[#d9fdd3] dark:bg-[#005c4b] rounded-[10px] p-1.5 pb-2 inline-block max-w-full shadow-sm text-left">
              <div className="bg-[#f0f2f5] dark:bg-[#202c33] rounded-lg overflow-hidden border border-black/5 dark:border-white/5">
                <div className="aspect-[1.91/1] w-full bg-[#e9edef] dark:bg-[#111b21]">
                  {inputs.image && !imageError ? (
                    <img src={inputs.image} alt={inputs.title} className="w-full h-full object-cover" onError={() => setImageError(true)} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400"><ImageIcon className="w-12 h-12 opacity-20" /></div>
                  )}
                </div>
                <div className="px-3 py-2.5">
                  <div className="text-[14px] font-medium text-[#111b21] dark:text-[#e9edef] leading-tight line-clamp-1 mb-0.5">{inputs.title || 'Title goes here'}</div>
                  <div className="text-[13px] text-[#667781] dark:text-[#8696a0] leading-tight line-clamp-1 mb-1">{inputs.description || 'Description goes here'}</div>
                  <div className="text-[12px] text-[#667781] dark:text-[#8696a0] uppercase tracking-wide">{domain}</div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'discord':
        return (
          <div className="max-w-[520px] w-full mx-auto font-sans text-left">
            <div className="bg-[#2b2d31] rounded-lg p-4 border-l-4 border-[#1e1f22]">
              <div className="text-[12px] text-[#b5bac1] hover:underline cursor-pointer mb-1">{inputs.title || 'Title goes here'}</div>
              <div className="text-[16px] font-semibold text-[#00a8fc] hover:underline cursor-pointer leading-tight mb-2">{inputs.title || 'Title goes here'}</div>
              <div className="text-[14px] text-[#dbdee1] leading-[1.3] mb-4 line-clamp-3">{inputs.description || 'Description goes here'}</div>
              {inputs.image && !imageError && (
                <div className="rounded-lg overflow-hidden max-w-[400px] inline-block">
                  <img src={inputs.image} alt={inputs.title} className="w-full h-auto max-h-[300px] object-contain" onError={() => setImageError(true)} />
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center gap-2 border-b border-[var(--line)] pb-4 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('twitter')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${activeTab === 'twitter' ? 'bg-[#000000] text-white dark:bg-white dark:text-black' : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)]'}`}
          >
            <Twitter className="w-4 h-4" /> Twitter (X)
          </button>
          <button
            onClick={() => setActiveTab('linkedin')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${activeTab === 'linkedin' ? 'bg-[#0a66c2] text-white' : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)]'}`}
          >
            <Linkedin className="w-4 h-4" /> LinkedIn
          </button>
          <button
            onClick={() => setActiveTab('facebook')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${activeTab === 'facebook' ? 'bg-[#1877f2] text-white' : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)]'}`}
          >
            <Facebook className="w-4 h-4" /> Facebook
          </button>
          <button
            onClick={() => setActiveTab('discord')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${activeTab === 'discord' ? 'bg-[#5865F2] text-white' : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)]'}`}
          >
            <MessageSquare className="w-4 h-4" /> Discord
          </button>
          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${activeTab === 'whatsapp' ? 'bg-[#25D366] text-white' : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)]'}`}
          >
            <WhatsApp className="w-4 h-4" /> WhatsApp
          </button>
        </div>

        <div className="bg-[var(--surface-2)] rounded-2xl p-4 sm:p-8 min-h-[340px] flex items-center justify-center border border-[var(--line)]">
          {renderPreviewCard()}
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-[var(--line)]">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-[var(--ink)] font-mono">Generated HTML Meta Tags</h4>
          <button
            onClick={handleCopyCode}
            className="text-xs font-mono text-[#FFC21A] hover:underline font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCode ? 'Copied' : 'Copy HTML'}
          </button>
        </div>
        <div className="relative">
          <pre className="w-full h-32 overflow-y-auto bg-[#1A1A1A] text-[#E5E5E5] text-xs p-4 rounded-xl font-mono leading-relaxed border border-[#333]">
            <code>{metaCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      stickyHud={stickyHud}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={resetToDefaults}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      presetRow={<div className="h-4"></div>}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<div />}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The Complete Guide to Open Graph Meta Tags"
          takeaways={OPEN_GRAPH_TAKEAWAYS}
        >
          <OpenGraphPreviewSeoSection />
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
