import React, { useState } from 'react';
import { formatCurrency, formatMultiplier, formatPercent, round2 } from '../../utils/calculatorMath';
import {
  HelpCircle,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  ChevronDown,
  Scale,
  Target,
  BarChart3,
  Layers,
  AlertTriangle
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
  breakEvenRoas = 1.90,
  grossProfitBeforeAds = 26.24,
  currencySymbol = '$',
}) => {
  // Tab for Visual Metric Diffs
  const [activeDiffTab, setActiveDiffTab] = useState<'roas-poas' | 'be-target' | 'cpa-cac' | 'gross-contrib'>('roas-poas');

  // Tab for Industry Vertical Benchmarks
  const [activeBenchmark, setActiveBenchmark] = useState<'apparel' | 'beauty' | 'electronics' | 'supplements' | 'furniture'>('apparel');

  // Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const diffItems = {
    'roas-poas': {
      title: 'ROAS vs. POAS (Profit On Ad Spend)',
      badge: 'Cash Flow vs. Vanity Turnover',
      summary: 'ROAS measures top-line sales turnover. POAS measures gross margin dollars deposited into your business checking account.',
      left: {
        label: 'ROAS (Return on Ad Spend)',
        formula: 'Total Revenue ÷ Ad Spend',
        pros: 'Universal metric reported across Meta, TikTok, and Google Ads dashboards.',
        danger: 'Completely blind to product manufacturing costs, platform cuts, and refunds. A 3.0x ROAS can still put you out of business if your gross margin is under 33%.',
        example: '$10,000 Revenue ÷ $4,000 Ad Spend = 2.50x ROAS (Looks good, but you might be bleeding cash).'
      },
      right: {
        label: 'POAS (Profit on Ad Spend)',
        formula: 'Gross Profit Before Ads ÷ Ad Spend',
        pros: 'True bottom-line indicator. Tells you exactly how many margin dollars each ad dollar generated after inventory and logistics.',
        danger: 'Requires connecting real-time COGS and merchant fee data, but eliminates financial blind spots.',
        example: '$5,250 Gross Profit ÷ $4,000 Ad Spend = 1.31x POAS (You netted $1,250 clean cash after all variable bills).'
      },
      verdict: 'Golden Rule: POAS < 1.0x loses cash; 1.0x is exact break-even; 1.30x+ is healthy and ready to scale aggressively.'
    },
    'be-target': {
      title: 'Break-Even ROAS vs. Target Scaling ROAS',
      badge: 'Survival Floor vs. Growth Cushion',
      summary: 'Break-Even is your absolute floor where you make exactly $0. Target ROAS builds the cushion that pays for salaries and software.',
      left: {
        label: 'Break-Even ROAS (Floor)',
        formula: 'Selling Price ÷ Max Allowable CPA',
        pros: 'Sets the non-negotiable stop-loss threshold for your media buyers and automated ad rules.',
        danger: 'Scaling at Break-Even leaves zero budget for payroll, Shopify apps, chargebacks, or taxes. It is a guardrail, never a goal.',
        example: 'At 1.90x Break-Even ROAS, you keep $0.00 profit per order. You simply covered ad spend and inventory.'
      },
      right: {
        label: 'Target Scaling ROAS (Goal)',
        formula: 'Selling Price ÷ (Max Allowable CPA - Desired Net Profit)',
        pros: 'Bakes in 15% to 25% net profit margin so your bank account compounds as ad spend scales.',
        danger: 'Higher target requires higher-converting ad creatives and stronger average order value (AOV) bundles.',
        example: 'At 3.08x Target ROAS, you pocket a healthy 20% Net Profit Margin ($10.00 cash per order) after all expenses.'
      },
      verdict: 'Execution Strategy: Use Break-Even ROAS as the automated pause trigger in your ad accounts, and Target ROAS as the budget increase trigger.'
    },
    'cpa-cac': {
      title: 'In-Platform CPA vs. Blended CAC (MER)',
      badge: 'Attribution Double-Counting Fix',
      summary: 'Ad platforms claim credit for every sale they touch. Blended CAC tracks what your business actually paid per customer.',
      left: {
        label: 'Attributed Ad CPA (Cost Per Acquisition)',
        formula: 'Platform Ad Spend ÷ In-Platform Reported Purchases',
        pros: 'Used by Facebook & TikTok algorithms to optimize individual ad creatives and ad sets.',
        danger: 'Ad platforms double-count view-through conversions and take credit for returning organic customers who would have bought anyway.',
        example: 'Meta reports a $12.00 CPA, but 25% of those buyers were already on your email list.'
      },
      right: {
        label: 'Blended CAC / MER (Marketing Efficiency Ratio)',
        formula: 'Total Ad Spend Across All Channels ÷ Total First-Time Customers',
        pros: 'The ultimate reality check for e-commerce founders. Zero attribution discrepancies or platform double-counting.',
        danger: 'Harder to attribute directly to an individual ad video, but essential for macro scaling decisions.',
        example: 'Total Spend ($5,000) ÷ New Buyers (312) = $16.02 True Blended CAC across the entire business.'
      },
      verdict: 'Attribution Law: Use in-platform CPA to test creative hooks, but manage company cash flow and agency budgets based on Blended MER.'
    },
    'gross-contrib': {
      title: 'Gross Margin vs. Contribution Margin',
      badge: 'The Hidden Profit Squeeze',
      summary: 'Gross Margin stops at factory product cost. Contribution Margin reveals what remains after the entire transaction is settled.',
      left: {
        label: 'Gross Margin (Factory Gate)',
        formula: '(Price - Product COGS) ÷ Price',
        pros: 'Simple baseline metric provided by suppliers and manufacturers.',
        danger: 'Ignores shipping boxes, merchant credit card processing (2.9% + $0.30), marketplace referral cuts, and return rates.',
        example: '($49.99 - $12.00) ÷ $49.99 = 76.0% Gross Margin. (Falsely makes you feel rich).'
      },
      right: {
        label: 'Contribution Margin (The True Floor)',
        formula: '(Price - COGS - Shipping - Platform Fees - Refunds) ÷ Price',
        pros: 'The exact cash left over to pay for advertising and business overhead.',
        danger: 'Lower number than gross margin, which forces realistic, disciplined media buying.',
        example: '($49.99 - $12 - $5 - $5.75 - $1.00) ÷ $49.99 = 52.5% Contribution Margin. Real allowable ad room is $26.24, not $37.99.'
      },
      verdict: 'Financial Truth: Always divide revenue by Contribution Margin (not Gross Margin) when calculating your Break-Even ROAS.'
    }
  };

  const activeDiff = diffItems[activeDiffTab];

  // Industry Vertical Benchmarks Data
  const benchmarksData = {
    apparel: {
      name: 'Apparel & Fashion',
      grossMargin: '55% – 68%',
      beRoas: '1.85x – 2.30x',
      targetRoas: '2.80x – 3.50x',
      returnsDrag: '15% – 25%',
      kicker: 'SIZING & RETURN RATE SENSITIVE',
      description: 'Fashion e-commerce carries significant refund and sizing exchange drag (15% to 25% return rates are standard). Due to reverse logistics and restocking fees, apparel stores require higher Target ROAS thresholds (2.8x+) to maintain healthy net cash flow.',
      tactics: [
        'Factor a minimum 10% to 15% return allowance directly into your unit economics before setting ad budgets.',
        'Deploy interactive sizing charts and video try-ons on landing pages to cut sizing exchanges by 30%.'
      ]
    },
    beauty: {
      name: 'Beauty & Cosmetics',
      grossMargin: '75% – 85%',
      beRoas: '1.20x – 1.45x',
      targetRoas: '1.80x – 2.20x',
      returnsDrag: '3% – 5%',
      kicker: 'HIGH MARGIN & REPEAT REORDERING',
      description: 'Skincare, haircare, and makeup brands operate with higher gross margins and recurring replenishment cycles. With low break-even thresholds (1.20x–1.45x), beauty brands can afford aggressive top-of-funnel customer acquisition.',
      tactics: [
        'Run 2-unit and 3-unit bundle offers at checkout to lift AOV above $65 and absorb fixed shipping costs.',
        'Model lower first-order ROAS thresholds only if historical 60-day cohort retention reliably offsets acquisition costs.'
      ]
    },
    electronics: {
      name: 'Consumer Electronics & Tech',
      grossMargin: '25% – 42%',
      beRoas: '2.50x – 3.50x',
      targetRoas: '3.80x – 5.00x',
      returnsDrag: '5% – 10%',
      kicker: 'LOW MARGIN & ONE-OFF TRANSACTIONS',
      description: 'Hardware and consumer electronics have high component costs and low repeat purchase frequency. With gross margins rarely exceeding 40%, media buyers must enforce tight Cost Per Acquisition (CPA) guardrails and rely on accessory upsells.',
      tactics: [
        'Include extended warranties and accessory add-on bundles at checkout to expand contribution margin.',
        'Use Google Shopping and PMax to target high-intent bottom-of-funnel search queries with exact SKUs.'
      ]
    },
    supplements: {
      name: 'Nutritional Supplements',
      grossMargin: '70% – 82%',
      beRoas: '1.35x – 1.65x',
      targetRoas: '1.70x – 2.10x',
      returnsDrag: '2% – 4%',
      kicker: 'SUBSCRIPTION RETENTION MODEL',
      description: 'Nutritional powders and wellness capsules have strong recurring replenishment cycles. When 60-day rebill retention is verified, brands can acquire customers near break-even on the first order to build compounding enterprise value.',
      tactics: [
        'Offer subscribe-and-save incentives to evaluate whether Day-30 and Day-60 retention metrics support initial customer acquisition costs.',
        'Optimize creative hooks around specific customer problems rather than generic ingredient lists.'
      ]
    },
    furniture: {
      name: 'Home Goods & Furniture',
      grossMargin: '45% – 58%',
      beRoas: '2.10x – 2.80x',
      targetRoas: '3.20x – 4.20x',
      returnsDrag: '4% – 8%',
      kicker: 'FREIGHT & OVERSIZED PARCEL DRAG',
      description: 'Heavy furniture and bulky decor suffer from dimensional weight carrier surcharges and expensive return shipping. Break-even ROAS must account for multi-box freight delivery and assembly damage claims.',
      tactics: [
        'Charge customer freight shipping or enforce minimum cart order tiers ($150+) to preserve pre-ad margins.',
        'Use 3D augmented reality viewer previews on product pages to reduce customer buyer remorse.'
      ]
    }
  };

  const activeBench = benchmarksData[activeBenchmark];

  // 8 Search-Intent FAQs
  const faqs = [
    {
      q: 'What is Break-Even ROAS and how is it calculated?',
      a: 'Break-Even ROAS is the exact Return on Ad Spend required so that net profit equals exactly $0.00. The mathematically complete formula is: Break-Even ROAS = Selling Price ÷ (Selling Price - Landed COGS - Shipping & Packaging - Payment Gateway Fees - Marketplace Commission - Return Allowance). If your ad campaigns deliver a ROAS below this floor, every sale produces an operational cash deficit.'
    },
    {
      q: 'Why does the standard formula (1 ÷ Profit Margin) lead to losing money?',
      a: 'The oversimplified formula (1 ÷ Margin) uses gross margin, which only deducts product manufacturing cost. It completely omits variable costs: merchant credit card processing (2.9% + $0.30), pick-and-pack fulfillment boxes, customer shipping, and return reserves. In practice, these omitted fees typically consume 12% to 20% of your retail price, causing brands to operate under a falsely low break-even threshold and lose money on every order.'
    },
    {
      q: 'What is a "Kill-Point CPA" and how do I use it in Meta and Google Ads?',
      a: 'Your Kill-Point CPA (also known as Max Allowable CPA) is equal to your Gross Profit Before Ads. It represents the maximum dollars you can pay to acquire a paying customer before losing money on the transaction. In Meta Ads Manager and Google Ads, you should configure automated rules to pause ad sets whose 3-day trailing CPA exceeds your Kill-Point CPA.'
    },
    {
      q: 'How do credit card processing fees and return rates impact Break-Even ROAS?',
      a: 'Merchant processing fees (2.9% + $0.30 per order) and customer refunds create significant margin drag. When an item is returned, you forfeit outbound shipping, payment processing fees, and packaging expenses. Factoring in even a modest 3% to 5% return drag raises your required Break-Even ROAS by 0.15x to 0.35x, protecting your operating cash reserves.'
    },
    {
      q: 'Can an e-commerce business scale profitably with a Break-Even ROAS above 3.0x?',
      a: 'Yes, but only with disciplined media buying and high average order value (AOV). Brands with high Break-Even ROAS floors (such as consumer electronics or dropshipping with 30% gross margins) must rely on post-purchase 1-click upsells, high-intent search ads (Google Shopping / PMax), and strict bid caps to maintain profitability.'
    },
    {
      q: 'What is the difference between Break-Even ROAS and Break-Even POAS?',
      a: 'Break-Even ROAS is a revenue-based multiplier that varies based on your product margins (e.g. 1.64x or 2.40x). Break-Even POAS (Profit On Ad Spend) is universally 1.0x across all businesses: when POAS = 1.0x, your pre-ad gross profit equals your advertising expenditure exactly. A POAS > 1.0x means you are generating true cash profit above all product and fulfillment expenses.'
    },
    {
      q: 'How should subscription and replenishment brands adjust their Break-Even ROAS?',
      a: 'Brands with proven 60-day customer re-order rates (such as supplements, coffee, and skincare) can afford to acquire customers at or slightly below initial break-even ROAS on Day 1. However, relying on projected LTV carries churn risk; brands must monitor cohort retention closely and ensure blended store-wide cash flow remains positive.'
    },
    {
      q: 'How do I automate stop-loss bid rules in Meta Ads Manager using my Break-Even ROAS?',
      a: 'Navigate to Meta Ads Manager ➔ Automated Rules ➔ Create Rule. Set the condition: "If 3-day trailing ROAS is less than [Your Break-Even ROAS] AND Spend is greater than [1.5x Kill-Point CPA], THEN Pause Ad Set." This automated rule cuts losing creatives before they incinerate company profits.'
    }
  ];

  return (
    <section className="w-full max-w-6xl mx-auto my-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* 
        ========================================================================
        1. MATTE HERO EDITORIAL BANNER: MONOCHROME, CLEAN, ZERO TOY PILLS
        ========================================================================
      */}
      <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 sm:p-10 shadow-sm text-white">
        <div>
          {/* Plain, clean badge without colorful pill styling */}
          <div className="inline-block px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-medium text-slate-300 mb-4">
            2026 E-Commerce Unit Economics Standard
          </div>

          {/* Solid White Headline */}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            The Break-Even ROAS Floor: How to Calculate Your Media Buying Kill-Point Before Spending $1 on Ads
          </h2>

          {/* Editorial Content with High Legibility & Zero Rainbow Text */}
          <div className="mt-5 space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl font-normal">
            <p>
              Every day, e-commerce founders and media buyers celebrate hitting a "profitable" 2.5x ROAS inside Meta Ads Manager or TikTok Ads—only to open their business checking account at the end of the month and wonder where the profit vanished.
            </p>
            <p>
              The culprit? Most online calculators rely on a dangerously naive formula: <code className="bg-white/10 text-white px-2 py-0.5 rounded font-mono text-xs sm:text-sm">Price ÷ (Price - COGS)</code>. They ignore merchant payment gateway processing (2.9% + $0.30), pick-and-pack boxes, customer parcel shipping, and return velocity.
            </p>
            <p>
              Consider a standard <strong className="text-white font-semibold">$50.00 retail transaction</strong> with a $15.00 product manufacturing cost. A naive formula suggests an enviable 70% gross margin and an allowable Break-Even ROAS of 1.43x. But when you deduct $6.00 in customer delivery shipping, $1.75 in payment processing, and a modest 4% refund drag ($2.00), your true pre-ad contribution shrinks from $35.00 down to <strong className="text-white font-semibold">$25.25</strong>. Your true Break-Even ROAS isn't 1.43x—it is <strong className="text-white font-semibold">1.98x</strong>. Running ads under the naive threshold causes an operational cash loss on every single order.
            </p>
            <p>
              This calculator provides transparent, uncompromised unit economics math. It establishes your <strong className="text-white font-semibold">Break-Even ROAS Floor</strong>, your <strong className="text-white font-semibold">Kill-Point CPA</strong>, and your <strong className="text-white font-semibold">stop-loss automated rules</strong> so you never scale an unprofitable ad set again.
            </p>
          </div>

          {/* Quick Metrics Glance Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-6 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Break-Even Floor</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {formatMultiplier(breakEvenRoas)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                Minimum ROAS for $0 loss
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Kill-Point CPA</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {grossProfitBeforeAds !== undefined && grossProfitBeforeAds > 0 ? (
                  formatCurrency(grossProfitBeforeAds, currencySymbol)
                ) : (
                  <span className="text-rose-400 text-sm font-semibold">No viable CPA</span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                Max allowable customer acquisition
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Pre-Ad Contribution</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {price > 0 && grossProfitBeforeAds !== undefined
                  ? formatPercent(round2((grossProfitBeforeAds / price) * 100))
                  : '0.0%'}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                Cash margin before ad spend
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Stop-Loss Trigger</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                &lt; {formatMultiplier(breakEvenRoas)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                Automated rule pause threshold
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        2. INTERACTIVE METRIC DIFFS: TABBED COMPARISON MODULE
        ========================================================================
      */}
      <div className="mt-12">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
            <Scale className="w-3.5 h-3.5 text-slate-600" />
            <span>Unit Economics Comparisons</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Key Break-Even & Scaling Metric Diffs
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Click through the core financial distinctions that separate amateur media buyers from profitable multi-channel brands.
          </p>
        </div>

        {/* Tab Selection Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-[#1B1B1B] p-2 rounded-xl border border-[#3D3D3D] shadow-sm">
          <button
            type="button"
            onClick={() => setActiveDiffTab('roas-poas')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'roas-poas'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>ROAS vs POAS</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'roas-poas' ? 'text-slate-600' : 'text-slate-400'}`}>Vanity vs Cash</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('be-target')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'be-target'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Break-Even vs Target</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'be-target' ? 'text-slate-600' : 'text-slate-400'}`}>Floor vs Growth</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('cpa-cac')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'cpa-cac'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Platform CPA vs MER</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'cpa-cac' ? 'text-slate-600' : 'text-slate-400'}`}>Attribution Reality</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('gross-contrib')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'gross-contrib'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Gross vs Contribution</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'gross-contrib' ? 'text-slate-600' : 'text-slate-400'}`}>Factory vs Doorstep</span>
          </button>
        </div>

        {/* Tab Detail Card */}
        <div className="mt-4 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {activeDiff.badge}
              </span>
              <h4 className="text-xl font-bold text-slate-900 mt-0.5">
                {activeDiff.title}
              </h4>
            </div>
            <p className="text-xs text-slate-500 max-w-md sm:text-right">
              {activeDiff.summary}
            </p>
          </div>

          {/* Two-Column Side by Side Battle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            
            {/* Left Pillar */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    {activeDiff.left.label}
                  </span>
                </div>
                <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs text-slate-800 font-semibold mb-3">
                  {activeDiff.left.formula}
                </div>
                <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  <p><strong>Primary Function:</strong> {activeDiff.left.pros}</p>
                  <p className="text-rose-700"><strong>The Trap:</strong> {activeDiff.left.danger}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs font-medium text-slate-800 bg-white/70 p-2.5 rounded-md">
                <strong>Example:</strong> {activeDiff.left.example}
              </div>
            </div>

            {/* Right Pillar */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    {activeDiff.right.label}
                  </span>
                </div>
                <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs text-slate-800 font-semibold mb-3">
                  {activeDiff.right.formula}
                </div>
                <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  <p><strong>Primary Function:</strong> {activeDiff.right.pros}</p>
                  <p className="text-amber-700"><strong>The Reality:</strong> {activeDiff.right.danger}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs font-medium text-slate-800 bg-white/70 p-2.5 rounded-md">
                <strong>Example:</strong> {activeDiff.right.example}
              </div>
            </div>

          </div>

          {/* Verdict Footer Banner */}
          <div className="mt-6 p-4 bg-slate-900 text-white rounded-xl text-xs sm:text-sm font-medium leading-relaxed">
            {activeDiff.verdict}
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        3. INDUSTRY VERTICAL BREAK-EVEN BENCHMARKS
        ========================================================================
      */}
      <div className="mt-14">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
            <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
            <span>Vertical Benchmarks</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Break-Even ROAS Benchmarks Across Top E-Commerce Verticals
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Break-even floors vary significantly based on return rates, logistics profiles, and repeat purchase frequency.
          </p>
        </div>

        {/* Industry Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {(['apparel', 'beauty', 'electronics', 'supplements', 'furniture'] as const).map(catKey => {
            const cat = benchmarksData[catKey];
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveBenchmark(catKey)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activeBenchmark === catKey
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Active Category Intelligence Dossier */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2 mb-6">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {activeBench.kicker}
              </span>
              <h4 className="text-xl font-bold text-slate-900 mt-0.5">
                {activeBench.name} Unit Economics Profile
              </h4>
            </div>
            <div className="text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              Return Drag: <strong>{activeBench.returnsDrag}</strong>
            </div>
          </div>

          {/* 3 Metric Scorecard for Vertical */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Gross Margin</div>
              <div className="text-xl font-bold text-slate-900 mt-1">{activeBench.grossMargin}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Landed factory-to-sale margin</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Break-Even Floor</div>
              <div className="text-xl font-bold text-slate-900 mt-1">{activeBench.beRoas}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Minimum survival ROAS</div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Target Scaling ROAS</div>
              <div className="text-xl font-bold text-slate-900 mt-1">{activeBench.targetRoas}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">15%–25% net profit cushion</div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
            {activeBench.description}
          </p>

          {/* Operational Tactics */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Media Buying Tactics for {activeBench.name}:
            </div>
            {activeBench.tactics.map((tactic, idx) => (
              <div key={idx} className="flex items-start text-xs text-slate-700 bg-slate-50/70 p-3 rounded-lg border border-slate-200/60">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mr-2.5">
                  {idx + 1}
                </span>
                <span className="leading-snug">{tactic}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        4. CONCRETE WORKED CASE STUDY: $60 ORDER SHOWDOWN
        ========================================================================
      */}
      <div className="mt-14 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl mb-6">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Case Study Showdown
          </span>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">
            Real Numbers: Naive Break-Even Calculation vs. True Landed Economics ($60 Order)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
            See how ignoring payment processing, parcel shipping, and return velocity creates an invisible 0.51x ROAS deficit that drains profit.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Approach A: Naive Calculation */}
          <div className="border border-rose-200 rounded-xl p-5 bg-rose-50/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-rose-100 mb-3">
                <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                  Approach A: Naive Formula (Price ÷ Margin)
                </span>
                <span className="text-xs font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded">
                  Hidden Loss
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between py-1 border-b border-rose-50">
                  <span className="text-slate-500">Retail Price:</span>
                  <span className="font-mono font-semibold">$60.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-50">
                  <span className="text-slate-500">Landed Product Cost (COGS):</span>
                  <span className="font-mono font-semibold">-$18.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-50">
                  <span className="text-slate-500">Modeled Contribution Before Ads:</span>
                  <span className="font-mono font-bold text-slate-900">$42.00 (70.0%)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-50">
                  <span className="text-slate-500">Customer Delivery Shipping:</span>
                  <span className="font-mono text-slate-400">$0.00 (Ignored)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-50">
                  <span className="text-slate-500">Merchant Gateway (2.9% + $0.30):</span>
                  <span className="font-mono text-slate-400">$0.00 (Ignored)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-50">
                  <span className="text-slate-500">Refund Allowance Buffer:</span>
                  <span className="font-mono text-slate-400">$0.00 (Ignored)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-rose-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900">Apparent Break-Even ROAS:</span>
                <span className="text-base font-extrabold text-rose-600 font-mono">1.43x</span>
              </div>
              <div className="text-[11px] text-rose-700 mt-1 font-medium">
                Scaling at 1.70x ROAS produces a <strong>net cash loss of -$5.96 per order</strong> because real fulfillment expenses were omitted.
              </div>
            </div>
          </div>

          {/* Approach B: True Landed Unit Economics */}
          <div className="border border-emerald-200 rounded-xl p-5 bg-emerald-50/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100 mb-3">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                  Approach B: True Landed Unit Economics
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  Cash Protected
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between py-1 border-b border-emerald-50">
                  <span className="text-slate-500">Retail Price:</span>
                  <span className="font-mono font-semibold">$60.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-50">
                  <span className="text-slate-500">Landed Product Cost (COGS):</span>
                  <span className="font-mono font-semibold">-$18.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-50">
                  <span className="text-slate-500">Customer Delivery Shipping:</span>
                  <span className="font-mono text-slate-600">-$6.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-50">
                  <span className="text-slate-500">Merchant Gateway (2.9% + $0.30):</span>
                  <span className="font-mono text-slate-600">-$2.04</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-50">
                  <span className="text-slate-500">5% Refund Allowance Buffer:</span>
                  <span className="font-mono text-slate-600">-$3.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-50">
                  <span className="text-slate-500">True Pre-Ad Contribution:</span>
                  <span className="font-mono font-bold text-slate-900">$30.96 (51.6%)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">True Break-Even ROAS Floor:</span>
                <span className="text-base font-extrabold text-emerald-700 font-mono">1.94x</span>
              </div>
              <div className="text-[11px] text-emerald-800 mt-1 font-medium">
                Setting ad stop-loss at 1.94x guarantees <strong>zero cash loss</strong> and locks in Kill-Point CPA at exactly $30.96.
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 
        ========================================================================
        5. AUTHENTIC SEARCH-INTENT FAQS
        ========================================================================
      */}
      <div className="mt-14 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
            <span>Break-Even FAQs</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions: Break-Even ROAS & Stop-Loss Rules
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Authoritative answers on calculating minimum ROAS floors, setting kill-point CPAs, and configuring automated ad account bid rules.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-100/60 transition-colors"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-slate-900' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </section>
  );
};
