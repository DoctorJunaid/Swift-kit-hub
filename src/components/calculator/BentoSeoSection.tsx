import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import {
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AccordionRow } from '../mobile/MobilePrimitives';
import { ALL_REGISTRY_TOOLS, getSiloedRelatedTools, RegistryTool } from '../../lib/tools-registry';

interface BentoSeoSectionProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const BentoSeoSection: React.FC<BentoSeoSectionProps> = ({ route }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const currentTool: RegistryTool | undefined = ALL_REGISTRY_TOOLS.find(
    (t) => t.slug === route.slug || t.id === route.slug
  );

  const categorySlug = currentTool?.categorySlug || '';
  const categoryName = currentTool?.categoryName || 'Calculators & Digital Tools';
  const isMarketingSuite = categorySlug === 'marketing-advertising-calculators';
  const isCommerceSuite = categorySlug === 'ecommerce-shopify-calculators';
  const isCommerceOrMarketing = isMarketingSuite || isCommerceSuite;

  const isPdfTool =
    categorySlug === 'pdf-document-tools' ||
    route.slug.includes('pdf') ||
    (route.category as string) === 'pdf';

  const isImageTool =
    categorySlug === 'image-media-tools' ||
    route.slug.includes('image') ||
    (route.category as string) === 'image-media-tools';

  const isMediaOrDocTool = isPdfTool || isImageTool;

  const toolTitle = currentTool?.name || route.shortTitle || route.h1 || 'Tool';
  const toolFaqs = currentTool?.faqs && currentTool.faqs.length >= 3 ? currentTool.faqs : route.faqs;
  const { workedExample, feeScheduleTable, tacticsList } = route || {};

  // Strictly pull sibling tools within the exact same category silo
  const siblingTools: RegistryTool[] = currentTool
    ? getSiloedRelatedTools(currentTool, 4)
    : ALL_REGISTRY_TOOLS.filter(
        (t) => t.categorySlug === categorySlug && t.slug !== route.slug && t.status === 'live'
      ).slice(0, 4);

  return (
    <div className="mt-14 space-y-12 sm:space-y-16 text-left">
      {/* =====================================================================
          1. SPECIFICATIONS / FEE SCHEDULE TABLE
      ===================================================================== */}
      {feeScheduleTable && feeScheduleTable.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[var(--line)]">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#12B76A] mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {isMediaOrDocTool
                    ? 'VERIFIED CLIENT-SIDE ENGINE • 100% PRIVATE'
                    : isMarketingSuite
                    ? 'BENCHMARK CAMPAIGN METRICS & TIERS'
                    : isCommerceSuite
                    ? 'LAST AUDITED: OCT 2026 • PUBLISHED MERCHANT TERMS'
                    : 'CALCULATION SPECIFICATIONS & FORMULAS'}
                </span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[var(--ink)] tracking-[-0.035em]">
                {isMediaOrDocTool ? (
                  <>
                    {toolTitle} Technical <span className="font-serif italic font-normal">Specifications.</span>
                  </>
                ) : isMarketingSuite ? (
                  <>
                    Advertising Performance <span className="font-serif italic font-normal">Benchmarks.</span>
                  </>
                ) : isCommerceSuite ? (
                  <>
                    2026 Platform Fee <span className="font-serif italic font-normal">Schedule.</span>
                  </>
                ) : (
                  <>
                    {toolTitle} Reference <span className="font-serif italic font-normal">Schedule.</span>
                  </>
                )}
              </h2>
            </div>
            <span className="font-mono text-xs text-[var(--ink-3)] hidden sm:inline">
              100% Client-Side Reconciliation
            </span>
          </div>

          <div className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] overflow-hidden shadow-card">
            {/* Desktop / Tablet Table View (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--surface-2)] border-b border-[var(--line)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-2)]">
                    <th className="py-3.5 px-6">
                      {isMediaOrDocTool ? 'Operation / Preset Type' : 'Assessment / Metric Type'}
                    </th>
                    <th className="py-3.5 px-6">
                      {isMediaOrDocTool ? 'Target Specification' : 'Standard Rate / Formula'}
                    </th>
                    <th className="py-3.5 px-6">
                      {isMediaOrDocTool ? 'Technical Details & Scope' : 'Trigger Condition & Scope'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] text-xs sm:text-sm">
                  {feeScheduleTable.map((fee, idx) => (
                    <tr
                      key={idx}
                      className="group/fee hover:bg-[#FFC21A] transition-colors duration-150"
                    >
                      <td className="py-4 px-6 font-display font-bold text-[var(--ink)] group-hover/fee:text-[#14120A]">
                        {fee.feeType}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs font-bold text-[var(--ink)] group-hover/fee:text-[#14120A] tabular-nums">
                        {fee.rate2026}
                      </td>
                      <td className="py-4 px-6 text-[var(--ink-2)] group-hover/fee:text-[#14120A]/85 leading-relaxed">
                        {fee.condition}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card / Accordion View (< 768px) */}
            <div className="md:hidden divide-y divide-[var(--line)]">
              {feeScheduleTable.map((fee, idx) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[var(--ink)]">
                      {fee.feeType}
                    </span>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--ink)]">
                      {fee.rate2026}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                    {fee.condition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          2. STEP-BY-STEP WORKED EXAMPLE / HOW IT WORKS
      ===================================================================== */}
      {workedExample && workedExample.narrativeSteps && workedExample.narrativeSteps.length > 0 && (
        <section className="space-y-4">
          <div className="pb-3 border-b border-[var(--line)]">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FFC21A]" />
              <span>
                {isMediaOrDocTool ? 'STEP-BY-STEP PROCESSING PIPELINE' : 'STEP-BY-STEP WORKED EXECUTION'}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[var(--ink)] tracking-[-0.035em]">
              How {toolTitle} <span className="font-serif italic font-normal">Operates.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workedExample.narrativeSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] shadow-card space-y-2 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFC21A] bg-[#111113] px-2.5 py-0.5 rounded">
                    STEP 0{idx + 1}
                  </span>
                  <span className="font-display font-bold text-xs text-[var(--ink)]">
                    {step.step}
                  </span>
                </div>
                <div className="font-mono text-xs font-semibold text-[#12B76A] py-1 border-y border-[var(--line)]">
                  {step.math}
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                  {step.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          3. TACTICS & OPTIMIZATION PLAYBOOK
      ===================================================================== */}
      {tacticsList && tacticsList.length > 0 && (
        <section className="space-y-4">
          <div className="pb-3 border-b border-[var(--line)]">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#3B6BFF]" />
              <span>
                {isPdfTool
                  ? 'DOCUMENT OPTIMIZATION PLAYBOOK'
                  : isCommerceSuite
                  ? 'MARGIN PRESERVATION PLAYBOOK'
                  : isMarketingSuite
                  ? 'OPERATOR SCALING PLAYBOOK'
                  : 'PRACTICAL OPTIMIZATION GUIDE'}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[var(--ink)] tracking-[-0.035em]">
              {isMediaOrDocTool ? (
                <>
                  {toolTitle} Optimization &amp; Best <span className="font-serif italic font-normal">Practices.</span>
                </>
              ) : isCommerceSuite ? (
                <>
                  Profit Maximization &amp; Margin <span className="font-serif italic font-normal">Tactics.</span>
                </>
              ) : isMarketingSuite ? (
                <>
                  ROAS Optimization &amp; Scaling <span className="font-serif italic font-normal">Tactics.</span>
                </>
              ) : (
                <>
                  {toolTitle} Optimization &amp; Best <span className="font-serif italic font-normal">Practices.</span>
                </>
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tacticsList.map((tactic, idx) => (
              <div
                key={idx}
                className="p-5 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] font-bold text-[#FFC21A] bg-[#111113] inline-block px-2.5 py-0.5 rounded">
                      GUIDELINE 0{idx + 1}
                    </span>
                    {tactic.metricImpact && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                        {tactic.metricImpact}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-[16px] text-[var(--ink)] mb-2">
                    {tactic.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                    {tactic.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          4. FREQUENTLY ASKED QUESTIONS
      ===================================================================== */}
      {toolFaqs && toolFaqs.length > 0 && (
        <section className="pt-10 sm:pt-14 border-t border-[var(--line)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 text-left">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#12B76A]" />
                <span>DOCUMENTATION &amp; METHODOLOGY</span>
              </div>
              <h2 className="font-display font-bold text-[var(--ink)] tracking-[-0.035em] leading-[1.05] mb-4 text-2xl sm:text-3xl lg:text-4xl">
                Frequently Asked <span className="font-serif italic font-normal">Questions.</span>
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed mb-6">
                {isMediaOrDocTool
                  ? 'Learn how in-browser client-side WebAssembly, Canvas memory heaps, and anti-bloat safeguards work.'
                  : isCommerceOrMarketing
                  ? 'Everything you need to know about our deterministic unit-economics formulas, marketplace fee audits, and client-side privacy guarantees.'
                  : `Everything you need to know about ${toolTitle}, local in-browser memory execution, and zero-telemetry privacy guarantees.`}
              </p>
              {isCommerceOrMarketing ? (
                <a
                  href="/ecommerce-formulas-guide"
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--ink)] font-mono text-xs font-semibold text-[var(--ink)] transition-colors shadow-2xs"
                >
                  <span>Read Complete E-Commerce Formulas Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <a
                  href={currentTool ? `/category/${currentTool.categorySlug}` : '/tools'}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--ink)] font-mono text-xs font-semibold text-[var(--ink)] transition-colors shadow-2xs"
                >
                  <span>Browse All {categoryName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3 text-left">
              {toolFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <AccordionRow
                    key={faq.question}
                    title={faq.question}
                    isOpen={isOpen}
                    onToggle={() => setOpenFaqIndex(isOpen ? null : idx)}
                  >
                    {faq.answer}
                  </AccordionRow>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          5. RELATED INSTRUMENTS (STRICT LATERAL CATEGORY SILOING)
      ===================================================================== */}
      {siblingTools.length > 0 && (
        <section className="pt-10 sm:pt-14 border-t border-[var(--line)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-3 border-b border-[var(--line)]">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1">
                <Layers className="w-3.5 h-3.5 text-[#FFC21A]" />
                <span>STRICT CATEGORY SILO • {categoryName.toUpperCase()}</span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] tracking-[-0.035em]">
                Related {categoryName}{' '}
                <span className="font-serif italic font-normal">Instruments.</span>
              </h2>
            </div>
            {currentTool && (
              <a
                href={`/category/${currentTool.categorySlug}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--ink)] hover:underline self-start sm:self-auto"
              >
                <span>All {currentTool.categoryName}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {siblingTools.map((related, idx) => (
              <a
                key={related.slug}
                href={related.path}
                className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-[18px] bg-[var(--surface)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] border border-[var(--line)] hover:border-[#E5CE52] shadow-2xs transition-colors duration-200 min-h-[140px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] group-hover:text-[#14120A]/70 transition-colors">
                      INSTRUMENT 0{idx + 1}
                    </span>
                    <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#111113] text-[#FFC21A] group-hover:bg-[#14120A] group-hover:text-white transition-colors">
                      {related.shortTag || 'Live Tool'}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-[16px] text-[var(--ink)] group-hover:text-[#14120A] transition-colors mb-1 line-clamp-1">
                    {related.name}
                  </h3>

                  <p className="font-sans text-xs text-[var(--ink-2)] group-hover:text-[#14120A]/80 line-clamp-2 leading-relaxed transition-colors">
                    {related.shortDescription || related.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--line)] group-hover:border-[#14120A]/15 flex items-center justify-between font-mono text-[11px] font-bold text-[var(--ink)] group-hover:text-[#14120A] transition-colors">
                  <span>Open Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
