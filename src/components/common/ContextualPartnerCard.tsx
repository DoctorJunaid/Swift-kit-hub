import React from 'react';
import { PartnerOffer } from '../../config/partnerOffers';
import { ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';

interface ContextualPartnerCardProps {
  offer: PartnerOffer;
}

export const ContextualPartnerCard: React.FC<ContextualPartnerCardProps> = ({ offer }) => {
  return (
    <aside
      aria-label="Partner recommendation"
      className="rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-all hover:border-slate-300 dark:hover:border-slate-700"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-slate-800 dark:text-slate-100 text-sm shrink-0">
            {offer.logoInitial}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                {offer.badge}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                • Verified Integration
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
              {offer.headline}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              {offer.description}
            </p>
          </div>
        </div>

        <div className="shrink-0 pt-2 sm:pt-0">
          <a
            href={offer.targetUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors shadow-2xs"
          >
            <span>{offer.ctaText}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </aside>
  );
};
