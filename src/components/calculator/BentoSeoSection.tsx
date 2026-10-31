import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import {
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from 'lucide-react';
import { ALL_REGISTRY_TOOLS, getSiloedRelatedTools, RegistryTool } from '../../lib/tools-registry';

interface BentoSeoSectionProps {
  route: RouteDefinition;
  currencySymbol?: string;
  showRelatedLinks?: boolean;
}

export const BentoSeoSection: React.FC<BentoSeoSectionProps> = ({
  route,
  currencySymbol = '$',
  showRelatedLinks = true,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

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

  return (
    <div className="w-full mt-10 pt-8 border-t border-stone-200/80 space-y-8 text-left text-stone-800">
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
            {tacticsList.map((tactic, idx) => (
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
