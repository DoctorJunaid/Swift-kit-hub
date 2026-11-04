import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Calculator, Divide, Percent, DollarSign, TrendingUp, ShieldCheck, ArrowRight } from 'lucide-react';

interface GuideProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const EcommerceFormulasGuidePage: React.FC<GuideProps> = ({ route, currencySymbol = '$' }) => {
  const formulas = [
    {
      title: "1. Break-Even ROAS (Return on Ad Spend)",
      symbol: "ROAS_BE",
      formula: "Gross Revenue ÷ Gross Profit Before Ads (Max Allowable CPA)",
      example: "$50.00 Revenue ÷ $21.00 Gross Profit = 2.38x Break-Even ROAS",
      explanation: "The minimum return required on advertising spend so that net order profit is exactly $0.00. Any campaign performance above this floor generates positive cash flow.",
      tools: [
        { label: "Break-Even ROAS Calculator", href: "/break-even-roas-calculator" },
        { label: "Dropshipping BEROAS Calculator", href: "/dropshipping-break-even-roas-calculator" },
      ]
    },
    {
      title: "2. Gross Profit Before Ads (Max Allowable CPA)",
      symbol: "Π_gross",
      formula: "Gross Revenue - Total Landed COGS - Total Platform & Payment Fees",
      example: "$50.00 - $20.00 (COGS+Ship) - $9.00 (Fees) = $21.00 Max Allowable CPA",
      explanation: "The maximum dollar amount a media buyer can spend to acquire one paying customer before losing money on the transaction.",
      tools: [
        { label: "Target ROAS & POAS Bid Calculator", href: "/target-roas-poas-bid-calculator" },
      ]
    },
    {
      title: "3. Net Profit Margin (%)",
      symbol: "Net Margin %",
      formula: "(Net Profit ÷ Gross Revenue) × 100",
      example: "($11.00 Net Profit ÷ $50.00 Gross Revenue) × 100 = 22.00% Net Margin",
      explanation: "The final percentage of each customer dollar retained as net profit after all inventory, shipping, platform fees, affiliate commissions, and advertising costs.",
      tools: [
        { label: "Dropshipping Profit Calculator", href: "/dropshipping-profit-calculator" },
        { label: "Shopify COD / RTO Profit Calculator", href: "/shopify-cod-rto-profit-calculator" },
      ]
    },
    {
      title: "4. Effective Platform Take-Rate (%)",
      symbol: "Take-Rate %",
      formula: "(Total Platform & Processing Fees ÷ Gross Revenue) × 100",
      example: "($9.00 Total Fees ÷ $50.00 Gross Revenue) × 100 = 18.00% Take-Rate",
      explanation: "The blended percentage deduction claimed by marketplace commissions, payment gateways, and third-party checkout software.",
      tools: [
        { label: "TikTok Shop UK VAT Profit Calculator", href: "/tiktok-shop-uk-vat-profit-calculator" },
        { label: "Polar vs Lemon Squeezy Fee Calculator", href: "/polar-vs-lemon-squeezy-fee-calculator" },
      ]
    },
    {
      title: "5. Marketing Efficiency Ratio (MER / Blended ROAS)",
      symbol: "MER",
      formula: "Total Store Revenue ÷ Total Marketing Ad Spend Across All Channels",
      example: "$100,000 Total Store Revenue ÷ $30,000 Total Blended Ad Spend = 3.33x MER",
      explanation: "Macro-level measure of true store efficiency that avoids ad network attribution overlap (Meta vs TikTok vs Google Ads).",
      tools: [
        { label: "E-Commerce Unit Economics Waterfall", href: "/ecommerce-unit-economics-waterfall" },
      ]
    },
    {
      title: "6. Reverse Invoice Amount (Gross Billing Target)",
      symbol: "G_target",
      formula: "(Desired Net Payout + Fixed Fee) ÷ (1 - Processing Fee Rate)",
      example: "($1,000 Net + $0.30 Fixed) ÷ (1 - 0.029) = $1,030.18 Billed Gross",
      explanation: "The exact amount you must charge or invoice a client so that after percentage and fixed credit card processing deductions, your bank receives your desired net payout.",
      tools: [
        { label: "Payout Statement Auditor", href: "/payout-statement-auditor" },
      ]
    }
  ];

  return (
    <div className="space-y-8">
      {/* Intro Header */}
      <div className="bg-surface rounded-2xl p-6 sm:p-7 border border-border shadow-subtle">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
          Mathematical Foundations of E-Commerce Profitability
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
          E-commerce advertising and marketplace profitability is governed by deterministic unit economics. Mastering these six foundational equations protects media buyers and brand founders from scaling into cash-flow insolvency.
        </p>
      </div>

      {/* Formula Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {formulas.map((item, idx) => (
          <div key={idx} className="bg-surface rounded-2xl p-6 border border-border shadow-subtle flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 text-base tracking-tight">{item.title}</h3>
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-subtle text-slate-700 border border-border">
                  {item.symbol}
                </span>
              </div>

              <div className="my-3.5 p-3.5 bg-slate-50 rounded-xl border border-border text-sm text-brand-700 font-bold tabular-nums">
                {item.formula}
              </div>

              <div className="text-xs sm:text-sm text-slate-600 mb-2 font-medium">
                Example: <strong className="text-slate-900 font-bold tabular-nums">{item.example}</strong>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-3 border-t border-border/80 font-normal">
              {item.explanation}
            </p>

            {item.tools && item.tools.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                {item.tools.map((t, ti) => (
                  <a
                    key={ti}
                    href={t.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100/90 px-3 py-1.5 rounded-full transition-colors border border-indigo-200/50"
                  >
                    <span>Launch {t.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* FAQ & SEO Section */}
      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
