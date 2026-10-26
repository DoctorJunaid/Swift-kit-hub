import React, { useState } from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { CATEGORIES } from '../../config/categories';
import { ArrowRight, ArrowUp, ChevronDown, Lock, Zap } from 'lucide-react';

export const Footer: React.FC = () => {
  const coreRoutes = ALL_ROUTES.filter((r) => r.category === 'core');
  const platformRoutes = ALL_ROUTES.filter((r) => r.category === 'platform');
  const guideRoutes = ALL_ROUTES.filter((r) => r.category === 'guide');
  const legalRoutes = ALL_ROUTES.filter((r) => r.category === 'legal');

  const [openMobileCol, setOpenMobileCol] = useState<string | null>('core');

  const toggleCol = (id: string) => {
    setOpenMobileCol((prev) => (prev === id ? null : id));
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#111113] text-[#F3F2EE] border-t border-white/10 pt-12 sm:pt-16 pb-safe-page overflow-hidden text-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Top Workbench Status Banner */}
        <div className="p-5 sm:p-7 rounded-[24px] bg-[#1B1B1F] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 mb-10 sm:mb-14">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#FFC21A] text-[#14120A] flex items-center justify-center shrink-0 font-display font-extrabold text-lg shadow-sm">
              <Zap className="w-5 h-5 fill-[#14120A]" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-base sm:text-lg tracking-tight flex flex-wrap items-center gap-2.5">
                <span>SwiftKitHub • The Client-Side Workbench</span>
              </div>
              <p className="text-white/65 text-xs sm:text-sm mt-1 leading-relaxed max-w-2xl">
                72 online tools &amp; 15 deterministic calculators running 100% inside your browser. Zero server storage, zero signup walls.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <a
              href="/tools"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full bg-[#FFC21A] hover:bg-[#FFB300] text-[#14120A] font-display font-bold text-xs transition-colors"
            >
              <span>All 72 Tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/ecommerce-formulas-guide"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-medium border border-white/10 transition-colors"
            >
              <span>Formulas Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* MOBILE (<768px): Collapsible Accordion Link Sections */}
        <div className="md:hidden divide-y divide-white/10 border-y border-white/10 mb-8">
          {/* Mobile Section 1: Core ROAS & Profit */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('core')}
              aria-expanded={openMobileCol === 'core'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#FFC21A] cursor-pointer"
            >
              <span>Core ROAS &amp; Profit</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'core' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'core' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {coreRoutes.map((r) => (
                  <li key={r.slug || 'home'}>
                    <a
                      href={r.path}
                      className="block py-1 text-white/75 hover:text-white transition-colors"
                    >
                      {r.targetKeyword}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/tools" className="block py-1 text-[#FFC21A] font-medium">
                    Full Tool Directory →
                  </a>
                </li>
              </ul>
            )}
          </div>

          {/* Mobile Section 2: 2026 Fee Calculators */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('platform')}
              aria-expanded={openMobileCol === 'platform'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white/90 cursor-pointer"
            >
              <span>2026 Fee Calculators</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'platform' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'platform' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {platformRoutes.map((r) => (
                  <li key={r.slug}>
                    <a
                      href={r.path}
                      className="block py-1 text-white/75 hover:text-white transition-colors"
                    >
                      {r.targetKeyword}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Mobile Section 3: 10 Utility Suites */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('suites')}
              aria-expanded={openMobileCol === 'suites'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white/90 cursor-pointer"
            >
              <span>10 Utility Suites</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'suites' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'suites' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <a
                      href={cat.path}
                      className="block py-1 text-white/75 hover:text-white transition-colors"
                    >
                      {cat.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Mobile Section 4: Guides & Legal */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('legal')}
              aria-expanded={openMobileCol === 'legal'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white/90 cursor-pointer"
            >
              <span>Guides, Trust &amp; Legal</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'legal' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'legal' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {guideRoutes.map((r) => (
                  <li key={r.slug}>
                    <a
                      href={r.path}
                      className="block py-1 text-white/75 hover:text-white transition-colors"
                    >
                      {r.targetKeyword}
                    </a>
                  </li>
                ))}
                {legalRoutes.map((r) => (
                  <li key={r.slug}>
                    <a
                      href={r.path}
                      className="block py-1 text-white/75 hover:text-white transition-colors"
                    >
                      {r.targetKeyword}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* TABLET & DESKTOP (>=768px): 5-Column Directory Grid */}
        <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-8 mb-14">
          {/* Col 1: Core ROAS & Profit */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-[#FFC21A] uppercase tracking-[0.08em] mb-4">
              Core ROAS &amp; Profit
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {coreRoutes.map((r) => (
                <li key={r.slug || 'home'}>
                  <a
                    href={r.path}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
              <li>
                <a href="/tools" className="text-[#FFC21A] hover:underline font-medium">
                  Full Tool Directory →
                </a>
              </li>
            </ul>
          </div>

          {/* Col 2: Platform Fee Calculators */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              2026 Fee Calculators
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {platformRoutes.map((r) => (
                <li key={r.slug}>
                  <a
                    href={r.path}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Tool Suites */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              10 Utility Suites
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <a
                    href={cat.path}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Guides & More Suites */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Guides &amp; Research
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {guideRoutes.map((r) => (
                <li key={r.slug}>
                  <a
                    href={r.path}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
              {CATEGORIES.slice(7).map((cat) => (
                <li key={cat.id}>
                  <a
                    href={cat.path}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 5: Trust & Legal */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Trust &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {legalRoutes.map((r) => (
                <li key={r.slug}>
                  <a
                    href={r.path}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 p-3 rounded-xl bg-white/[0.04] border border-white/10 font-mono text-[11px] text-white/60 space-y-1">
              <div className="flex items-center gap-1.5 text-[#12B76A] font-bold">
                <Lock className="w-3 h-3" />
                <span>100% Client-Side</span>
              </div>
              <div>0 KB server upload. Keyboard shortcut: ⌘K</div>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimers & Back-to-Top */}
        <div className="pt-6 pb-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-white/55 text-xs gap-4">
          <p className="max-w-3xl text-center md:text-left leading-relaxed">
            © 2026 SwiftKitHub. Financial outputs are deterministic estimates based on user inputs and published 2026 merchant fee schedules. For educational and modeling purposes only.
          </p>
          <p className="text-center md:text-left mt-2 text-white/35">
            Built &amp; designed by{' '}
            <a
              href="https://muhammadjunaid.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/55 hover:text-[#FFC21A] transition-colors underline underline-offset-2"
            >
              Muhammad Junaid
            </a>
            {' '}— Full Stack Engineer
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-[11px] shrink-0">
            <a href="/privacy-policy" className="hover:text-white transition-colors py-1">
              Privacy
            </a>
            <span>•</span>
            <a href="/terms-of-service" className="hover:text-white transition-colors py-1">
              Terms
            </a>
            <span>•</span>
            <a href="/contact" className="hover:text-white transition-colors py-1">
              Contact
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/10 hover:bg-[#FFC21A] text-white hover:text-[#14120A] font-mono text-[11px] font-semibold transition-colors cursor-pointer ml-1"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Giant Wordmark Bleeding Off the Bottom Edge */}
      <div
        aria-hidden="true"
        className="select-none pointer-events-none w-full overflow-hidden flex justify-center leading-none -mb-[0.18em]"
      >
        <span
          className="font-display font-extrabold tracking-[-0.055em] text-white/[0.045] whitespace-nowrap"
          style={{ fontSize: 'clamp(4.2rem, 15.5vw, 15.5rem)' }}
        >
          SwiftKitHub
        </span>
      </div>
    </footer>
  );
};
