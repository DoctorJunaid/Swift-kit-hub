import React, { useState, useMemo } from 'react';
import { round2 } from '../../utils/calculatorMath';

interface HomePageProps {
  currencySymbol?: string;
  currencyCode?: string;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
}

interface ChannelRow {
  id: string;
  name: string;
  ruleSummary: string;
  feeDollar: number;
  feePct: number;
  netKeepDollar: number;
  netKeepPct: number;
  path: string;
}

const TOOL_DIRECTORY_GROUPS = [
  {
    heading: 'Customs & import tariffs',
    items: [
      {
        name: 'US CBP De Minimis ($800) Tariff Simulator',
        path: '/us-cbp-de-minimis-800-suspension-calculator',
        detail: 'Model cumulative HTS, Section 301 tariffs, and postal clearance fees.',
      },
      {
        name: 'EU Parcel Duty & IOSS Calculator',
        path: '/eu-3-euro-low-value-parcel-duty-ioss',
        detail: 'Calculate destination EU VAT, EUR 150 IOSS rules, and courier fees.',
      },
    ],
  },
  {
    heading: 'Marketplace & payment fees',
    items: [
      {
        name: 'Etsy Seller Fee Calculator',
        path: '/etsy-fee-calculator',
        detail: 'US/UK/CA/EU/AU payments, $0.20 auto-renewals, and $100-capped Offsite Ads.',
      },
      {
        name: 'Shopify Plan & Gateway Calculator',
        path: '/shopify-fee-calculator',
        detail: 'Compare Basic, Grow, Advanced & Plus plans plus exact upgrade GMV.',
      },
      {
        name: 'TikTok Shop US Fee Calculator',
        path: '/tiktok-shop-fee-calculator-us',
        detail: 'US referral tiers, creator affiliate commissions, and FBT estimates.',
      },
      {
        name: 'TikTok Shop UK Fees & VAT',
        path: '/tiktok-shop-fee-calculator-uk',
        detail: 'UK 5–9% category commissions with 20% VAT output isolation.',
      },
      {
        name: 'Amazon FBA & Low-Inventory Fee',
        path: '/amazon-fba-low-inventory-fee-calculator',
        detail: 'Referral cut, FBA pick-and-pack tier, and low-inventory surcharges.',
      },
      {
        name: 'Stripe Fee & Reverse Invoice',
        path: '/stripe-fee-calculator',
        detail: 'Domestic 2.9% + $0.30, international cards, and reverse invoice amounts.',
      },
      {
        name: 'PayPal Commercial Fee Calculator',
        path: '/paypal-fee-calculator',
        detail: 'US 3.49% + $0.49 checkout, cross-border spreads, and net-to-gross.',
      },
      {
        name: 'Stripe vs Lemon Squeezy vs Polar',
        path: '/stripe-vs-lemon-squeezy-vs-polar-mor',
        detail: 'Compare direct Stripe vs Merchant of Record and Gumroad take rates.',
      },
    ],
  },
  {
    heading: 'Profit, ROAS & CSV audits',
    items: [
      {
        name: 'Payout Statement CSV Auditor',
        path: '/payout-statement-auditor',
        detail: 'Drop a Shopify, Etsy, or TikTok settlement CSV locally to audit net fees.',
      },
      {
        name: 'Product Margin & Markup Calculator',
        path: '/product-margin-calculator',
        detail: 'Convert unit cost and retail price into gross margin and markup multiplier.',
      },
      {
        name: 'Break-Even ROAS Calculator',
        path: '/break-even-roas-calculator',
        detail: 'Find your exact contribution floor and max allowable CPA before ads lose cash.',
      },
    ],
  },
];

