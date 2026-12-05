import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { RotateCcw, Share2, MoreHorizontal, Check, ShieldCheck, Printer, Code2 } from 'lucide-react';
import { CalculationMode } from '../../stores/roasStore';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { ALL_REGISTRY_TOOLS } from '../../lib/tools-registry';
import { EmbedModal } from '../calculator/EmbedModal';
import { getPartnerOfferForSlug } from '../../config/partnerOffers';
import { ContextualPartnerCard } from '../common/ContextualPartnerCard';
import { SwiftKitHubLockup, SwiftKitHubMark, SwiftKitHubWordmark } from '../common/BrandIcons';

export interface ToolPageTemplateProps {
  route?: RouteDefinition;
  title?: string;
  subtitle?: string;
  badge?: string;
  categoryName?: string;
  categorySlug?: string;
  takeaways?: string[];
  mode?: CalculationMode | 'unit' | 'campaign';
  onModeChange?: (mode: CalculationMode) => void;
  onReset?: () => void;
  onShare?: () => void;
  scenarioVault?: React.ReactNode;
  presetRow?: React.ReactNode;
  inputsPanel?: React.ReactNode;
  resultPanel?: React.ReactNode;
  stickyHud?: React.ReactNode;
  analysisTabs?: React.ReactNode;
  recommendedRail?: React.ReactNode;
  guideSection?: React.ReactNode;
  relatedSection?: React.ReactNode;
  seoContent?: React.ReactNode;
  copiedLink?: boolean;
  showModeToggle?: boolean;
  modeLabels?: { unit: string; campaign: string };
  children?: React.ReactNode;
  currencySymbol?: string;
  badgeText?: string;
  theme?: 'light' | 'dark';
  actions?: React.ReactNode;
}

