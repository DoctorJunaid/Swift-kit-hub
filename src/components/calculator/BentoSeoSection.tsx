import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ChevronDown, CheckCircle2, TrendingUp, HelpCircle, ArrowRight, BookOpen, DollarSign, Calculator } from 'lucide-react';
import { formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';

interface BentoSeoSectionProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const BentoSeoSection: React.FC<BentoSeoSectionProps> = ({ route, currencySymbol = '$' }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const { workedExample, feeScheduleTable, tacticsList, faqs } = route;

  return (
    <div className="mt-12 space-y-10">
      {/* 1. Bento Card: Exact 2026 Fee Schedule & Architecture */}
      {feeScheduleTable && feeScheduleTable.length > 0 && (
        <div className="bg-surface rounded-2xl border border-border shadow-subtle p-6 sm:p-7">
          <div className="flex items-center space-x-3 mb-5">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                Official 2026 Platform Fee Schedule & Take-Rate Breakdown
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-light">
                Audited against official marketplace merchant documentation • 100% Client-Side Verified
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/70 text-slate-500 border-b border-border text-[11px] font-medium uppercase tracking-wider">
                  <th className="py-3 px-4 font-medium">Fee Assessment Type</th>
                  <th className="py-3 px-4 font-medium">2026 Verified Rate</th>
                  <th className="py-3 px-4 font-medium">Trigger Condition & Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-slate-700 text-xs sm:text-sm">
                {feeScheduleTable.map((fee, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-normal text-slate-800">{fee.feeType}</td>
                    <td className="py-3 px-4 font-medium text-brand-700 tabular-nums">
                      <span className="bg-brand-50/70 border border-brand-200/60 px-2.5 py-1 rounded-md inline-block">
                        {fee.rate2026}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-light">{fee.condition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Bento Card: Step-by-Step Worked Mathematical Example */}
      {workedExample && (
        <div className="bg-surface rounded-2xl border border-border shadow-subtle p-6 sm:p-7">
          <div className="flex items-center space-x-3 mb-5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                Worked Mathematical Example: Dollar-for-Dollar Walkthrough
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-light">
                Deterministic mathematical audit based on real-world order unit economics
              </p>
            </div>
          </div>

          {/* Quick Summary Pill Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-6 text-xs sm:text-sm">
            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-border">
              <div className="text-xs text-slate-400 font-normal mb-1">Selling Price</div>
              <div className="font-medium text-slate-900 text-base tabular-nums">{formatCurrency(workedExample.sellingPrice, currencySymbol)}</div>
            </div>
            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-border">
              <div className="text-xs text-slate-400 font-normal mb-1">Fees & Landed COGS</div>
              <div className="font-medium text-slate-700 text-base tabular-nums">{formatCurrency(workedExample.cogs + workedExample.shipping + workedExample.platformFeeAmount, currencySymbol)}</div>
            </div>
            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-border">
              <div className="text-xs text-slate-400 font-normal mb-1">Break-Even ROAS</div>
              <div className="font-medium text-brand-600 text-base tabular-nums">{formatMultiplier(workedExample.breakEvenRoas)}</div>
            </div>
            <div className="p-3.5 bg-emerald-50/80 rounded-xl border border-emerald-200">
              <div className="text-xs text-emerald-700 font-normal mb-1">Take-Home Profit</div>
              <div className="font-medium text-emerald-800 text-base tabular-nums">{formatCurrency(workedExample.netProfit, currencySymbol)} ({formatPercent(workedExample.netMargin)})</div>
            </div>
          </div>

          {/* Visual Step Callout Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workedExample.narrativeSteps.map((step, idx) => (
              <div key={idx} className="p-4 bg-slate-50/60 rounded-xl border border-border flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-800 uppercase tracking-wide mb-1.5">
                    {step.step}
                  </div>
                  <div className="text-sm font-medium text-brand-700 bg-white px-2.5 py-1 rounded-lg border border-border mb-2.5 inline-block tabular-nums">
                    {step.math}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {step.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Bento Card: 5 Tactics to Improve Net Margin & Lower Break-Even ROAS */}
      {tacticsList && tacticsList.length > 0 && (
        <div className="bg-surface rounded-2xl border border-border shadow-subtle p-6 sm:p-7">
          <div className="flex items-center space-x-3 mb-5">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                5 High-Impact Levers to Protect Margins & Lower Break-Even ROAS
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-light">
                Actionable tactics used by 7-figure e-commerce brands to insulate against ad CPM inflation
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tacticsList.map((tactic, idx) => (
              <div key={idx} className="p-4 bg-slate-50/60 rounded-xl border border-border flex flex-col justify-between">
                <div>
                  <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium mb-2.5 tabular-nums">
                    {tactic.metricImpact}
                  </div>
                  <h3 className="font-semibold text-slate-900 text-sm tracking-tight mb-2">
                    {tactic.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {tactic.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Bento Card: Collapsible FAQ Accordions (100% SEO Indexable) */}
      <div className="bg-surface rounded-2xl border border-border shadow-subtle p-6 sm:p-7">
        <div className="flex items-center space-x-3 mb-5">
          <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
              Frequently Asked Questions & Merchant Economics
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-light">
              Essential answers regarding 2026 fee policies, ROAS thresholds, and tax compliance
            </p>
          </div>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={index} className="py-4">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between text-left py-1 text-sm sm:text-base font-medium text-slate-900 hover:text-brand-600 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-brand-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal pr-6 animate-fadeIn">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
