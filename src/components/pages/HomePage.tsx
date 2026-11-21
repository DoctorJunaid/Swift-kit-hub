import React, { useState, useMemo } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { round2 } from '../../utils/calculatorMath';

interface HomePageProps {
  currencySymbol?: string;
  currencyCode?: string;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
}

type ChannelId = 'shopify' | 'etsy' | 'tiktok' | 'amazon' | 'stripe' | 'paypal';
type FilterCategory = 'All' | 'Tariffs' | 'Fees' | 'Profit & Audits';

interface ChannelModel {
  id: ChannelId;
  shortName: string;
  name: string;
  ruleSummary: string;
  feeDollar: number;
  feePct: number;
  netKeepDollar: number;
  netKeepPct: number;
  path: string;
}

interface DirectoryTool {
  name: string;
  path: string;
  category: Exclude<FilterCategory, 'All'>;
  summary: string;
}

const ALL_CALCULATORS: DirectoryTool[] = [
  {
    name: 'US CBP De Minimis ($800) Tariff',
    path: '/us-cbp-de-minimis-800-suspension-calculator',
    category: 'Tariffs',
    summary: 'Cumulative HTS, Section 301 duties, and clearance fees.',
  },
  {
    name: 'EU Parcel Duty & IOSS Calculator',
    path: '/eu-3-euro-low-value-parcel-duty-ioss',
    category: 'Tariffs',
    summary: 'EU VAT, EUR 150 IOSS rules, and parcel duties.',
  },
  {
    name: 'Etsy Seller Fee Calculator',
    path: '/etsy-fee-calculator',
    category: 'Fees',
    summary: 'Listing, 6.5% transaction, processing, and Offsite Ads.',
  },
  {
    name: 'Shopify Plan & Gateway Calculator',
    path: '/shopify-fee-calculator',
    category: 'Fees',
    summary: 'Compare Basic, Grow, Advanced & Plus take rates.',
  },
  {
    name: 'TikTok Shop US Fee Calculator',
    path: '/tiktok-shop-fee-calculator-us',
    category: 'Fees',
    summary: 'US 8% referral tier, FBT, and affiliate commissions.',
  },
  {
    name: 'TikTok Shop UK Fees & VAT',
    path: '/tiktok-shop-fee-calculator-uk',
    category: 'Fees',
    summary: 'UK 5–9% commission tiers with 20% VAT isolation.',
  },
  {
    name: 'Amazon FBA & Low-Inventory Fee',
    path: '/amazon-fba-low-inventory-fee-calculator',
    category: 'Fees',
    summary: 'Referral fee, FBA fulfillment, and low-inventory surcharges.',
  },
  {
    name: 'Stripe Fee & Reverse Invoice',
    path: '/stripe-fee-calculator',
    category: 'Fees',
    summary: 'Domestic 2.9% + $0.30 and gross-up invoice math.',
  },
  {
    name: 'PayPal Commercial Fee Calculator',
    path: '/paypal-fee-calculator',
    category: 'Fees',
    summary: 'US 3.49% + $0.49 checkout and cross-border spreads.',
  },
  {
    name: 'Stripe vs Lemon Squeezy vs Polar',
    path: '/stripe-vs-lemon-squeezy-vs-polar-mor',
    category: 'Fees',
    summary: 'Direct card gateway vs Merchant of Record fees.',
  },
  {
    name: 'Payout Statement CSV Auditor',
    path: '/payout-statement-auditor',
    category: 'Profit & Audits',
    summary: 'Audit Shopify, Etsy, and TikTok CSV payouts offline.',
  },
  {
    name: 'Product Margin & Markup',
    path: '/product-margin-calculator',
    category: 'Profit & Audits',
    summary: 'Convert unit cost and retail into gross margin.',
  },
  {
    name: 'Break-Even ROAS Calculator',
    path: '/break-even-roas-calculator',
    category: 'Profit & Audits',
    summary: 'Exact contribution floor and max allowable ad CPA.',
  },
];

