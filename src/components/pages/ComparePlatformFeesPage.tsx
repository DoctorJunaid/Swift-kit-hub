import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { calculateOrderMetrics, formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';
import { TikTokIcon, EtsyIcon, ShopifyIcon, StripeIcon, GumroadIcon, LemonSqueezyIcon } from '../brand/PlatformLogos';
import { BentoSeoSection } from '../calculator/BentoSeoSection';

interface ComparePlatformFeesPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const ComparePlatformFeesPage: React.FC<ComparePlatformFeesPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const [testPrice, setTestPrice] = useState<number>(50.00);
  const [testCogs, setTestCogs] = useState<number>(12.00);
  const [testShipping, setTestShipping] = useState<number>(4.50);

  const pricePresets = [25.00, 50.00, 100.00, 250.00];

  // Platforms to compare
  const platforms = [
    {
      name: 'TikTok Shop US',
      badge: 'Marketplace',
      icon: TikTokIcon,
      rateLabel: '8.0% Flat',
      calc: (price: number) => calculateOrderMetrics({
        price, shippingCharged: 0, discount: 0, cogs: testCogs, shippingCost: testShipping,
        referralFeePercent: 8.0, listingFeeFixed: 0, processingFeePercent: 0, processingFeeFixed: 0,
        affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
      })
    },
    {
      name: 'Etsy Marketplace',
      badge: 'Craft & Vintage',
      icon: EtsyIcon,
      rateLabel: '$0.20 + 6.5% + 3% & $0.25',
      calc: (price: number) => calculateOrderMetrics({
        price, shippingCharged: 0, discount: 0, cogs: testCogs, shippingCost: testShipping,
        referralFeePercent: 6.5, listingFeeFixed: 0.20, processingFeePercent: 3.0, processingFeeFixed: 0.25,
        affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
      })
    },
    {
      name: 'Shopify (Basic)',
      badge: 'DTC Store',
      icon: ShopifyIcon,
      rateLabel: '2.9% + $0.30 (Native)',
      calc: (price: number) => calculateOrderMetrics({
        price, shippingCharged: 0, discount: 0, cogs: testCogs, shippingCost: testShipping,
        referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 2.9, processingFeeFixed: 0.30,
        affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
      })
    },
    {
      name: 'Stripe Checkout',
      badge: 'Developer Gateway',
      icon: StripeIcon,
      rateLabel: '2.9% + $0.30',
      calc: (price: number) => calculateOrderMetrics({
        price, shippingCharged: 0, discount: 0, cogs: testCogs, shippingCost: testShipping,
        referralFeePercent: 0, listingFeeFixed: 0, processingFeePercent: 2.9, processingFeeFixed: 0.30,
        affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
      })
    },
    {
      name: 'Lemon Squeezy',
      badge: 'Merchant of Record',
      icon: LemonSqueezyIcon,
      rateLabel: '5.0% + $0.50 (Tax Remitted)',
      calc: (price: number) => calculateOrderMetrics({
        price, shippingCharged: 0, discount: 0, cogs: 0, shippingCost: 0,
        referralFeePercent: 5.0, listingFeeFixed: 0.50, processingFeePercent: 0, processingFeeFixed: 0,
        affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
      })
    },
    {
      name: 'Gumroad Direct',
      badge: 'Digital Marketplace',
      icon: GumroadIcon,
      rateLabel: '10.0% + $0.50 + Card Fee',
      calc: (price: number) => calculateOrderMetrics({
        price, shippingCharged: 0, discount: 0, cogs: 0, shippingCost: 0,
        referralFeePercent: 10.0, listingFeeFixed: 0.50, processingFeePercent: 2.9, processingFeeFixed: 0.30,
        affiliatePercent: 0, offsiteAdsPercent: 0, surchargePercent: 0, refundRatePercent: 0, adSpendCpa: 0
      })
    }
  ];

  const comparisonData = useMemo(() => {
    return platforms.map(p => {
      const res = p.calc(testPrice);
      return {
        ...p,
        res
      };
    });
  }, [testPrice, testCogs, testShipping]);

  return (
    <div className="space-y-8">
      {/* Interactive Controls Bar */}
      <div className="bg-surface rounded-card p-5 border border-border shadow-subtle">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-slate-800 uppercase tracking-wider block mb-1">
              Select or Drag Simulated Order Price
            </span>
            <div className="flex items-center space-x-2">
              {pricePresets.map(preset => (
                <button
                  key={preset}
                  onClick={() => setTestPrice(preset)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors tabular-nums cursor-pointer ${
                    testPrice === preset
                      ? 'bg-[#111113] border-[#111113] text-[#FFC21A] shadow-xs'
                      : 'bg-[var(--surface)] border-[#C8C8D0] dark:border-white/25 text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs'
                  }`}
                >
                  {formatCurrency(preset, currencySymbol)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 max-w-xs">
            <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
              <span>Custom Price Slider</span>
              <span className="font-medium text-slate-900 tabular-nums">{formatCurrency(testPrice, currencySymbol)}</span>
            </div>
            <input
              type="range"
              min="5"
              max="500"
              step="5"
              value={testPrice}
              onChange={e => setTestPrice(parseFloat(e.target.value) || 5)}
              className="w-full accent-[#111113] h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Showdown Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {comparisonData.map((item, idx) => {
          const { res } = item;
          const Icon = item.icon;

          return (
            <div key={idx} className="bg-surface rounded-2xl p-6 border border-border shadow-subtle flex flex-col justify-between hover:border-slate-300 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-xl bg-slate-900 text-white">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 text-base tracking-tight">{item.name}</h3>
                      <span className="text-xs text-slate-400 font-normal">{item.badge}</span>
                    </div>
                  </div>
                  <span className="text-xs font-normal px-2.5 py-1 rounded-md bg-subtle text-slate-700 border border-border tabular-nums">
                    {item.rateLabel}
                  </span>
                </div>

                <div className="my-5 p-4 bg-slate-50/80 rounded-xl border border-border/80">
                  <div className="text-[11px] uppercase font-medium text-slate-400 mb-1">Net Payout on {formatCurrency(testPrice, currencySymbol)}</div>
                  <div className="text-3xl font-light tabular-nums text-slate-900">
                    {formatCurrency(res.grossRevenue - res.totalPlatformFees, currencySymbol)}
                  </div>
                  <div className="text-xs sm:text-sm text-emerald-600 font-medium mt-1">
                    {formatPercent(100 - res.effectiveTakeRatePercent)} Retained
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-slate-500 font-normal">
                    <span>Platform Fee Cut:</span>
                    <span className="font-medium text-amber-600 tabular-nums">{formatCurrency(res.totalPlatformFees, currencySymbol)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 font-normal">
                    <span>Effective Take Rate:</span>
                    <span className="font-medium text-slate-900 tabular-nums">{formatPercent(res.effectiveTakeRatePercent)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border">
                <a
                  href={item.name.toLowerCase().includes('tiktok') ? '/tiktok-shop-fee-calculator-us' : item.name.toLowerCase().includes('etsy') ? '/etsy-fee-calculator' : item.name.toLowerCase().includes('shopify') ? '/shopify-fee-calculator' : item.name.toLowerCase().includes('stripe') ? '/stripe-fee-calculator' : '/lemon-squeezy-vs-gumroad-calculator'}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center justify-between"
                >
                  <span>Open Dedicated Calculator</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Target "Vs" Head-to-Head Showdown Matrix */}
      <div className="bg-surface rounded-card p-6 border border-border shadow-subtle space-y-5 text-left">
        <div>
          <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider text-[#12B76A] bg-[#12B76A]/10 uppercase mb-1">
            2026 Head-to-Head Showdowns
          </div>
          <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight">
            Platform vs. Platform Fee Showdown Matrix
          </h2>
          <p className="text-xs text-slate-500 max-w-2xl mt-1">
            Compare fee structures, merchant-of-record compliance, and payout thresholds across major creator and commerce platforms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: 'Polar.sh vs. Lemon Squeezy vs. Paddle',
              category: 'Merchant of Record (MoR)',
              summary: 'Polar (4% + $0.40) eliminates international card surcharges, saving up to $2,600/year over Lemon Squeezy (5% + $0.50 + 1.5% int\'l).',
              slug: '/polar-vs-lemon-squeezy-fee-calculator',
              badge: 'SaaS & AI Builders',
            },
            {
              title: 'Stan Store vs. Beacons',
              category: 'Creator Link-in-Bio',
              summary: 'Beacons charges $10/mo + 9% fee vs Stan Store\'s $29/mo flat 0% fee. Exact monthly revenue crossover is $211.11/mo.',
              slug: '/stan-store-vs-beacons-calculator',
              badge: '$212 Crossover',
            },
            {
              title: 'Skool vs. Circle vs. Kajabi',
              category: 'Community & Courses',
              summary: 'Skool Hobby (10% fee) vs Pro ($99/mo + 2.9%) vs Kajabi (0% platform fee). Upgrading to Skool Pro saves money once MRR crosses $1,268/mo.',
              slug: '/skool-vs-kajabi-fee-calculator',
              badge: 'Community Math',
            },
            {
              title: 'Lemon Squeezy vs. Gumroad',
              category: 'Digital Goods & MoR',
              summary: 'Lemon Squeezy (5% + $0.50) cuts Gumroad\'s 10% fee by half, delivering $4.25 higher net payout on every $50 product sold.',
              slug: '/lemon-squeezy-vs-gumroad-calculator',
              badge: 'Digital Products',
            },
            {
              title: 'Shopify vs. TikTok Shop US',
              category: 'DTC vs. Social Commerce',
              summary: 'Shopify Basic takes 2.9% + $0.30 native payment processing vs. TikTok Shop\'s 8.0% marketplace referral cut + creator affiliate commissions.',
              slug: '/compare-platform-fees',
              badge: 'DTC vs Marketplace',
            },
            {
              title: 'Stripe vs. PayPal Commercial',
              category: 'Payment Gateways',
              summary: 'Stripe domestic (2.9% + $0.30) beats PayPal standard checkout (3.49% + $0.49). Includes reverse invoice calculation.',
              slug: '/stripe-fee-calculator',
              badge: 'Developer Gateways',
            },
            {
              title: 'Temu Local vs. Amazon FBA',
              category: 'Domestic Warehousing',
              summary: 'Temu local warehouse 5% take-rate undercut Amazon\'s 15% referral and 2026 low-inventory surcharges on local inventory.',
              slug: '/temu-local-seller-profit-calculator',
              badge: 'Local Warehouse',
            },
            {
              title: 'Whatnot Live vs. TikTok Shop',
              category: 'Live Stream Selling',
              summary: 'Whatnot 8% (4% coins, 5% tech, 1% cap > $1,500) vs. TikTok Shop live stream referral and buyer-paid shipping models.',
              slug: '/whatnot-fee-calculator',
              badge: 'Live Shopping',
            },
            {
              title: 'US De Minimis vs. Domestic 3PL',
              category: 'Cross-Border Supply Chain',
              summary: 'Post-2026 de minimis tariff shifts: Section 301 duties and postal clearance fees vs. bulk ocean freight to a US 3PL.',
              slug: '/de-minimis-tariff-dropshipping-calculator',
              badge: '2026 Tariff Shift',
            },
          ].map((vs, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-50/80 border border-border flex flex-col justify-between hover:border-slate-300 hover:bg-slate-50 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    {vs.category}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                    {vs.badge}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-1.5 font-display">
                  {vs.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {vs.summary}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-border/80">
                <a
                  href={vs.slug}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center justify-between"
                >
                  <span>Launch Showdown Workbench</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CSV Payout Statement Auditor Callout Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg text-left">
        <div className="space-y-1">
          <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider text-[#FFC21A] bg-white/10 uppercase">
            100% In-Browser Reconciliation
          </div>
          <h3 className="text-lg font-bold">Have an actual monthly payout CSV statement?</h3>
          <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
            Drag and drop your payout export from TikTok Shop, Shopify, Stripe, or Etsy. Our client-side V8 parser flags net-negative loss orders and hidden fee leaks without uploading sensitive financial data.
          </p>
        </div>
        <a
          href="/payout-statement-auditor"
          className="px-5 py-2.5 rounded-xl bg-[#FFC21A] hover:bg-white text-slate-950 font-mono text-xs font-bold transition-all shadow-xs shrink-0 inline-flex items-center gap-2"
        >
          <span>Launch CSV Auditor</span>
          <span>→</span>
        </a>
      </div>

      {/* SEO & FAQs */}
      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
