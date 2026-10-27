import React, { useState } from 'react';
import { CATEGORIES } from '../../config/categories';
import { ArrowRight, ArrowUp, ChevronDown, Lock, Zap, ShieldCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  const [openMobileCol, setOpenMobileCol] = useState<string | null>('suites-1');

  const toggleCol = (id: string) => {
    setOpenMobileCol((prev) => (prev === id ? null : id));
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const suites1to5 = CATEGORIES.slice(0, 5);
  const suites6to10 = CATEGORIES.slice(5, 10);

  const trustLinks = [
    { label: 'Full Tool Directory', path: '/tools' },
    { label: 'Platform Fee Comparison', path: '/compare-platform-fees' },
    { label: 'About SwiftKitHub', path: '/about' },
    { label: 'Privacy Policy', path: '/privacy-policy' },
    { label: 'Terms of Use', path: '/terms-of-service' },
    { label: 'Contact Us', path: '/contact' },
  ];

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
                73 specialized instruments across 10 digital suites. 100% in-browser WebAssembly and V8 execution with zero cloud storage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <a
              href="/tools"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full bg-[#FFC21A] hover:bg-[#FFB300] text-[#14120A] font-display font-bold text-xs transition-colors"
            >
              <span>All 73 Tools</span>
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

        {/* MOBILE (<768px): Semantic Collapsible Sections */}
        <div className="md:hidden divide-y divide-white/10 border-y border-white/10 mb-8">
          {/* Mobile Col 1: Brand & Privacy Guarantee */}
          <div className="py-4">
            <div className="flex items-center gap-2 text-[#12B76A] font-mono text-xs font-bold uppercase tracking-wider mb-2">
              <Lock className="w-3.5 h-3.5" />
              <span>100% Client-Side Privacy Promise</span>
            </div>
            <p className="text-white/65 text-xs leading-relaxed">
              Every tool executes inside your browser&apos;s isolated sandbox. 0 KB server uploads, zero logs, zero signup walls.
            </p>
          </div>

          {/* Mobile Col 2: Core Utility Suites (1–5) */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('suites-1')}
              aria-expanded={openMobileCol === 'suites-1'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#FFC21A] cursor-pointer"
            >
              <span>Utility Suites (Part 1)</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'suites-1' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'suites-1' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {suites1to5.map((cat) => (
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

          {/* Mobile Col 3: Core Utility Suites (6–10) */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('suites-2')}
              aria-expanded={openMobileCol === 'suites-2'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white/90 cursor-pointer"
            >
              <span>Utility Suites (Part 2)</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'suites-2' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'suites-2' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {suites6to10.map((cat) => (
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

          {/* Mobile Col 4: Guides, Trust & Legal */}
          <div>
            <button
              type="button"
              onClick={() => toggleCol('trust')}
              aria-expanded={openMobileCol === 'trust'}
              className="w-full min-h-[52px] py-3 flex items-center justify-between text-left font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white/90 cursor-pointer"
            >
              <span>Guides, Trust &amp; Legal</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMobileCol === 'trust' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileCol === 'trust' && (
              <ul className="pb-4 space-y-2.5 text-sm">
                {trustLinks.map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      className="block py-1 text-white/75 hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* TABLET & DESKTOP (>=768px): Clean 4-Column Semantic Hierarchy */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-14">
          {/* Column 1: Brand & Privacy Promise */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] font-semibold text-[#FFC21A] uppercase tracking-[0.08em]">
              Brand &amp; Privacy Promise
            </h3>
            <p className="text-white/65 text-xs sm:text-sm leading-relaxed">
              SwiftKitHub is engineered for speed, privacy, and mathematical certainty. Calculations and file transformations execute strictly in your local browser sandbox.
            </p>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5 font-mono text-[11px]">
              <div className="flex items-center gap-2 text-[#12B76A] font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>100% Client-Side Engine</span>
              </div>
              <div className="text-white/70">
                0 KB server upload. Zero remote database telemetry.
              </div>
              <div className="flex items-center gap-2 text-white/50 pt-1 border-t border-white/10">
                <Cpu className="w-3.5 h-3.5 text-[#FFC21A]" />
                <span>WebAssembly &amp; V8 Local Engine</span>
              </div>
            </div>
          </div>

          {/* Column 2: Core Utility Suites (1–5) */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Core Utility Suites (1–5)
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {suites1to5.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={cat.path}
                    className="text-white/65 hover:text-white transition-colors block py-0.5"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Utility Suites (6–10) */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Core Utility Suites (6–10)
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {suites6to10.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={cat.path}
                    className="text-white/65 hover:text-white transition-colors block py-0.5"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Guides, Trust & Legal */}
          <div>
            <h3 className="font-mono text-[11px] font-semibold text-white/90 uppercase tracking-[0.08em] mb-4">
              Guides, Trust &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {trustLinks.map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    className="text-white/65 hover:text-white transition-colors block py-0.5"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/10 font-mono text-[11px] text-white/45">
              Keyboard Shortcut: <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">⌘K</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">/</kbd>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimers & Back-to-Top */}
        <div className="pt-6 pb-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-white/55 text-xs gap-4">
          <p className="max-w-2xl text-center md:text-left leading-relaxed">
            © 2026 SwiftKitHub. 100% Client-Side Privacy Guaranteed. Financial outputs are deterministic estimates based on user inputs and published 2026 merchant fee schedules.
          </p>
          <p className="text-center md:text-left text-white/40">
            Built &amp; designed by{' '}
            <a
              href="https://muhammadjunaid.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-[#FFC21A] transition-colors underline underline-offset-2"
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
              aria-label="Scroll to top of page"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-white/10 hover:bg-[#FFC21A] text-white hover:text-[#14120A] font-mono text-[11px] font-semibold transition-colors cursor-pointer ml-1"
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
