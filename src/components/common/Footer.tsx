import React from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { ArrowRight } from 'lucide-react';

export const Footer: React.FC = () => {
  const coreRoutes = ALL_ROUTES.filter(r => r.category === 'core');
  const platformRoutes = ALL_ROUTES.filter(r => r.category === 'platform');
  const guideRoutes = ALL_ROUTES.filter(r => r.category === 'guide');
  const legalRoutes = ALL_ROUTES.filter(r => r.category === 'legal');

  return (
    <footer className="bg-[#1B1B1B] text-white border-t border-[#3D3D3D] mt-20 pt-14 pb-16 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Info Banner with Matte Black & Charcoal Card */}
        <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#3D3D3D] flex flex-col md:flex-row items-center justify-between gap-5 mb-14 shadow-lg">
          <div className="flex items-center space-x-4">
            {/* Monochrome Brand Logo */}
            <div className="w-12 h-12 rounded-xl bg-[#3D3D3D]/50 flex items-center justify-center shrink-0 border border-[#3D3D3D] shadow-sm">
              <svg className="w-7 h-7" viewBox="0 0 28 28" fill="none">
                <path d="M4 5H20L16 10H0L4 5Z" fill="#FFFFFF" />
                <path d="M7 11H23L19 16H3L7 11Z" fill="#A3A3A3" />
                <path d="M10 17H26L22 22H6L10 17Z" fill="#3D3D3D" />
              </svg>
            </div>
            <div>
              <div className="font-semibold text-white text-sm sm:text-base tracking-tight flex items-center space-x-2">
                <span>E-Commerce Unit Economics & Fee Schedules</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#3D3D3D] text-[#FFFFFF] text-[10px] font-medium border border-white/20">
                  Published Terms
                </span>
              </div>
              <p className="text-white/60 font-normal text-xs sm:text-sm mt-0.5 leading-relaxed">
                Pre-filled from documented marketplace fee terms. 100% client-side deterministic execution — zero financial data stored or transmitted.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <a
              href="/ecommerce-formulas-guide"
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#3D3D3D] hover:bg-[#4D4D4D] text-white font-medium text-xs border border-white/20 transition-colors"
            >
              <span>Formula Reference Guide</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </a>
          </div>
        </div>

        {/* 4-Column Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
          {/* Core Tools */}
          <div>
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4">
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
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4">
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
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4">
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
            <h3 className="font-semibold text-white text-[11px] uppercase tracking-wider mb-4">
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
        <div className="pt-8 border-t border-[#3D3D3D] flex flex-col md:flex-row items-center justify-between text-white/40 font-light text-xs gap-4">
          <p>© 2026 SwiftKitHub. Financial outputs are estimates based on user inputs and documented platform fee assumptions. They are intended for educational and modeling purposes only and do not constitute certified tax, legal, or accounting advice.</p>
          <div className="flex items-center space-x-4">
            <a href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="/terms-of-service" className="hover:text-white transition-colors">Terms of Use</a>
            <span>•</span>
            <a href="/contact" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

