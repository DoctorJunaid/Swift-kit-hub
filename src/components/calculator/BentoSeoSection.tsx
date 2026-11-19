import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import {
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { ALL_REGISTRY_TOOLS, getSiloedRelatedTools, RegistryTool } from '../../lib/tools-registry';
import { OFFICIAL_SOURCES } from '../../config/officialSources';

export interface BentoCardItem {
  id?: string;
  title: string;
  content?: string;
  description?: string;
  tag?: string;
  badge?: string;
}

export interface BentoSeoSectionProps {
  route?: RouteDefinition;
  currencySymbol?: string;
  showRelatedLinks?: boolean;
  badge?: string;
  title?: string;
  subtitle?: string;
  cards?: BentoCardItem[];
}

export const BentoSeoSection: React.FC<BentoSeoSectionProps> = ({
  route,
  currencySymbol = '$',
  showRelatedLinks = true,
  badge,
  title,
  subtitle,
  cards,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // If custom cards are passed directly (e.g. specialized media or audio studio tools)
  if (cards && cards.length > 0) {
    const PASTEL_ACCENTS = [
      { bg: 'bg-[#FEFCE8]', border: 'border-[#FEF08A]', tag: 'bg-[#FEF9C3] text-[#854D0E] border-[#FEF08A]' },
      { bg: 'bg-[#FFF7ED]', border: 'border-[#FED7AA]', tag: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]' },
      { bg: 'bg-[#FFF1F2]', border: 'border-[#FECDD3]', tag: 'bg-[#FFE4E6] text-[#9F1239] border-[#FECDD3]' },
      { bg: 'bg-[#F0F9FF]', border: 'border-[#BAE6FD]', tag: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]' },
    ];

    return (
      <div className="w-full mt-10 pt-8 border-t border-slate-200/80 space-y-6 text-left">
        {badge && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono text-[11px] font-bold uppercase tracking-wider">
            {badge}
          </div>
        )}
        {title && (
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            {subtitle}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {cards.map((card, idx) => {
            const p = PASTEL_ACCENTS[idx % PASTEL_ACCENTS.length];
            return (
              <div
                key={idx}
                className={`p-5 rounded-[22px] ${p.bg} border ${p.border} shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between`}
              >
                <div>
                  {(card.tag || card.badge) && (
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider mb-2.5 border ${p.tag}`}>
                      {card.tag || card.badge}
                    </span>
                  )}
                  <h3 className="font-display font-bold text-base text-slate-900 mb-1.5">
                    {card.title}
                  </h3>
                  <p className="font-sans text-xs text-slate-600 leading-relaxed">
                    {card.content || card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (!route) {
    return null;
  }

  const currentTool: RegistryTool | undefined = ALL_REGISTRY_TOOLS.find(
    (t) => t.slug === route.slug || t.id === route.slug
  );

  const categorySlug = currentTool?.categorySlug || '';
  const categoryName = currentTool?.categoryName || 'Calculators & Digital Tools';
  const toolTitle = currentTool?.name || route.shortTitle || route.h1 || 'Tool';
  const toolFaqs = currentTool?.faqs && currentTool.faqs.length >= 3 ? currentTool.faqs : route.faqs;
  const { workedExample, feeScheduleTable } = route || {};
  const tacticsList = route?.tacticsList || (route as any)?.actionChecklist;

  // Strictly pull sibling tools within the exact same category silo
  const siblingTools: RegistryTool[] = currentTool
    ? getSiloedRelatedTools(currentTool, 6)
    : ALL_REGISTRY_TOOLS.filter(
        (t) => t.categorySlug === categorySlug && t.slug !== route.slug && t.status === 'live'
      ).slice(0, 6);

  const sourceRecord = OFFICIAL_SOURCES[route.slug];

  return (
    <div className="w-full mt-10 pt-8 border-t border-stone-200/80 space-y-8 text-left text-stone-800">
      {sourceRecord && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
              Last verified: {sourceRecord.verifiedDate}
            </span>
            <span>
              Primary source:{' '}
              {sourceRecord.sourceUrl.startsWith('http') ? (
                <a
                  href={sourceRecord.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-slate-900 underline decoration-slate-300 hover:text-emerald-700 underline-offset-2"
                >
                  <span>{sourceRecord.sourceName}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              ) : (
                <a
                  href={sourceRecord.sourceUrl}
                  className="font-medium text-slate-900 underline decoration-slate-300 hover:text-emerald-700 underline-offset-2"
                >
                  {sourceRecord.sourceName}
                </a>
              )}
            </span>
            <span>
              Maintained by{' '}
              <a
                href="/about"
                className="font-medium text-slate-900 underline decoration-slate-300 hover:text-emerald-700 underline-offset-2"
              >
                Muhammad Junaid
              </a>
            </span>
          </div>
          <span className="text-[11px] text-slate-500">Note: {sourceRecord.changeNote}</span>
        </div>
      )}

      {/* 1. Simple Technical / Fee Reference Table (No Bento) */}
      {feeScheduleTable && feeScheduleTable.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            {toolTitle} Reference &amp; Specifications
          </h2>

          <div className="overflow-x-auto rounded-xl border border-stone-200/80 bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50/80 text-stone-500 border-b border-stone-200/80 font-mono text-[11px]">
                  <th className="py-2.5 px-4 font-medium">Specification / Fee</th>
                  <th className="py-2.5 px-4 font-medium">Standard Rate / Target</th>
                  <th className="py-2.5 px-4 font-medium">Details &amp; Conditions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {feeScheduleTable.map((fee, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-stone-900">
                      {fee.feeType}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-medium text-stone-900">
                      {fee.rate2026}
                    </td>
                    <td className="py-2.5 px-4 text-stone-600">
                      {fee.condition}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. Step-by-Step Execution (Clean Linear List, No Bento) */}
      {workedExample && workedExample.narrativeSteps && workedExample.narrativeSteps.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            How It Works (Step-by-Step)
          </h2>

          <div className="rounded-xl border border-stone-200/80 bg-white divide-y divide-stone-100 p-1">
            {workedExample.narrativeSteps.map((step, idx) => (
              <div key={idx} className="p-3 sm:p-4 text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                    0{idx + 1}
                  </span>
                  <span className="font-semibold text-stone-900 text-sm">
                    {step.step}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-stone-600 pl-6">
                  {step.math}
                </div>
                <p className="text-stone-600 pl-6 leading-relaxed">
                  {step.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Practical Guidelines (Simple Compact Clean List, No Bento) */}
      {tacticsList && tacticsList.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Optimization &amp; Practical Guidelines
          </h2>

          <div className="rounded-xl border border-stone-200/80 bg-white divide-y divide-stone-100 p-1">
            {tacticsList.map((tactic: any, idx: number) => (
              <div key={idx} className="p-3 sm:p-4 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-900 text-sm">
                    {idx + 1}. {tactic.title}
                  </span>
                  {tactic.metricImpact && (
                    <span className="font-mono text-[10px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                      {tactic.metricImpact}
                    </span>
                  )}
                </div>
                <p className="text-stone-600 leading-relaxed">
                  {tactic.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Frequently Asked Questions (Clean, Simple Accordion) */}
      {toolFaqs && toolFaqs.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-stone-500" />
              Frequently Asked Questions
            </h2>
            <span className="text-[11px] font-mono text-stone-400">
              100% In-Browser Execution
            </span>
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-white divide-y divide-stone-100 overflow-hidden">
            {toolFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="transition-colors">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-3 px-4 flex items-center justify-between text-left gap-3 hover:bg-stone-50 transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-xs sm:text-sm text-stone-900">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-stone-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3 pt-0 text-xs text-stone-600 leading-relaxed border-t border-stone-50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Related Tools (Simple Clean Text Links, Zero Bento Cards) */}
      {showRelatedLinks && siblingTools.length > 0 && (
        <section className="pt-4 border-t border-stone-200/60">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-stone-500">Related {categoryName}:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {siblingTools.map((tool) => (
                <a
                  key={tool.slug}
                  href={tool.path}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-stone-100 text-stone-700 hover:text-stone-950 border border-stone-200/80 text-xs transition-colors shadow-2xs"
                >
                  <span>{tool.name}</span>
                  <ArrowRight className="w-3 h-3 text-stone-400" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
