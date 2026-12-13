import React from 'react';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';
import { TikTokIcon, ShopifyIcon, EtsyIcon, StripeIcon } from '../brand/PlatformLogos';
import { ArrowUpRight } from 'lucide-react';

interface PlatformShowdownBarProps {
  price: number;
  cogs: number;
  shippingCost: number;
  adSpendCpa: number;
  currencySymbol?: string;
  currentSlug?: string;
}

export const PlatformShowdownBar: React.FC<PlatformShowdownBarProps> = ({
  price,
  cogs,
  shippingCost,
  adSpendCpa,
  currencySymbol = '$',
  currentSlug = ''
}) => {
  // If price is 0, don't show comparison
  if (price <= 0) return null;

  // Calculate fees for key platforms for this exact product
  const landedCost = cogs + shippingCost;

  const platforms = [
    {
      name: 'TikTok Shop US',
      slug: 'tiktok-shop-fee-calculator-us',
      logo: <TikTokIcon className="w-5 h-5 text-slate-800" />,
      feeRate: '6.0%',
      // 6% standard US referral
      feeAmount: price * 0.06,
      netProfit: price - (price * 0.06) - landedCost - adSpendCpa,
    },
    {
      name: 'Shopify (Basic)',
      slug: 'shopify-fee-calculator',
      logo: <ShopifyIcon className="w-5 h-5 text-emerald-600" />,
      feeRate: '2.9% + $0.30',
      feeAmount: (price * 0.029) + 0.30,
      netProfit: price - ((price * 0.029) + 0.30) - landedCost - adSpendCpa,
    },
    {
      name: 'Etsy',
      slug: 'etsy-fee-calculator',
      logo: <EtsyIcon className="w-5 h-5 text-orange-600" />,
      feeRate: '6.5% + 3% + $0.45',
      feeAmount: 0.20 + (price * 0.065) + (price * 0.03) + 0.25,
      netProfit: price - (0.20 + (price * 0.065) + (price * 0.03) + 0.25) - landedCost - adSpendCpa,
    },
    {
      name: 'Stripe Direct',
      slug: 'stripe-fee-calculator',
      logo: <StripeIcon className="w-5 h-5 text-indigo-600" />,
      feeRate: '2.9% + $0.30',
      feeAmount: (price * 0.029) + 0.30,
      netProfit: price - ((price * 0.029) + 0.30) - landedCost - adSpendCpa,
    }
  ];

  // Find best profit
  const bestPlatform = [...platforms].sort((a, b) => b.netProfit - a.netProfit)[0];

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight font-sans">
            How Your Net Profit Changes Across Platforms
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Same product ({formatCurrency(price, currencySymbol)} price, {formatCurrency(landedCost, currencySymbol)} landed cost) compared across official 2026 fee schedules.
          </p>
        </div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold self-start sm:self-auto border border-emerald-200/60">
          <span>Highest Net Profit: {bestPlatform.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {platforms.map(p => {
          const isBest = p.name === bestPlatform.name;
          const isCurrent = currentSlug === p.slug;
          const marginPct = (p.netProfit / price) * 100;

          return (
            <div
              key={p.name}
              className={`p-4 rounded-xl border transition-all ${
                isBest
                  ? 'bg-slate-900 text-white border-slate-800 shadow-md ring-2 ring-emerald-500/30'
                  : 'bg-slate-50/70 hover:bg-slate-50 border-slate-200/70 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className={`p-1.5 rounded-lg ${isBest ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
                    {p.logo}
                  </div>
                  <span className={`text-xs font-semibold ${isBest ? 'text-white' : 'text-slate-900'}`}>
                    {p.name}
                  </span>
                </div>
                {isBest && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 uppercase tracking-wider">
                    Top Profit
                  </span>
                )}
                {!isBest && isCurrent && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                    Current
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs font-normal">
                  <span className={isBest ? 'text-slate-400' : 'text-slate-500'}>Net Profit</span>
                  <span className={`text-base font-medium tabular-nums ${
                    isBest ? 'text-emerald-400' : p.netProfit > 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {formatCurrency(p.netProfit, currencySymbol)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-xs font-normal">
                  <span className={isBest ? 'text-slate-400' : 'text-slate-500'}>Net Margin</span>
                  <span className={`tabular-nums ${isBest ? 'text-white font-medium' : 'text-slate-700 font-normal'}`}>
                    {formatPercent(marginPct)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-[11px] font-normal pt-1 border-t border-dashed border-slate-200/40">
                  <span className={isBest ? 'text-slate-400' : 'text-slate-500'}>Platform Fee</span>
                  <span className={`tabular-nums ${isBest ? 'text-slate-300' : 'text-slate-600'}`}>
                    {formatCurrency(p.feeAmount, currencySymbol)} ({p.feeRate})
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2">
                <a
                  href={`/${p.slug}`}
                  className={`flex items-center justify-between text-xs font-semibold py-1 px-2 rounded transition-colors ${
                    isBest
                      ? 'bg-slate-800 text-emerald-400 hover:bg-slate-700'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span>Open Calculator</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
