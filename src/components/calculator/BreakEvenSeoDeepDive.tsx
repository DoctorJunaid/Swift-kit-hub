import React, { useState } from 'react';
import { formatCurrency, formatMultiplier, formatPercent } from '../../utils/calculatorMath';
import {
  HelpCircle,
  TrendingUp,
  AlertOctagon,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Zap,
  Sliders,
  DollarSign,
  Layers,
  ChevronDown,
  Scale,
  Target,
  Sparkles,
  BookOpen
} from 'lucide-react';

interface BreakEvenSeoDeepDiveProps {
  price?: number;
  cogs?: number;
  shippingCost?: number;
  cpa?: number;
  breakEvenRoas?: number | null;
  grossProfitBeforeAds?: number;
  currencySymbol?: string;
}

export const BreakEvenSeoDeepDive: React.FC<BreakEvenSeoDeepDiveProps> = ({
  price = 49.99,
  cogs = 12.00,
  shippingCost = 5.00,
  cpa = 12.00,
  breakEvenRoas = 1.91,
  grossProfitBeforeAds = 26.24,
  currencySymbol = '$',
}) => {
  // Tab for Visual Metric Diffs
  const [activeDiffTab, setActiveDiffTab] = useState<'roas-poas' | 'be-target' | 'cpa-cac' | 'gross-contrib'>('roas-poas');
  
  // Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const diffItems = {
    'roas-poas': {
      title: 'ROAS vs. POAS (Profit On Ad Spend)',
      badge: 'The #1 Metric Shift in 2026',
      summary: 'ROAS measures vanity revenue. POAS measures real cash deposited into your business checking account.',
      left: {
        label: 'ROAS (Return on Ad Spend)',
        formula: 'Total Revenue ÷ Ad Spend',
        pros: 'Easy to track inside Meta, TikTok, and Google Ads dashboards.',
        danger: 'Completely blind to your product costs, platform cuts, and refunds. A 3.0x ROAS can still put you out of business if your gross margin is under 33%.',
        example: '$10,000 Revenue ÷ $4,000 Ad Spend = 2.50x ROAS (Looks good, but you might be bleeding cash).',
        status: 'warning'
      },
      right: {
        label: 'POAS (Profit on Ad Spend)',
        formula: 'Gross Profit Before Ads ÷ Ad Spend',
        pros: 'True bottom-line metric. Tells you exactly how many profit dollars each ad dollar generated.',
        danger: 'Requires knowing landed COGS and platform fees, but completely protects cash flow.',
        example: '$5,250 Gross Profit ÷ $4,000 Ad Spend = 1.31x POAS (You netted $1,250 clean profit after all bills).',
        status: 'winner'
      }
    },
    'be-target': {
      title: 'Break-Even ROAS vs. Target Scaling ROAS',
      badge: 'Survival Floor vs. Real Wealth',
      summary: 'Break-Even is your absolute floor where you make exactly $0. Target ROAS is where you actually get paid.',
      left: {
        label: 'Break-Even ROAS (Floor)',
        formula: 'Selling Price ÷ Max Allowable CPA',
        pros: 'Sets the non-negotiable red line for your media buyers and automated ad rules.',
        danger: 'Scaling at Break-Even leaves zero budget for payroll, Shopify apps, chargebacks, or taxes. It is a guardrail, never a goal.',
        example: 'At 1.91x Break-Even ROAS, you keep $0.00 profit per order. You simply covered ad spend and inventory.',
        status: 'warning'
      },
      right: {
        label: 'Target Scaling ROAS (Goal)',
        formula: 'Selling Price ÷ (Max Allowable CPA - Target Net Profit)',
        pros: 'Bakes in 15% to 25% net profit margin so your bank account compounds as ad spend scales.',
        danger: 'Higher target requires higher-converting ad creatives and stronger average order value (AOV) bundles.',
        example: 'At 3.08x Target ROAS, you pocket a healthy 20% Net Profit Margin ($10.00 cash per order) after all expenses.',
        status: 'winner'
      }
    },
    'cpa-cac': {
      title: 'Ad CPA vs. Blended CAC vs. MER',
      badge: 'Ad Manager Attribution vs. Bank Reality',
      summary: 'Ad platforms claim credit for every sale they can touch. Blended CAC tells you what you actually paid.',
      left: {
        label: 'Attributed Ad CPA (Cost Per Acquisition)',
        formula: 'Platform Ad Spend ÷ In-Platform Reported Purchases',
        pros: 'Used by Facebook & TikTok algorithms to optimize individual ad creatives and ad sets.',
        danger: 'Ad platforms double-count view-through conversions and take credit for returning organic customers who would have bought anyway.',
        example: 'Meta reports a $12.00 CPA, but 25% of those buyers were already on your email list.',
        status: 'warning'
      },
      right: {
        label: 'Blended CAC / MER (Marketing Efficiency Ratio)',
        formula: 'Total Ad Spend Across All Channels ÷ Total First-Time Customers',
        pros: 'The ultimate truth for e-commerce founders. Zero attribution discrepancies or platform double-counting.',
        danger: 'Harder to attribute directly to an individual ad video, but essential for macro scaling decisions.',
        example: 'Total Spend ($5,000) ÷ New Buyers (312) = $16.02 True Blended CAC across the entire business.',
        status: 'winner'
      }
    },
    'gross-contrib': {
      title: 'Gross Margin vs. Contribution Margin',
      badge: 'The Hidden Profit Squeeze',
      summary: 'Gross Margin stops at factory product cost. Contribution Margin reveals what remains after the entire transaction.',
      left: {
        label: 'Gross Margin',
        formula: '(Price - Product COGS) ÷ Price',
        pros: 'Simple baseline metric provided by suppliers and manufacturers.',
        danger: 'Ignores shipping boxes, merchant credit card processing (2.9% + $0.30), marketplace referral cuts, and return rates.',
        example: '($49.99 - $12.00) ÷ $49.99 = 76.0% Gross Margin. (Falsely makes you feel rich).',
        status: 'warning'
      },
      right: {
        label: 'Contribution Margin (The True Floor)',
        formula: '(Price - COGS - Shipping - Platform Fees - Refunds) ÷ Price',
        pros: 'The exact cash left over to pay for advertising and business overhead.',
        danger: 'Lower number than gross margin, which forces realistic, disciplined media buying.',
        example: '($49.99 - $12 - $5 - $5.75 - $1.00) ÷ $49.99 = 52.5% Contribution Margin. Real allowable ad room is $26.24, not $37.99.',
        status: 'winner'
      }
    }
  };

  const faqs = [
    {
      q: "Why do so many Shopify and TikTok Shop brands go broke while reporting a 'profitable' 2.5x ROAS?",
      a: "Because traditional in-platform ROAS only divides attributed revenue by ad spend, completely ignoring variable order expenses. On a $50 product with $15 landed manufacturing, $6 shipping, $4 in credit card & marketplace fees, and a 4% refund drag, your real contribution margin is only $23 (46%). At that margin, a 2.17x ROAS is required just to break even. A 2.5x ROAS leaves a razor-thin 6% margin—which gets immediately eaten alive by Shopify apps, agency fees, chargebacks, and warehouse rent. You weren't making money; the ad platform was."
    },
    {
      q: "What is the exact formula for Break-Even ROAS, and how do I calculate my 'Kill Point CPA'?",
      a: "The mathematically rigorous formula is: Break-Even ROAS = Gross Customer Revenue ÷ Gross Profit Before Ads (Contribution Margin). Gross Profit Before Ads equals: Selling Price minus (Landed COGS + Fulfillment Shipping + Payment Gateway Fees + Marketplace Commission + Refund Allowance Buffer). This dollar amount is your 'Kill Point CPA'. If your Cost Per Purchase inside Meta Ads Manager or TikTok Ads exceeds your Kill Point CPA, the order results in a net cash loss based on your entered costs."
    },
    {
      q: "How does return and refund rate inflate the required Break-Even ROAS?",
      a: "Returns are the silent killer of media buying. When a customer refunds, you don't just lose the sale—you forfeit the non-refundable credit card processing fee (e.g. 2.9% + $0.30), outbound shipping cost, and return postage, while risking damaged unsellable inventory. Factoring in even a modest 3% to 5% refund buffer raises your required break-even ROAS by 0.15x to 0.35x, saving you from scaling an ad set into an unexpected cash flow deficit."
    },
    {
      q: "What is a realistic Target ROAS for Meta Ads and TikTok Ads in 2026?",
      a: "In 2026, benchmark targets depend directly on your contribution margin: For 70%+ high-margin products (e.g. cosmetics, digital goods), a Target ROAS of 2.0x to 2.4x generates healthy 20%+ net margins. For standard physical e-commerce (50%–60% contribution margin), you must aim for 2.8x to 3.5x Target ROAS. For thin dropshipping products (35% margin), you need 4.0x+ ROAS to survive ad cost volatility. Never judge ROAS without knowing your exact contribution margin."
    },
    {
      q: "How should I configure automated scaling and kill rules inside Meta Ads Manager?",
      a: "Set two simple automated guardrails inside Meta or TikTok Ads: (1) Kill Rule: If Spend > 1.5x Kill Point CPA and Purchases = 0, Pause Ad Set. (2) Scale Rule: If Purchases >= 3, CPA <= Target Max CPA, and ROAS >= Target ROAS over the last 3 days, consider staged budget increases while monitoring marginal CPA. This prevents emotional media buying and ensures incremental spend remains profitable."
    },
    {
      q: "Why does POAS (Profit On Ad Spend) matter more than Blended ROAS?",
      a: "Blended ROAS treats all dollars equally, whether you sold an item with 80% margin or an item with 20% margin. POAS (Gross Profit ÷ Ad Spend) weights your real profit dollars. A POAS of 1.0x means you broke even down to the penny. A POAS of 1.5x means every $1 spent on advertising produced $1.50 in gross contribution, generating positive cash flow margin above media costs."
    }
  ];

  return (
    <div className="mt-16 max-w-6xl mx-auto space-y-12 font-sans text-slate-800">
      
      {/* 1. EDITORIAL HEADER & PLAIN ENGLISH HOOK */}
      <div className="bg-[#1B1B1B] text-white rounded-2xl p-7 sm:p-10 border border-[#3D3D3D] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-4 border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Media Buyer's Reality Check</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-white leading-tight">
            Why 90% of E-Commerce Brands Go Broke While Celebrating a 2.5x ROAS
          </h2>

          <p className="mt-4 text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            Every day, media buyers celebrate hitting a "profitable" 2.5x ROAS inside Meta Ads Manager or TikTok Ads—only for the founder to open their bank account at the end of the month and wonder where the money went.
          </p>

          <p className="mt-3 text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            The culprit? Most online calculators use a childish formula: <code className="bg-white/10 text-amber-300 px-2 py-0.5 rounded font-mono text-xs sm:text-sm">Price ÷ (Price - COGS)</code>. They ignore credit card gateway cuts, platform marketplace commissions, actual shipping boxes, and return velocity.
          </p>

          <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap gap-4 text-xs font-medium text-slate-300">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Full Unit Economics Audit</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Actionable Meta / TikTok CPA Rules</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>100% Client-Side Privacy</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. INTERACTIVE METRIC DIFF COMPARATOR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-slate-100 gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight flex items-center space-x-2">
              <Scale className="w-5 h-5 text-slate-800" />
              <span>The Metric Diffs: Stop Misleading Your Media Buying</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light mt-0.5">
              Click through the tabs below to understand the real financial difference between vanity metrics and cash flow.
            </p>
          </div>
        </div>

        {/* Diff Tabs */}
        <div className="flex flex-wrap gap-2 pt-5 pb-6 border-b border-slate-100">
          {[
            { id: 'roas-poas', label: 'ROAS vs. POAS' },
            { id: 'be-target', label: 'Break-Even vs. Target ROAS' },
            { id: 'cpa-cac', label: 'In-Platform CPA vs. Blended CAC' },
            { id: 'gross-contrib', label: 'Gross Margin vs. Contribution' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveDiffTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeDiffTab === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200/80 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Diff Content Card */}
        {(() => {
          const current = diffItems[activeDiffTab];
          return (
            <div className="pt-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-base sm:text-lg font-medium text-slate-900">{current.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{current.summary}</p>
                </div>
                <span className="self-start sm:self-auto text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                  {current.badge}
                </span>
              </div>

              {/* Side-by-Side Diff Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left (Flawed / Traditional) */}
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-2 text-rose-600 font-semibold text-xs uppercase tracking-wider mb-2">
                      <AlertOctagon className="w-4 h-4" />
                      <span>{current.left.label}</span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-xs font-semibold text-slate-800 mb-3">
                      Formula: {current.left.formula}
                    </div>

                    <div className="space-y-2 text-xs sm:text-sm text-slate-600">
                      <p><span className="font-semibold text-slate-800">Pros:</span> {current.left.pros}</p>
                      <p className="text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                        <span className="font-semibold">The Danger:</span> {current.left.danger}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 text-xs font-mono text-slate-500">
                    {current.left.example}
                  </div>
                </div>

                {/* Right (Modern / Precision) */}
                <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-2 text-emerald-700 font-semibold text-xs uppercase tracking-wider mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{current.right.label}</span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-emerald-200 font-mono text-xs font-semibold text-emerald-800 mb-3">
                      Formula: {current.right.formula}
                    </div>

                    <div className="space-y-2 text-xs sm:text-sm text-slate-700">
                      <p><span className="font-semibold text-slate-900">Why It Wins:</span> {current.right.pros}</p>
                      <p className="text-emerald-800 bg-emerald-100/60 p-2.5 rounded-lg border border-emerald-200">
                        <span className="font-semibold">Cash Reality:</span> {current.right.danger}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-emerald-200 text-xs font-mono text-emerald-900 font-medium">
                    {current.right.example}
                  </div>
                </div>

              </div>
            </div>
          );
        })()}
      </div>

      {/* 3. STEP-BY-STEP WORKED CASE STUDY: $50 ORDER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center space-x-3 pb-6 border-b border-slate-100">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-800">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
              Real-World Case Study: The Complete Unit Economics of a {formatCurrency(price, currencySymbol)} Product
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light mt-0.5">
              Follow every dollar as it travels from checkout to supplier to ad platform to net bank balance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Step 1: Gross Checkout
            </div>
            <div className="text-xl font-medium text-slate-900 tabular-nums">
              {formatCurrency(price, currencySymbol)}
            </div>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed font-normal">
              Customer charges card. Top-line revenue registered before fees.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200">
            <div className="text-[11px] font-medium uppercase tracking-wider text-rose-500 mb-1">
              Step 2: Landed COGS + Ship
            </div>
            <div className="text-xl font-medium text-rose-700 tabular-nums">
              -{formatCurrency(cogs + shippingCost, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed font-normal">
              Factory unit cost ({formatCurrency(cogs, currencySymbol)}) plus packing & shipping ({formatCurrency(shippingCost, currencySymbol)}).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200">
            <div className="text-[11px] font-medium uppercase tracking-wider text-rose-500 mb-1">
              Step 3: Platform & Gateway Cuts
            </div>
            <div className="text-xl font-medium text-rose-700 tabular-nums">
              -{formatCurrency(price - (cogs + shippingCost) - grossProfitBeforeAds, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed font-normal">
              Shopify / TikTok / Stripe merchant cuts, credit card fixed fees, and return allowances.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
            <div className="text-[11px] font-medium uppercase tracking-wider text-amber-700 mb-1">
              Step 4: Max Allowable CPA
            </div>
            <div className="text-xl font-medium text-amber-900 tabular-nums">
              {grossProfitBeforeAds > 0 ? formatCurrency(grossProfitBeforeAds, currencySymbol) : 'No viable CPA'}
            </div>
            <p className="text-xs text-amber-800 mt-2 leading-relaxed font-normal">
              {grossProfitBeforeAds > 0
                ? `Your Kill Point CPA. At this exact cost per sale, Break-Even ROAS is ${formatMultiplier(breakEvenRoas)}.`
                : `Unit contribution before ads is ${formatCurrency(grossProfitBeforeAds, currencySymbol)}. Break-Even ROAS is ${formatMultiplier(breakEvenRoas)}.`}
            </p>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-normal">
          <div>
            {grossProfitBeforeAds > 0 ? (
              <>
                <span className="font-medium text-amber-400">The Media Buyer Rule:</span> Never let Meta or TikTok spend more than{' '}
                <span className="font-medium underline text-white">{formatCurrency(grossProfitBeforeAds, currencySymbol)}</span> to acquire a sale on this SKU.
              </>
            ) : (
              <>
                <span className="font-medium text-rose-400">The Media Buyer Rule:</span> No viable CPA exists because unit contribution before ads is{' '}
                <span className="font-medium underline text-white">{formatCurrency(grossProfitBeforeAds, currencySymbol)}</span>. Do not run paid ads until unit economics are positive.
              </>
            )}
          </div>
          <span className="px-3 py-1 bg-white/10 rounded-full font-mono text-xs whitespace-nowrap">
            Break-Even ROAS = {formatMultiplier(breakEvenRoas)}
          </span>
        </div>
      </div>

      {/* 4. EXPANDED SEARCH INTENT FAQS (INDEXABLE ACCORDIONS) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center space-x-3 pb-6 border-b border-slate-100">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-800">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
              Frequently Asked Questions (Real Answers for Real Media Buyers)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light mt-0.5">
              Clear answers to the exact questions performance marketing agencies and founders ask every day.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-4.5">
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between text-left group transition-colors"
                >
                  <span className={`text-sm sm:text-base font-medium pr-4 ${isOpen ? 'text-slate-900 font-semibold' : 'text-slate-700 group-hover:text-slate-900'}`}>
                    {faq.q}
                  </span>
                  <div className={`p-1 rounded-md transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 bg-slate-100 text-slate-800' : 'text-slate-400'}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-light pr-6 pt-1 animate-fadeIn">
                    {faq.a}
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
