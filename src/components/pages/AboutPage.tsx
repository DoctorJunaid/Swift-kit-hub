import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { ShieldCheck, Cpu, RefreshCw, Lock, Sparkles } from 'lucide-react';

interface AboutProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const AboutPage: React.FC<AboutProps> = ({ route, currencySymbol = '$' }) => {
  return (
    <div className="space-y-8">
      {/* Editorial Mission */}
      <div className="bg-surface rounded-card p-6 sm:p-8 border border-border shadow-subtle">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-3">
          Our Mission: Deterministic E-Commerce Financial Intelligence
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl mb-6">
          Online selling has become extraordinarily complex. Between shifting marketplace referral tiers, payment gateway percentage spreads, creator affiliate splits, and ad auction CPM inflation, online sellers frequently scale revenue while losing net cash. We engineered this tool hub to provide instant, mathematically transparent certainty.
        </p>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="p-4 bg-slate-50 rounded-input border border-border">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs mb-1.5">
              <RefreshCw className="w-4 h-4 text-brand-600" />
              <span>Bi-Annual Fee Audits (Verified October 2026)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every platform default fee is audited directly against official published seller fee schedules across TikTok Shop, Etsy, Shopify, Stripe, PayPal, and Gumroad.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-input border border-border">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs mb-1.5">
              <Cpu className="w-4 h-4 text-emerald-600" />
              <span>100% Client-Side Privacy Architecture</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Zero pricing, cost, or margin data ever touches a database or server. All formulas execute locally in your browser's JavaScript sandbox in under 16ms.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-input border border-border">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs mb-1.5">
              <Lock className="w-4 h-4 text-amber-600" />
              <span>Pre-Filled + 100% Editable UX</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              We never lock fees into black-box code. If your store has custom negotiated rates or special category exceptions, every fee box is unlocked and editable.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-input border border-border">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs mb-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Zero "AI-Slop" Design Integrity</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Modeled on precision fintech terminals (Stripe, Linear, Refactoring UI). We utilize Swiss hairline grid architecture, high-contrast slate typography, and tabular numerals.
            </p>
          </div>
        </div>
      </div>

      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
