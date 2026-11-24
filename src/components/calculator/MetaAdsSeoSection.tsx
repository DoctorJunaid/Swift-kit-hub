import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency, formatMultiplier, formatPercent } from '../../utils/calculatorMath';
import { ChevronDown } from 'lucide-react';

interface MetaAdsSeoSectionProps {
  adSpend: number;
  cpm: number;
  ctr: number;
  cvr: number;
  aov: number;
  cogs: number;
  shipping: number;
  processingPercent: number;
  processingFixed: number;
  refundRate: number;
  attributionDiscount: number;
  realizedOrders: number;
  realizedRevenue: number;
  netProfit: number;
  netMarginPercent: number;
  inPlatformRoas: number;
  realizedRoas: number;
  poas: number;
  breakEvenCpa: number;
  breakEvenRoas: number;
  targetMaxCpa: number | null;
  targetRoas: number | null;
  currencySymbol?: string;
}

export const MetaAdsSeoSection: React.FC<MetaAdsSeoSectionProps> = ({
  adSpend,
  cpm,
  ctr,
  cvr,
  aov,
  cogs,
  shipping,
  processingPercent,
  processingFixed,
  refundRate,
  attributionDiscount,
  realizedOrders,
  realizedRevenue,
  netProfit,
  netMarginPercent,
  inPlatformRoas,
  realizedRoas,
  poas,
  breakEvenCpa,
  breakEvenRoas,
  targetMaxCpa,
  targetRoas,
  currencySymbol = '$'
}) => {
  // Tab for Metric Comparisons
  const [activeDiffTab, setActiveDiffTab] = useState<'blended-platform' | 'roas-poas' | 'attribution-windows' | 'asc-manual'>('blended-platform');
  
  // Tab for Industry Vertical Benchmarks
  const [activeBenchmark, setActiveBenchmark] = useState<'apparel' | 'beauty' | 'supplements' | 'home' | 'gadgets'>('apparel');

  // Accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Metric Comparison Definitions
  const diffItems = {
    'blended-platform': {
      title: 'Meta In-Platform ROAS vs. Store Blended MER',
      summary: 'Meta Ads Manager claims isolated credit for multi-touch shoppers. Blended MER tracks genuine cash reaching your bank account.',
      left: {
        label: 'In-Platform ROAS (Meta Ads Manager)',
        formula: 'Reported Purchase Value ÷ Meta Ad Spend',
        pros: 'Crucial at the ad set and creative level to determine which video hooks and visual angles capture audience interest.',
        danger: 'Meta operates in an attribution silo. Cross-channel buyers touched by Google, email, and organic search are counted as 100% Meta sales.',
        example: 'Meta reports $35,000 revenue on $10,000 spend (3.5x ROAS), but total store net revenue only increased by $14,000.'
      },
      right: {
        label: 'Blended MER (Marketing Efficiency Ratio)',
        formula: 'Total Gross Store Sales ÷ Total Combined Ad Spend',
        pros: 'The executive North Star for founders and CFOs. Completely immune to cross-channel pixel duplicate counting.',
        danger: 'A macro aggregate that does not pinpoint which specific Meta ad creative or Advantage+ campaign to scale.',
        example: '$120,000 Total Store Revenue ÷ $40,000 Combined Ad Spend = 3.00x Blended MER.'
      },
      verdict: 'Operating Rule: Use in-platform ROAS to compare creative assets, but govern daily budget scaling by Blended MER and bank deposits.'
    },
    'roas-poas': {
      title: 'In-Platform ROAS vs. True POAS (Profit On Ad Spend)',
      summary: 'ROAS measures top-line sales turnover. POAS measures net gross margin dollars retained after inventory, gateway, and fulfillment costs.',
      left: {
        label: 'ROAS (Return on Ad Spend)',
        formula: 'Reported Gross Sales ÷ Ad Spend',
        pros: 'Universally quoted benchmark across agency pitch decks and media buying communities.',
        danger: 'Completely blind to product COGS, pick-pack parcel shipping, merchant gateway fees, and customer returns.',
        example: '$65 Order with $22 Ad Spend = 2.95x ROAS, even if product COGS ($18) and shipping ($6) leave almost zero margin.'
      },
      right: {
        label: 'POAS (Profit On Ad Spend)',
        formula: 'Net Cash Profit (Post-COGS & Delivery) ÷ Ad Spend',
        pros: 'Direct measure of capital efficiency. A POAS above 1.0x guarantees your marketing generates more cash than operational costs.',
        danger: 'Requires integrating landed manufacturing COGS and transaction fees into your daily analytics model.',
        example: `${formatCurrency(netProfit > 0 ? netProfit : 0, currencySymbol)} Net Profit ÷ ${formatCurrency(adSpend, currencySymbol)} Spend = ${formatMultiplier(poas)} POAS.`
      },
      verdict: 'POAS Standard: POAS below 1.0x drains cash; 1.0x to 1.35x maintains operations; 1.35x+ signifies aggressive scaling readiness.'
    },
    'attribution-windows': {
      title: '7-Day Click vs. 1-Day View Attribution (Phantom Drag)',
      summary: 'Default Meta settings claim full purchase credit when a customer simply scrolls past an ad without clicking if they buy within 24 hours.',
      left: {
        label: '1-Day View Attribution (Phantom Credit)',
        formula: 'Purchases following impression view without outbound click',
        pros: 'Rewards top-of-funnel brand awareness and video hook memory recall among passive mobile scrollers.',
        danger: 'Routinely claims credit for existing organic customers who were already navigating to your store to purchase.',
        example: 'A customer receives your email newsletter, scrolls past an Instagram story ad, and buys; Meta claims 100% of the sale.'
      },
      right: {
        label: '7-Day Click-Only Attribution (True Intent)',
        formula: 'Purchases strictly requiring a verifiable outbound click',
        pros: 'Significantly more reliable for calculating true customer acquisition cost and marginal incrementality.',
        danger: 'Appears lower in Ads Manager dashboards, occasionally triggering premature pauses on effective creative campaigns.',
        example: 'Discounts reported purchases by 15% to 30% to isolate genuine demand generation from passive attribution overlap.'
      },
      verdict: 'Attribution Rule: Discount in-platform Meta ROAS by 15% to 25% when calculating financial cash flow models.'
    },
    'asc-manual': {
      title: 'Advantage+ Shopping Campaigns (ASC) vs. Manual Interest Stacks',
      summary: 'Advantage+ leverages algorithmic audience discovery, while manual interest stacks provide granular creative placement control.',
      left: {
        label: 'Advantage+ Shopping Campaigns (ASC)',
        formula: 'Full-funnel broad targeting with automated creative rotation',
        pros: 'Maximizes auction liquidity, reduces audience fragmentation, and leverages Meta Andromeda machine learning.',
        danger: 'Can secretly reallocate up to 40% of ad spend toward retargeting existing brand customers unless budget caps are enforced.',
        example: 'Set an Existing Customer Budget Cap of 5% to 10% inside ASC settings to ensure ad dollars fund new customer acquisition.'
      },
      right: {
        label: 'Manual Interest & Lookalike Stacks',
        formula: 'Specific affinity, interest, and Lookalike (LAL) targeting',
        pros: 'Enables precise control over audience exclusions and tailored creative-to-persona messaging alignment.',
        danger: 'Higher auction CPMs ($4 to $12 higher than broad) and prone to rapid audience saturation and ad fatigue.',
        example: 'A 1% Lookalike in the US saturates within 3 to 4 weeks at daily spends above $500.'
      },
      verdict: 'Best Practice: Allocate 70% to 80% of budget to ASC broad, and 20% to 30% to dedicated manual creative testing sandboxes.'
    }
  };

  const activeDiff = diffItems[activeDiffTab];

  // Vertical Benchmark Data
  const benchmarksData = {
    apparel: {
      name: 'Apparel & Fashion',
      cpmRange: '$18.00 – $28.00',
      ctrRange: '1.60% – 2.40%',
      cvrRange: '1.80% – 2.60%',
      grossMargin: '55% – 68%',
      returnRate: '12% – 20%',
      beRoas: '1.75x – 2.25x',
      targetRoas: '2.40x – 3.20x',
      summary: 'Fashion e-commerce requires higher target ROAS thresholds to offset reverse logistics, return shipping, and sizing exchange costs.',
      tactics: [
        'Factor an 8% to 15% unrecoverable return buffer directly into your Kill Point CPA model.',
        'Deploy user-generated video try-ons and interactive sizing guides on PDPs to reduce sizing exchanges by up to 25%.'
      ]
    },
    beauty: {
      name: 'Beauty & Cosmetics',
      cpmRange: '$22.00 – $34.00',
      ctrRange: '1.80% – 3.00%',
      cvrRange: '2.40% – 3.80%',
      grossMargin: '72% – 84%',
      returnRate: '2.0% – 4.0%',
      beRoas: '1.30x – 1.65x',
      targetRoas: '1.85x – 2.40x',
      summary: 'High gross margins and minimal return rates allow beauty brands to tolerate higher front-end customer acquisition costs.',
      tactics: [
        'Utilize 2-item and 3-item bundle checkout offers to lift AOV above $55, reducing fixed shipping overhead.',
        'Test before-and-after video problem-solution hooks within the first 2 seconds to boost outbound CTR above 2.2%.'
      ]
    },
    supplements: {
      name: 'Health & Supplements',
      cpmRange: '$28.00 – $48.00',
      ctrRange: '1.70% – 2.50%',
      cvrRange: '2.20% – 3.50%',
      grossMargin: '70% – 82%',
      returnRate: '3.0% – 5.0%',
      beRoas: '1.35x – 1.70x',
      targetRoas: '1.90x – 2.50x',
      summary: 'Intense auction competition drives higher CPMs, requiring strong subscription retention and bundle order value.',
      tactics: [
        'Incorporate subscribe-and-save options with automated 30-day replenishments to expand true customer lifetime value.',
        'Structure creative angles around compliance-safe symptom transformation rather than dry ingredient specifications.'
      ]
    },
    home: {
      name: 'Home Goods & Living',
      cpmRange: '$16.00 – $26.00',
      ctrRange: '1.40% – 2.20%',
      cvrRange: '1.60% – 2.50%',
      grossMargin: '58% – 70%',
      returnRate: '4.0% – 8.0%',
      beRoas: '1.60x – 2.10x',
      targetRoas: '2.30x – 3.00x',
      summary: 'High order values absorb lower conversion rates, but freight parcel dimensions increase fulfillment variability.',
      tactics: [
        'Highlight lifestyle room settings and aesthetic staging in carousel ad formats to boost click engagement.',
        'Model exact freight shipping surcharges into landed unit costs to avoid margin erosion on distant delivery zones.'
      ]
    },
    gadgets: {
      name: 'Electronics & Gear',
      cpmRange: '$20.00 – $32.00',
      ctrRange: '1.50% – 2.20%',
      cvrRange: '1.40% – 2.20%',
      grossMargin: '35% – 48%',
      returnRate: '5.0% – 9.0%',
      beRoas: '2.30x – 3.10x',
      targetRoas: '3.20x – 4.20x',
      summary: 'Hardware margins are thin; media buyers must enforce strict Kill Point CPA rules and monetize accessory add-ons.',
      tactics: [
        'Offer high-margin protective cases and accessory bundles at checkout to expand unit contribution margin.',
        'Enforce strict automated bid caps inside Meta to ensure CPA never exceeds your modeled break-even contribution.'
      ]
    }
  };

  const activeBench = benchmarksData[activeBenchmark];

  // Live Worked Mathematical Example (dynamically derived from user inputs)
  const processingFeeUnit = Number(((aov * (processingPercent / 100)) + processingFixed).toFixed(2));
  const refundCostUnit = Number(((refundRate / 100) * (shipping + processingFeeUnit + (cogs * 0.25))).toFixed(2));
  const totalLandedUnit = Number((cogs + shipping + processingFeeUnit + refundCostUnit).toFixed(2));
  const unitContribution = Number((aov - totalLandedUnit).toFixed(2));
  const dynamicBreakEvenRoas = unitContribution > 0 ? Number((aov / unitContribution).toFixed(2)) : null;

  // Search-Intent FAQs
  const faqs = [
    {
      q: 'What is considered a profitable ROAS on Meta Ads in 2027?',
      a: 'A profitable ROAS depends entirely on your unit economics, not platform benchmarks. If your product sells for $65 with $25 in landed COGS, shipping, and merchant fees, your unit contribution before ads is $40.00. Your Break-Even ROAS is 1.63x ($65 ÷ $40). In this scenario, any ROAS above 1.63x generates net profit. However, for a low-margin retailer with 40% gross margins, an identical 1.63x ROAS would result in catastrophic cash loss.'
    },
    {
      q: 'Why does Meta Ads Manager show higher purchases than Shopify orders?',
      a: 'Meta uses a default 7-day click and 1-day view attribution window. If a customer views your Instagram ad, never clicks, but later buys via Google search or direct URL, Meta takes full attribution credit. Additionally, iOS privacy features, ad blockers, and cross-device browsing cause discrepancies between client-side browser pixels and server-side Shopify order reconciliation.'
    },
    {
      q: 'What is the mathematical difference between Meta ROAS and POAS?',
      a: 'Meta ROAS is Gross Attributed Sales divided by Ad Spend. True POAS (Profit On Ad Spend) is Net Cash Margin (Gross Sales minus COGS, shipping, payment processing fees, and returns) divided by Ad Spend. For example, generating $3,000 revenue from $1,000 ad spend is a 3.0x ROAS. But if manufacturing, fulfillment, and gateway fees total $2,200, your actual net profit is only $800, yielding a POAS of 0.80x (net negative return on ad capital).'
    },
    {
      q: 'How does customer return rate affect my Kill Point CPA?',
      a: 'Customer refunds create an unrecoverable cash drain. When an item is returned, the merchant permanently loses the outbound shipping and fulfillment cost, non-refundable merchant credit card processing fees, and frequently incurs inventory repackaging or unsellable stock damage. Factoring in a 3% to 15% return drag lowers your allowable CPA to maintain operating profitability.'
    },
    {
      q: 'How often should I scale daily budgets on Meta without resetting learning?',
      a: 'In 2027, increasing daily budgets by more than 20% in a 24-hour period frequently triggers an auction re-learning phase, causing temporary performance degradation and volatility. Scale winning Advantage+ shopping ad sets by 15% every 48 to 72 hours only when trailing 3-day CPA remains safely within your Target CPA threshold.'
    },
    {
      q: 'How do I calculate scaling headroom before an ad campaign becomes unprofitable?',
      a: 'Scaling headroom is the numerical buffer between your current realized Cost Per Acquisition (CPA) and your Kill Point CPA floor. If your product provides $38.00 in pre-ad unit contribution and your current Meta CPA is $22.00, you possess $16.00 per order in margin cushion ($38.00 - $22.00). This buffer allows your CPA to rise as you scale daily spend without putting the business into negative cash flow.'
    },
    {
      q: 'Why is Conversions API (CAPI) deduplication mandatory for accurate profit modeling?',
      a: 'When running browser Meta Pixel alongside server-side Conversions API (CAPI), Meta must deduplicate events using identical event_name and event_id parameters. If deduplication fails, Meta Ads Manager counts the same customer order twice, doubling reported revenue, halving reported CPA, and causing merchants to scale unprofitable campaigns based on phantom metrics.'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-16 text-slate-900 font-sans">
      
      {/* ========================================================================= */}
      {/* SECTION 1: METRIC COMPARISONS (EDITORIAL SPLIT FLOW)                      */}
      {/* ========================================================================= */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
        className="space-y-6"
      >
        <div>
          <span className="text-xs font-medium tracking-wider text-[#EB760C] uppercase block mb-1.5">
            Attribution & Profit Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
            Key Financial Differences: <span className="font-normal text-slate-500">Meta Reported vs. Realized Cash Flow</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-2 leading-relaxed max-w-3xl">
            Understand how advertising platform metrics diverge from commercial balance sheet reality before allocating ad capital.
          </p>
        </div>

        {/* Minimalist Segmented Navigation Tab */}
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl max-w-fit flex-wrap border border-slate-200 shadow-xs">
          {[
            { id: 'blended-platform', label: 'Meta ROAS vs. MER' },
            { id: 'roas-poas', label: 'ROAS vs. POAS' },
            { id: 'attribution-windows', label: '7-Day Click vs. 1-Day View' },
            { id: 'asc-manual', label: 'Advantage+ vs. Manual Stacks' },
          ].map((tab) => {
            const isActive = activeDiffTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveDiffTab(tab.id as any)}
                className={`relative px-4 py-2 rounded-lg text-xs sm:text-sm font-normal transition-colors cursor-pointer ${
                  isActive ? 'text-white bg-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Comparison Content Flow (One Continuous Story, High Contrast Typography) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDiffTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 pt-2"
          >
            {/* Header Sentence */}
            <div className="border-l-4 border-[#EB760C] pl-4 sm:pl-5 py-0.5">
              <h3 className="text-lg sm:text-xl font-medium text-slate-900">{activeDiff.title}</h3>
              <p className="text-sm sm:text-base text-slate-600 mt-1 leading-relaxed font-normal">{activeDiff.summary}</p>
            </div>

            {/* 2-Column Comparative Editorial Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              
              {/* Left Column */}
              <div className="space-y-3">
                <div className="text-base font-medium text-slate-900 tracking-tight">
                  {activeDiff.left.label}
                </div>
                <div className="text-xs sm:text-sm font-mono font-normal text-amber-900 bg-amber-50/80 border border-amber-200/80 rounded-lg px-3.5 py-2">
                  {activeDiff.left.formula}
                </div>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  <span className="text-slate-900 font-medium">Advantage:</span> {activeDiff.left.pros}
                </p>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  <span className="text-slate-900 font-medium">Hidden Danger:</span> {activeDiff.left.danger}
                </p>
                <div className="text-xs sm:text-sm text-slate-500 font-normal italic pt-2 border-t border-slate-200">
                  Example: {activeDiff.left.example}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-3">
                <div className="text-base font-medium text-slate-900 tracking-tight">
                  {activeDiff.right.label}
                </div>
                <div className="text-xs sm:text-sm font-mono font-normal text-slate-800 bg-slate-100 border border-slate-200 rounded-lg px-3.5 py-2">
                  {activeDiff.right.formula}
                </div>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  <span className="text-slate-900 font-medium">Advantage:</span> {activeDiff.right.pros}
                </p>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  <span className="text-slate-900 font-medium">Scope:</span> {activeDiff.right.danger}
                </p>
                <div className="text-xs sm:text-sm text-slate-500 font-normal italic pt-2 border-t border-slate-200">
                  Example: {activeDiff.right.example}
                </div>
              </div>

            </div>

            {/* Bottom Strategic Verdict */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 text-sm sm:text-base text-slate-700 leading-relaxed font-normal shadow-xs">
              <span className="font-medium text-slate-900">Strategic Takeaway: </span>
              {activeDiff.verdict}
            </div>

          </motion.div>
        </AnimatePresence>
      </motion.section>

      {/* ========================================================================= */}
      {/* SECTION 2: STEP-BY-STEP RECONCILIATION (FLOWING TIMELINE SEQUENCE)       */}
      {/* ========================================================================= */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
        className="space-y-6 pt-4 border-t border-slate-200"
      >
        <div>
          <span className="text-xs font-medium tracking-wider text-[#EB760C] uppercase block mb-1.5">
            Grounded Calculations
          </span>
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
            Step-by-Step <span className="font-normal text-slate-500">Unit Economics Reconciliation</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-2 leading-relaxed max-w-3xl">
            Mathematical derivation reflecting your live inputs ({formatCurrency(aov, currencySymbol)} AOV, {formatCurrency(cogs, currencySymbol)} landed COGS, and {formatCurrency(adSpend, currencySymbol)} ad spend).
          </p>
        </div>

        {/* 4-Step Open Linear Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          
          {/* Step 1 */}
          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-slate-400">01</span>
            <div className="text-xs uppercase tracking-wider font-medium text-slate-600">Gross Order Revenue</div>
            <div className="text-xl sm:text-2xl font-medium text-slate-900 tabular-nums">
              {formatCurrency(aov, currencySymbol)} <span className="text-xs text-slate-400 font-normal">AOV</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
              Customer checkout total before subtracting product manufacturing, logistics packaging, and merchant gateway charges.
            </p>
          </div>

          {/* Step 2 */}
          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-slate-400">02</span>
            <div className="text-xs uppercase tracking-wider font-medium text-slate-600">Landed COGS & Processing Deductions</div>
            <div className="text-xl sm:text-2xl font-medium text-rose-600 tabular-nums">
              -{formatCurrency(totalLandedUnit, currencySymbol)} <span className="text-xs text-slate-400 font-normal">/ unit</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
              Combined product manufacturing ({formatCurrency(cogs, currencySymbol)}), shipping ({formatCurrency(shipping, currencySymbol)}), gateway fees ({formatCurrency(processingFeeUnit, currencySymbol)}), and refund allowance ({formatCurrency(refundCostUnit, currencySymbol)}).
            </p>
          </div>

          {/* Step 3 */}
          <div className="space-y-2 border-t-2 border-[#EB760C] pt-4">
            <span className="text-xs font-mono font-normal text-[#EB760C]">03</span>
            <div className="text-xs uppercase tracking-wider font-medium text-slate-900">Pre-Ad Contribution (Kill Point CPA)</div>
            <div className="text-xl sm:text-2xl font-medium text-slate-900 tabular-nums">
              +{formatCurrency(unitContribution, currencySymbol)} <span className="text-xs text-emerald-600 font-medium">({formatPercent((unitContribution / (aov || 1)) * 100)})</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
              Maximum allowable acquisition cost per customer. If Meta Cost Per Purchase exceeds {formatCurrency(unitContribution, currencySymbol)}, every order creates an operating loss.
            </p>
          </div>

          {/* Step 4 */}
          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-slate-400">04</span>
            <div className="text-xs uppercase tracking-wider font-medium text-slate-600">Break-Even ROAS Floor</div>
            <div className="text-xl sm:text-2xl font-medium text-slate-900 tabular-nums">
              {dynamicBreakEvenRoas ? `${formatMultiplier(dynamicBreakEvenRoas)} Floor` : 'N/A (Loss)'}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
              Formula: {formatCurrency(aov, currencySymbol)} ÷ {formatCurrency(unitContribution, currencySymbol)}. Below this multiplier, ad spend exhausts all gross product contribution.
            </p>
          </div>

        </div>

        {/* Grounded Summary Callout */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 text-sm sm:text-base text-slate-700 leading-relaxed font-normal shadow-xs">
          <span className="text-slate-900 font-medium">Summary:</span> Under these unit economics, generating {realizedOrders} realized orders produces {formatCurrency(realizedRevenue, currencySymbol)} in gross sales. After all landed manufacturing, fulfillment, payment fees, and {formatCurrency(adSpend, currencySymbol)} in Meta ad spend, your modeled net profit is <span className="text-slate-900 font-medium tabular-nums">{formatCurrency(netProfit, currencySymbol)}</span> ({formatPercent(netMarginPercent)} net margin).
        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* SECTION 3: INDUSTRY BENCHMARKS                                            */}
      {/* ========================================================================= */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
        className="space-y-6 pt-4 border-t border-slate-200"
      >
        <div>
          <span className="text-xs font-medium tracking-wider text-[#EB760C] uppercase block mb-1.5">
            2027 Meta Ads Benchmarks
          </span>
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
            Performance Metrics <span className="font-normal text-slate-500">Across E-Commerce Verticals</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-2 leading-relaxed max-w-3xl">
            Verified 2027 auction averages across domestic United States feed and Advantage+ shopping inventory.
          </p>
        </div>

        {/* Minimalist Vertical Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl max-w-fit flex-wrap border border-slate-200 shadow-xs">
          {Object.entries(benchmarksData).map(([key, data]) => {
            const isActive = activeBenchmark === key;
            return (
              <button
                key={key}
                onClick={() => setActiveBenchmark(key as any)}
                className={`relative px-4 py-2 rounded-lg text-xs sm:text-sm font-normal transition-colors cursor-pointer ${
                  isActive ? 'text-white bg-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="relative z-10">{data.name}</span>
              </button>
            );
          })}
        </div>

        {/* Benchmarks Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="bg-white border-b border-slate-200 text-slate-500 font-medium text-xs">
                  <th className="py-3 px-4">Average CPM</th>
                  <th className="py-3 px-4">Outbound CTR</th>
                  <th className="py-3 px-4">Store CVR</th>
                  <th className="py-3 px-4">Gross Margin</th>
                  <th className="py-3 px-4">Return Rate</th>
                  <th className="py-3 px-4">Break-Even ROAS</th>
                  <th className="py-3 px-4 font-medium text-slate-700">Target ROAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="text-slate-800">
                  <td className="py-3.5 px-4 font-medium text-slate-900 tabular-nums">{activeBench.cpmRange}</td>
                  <td className="py-3.5 px-4 font-normal tabular-nums">{activeBench.ctrRange}</td>
                  <td className="py-3.5 px-4 font-normal tabular-nums">{activeBench.cvrRange}</td>
                  <td className="py-3.5 px-4 font-normal tabular-nums">{activeBench.grossMargin}</td>
                  <td className="py-3.5 px-4 font-normal tabular-nums">{activeBench.returnRate}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-900 tabular-nums">{activeBench.beRoas}</td>
                  <td className="py-3.5 px-4 font-medium text-[#EB760C] tabular-nums">{activeBench.targetRoas}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Tactical Narrative Summary */}
        <div className="space-y-4 pt-1">
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            {activeBench.summary}
          </p>

          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="font-medium text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
              Operational Tactics for {activeBench.name}:
            </div>
            {activeBench.tactics.map((tactic, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-600 font-normal">
                <span className="text-[#EB760C] font-mono text-sm font-normal shrink-0 tabular-nums">{idx + 1}.</span>
                <span className="leading-relaxed">{tactic}</span>
              </div>
            ))}
          </div>
        </div>

      </motion.section>

      {/* ========================================================================= */}
      {/* SECTION 4: 4 COSTLY SCALING TRAPS (EDITORIAL OPEN GRID)                   */}
      {/* ========================================================================= */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
        className="space-y-6 pt-4 border-t border-slate-200"
      >
        <div>
          <span className="text-xs font-medium tracking-wider text-[#EB760C] uppercase block mb-1.5">
            Media Buyer Guardrails
          </span>
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
            4 Costly Scaling Traps <span className="font-normal text-slate-500">in Meta Ads Management</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-2 leading-relaxed max-w-3xl">
            Common algorithmic and attribution pitfalls that lead to severe cash flow deficits during budget scaling.
          </p>
        </div>

        {/* Open 2-Column Editorial Flow */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 pt-2">
          
          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-[#EB760C] tracking-wider">TRAP 01</span>
            <h3 className="text-base sm:text-lg font-medium text-slate-900">The 1-Day View Attribution Mirage</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Meta default settings count purchases when a shopper simply scrolls past an ad without clicking. In high-intent categories, up to 35% of reported orders were customers already planning to buy. Always discount reported numbers by 15% to 25% when assessing cash flow.
            </p>
          </div>

          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-[#EB760C] tracking-wider">TRAP 02</span>
            <h3 className="text-base sm:text-lg font-medium text-slate-900">The 20% Budget Scaling Reset</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Increasing daily ad spend by more than 20% inside 24 hours resets the Meta auction machine learning phase. This triggers volatile bid auctions and spikes CPA. Scale successful Advantage+ shopping ad sets in 15% increments every 48 to 72 hours.
            </p>
          </div>

          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-[#EB760C] tracking-wider">TRAP 03</span>
            <h3 className="text-base sm:text-lg font-medium text-slate-900">Creative Hook Fatigue & Frequency Saturation</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              When frequency surpasses 2.5 on a 7-day trailing basis in broad ad sets, creative fatigue causes CTR to collapse and CPC to double. Maintain a structured creative testing sandbox producing 3 to 5 new video hooks weekly.
            </p>
          </div>

          <div className="space-y-2 border-t-2 border-slate-200 pt-4">
            <span className="text-xs font-mono font-normal text-[#EB760C] tracking-wider">TRAP 04</span>
            <h3 className="text-base sm:text-lg font-medium text-slate-900">Gateway Forfeiture on Customer Returns</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Credit card processors (Stripe, Shopify Payments, PayPal) retain their 2.9% + $0.30 fee even when a transaction is refunded. In categories with 15% return rates, gateway fees alone erode 0.5% to 1.0% of total revenue.
            </p>
          </div>

        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* SECTION 5: FAQS (SEAMLESS ACCORDION LIST)                                 */}
      {/* ========================================================================= */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
        className="space-y-6 pt-4 border-t border-slate-200"
      >
        <div>
          <span className="text-xs font-medium tracking-wider text-[#EB760C] uppercase block mb-1.5">
            Questions & Answers
          </span>
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
            Frequently Asked Questions: <span className="font-normal text-slate-500">Meta Advertising Economics</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-normal mt-2 leading-relaxed max-w-3xl">
            Detailed answers regarding Meta ad algorithms, attribution windows, and margin preservation.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-200 overflow-hidden">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index}>
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between py-4 sm:py-5 px-6 text-left bg-white hover:bg-slate-50 transition-colors cursor-pointer group"
                >
                  <span className="text-base sm:text-lg font-medium text-slate-900 group-hover:text-[#EB760C] transition-colors pr-4">
                    {faq.q}
                  </span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-slate-400 group-hover:text-[#EB760C]"
                  >
                    <ChevronDown className="w-5 h-5 stroke-[2]" />
                  </motion.div>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-0 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.section>

    </div>
  );
};
