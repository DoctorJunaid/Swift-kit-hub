import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { RotateCcw, Share2, MoreHorizontal, Check, ShieldCheck } from 'lucide-react';
import { CalculationMode } from '../../stores/roasStore';

interface ToolPageTemplateProps {
  route: RouteDefinition;
  mode: CalculationMode;
  onModeChange: (mode: CalculationMode) => void;
  onReset: () => void;
  onShare: () => void;
  presetRow: React.ReactNode;
  inputsPanel: React.ReactNode;
  resultPanel: React.ReactNode;
  stickyHud?: React.ReactNode;
  analysisTabs: React.ReactNode;
  recommendedRail?: React.ReactNode;
  guideSection?: React.ReactNode;
  relatedSection?: React.ReactNode;
  copiedLink?: boolean;
  showModeToggle?: boolean;
  modeLabels?: { unit: string; campaign: string };
}

export const ToolPageTemplate: React.FC<ToolPageTemplateProps> = ({
  route,
  mode,
  onModeChange,
  onReset,
  onShare,
  presetRow,
  inputsPanel,
  resultPanel,
  stickyHud,
  analysisTabs,
  recommendedRail,
  guideSection,
  relatedSection,
  copiedLink = false,
  showModeToggle = true,
  modeLabels = { unit: 'Per Order', campaign: 'Campaign Totals' },
}) => {
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);

  const categoryMap: Record<string, { label: string; path: string }> = {
    commerce: { label: 'E-Commerce & Shopify', path: '/category/ecommerce-shopify-calculators' },
    core: { label: 'Marketing & Ads', path: '/category/marketing-advertising-calculators' },
    platform: { label: 'E-Commerce & Shopify', path: '/category/ecommerce-shopify-calculators' },
    guide: { label: 'Guides & Formulas', path: '/tools' },
    everyday: { label: 'Everyday Calculators', path: '/category/everyday-calculators' },
  };
  const categoryInfo = categoryMap[route.category] || {
    label: 'Marketing & Ads',
    path: '/category/marketing-advertising-calculators',
  };

  return (
    <div className="w-full min-h-screen bg-workbench-dots relative flex flex-col text-[var(--ink)] font-sans antialiased selection:bg-[#FFC21A]/30 text-left">
      {/* Subtle Radial Paper Vignette matching Home Page */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, transparent 45%, rgba(14,14,16,0.035) 100%)',
        }}
      />

      {/* Sticky Mobile HUD (Obsidian Glass bar on <1024px) */}
      {stickyHud}

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-6 pb-28 md:pb-12 flex-1 flex flex-col gap-4 sm:gap-6">
        {/* Title Row (Compact & Aligned: Breadcrumb + H1 on left, Actions on right) */}
        <section className="flex items-center justify-between gap-3 pb-2.5 sm:pb-3 border-b border-[var(--line)]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <nav className="font-mono text-[11px] sm:text-[12px] text-[var(--ink-3)] truncate" aria-label="Breadcrumb">
                <a href="/" className="hover:underline">Home</a> &gt; <a href={categoryInfo.path} className="hover:underline">{categoryInfo.label}</a> &gt; <span className="text-[var(--ink)] font-medium">{route.shortTitle || route.targetKeyword || 'ROAS Calculator'}</span>
              </nav>
            </div>

            <h1 className="font-display font-extrabold text-[19px] sm:text-[28px] lg:text-[32px] text-[var(--ink)] tracking-[-0.035em] leading-[1.05] truncate">
              {route.shortTitle || (route.targetKeyword ? route.targetKeyword.replace(/ (Calculator|Online|Free|No Ads|No Signup)/gi, '').trim() : 'ROAS & Ad Profit')}{' '}
              <span className="font-serif italic font-normal text-[var(--ink)]">Workbench.</span>
              <span className="sr-only">: {route.h1 || 'Calculate Break-Even ROAS and Ad Profit'}</span>
            </h1>
          </div>

          {/* Title Row Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Mode Toggle (Segmented Control matching Home) */}
            {showModeToggle && (
              <div className="hidden sm:inline-flex p-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs font-bold gap-1">
                <button
                  type="button"
                  onClick={() => onModeChange('unit-order')}
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    mode === 'unit-order'
                      ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {modeLabels.unit}
                </button>
                <button
                  type="button"
                  onClick={() => onModeChange('total-campaign')}
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    mode === 'total-campaign'
                      ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {modeLabels.campaign}
                </button>
              </div>
            )}

            {/* Desktop Reset & Share */}
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink-2)] transition-all cursor-pointer shadow-2xs font-semibold"
                title="Reset to defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#111113] hover:bg-[#FFC21A] text-[#FFC21A] hover:text-[#14120A] border border-[#111113] hover:border-[#E5CE52] font-bold shadow-xs transition-all cursor-pointer"
                title="Copy shareable scenario link"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link Copied!' : 'Share Scenario'}</span>
              </button>
            </div>

            {/* Mobile Overflow Menu Button */}
            <div className="relative sm:hidden">
              <button
                type="button"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--ink)] flex items-center justify-center border border-[var(--line)] cursor-pointer"
                aria-label="More actions"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMobileMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-xl p-1.5 z-50 text-left text-xs font-mono animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setShowMobileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[10px] hover:bg-[var(--surface-2)] text-[var(--ink)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[var(--ink-2)]" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onShare();
                      setShowMobileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[10px] hover:bg-[var(--surface-2)] text-[var(--ink)] font-bold text-[#FFC21A]"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Scenario</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Mobile Full-Width Segmented Mode Switcher */}
        {showModeToggle && (
          <div className="sm:hidden w-full p-1 rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] flex font-mono text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => onModeChange('unit-order')}
              className={`flex-1 py-2 rounded-[10px] transition-all cursor-pointer text-center ${
                mode === 'unit-order'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)]'
              }`}
            >
              {modeLabels.unit}
            </button>
            <button
              type="button"
              onClick={() => onModeChange('total-campaign')}
              className={`flex-1 py-2 rounded-[10px] transition-all cursor-pointer text-center ${
                mode === 'total-campaign'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)]'
              }`}
            >
              {modeLabels.campaign}
            </button>
          </div>
        )}

        {/* Unified Preset Controls Row */}
        {presetRow}

        {/* Primary Workbench Grid (First Viewport: Inputs 5/12 | Results 7/12) */}
        <section
          aria-label="Calculator Workbench"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          {/* Left Column: Inputs Panel (5 cols on desktop) */}
          <div className="lg:col-span-5 flex flex-col">{inputsPanel}</div>

          {/* Right Column: Results Panel (7 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col">{resultPanel}</div>
        </section>

        {/* Progressive Disclosure: Analysis Tabs Panel */}
        <section aria-label="In-Depth Campaign Analysis" className="w-full">
          {analysisTabs}
        </section>

        {/* Sentinel boundary marking the end of calculator inputs and outputs (HUD disappears past this point) */}
        <div id="calculator-workbench-boundary" className="w-full h-px pointer-events-none" aria-hidden="true" />

        {/* Recommended Tools Rail (Slim cards) */}
        {recommendedRail && (
          <section aria-label="Recommended Media Stack" className="w-full">
            {recommendedRail}
          </section>
        )}

        {/* Collapsed Guide Accordion (Full SEO content in DOM) */}
        {guideSection && (
          <section aria-label="Editorial & Formula Guide" className="w-full">
            {guideSection}
          </section>
        )}

        {/* Related Tools Rail */}
        {relatedSection && (
          <section aria-label="Related Calculators" className="w-full">
            {relatedSection}
          </section>
        )}
      </div>
    </div>
  );
};
