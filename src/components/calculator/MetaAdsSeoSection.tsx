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
  ChevronUp,
  Scale,
  Target,
  BarChart3,
  Lock,
  Zap,
  Layers,
  AlertTriangle,
  Info
} from 'lucide-react';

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
      q: 'What is considered a profitable ROAS on Meta Ads in 2026?',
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
      a: 'In 2026, increasing daily budgets by more than 20% in a 24-hour period frequently triggers an auction re-learning phase, causing temporary performance degradation and volatility. Scale winning Advantage+ shopping ad sets by 15% every 48 to 72 hours only when trailing 3-day CPA remains safely within your Target CPA threshold.'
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
    <div className="space-y-8 mt-8 text-slate-800">
      
      {/* SECTION 1: METRIC COMPARISON TABS */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="mb-5">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Attribution & Profit Architecture
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Key Financial Differences: Meta Reported vs. Realized Cash Flow
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Select a comparison below to examine how advertising platform reporting differs from balance sheet reality.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-100 pb-4">
          {[
            { id: 'blended-platform', label: 'Meta ROAS vs. Blended MER' },
            { id: 'roas-poas', label: 'ROAS vs. POAS' },
            { id: 'attribution-windows', label: '7-Day Click vs. 1-Day View' },
            { id: 'asc-manual', label: 'Advantage+ vs. Manual Stacks' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveDiffTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeDiffTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Comparison Content */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-1">{activeDiff.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{activeDiff.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left Card */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
              <div className="font-bold text-slate-900 text-sm">{activeDiff.left.label}</div>
              <div className="font-mono bg-slate-50 p-2 rounded text-[11px] text-slate-800 border border-slate-200">
                {activeDiff.left.formula}
              </div>
              <p className="text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Advantage:</strong> {activeDiff.left.pros}
              </p>
              <p className="text-slate-600 leading-relaxed">
                <strong className="text-rose-600">Hidden Danger:</strong> {activeDiff.left.danger}
              </p>
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 italic">
                Example: {activeDiff.left.example}
              </div>
            </div>

            {/* Right Card */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
              <div className="font-bold text-slate-900 text-sm">{activeDiff.right.label}</div>
              <div className="font-mono bg-slate-50 p-2 rounded text-[11px] text-slate-800 border border-slate-200">
                {activeDiff.right.formula}
              </div>
              <p className="text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Advantage:</strong> {activeDiff.right.pros}
              </p>
              <p className="text-slate-600 leading-relaxed">
                <strong className="text-amber-600">Operational Scope:</strong> {activeDiff.right.danger}
              </p>
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 italic">
                Example: {activeDiff.right.example}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-900 text-white text-xs font-medium leading-relaxed">
            {activeDiff.verdict}
          </div>
        </div>
      </section>

      {/* SECTION 2: DYNAMIC WORKED REAL-WORLD MATHEMATICAL EXAMPLE */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="mb-4">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Grounded Calculations
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Step-by-Step Unit Economics Reconciliation
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Live mathematical derivation reflecting your active inputs ({formatCurrency(aov, currencySymbol)} AOV, {formatCurrency(cogs, currencySymbol)} COGS, and {formatCurrency(adSpend, currencySymbol)} daily spend).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs my-4">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900 uppercase text-[11px]">Step 1: Gross Order Revenue</div>
            <div className="font-mono font-bold text-slate-900 text-sm">
              {formatCurrency(aov, currencySymbol)} AOV
            </div>
            <p className="text-slate-600 leading-relaxed">
              Customer checkout total before subtracting product manufacturing, logistics packaging, and merchant gateway charges.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900 uppercase text-[11px]">Step 2: Landed COGS & Processing Deductions</div>
            <div className="font-mono font-bold text-rose-600 text-sm">
              -{formatCurrency(totalLandedUnit, currencySymbol)} / order
            </div>
            <p className="text-slate-600 leading-relaxed">
              Combined product manufacturing ({formatCurrency(cogs, currencySymbol)}), shipping ({formatCurrency(shipping, currencySymbol)}), gateway fees ({formatCurrency(processingFeeUnit, currencySymbol)}), and refund allowance ({formatCurrency(refundCostUnit, currencySymbol)}).
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900 uppercase text-[11px]">Step 3: Pre-Ad Unit Contribution (Kill Point CPA)</div>
            <div className="font-mono font-bold text-emerald-600 text-sm">
              +{formatCurrency(unitContribution, currencySymbol)} Margin ({formatPercent((unitContribution / (aov || 1)) * 100)})
            </div>
            <p className="text-slate-600 leading-relaxed">
              Maximum allowable acquisition cost per customer. If Meta Cost Per Purchase exceeds {formatCurrency(unitContribution, currencySymbol)}, every order creates an operating loss.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-900 uppercase text-[11px]">Step 4: Break-Even ROAS Floor</div>
            <div className="font-mono font-bold text-slate-900 text-sm">
              {dynamicBreakEvenRoas ? `${formatMultiplier(dynamicBreakEvenRoas)} Floor` : 'N/A (Loss)'}
            </div>
            <p className="text-slate-600 leading-relaxed">
              Formula: {formatCurrency(aov, currencySymbol)} ÷ {formatCurrency(unitContribution, currencySymbol)}. Below this multiplier, ad spend exhausts all gross product contribution.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
          <strong className="text-slate-900">Summary:</strong> Under these unit economics, generating {realizedOrders} realized orders produces {formatCurrency(realizedRevenue, currencySymbol)} in gross sales. After all landed manufacturing, fulfillment, payment fees, and {formatCurrency(adSpend, currencySymbol)} in Meta ad spend, your modeled net profit is <strong className={netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>{formatCurrency(netProfit, currencySymbol)}</strong> ({formatPercent(netMarginPercent)} net margin).
        </div>
      </section>

      {/* SECTION 3: 2026 INDUSTRY VERTICAL BENCHMARKS */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="mb-4">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            2026 Meta Ads Benchmarks
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Performance Metrics Across E-Commerce Verticals
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Verified 2026 auction averages across domestic United States feed and Advantage+ inventory.
          </p>
        </div>

        {/* Niche Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {Object.entries(benchmarksData).map(([key, data]) => (
            <button
              key={key}
              onClick={() => setActiveBenchmark(key as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeBenchmark === key
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {data.name}
            </button>
          ))}
        </div>

        {/* Active Niche Details Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg mb-4">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Average CPM</th>
                <th className="py-2.5 px-3 font-semibold">Outbound CTR</th>
                <th className="py-2.5 px-3 font-semibold">Store CVR</th>
                <th className="py-2.5 px-3 font-semibold">Gross Margin</th>
                <th className="py-2.5 px-3 font-semibold">Return Rate</th>
                <th className="py-2.5 px-3 font-semibold">Break-Even ROAS</th>
                <th className="py-2.5 px-3 font-semibold">Target ROAS</th>
              </tr>
            </thead>
            <tbody>
              <tr className="font-mono text-slate-800">
                <td className="py-2.5 px-3 font-semibold text-slate-900">{activeBench.cpmRange}</td>
                <td className="py-2.5 px-3">{activeBench.ctrRange}</td>
                <td className="py-2.5 px-3">{activeBench.cvrRange}</td>
                <td className="py-2.5 px-3">{activeBench.grossMargin}</td>
                <td className="py-2.5 px-3 text-rose-600">{activeBench.returnRate}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">{activeBench.beRoas}</td>
                <td className="py-2.5 px-3 font-bold text-emerald-600">{activeBench.targetRoas}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mb-3">
          {activeBench.summary}
        </p>

        <div className="space-y-1.5 text-xs text-slate-700">
          <div className="font-semibold text-slate-900 text-[11px] uppercase tracking-wider">
            Operational Tactics for {activeBench.name}:
          </div>
          {activeBench.tactics.map((tactic, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="text-slate-400 font-mono text-xs">{idx + 1}.</span>
              <span className="leading-relaxed">{tactic}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: STRATEGIC MEDIA BUYING SCALING TRAPS */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="mb-4">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Media Buyer Guardrails
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            4 Costly Scaling Traps in Meta Ads Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Common algorithmic and attribution pitfalls that lead to cash flow deficits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h3 className="font-bold text-slate-900">1. The 1-Day View Attribution Mirage</h3>
            <p className="text-slate-600 leading-relaxed">
              Meta default settings count purchases when a shopper simply scrolls past an ad without clicking. In high-intent categories, up to 35% of reported orders were customers already planning to buy. Always discount reported numbers by 15% to 25% when assessing cash flow.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h3 className="font-bold text-slate-900">2. The 20% Budget Scaling Reset</h3>
            <p className="text-slate-600 leading-relaxed">
              Increasing daily ad spend by more than 20% inside 24 hours resets the Meta auction machine learning phase. This triggers volatile bid auctions and spikes CPA. Scale successful Advantage+ shopping ad sets in 15% increments every 48 to 72 hours.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h3 className="font-bold text-slate-900">3. Creative Hook Fatigue & Frequency Saturation</h3>
            <p className="text-slate-600 leading-relaxed">
              When frequency surpasses 2.5 on a 7-day trailing basis in broad ad sets, creative fatigue causes CTR to collapse and CPC to double. Maintain a structured creative testing sandbox producing 3 to 5 new video hooks weekly.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h3 className="font-bold text-slate-900">4. Gateway Forfeiture on Customer Returns</h3>
            <p className="text-slate-600 leading-relaxed">
              Credit card processors (Stripe, Shopify Payments, PayPal) retain their 2.9% + $0.30 fee even when a transaction is refunded. In categories with 15% return rates, gateway fees alone erode 0.5% to 1.0% of total revenue.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5: COMPREHENSIVE FAQ ACCORDION */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="mb-5">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Questions & Answers
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Frequently Asked Questions: Meta Advertising Economics
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Detailed answers regarding Meta ad algorithms, attribution windows, and margin preservation.
          </p>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index} className="border border-slate-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-4 text-left bg-white hover:bg-slate-50/70 transition-colors"
                >
                  <span className="text-xs font-semibold text-slate-900 pr-3">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="p-4 pt-0 bg-white text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};
