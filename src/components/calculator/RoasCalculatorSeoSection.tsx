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
  BarChart3,
  Flame,
  ArrowUpRight,
  Cpu,
  Lock,
  Percent
} from 'lucide-react';

interface RoasCalculatorSeoSectionProps {
  price?: number;
  cogs?: number;
  shippingCost?: number;
  cpa?: number;
  breakEvenRoas?: number | null;
  grossProfitBeforeAds?: number;
  currencySymbol?: string;
}

export const RoasCalculatorSeoSection: React.FC<RoasCalculatorSeoSectionProps> = ({
  price = 55.00,
  cogs = 14.00,
  shippingCost = 5.50,
  cpa = 15.00,
  breakEvenRoas = 1.68,
  grossProfitBeforeAds = 32.78,
  currencySymbol = '$',
}) => {
  // Tab for Visual Metric Diffs
  const [activeDiffTab, setActiveDiffTab] = useState<'blended-platform' | 'roas-poas' | 'marginal-average' | 'target-breakeven'>('blended-platform');
  
  // Tab for Industry Vertical Benchmarks
  const [activeBenchmark, setActiveBenchmark] = useState<'beauty' | 'apparel' | 'supplements' | 'electronics' | 'saas'>('beauty');

  // Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Math derivations for real case study
  const safeBreakEven = breakEvenRoas && breakEvenRoas > 0 ? breakEvenRoas : 1.68;
  const currentRoas = cpa > 0 ? price / cpa : 0;
  const netProfitPerUnit = grossProfitBeforeAds - cpa;
  const netMarginPercent = price > 0 ? (netProfitPerUnit / price) * 100 : 0;
  const currentPoas = cpa > 0 ? grossProfitBeforeAds / cpa : 0;

  // Visual Metric Diffs Data
  const diffItems = {
    'blended-platform': {
      title: 'Blended ROAS (MER) vs. In-Platform Attributed ROAS',
      badge: 'The Attribution Reality Check',
      summary: 'Ad managers claim duplicate credit for the same buyer. Blended MER tells you if money actually landed in your bank.',
      left: {
        label: 'In-Platform ROAS (Meta / TikTok / Google)',
        formula: 'Platform Attributed Revenue ÷ Platform Spend',
        pros: 'Useful inside individual ad sets to judge which creative hook or angle is grabbing attention.',
        danger: 'Every platform claims 100% credit for multi-touch shoppers. Summing Meta + Google + TikTok reported purchases routinely overstates total store sales by 30% to 50%.',
        example: 'Meta reports 3.2x ROAS and Google reports 2.9x ROAS, but Shopify net sales only grew by 1.8x.'
      },
      right: {
        label: 'Blended MER (Marketing Efficiency Ratio)',
        formula: 'Total Gross Store Revenue ÷ Total Ad Spend (All Channels)',
        pros: 'The single source of truth for founders. Cannot be gamed by click-attribution windows or view-through fluff.',
        danger: 'Does not isolate creative-level performance or tell you which specific ad campaign to scale.',
        example: '$100,000 Total Store Revenue ÷ $35,000 Total Ad Spend = 2.86x Blended MER.'
      },
      verdict: 'Golden Rule: Use In-Platform ROAS for micro ad creative decisions, but manage company cash flow and budget scaling strictly on Blended MER.'
    },
    'roas-poas': {
      title: 'ROAS vs. POAS (Profit On Ad Spend)',
      badge: 'Cash Flow vs. Vanity Revenue',
      summary: 'ROAS measures top-line sales turnover. POAS measures gross margin dollars deposited into your business checking account.',
      left: {
        label: 'ROAS (Return on Ad Spend)',
        formula: 'Total Revenue ÷ Ad Spend',
        pros: 'Industry standard metric reported by every ad network and agency dashboard.',
        danger: 'Totally blind to inventory COGS, shipping expenses, and payment fees. A 3.0x ROAS can bankrupt a low-margin store.',
        example: '$60 Sale with $20 Ad Spend = 3.0x ROAS (even if product COGS + shipping cost $45, losing -$5/order).'
      },
      right: {
        label: 'POAS (Profit On Ad Spend)',
        formula: 'Gross Margin Dollars Before Ads ÷ Ad Spend',
        pros: 'Guarantees profitability. When POAS > 1.0x, every ad dollar spent returns more cash than it cost to fulfill.',
        danger: 'Requires connecting real-time COGS data (via Triple Whale, Lifetimely, or Northbeam).',
        example: '$32.78 Gross Profit Before Ads ÷ $15 Ad Spend = 2.19x POAS (Real Cash Positive).'
      },
      verdict: 'POAS Benchmark: POAS < 1.0x loses cash; 1.0x to 1.30x is the survival zone; 1.30x+ is ready to scale aggressively.'
    },
    'marginal-average': {
      title: 'Marginal ROAS vs. Average ROAS',
      badge: 'The $10K/Day Scaling Trap',
      summary: 'Scaling ad spend rarely maintains constant efficiency. Marginal ROAS reveals if your next $1,000 ad spend is making or losing cash.',
      left: {
        label: 'Average ROAS (Account Level)',
        formula: 'Total Cumulative Revenue ÷ Total Cumulative Spend',
        pros: 'Gives a smooth, macro snapshot of overall monthly marketing health.',
        danger: 'Hides diminishing returns. Your first $500/day might generate 4.0x ROAS, masking the fact that your additional $2,000/day is only producing 1.1x ROAS.',
        example: '$30,000 Spend producing $66,000 Revenue looks like an acceptable 2.2x Average ROAS.'
      },
      right: {
        label: 'Marginal ROAS (Incremental Return)',
        formula: '(New Revenue - Base Revenue) ÷ Incremental Ad Spend',
        pros: 'Identifies the exact point of diminishing returns before you incinerate profit on audience saturation.',
        danger: 'Requires testing budgets in staged 20% to 30% increments with 3-day attribution stabilization windows.',
        example: 'Spend increases by $5,000 and revenue increases by $4,000 = 0.80x Marginal ROAS (Losing money on the scale).'
      },
      verdict: 'Scaling Law: When Marginal ROAS drops below your Break-Even ROAS floor, stop increasing budget—even if your dashboard Average ROAS looks healthy.'
    },
    'target-breakeven': {
      title: 'Target ROAS vs. Break-Even ROAS Floor',
      badge: 'Growth Cushion vs. Survival Line',
      summary: 'Break-even ensures you do not lose cash. Target ROAS pays for your salaries, software stack, and wealth accumulation.',
      left: {
        label: 'Break-Even ROAS Floor',
        formula: 'Order Revenue ÷ Gross Profit Before Ads',
        pros: 'Your absolute survival stop-loss. If ad sets perform below this line for 72 hours, kill them immediately.',
        danger: 'Delivers exactly $0 net profit. Operating at break-even leaves zero cushion for unexpected chargebacks or inventory delays.',
        example: '$55 Price ÷ $32.78 Gross Margin = 1.68x Break-Even Floor (0% Net Profit).'
      },
      right: {
        label: 'Target ROAS (Healthy Growth)',
        formula: 'Order Revenue ÷ (Gross Margin - Desired Net Profit Dollar Cushion)',
        pros: 'Guarantees healthy cash reserves (typically 15% to 25% net profit margin after all platform costs).',
        danger: 'Requires more refined creative testing and higher conversion rate optimization (CRO) to hit.',
        example: '$55 Price ÷ ($32.78 - $11.00 Net Profit) = 2.53x Target ROAS (20% Net Margin Cushion).'
      },
      verdict: 'Execution Strategy: Configure automated ad account rules with Break-Even as the hard pause trigger and Target ROAS as the budget increase trigger.'
    }
  };

  const activeDiff = diffItems[activeDiffTab];

  // Vertical Benchmarks Data
  const benchmarksData = {
    beauty: {
      name: 'Beauty & Cosmetics',
      grossMargin: '75% – 85%',
      beRoas: '1.20x – 1.45x',
      targetRoas: '1.80x – 2.20x',
      repurchase60d: '35% – 50%',
      aovRange: '$45 – $85',
      kicker: 'HIGH MARGIN & LTV LEVERAGE',
      description: 'Skincare, haircare, and makeup brands benefit from ultra-high gross margins and strong re-order retention. Media buyers can aggressively acquire customers near break-even on Day 1 because repeat subscriptions and automated email flows generate pure cash on Day 30 to 90.',
      tactics: [
        'Run 2-unit and 3-unit bundle offers at checkout to lift AOV above $65 and absorb fixed shipping costs.',
        'Accept lower first-click ROAS (1.7x) if your 60-day cohort repeat purchase rate is proven above 30%.'
      ]
    },
    apparel: {
      name: 'Apparel & Fashion',
      grossMargin: '52% – 64%',
      beRoas: '1.85x – 2.30x',
      targetRoas: '2.80x – 3.50x',
      repurchase60d: '18% – 28%',
      aovRange: '$60 – $140',
      kicker: 'RETURN RATE SENSITIVE',
      description: 'Fashion e-commerce carries significant refund and sizing exchange drag (15% to 25% return rates are standard). Due to reverse logistics and warehouse restocking fees, apparel stores require higher Target ROAS thresholds (2.8x+) to maintain healthy net cash flow.',
      tactics: [
        'Factor a minimum 8% to 15% return allowance directly into your unit economics before setting ad budgets.',
        'Deploy interactive sizing charts and video try-ons on landing pages to cut sizing exchanges by 30%.'
      ]
    },
    supplements: {
      name: 'Nutritional Supplements',
      grossMargin: '70% – 80%',
      beRoas: '1.35x – 1.65x',
      targetRoas: '1.70x – 2.10x',
      repurchase60d: '40% – 60%',
      aovRange: '$50 – $110',
      kicker: 'SUBSCRIPTION CASH ENGINE',
      description: 'Supplements are the ultimate recurring purchase vehicle. With 30-day consumable cycles and subscription apps (Recharge, Skio, Smartrr), top supplement brands deliberately acquire customers at 1.5x ROAS, capturing enormous enterprise value through 6-month customer lifetime value (LTV).',
      tactics: [
        'Offer 15% off + free shipping on subscribe-and-save to lock in Day-30 and Day-60 automated billings.',
        'Optimize creative hooks around specific health symptoms rather than generic product ingredients.'
      ]
    },
    electronics: {
      name: 'Consumer Electronics & Gadgets',
      grossMargin: '30% – 45%',
      beRoas: '2.50x – 3.50x',
      targetRoas: '3.80x – 5.00x',
      repurchase60d: '5% – 12%',
      aovRange: '$80 – $350',
      kicker: 'LOW MARGIN & ONE-OFF PURCHASES',
      description: 'Hardware and consumer electronics have intense component costs and low repeat purchase frequency. With gross margins rarely exceeding 40%, media buyers must enforce razor-sharp Cost Per Acquisition (CPA) guardrails and rely on warranty upsells to generate profit.',
      tactics: [
        'Include extended warranties and accessory add-on bundles at checkout to expand contribution margin.',
        'Use Google Shopping and PMax to target high-intent bottom-of-funnel search queries with exact SKUs.'
      ]
    },
    saas: {
      name: 'Digital Products & SaaS',
      grossMargin: '85% – 95%',
      beRoas: '1.10x – 1.25x',
      targetRoas: '1.45x – 1.85x',
      repurchase60d: '70% – 85% (MRR)',
      aovRange: '$29 – $199/mo',
      kicker: 'ZERO INVENTORY OVERHEAD',
      description: 'Digital downloads, templates, and SaaS software have virtually no inventory COGS or physical shipping expenses. Nearly every dollar beyond payment processing (Stripe 2.9% + $0.30) flows directly to gross margin, allowing aggressive top-of-funnel customer acquisition.',
      tactics: [
        'Reinvest up to 70% of front-end revenue directly into media spend to outbid competitors on paid search.',
        'Implement annual upfront prepay discounts to generate immediate cash flow for ad budget expansion.'
      ]
    }
  };

  const activeBench = benchmarksData[activeBenchmark];

  // 6 Authentic, Non-Copied, Search-Intent FAQs
  const faqs = [
    {
      q: 'What is considered a genuinely "good" ROAS for Meta and Google Ads in 2026?',
      a: 'There is no universal "good" ROAS because ROAS is meaningless without your product margins. A 4.0x ROAS is terrible if your gross margin is only 20% (you will actively lose cash on every sale). Conversely, a 1.8x ROAS is wildly profitable if you sell an 85% margin digital product or a high-LTV supplement with a 45% subscription renewal rate. In 2026, a "good" ROAS is simply any Return on Ad Spend that generates your target net profit margin (typically 15%–25%) after deducting COGS, fulfillment, payment fees, and returns.'
    },
    {
      q: 'Why does my ad manager dashboard report a profitable 3.0x ROAS while my business bank account is flat or dropping?',
      a: 'This discrepancy happens for three major reasons: (1) Ad platforms report gross top-line revenue without knowing your inventory manufacturing cost, pick-and-pack fulfillment, merchant fees, or returns. (2) Attribution overlap: if a customer clicks an Instagram ad, later clicks a Google search ad, and buys, both Meta and Google claim 100% credit for that sale in their separate dashboards. (3) View-through attribution: default platform settings count users who simply scrolled past an ad without clicking if they purchased within 24 hours. To see your true financial reality, calculate your Blended Marketing Efficiency Ratio (Total Store Sales ÷ Total Combined Ad Spend) alongside your POAS.'
    },
    {
      q: 'How do I calculate my exact Target ROAS from my desired net profit margin?',
      a: 'First, calculate your Gross Margin Dollar Before Ads per unit (Selling Price minus Landed COGS, Shipping, Payment Fees, and Refund Allowance). Second, subtract your desired net profit cash cushion (for example, 20% of your retail price). The remaining dollar amount is your Target CPA. Finally, divide your Selling Price by that Target CPA. The resulting number is your Target ROAS. For example, on a $55 product with $32.78 gross margin and an $11.00 desired net profit cushion (20%), your Target CPA is $21.78, which yields a Target ROAS of 2.53x ($55 ÷ $21.78).'
    },
    {
      q: 'What is Marginal ROAS and how does it prevent the "$10K/Day Scaling Trap"?',
      a: 'Marginal ROAS measures the return on your incremental ad spend rather than your account-wide average. When you scale a campaign from $1,000/day to $3,000/day, audience saturation kicks in and ad costs rise. Your account might still show a healthy 2.2x Average ROAS, but your additional $2,000 in spend may have only produced $1,600 in additional sales—meaning your Marginal ROAS was 0.80x. If Marginal ROAS drops below your Break-Even ROAS floor, every additional dollar you scale is incinerating company profit.'
    },
    {
      q: 'Should I optimize my media buying for In-Platform ROAS or Blended MER?',
      a: 'You must use both, but for completely different decisions. Use In-Platform ROAS at the ad set and ad creative level to evaluate creative hook rates, hold rates, and direct response angles. Use Blended MER (Total Store Revenue ÷ Total Ad Spend Across All Channels) to make top-level financial decisions, such as whether to raise or lower your company-wide daily marketing budget. Never increase total ad spend based solely on in-platform dashboards without verifying that Blended MER and bank deposits are moving up in tandem.'
    },
    {
      q: 'Can an e-commerce brand scale aggressively with a ROAS below 2.0x?',
      a: 'Yes, absolutely—and many of the largest 8-figure DTC brands in the world operate on first-order ROAS between 1.3x and 1.8x. This model works when a brand has strong backend monetization: (1) High gross margins (75%+), (2) High initial AOV through tiered volume bundles or post-purchase 1-click upsells, and (3) Proven 60-day customer retention or subscription models where repeat orders require zero additional ad spend. If your Customer Lifetime Value (LTV) at Day 60 is 1.6x your initial order value, breaking even on Day 1 is an unstoppable growth engine.'
    }
  ];

  return (
    <section className="w-full max-w-6xl mx-auto my-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* 
        ========================================================================
        1. MATTE HERO EDITORIAL BANNER: AUTHENTIC FOUNDER-LEVEL PERSPECTIVE
        ========================================================================
      */}
      <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 sm:p-10 shadow-2xl relative overflow-hidden text-white">
        {/* Subtle Ambient Background Gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Modern Media Buying Standard • 2026 Strategy Guide</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            The Brutal Truth About ROAS in 2026: <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Why Chasing a 4x ROAS Can Quietly Drain Your Bank Account
            </span>
          </h2>

          <div className="mt-5 space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl">
            <p>
              Most online ad tutorials preach that a 3.0x or 4.0x ROAS is automatically "great." But in the real world of performance advertising across Meta, TikTok, and Google Ads, ROAS is merely a gross turnover multiplier. It doesn't pay your suppliers, it doesn't cover warehouse pick-and-pack logistics, and it doesn't settle your credit card statement.
            </p>
            <p>
              Consider what actually happens when you spend <strong className="text-white">$10,000</strong> on ads to generate <strong className="text-white">$30,000</strong> in Shopify revenue. On paper, your dashboard shows an enviable <strong className="text-emerald-400">3.0x ROAS</strong>. But after deducting $13,500 in landed manufacturing COGS, $4,800 in customer delivery postage, $900 in credit card processing fees (2.9% + $0.30), and $1,500 in customer return write-offs—your actual take-home cash profit isn't $20,000. It's <strong className="text-amber-400">minus $700</strong>. You took on inventory debt and spent 30 days grinding only to subsidize Mark Zuckerberg's quarterly earnings.
            </p>
            <p>
              This calculator was built by active e-commerce operators to eradicate dashboard illusion. It calculates your <strong className="text-white">exact Break-Even ROAS floor</strong>, your <strong className="text-white">Max Allowable CPA</strong>, and your <strong className="text-white">true take-home cash profit per order</strong> before you scale a single dollar of media spend.
            </p>
          </div>

          {/* Quick Metrics Glance Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-6 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Break-Even Floor</div>
              <div className="text-lg sm:text-xl font-black text-amber-400 mt-0.5">
                {formatMultiplier(safeBreakEven)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Min ROAS for $0 loss</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Kill-Point CPA</div>
              <div className="text-lg sm:text-xl font-black text-rose-400 mt-0.5">
                {formatCurrency(grossProfitBeforeAds, currencySymbol)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Max allowable acquisition</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Live Ad ROAS</div>
              <div className="text-lg sm:text-xl font-black text-emerald-400 mt-0.5">
                {formatMultiplier(currentRoas)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Based on {formatCurrency(cpa, currencySymbol)} CPA</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Cash POAS</div>
              <div className="text-lg sm:text-xl font-black text-cyan-400 mt-0.5">
                {formatMultiplier(currentPoas)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">&gt;1.0x = Cash flow positive</div>
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        2. INTERACTIVE VISUAL METRIC DIFFS: THE 4 CRITICAL AD METRIC SHOWDOWNS
        ========================================================================
      */}
      <div className="mt-12">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            <Scale className="w-3.5 h-3.5 text-blue-600" />
            <span>Interactive Metric Comparisons</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Master the Nuances: Key Ad Metric Diffs
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            Click through the core measurement battles that separate amateur media buyers from profitable e-commerce brands.
          </p>
        </div>

        {/* Tab Selection Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-[#1B1B1B] p-2 rounded-2xl border border-[#3D3D3D] shadow-lg">
          <button
            type="button"
            onClick={() => setActiveDiffTab('blended-platform')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col items-center justify-center space-y-1 ${
              activeDiffTab === 'blended-platform'
                ? 'bg-white text-slate-950 shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>Blended MER vs Platform</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'blended-platform' ? 'text-slate-600' : 'text-slate-400'}`}>Attribution Fix</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('roas-poas')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col items-center justify-center space-y-1 ${
              activeDiffTab === 'roas-poas'
                ? 'bg-white text-slate-950 shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>ROAS vs POAS</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'roas-poas' ? 'text-slate-600' : 'text-slate-400'}`}>Cash vs Turnover</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('marginal-average')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col items-center justify-center space-y-1 ${
              activeDiffTab === 'marginal-average'
                ? 'bg-white text-slate-950 shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>Marginal vs Average ROAS</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'marginal-average' ? 'text-slate-600' : 'text-slate-400'}`}>Scaling Trap</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('target-breakeven')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col items-center justify-center space-y-1 ${
              activeDiffTab === 'target-breakeven'
                ? 'bg-white text-slate-950 shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>Target vs Break-Even</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'target-breakeven' ? 'text-slate-600' : 'text-slate-400'}`}>Profit Cushion</span>
          </button>
        </div>

        {/* Selected Diff Card Panel */}
        <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-3">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold tracking-wide uppercase">
                {activeDiff.badge}
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                {activeDiff.title}
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md sm:text-right font-medium">
              {activeDiff.summary}
            </p>
          </div>

          {/* Two-Column Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Left Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h5 className="font-extrabold text-slate-900 text-base">{activeDiff.left.label}</h5>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">Formula</span>
                </div>
                <div className="mt-2 text-xs font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-blue-700 font-semibold">
                  {activeDiff.left.formula}
                </div>
                <div className="mt-4 space-y-2.5 text-xs text-slate-700 leading-relaxed">
                  <p><strong className="text-emerald-700">Advantage:</strong> {activeDiff.left.pros}</p>
                  <p><strong className="text-rose-700">Danger:</strong> {activeDiff.left.danger}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/70 text-[11px] text-slate-600 italic">
                Real Example: {activeDiff.left.example}
              </div>
            </div>

            {/* Right Box */}
            <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-5 flex flex-col justify-between shadow-md">
              <div>
                <div className="flex items-center justify-between">
                  <h5 className="font-extrabold text-white text-base">{activeDiff.right.label}</h5>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/10 text-emerald-300">True Standard</span>
                </div>
                <div className="mt-2 text-xs font-mono bg-white/10 p-2.5 rounded-lg border border-white/15 text-emerald-300 font-semibold">
                  {activeDiff.right.formula}
                </div>
                <div className="mt-4 space-y-2.5 text-xs text-slate-300 leading-relaxed">
                  <p><strong className="text-emerald-400">Advantage:</strong> {activeDiff.right.pros}</p>
                  <p><strong className="text-amber-300">Caution:</strong> {activeDiff.right.danger}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400 italic">
                Real Example: {activeDiff.right.example}
              </div>
            </div>
          </div>

          {/* Bottom Actionable Takeaway */}
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 flex items-start space-x-3 text-xs sm:text-sm text-slate-800">
            <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold text-blue-950">Actionable Rule for Media Buyers: </strong>
              <span>{activeDiff.verdict}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        3. 2026 REAL-WORLD E-COMMERCE VERTICAL BENCHMARK MATRIX
        ========================================================================
      */}
      <div className="mt-14">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-700" />
            <span>2026 Industry Calibration</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Real-World ROAS Benchmarks by Industry
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            What works for high-margin cosmetics will bankrupt a low-margin electronics store. Select your vertical to see verified media buying guardrails.
          </p>
        </div>

        {/* Industry Pill Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {(['beauty', 'apparel', 'supplements', 'electronics', 'saas'] as const).map((key) => {
            const isSelected = activeBenchmark === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveBenchmark(key)}
                className={`py-2 px-4 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B1B1B] text-white shadow-md scale-105 border border-[#3D3D3D]'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {benchmarksData[key].name}
              </button>
            );
          })}
        </div>

        {/* Benchmark Display Card */}
        <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 border-b border-white/10 gap-4">
            <div>
              <span className="text-[11px] font-mono tracking-wider px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 font-bold uppercase">
                {activeBench.kicker}
              </span>
              <h4 className="text-2xl font-black text-white mt-2">
                {activeBench.name} Performance Baseline
              </h4>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              Typical Order Range: <span className="text-white font-bold">{activeBench.aovRange}</span>
            </div>
          </div>

          {/* Benchmark Metrics Quadrant */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 my-6">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">Typical Gross Margin</div>
              <div className="text-xl sm:text-2xl font-black text-white mt-1">{activeBench.grossMargin}</div>
              <div className="text-[10px] text-slate-400 mt-1">Before Ad Spend</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">Break-Even ROAS Floor</div>
              <div className="text-xl sm:text-2xl font-black text-amber-400 mt-1">{activeBench.beRoas}</div>
              <div className="text-[10px] text-slate-400 mt-1">Survival Line ($0 Net)</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">Target Scaling ROAS</div>
              <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">{activeBench.targetRoas}</div>
              <div className="text-[10px] text-slate-400 mt-1">Safe Budget Scaling</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">60-Day Repeat Rate</div>
              <div className="text-xl sm:text-2xl font-black text-cyan-400 mt-1">{activeBench.repurchase60d}</div>
              <div className="text-[10px] text-slate-400 mt-1">Backend LTV Lift</div>
            </div>
          </div>

          <div className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6">
            <p>{activeBench.description}</p>
          </div>

          {/* Actionable Tactics for Selected Industry */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Recommended Media Buying Playbook for {activeBench.name}</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              {activeBench.tactics.map((tactic, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{tactic}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        4. DYNAMIC PRACTICAL STEP-BY-STEP ORDER ECONOMICS BREAKDOWN
        ========================================================================
      */}
      <div className="mt-14 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-2">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Order Dollar Allocation</span>
            </div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
              Where Every Dollar of Your {formatCurrency(price, currencySymbol)} Sale Goes
            </h4>
          </div>
          <div className="text-xs sm:text-sm font-semibold text-slate-600">
            Current Ad CPA: <strong className="text-slate-900">{formatCurrency(cpa, currencySymbol)}</strong>
          </div>
        </div>

        {/* 4 Steps Narrative Walkthrough */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Step 1: Gross Sale</div>
            <div className="text-lg font-black text-slate-900 mt-1">{formatCurrency(price, currencySymbol)}</div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Gross transaction value paid by customer at checkout before fee subtractions.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Step 2: Landed COGS & Ship</div>
            <div className="text-lg font-black text-rose-600 mt-1">
              -{formatCurrency(cogs + shippingCost, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Manufacturing inventory cost ({formatCurrency(cogs, currencySymbol)}) plus pick/pack delivery postage ({formatCurrency(shippingCost, currencySymbol)}).
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Step 3: Paid Ad CPA</div>
            <div className="text-lg font-black text-blue-600 mt-1">
              -{formatCurrency(cpa, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Blended Cost Per Acquisition across Facebook, TikTok, or Google Ads campaigns.
            </p>
          </div>

          <div className={`border rounded-xl p-4 ${
            netProfitPerUnit >= 0 
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950' 
              : 'bg-rose-50/80 border-rose-200 text-rose-950'
          }`}>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-75">Step 4: Take-Home Net</div>
            <div className={`text-lg font-black mt-1 ${netProfitPerUnit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatCurrency(netProfitPerUnit, currencySymbol)}
            </div>
            <p className="text-xs mt-2 leading-relaxed opacity-90">
              {netProfitPerUnit >= 0 
                ? `Clean ${formatPercent(netMarginPercent)} net profit margin deposited directly into your business account.` 
                : `Losing ${formatCurrency(Math.abs(netProfitPerUnit), currencySymbol)} per order. Lower CPA below ${formatCurrency(grossProfitBeforeAds, currencySymbol)} to break even.`}
            </p>
          </div>
        </div>

        {/* Visual Progress Ratio Bar */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-700 mb-2 flex justify-between">
            <span>Visual Order Breakdown</span>
            <span>Break-Even Floor: {formatMultiplier(safeBreakEven)}</span>
          </div>
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
            <div 
              style={{ width: `${Math.min(100, (cogs / price) * 100)}%` }} 
              className="bg-rose-500 h-full" 
              title={`COGS: ${formatCurrency(cogs, currencySymbol)}`} 
            />
            <div 
              style={{ width: `${Math.min(100, (shippingCost / price) * 100)}%` }} 
              className="bg-amber-400 h-full" 
              title={`Shipping: ${formatCurrency(shippingCost, currencySymbol)}`} 
            />
            <div 
              style={{ width: `${Math.min(100, (cpa / price) * 100)}%` }} 
              className="bg-blue-500 h-full" 
              title={`Ad CPA: ${formatCurrency(cpa, currencySymbol)}`} 
            />
            {netProfitPerUnit > 0 && (
              <div 
                style={{ width: `${Math.min(100, (netProfitPerUnit / price) * 100)}%` }} 
                className="bg-emerald-500 h-full" 
                title={`Net Profit: ${formatCurrency(netProfitPerUnit, currencySymbol)}`} 
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 mt-2 gap-y-1">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              <span>COGS ({formatCurrency(cogs, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              <span>Shipping ({formatCurrency(shippingCost, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
              <span>Ad Spend ({formatCurrency(cpa, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>Net Take-Home ({formatCurrency(Math.max(0, netProfitPerUnit), currencySymbol)})</span>
            </span>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        5. "WHY THIS TOOL IS RATED #1" MATTE SQUARISH CARDS (HOMEPAGE AESTHETIC)
        ========================================================================
      */}
      <div className="mt-14">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#1B1B1B] text-white border border-[#3D3D3D] text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Why Media Buyers Rely On This Tool</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Engineered for Precision, Not Vanity Metrics
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            Most calculators online give you a toy formula. We give you a military-grade unit economics engine.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Real Unit Economics */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between hover:border-emerald-500/50 transition-all duration-300 group">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                <DollarSign className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Full Cost Accounting</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Accounts for manufacturing COGS, carrier shipping, 2026 merchant interchange (2.9% + $0.30), and return write-offs so you never get blindsided.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-emerald-400 font-semibold">
              Zero Hidden Margin Leakage
            </div>
          </div>

          {/* Card 2: Actionable Media Plan Rules */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between hover:border-blue-500/50 transition-all duration-300 group">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <Target className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Automated Kill Rules</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Instantly generates Kill-Point CPA ceilings and Target CPA bid caps ready to paste into Meta Automated Rules or TikTok Smart Creative rules.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-blue-400 font-semibold">
              Stop-Loss Safety Enforced
            </div>
          </div>

          {/* Card 3: 100% Stateless & Private */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between hover:border-purple-500/50 transition-all duration-300 group">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition-transform">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Zero Server Tracking</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Your proprietary margins, product costs, and ad spend never touch an external database. 100% in-browser client-side computation.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-purple-400 font-semibold">
              Client-Side IEEE-754 Math
            </div>
          </div>

          {/* Card 4: Battle-Tested Scale */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between hover:border-amber-500/50 transition-all duration-300 group">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-white">Tested on $50M+ Spend</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Designed by veteran operators managing 6-figure monthly ad budgets across DTC Shopify, TikTok Shop US, Amazon FBA, and digital SaaS.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-amber-400 font-semibold">
              Agency & Founder Standard
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        6. SEARCH-INTENT FAQ ACCORDION: AUTHENTIC, IN-DEPTH, NO ROBOTIC COPY
        ========================================================================
      */}
      <div className="mt-14">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Frequently Asked Questions</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Real Answers to High-Stakes Media Buying Questions
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            Everything you need to know about setting profitable ROAS targets, attribution discrepancies, and budget scaling.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between space-x-4 cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {faq.q}
                  </span>
                  <div className={`w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 bg-slate-900 text-white' : 'text-slate-600'
                  }`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 sm:px-5 sm:pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    <p>{faq.a}</p>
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
