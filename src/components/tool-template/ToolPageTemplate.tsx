import React, { useState } from 'react';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { RouteDefinition } from '../../config/routesData';
import { RotateCcw, Share2, MoreHorizontal, Copy, Check } from 'lucide-react';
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
}) => {
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans antialiased text-left">
      {/* Sticky Mobile HUD (68px, glass blur, z-index 40) */}
      {stickyHud}

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5 flex-1 flex flex-col gap-4 sm:gap-5">
        {/* Title Row (Compact: 56px desktop, 44px phone) */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-[var(--line)]">
          <div>
            <nav className="font-mono text-[11px] sm:text-[12px] text-[var(--ink-3)] mb-0.5 truncate" aria-label="Breadcrumb">
              <a href="/" className="hover:underline">Home</a> &gt; <a href="/category/marketing-advertising-calculators" className="hover:underline">Marketing &amp; Ads</a> &gt; <span className="text-[var(--ink)]">{route.shortTitle || 'ROAS Calculator'}</span>
            </nav>
            <h1 className="font-display font-extrabold text-[20px] sm:text-[24px] lg:text-[28px] text-[var(--ink)] tracking-[-0.03em] leading-tight">
              {route.shortTitle || 'ROAS Calculator'}
              <span className="sr-only">: Calculate Break-Even ROAS and Ad Profit</span>
            </h1>
          </div>

          {/* Title Row Actions */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            {/* Mode Toggle (Segmented control) */}
            <div className="hidden sm:inline-flex p-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs font-semibold">
              <button
                type="button"
                onClick={() => onModeChange('unit-order')}
                className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  mode === 'unit-order'
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                Per Order
              </button>
              <button
                type="button"
                onClick={() => onModeChange('total-campaign')}
                className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  mode === 'total-campaign'
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                Campaign Totals
              </button>
            </div>

            {/* Desktop Reset & Share */}
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink-2)] transition-all cursor-pointer"
                title="Reset to defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--brand)] border border-[var(--line-strong)] font-semibold shadow-2xs transition-all cursor-pointer"
                title="Copy shareable scenario link"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link Copied!' : 'Share Link'}</span>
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
                <div className="absolute right-0 top-full mt-1 w-44 rounded-[14px] bg-[var(--surface)] border border-[var(--line-strong)] shadow-xl p-1.5 z-50 text-left text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setShowMobileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[8px] hover:bg-[var(--surface-2)] text-[var(--ink)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onShare();
                      setShowMobileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-[8px] hover:bg-[var(--surface-2)] text-[var(--ink)]"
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
        <div className="sm:hidden w-full p-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] flex font-mono text-xs font-semibold">
          <button
            type="button"
            onClick={() => onModeChange('unit-order')}
            className={`flex-1 py-2 rounded-full transition-all cursor-pointer text-center ${
              mode === 'unit-order'
                ? 'bg-[#111113] text-white shadow-2xs'
                : 'text-[var(--ink-2)]'
            }`}
          >
            Per Order
          </button>
          <button
            type="button"
            onClick={() => onModeChange('total-campaign')}
            className={`flex-1 py-2 rounded-full transition-all cursor-pointer text-center ${
              mode === 'total-campaign'
                ? 'bg-[#111113] text-white shadow-2xs'
                : 'text-[var(--ink-2)]'
            }`}
          >
            Campaign Totals
          </button>
        </div>

        {/* Unified Preset Controls Row (48px height) */}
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
        <section aria-label="In-Depth Campaign Analysis" className="w-full mt-2">
          {analysisTabs}
        </section>

        {/* Recommended Tools Rail (Slim, 88px cards) */}
        {recommendedRail && (
          <section aria-label="Recommended Media Stack" className="w-full mt-4">
            {recommendedRail}
          </section>
        )}

        {/* Collapsed Guide Accordion (Full SEO content in DOM) */}
        {guideSection && (
          <section aria-label="Editorial & Formula Guide" className="w-full mt-4">
            {guideSection}
          </section>
        )}

        {/* Related Tools Rail */}
        {relatedSection && (
          <section aria-label="Related Calculators" className="w-full mt-4">
            {relatedSection}
          </section>
        )}
      </div>
    </div>
  );
};
