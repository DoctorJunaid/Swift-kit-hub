import React, { useState } from 'react';
import { RouteDefinition, ALL_ROUTES } from '../../config/routesData';
import {
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Calculator,
  Layers,
  FileText,
  Sliders,
  Sparkles
} from 'lucide-react';
import { AccordionRow } from '../mobile/MobilePrimitives';
import { formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';

interface BentoSeoSectionProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const BentoSeoSection: React.FC<BentoSeoSectionProps> = ({ route, currencySymbol = '$' }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const { workedExample, feeScheduleTable, tacticsList, faqs } = route || {};

  const isPdfTool =
    route.slug.includes('pdf') ||
    route.slug.includes('image-to-pdf') ||
    route.category === 'pdf';

  const isImageTool =
    route.slug.includes('image-compressor') ||
    route.slug.includes('image-resizer') ||
    route.category === 'image-media-tools';

  const isMediaOrDocTool = isPdfTool || isImageTool;

  const isMarketingTool =
    route.category === 'marketing' ||
    route.slug.includes('roas') ||
    route.slug.includes('meta-ads') ||
    route.slug.includes('cpm') ||
    route.slug.includes('cpa') ||
    route.slug.includes('tiktok-ads') ||
    route.slug.includes('ad-budget');

  const isCommerceTool =
    route.category === 'platform' ||
    route.category === 'commerce' ||
    route.slug.includes('fee') ||
    route.slug.includes('discount') ||
    route.slug.includes('shipping') ||
    route.slug.includes('dropshipping');

  const toolTitle = route.shortTitle || route.h1 || 'Tool';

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
                    : isMarketingTool
                    ? 'BENCHMARK CAMPAIGN METRICS & TIERS'
                    : isCommerceTool
                    ? 'LAST AUDITED: OCT 2026 • PUBLISHED MERCHANT TERMS'
                    : 'CALCULATION SPECIFICATIONS & FORMULAS'}
                </span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[var(--ink)] tracking-[-0.035em]">
                {isMediaOrDocTool ? (
                  <>
                    {toolTitle} Technical <span className="font-serif italic font-normal">Specifications.</span>
                  </>
                ) : isMarketingTool ? (
                  <>
                    Advertising Performance <span className="font-serif italic font-normal">Benchmarks.</span>
                  </>
                ) : isCommerceTool ? (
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
                      {isPdfTool ? 'Operation / Preset Type' : 'Fee Assessment Type'}
                    </th>
                    <th className="py-3.5 px-6">
                      {isPdfTool ? 'Target Specification' : 'Standard Rate'}
                    </th>
                    <th className="py-3.5 px-6">
                      {isPdfTool ? 'Technical Details & Scope' : 'Trigger Condition & Scope'}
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
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#FFC21A]/15 text-[var(--ink)] group-hover/fee:bg-[#14120A] group-hover/fee:text-[#FFC21A] font-mono text-xs font-bold tabular-nums transition-colors">
                          {fee.rate2026}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-[var(--ink-2)] group-hover/fee:text-[#14120A]/85">
                        {fee.condition}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Adaptive Card Stack (< 768px, zero awkward horizontal scroll) */}
            <div className="md:hidden divide-y divide-[var(--line)]">
              {feeScheduleTable.map((fee, idx) => (
                <div key={idx} className="p-4 space-y-2 bg-[var(--surface)]">
                  <div className="flex items-start justify-between gap-2.5">
                    <span className="font-display font-bold text-sm text-[var(--ink)] leading-snug">
                      {fee.feeType}
                    </span>
                    <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-md bg-[#FFC21A]/20 text-[var(--ink)] font-mono text-xs font-bold tabular-nums">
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
          2. WORKED MATHEMATICAL / PROCESSING WALKTHROUGH
      ===================================================================== */}
      {workedExample && (
        <section className="space-y-5">
          <div className="pb-3 border-b border-[var(--line)]">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1.5">
              {isPdfTool ? (
                <FileText className="w-3.5 h-3.5 text-[#12B76A]" />
              ) : (
                <Calculator className="w-3.5 h-3.5 text-[#12B76A]" />
              )}
              <span>
                {isPdfTool
                  ? 'DETERMINISTIC PROCESSING PIPELINE'
                  : isMarketingTool
                  ? 'CAMPAIGN UNIT ECONOMICS AUDIT'
                  : 'DETERMINISTIC UNIT ECONOMICS AUDIT'}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[var(--ink)] tracking-[-0.035em]">
              {isPdfTool ? (
                <>
                  Step-by-Step Processing <span className="font-serif italic font-normal">Walkthrough.</span>
                </>
              ) : (
                <>
                  Worked Mathematical <span className="font-serif italic font-normal">Walkthrough.</span>
                </>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-2)] mt-1 max-w-2xl">
              {isMediaOrDocTool
                ? 'Client-side media & stream optimization pipeline with zero server uploads and air-gapped privacy.'
                : 'Dollar-for-dollar audit modeling gross checkout, landed supplier COGS, shipping, and payment gateway deductions.'}
            </p>
          </div>

          {/* 4 Summary Stat Cards (Contextual: Only show e-commerce metrics on e-commerce/ad tools) */}
          {isMediaOrDocTool ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Architecture
                </div>
                <div className="font-mono font-extrabold text-base sm:text-lg text-[var(--ink)]">
                  100% In-Browser
                </div>
              </div>
              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  {isImageTool ? 'Quantization' : 'Object Streams'}
                </div>
                <div className="font-mono font-extrabold text-base sm:text-lg text-[var(--ink)]">
                  {isImageTool ? 'Adaptive DCT' : 'Flate Packed'}
                </div>
              </div>
              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Anti-Bloat
                </div>
                <div className="font-mono font-extrabold text-base sm:text-lg text-emerald-600">
                  Active Shield
                </div>
              </div>
              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Privacy Guarantee
                </div>
                <div className="font-mono font-extrabold text-base sm:text-lg text-emerald-600">
                  Zero Uploads
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Selling Price
                </div>
                <div className="font-mono font-extrabold text-lg sm:text-xl text-[var(--ink)] tabular-nums">
                  {formatCurrency(workedExample.sellingPrice, currencySymbol)}
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Landed Sourcing
                </div>
                <div className="font-mono font-extrabold text-lg sm:text-xl text-[var(--ink)] tabular-nums">
                  {formatCurrency(workedExample.cogs + workedExample.shipping, currencySymbol)}
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Break-Even Floor
                </div>
                <div className="font-mono font-extrabold text-lg sm:text-xl text-[var(--ink)] tabular-nums">
                  {formatMultiplier(workedExample.breakEvenRoas)}
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                <div className="font-mono text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                  Net Profit / Unit
                </div>
                <div className={`font-mono font-extrabold text-lg sm:text-xl tabular-nums ${workedExample.netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                  {formatCurrency(workedExample.netProfit, currencySymbol)}
                </div>
              </div>
            </div>
          )}

          {/* Narrative Audit Steps */}
          {workedExample.narrativeSteps && workedExample.narrativeSteps.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {workedExample.narrativeSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-[#FFC21A] bg-[#111113] inline-block px-2.5 py-0.5 rounded mb-3">
                      PHASE 0{idx + 1}
                    </div>
                    <h3 className="font-display font-bold text-[15px] text-[var(--ink)] mb-1.5">
                      {step.step}
                    </h3>
                    <p className="text-xs text-[var(--ink-2)] leading-relaxed font-normal">
                      {step.explanation}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--line)] font-mono text-xs font-bold text-[var(--ink)]">
                    {step.math}
                  </div>
                </div>
              ))}
            </div>
          )}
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
                  : isCommerceTool
                  ? 'MARGIN PRESERVATION PLAYBOOK'
                  : isMarketingTool
                  ? 'OPERATOR SCALING PLAYBOOK'
                  : 'PRACTICAL OPTIMIZATION GUIDE'}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-[var(--ink)] tracking-[-0.035em]">
              {isMediaOrDocTool ? (
                <>
                  {toolTitle} Optimization &amp; Best <span className="font-serif italic font-normal">Practices.</span>
                </>
              ) : isCommerceTool ? (
                <>
                  Profit Maximization &amp; Margin <span className="font-serif italic font-normal">Tactics.</span>
                </>
              ) : isMarketingTool ? (
                <>
                  ROAS Optimization &amp; Scaling <span className="font-serif italic font-normal">Tactics.</span>
                </>
              ) : (
                <>
                  {toolTitle} Application <span className="font-serif italic font-normal">Guidelines.</span>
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
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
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
      {faqs && faqs.length > 0 && (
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
                {isPdfTool
                  ? 'Learn how in-browser client-side PDF compression, object stream consolidation, and anti-bloat safeguards work.'
                  : 'Everything you need to know about our deterministic unit-economics formulas, marketplace fee audits, and client-side privacy guarantees.'}
              </p>
              {!isPdfTool && (
                <a
                  href="/ecommerce-formulas-guide"
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--ink)] font-mono text-xs font-semibold text-[var(--ink)] transition-colors shadow-2xs"
                >
                  <span>Read Complete E-Commerce Formulas Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3 text-left">
              {faqs.map((faq, idx) => {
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
          5. RELATED INSTRUMENTS
      ===================================================================== */}
      <section className="pt-10 sm:pt-14 border-t border-[var(--line)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-3 border-b border-[var(--line)]">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)] mb-1">
              <Layers className="w-3.5 h-3.5 text-[#FFC21A]" />
              <span>CONTEXTUAL UTILITY SUITES</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] tracking-[-0.035em]">
              Related {isPdfTool ? 'Document' : 'Calculators & Digital'}{' '}
              <span className="font-serif italic font-normal">Instruments.</span>
            </h2>
          </div>
          <a
            href="/tools"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--ink)] hover:underline self-start sm:self-auto"
          >
            <span>All 72 Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ALL_ROUTES.filter((r) => r.slug && r.slug !== route.slug && r.category !== 'legal')
            .slice(0, 8)
            .map((related, idx) => (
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
                  </div>

                  <h3 className="font-display font-bold text-[16px] text-[var(--ink)] group-hover:text-[#14120A] transition-colors mb-1 line-clamp-1">
                    {related.shortTitle || related.h1}
                  </h3>

                  <p className="font-sans text-xs text-[var(--ink-2)] group-hover:text-[#14120A]/80 line-clamp-2 leading-relaxed transition-colors">
                    {related.metaDescription}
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
    </div>
  );
};
