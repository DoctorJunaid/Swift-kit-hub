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
import { INDEXABLE_KEEP_SLUGS } from '../../config/indexableSlugs';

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
    return (
      <div className="w-full mt-10 pt-8 border-t border-[#110E1B]/[0.08] space-y-6 text-left">
        {badge && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] bg-[#F4F1FF] text-[#6929EC] font-mono text-[11px] font-bold uppercase tracking-wider">
            {badge}
          </div>
        )}
        {title && (
          <h2 className="text-xl sm:text-2xl font-bold text-[#110E1B] tracking-tight font-display">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-sm text-[#5E5B70] leading-relaxed max-w-3xl">
            {subtitle}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="p-5 rounded-[20px] bg-white border border-[#110E1B]/[0.08] shadow-[0_2px_8px_rgba(17,14,27,0.03)] hover:shadow-[0_8px_24px_rgba(17,14,27,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {(card.tag || card.badge) && (
                  <span className="inline-flex px-2 py-0.5 rounded-[6px] font-mono text-[10px] font-semibold uppercase tracking-wider mb-2.5 bg-[#F4F1FF] text-[#6929EC]">
                    {card.tag || card.badge}
                  </span>
                )}
                <h3 className="font-display font-medium text-base text-[#110E1B] mb-1.5">
                  {card.title}
                </h3>
                <p className="font-sans text-xs text-[#5E5B70] leading-relaxed">
                  {card.content || card.description}
                </p>
              </div>
            </div>
          ))}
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
        (t) => t.categorySlug === categorySlug && t.slug !== route.slug && t.status === 'live' && INDEXABLE_KEEP_SLUGS.has(t.slug)
      ).slice(0, 6);

  const sourceRecord = OFFICIAL_SOURCES[route.slug];

  return (
    <div className="w-full mt-10 pt-8 border-t border-[#110E1B]/[0.08] space-y-8 text-left text-[#110E1B]">
      {sourceRecord && (
        <div className="pt-3 border-t border-[#110E1B]/[0.08] text-[12px] text-[#86829A] flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[#110E1B]">Verified {sourceRecord.verifiedDate}</span>
            <span className="text-[#86829A]/40">•</span>
            <span>
              Primary source:{' '}
              {sourceRecord.sourceUrl.startsWith('http') ? (
                <a
                  href={sourceRecord.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#110E1B] underline hover:text-[#6929EC] transition-colors inline-flex items-center gap-1"
                >
                  <span>{sourceRecord.sourceName}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              ) : (
                <a
                  href={sourceRecord.sourceUrl}
                  className="text-[#110E1B] underline hover:text-[#6929EC] transition-colors"
                >
                  {sourceRecord.sourceName}
                </a>
              )}
            </span>
            <span className="text-[#86829A]/40">•</span>
            <span>
              Maintained by{' '}
              <a
                href="/about"
                className="text-[#110E1B] underline hover:text-[#6929EC] transition-colors"
              >
                Muhammad Junaid
              </a>
            </span>
          </div>
          <span className="text-[11px] text-[#86829A]">{sourceRecord.changeNote}</span>
        </div>
      )}

      {/* 1. Simple Technical / Fee Reference Table (No Bento) */}
      {feeScheduleTable && feeScheduleTable.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[16px] sm:text-[18px] font-display font-bold text-[#110E1B] tracking-tight">
            {toolTitle} Reference &amp; Specifications
          </h2>

          <div className="overflow-x-auto rounded-[16px] border border-[#DCD8EC] bg-white shadow-[0_2px_8px_rgba(17,14,27,0.02)]">
            <table className="w-full text-left text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-[#F8F7FA] text-[#110E1B] border-b border-[#DCD8EC] text-[12px] uppercase font-bold tracking-wider">
                  <th className="py-3 px-4 sm:px-5 font-bold">Specification / Fee</th>
                  <th className="py-3 px-4 sm:px-5 font-bold">Standard Rate / Target</th>
                  <th className="py-3 px-4 sm:px-5 font-bold">Details &amp; Conditions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD8EC]/60">
                {feeScheduleTable.map((fee, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="py-3.5 px-4 sm:px-5 font-bold text-[#110E1B]">
                      {fee.feeType}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 font-bold text-[#6929EC] tabular-nums whitespace-nowrap">
                      {fee.__RATE2027_KEY__}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-[#2B273C] font-normal leading-relaxed">
                      {fee.condition}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. Step-by-Step Execution (Clean Linear List, Aligned Two-Column, Pure Typography Without Background Colors) */}
      {workedExample && workedExample.narrativeSteps && workedExample.narrativeSteps.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm sm:text-[15px] font-semibold text-[#110E1B] uppercase tracking-wider">
            How It Works (Step-by-Step)
          </h2>

          <div className="rounded-[16px] border border-[#110E1B]/[0.08] bg-white divide-y divide-[#110E1B]/[0.06] overflow-hidden shadow-[0_2px_8px_rgba(17,14,27,0.02)]">
            {workedExample.narrativeSteps.map((step, idx) => (
              <div key={idx} className="p-5 sm:p-6 flex items-start gap-4 sm:gap-5">
                <span className="font-mono text-[13px] sm:text-[14px] font-semibold text-[#86829A] tabular-nums shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-2 flex-1 min-w-0">
                  <h3 className="font-medium text-[#110E1B] text-[15px] sm:text-[16px] leading-snug">
                    {step.step}
                  </h3>
                  {step.math && (
                    <div className="font-mono text-[13px] text-[#6929EC] font-medium">
                      {step.math}
                    </div>
                  )}
                  <p className="text-[13.5px] sm:text-[14px] text-[#5E5B70] leading-relaxed">
                    {step.explanation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Practical Guidelines (Simple Compact Clean List, Pure Typography Without Background Colors) */}
      {tacticsList && tacticsList.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm sm:text-[15px] font-semibold text-[#110E1B] uppercase tracking-wider">
            Optimization &amp; Practical Guidelines
          </h2>

          <div className="rounded-[16px] border border-[#110E1B]/[0.08] bg-white divide-y divide-[#110E1B]/[0.06] overflow-hidden shadow-[0_2px_8px_rgba(17,14,27,0.02)]">
            {tacticsList.map((tactic: any, idx: number) => (
              <div key={idx} className="p-5 sm:p-6 flex items-start gap-4 sm:gap-5">
                <span className="font-mono text-[13px] sm:text-[14px] font-semibold text-[#86829A] tabular-nums shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium text-[#110E1B] text-[15px] sm:text-[16px]">
                      {tactic.title}
                    </h3>
                    {tactic.metricImpact && (
                      <span className="text-[12.5px] font-medium text-[#6929EC]">
                        {tactic.metricImpact}
                      </span>
                    )}
                  </div>
                  <p className="text-[13.5px] sm:text-[14px] text-[#5E5B70] leading-relaxed">
                    {tactic.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Frequently Asked Questions (Clean, Simple Accordion) */}
      {toolFaqs && toolFaqs.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold text-[#110E1B] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#6929EC]" />
              Frequently Asked Questions
            </h2>
            <span className="text-[11px] font-mono text-[#86829A]">
              100% In-Browser Execution
            </span>
          </div>

          <div className="rounded-[16px] border border-[#110E1B]/[0.08] bg-white divide-y divide-[#110E1B]/[0.06] overflow-hidden shadow-[0_2px_8px_rgba(17,14,27,0.02)]">
            {toolFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="transition-colors">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-3.5 px-4 flex items-center justify-between text-left gap-3 hover:bg-[#F7F5FC]/60 transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-xs sm:text-sm text-[#110E1B]">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#86829A] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#86829A] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3.5 pt-0 text-xs sm:text-[13px] text-[#5E5B70] leading-relaxed border-t border-[#110E1B]/[0.04]">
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
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] bg-white hover:bg-[#F4F1FF] text-[#110E1B] hover:text-[#6929EC] border border-[#110E1B]/[0.08] text-xs transition-colors shadow-2xs font-medium"
                >
                  <span>{tool.name}</span>
                  <ArrowRight className="w-3 h-3 text-[#86829A]" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