export const ToolPageTemplate: React.FC<ToolPageTemplateProps> = ({
  route,
  title,
  subtitle,
  categoryName,
  categorySlug,
  takeaways,
  mode = 'unit-order',
  onModeChange,
  onReset,
  onShare,
  scenarioVault,
  presetRow,
  inputsPanel,
  resultPanel,
  stickyHud,
  analysisTabs,
  recommendedRail,
  guideSection,
  relatedSection,
  seoContent,
  copiedLink = false,
  showModeToggle = true,
  modeLabels = { unit: 'Per Order', campaign: 'Campaign Totals' },
  children,
  currencySymbol,
  badgeText,
  theme = 'light',
  actions,
}) => {
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);
  const [isEmbedOpen, setIsEmbedOpen] = useState<boolean>(false);
  const isDark = theme === 'dark';

  const isEmbedMode = typeof window !== 'undefined' && (
    new URLSearchParams(window.location.search).get('embed') === '1' ||
    new URLSearchParams(window.location.search).get('embed') === 'true'
  );

  const safeRoute: RouteDefinition = route || ({
    path: '',
    slug: '',
    title: title || 'Tool',
    shortTitle: title || 'Tool',
    h1: title || 'Tool',
    subtitle: subtitle || '',
    category: (categorySlug as any) || 'tools',
    faqs: [],
  } as any);

  const currentTool = ALL_REGISTRY_TOOLS.find(
    (t) => t.slug === safeRoute.slug || t.id === safeRoute.slug
  );
  const resolvedCategoryName = categoryName || currentTool?.categoryName || 'Marketing & Advertising Calculators';
  const resolvedCategorySlug = categorySlug || currentTool?.categorySlug || 'marketing-advertising-calculators';
  const toolDisplayName = title || currentTool?.name || safeRoute.shortTitle || safeRoute.h1 || 'Calculator';
  const partnerOffer = safeRoute?.slug ? getPartnerOfferForSlug(safeRoute.slug) : null;

  const isFinancialOrCommerce =
    resolvedCategorySlug === 'marketing-advertising-calculators' ||
    resolvedCategorySlug === 'ecommerce-shopify-calculators' ||
    safeRoute.category === 'marketing' ||
    safeRoute.category === 'commerce' ||
    safeRoute.category === 'platform';

  return (
    <div className={`w-full min-h-screen relative flex flex-col font-sans antialiased text-left ${
      isDark
        ? 'bg-[#12131D] text-slate-100 selection:bg-purple-500/30'
        : 'bg-[#F7F5FC] text-[#110E1B] selection:bg-[#6929EC]/15'
    }`}>
      {/* Sticky Mobile HUD */}
      {stickyHud}

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 pb-16 md:pb-12 flex-1 flex flex-col gap-3 md:gap-5">
        {/* Title Row (Responsive: Breadcrumb + H1 on left, Actions on right/wrap) */}
        <section className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b ${
          isDark ? 'border-white/10' : 'border-[#110E1B]/[0.08]'
        }`}>
          <div className="min-w-0 flex-1">
            <Breadcrumbs
              items={[
                { label: 'Seller Calculators', path: '/' },
                { label: toolDisplayName },
              ]}
              className={`text-[11px] mb-0.5 ${isDark ? 'text-stone-400' : 'text-[#86829A]'}`}
            />

            <h1 className={`font-display font-medium text-2xl sm:text-[28px] tracking-[-0.03em] leading-tight break-words ${
              isDark ? 'text-white' : 'text-[#110E1B]'
            }`}>
              {toolDisplayName}
              {safeRoute.h1 && safeRoute.h1 !== toolDisplayName && (
                <span className="sr-only">: {safeRoute.h1}</span>
              )}
            </h1>
          </div>

          {/* Title Row Actions */}
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap sm:flex-nowrap">
            {actions}

            {/* Mode Toggle (Segmented Control matching Home) */}
            {showModeToggle && Boolean(onModeChange) && (
              <div className={`hidden sm:inline-flex p-1 rounded-[10px] border text-xs font-medium gap-1 ${
                isDark ? 'bg-white/10 border-white/10 text-white' : 'bg-white border-[#110E1B]/[0.08] shadow-xs'
              }`}>
                <button
                  type="button"
                  onClick={() => onModeChange?.('unit-order')}
                  className={`px-3 py-1 rounded-[7px] transition-colors cursor-pointer ${
                    mode === 'unit-order'
                      ? 'bg-[#6929EC] text-white shadow-2xs font-semibold'
                      : 'text-[#5E5B70] hover:text-[#110E1B]'
                  }`}
                >
                  {modeLabels.unit}
                </button>
                <button
                  type="button"
                  onClick={() => onModeChange?.('total-campaign')}
                  className={`px-3 py-1 rounded-[7px] transition-colors cursor-pointer ${
                    mode === 'total-campaign'
                      ? 'bg-[#6929EC] text-white shadow-2xs font-semibold'
                      : 'text-[#5E5B70] hover:text-[#110E1B]'
                  }`}
                >
                  {modeLabels.campaign}
                </button>
              </div>
            )}

            {/* Desktop Reset & Share */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-[8px] shadow-2xs transition-colors cursor-pointer border bg-white text-[#3F3B52] border-[#110E1B]/[0.08] hover:bg-[#F7F5FC] hover:text-[#110E1B]"
                title="Reset to defaults"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#86829A]" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-[8px] shadow-2xs transition-colors cursor-pointer border bg-white text-[#3F3B52] border-[#110E1B]/[0.08] hover:bg-[#F7F5FC] hover:text-[#110E1B]"
                title="Copy shareable scenario link"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-[#86829A]" />}
                <span>{copiedLink ? 'Copied' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-[8px] shadow-2xs transition-colors cursor-pointer border bg-white text-[#3F3B52] border-[#110E1B]/[0.08] hover:bg-[#F7F5FC] hover:text-[#110E1B]"
                title="Print or Save PDF Report"
              >
                <Printer className="w-3.5 h-3.5 text-[#86829A]" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEmbedOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-[8px] shadow-2xs transition-colors cursor-pointer border bg-white text-[#3F3B52] border-[#110E1B]/[0.08] hover:bg-[#F7F5FC] hover:text-[#110E1B]"
                title="Embed calculator widget on your blog or website"
              >
                <Code2 className="w-3.5 h-3.5 text-[#86829A]" />
                <span>Embed</span>
              </button>
            </div>

            {/* Mobile Overflow Menu Button */}
            <div className="relative sm:hidden">
              <button
                type="button"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="w-8 h-8 rounded-lg bg-white text-slate-700 flex items-center justify-center border border-slate-300 shadow-xs cursor-pointer"
                aria-label="More actions"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMobileMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-[14px] bg-white border border-slate-200 shadow-xl p-1.5 z-50 text-left text-sm font-sans animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onReset?.();
                      setShowMobileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[8px] hover:bg-slate-50 text-slate-700 font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onShare?.();
                      setShowMobileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[8px] hover:bg-slate-50 text-slate-700 font-medium"
                  >
                    <Share2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Share Scenario</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      window.print();
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[8px] hover:bg-slate-50 text-slate-700 font-medium"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Print Report</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileMenu(false);
                      setIsEmbedOpen(true);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[8px] hover:bg-slate-50 text-slate-700 font-medium"
                  >
                    <Code2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Embed on Site</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Mobile Full-Width Segmented Mode Switcher */}
        {showModeToggle && Boolean(onModeChange) && (
          <div className="sm:hidden w-full p-1 rounded-[10px] bg-white border border-[#110E1B]/[0.08] flex text-xs font-medium gap-1 shadow-xs">
            <button
              type="button"
              onClick={() => onModeChange?.('unit-order')}
              className={`flex-1 py-1.5 rounded-[7px] transition-colors cursor-pointer text-center ${
                mode === 'unit-order'
                  ? 'bg-[#6929EC] text-white font-semibold shadow-2xs'
                  : 'text-[#5E5B70]'
              }`}
            >
              {modeLabels.unit}
            </button>
            <button
              type="button"
              onClick={() => onModeChange?.('total-campaign')}
              className={`flex-1 py-1.5 rounded-[7px] transition-colors cursor-pointer text-center ${
                mode === 'total-campaign'
                  ? 'bg-[#6929EC] text-white font-semibold shadow-2xs'
                  : 'text-[#5E5B70]'
              }`}
            >
              {modeLabels.campaign}
            </button>
          </div>
        )}

        {/* Printable Executive Report Header (Visible Only in Print & PDF Export) */}
        <div className="hidden print:flex flex-col border-b-2 border-slate-900 pb-3 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="mb-1.5">
                <SwiftKitHubLockup size="sm" />
              </div>
              <div className="font-mono text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                {isFinancialOrCommerce
                  ? 'SwiftKitHub Official Financial & Calculation Audit Report'
                  : 'SwiftKitHub Official Technical Specification Report'}
              </div>
              <h1 className="font-display font-bold text-xl text-black">
                {safeRoute.h1 || safeRoute.title}
              </h1>
            </div>
            <div className="text-right font-mono text-[11px] text-slate-600">
              <div>URL: https://swiftkithub.com{safeRoute.path}</div>
              <div>Security: 100% In-Browser Execution • Zero Server Transmission</div>
            </div>
          </div>
        </div>

        {/* Client-Side Scenario Vault & Snapshot Switcher (Hidden in Embed Mode) */}
        {!isEmbedMode && (
          <div>
            {scenarioVault}
          </div>
        )}

        {/* Unified Preset Controls Row */}
        {presetRow}

        {/* Primary Workbench Grid (First Viewport: Inputs 5/12 | Results 7/12) */}
        {(inputsPanel || resultPanel) && (
          <section
            aria-label="Calculator Workbench"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            {/* Left Column: Inputs Panel (5 cols on desktop) */}
            <div className="lg:col-span-5 flex flex-col">{inputsPanel}</div>

            {/* Right Column: Results Panel (7 cols on desktop) */}
            <div className="lg:col-span-7 flex flex-col">{resultPanel}</div>
          </section>
        )}

        {/* Custom Workbench Content (Placed at Top of Page) */}
        {children}

        {/* Progressive Disclosure: Analysis Tabs Panel */}
        {analysisTabs && (
          <section aria-label="In-Depth Campaign Analysis" className="w-full">
            {analysisTabs}
          </section>
        )}

        {/* Embedded Mode Attribution & Full App Pill */}
        {isEmbedMode && (
          <div className="mt-2 py-2 px-3 rounded-xl bg-slate-100 border border-slate-200/80 text-xs text-slate-500 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <span>Powered by</span>
              <SwiftKitHubMark className="h-4 w-auto" />
              <SwiftKitHubWordmark className="h-3.5 w-auto" />
            </span>
            <a
              href={`https://swiftkithub.com${safeRoute.path}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 font-semibold inline-flex items-center gap-1"
            >
              Open Full Interactive Calculator ↗
            </a>
          </div>
        )}

        {/* Sentinel boundary marking the end of calculator inputs and outputs (HUD disappears past this point) */}
        <div id="calculator-workbench-boundary" className="w-full h-px pointer-events-none" aria-hidden="true" />

        {/* Contextual B2B Partner Recommendation (Respectful Zero-Ad Monetization) */}
        {!isEmbedMode && partnerOffer && (
          <section aria-label="Partner Recommendation" className="w-full">
            <ContextualPartnerCard offer={partnerOffer} />
          </section>
        )}

        {/* Recommended Sibling Tools Rail (Hidden in Embed Mode) */}
        {!isEmbedMode && recommendedRail && (
          <section aria-label="Recommended Sibling Instruments" className="w-full">
            {recommendedRail}
          </section>
        )}

        {/* Collapsed Guide Accordion (Hidden in Embed Mode) */}
        {!isEmbedMode && guideSection && (
          <section aria-label="Editorial & Formula Guide" className="w-full">
            {guideSection}
          </section>
        )}

        {/* Related Sibling Tools Section (Hidden in Embed Mode) */}
        {!isEmbedMode && (relatedSection || seoContent) && (
          <section aria-label="Related Sibling Instruments" className="w-full">
            {relatedSection || seoContent}
          </section>
        )}
      </div>

      <EmbedModal
        isOpen={isEmbedOpen}
        onClose={() => setIsEmbedOpen(false)}
        toolName={toolDisplayName}
        toolPath={safeRoute.path}
        currencySymbol={currencySymbol}
      />
    </div>
  );
};
