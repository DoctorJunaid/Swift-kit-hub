import React from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { Shield, ArrowRight } from 'lucide-react';

export const Footer: React.FC = () => {
  const coreRoutes = ALL_ROUTES.filter(r => r.category === 'core');
  const platformRoutes = ALL_ROUTES.filter(r => r.category === 'platform');
  const guideRoutes = ALL_ROUTES.filter(r => r.category === 'guide');
  const legalRoutes = ALL_ROUTES.filter(r => r.category === 'legal');

  return (
    <footer className="bg-[#001e1d] text-white border-t border-white/10 mt-20 pt-14 pb-16 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Info Banner with Proper Colored Brand Logo */}
        <div className="p-6 rounded-2xl bg-[#002724] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-5 mb-14 shadow-lg">
          <div className="flex items-center space-x-4">
            {/* Proper Colored Brand Logo */}
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15 shadow-sm">
              <svg className="w-7 h-7" viewBox="0 0 28 28" fill="none">
                <path d="M4 5H20L16 10H0L4 5Z" fill="#34d399" />
                <path d="M7 11H23L19 16H3L7 11Z" fill="#a7f3d0" />
                <path d="M10 17H26L22 22H6L10 17Z" fill="#ffffff" />
              </svg>
            </div>
            <div>
              <div className="font-semibold text-white text-sm sm:text-base tracking-tight flex items-center space-x-2">
                <span>Verified 2026 Unit Economics & Fee Schedules</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-medium border border-emerald-500/30">
                  Live Audits
                </span>
              </div>
              <p className="text-white/60 font-normal text-xs sm:text-sm mt-0.5 leading-relaxed">
                Pre-filled from official marketplace fee terms. 100% client-side deterministic execution — zero financial data stored or transmitted.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <a
              href="/ecommerce-formulas-guide"
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/15 transition-colors"
            >
              <span>Formula Reference Guide</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </a>
          </div>
        </div>

        {/* 4-Column Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
          {/* Core Tools */}
          <div>
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4 text-emerald-400">
              Core ROAS & Profit Tools
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {coreRoutes.map(r => (
                <li key={r.slug || 'home'}>
                  <a href={r.path} className="text-white/65 hover:text-white transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Fee Tools */}
          <div>
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4 text-emerald-400">
              Platform Fee Calculators
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {platformRoutes.map(r => (
                <li key={r.slug}>
                  <a href={r.path} className="text-white/65 hover:text-white transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Comparisons & Research */}
          <div>
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4 text-emerald-400">
              Guides & Comparisons
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {guideRoutes.map(r => (
                <li key={r.slug}>
                  <a href={r.path} className="text-white/65 hover:text-white transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4 text-emerald-400">
              Trust & Legal Compliance
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {legalRoutes.map(r => (
                <li key={r.slug}>
                  <a href={r.path} className="text-white/65 hover:text-white transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimers */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-white/40 font-light text-xs gap-4">
          <p>© 2026 E-Commerce ROAS & Profit OS. Calculations are deterministic mathematical models and do not constitute certified tax, legal, or accounting advice.</p>
          <div className="flex items-center space-x-4">
            <a href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</a>
            <span>•</span>
            <a href="/contact" className="hover:text-white transition-colors">Contact Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

