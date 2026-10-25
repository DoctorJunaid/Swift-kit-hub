import React, { useState } from 'react';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';
import {
  HelpCircle,
  TrendingUp,
  ChevronDown,
  DollarSign,
  Calculator,
  AlertTriangle
} from 'lucide-react';

interface DiscountSalePriceSeoSectionProps {
  originalPrice?: number;
  finalSalePrice?: number;
  totalDiscountAmount?: number;
  effectiveDiscountRate?: number;
  netProfit?: number;
  netMarginPercent?: number;
  currencySymbol?: string;
  showFaqs?: boolean;
}

export const DiscountSalePriceSeoSection: React.FC<DiscountSalePriceSeoSectionProps> = ({
  originalPrice = 100,
  finalSalePrice = 80,
  totalDiscountAmount = 20,
  effectiveDiscountRate = 20,
  netProfit = 20,
  netMarginPercent = 25,
  currencySymbol = '$',
  showFaqs = true,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const toggleFaq = (idx: number) => setOpenFaq(openFaq === idx ? null : idx);

  const faqs = [
    {
      q: "How does stacking percentage discounts work mathematically?",
      a: "When discounts are stacked, the second discount applies to the already discounted price, not the original price. For example, a $100 item with a 20% discount plus an extra 10% off becomes $80 (after 20%), then $72 (after 10% off $80). The effective total discount is 28%, not 30%."
    },
    {
      q: "Why do BOGO (Buy One Get One) offers compress profit margins faster than percentage discounts?",
      a: "A 'Buy One Get One Free' offer is an effective 50% discount on revenue while still paying 100% of the COGS and fulfillment costs for two physical items. BOGO deals drive volume but severely erode unit economics compared to a 25% or 30% cart discount."
    },
    {
      q: "What is the difference between a markdown and a margin reduction?",
      a: "A markdown is the percentage taken off the retail price to incentivize a sale. Margin reduction is the percentage points of profit lost. Because profit is a fraction of the sale price, a 20% markdown can often result in a 40% or 50% reduction in net cash profit."
    },
    {
      q: "How do I calculate if I can afford a 30% Black Friday discount?",
      a: "You must calculate your net profit margin after COGS, fulfillment, and ad CPA. If your normal net margin is 45%, a 30% discount drops your margin to 15%. If your normal net margin is 25%, a 30% discount means you lose money on every order."
    }
  ];

  return (
    <section className="w-full mt-10 md:mt-16 animate-in fade-in duration-500 max-w-4xl mx-auto">

      {/* 1. Educational Overview */}
      <div className="mb-12">
        <h2 className="text-xl md:text-2xl font-medium text-slate-900 mb-4 font-sans tracking-tight">
          How to Calculate Effective Discount Rates & Retain E-Commerce Margins
        </h2>
        <div className="prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed font-sans space-y-4">
          <p>
            Promotional markdowns are powerful conversion drivers, but minor miscalculations in
            <strong> stacked discount rules</strong> or <strong>BOGO fulfillment costs</strong> can quickly turn high-revenue
            campaigns into cash-draining liabilities.
          </p>
          <p>
            When layering a site-wide sale (e.g., 20% off) with an influencer code (e.g., extra 10% off), the
            second discount is applied multiplicatively to the reduced subtotal, resulting in a
            <strong> 28% effective discount</strong> rather than a 30% sum.
          </p>
        </div>
      </div>

      {/* 2. Insight Metric Bento Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        <div className="border border-rose-200 rounded-xl p-5 bg-rose-50/30 flex flex-col">
          <div className="flex items-center gap-2 text-rose-800 font-medium text-sm mb-3">
            <DollarSign className="w-4 h-4" />
            <span>Effective Promo Impact</span>
          </div>
          <p className="text-xs text-rose-700/80 mb-4 leading-relaxed flex-1">
            Understanding the real dollar amount surrendered during a promotion versus the perceived customer value.
          </p>
          <div className="bg-white rounded-lg border border-rose-100 p-4 shadow-xs">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-500 font-medium">Original Retail Price</span>
              <span className="text-sm font-semibold tabular-nums text-slate-700">{formatCurrency(originalPrice, currencySymbol)}</span>
            </div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-500 font-medium">Total Discount</span>
              <span className="text-sm font-semibold tabular-nums text-rose-600">-{formatCurrency(totalDiscountAmount, currencySymbol)}</span>
            </div>
            <div className="w-full h-px bg-rose-100 my-2" />
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-700">Final Target Revenue</span>
              <span className="text-base font-bold tabular-nums text-emerald-600">
                {formatCurrency(finalSalePrice, currencySymbol)}
              </span>
            </div>
          </div>
        </div>

        <div className="border border-rose-200 rounded-xl p-5 bg-rose-50/30 flex flex-col">
          <div className="flex items-center gap-2 text-rose-800 font-medium text-sm mb-3">
            <AlertTriangle className="w-4 h-4" />
            <span>Net Margin Retention</span>
          </div>
          <p className="text-xs text-rose-700/80 mb-4 leading-relaxed flex-1">
            Does your discounted price still cover the fixed costs of physical product fulfillment and digital acquisition?
          </p>
          <div className="bg-white rounded-lg border border-rose-100 p-4 shadow-xs h-full">
            <div className="flex flex-col h-full justify-center text-center">
               <span className="text-xs font-medium text-slate-500 mb-1">Retained Net Profit</span>
               <span className={`text-2xl font-extrabold tabular-nums ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                 {formatCurrency(netProfit, currencySymbol)}
               </span>
               <span className={`text-xs mt-1 font-medium ${netProfit >= 0 ? 'text-emerald-600/80' : 'text-rose-600/80'}`}>
                 {formatPercent(netMarginPercent)} Post-Sale Margin
               </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Deep Dive FAQs */}
      {showFaqs && (
        <div className="mb-12">
          <div className="mb-5">
            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--ink)] mb-3">
              <HelpCircle className="w-4 h-4" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--ink)] tracking-tight">
              E-Commerce Promotion FAQs
            </h3>
            <p className="text-sm text-[var(--ink-2)] mt-2 font-normal">
              Authoritative answers to common questions about calculating markdowns, BOGO mechanics, and protecting margins.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[var(--line)] rounded-xl overflow-hidden bg-[var(--surface-2)] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--ink)] hover:bg-[var(--surface-2)]/60 transition-colors"
                  >
                    <span className="pr-4">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--ink-2)] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--ink)]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed border-t border-[var(--line)] bg-white">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </section>
  );
};
