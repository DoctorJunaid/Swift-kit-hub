import React from 'react';
import { ALL_ROUTES } from '../../config/routesData';
import { Shield, Lock, FileText, Mail, Info } from 'lucide-react';

export const Footer: React.FC = () => {
  const coreRoutes = ALL_ROUTES.filter(r => r.category === 'core');
  const platformRoutes = ALL_ROUTES.filter(r => r.category === 'platform');
  const guideRoutes = ALL_ROUTES.filter(r => r.category === 'guide');
  const legalRoutes = ALL_ROUTES.filter(r => r.category === 'legal');

  return (
    <footer className="bg-surface border-t border-border mt-16 pt-12 pb-16 text-xs text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Info Banner */}
        <div className="p-5 rounded-2xl bg-subtle border border-border flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          <div className="flex items-center space-x-3 text-slate-800">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-slate-900 text-sm sm:text-base">Verified October 2026 Fee Schedules</div>
              <p className="text-slate-500 font-light text-xs sm:text-sm">
                Pre-filled from official marketplace fee terms. 100% client-side execution — zero customer financial data transmitted.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <a
              href="/ecommerce-formulas-guide"
              className="text-brand-600 hover:text-brand-700 font-medium text-xs sm:text-sm underline underline-offset-2"
            >
              Formula Reference Guide →
            </a>
          </div>
        </div>

        {/* 4-Column Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Core Tools */}
          <div>
            <h3 className="font-semibold text-slate-900 text-[11px] uppercase tracking-wider mb-3">
              Core ROAS & Profit Tools
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {coreRoutes.map(r => (
                <li key={r.slug || 'home'}>
                  <a href={r.path} className="text-slate-500 hover:text-slate-900 transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Fee Tools */}
          <div>
            <h3 className="font-semibold text-slate-900 text-[11px] uppercase tracking-wider mb-3">
              Platform Fee Calculators
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {platformRoutes.map(r => (
                <li key={r.slug}>
                  <a href={r.path} className="text-slate-500 hover:text-slate-900 transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Comparisons & Research */}
          <div>
            <h3 className="font-semibold text-slate-900 text-[11px] uppercase tracking-wider mb-3">
              Guides & Comparisons
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {guideRoutes.map(r => (
                <li key={r.slug}>
                  <a href={r.path} className="text-slate-500 hover:text-slate-900 transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <h3 className="font-semibold text-slate-900 text-[11px] uppercase tracking-wider mb-3">
              Trust & Legal Compliance
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {legalRoutes.map(r => (
                <li key={r.slug}>
                  <a href={r.path} className="text-slate-500 hover:text-slate-900 transition-colors font-normal">
                    {r.targetKeyword}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimers */}
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between text-slate-400 font-light text-xs gap-4">
          <p>© 2026 E-Commerce ROAS & Profit Calculator Hub. Calculations are informational estimates and do not constitute certified tax, legal, or accounting advice.</p>
          <div className="flex items-center space-x-4">
            <a href="/privacy-policy" className="hover:text-slate-800">Privacy Policy</a>
            <span>•</span>
            <a href="/terms-of-service" className="hover:text-slate-800">Terms of Service</a>
            <span>•</span>
            <a href="/contact" className="hover:text-slate-800">Contact Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