const FILTER_TABS: FilterCategory[] = ['All', 'Tariffs', 'Fees', 'Profit & Audits'];

function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

export const HomePage: React.FC<HomePageProps> = ({ currencySymbol = '$' }) => {
  const [selectedChannelId, setSelectedChannelId] = useState<ChannelId>('shopify');
  const [salePrice, setSalePrice] = useState<number>(50);
  const [cogs, setCogs] = useState<number>(14);
  const [shippingCost, setShippingCost] = useState<number>(5);
  const [includeEtsyOffsiteAds, setIncludeEtsyOffsiteAds] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'single' | 'monthly'>('single');
  const [directoryFilter, setDirectoryFilter] = useState<FilterCategory>('All');
  const [copied, setCopied] = useState<boolean>(false);

  const gross = Math.max(0, Number(salePrice) || 0);
  const cleanCogs = Math.max(0, Number(cogs) || 0);
  const cleanShipping = Math.max(0, Number(shippingCost) || 0);
  const productCosts = cleanCogs + cleanShipping;

  const channels = useMemo<ChannelModel[]>(() => {
    const build = (
      id: ChannelId,
      shortName: string,
      name: string,
      ruleSummary: string,
      rawFee: number,
      path: string
    ): ChannelModel => {
      const feeDollar = gross > 0 ? round2(rawFee) : 0;
      const feePct = gross > 0 ? round2((feeDollar / gross) * 100) : 0;
      const netKeepDollar = round2(gross - feeDollar - productCosts);
      const netKeepPct = gross > 0 ? round2((netKeepDollar / gross) * 100) : 0;
      return { id, shortName, name, ruleSummary, feeDollar, feePct, netKeepDollar, netKeepPct, path };
    };

    const shopifyFee = gross > 0 ? gross * 0.029 + 0.3 : 0;
    const stripeFee = gross > 0 ? gross * 0.029 + 0.3 : 0;
    const paypalFee = gross > 0 ? gross * 0.0349 + 0.49 : 0;
    const tiktokFee = gross > 0 ? gross * 0.08 : 0;
    const etsyOffsiteFee = includeEtsyOffsiteAds && gross > 0 ? Math.min(100, gross * 0.12) : 0;
    const etsyFee = gross > 0 ? 0.2 + gross * 0.065 + gross * 0.03 + 0.25 + etsyOffsiteFee : 0;
    const amazonFee = gross > 0 ? gross * 0.15 + 3.22 : 0;

    return [
      build('shopify', 'Shopify', 'Shopify Payments (Basic)', '2.9% + $0.30 per card checkout', shopifyFee, '/shopify-fee-calculator'),
      build('etsy', 'Etsy', 'Etsy Marketplace', includeEtsyOffsiteAds ? '$0.20 + 6.5% tx + 3%+$0.25 + 12% Offsite Ads' : '$0.20 listing + 6.5% tx + 3%+$0.25 processing', etsyFee, '/etsy-fee-calculator'),
      build('tiktok', 'TikTok', 'TikTok Shop US', '8.0% flat referral (processing included)', tiktokFee, '/tiktok-shop-fee-calculator-us'),
      build('amazon', 'Amazon', 'Amazon FBA Standard', '15% referral + $3.22 avg pick & pack', amazonFee, '/amazon-fba-low-inventory-fee-calculator'),
      build('stripe', 'Stripe', 'Stripe Standard US', '2.9% + $0.30 domestic checkout', stripeFee, '/stripe-fee-calculator'),
      build('paypal', 'PayPal', 'PayPal Commercial', '3.49% + $0.49 US checkout', paypalFee, '/paypal-fee-calculator'),
    ];
  }, [gross, productCosts, includeEtsyOffsiteAds]);

  const rankedChannels = useMemo(
    () => [...channels].sort((a, b) => b.netKeepDollar - a.netKeepDollar),
    [channels]
  );

  const activeChannel = useMemo(
    () => channels.find((c) => c.id === selectedChannelId) || channels[0],
    [channels, selectedChannelId]
  );

  const topChannel = rankedChannels[0];
  const multiplier = viewMode === 'monthly' ? 100 : 1;

  const displayGross = round2(gross * multiplier);
  const displayFee = round2(activeChannel.feeDollar * multiplier);
  const displayNet = round2(activeChannel.netKeepDollar * multiplier);
  const breakEvenRoas = activeChannel.netKeepDollar > 0 ? round2(gross / activeChannel.netKeepDollar) : null;

  const sparkline = useMemo(() => {
    const vals = [...rankedChannels].reverse().map((c) => c.netKeepPct);
    const minVal = Math.min(...vals, 0);
    const maxVal = Math.max(...vals, minVal + 1);
    const span = Math.max(1, maxVal - minVal);
    const pts = vals.map((v, i) => {
      const x = Math.round((i / Math.max(1, vals.length - 1)) * 154 + 3);
      const y = Math.round(30 - ((v - minVal) / span) * 22);
      return { x, y };
    });
    const linePath = pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[i - 1];
      const cx = Math.round((prev.x + pt.x) / 2);
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} 36 L ${pts[0].x} 36 Z`;
    return { linePath, areaPath };
  }, [rankedChannels]);

  const visibleTools = useMemo(
    () =>
      directoryFilter === 'All'
        ? ALL_CALCULATORS
        : ALL_CALCULATORS.filter((t) => t.category === directoryFilter),
    [directoryFilter]
  );

  const handleNumInput = (setter: React.Dispatch<React.SetStateAction<number>>, raw: string) => {
    const val = parseFloat(raw);
    setter(Number.isNaN(val) || !Number.isFinite(val) || val < 0 ? 0 : val);
  };

  const handleCopyBreakdown = async () => {
    const text = [
      `SwiftKitHub ${activeChannel.name} (${viewMode === 'monthly' ? '100 orders/mo' : 'Per order'})`,
      `Gross Revenue: ${formatMoney(displayGross, currencySymbol)}`,
      `Platform Fees (${activeChannel.feePct.toFixed(1)}%): -${formatMoney(displayFee, currencySymbol)}`,
      `Net Profit Retained: ${formatMoney(displayNet, currencySymbol)} (${activeChannel.netKeepPct.toFixed(1)}% margin)`,
      `Break-Even ROAS: ${breakEvenRoas ? `${breakEvenRoas.toFixed(2)}x` : 'Unprofitable'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative bg-[#F7F5FC] text-[#110E1B] min-h-[calc(100vh-140px)] overflow-x-clip">
      {/* Soft Layered Radial Lilac Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-4%] w-[480px] h-[480px] rounded-full bg-[#E3DAFF]/65 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[520px] left-[8%] w-[520px] h-[400px] rounded-full bg-[#E3DAFF]/55 blur-[120px]"
      />

      {/* Decorative Faint Architectural Wave */}
      <svg
        viewBox="0 0 800 320"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/4 w-[760px] h-auto opacity-90"
      >
        <path
          d="M 40 0 C 80 120, 220 90, 280 210 C 330 300, 490 250, 620 190"
          stroke="#E5DFF7"
          strokeWidth="1.2"
        />
      </svg>

      {/* 1. Editorial Hero */}
      <section className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full border border-[#110E1B]/25 bg-white/60 text-[12px] font-medium text-[#110E1B]">
              Profit Calculator
            </span>
            <h1 className="mt-6 font-display text-[40px] sm:text-[46px] md:text-[52px] font-normal leading-[1.12] tracking-[-0.03em] text-[#110E1B] max-w-[15ch]">
              Calculate the exact profit you keep on every online order.
            </h1>
            <a
              href="#calculator"
              aria-label="Jump to calculator"
              className="inline-flex mt-10 sm:mt-14 text-[#6929EC] hover:translate-y-1 transition-transform"
            >
              <svg viewBox="0 0 28 44" className="w-7 h-11" fill="none" stroke="currentColor" strokeWidth="1.25">
                <line x1="14" y1="2" x2="14" y2="40" />
                <polyline points="4,30 14,40 24,30" />
              </svg>
            </a>
          </div>

          {/* Right: Warm Stone Backdrop + Overlapping Crisp White KPI Card */}
          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="relative w-full max-w-[320px] sm:max-w-[340px] pl-4 sm:pl-8">
              <div className="h-[340px] rounded-[24px] bg-[#F3EFEA] border border-[#E7E0D7] p-6 flex flex-col justify-between overflow-hidden relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#EAE2D7]/70"
                />
                <div className="relative space-y-2.5 pt-1">
                  <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#7D756C] mb-3">
                    2026 channel payout ranking
                  </div>
                  {rankedChannels.slice(0, 3).map((ch) => (
                    <div
                      key={ch.id}
                      className="flex items-center justify-between text-[13px] px-3.5 py-2.5 rounded-[12px] bg-white/75 backdrop-blur-xs border border-[#E7E0D7]/60"
                    >
                      <span className="font-normal text-[#575049]">{ch.shortName}</span>
                      <span className="font-semibold tabular-nums text-[#1C1917]">
                        {formatMoney(ch.netKeepDollar, currencySymbol)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="h-10" aria-hidden="true" />
              </div>

              <div className="absolute left-0 bottom-6 z-10 w-[212px] rounded-[18px] bg-white p-5 border border-[#ECE9F6] shadow-[0_20px_40px_rgba(17,14,27,0.12)]">
                <svg
                  viewBox="0 0 20 20"
                  fill="#6929EC"
                  aria-hidden="true"
                  className="w-5 h-5 absolute -top-2.5 right-4"
                >
                  <path d="M10 0L12.1 7.9L20 10L12.1 12.1L10 20L7.9 12.1L0 10L7.9 7.9L10 0Z" />
                </svg>
                <div className="text-[11.5px] font-medium text-[#646175]">Best net margin</div>
                <div className="text-[34px] font-medium tracking-[-0.03em] text-[#110E1B] tabular-nums mt-1 leading-none">
                  {topChannel.netKeepPct.toFixed(1)}%
                </div>
                <svg viewBox="0 0 160 36" className="w-full h-8 mt-2.5 overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="skMintFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#56D39A" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#56D39A" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={sparkline.areaPath} fill="url(#skMintFill)" />
                  <path
                    d={sparkline.linePath}
                    fill="none"
                    stroke="#56D39A"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Decluttered Dual-Card Calculator */}
      <section id="calculator" aria-label="2026 Channel Profit Simulator" className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left White Input Card */}
          <div className="bg-white rounded-[24px] p-8 sm:p-9 shadow-[0_20px_50px_rgba(20,16,53,0.04)] border border-[#ECE9F6] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 20 20" className="w-5 h-5 text-[#110E1B] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="5" cy="6" r="2" />
                  <circle cx="13" cy="5" r="2" />
                  <circle cx="7" cy="14" r="2" />
                  <circle cx="15" cy="13" r="2" />
                </svg>
                <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[#110E1B]">
                  Your current order
                </h2>
              </div>

              {/* Clean Segmented Channel Bar */}
              <div
                className="mt-6 bg-[#F4F3F8] p-1 rounded-xl grid grid-cols-3 sm:grid-cols-6 gap-1"
                role="group"
                aria-label="Selling channel"
              >
                {channels.map((ch) => {
                  const selected = ch.id === activeChannel.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChannelId(ch.id)}
                      className={`py-2 px-2 rounded-[9px] text-[12px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white text-[#110E1B] font-semibold shadow-xs'
                          : 'text-[#646175] hover:text-[#110E1B] font-medium'
                      }`}
                    >
                      {ch.shortName}
                    </button>
                  );
                })}
              </div>

              {/* Three Roomy Borderless Filled Inputs */}
              <div className="mt-7 space-y-6">
                <div>
                  <label htmlFor="calc-sale-price" className="block text-[13px] font-medium text-[#4C485F] mb-2">
                    Order sale price ({currencySymbol})
                  </label>
                  <input
                    id="calc-sale-price"
                    type="number"
                    min={0}
                    step="1"
                    value={salePrice}
                    onChange={(e) => handleNumInput(setSalePrice, e.target.value)}
                    className="w-full h-[52px] rounded-[12px] bg-[#F3F3F6] px-4 border-0 text-[18px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="calc-cogs" className="block text-[13px] font-medium text-[#4C485F] mb-2">
                    Product cost (COGS) ({currencySymbol})
                  </label>
                  <input
                    id="calc-cogs"
                    type="number"
                    min={0}
                    step="1"
                    value={cogs}
                    onChange={(e) => handleNumInput(setCogs, e.target.value)}
                    className="w-full h-[52px] rounded-[12px] bg-[#F3F3F6] px-4 border-0 text-[18px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="calc-shipping" className="block text-[13px] font-medium text-[#4C485F] mb-2">
                    Shipping &amp; packaging ({currencySymbol})
                  </label>
                  <input
                    id="calc-shipping"
                    type="number"
                    min={0}
                    step="0.5"
                    value={shippingCost}
                    onChange={(e) => handleNumInput(setShippingCost, e.target.value)}
                    className="w-full h-[52px] rounded-[12px] bg-[#F3F3F6] px-4 border-0 text-[18px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-2 focus:ring-[#6929EC]/20 outline-none transition-colors"
                  />
                </div>

                {selectedChannelId === 'etsy' && (
                  <label className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#4C485F] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeEtsyOffsiteAds}
                      onChange={(e) => setIncludeEtsyOffsiteAds(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#6929EC]"
                    />
                    <span>Include Etsy Offsite Ads (12%, $100 cap)</span>
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Right Electric Violet Results Card */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#5B1FD6] rounded-[24px] p-8 sm:p-9 text-white shadow-[0_24px_54px_-16px_rgba(105,41,236,0.34)] flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <svg viewBox="0 0 20 20" className="w-5 h-5 text-white/90 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="6" cy="6" r="2.2" />
                    <circle cx="14" cy="6" r="2.2" />
                    <circle cx="6" cy="14" r="2.2" />
                    <circle cx="14" cy="14" r="2.2" />
                  </svg>
                  <h2 className="text-[20px] font-medium tracking-[-0.02em] text-white">
                    Profit Calculation Results
                  </h2>
                </div>

                <div className="bg-white/15 p-1 rounded-lg inline-flex text-[12px]" role="group" aria-label="Payout volume scale">
                  <button
                    type="button"
                    onClick={() => setViewMode('single')}
                    className={`px-3 py-1 rounded-[6px] transition-colors cursor-pointer ${
                      viewMode === 'single'
                        ? 'bg-white text-[#6929EC] font-medium'
                        : 'text-white/80 hover:text-white font-normal'
                    }`}
                  >
                    Per order
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('monthly')}
                    className={`px-3 py-1 rounded-[6px] transition-colors cursor-pointer ${
                      viewMode === 'monthly'
                        ? 'bg-white text-[#6929EC] font-medium'
                        : 'text-white/80 hover:text-white font-normal'
                    }`}
                  >
                    100 / mo
                  </button>
                </div>
              </div>

              <div className="mt-7 divide-y divide-white/15">
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">Net profit retained</span>
                  <span className="text-[26px] font-semibold tracking-[-0.025em] text-white tabular-nums">
                    {formatMoney(displayNet, currencySymbol)}
                  </span>
                </div>
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">Net profit margin</span>
                  <span className="text-[20px] font-medium text-white tabular-nums">
                    {activeChannel.netKeepPct.toFixed(1)}%
                  </span>
                </div>
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">
                    Platform &amp; payment fees ({activeChannel.feePct.toFixed(1)}%)
                  </span>
                  <span className="text-[20px] font-medium text-white tabular-nums">
                    -{formatMoney(displayFee, currencySymbol)}
                  </span>
                </div>
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">Break-even ROAS floor</span>
                  <span className="text-[20px] font-medium text-white tabular-nums">
                    {breakEvenRoas ? `${breakEvenRoas.toFixed(2)}x` : 'Unprofitable'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleCopyBreakdown}
                className="w-full h-[50px] rounded-[12px] bg-[#110C1D] hover:bg-[#1E1633] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to clipboard' : 'Copy profit breakdown'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Fee Formula Note & Dedicated Link Below Split Card */}
        <div className="mt-4 px-1 flex flex-wrap items-center justify-between gap-2 text-[13px] font-body text-[#5E5B70]">
          <span>
            {activeChannel.name} · 2026 schedule: {activeChannel.ruleSummary}
          </span>
          <a
            href={activeChannel.path}
            className="font-medium text-[#6929EC] hover:text-[#5B1FD6] inline-flex items-center gap-1 transition-colors"
          >
            <span>Open full {activeChannel.shortName} calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Compact 6-Channel Comparison Row */}
        <div className="mt-7 rounded-[20px] bg-white border border-[#EAE7F5] shadow-[0_12px_32px_rgba(20,16,53,0.03)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-medium text-[#110E1B]">
              Compare all 6 channels on a {currencySymbol}{gross.toFixed(0)} order
            </h3>
            <span className="text-[12px] font-body text-[#86829A]">Click a channel to inspect</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
            {rankedChannels.map((ch) => {
              const isSelected = ch.id === activeChannel.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannelId(ch.id)}
                  className={`text-left rounded-[14px] p-4 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#6929EC] bg-[#F7F4FF]'
                      : 'border-[#EAE7F5] bg-white hover:border-[#D5CCF2]'
                  }`}
                >
                  <div className="text-[12px] font-medium text-[#5E5B70]">{ch.shortName}</div>
                  <div className="text-[18px] font-semibold tracking-[-0.02em] text-[#110E1B] tabular-nums mt-1">
                    {formatMoney(ch.netKeepDollar, currencySymbol)}
                  </div>
                  <div className={`text-[12px] font-body tabular-nums mt-0.5 ${isSelected ? 'text-[#6929EC] font-medium' : 'text-[#86829A]'}`}>
                    {ch.feePct.toFixed(1)}% fee
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. All 13 Seller Calculators */}
      <section id="calculators" className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pt-10 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.025em] text-[#110E1B]">
            All 13 seller calculators
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter calculators">
            {FILTER_TABS.map((tab) => {
              const active = directoryFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDirectoryFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-[10px] text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#110C1D] text-white font-medium'
                      : 'bg-white border border-[#EAE7F5] text-[#5E5B70] hover:text-[#110E1B] font-normal'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {visibleTools.map((tool) => (
            <a
              key={tool.path}
              href={tool.path}
              className="bg-white rounded-[16px] p-6 border border-[#EAE7F5] hover:border-[#6929EC]/40 hover:shadow-[0_12px_30px_rgba(105,41,236,0.06)] transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6929EC] mb-2">
                  {tool.category}
                </div>
                <h3 className="text-[16px] font-semibold text-[#110E1B] mb-2 group-hover:text-[#6929EC] transition-colors">
                  {tool.name}
                </h3>
                <p className="text-[13.5px] leading-[1.55] text-[#5E5B70] font-body">
                  {tool.summary}
                </p>
              </div>
              <span className="text-[13px] font-medium text-[#6929EC] mt-5 inline-flex items-center gap-1">
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 4. Compact Provenance Bar */}
      <section className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pb-16">
        <div className="rounded-[16px] bg-white border border-[#EAE7F5] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[13px] font-body text-[#5E5B70]">
          <span>
            Audited 2026 CBP, EU IOSS, Etsy, Shopify, TikTok &amp; Amazon schedules · 100% local in-browser calculations.
          </span>
          <a
            href="/about"
            className="font-medium text-[#6929EC] hover:text-[#5B1FD6] inline-flex items-center gap-1 transition-colors"
          >
            <span>Methodology &amp; sources</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
};
