import React, { useState } from 'react';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';
import {
  HelpCircle,
  TrendingUp,
  DollarSign,
  ChevronDown,
  Scale,
  BarChart3,
  Layers,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface ProductMarginSeoSectionProps {
  cost?: number;
  price?: number;
  targetMargin?: number;
  targetMarkup?: number;
  grossProfit?: number;
  grossMarginPercent?: number;
  markupPercent?: number;
  netProfit?: number;
  netMarginPercent?: number;
  breakEvenUnits?: number | null;
  currencySymbol?: string;
  totalVariableCost?: number;
  monthlyOverhead?: number;
  showFaqs?: boolean;
}

export const ProductMarginSeoSection: React.FC<ProductMarginSeoSectionProps> = ({
  cost = 35.00,
  price = 85.00,
  targetMargin = 50.0,
  targetMarkup = 100.0,
  grossProfit = 50.00,
  grossMarginPercent = 58.82,
  markupPercent = 142.86,
  netProfit = 22.23,
  netMarginPercent = 26.15,
  breakEvenUnits = 158,
  currencySymbol = '$',
  totalVariableCost = 27.77,
  monthlyOverhead = 3500.00,
  showFaqs = false,
}) => {
  // Tab for Visual Metric Diffs
  const [activeDiffTab, setActiveDiffTab] = useState<'margin-markup' | 'gross-net' | 'keystone-value' | 'contribution-operating'>('margin-markup');

  // Tab for Industry Vertical Benchmarks
  const [activeBenchmark, setActiveBenchmark] = useState<'apparel' | 'beauty' | 'electronics' | 'supplements' | 'food'>('apparel');

  // Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Metric Diffs Data
  const diffItems = {
    'margin-markup': {
      title: 'Profit Margin % vs. Markup %',
      badge: 'The Classic Pricing Pitfall',
      summary: 'Confusing profit margin with markup is the #1 mathematical error causing retail and e-commerce insolvency.',
      left: {
        label: 'Profit Margin % (Share of Revenue)',
        formula: '((Selling Price - Cost) ÷ Selling Price) × 100',
        pros: 'Measures what percentage of every customer dollar actually stays in the business after paying for the product.',
        danger: 'If you want a 50% margin and mistakenly apply a 50% markup, you underprice by 25% and leave thousands in profit on the table.',
        example: 'Cost $50, Price $100 ➔ Profit is $50. Margin is ($50 ÷ $100) = 50.0%.'
      },
      right: {
        label: 'Markup % (Percentage Added to Cost)',
        formula: '((Selling Price - Cost) ÷ Cost) × 100',
        pros: 'Useful during procurement and purchasing to quickly calculate sticker price directly from wholesale invoices.',
        danger: 'Markup is always higher than margin. A 100% markup yields only a 50% margin. A 300% markup yields a 75% margin.',
        example: 'Cost $50, Price $100 ➔ Profit is $50. Markup is ($50 ÷ $50) = 100.0%.'
      },
      verdict: 'Golden Rule: Margin can never exceed 100%, but Markup can be 200%, 500%, or 1,000%+. Always negotiate wholesale costs using markup, but run your business finances and accounting on margin.'
    },
    'gross-net': {
      title: 'Gross Margin vs. Net Contribution Margin',
      badge: 'Cash Reality Check',
      summary: 'Gross margin only accounts for inventory manufacturing cost. Net margin reflects the actual cash hitting your corporate bank account.',
      left: {
        label: 'Gross Margin (Factory Gate)',
        formula: '(Selling Price - Landed COGS) ÷ Selling Price',
        pros: 'Evaluates manufacturing and supplier efficiency. Benchmark for supplier renegotiations.',
        danger: 'Totally blind to customer delivery postage, pick-and-pack boxes, gateway fees, and paid ad acquisition.',
        example: '$85.00 Price - $35.00 COGS = $50.00 Gross Profit (58.8% Gross Margin).'
      },
      right: {
        label: 'Net Contribution Margin (Doorstep Cash)',
        formula: '(Price - COGS - Shipping - Packaging - Fees - Ad CPA) ÷ Price',
        pros: 'Real-world unit profitability. Tells you if an order generated net cash to pay overhead and founder distributions.',
        danger: 'Requires connecting your logistics and ad spend data to track per-unit marketing and merchant processing deductions.',
        example: '$85.00 Price - $35.00 COGS - $7.00 Ship/Box - $2.77 Fees - $18.00 CPA = $22.23 Net Cash (26.2% Net Margin).'
      },
      verdict: 'Execution Law: A brand with 70% gross margins can go bankrupt if customer acquisition and fulfillment costs consume 75% of revenue. Manage by Net Contribution.'
    },
    'keystone-value': {
      title: 'Keystone Pricing (2.0x) vs. Value-Based Pricing',
      badge: 'Margin Strategy',
      summary: 'Keystone pricing provides an easy operational baseline, but value-based pricing captures customer willingness-to-pay.',
      left: {
        label: 'Keystone Pricing (100% Markup / 2x Cost)',
        formula: 'Cost Price × 2.0 (yields exactly 50% Gross Margin)',
        pros: 'The historic retail standard. Allows a brand to sell wholesale to retailers at 2x cost, who then sell to consumers at 4x cost.',
        danger: 'In modern performance marketing where customer acquisition cost (CAC) often exceeds $25, a 50% gross margin leaves virtually zero net profit.',
        example: '$20 Landed COGS ➔ $40 Wholesale Price ➔ $80 Retail MSRP.'
      },
      right: {
        label: 'Value-Based Pricing (Perceived Worth)',
        formula: 'Price set according to customer utility, brand status, and problem severity',
        pros: 'Decouples selling price from manufacturing expense, frequently unlocking 75% to 85% gross margins that easily fund aggressive customer acquisition.',
        danger: 'Requires exceptional creative branding, premium packaging, social proof, and distinct product differentiation.',
        example: '$12 Formulation Cost priced at $78 based on clinical skincare efficacy and premium positioning.'
      },
      verdict: 'Pricing Strategy: Use Keystone as an absolute survival floor. For direct-to-consumer (DTC) channels, target 3.5x to 5.0x cost multipliers to create an advertising margin cushion.'
    },
    'contribution-operating': {
      title: 'Contribution Margin vs. Operating Margin',
      badge: 'Scale & Overhead',
      summary: 'Unit contribution margin determines how fast you can amortize fixed monthly expenses to reach company-wide profitability.',
      left: {
        label: 'Unit Contribution Margin ($/order)',
        formula: 'Selling Price - Total Variable Costs per Unit',
        pros: 'Tells you how many net dollars every additional shipment contributes toward paying fixed corporate rent, software, and payroll.',
        danger: 'Does not reflect fixed expenses. Selling 100 units with positive contribution is meaningless if fixed overhead is $10,000/mo.',
        example: '$85.00 Price - $62.77 Total Variable Costs = $22.23 Contribution per unit.'
      },
      right: {
        label: 'Operating Profit & Break-Even Units',
        formula: '(Unit Contribution × Monthly Units) - Monthly Fixed Overhead',
        pros: 'Shows whether the business as an enterprise is generating taxable net income after settling all fixed monthly commitments.',
        danger: 'Fixed costs must be paid regardless of sales volume. If order volume falls below break-even units, operating losses compound daily.',
        example: 'Overhead: $3,500/mo. At $22.23 contribution per unit, Break-Even Volume = 158 units/month.'
      },
      verdict: 'Scaling Law: Calculate your monthly break-even unit quota on the first day of every month. Every unit sold past that break-even threshold is pure operating profit.'
    }
  };

  const activeDiff = diffItems[activeDiffTab];

  // Vertical Benchmarks Data
  const benchmarksData = {
    apparel: {
      name: 'Apparel & Fashion',
      grossMargin: '55% – 68%',
      targetMarkup: '125% – 215% (2.25x – 3.15x)',
      netMarginTarget: '12% – 18%',
      returnsAllowance: '15% – 25%',
      kicker: 'SIZING & RETURN RATE SENSITIVE',
      description: 'Fashion e-commerce requires substantial gross margin cushion to absorb reverse logistics, customer return shipping, and seasonal markdown liquidations. Pricing models must incorporate an explicit return reserve of 8% to 15% before finalizing retail price tags.',
      tactics: [
        'Aim for a minimum 62% gross margin on first-run inventory to protect against end-of-season clearance discounting.',
        'Package core basics into 2-pack and 3-pack bundles to increase AOV and dilute flat parcel fulfillment expenses.'
      ]
    },
    beauty: {
      name: 'Beauty & Cosmetics',
      grossMargin: '75% – 85%',
      targetMarkup: '300% – 565% (4.0x – 6.65x)',
      netMarginTarget: '20% – 30%',
      returnsAllowance: '3% – 6%',
      kicker: 'HIGH MARGIN & HIGH LTV POTENTIAL',
      description: 'Skincare, serums, and cosmetics benefit from compact form factors, modest shipping weights, and low return rates. With high gross margins, beauty brands can absorb elevated paid media acquisition costs and free-gift-with-purchase promotional hooks.',
      tactics: [
        'Use high gross margin dollars to offer sample travel sizes at checkout, boosting cart conversion without increasing customer acquisition costs.',
        'Build automated Day-45 replenishment email flows to drive organic reorders with zero incremental ad spend.'
      ]
    },
    electronics: {
      name: 'Consumer Electronics & Hardware',
      grossMargin: '25% – 42%',
      targetMarkup: '33% – 72% (1.33x – 1.72x)',
      netMarginTarget: '6% – 10%',
      returnsAllowance: '5% – 10%',
      kicker: 'HIGH AOV & LOW MARGIN TOLERANCE',
      description: 'Hardware, consumer tech, and gadgets operate under tight margin constraints driven by component sourcing, lithium battery compliance, and international shipping tariffs. Profitability relies on disciplined Cost Per Acquisition (CPA) bidding and accessory attachment.',
      tactics: [
        'Enforce strict maximum allowable CPA rules: a $120 item with $30 margin cannot tolerate ad acquisition costs above $22.',
        'Offer high-margin accessories (cases, charging cables, extended warranties) directly in the checkout flow.'
      ]
    },
    supplements: {
      name: 'Nutritional Supplements',
      grossMargin: '70% – 82%',
      targetMarkup: '233% – 455% (3.33x – 5.55x)',
      netMarginTarget: '18% – 25%',
      returnsAllowance: '2% – 5%',
      kicker: 'SUBSCRIPTION RETENTION MODEL',
      description: 'Nutritional powders, capsules, and wellness products have strong repeat consumable demand. Brands frequently acquire customers at near-break-even on the initial order, knowing that 60-day recurring subscription renewals generate substantial net cash flow.',
      tactics: [
        'Offer a 15% to 20% discount on recurring subscription orders to anchor 90-day customer lifetime value.',
        'Formulate custom multi-bottle bundles (e.g., 3-month supply) to lift first-order order value above $85.'
      ]
    },
    food: {
      name: 'Specialty Food & Beverage',
      grossMargin: '45% – 60%',
      targetMarkup: '82% – 150% (1.82x – 2.50x)',
      netMarginTarget: '8% – 14%',
      returnsAllowance: '1% – 3%',
      kicker: 'COLD-CHAIN & FREIGHT INTENSIVE',
      description: 'Packaged food, coffee, and specialty beverages carry heavier parcel weights and shorter shelf lives. High freight and protective insulation packaging can rapidly erode margins unless minimum order thresholds and multi-packs are strictly enforced.',
      tactics: [
        'Set minimum cart thresholds ($50+) or sell exclusively by the 6-pack or 12-pack case to justify temperature-controlled delivery.',
        'Negotiate tiered dimensional weight rates with regional courier services for heavy multi-unit shipments.'
      ]
    }
  };

  const activeBench = benchmarksData[activeBenchmark];

  // 8 Search-Intent FAQs
  const faqs = [
    {
      q: 'How do I calculate the selling price from product cost and a desired profit margin?',
      a: 'To calculate selling price from cost and desired margin percentage, use the formula: Selling Price = Cost Price ÷ (1 - Margin % / 100). For example, if your product cost is $35.00 and your target gross profit margin is 60%, divide $35.00 by (1 - 0.60) = 0.40. $35.00 ÷ 0.40 gives a required selling price of exactly $87.50. Never multiply cost by the margin percentage, as that calculates a markup and severely underprices your inventory.'
    },
    {
      q: 'What is the exact mathematical difference between profit margin and markup?',
      a: 'Profit margin is profit divided by the selling price: (Price - Cost) ÷ Price. Markup is profit divided by the cost price: (Price - Cost) ÷ Cost. While both indicate profitability, they use different baselines. For example, if an item costs $50 and sells for $100, the dollar profit is $50. The markup is 100% ($50 ÷ $50), but the profit margin is 50% ($50 ÷ $100). Margin can never exceed 100%, whereas markup can scale infinitely.'
    },
    {
      q: 'What is Keystone pricing and is it still viable for modern e-commerce?',
      a: 'Keystone pricing is a traditional retail pricing method where the selling price is set at exactly double the wholesale cost (a 100% markup, resulting in a 50% gross margin). While keystone remains common in traditional brick-and-mortar retail, modern e-commerce brands selling direct-to-consumer (DTC) typically require 65% to 80% gross margins (a 3.0x to 5.0x cost multiplier). This higher cushion is necessary to absorb customer shipping, pick-and-pack fulfillment, credit card processing fees, and digital customer acquisition costs (Meta and Google ads).'
    },
    {
      q: 'How do shipping, packaging, and credit card gateway fees affect my net margin?',
      a: 'While gross margin only deducts product manufacturing (COGS), true take-home net profit is heavily impacted by variable delivery and transaction costs. For a standard $85 transaction, payment processing (2.9% + $0.30) consumes $2.77. Domestic shipping ($5.50) and branded packaging ($1.50) consume another $7.00. These deductions total $9.77—meaning 11.5% of your customer revenue disappears before considering digital advertising or monthly business software overhead.'
    },
    {
      q: 'Why does my Shopify store show a 60% gross margin while my business checking account is losing money?',
      a: 'This common disconnect occurs because standard e-commerce dashboards calculate gross margin purely on product cost versus sales price. They fail to deduct operational overhead: paid ad spend (CPA), warehouse storage minimums, return postage, customer service payroll, and recurring SaaS subscriptions (Shopify, Klaviyo, Gorgias). If your product generates $50 in gross profit per unit, but acquiring the customer costs $35 in ads and fulfillment costs $18, you are losing -$3 on every shipment despite having a "healthy" 60% gross margin.'
    },
    {
      q: 'How do I calculate my monthly break-even unit sales volume?',
      a: 'Break-even unit volume is calculated by dividing your total fixed monthly overhead by your net contribution profit per unit: Break-Even Units = Fixed Monthly Overhead ÷ (Selling Price - Total Variable Costs per Unit). For example, if your office rent, salaries, and software subscriptions total $3,500 per month, and each product sale contributes $22.23 in net profit after all variable fulfillment and marketing expenses, you must sell exactly 158 units per month ($3,500 ÷ $22.23) to break even. Any sale beyond unit #158 represents pure operating profit.'
    },
    {
      q: 'How should I price my products differently for wholesale B2B vs. direct-to-consumer (DTC)?',
      a: 'A sustainable pricing structure must support a two-tier distribution model. First, calculate your wholesale price at 2x landed manufacturing cost (50% gross margin). Next, establish your recommended retail price (MSRP) at 2x wholesale price (which is 4x your original manufacturing cost). This ensures your wholesale retail partners can make a standard 50% margin when selling to consumers, while your own DTC channel captures the full 75% gross margin to fund paid digital marketing campaigns.'
    },
    {
      q: 'Can this calculator help me establish maximum safe discount limits for Black Friday / Cyber Monday?',
      a: 'Yes. To determine your maximum allowable promotional discount without losing cash, identify your Net Profit per unit. If your product sells for $85 with a net profit of $22.23 after all variable expenses, your break-even discount threshold is $22.23 ÷ $85.00 = 26.15%. Offering a 30% discount on this SKU would turn every sale into an operational loss. Understanding your net margin prevents running promotions that generate high sales turnover while draining company cash.'
    }
  ];

  return (
    <div className="w-full space-y-8 text-left font-sans">
      {/* 1. EDITORIAL HEADER BANNER */}
      <div className="bg-white rounded-[20px] border border-[#DCD8EC] p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,16,53,0.04)]">
        <div className="inline-block px-2.5 py-1 rounded-[6px] bg-[#F4F1FA] border border-[#DCD8EC] text-[11px] font-bold text-[#6929EC] uppercase tracking-wider mb-3">
          2027 Retail &amp; DTC Pricing Standard
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#110E1B] leading-tight">
          The Margin vs. Markup Blueprint: Why Confusing Profit Margin with Markup Silently Bankrupts Growing Brands
        </h2>

        <div className="mt-4 space-y-3.5 text-[#4E4A60] text-sm sm:text-base leading-relaxed">
          <p>
            In retail and e-commerce, confusing <strong className="text-[#110E1B] font-semibold">profit margin</strong> with <strong className="text-[#110E1B] font-semibold">markup</strong> is the single most common mathematical mistake that causes merchant insolvency. While both metrics measure profitability, they use completely different baselines: profit margin calculates your gain relative to the selling price, while markup calculates your gain relative to the product cost.
          </p>
          <p>
            Consider a typical procurement scenario: you source an apparel SKU for <strong className="text-[#110E1B] font-semibold">$35.00</strong> landed manufacturing cost. If you aim for a 50% profit margin but mistakenly apply a <strong className="text-[#110E1B] font-semibold">50% markup</strong>, you set your retail price at $52.50 ($35 × 1.50). You anticipate keeping half of the sale. In reality, your gross profit is $17.50, which yields a profit margin of only <strong className="text-[#110E1B] font-semibold">33.3%</strong> ($17.50 ÷ $52.50).
          </p>
          <p>
            The damage compounds when variable logistics enter the equation. After deducting $5.50 customer shipping postage, $1.50 packaging, $1.82 payment processing (2.9% + $0.30), and an estimated $15.00 digital ad acquisition cost (CPA)—total deductions reach $23.82. On a $17.50 gross profit spread, your store loses <strong className="text-rose-700 font-semibold">minus $6.32 on every single shipment</strong>. You took on inventory risk, generated turnover, and paid shipping couriers while draining cash.
          </p>
          <p>
            To achieve a true <strong className="text-[#110E1B] font-semibold">60% profit margin</strong> on that same $35 product, you must apply a <strong className="text-[#110E1B] font-semibold">150% markup</strong> ($35 ÷ 0.40), establishing a retail price of <strong className="text-[#110E1B] font-semibold">$87.50</strong>. That pricing yields $52.50 in gross profit per unit, effortlessly absorbing variable fulfillment and ad costs while leaving <strong className="text-emerald-700 font-semibold">+$24.66 in net profit per order</strong>.
          </p>
        </div>

        {/* Quick Metrics Glance Bar */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-5 border-t border-[#DCD8EC]">
          <div className="bg-[#FAF9FD] border border-[#DCD8EC] rounded-[12px] p-3.5">
            <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Gross Margin %</div>
            <div className="text-lg sm:text-xl font-bold text-[#110E1B] mt-0.5 font-mono tabular-nums">
              {formatPercent(grossMarginPercent)}
            </div>
            <div className="text-[11px] text-[#5E5B70] mt-0.5">
              Profit as % of Selling Price
            </div>
          </div>

          <div className="bg-[#FAF9FD] border border-[#DCD8EC] rounded-[12px] p-3.5">
            <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Applied Markup %</div>
            <div className="text-lg sm:text-xl font-bold text-[#110E1B] mt-0.5 font-mono tabular-nums">
              {formatPercent(markupPercent)}
            </div>
            <div className="text-[11px] text-[#5E5B70] mt-0.5">
              Added on top of cost basis
            </div>
          </div>

          <div className="bg-[#FAF9FD] border border-[#DCD8EC] rounded-[12px] p-3.5">
            <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Net Unit Profit</div>
            <div className="text-lg sm:text-xl font-bold text-[#110E1B] mt-0.5 font-mono tabular-nums">
              {formatCurrency(netProfit, currencySymbol)}
            </div>
            <div className="text-[11px] text-[#5E5B70] mt-0.5">
              {netMarginPercent ? `${formatPercent(netMarginPercent)} net margin` : 'Take-home per unit'}
            </div>
          </div>

          <div className="bg-[#FAF9FD] border border-[#DCD8EC] rounded-[12px] p-3.5">
            <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Break-Even Volume</div>
            <div className="text-lg sm:text-xl font-bold text-[#110E1B] mt-0.5 font-mono tabular-nums">
              {breakEvenUnits !== null ? `${breakEvenUnits} units/mo` : 'Unattainable'}
            </div>
            <div className="text-[11px] text-[#5E5B70] mt-0.5">
              To amortize {formatCurrency(monthlyOverhead, currencySymbol)} overhead
            </div>
          </div>
        </div>
      </div>

      {/* 2. TABBED COMPARISON MODULE */}
      <div className="bg-white rounded-[20px] border border-[#DCD8EC] p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,16,53,0.04)]">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F4F1FA] border border-[#DCD8EC] text-[11px] font-bold text-[#6929EC] uppercase tracking-wider mb-2">
            <Scale className="w-3.5 h-3.5 text-[#6929EC]" />
            <span>Pricing Comparisons</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#110E1B] tracking-tight">
            Key Retail &amp; E-Commerce Metric Diffs
          </h3>
          <p className="text-xs sm:text-sm text-[#5E5B70] mt-1">
            Click through the core financial distinctions that separate amateur shop owners from profitable multi-channel brands.
          </p>
        </div>

        {/* Tab Selection Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 bg-[#F4F1FA] p-1 rounded-[12px] border border-[#DCD8EC]">
          <button
            type="button"
            onClick={() => setActiveDiffTab('margin-markup')}
            className={`py-2 px-3 rounded-[9px] text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
              activeDiffTab === 'margin-markup'
                ? 'bg-[#6929EC] text-white shadow-xs'
                : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
            }`}
          >
            <span>Margin % vs Markup %</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'margin-markup' ? 'text-white/80' : 'text-[#86829A]'}`}>Price vs Cost Base</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('gross-net')}
            className={`py-2 px-3 rounded-[9px] text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
              activeDiffTab === 'gross-net'
                ? 'bg-[#6929EC] text-white shadow-xs'
                : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
            }`}
          >
            <span>Gross vs Net Margin</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'gross-net' ? 'text-white/80' : 'text-[#86829A]'}`}>Factory vs Doorstep</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('keystone-value')}
            className={`py-2 px-3 rounded-[9px] text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
              activeDiffTab === 'keystone-value'
                ? 'bg-[#6929EC] text-white shadow-xs'
                : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
            }`}
          >
            <span>Keystone vs Value</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'keystone-value' ? 'text-white/80' : 'text-[#86829A]'}`}>2x Cost vs Worth</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDiffTab('contribution-operating')}
            className={`py-2 px-3 rounded-[9px] text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
              activeDiffTab === 'contribution-operating'
                ? 'bg-[#6929EC] text-white shadow-xs'
                : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
            }`}
          >
            <span>Contribution vs Operating</span>
            <span className={`text-[10px] font-normal ${activeDiffTab === 'contribution-operating' ? 'text-white/80' : 'text-[#86829A]'}`}>Per Unit vs Overhead</span>
          </button>
        </div>

        {/* Tab Detail Card */}
        <div className="mt-4 bg-[#FAF9FD] rounded-[16px] border border-[#DCD8EC] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#DCD8EC] gap-2">
            <div>
              <span className="text-[11px] font-mono font-bold text-[#6929EC] uppercase tracking-wider">
                {activeDiff.badge}
              </span>
              <h4 className="text-lg font-bold text-[#110E1B] mt-0.5">
                {activeDiff.title}
              </h4>
            </div>
            <p className="text-xs text-[#5E5B70] max-w-md sm:text-right">
              {activeDiff.summary}
            </p>
          </div>

          {/* Two-Column Side by Side Battle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            {/* Left Pillar */}
            <div className="bg-white rounded-[12px] p-4 border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-[#110E1B] uppercase tracking-wider block mb-2">
                  {activeDiff.left.label}
                </span>
                <div className="bg-[#FAF9FD] px-3 py-2 rounded-[8px] border border-[#DCD8EC] font-mono text-xs text-[#110E1B] font-bold mb-3">
                  {activeDiff.left.formula}
                </div>
                <div className="space-y-2 text-xs text-[#4E4A60] leading-relaxed">
                  <p><strong className="text-[#110E1B]">Primary Function:</strong> {activeDiff.left.pros}</p>
                  <p className="text-rose-700 font-medium"><strong>The Trap:</strong> {activeDiff.left.danger}</p>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#DCD8EC] text-xs font-mono text-[#5E5B70]">
                <strong className="text-[#110E1B]">Example:</strong> {activeDiff.left.example}
              </div>
            </div>

            {/* Right Pillar */}
            <div className="bg-white rounded-[12px] p-4 border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-[#110E1B] uppercase tracking-wider block mb-2">
                  {activeDiff.right.label}
                </span>
                <div className="bg-[#FAF9FD] px-3 py-2 rounded-[8px] border border-[#DCD8EC] font-mono text-xs text-[#110E1B] font-bold mb-3">
                  {activeDiff.right.formula}
                </div>
                <div className="space-y-2 text-xs text-[#4E4A60] leading-relaxed">
                  <p><strong className="text-[#110E1B]">Primary Function:</strong> {activeDiff.right.pros}</p>
                  <p className="text-amber-700 font-medium"><strong>The Risk:</strong> {activeDiff.right.danger}</p>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#DCD8EC] text-xs font-mono text-[#5E5B70]">
                <strong className="text-[#110E1B]">Example:</strong> {activeDiff.right.example}
              </div>
            </div>
          </div>

          {/* Verdict Footer Banner */}
          <div className="mt-4 p-3.5 bg-white border border-[#DCD8EC] text-[#110E1B] rounded-[10px] text-xs sm:text-sm font-medium leading-relaxed">
            {activeDiff.verdict}
          </div>
        </div>
      </div>

      {/* 3. INDUSTRY VERTICAL MARGIN BENCHMARKS MATRIX */}
      <div className="bg-white rounded-[20px] border border-[#DCD8EC] p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,16,53,0.04)]">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F4F1FA] border border-[#DCD8EC] text-[11px] font-bold text-[#6929EC] uppercase tracking-wider mb-2">
            <BarChart3 className="w-3.5 h-3.5 text-[#6929EC]" />
            <span>Vertical Benchmarks</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#110E1B] tracking-tight">
            Real-World Margin &amp; Markup Benchmarks by Category
          </h3>
          <p className="text-xs sm:text-sm text-[#5E5B70] mt-1">
            Target margins vary dramatically across retail verticals due to return rates, inventory turn velocity, and shipping weight profiles.
          </p>
        </div>

        {/* Industry Selector Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 mb-5 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC]">
          {(['apparel', 'beauty', 'electronics', 'supplements', 'food'] as const).map((catKey) => {
            const cat = benchmarksData[catKey];
            const isActive = activeBenchmark === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveBenchmark(catKey)}
                className={`px-3.5 py-1.5 rounded-[9px] text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#6929EC] text-white shadow-xs'
                    : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Active Category Intelligence Dossier */}
        <div className="bg-[#FAF9FD] rounded-[16px] border border-[#DCD8EC] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#DCD8EC] gap-2 mb-4">
            <div>
              <span className="text-[11px] font-mono font-bold text-[#6929EC] uppercase tracking-wider">
                {activeBench.kicker}
              </span>
              <h4 className="text-lg font-bold text-[#110E1B] mt-0.5">
                {activeBench.name} Unit Economics
              </h4>
            </div>
            <div className="text-xs font-semibold text-[#110E1B] bg-white px-3 py-1.5 rounded-[8px] border border-[#DCD8EC]">
              Return Rate Drag: <strong>{activeBench.returnsAllowance}</strong>
            </div>
          </div>

          {/* 3 Metric Scorecard for Vertical */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="p-3.5 bg-white rounded-[10px] border border-[#DCD8EC]">
              <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Gross Margin Standard</div>
              <div className="text-lg font-bold text-[#110E1B] mt-0.5 font-mono">{activeBench.grossMargin}</div>
              <div className="text-[11px] text-[#5E5B70] mt-0.5">Healthy factory-to-retail spread</div>
            </div>

            <div className="p-3.5 bg-white rounded-[10px] border border-[#DCD8EC]">
              <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Target Markup Multiplier</div>
              <div className="text-lg font-bold text-[#110E1B] mt-0.5 font-mono">{activeBench.targetMarkup}</div>
              <div className="text-[11px] text-[#5E5B70] mt-0.5">Required multiple on landed COGS</div>
            </div>

            <div className="p-3.5 bg-white rounded-[10px] border border-[#DCD8EC]">
              <div className="text-[11px] font-bold text-[#86829A] uppercase tracking-wider font-mono">Target Net Margin</div>
              <div className="text-lg font-bold text-[#110E1B] mt-0.5 font-mono">{activeBench.netMarginTarget}</div>
              <div className="text-[11px] text-[#5E5B70] mt-0.5">Take-home after ads &amp; overhead</div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#4E4A60] leading-relaxed mb-4">
            {activeBench.description}
          </p>

          {/* Operational Tactics */}
          <div className="space-y-2 pt-3 border-t border-[#DCD8EC]">
            <div className="text-xs font-bold text-[#110E1B] uppercase tracking-wider mb-1.5">
              Margin Optimization Tactics for {activeBench.name}:
            </div>
            {activeBench.tactics.map((tactic, idx) => (
              <div key={idx} className="flex items-start text-xs text-[#110E1B] bg-white p-3 rounded-[8px] border border-[#DCD8EC]">
                <span className="w-5 h-5 rounded-[5px] bg-[#6929EC] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mr-2.5 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-snug">{tactic}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. CONCRETE WORKED CASE STUDY */}
      <div className="bg-white rounded-[20px] border border-[#DCD8EC] p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,16,53,0.04)]">
        <div className="mb-5">
          <span className="text-[11px] font-mono font-bold text-[#6929EC] uppercase tracking-wider">
            Case Study Showdown
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-[#110E1B] mt-0.5">
            Real Numbers: $35 Wholesale Cost Sold at 50% Markup vs. 60% Margin
          </h3>
          <p className="text-xs sm:text-sm text-[#5E5B70] mt-1 leading-relaxed">
            Here is the exact mathematical proof demonstrating how applying markup instead of margin drains $30,980 in cash across 1,000 orders.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option A: Flawed 50% Markup */}
          <div className="border border-rose-200 rounded-[14px] p-5 bg-rose-50/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2.5 border-b border-rose-200 mb-3">
                <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                  Approach A: 50% Markup (The Flawed Rule)
                </span>
                <span className="text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-[4px]">
                  Cash Loss
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-[#5E5B70]">Landed Product Cost (COGS):</span>
                  <span className="font-semibold text-[#110E1B]">$35.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-[#5E5B70]">Retail Price (50% markup on cost):</span>
                  <span className="font-bold text-[#110E1B]">$52.50</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-[#5E5B70]">Gross Profit (Price - COGS):</span>
                  <span className="font-semibold text-[#110E1B]">$17.50 (33.3% Margin)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-[#5E5B70]">Customer Shipping &amp; Packaging:</span>
                  <span className="text-rose-700">-$7.00 ($5.50 + $1.50)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-[#5E5B70]">Merchant Gateway (2.9% + $0.30):</span>
                  <span className="text-rose-700">-$1.82</span>
                </div>
                <div className="flex justify-between py-1 border-b border-rose-100">
                  <span className="text-[#5E5B70]">Digital Ad Acquisition (Target CPA):</span>
                  <span className="text-rose-700">-$15.00</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-rose-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900">Net Profit per Unit:</span>
                <span className="text-base font-bold text-rose-600 font-mono">-$6.32 (-12.0%)</span>
              </div>
              <div className="text-[11px] text-rose-700 mt-1 font-medium font-sans">
                Selling 1,000 units generates $52,500 GMV but produces a <strong>-$6,320 net cash loss</strong>.
              </div>
            </div>
          </div>

          {/* Option B: Disciplined 60% Target Margin */}
          <div className="border border-emerald-200 rounded-[14px] p-5 bg-emerald-50/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2.5 border-b border-emerald-200 mb-3">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                  Approach B: 60% Margin (The Professional Standard)
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-[4px]">
                  Profitable
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-emerald-100">
                  <span className="text-[#5E5B70]">Landed Product Cost (COGS):</span>
                  <span className="font-semibold text-[#110E1B]">$35.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100">
                  <span className="text-[#5E5B70]">Retail Price ($35 ÷ (1 - 0.60)):</span>
                  <span className="font-bold text-[#110E1B]">$87.50</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100">
                  <span className="text-[#5E5B70]">Gross Profit (Price - COGS):</span>
                  <span className="font-semibold text-emerald-700">$52.50 (60.0% Margin)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100">
                  <span className="text-[#5E5B70]">Customer Shipping &amp; Packaging:</span>
                  <span className="text-[#5E5B70]">-$7.00 ($5.50 + $1.50)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100">
                  <span className="text-[#5E5B70]">Merchant Gateway (2.9% + $0.30):</span>
                  <span className="text-[#5E5B70]">-$2.84</span>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-100">
                  <span className="text-[#5E5B70]">Digital Ad Acquisition (Target CPA):</span>
                  <span className="text-[#5E5B70]">-$18.00 (Higher bid headroom)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Net Profit per Unit:</span>
                <span className="text-base font-bold text-emerald-700 font-mono">+$24.66 (+28.2%)</span>
              </div>
              <div className="text-[11px] text-emerald-800 mt-1 font-medium font-sans">
                Selling 1,000 units generates $87,500 GMV and deposits <strong>+$24,660 in real net profit</strong>.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. FAQS ACCORDION */}
      {showFaqs && (
        <div className="bg-white rounded-[20px] border border-[#DCD8EC] p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,16,53,0.04)]">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F4F1FA] border border-[#DCD8EC] text-[11px] font-bold text-[#6929EC] uppercase tracking-wider mb-2">
              <HelpCircle className="w-3.5 h-3.5 text-[#6929EC]" />
              <span>Pricing FAQs</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#110E1B] tracking-tight">
              Frequently Asked Questions: Product Margins &amp; Pricing
            </h3>
            <p className="text-xs sm:text-sm text-[#5E5B70] mt-1">
              Authoritative answers to common questions about calculating markups, protecting margins, and pricing products profitably.
            </p>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#DCD8EC] rounded-[12px] overflow-hidden bg-[#FAF9FD] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-[#110E1B] hover:bg-[#F4F1FA] transition-colors cursor-pointer"
                  >
                    <span className="pr-4">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#86829A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#6929EC]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-xs sm:text-sm text-[#4E4A60] leading-relaxed border-t border-[#DCD8EC] bg-white">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
