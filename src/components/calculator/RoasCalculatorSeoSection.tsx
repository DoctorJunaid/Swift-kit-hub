import React, { useState } from 'react';
import { formatCurrency, formatMultiplier, formatPercent, round2 } from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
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
  Lock,
  Zap
} from 'lucide-react';

interface RoasCalculatorSeoSectionProps {
  price?: number;
  cogs?: number;
  shippingCost?: number;
  processingFee?: number;
  cpa?: number;
  breakEvenRoas?: number | null;
  grossProfitBeforeAds?: number;
  netProfit?: number;
  netMarginPercent?: number;
  currencySymbol?: string;
  outputs?: CalculatorOutputs;
  inputs?: CalculatorInputs;
}

export const RoasCalculatorSeoSection: React.FC<RoasCalculatorSeoSectionProps> = ({
  price = 55.00,
  cogs = 14.00,
  shippingCost = 5.50,
  processingFee = 1.90,
  cpa = 38.00,
  breakEvenRoas = 1.64,
  grossProfitBeforeAds = 33.60,
  netProfit,
  netMarginPercent,
  currencySymbol = '$',
  outputs,
  inputs,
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

  // Math derivations - prioritize shared unified outputs to guarantee cross-component consistency
  const priceVal = inputs?.price ?? price;
  const cpaVal = inputs?.adSpendCpa ?? cpa;
  const cogsVal = inputs?.cogs ?? cogs;
  const shippingVal = inputs?.shippingCost ?? shippingCost;
  const processingVal = outputs?.totalPlatformFees ?? processingFee;
  const grossProfitVal = outputs?.grossProfitBeforeAds ?? grossProfitBeforeAds;
  const safeBreakEven = outputs ? outputs.breakEvenRoas : (breakEvenRoas && breakEvenRoas > 0 ? breakEvenRoas : null);
  const currentRoas = outputs ? outputs.actualRoas : (cpaVal > 0 && priceVal > 0 ? round2(priceVal / cpaVal) : null);
  const netProfitPerUnit = outputs?.netProfit ?? netProfit ?? round2(grossProfitVal - cpaVal);
  const netMarginPercentVal = outputs?.netMarginPercent ?? netMarginPercent ?? (priceVal > 0 ? round2((netProfitPerUnit / priceVal) * 100) : 0);
  const currentPoas = outputs ? outputs.currentPoas : (cpaVal > 0 ? round2(grossProfitVal / cpaVal) : null);

  // Visual Metric Diffs Data
  const diffItems = {
    'blended-platform': {
      title: 'Blended ROAS (MER) vs. In-Platform Attributed ROAS',
      badge: 'Attribution Reality Check',
      summary: 'Ad dashboards claim duplicate credit for multi-touch shoppers. Blended MER tracks what actually reaches your bank account.',
      left: {
        label: 'In-Platform ROAS (Meta / TikTok / Google)',
        formula: 'Platform Attributed Revenue ÷ Platform Spend',
        pros: 'Useful inside individual ad sets to judge which creative hook or angle is grabbing user attention.',
        danger: 'Every platform claims 100% credit for multi-touch shoppers. Summing Meta + Google + TikTok reported purchases routinely overstates total store sales by 30% to 50%.',
        example: 'Meta reports 3.2x ROAS and Google reports 2.9x ROAS, but Shopify net sales only grew by 1.8x.'
      },
      right: {
        label: 'Blended MER (Marketing Efficiency Ratio)',
        formula: 'Total Gross Store Revenue ÷ Total Ad Spend (All Channels)',
        pros: 'A consolidated store-level efficiency metric for founders. Minimizes distortion from cross-platform duplicate click attribution windows.',
        danger: 'Does not isolate creative-level performance or tell you which specific ad campaign to scale.',
        example: '$100,000 Total Store Revenue ÷ $35,000 Total Ad Spend = 2.86x Blended MER.'
      },
      verdict: 'Golden Rule: Use In-Platform ROAS for micro ad creative decisions, but manage company cash flow and budget scaling grounded in Blended MER.'
    },
    'roas-poas': {
      title: 'ROAS vs. POAS (Profit On Ad Spend)',
      badge: 'Cash Flow vs. Turnover',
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
        pros: 'Direct profitability indicator. When POAS > 1.0x, every advertising dollar returns more gross margin than product and fulfillment expenses.',
        danger: 'Requires connecting real-time COGS data (via Triple Whale, Lifetimely, or Northbeam).',
        example: '$33.60 Gross Profit Before Ads ÷ $15.00 Ad Spend = 2.24x POAS (Real Cash Positive).'
      },
      verdict: 'POAS Benchmark: POAS < 1.0x loses cash; 1.0x to 1.30x is the survival zone; 1.30x+ is ready to scale aggressively.'
    },
    'marginal-average': {
      title: 'Marginal ROAS vs. Average ROAS',
      badge: 'The Scaling Trap',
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
      badge: 'Growth Cushion vs. Floor',
      summary: 'Break-even ensures you do not lose cash. Target ROAS pays for your salaries, software stack, and wealth accumulation.',
      left: {
        label: 'Break-Even ROAS Floor',
        formula: 'Order Revenue ÷ Gross Profit Before Ads',
        pros: 'Your absolute survival stop-loss. If ad sets perform below this line for 72 hours, kill them immediately.',
        danger: 'Delivers exactly $0 net profit. Operating at break-even leaves zero cushion for unexpected chargebacks or inventory delays.',
        example: '$55.00 Price ÷ $33.60 Gross Margin = 1.64x Break-Even Floor (0% Net Profit).'
      },
      right: {
        label: 'Target ROAS (Healthy Growth)',
        formula: 'Order Revenue ÷ (Gross Margin - Desired Net Profit Dollar Cushion)',
        pros: 'Builds a healthy cash buffer (targeting 15% to 25% net profit margin after all costs).',
        danger: 'Requires more refined creative testing and higher conversion rate optimization (CRO) to hit.',
        example: '$55.00 Price ÷ ($33.60 - $11.00 Net Profit) = 2.43x Target ROAS (20% Net Margin Cushion).'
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
      kicker: 'HIGH MARGIN & REPEAT POTENTIAL',
      description: 'Skincare, haircare, and makeup brands often operate with higher gross margins and recurring replenishment cycles. While media buyers sometimes model initial customer acquisition near break-even in anticipation of repeat purchases, future repeat revenue is an illustrative assumption, not a guarantee. Sustained profitability requires verified cohort retention, dependable product quality, and positive cash flow buffers.',
      tactics: [
        'Run 2-unit and 3-unit bundle offers at checkout to lift AOV above $65 and absorb fixed shipping costs.',
        'Model lower first-click ROAS thresholds only if historical 60-day cohort retention reliably offsets acquisition costs without risking operational cash deficits.'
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
      kicker: 'SUBSCRIPTION RETENTION MODEL',
      description: 'Supplements are consumable products with recurring usage cycles. When subscription retention is documented, brands sometimes model lower initial acquisition ROAS; however, relying on projected lifetime value carries churn risk and does not guarantee that front-end break-even sales will result in cumulative profit.',
      tactics: [
        'Offer subscribe-and-save incentives to evaluate whether Day-30 and Day-60 retention metrics support initial customer acquisition costs.',
        'Optimize creative hooks around specific customer problems rather than generic ingredient lists.'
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
      description: 'Hardware and consumer electronics have high component costs and low repeat purchase frequency. With gross margins rarely exceeding 40%, media buyers must enforce tight Cost Per Acquisition (CPA) guardrails and rely on accessory upsells.',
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
      description: 'Digital downloads, templates, and SaaS software have virtually no inventory COGS or physical shipping expenses. Most revenue beyond payment processing flows directly to gross margin, allowing aggressive top-of-funnel ad spend.',
      tactics: [
        'Reinvest up to 70% of front-end revenue directly into media spend to outbid competitors on paid search.',
        'Implement annual upfront prepay discounts to generate immediate cash flow for ad budget expansion.'
      ]
    }
  };

  const activeBench = benchmarksData[activeBenchmark];

  // 6 Authentic Search-Intent FAQs
  const faqs = [
    {
      q: 'What is considered a genuinely "good" ROAS for Meta and Google Ads in 2026?',
      a: 'There is no universal "good" ROAS because ROAS is meaningless without your product margins. A 4.0x ROAS is unprofitable if your gross margin is only 20% (you will actively lose cash on every sale). Conversely, a 1.8x ROAS can be profitable if you sell an 85% margin digital product or a high-retention supplement with consistent subscription renewals. In 2026, a "good" ROAS is simply any Return on Ad Spend that generates your target net profit margin (typically 15%–25%) after deducting COGS, fulfillment, payment fees, and returns.'
    },
    {
      q: 'Why does my ad manager dashboard report a profitable 3.0x ROAS while my business bank account is flat or dropping?',
      a: 'This discrepancy happens for three major reasons: (1) Ad platforms report gross top-line revenue without knowing your inventory manufacturing cost, pick-and-pack fulfillment, merchant fees, or returns. (2) Attribution overlap: if a customer clicks an Instagram ad, later clicks a Google search ad, and buys, both Meta and Google claim 100% credit for that sale in their separate dashboards. (3) View-through attribution: default platform settings count users who simply scrolled past an ad without clicking if they purchased within 24 hours. To see your true financial reality, calculate your Blended Marketing Efficiency Ratio (Total Store Sales ÷ Total Combined Ad Spend) alongside your POAS.'
    },
    {
      q: 'How do I calculate my exact Target ROAS from my desired net profit margin?',
      a: 'First, calculate your Gross Margin Dollar Before Ads per unit (Selling Price minus Landed COGS, Shipping, and Payment Fees). Second, subtract your desired net profit cash cushion (for example, 20% of your retail price). The remaining dollar amount is your Target CPA. Finally, divide your Selling Price by that Target CPA. The resulting number is your Target ROAS. For example, on a $55 product with $33.60 gross margin ($55.00 retail minus $19.50 COGS minus $1.90 payment fee) and an $11.00 desired net profit cushion (20%), your Target CPA is $22.60 ($33.60 - $11.00), which yields a Target ROAS of 2.43x ($55.00 ÷ $22.60).'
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
      a: 'Some established DTC brands model first-order ROAS between 1.3x and 1.8x when supported by strong backend unit economics: (1) High gross margins (75%+), (2) High initial AOV through tiered volume bundles or post-purchase 1-click upsells, and (3) Proven 60-day customer retention or subscription renewals with minimal re-acquisition expense. However, acquiring near break-even on Day 1 does not guarantee profit: future repeat revenue is an assumption subject to churn and return fluctuations. Brands should verify historical cohort retention and monitor blended store performance before lowering first-order ROAS targets.'
    },
    {
      q: 'How does this calculator handle decimal precision and rounding across fees and contributions?',
      a: 'SwiftKitHub uses a dual-layer precision architecture: Downstream calculations (such as multi-order monthly scaling simulations and break-even floors) maintain full floating-point precision internally (e.g. $33.605 unrounded contribution per order). For presentation clarity on single-order receipts and sensitivity tables, displayed monetary amounts are rounded to 2 decimal places ($33.60). This prevents cumulative rounding drift across high volume while ensuring displayed line items reconcile cleanly to the penny.'
    }
  ];

  return (
    <section className="w-full max-w-6xl mx-auto my-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* 
        ========================================================================
        1. MATTE HERO EDITORIAL BANNER: CLEAN, MONOCHROME, ZERO MULTICOLOR GLOW
        ========================================================================
      */}
      <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 sm:p-10 shadow-sm text-white">
        <div>
          {/* Plain, clean badge without AI-ish icon */}
          <div className="inline-block px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-medium text-slate-300 mb-4">
            2026 Media Buying Standard
          </div>

          {/* Solid White Headline (NO gradients, NO multicolor background) */}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            The Brutal Truth About ROAS in 2026: Why Chasing a 4x ROAS Can Quietly Drain Your Bank Account
          </h2>

          {/* Editorial Content with High Legibility & Zero Rainbow Text */}
          <div className="mt-5 space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl font-normal">
            <p>
              Most ad tutorials preach that a 3.0x or 4.0x ROAS is automatically "great." But in the real world of performance advertising across Meta, TikTok, and Google Ads, ROAS is merely a gross turnover multiplier. It does not pay your suppliers, it does not cover warehouse pick-and-pack logistics, and it does not settle your credit card statement.
            </p>
            <p>
              Consider an illustrative scenario where an online merchant spends <strong className="text-white font-semibold">$10,000</strong> on ads to generate <strong className="text-white font-semibold">$30,000</strong> in store revenue across 100 orders ($300 average order value). On paper, the ad dashboard displays an enviable 3.0x ROAS. But after deducting $13,500 in landed product COGS (45%), $4,800 in customer delivery postage (16%), $900 in payment processing fees (assumed 2.9% plus $0.30 per order across 100 transactions: $870 + $30 = $900), and $1,500 in return reserves (5%)—the resulting net cash outcome isn't $20,000. It is <strong className="text-white font-semibold">minus $700</strong>. You took on inventory risk and generated turnover without retaining profit.
            </p>
            <p>
              This calculator was built to provide transparent, uncompromised unit economics math and eliminate dashboard illusion. It calculates your <strong className="text-white font-semibold">modeled Break-Even ROAS floor</strong>, your <strong className="text-white font-semibold">Max Allowable CPA</strong>, and your <strong className="text-white font-semibold">modeled net profit per order</strong> before you commit a single dollar of media spend.
            </p>
          </div>

          {/* Quick Metrics Glance Bar (Unified Clean White Numbers) */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-6 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Break-Even Floor</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {formatMultiplier(safeBreakEven)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                {safeBreakEven !== null ? 'Min ROAS for $0 loss' : 'Undefined (pre-ad contribution ≤ $0)'}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Kill-Point CPA</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {grossProfitVal > 0 ? (
                  formatCurrency(grossProfitVal, currencySymbol)
                ) : (
                  <span className="text-rose-400 text-sm font-semibold">No viable CPA</span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                {grossProfitVal > 0 ? 'Max allowable acquisition' : `Pre-ad contribution: ${formatCurrency(grossProfitVal, currencySymbol)}`}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Current Ad ROAS</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {formatMultiplier(currentRoas)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                {cpaVal > 0 ? `At ${formatCurrency(cpaVal, currencySymbol)} CPA` : 'Enter Ad CPA > $0 to calculate'}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Current POAS (Contribution ÷ Ads)</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                {formatMultiplier(currentPoas)}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                {currentPoas === null
                  ? 'Enter Ad CPA > $0 to calculate'
                  : grossProfitVal <= 0
                  ? 'Negative/zero pre-ad contribution'
                  : currentPoas >= 1.0
                  ? '≥1.0x (Contribution exceeds ad spend)'
                  : '<1.0x (Ad spend exceeds contribution)'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        2. INTERACTIVE VISUAL METRIC DIFFS: CLEAN MONOCHROME TABBED MODULE
        ========================================================================
      */}
      <div className="mt-12">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
            <Scale className="w-3.5 h-3.5 text-slate-600" />
            <span>Metric Comparisons</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Key Ad Metric Diffs
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Click through the core measurement battles that separate amateur media buyers from profitable e-commerce brands.
          </p>
        </div>

        {/* Tab Selection Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-[#1B1B1B] p-2 rounded-xl border border-[#3D3D3D] shadow-sm">
          <button
            type="button"
            onClick={() => setActiveDiffTab('blended-platform')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'blended-platform'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Blended MER vs Platform</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'blended-platform' ? 'text-slate-600' : 'text-slate-400'}`}>Attribution Fix</span>
          </button>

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
            <span className={`text-[10px] font-normal ${activeDiffTab === 'roas-poas' ? 'text-slate-600' : 'text-slate-400'}`}>Cash vs Turnover</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('marginal-average')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'marginal-average'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Marginal vs Average ROAS</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'marginal-average' ? 'text-slate-600' : 'text-slate-400'}`}>Scaling Trap</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('target-breakeven')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center flex flex-col items-center justify-center space-y-0.5 ${
              activeDiffTab === 'target-breakeven'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Target vs Break-Even</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'target-breakeven' ? 'text-slate-600' : 'text-slate-400'}`}>Profit Cushion</span>
          </button>
        </div>

        {/* Selected Diff Card Panel */}
        <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-3">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium uppercase tracking-wide">
                {activeDiff.badge}
              </span>
              <h4 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                {activeDiff.title}
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md sm:text-right font-normal">
              {activeDiff.summary}
            </p>
          </div>

          {/* Two-Column Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Left Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-slate-900 text-base">{activeDiff.left.label}</h5>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">Formula</span>
                </div>
                <div className="mt-2 text-xs font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-800 font-medium">
                  {activeDiff.left.formula}
                </div>
                <div className="mt-4 space-y-2.5 text-xs text-slate-700 leading-relaxed">
                  <p><strong className="text-slate-900 font-semibold">Advantage:</strong> {activeDiff.left.pros}</p>
                  <p><strong className="text-slate-900 font-semibold">Risk:</strong> {activeDiff.left.danger}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/70 text-[11px] text-slate-500 italic">
                Real Example: {activeDiff.left.example}
              </div>
            </div>

            {/* Right Box (Matte Card) */}
            <div className="bg-[#1B1B1B] border border-[#3D3D3D] text-white rounded-xl p-5 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-white text-base">{activeDiff.right.label}</h5>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">Blended Benchmark</span>
                </div>
                <div className="mt-2 text-xs font-mono bg-white/5 p-2.5 rounded-lg border border-white/10 text-white font-medium">
                  {activeDiff.right.formula}
                </div>
                <div className="mt-4 space-y-2.5 text-xs text-slate-300 leading-relaxed">
                  <p><strong className="text-white font-semibold">Advantage:</strong> {activeDiff.right.pros}</p>
                  <p><strong className="text-white font-semibold">Caution:</strong> {activeDiff.right.danger}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400 italic">
                Real Example: {activeDiff.right.example}
              </div>
            </div>
          </div>

          {/* Bottom Actionable Takeaway (Solid Neutral, NO Blue Gradient) */}
          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-3 text-xs sm:text-sm text-slate-800">
            <CheckCircle2 className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-slate-900">Actionable Rule for Media Buyers: </strong>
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
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
            <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
            <span>Illustrative Scenario Modeling</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Illustrative Margin & ROAS Profiles by Vertical
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Unit economics vary widely across product categories. Explore these illustrative scenario profiles to see how differing margin assumptions alter required advertising targets. Figures shown are educational assumptions, not empirical guarantees.
          </p>
        </div>

        {/* Industry Pill Selector (Clean Monochrome) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {(['beauty', 'apparel', 'supplements', 'electronics', 'saas'] as const).map((key) => {
            const isSelected = activeBenchmark === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveBenchmark(key)}
                className={`py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B1B1B] text-white border border-[#3D3D3D]'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {benchmarksData[key].name}
              </button>
            );
          })}
        </div>

        {/* Benchmark Display Card */}
        <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-2xl p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 border-b border-white/10 gap-3">
            <div>
              <span className="text-[11px] font-mono tracking-wider px-2 py-0.5 rounded bg-white/10 text-slate-300 font-medium uppercase">
                {activeBench.kicker}
              </span>
              <h4 className="text-xl sm:text-2xl font-bold text-white mt-2">
                {activeBench.name} Performance Baseline
              </h4>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              Typical Order Range: <span className="text-white font-medium">{activeBench.aovRange}</span>
            </div>
          </div>

          {/* Benchmark Metrics Quadrant (All Solid Crisp White Numbers) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 my-6">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-medium">Typical Gross Margin</div>
              <div className="text-xl sm:text-2xl font-bold text-white mt-1 tabular-nums">{activeBench.grossMargin}</div>
              <div className="text-[10px] text-slate-400 mt-1">Before Ad Spend</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-medium">Break-Even ROAS Floor</div>
              <div className="text-xl sm:text-2xl font-bold text-white mt-1 tabular-nums">{activeBench.beRoas}</div>
              <div className="text-[10px] text-slate-400 mt-1">Survival Line ($0 Net)</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-medium">Target Scaling ROAS</div>
              <div className="text-xl sm:text-2xl font-bold text-white mt-1 tabular-nums">{activeBench.targetRoas}</div>
              <div className="text-[10px] text-slate-400 mt-1">Illustrative Scaling Target</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-[11px] text-slate-400 uppercase font-medium">60-Day Repeat Rate</div>
              <div className="text-xl sm:text-2xl font-bold text-white mt-1 tabular-nums">{activeBench.repurchase60d}</div>
              <div className="text-[10px] text-slate-400 mt-1">Modeled Repeat Cohort</div>
            </div>
          </div>

          <div className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-normal">
            <p>{activeBench.description}</p>
          </div>

          {/* Actionable Tactics for Selected Industry */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2 flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5 text-slate-400" />
              <span>Recommended Media Buying Playbook for {activeBench.name}</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              {activeBench.tactics.map((tactic, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <span>{tactic}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Illustrative Profile Disclosure & Limitations */}
          <p className="mt-4 text-[11px] text-slate-400 text-center font-normal leading-relaxed">
            Disclosure & Limitations: The margin ranges, repeat purchase estimates, and target multipliers above are illustrative modeling assumptions provided for educational scenario planning, not guarantees of profitability or safe budget increases. Actual business performance varies significantly based on individual supplier contracts, customer acquisition channels, product quality, return rates, and seasonal ad auction dynamics. Always input your actual landed costs and platform fee schedules into the calculator rather than relying on industry averages.
          </p>
        </div>
      </div>

      {/* 
        ========================================================================
        4. DYNAMIC PRACTICAL STEP-BY-STEP ORDER ECONOMICS BREAKDOWN
        ========================================================================
      */}
      <div className="mt-14 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-2">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
              <DollarSign className="w-3.5 h-3.5 text-slate-600" />
              <span>Live Order Dollar Allocation</span>
            </div>
            <h4 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Where Every Dollar of Your {formatCurrency(priceVal, currencySymbol)} Sale Goes
            </h4>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 font-medium">
            Current Ad CPA: <strong className="text-slate-900">{formatCurrency(cpaVal, currencySymbol)}</strong>
          </div>
        </div>

        {/* 5 Steps Narrative Walkthrough (Clean Neutral Cards: Exactly Reconciled Math) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mt-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="text-[11px] font-medium text-slate-400 uppercase">Step 1: Gross Sale</div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">{formatCurrency(priceVal, currencySymbol)}</div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Gross retail price paid by customer at checkout before fee deductions.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="text-[11px] font-medium text-slate-400 uppercase">Step 2: Landed COGS & Ship</div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
              -{formatCurrency(cogsVal + shippingVal, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Product sourcing ({formatCurrency(cogsVal, currencySymbol)}) plus delivery packaging ({formatCurrency(shippingVal, currencySymbol)}).
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="text-[11px] font-medium text-slate-400 uppercase">Step 3: Payment Processing</div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
              -{formatCurrency(processingVal, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Payment processing fee (assumed 2.9% + $0.30 per transaction; configurable in settings).
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="text-[11px] font-medium text-slate-400 uppercase">Step 4: Paid Ad CPA</div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
              -{formatCurrency(cpaVal, currencySymbol)}
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Acquisition cost per purchase across Meta, TikTok, or Google Ads campaigns.
            </p>
          </div>

          <div className={`border rounded-xl p-3.5 transition-colors ${netProfitPerUnit >= 0 ? 'bg-slate-50 border-slate-200' : 'bg-rose-50/70 border-rose-200/90'}`}>
            <div className={`text-[11px] font-medium uppercase ${netProfitPerUnit >= 0 ? 'text-slate-400' : 'text-rose-600'}`}>
              Step 5: {netProfitPerUnit >= 0 ? 'Net Profit' : 'Net Deficit (Loss)'}
            </div>
            <div className={`text-lg font-bold mt-1 tabular-nums ${netProfitPerUnit >= 0 ? 'text-slate-900' : 'text-rose-700'}`}>
              {netProfitPerUnit >= 0 ? `+${formatCurrency(netProfitPerUnit, currencySymbol)}` : `-${formatCurrency(Math.abs(netProfitPerUnit), currencySymbol)}`}
            </div>
            <p className={`text-xs mt-2 leading-relaxed ${netProfitPerUnit >= 0 ? 'text-slate-600' : 'text-rose-800'}`}>
              {netProfitPerUnit >= 0 
                ? `${formatPercent(netMarginPercentVal)} net profit margin (${formatPercent(netMarginPercentVal)} of gross retail price).` 
                : `Losing ${formatCurrency(Math.abs(netProfitPerUnit), currencySymbol)}/sale (${formatPercent(netMarginPercentVal)} of gross retail price). ${
                    grossProfitVal > 0
                      ? `Kill point CPA floor is ${formatCurrency(grossProfitVal, currencySymbol)}.`
                      : `No viable CPA floor exists (pre-ad contribution is ${formatCurrency(grossProfitVal, currencySymbol)}).`
                  }`}
            </p>
          </div>
        </div>

        {/* Visual Progress Ratio Bar */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-700 mb-2 flex justify-between">
            <span>Visual Order Breakdown</span>
            <span>Break-Even Floor: {formatMultiplier(safeBreakEven)}</span>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex p-0.5 space-x-0.5">
            <div 
              style={{ width: `${Math.min(100, (cogsVal / priceVal) * 100)}%` }} 
              className="bg-slate-400 h-full rounded-full" 
              title={`COGS: ${formatCurrency(cogsVal, currencySymbol)} (${formatPercent((cogsVal / priceVal) * 100)} of gross)`} 
            />
            <div 
              style={{ width: `${Math.min(100, (shippingVal / priceVal) * 100)}%` }} 
              className="bg-slate-300 h-full rounded-full" 
              title={`Shipping: ${formatCurrency(shippingVal, currencySymbol)} (${formatPercent((shippingVal / priceVal) * 100)} of gross)`} 
            />
            <div 
              style={{ width: `${Math.min(100, (processingVal / priceVal) * 100)}%` }} 
              className="bg-amber-400 h-full rounded-full" 
              title={`Gateway Fee: ${formatCurrency(processingVal, currencySymbol)} (${formatPercent((processingVal / priceVal) * 100)} of gross)`} 
            />
            <div 
              style={{ width: `${Math.min(100, (cpaVal / priceVal) * 100)}%` }} 
              className="bg-slate-600 h-full rounded-full" 
              title={`Ad CPA: ${formatCurrency(cpaVal, currencySymbol)} (${formatPercent((cpaVal / priceVal) * 100)} of gross)`} 
            />
            {netProfitPerUnit > 0 ? (
              <div 
                style={{ width: `${Math.min(100, (netProfitPerUnit / priceVal) * 100)}%` }} 
                className="bg-emerald-600 h-full rounded-full" 
                title={`Net Profit: ${formatCurrency(netProfitPerUnit, currencySymbol)} (${formatPercent(netMarginPercentVal)} of gross)`} 
              />
            ) : (
              <div 
                style={{ width: `${Math.min(100, (Math.abs(netProfitPerUnit) / priceVal) * 100)}%` }} 
                className="bg-rose-500 h-full rounded-full ring-1 ring-rose-400/40" 
                title={`Net Loss Deficit: -${formatCurrency(Math.abs(netProfitPerUnit), currencySymbol)} (${formatPercent(netMarginPercentVal)} of gross retail price)`} 
              />
            )}
          </div>

          {/* Out-of-pocket Deficit Callout for Negative Margin */}
          {netProfitPerUnit < 0 && (
            <div className="mt-3.5 px-4 py-2.5 rounded-xl bg-rose-50/80 border border-rose-200/90 flex flex-col sm:flex-row sm:items-center justify-between text-xs sm:text-sm text-rose-900 gap-1.5 font-normal">
              <span className="font-medium flex items-center space-x-2">
                <span className="w-3.5 h-1.5 rounded-xs bg-rose-600 shrink-0" />
                <span>Negative Net Return: Out-of-pocket deficit on every sale at current CPA</span>
              </span>
              <span className="font-semibold tabular-nums text-rose-700">
                -{formatCurrency(Math.abs(netProfitPerUnit), currencySymbol)} ({formatPercent(netMarginPercentVal)} of gross retail price)
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 mt-3 gap-y-2 font-normal">
            <span className="flex items-center space-x-1.5">
              <span className="w-3.5 h-1.5 rounded-xs bg-slate-400 inline-block" />
              <span>COGS ({formatCurrency(cogsVal, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3.5 h-1.5 rounded-xs bg-slate-300 inline-block" />
              <span>Shipping ({formatCurrency(shippingVal, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3.5 h-1.5 rounded-xs bg-amber-400 inline-block" />
              <span>Gateway Fee ({formatCurrency(processingVal, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3.5 h-1.5 rounded-xs bg-slate-600 inline-block" />
              <span>Ad Spend ({formatCurrency(cpaVal, currencySymbol)})</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className={`w-3.5 h-1.5 rounded-xs inline-block ${netProfitPerUnit >= 0 ? 'bg-emerald-600' : 'bg-rose-500'}`} />
              <span className={netProfitPerUnit >= 0 ? 'text-slate-700 font-medium' : 'text-rose-700 font-medium'}>
                {netProfitPerUnit >= 0 
                  ? `Net Profit (${formatCurrency(netProfitPerUnit, currencySymbol)} / ${formatPercent(netMarginPercentVal)} of gross)` 
                  : `Net Loss (-${formatCurrency(Math.abs(netProfitPerUnit), currencySymbol)} / ${formatPercent(netMarginPercentVal)} of gross)`}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        5. "WHY THIS TOOL IS RATED #1" MATTE CARDS (HOMEPAGE HARMONY)
        ========================================================================
      */}
      <div className="mt-14">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#1B1B1B] text-white border border-[#3D3D3D] text-xs font-medium uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-300" />
            <span>Why Media Buyers Rely On This Tool</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Engineered for Mathematical Transparency
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Transparent, full-deduction financial modeling without hidden variables or vanity metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Full Cost Accounting */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-xl p-5 sm:p-6 text-white shadow-sm flex flex-col justify-between hover:border-slate-500 transition-colors">
            <div>
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 mb-4">
                <DollarSign className="w-4 h-4" />
              </div>
              <h4 className="text-sm sm:text-base font-bold text-white">Full Cost Accounting</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed font-normal">
                Explicitly itemizes manufacturing COGS, carrier shipping, payment processing fees (assumed 2.9% + $0.30 per transaction), and return allowances.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400 font-medium">
              Comprehensive Cost Itemization
            </div>
          </div>

          {/* Card 2: Kill-Point CPA Guardrails */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-xl p-5 sm:p-6 text-white shadow-sm flex flex-col justify-between hover:border-slate-500 transition-colors">
            <div>
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 mb-4">
                <Target className="w-4 h-4" />
              </div>
              <h4 className="text-sm sm:text-base font-bold text-white">Kill-Point CPA Guardrails</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed font-normal">
                Instantly generates Kill-Point CPA ceilings and Target CPA bid caps ready to paste into Meta Automated Rules or TikTok Smart Creative rules.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400 font-medium">
              Stop-Loss Ceilings Modeled
            </div>
          </div>

          {/* Card 3: Zero Server Tracking */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-xl p-5 sm:p-6 text-white shadow-sm flex flex-col justify-between hover:border-slate-500 transition-colors">
            <div>
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 mb-4">
                <Lock className="w-4 h-4" />
              </div>
              <h4 className="text-sm sm:text-base font-bold text-white">Zero Server Tracking</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed font-normal">
                Your proprietary margins, product costs, and ad spend never touch an external database. 100% in-browser client-side computation.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400 font-medium">
              Client-Side IEEE-754 Math
            </div>
          </div>

          {/* Card 4: Audited Formula Models */}
          <div className="bg-[#1B1B1B] border border-[#3D3D3D] rounded-xl p-5 sm:p-6 text-white shadow-sm flex flex-col justify-between hover:border-slate-500 transition-colors">
            <div>
              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 mb-4">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h4 className="text-sm sm:text-base font-bold text-white">Audited Formula Models</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed font-normal">
                Formulas are modeled on published merchant fee schedules and tested with automated unit suites covering normal and extreme inputs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400 font-medium">
              Open Deterministic Math
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        6. SEARCH-INTENT FAQ ACCORDION: AUTHENTIC, IN-DEPTH, CLEAN DESIGN
        ========================================================================
      */}
      <div className="mt-14">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">
            <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
            <span>Frequently Asked Questions</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Real Answers to High-Stakes Media Buying Questions
          </h3>
          <p className="text-sm text-slate-600 mt-2 font-normal">
            Everything you need to know about setting profitable ROAS targets, attribution discrepancies, and budget scaling.
          </p>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between space-x-4 cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    {faq.q}
                  </span>
                  <div className={`w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center flex-shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 bg-slate-900 text-white' : 'text-slate-600'
                  }`}>
                    <ChevronDown className="w-3.5 h-3.5" />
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