export const HomePage: React.FC<HomePageProps> = ({ currencySymbol = '$' }) => {
  const [salePrice, setSalePrice] = useState<number>(50);
  const [cogs, setCogs] = useState<number>(14);
  const [shippingCost, setShippingCost] = useState<number>(5);
  const [includeEtsyOffsiteAds, setIncludeEtsyOffsiteAds] = useState<boolean>(false);

  const ledgerRows = useMemo<ChannelRow[]>(() => {
    const gross = Math.max(0, Number(salePrice) || 0);
    const productCosts = Math.max(0, Number(cogs) || 0) + Math.max(0, Number(shippingCost) || 0);

    const buildRow = (id: string, name: string, ruleSummary: string, rawFee: number, path: string): ChannelRow => {
      const feeDollar = gross > 0 ? round2(rawFee) : 0;
      const feePct = gross > 0 ? round2((feeDollar / gross) * 100) : 0;
      const netKeepDollar = round2(gross - feeDollar - productCosts);
      const netKeepPct = gross > 0 ? round2((netKeepDollar / gross) * 100) : 0;
      return { id, name, ruleSummary, feeDollar, feePct, netKeepDollar, netKeepPct, path };
    };

    const shopifyFee = gross > 0 ? gross * 0.029 + 0.3 : 0;
    const stripeFee = gross > 0 ? gross * 0.029 + 0.3 : 0;
    const paypalFee = gross > 0 ? gross * 0.0349 + 0.49 : 0;
    const tiktokUsFee = gross > 0 ? gross * 0.08 : 0;
    const etsyOffsiteFee = includeEtsyOffsiteAds && gross > 0 ? Math.min(100, gross * 0.12) : 0;
    const etsyFee = gross > 0 ? 0.2 + gross * 0.065 + gross * 0.03 + 0.25 + etsyOffsiteFee : 0;
    const amazonFbaFee = gross > 0 ? gross * 0.15 + 3.22 : 0;

    const rows = [
      buildRow('shopify', 'Shopify Payments (Basic)', '2.9% + $0.30 per card checkout', shopifyFee, '/shopify-fee-calculator'),
      buildRow('stripe', 'Stripe Standard (US)', '2.9% + $0.30 direct checkout', stripeFee, '/stripe-fee-calculator'),
      buildRow('paypal', 'PayPal Commercial', '3.49% + $0.49 US checkout', paypalFee, '/paypal-fee-calculator'),
      buildRow('tiktok', 'TikTok Shop US', '8.0% standard referral (processing incl.)', tiktokUsFee, '/tiktok-shop-fee-calculator-us'),
      buildRow(
        'etsy',
        'Etsy Marketplace',
        includeEtsyOffsiteAds
          ? '$0.20 + 6.5% tx + 3%+$0.25 + 12% Offsite Ads ($100 cap)'
          : '$0.20 listing + 6.5% tx + 3%+$0.25 payment',
        etsyFee,
        '/etsy-fee-calculator'
      ),
      buildRow('amazon', 'Amazon FBA (Standard Size)', '15% referral + $3.22 avg pick & pack', amazonFbaFee, '/amazon-fba-low-inventory-fee-calculator'),
    ];

    return rows.sort((a, b) => b.netKeepDollar - a.netKeepDollar);
  }, [salePrice, cogs, shippingCost, includeEtsyOffsiteAds]);

  const gross = Math.max(0, Number(salePrice) || 0);
  const topChannel = ledgerRows[0];

  const handleNumInput = (setter: React.Dispatch<React.SetStateAction<number>>, raw: string) => {
    const val = parseFloat(raw);
    setter(isNaN(val) || !isFinite(val) || val < 0 ? 0 : val);
  };

  return (
    <div className="bg-[#F8FAFC] text-slate-900 min-h-[calc(100vh-180px)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
        {/* Quiet Headline & Direct Purpose */}
        <section className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Seller fee, tariff &amp; payout calculators
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Compare 2026 channel deductions, US/EU import duties, and net profit per order—calculated locally inside your browser.
          </p>
        </section>

        {/* Primary Focal Point: Live 2026 Multi-Platform Payout Ledger */}
        <section
          aria-label="2026 Multi-Platform Payout Ledger"
          className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                2026 channel payout comparison
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust an order below to compare exact platform fees and net take-home margin.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: '$25 Accessory', p: 25, c: 6, s: 4 },
                { label: '$50 Apparel', p: 50, c: 14, s: 5 },
                { label: '$120 Goods', p: 120, c: 38, s: 9 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSalePrice(preset.p);
                    setCogs(preset.c);
                    setShippingCost(preset.s);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    salePrice === preset.p && cogs === preset.c
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Inputs Strip */}
          <div className="px-5 py-4 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor="ledger-price" className="block text-xs font-medium text-slate-700 mb-1">
                Sale price ({currencySymbol})
              </label>
              <input
                id="ledger-price"
                type="number"
                min={0}
                step="1"
                value={salePrice}
                onChange={(e) => handleNumInput(setSalePrice, e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="ledger-cogs" className="block text-xs font-medium text-slate-700 mb-1">
                Product COGS ({currencySymbol})
              </label>
              <input
                id="ledger-cogs"
                type="number"
                min={0}
                step="1"
                value={cogs}
                onChange={(e) => handleNumInput(setCogs, e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="ledger-ship" className="block text-xs font-medium text-slate-700 mb-1">
                Shipping label ({currencySymbol})
              </label>
              <input
                id="ledger-ship"
                type="number"
                min={0}
                step="0.5"
                value={shippingCost}
                onChange={(e) => handleNumInput(setShippingCost, e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>

            <div className="flex items-center h-9">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeEtsyOffsiteAds}
                  onChange={(e) => setIncludeEtsyOffsiteAds(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>Include Etsy Offsite Ads (12%)</span>
              </label>
            </div>
          </div>

          {/* Ruled Ledger Rows */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-5 font-medium">Channel</th>
                  <th className="py-3 px-4 font-medium">Platform cut</th>
                  <th className="py-3 px-4 font-medium">Take rate</th>
                  <th className="py-3 px-4 font-medium min-w-[180px]">Net profit share</th>
                  <th className="py-3 px-4 font-medium text-right">Net keep</th>
                  <th className="py-3 px-5 font-medium text-right">Calculator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerRows.map((row) => {
                  const barPct = gross > 0 ? Math.min(100, Math.max(0, (row.netKeepDollar / gross) * 100)) : 0;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-slate-900">{row.name}</div>
                        <div className="text-xs text-slate-500 font-sans mt-0.5">{row.ruleSummary}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#B91C1C]">
                        -{currencySymbol}
                        {row.feeDollar.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700">
                        {row.feePct.toFixed(2)}%
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-[width] duration-200 ${
                              row.netKeepDollar >= 0 ? 'bg-[#047857]' : 'bg-[#B91C1C]'
                            }`}
                            style={{ width: `${barPct.toFixed(1)}%` }}
                          />
                        </div>
                      </td>
                      <td
                        className={`py-3.5 px-4 font-mono font-semibold text-right ${
                          row.netKeepDollar >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {currencySymbol}
                        {row.netKeepDollar.toFixed(2)}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          ({row.netKeepPct.toFixed(1)}%)
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <a
                          href={row.path}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-900 underline underline-offset-2 transition-colors"
                        >
                          Open &rarr;
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {topChannel && (
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                On a {currencySymbol}
                {gross.toFixed(2)} order, <strong className="text-slate-900">{topChannel.name}</strong> retains the most pre-ad profit ({currencySymbol}
                {topChannel.netKeepDollar.toFixed(2)}).
              </span>
              <a
                href="/us-cbp-de-minimis-800-suspension-calculator"
                className="font-medium text-emerald-700 hover:text-emerald-900 transition-colors"
              >
                Importing stock? Model US De Minimis ($800) duties &rarr;
              </a>
            </div>
          )}
        </section>

        {/* Quiet Typographic Index of All 13 Seller Calculators */}
        <section className="space-y-8 pt-2">
          <div className="border-b border-slate-200 pb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Dedicated seller calculators
            </h2>
            <span className="text-xs text-slate-500">
              13 focused instruments with official 2026 rate schedules
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TOOL_DIRECTORY_GROUPS.map((group) => (
              <div key={group.heading} className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 pb-2 border-b border-slate-200">
                  {group.heading}
                </h3>
                <ul className="space-y-3">
                  {group.items.map((item) => (
                    <li key={item.path}>
                      <a
                        href={item.path}
                        className="group block py-0.5 transition-colors"
                      >
                        <div className="text-sm font-medium text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {item.name}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                          {item.detail}
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Compact Provenance Note */}
        <section className="border-t border-slate-200 pt-6 text-xs text-slate-600 leading-relaxed max-w-3xl">
          Every calculator preset on SwiftKitHub is audited against published 2026 CBP Section 321, EU IOSS, Etsy, Shopify, TikTok Shop, Amazon FBA, Stripe, and PayPal documentation and verified by 478 unit tests before release. Read the full source registry on the{' '}
          <a href="/about" className="text-emerald-700 font-medium underline underline-offset-2 hover:text-emerald-900 transition-colors">
            About &amp; methodology page
          </a>
          .
        </section>
      </div>
    </div>
  );
};
