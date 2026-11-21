import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  FileSpreadsheet,
  Percent,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { round2 } from '../../utils/calculatorMath';
import { OdometerNumber } from '../common/OdometerNumber';
import { SlidingSegmentedControl, SegmentOption } from '../common/SlidingSegmentedControl';
import {
  AmazonLogo,
  BrandChannelId,
  EtsyLogo,
  EuFlagIcon,
  getChannelBrandIcon,
  LemonSqueezyLogo,
  PayPalLogo,
  ShopifyLogo,
  StripeLogo,
  TikTokLogo,
  UsFlagIcon,
} from '../common/BrandIcons';

interface HomePageProps {
  currencySymbol?: string;
  currencyCode?: string;
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
}

type ChannelId = BrandChannelId;
type FilterCategory = 'All' | 'Tariffs' | 'Fees' | 'Profit & Audits';
type ViewScale = 'single' | 'monthly';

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
  rateHint: string;
  summary: string;
  iconBgClass: string;
  icon: React.ReactNode;
}

const ALL_CALCULATORS: DirectoryTool[] = [
  {
    name: 'US CBP De Minimis ($800) Tariff',
    path: '/us-cbp-de-minimis-800-suspension-calculator',
    category: 'Tariffs',
    rateHint: 'HTS 301',
    summary: 'Cumulative HTS, Section 301 duties, and clearance fees.',
    iconBgClass: 'bg-[#F4F5F9]',
    icon: <UsFlagIcon className="w-5 h-[15px]" />,
  },
  {
    name: 'EU Parcel Duty & IOSS Calculator',
    path: '/eu-3-euro-low-value-parcel-duty-ioss',
    category: 'Tariffs',
    rateHint: 'EUR 150 IOSS',
    summary: 'EU VAT, EUR 150 IOSS rules, and parcel duties.',
    iconBgClass: 'bg-[#EEF3FF]',
    icon: <EuFlagIcon className="w-5 h-[15px]" />,
  },
  {
    name: 'Etsy Seller Fee Calculator',
    path: '/etsy-fee-calculator',
    category: 'Fees',
    rateHint: '6.5% + 20¢',
    summary: 'Listing, 6.5% transaction, processing, and Offsite Ads.',
    iconBgClass: 'bg-[#FFF3EC]',
    icon: <EtsyLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Shopify Plan & Gateway Calculator',
    path: '/shopify-fee-calculator',
    category: 'Fees',
    rateHint: '2.9% + 30¢',
    summary: 'Compare Basic, Grow, Advanced & Plus take rates.',
    iconBgClass: 'bg-[#F2F8E8]',
    icon: <ShopifyLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'TikTok Shop US Fee Calculator',
    path: '/tiktok-shop-fee-calculator-us',
    category: 'Fees',
    rateHint: '8.0% flat',
    summary: 'US 8% referral tier, FBT, and affiliate commissions.',
    iconBgClass: 'bg-[#F3F3F7]',
    icon: <TikTokLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'TikTok Shop UK Fees & VAT',
    path: '/tiktok-shop-fee-calculator-uk',
    category: 'Fees',
    rateHint: '5–9% + VAT',
    summary: 'UK 5–9% commission tiers with 20% VAT isolation.',
    iconBgClass: 'bg-[#F3F3F7]',
    icon: <TikTokLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Amazon FBA & Low-Inventory Fee',
    path: '/amazon-fba-low-inventory-fee-calculator',
    category: 'Fees',
    rateHint: '15% + FBA',
    summary: 'Referral fee, FBA fulfillment, and low-inventory surcharges.',
    iconBgClass: 'bg-[#FFF6E5]',
    icon: <AmazonLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Stripe Fee & Reverse Invoice',
    path: '/stripe-fee-calculator',
    category: 'Fees',
    rateHint: '2.9% + 30¢',
    summary: 'Domestic 2.9% + $0.30 and gross-up invoice math.',
    iconBgClass: 'bg-[#F2F1FF]',
    icon: <StripeLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'PayPal Commercial Fee Calculator',
    path: '/paypal-fee-calculator',
    category: 'Fees',
    rateHint: '3.49% + 49¢',
    summary: 'US 3.49% + $0.49 checkout and cross-border spreads.',
    iconBgClass: 'bg-[#EEF4FF]',
    icon: <PayPalLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Stripe vs Lemon Squeezy vs Polar',
    path: '/stripe-vs-lemon-squeezy-vs-polar-mor',
    category: 'Fees',
    rateHint: 'MoR vs Card',
    summary: 'Direct card gateway vs Merchant of Record fees.',
    iconBgClass: 'bg-[#F4F1FF]',
    icon: <LemonSqueezyLogo className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Payout Statement CSV Auditor',
    path: '/payout-statement-auditor',
    category: 'Profit & Audits',
    rateHint: 'Local CSV',
    summary: 'Audit Shopify, Etsy, and TikTok CSV payouts offline.',
    iconBgClass: 'bg-[#ECFDF5] text-[#059669]',
    icon: <FileSpreadsheet className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Product Margin & Markup',
    path: '/product-margin-calculator',
    category: 'Profit & Audits',
    rateHint: 'COGS → GM%',
    summary: 'Convert unit cost and retail into gross margin.',
    iconBgClass: 'bg-[#F4F1FF] text-[#6929EC]',
    icon: <Percent className="w-[18px] h-[18px]" />,
  },
  {
    name: 'Break-Even ROAS Calculator',
    path: '/break-even-roas-calculator',
    category: 'Profit & Audits',
    rateHint: 'ROAS / CPA',
    summary: 'Exact contribution floor and max allowable ad CPA.',
    iconBgClass: 'bg-[#F4F1FF] text-[#6929EC]',
    icon: <TrendingUp className="w-[18px] h-[18px]" />,
  },
];

const VIEW_SCALE_OPTIONS: SegmentOption<ViewScale>[] = [
  { value: 'single', label: 'Per order' },
  { value: 'monthly', label: '100 / mo' },
];

const FILTER_OPTIONS: SegmentOption<FilterCategory>[] = [
  { value: 'All', label: 'All' },
  { value: 'Tariffs', label: 'Tariffs' },
  { value: 'Fees', label: 'Fees' },
  { value: 'Profit & Audits', label: 'Profit & Audits' },
];

function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

function handleCardMouseMove(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export function SellerCalculatorCard({
  icon,
  iconBgClass,
  rateHint,
  title,
  description,
  href,
}: {
  icon: React.ReactNode;
  iconBgClass: string;
  rateHint: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <a
      href={href}
      onMouseMove={handleCardMouseMove}
      className="
        sk-tactile-card group flex flex-col justify-between rounded-[20px] bg-white p-6
        border border-[#110E1B]/[0.07] shadow-[0_2px_8px_rgba(17,14,27,0.03)]
      "
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
      >
        <div className="sk-card-sheen" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${iconBgClass}`}>
            {icon}
          </div>
          <span className="font-mono text-[11px] font-medium text-[#78748A]">
            {rateHint}
          </span>
        </div>

        <h3 className="mt-4 font-display text-[16px] font-semibold tracking-[-0.015em] text-[#110E1B] transition-colors duration-200 group-hover:text-[#5B1FD6]">
          {title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-[1.55] text-[#5E5B70] font-body">
          {description}
        </p>
      </div>

      <div className="relative z-10 mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#110E1B]/75 transition-colors duration-200 group-hover:text-[#6929EC]">
        <span>Open</span>
        <span className="sk-card-arrow">&rarr;</span>
      </div>
    </a>
  );
}

export const HomePage: React.FC<HomePageProps> = ({ currencySymbol = '$' }) => {
  const [selectedChannelId, setSelectedChannelId] = useState<ChannelId>('shopify');
  const [salePrice, setSalePrice] = useState<number>(50);
  const [cogs, setCogs] = useState<number>(14);
  const [shippingCost, setShippingCost] = useState<number>(5);
  const [includeEtsyOffsiteAds, setIncludeEtsyOffsiteAds] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<ViewScale>('single');
  const [directoryFilter, setDirectoryFilter] = useState<FilterCategory>('All');
  const [copied, setCopied] = useState<boolean>(false);
  const [isFormulaOpen, setIsFormulaOpen] = useState<boolean>(false);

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

  const channelOptions = useMemo<SegmentOption<ChannelId>[]>(
    () => channels.map((ch) => ({ value: ch.id, label: ch.shortName })),
    [channels]
  );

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
  const displayCosts = round2(productCosts * multiplier);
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

  const gridRemainder = visibleTools.length % 3;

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
      {/* Decorative Crisp Architectural Wave */}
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

      {/* 1. Editorial Hero with Staggered Entrance Choreography */}
      <section className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <h1
              className="sk-hero-enter font-display text-[40px] sm:text-[46px] md:text-[52px] font-normal leading-[1.12] tracking-[-0.03em] text-[#110E1B] max-w-[15ch]"
              style={{ animationDelay: '0ms' }}
            >
              Calculate the exact profit you keep on every online order.
            </h1>
            <a
              href="#calculator"
              aria-label="Jump to calculator"
              className="sk-hero-enter inline-flex mt-10 sm:mt-14 text-[#6929EC] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-y-1"
              style={{ animationDelay: '60ms' }}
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
              <div
                className="sk-hero-enter h-[340px] rounded-[24px] bg-[#F3EFEA] border border-[#E7E0D7] p-6 flex flex-col justify-between overflow-hidden relative"
                style={{ animationDelay: '120ms' }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#EAE2D7]"
                />
                <div className="relative space-y-2.5 pt-1">
                  <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#7D756C] mb-3">
                    2026 channel payout ranking
                  </div>
                  {rankedChannels.slice(0, 3).map((ch) => (
                    <div
                      key={ch.id}
                      className="flex items-center justify-between text-[13px] px-3.5 py-2.5 rounded-[12px] bg-white border border-[#E7E0D7]/80"
                    >
                      <span className="inline-flex items-center gap-2 font-normal text-[#575049]">
                        {getChannelBrandIcon(ch.id, 'w-4 h-4 shrink-0')}
                        <span>{ch.shortName}</span>
                      </span>
                      <span className="font-semibold tabular-nums text-[#1C1917]">
                        <OdometerNumber value={formatMoney(ch.netKeepDollar, currencySymbol)} />
                      </span>
                    </div>
                  ))}
                </div>
                <div className="h-10" aria-hidden="true" />
              </div>

              <div
                className="sk-hero-enter absolute left-0 bottom-6 z-10 w-[212px] rounded-[18px] bg-white p-5 border border-[#ECE9F6] shadow-[0_20px_40px_rgba(17,14,27,0.12)]"
                style={{ animationDelay: '180ms' }}
              >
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
                  <OdometerNumber value={`${topChannel.netKeepPct.toFixed(1)}%`} />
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
                    pathLength={1}
                    fill="none"
                    stroke="#56D39A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="sk-sparkline-path"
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

              {/* Sliding Segmented Channel Bar */}
              <SlidingSegmentedControl
                layout="grid"
                mobileCols={3}
                cols={6}
                options={channelOptions}
                value={selectedChannelId}
                onChange={setSelectedChannelId}
                ariaLabel="Selling channel"
                className="mt-6 bg-[#F4F3F8] p-1 rounded-xl"
                pillClassName="bg-white rounded-[9px] shadow-[0_2px_6px_rgba(17,14,27,0.06)]"
                activeTextClassName="text-[#110E1B] font-semibold"
                inactiveTextClassName="text-[#646175] hover:text-[#110E1B] font-medium"
                buttonClassName="py-2 px-2 text-[12px]"
              />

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

                <SlidingSegmentedControl
                  layout="grid"
                  cols={2}
                  options={VIEW_SCALE_OPTIONS}
                  value={viewMode}
                  onChange={setViewMode}
                  ariaLabel="Payout volume scale"
                  className="bg-white/15 p-1 rounded-lg min-w-[164px]"
                  pillClassName="bg-white rounded-[6px] shadow-xs"
                  activeTextClassName="text-[#6929EC] font-medium"
                  inactiveTextClassName="text-white/85 hover:text-white font-normal"
                  buttonClassName="px-3 py-1 text-[12px] whitespace-nowrap"
                />
              </div>

              <div className="mt-7 divide-y divide-white/15">
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">Net profit margin</span>
                  <span className="text-[19px] font-medium text-white tabular-nums">
                    <OdometerNumber value={`${activeChannel.netKeepPct.toFixed(1)}%`} />
                  </span>
                </div>
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">
                    Platform &amp; payment fees ({activeChannel.feePct.toFixed(1)}%)
                  </span>
                  <span className="text-[19px] font-medium text-white tabular-nums">
                    <OdometerNumber value={`-${formatMoney(displayFee, currencySymbol)}`} />
                  </span>
                </div>
                <div className="py-5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-white/85 font-normal">Break-even ROAS floor</span>
                  <span className="text-[19px] font-medium text-white tabular-nums">
                    {breakEvenRoas ? (
                      <OdometerNumber value={`${breakEvenRoas.toFixed(2)}x`} />
                    ) : (
                      <span>Unprofitable</span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="mt-6 flex items-baseline justify-between border-t border-white/15 pt-5">
                <span className="text-[16px] font-medium text-white">Net profit retained</span>
                <span className="font-display text-[28px] font-semibold tracking-[-0.02em] text-white tabular-nums">
                  <OdometerNumber value={formatMoney(displayNet, currencySymbol)} />
                </span>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleCopyBreakdown}
                  className="sk-btn-matte w-full h-[50px] rounded-[12px] bg-[#110C1D] hover:bg-[#1E1633] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to clipboard' : 'Copy profit breakdown'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Fee Formula Note, Expandable Accordion Trigger & Dedicated Link Below Split Card */}
        <div className="mt-4 px-1 flex flex-wrap items-center justify-between gap-2 text-[13px] font-body text-[#5E5B70]">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {activeChannel.name} · 2026 schedule: {activeChannel.ruleSummary}
            </span>
            <button
              type="button"
              onClick={() => setIsFormulaOpen((prev) => !prev)}
              aria-expanded={isFormulaOpen}
              className="inline-flex items-center gap-1 font-medium text-[#110E1B] hover:text-[#6929EC] transition-colors cursor-pointer"
            >
              <span>Formula &amp; details</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isFormulaOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </button>
          </div>
          <a
            href={activeChannel.path}
            className="font-medium text-[#6929EC] hover:text-[#5B1FD6] inline-flex items-center gap-1 transition-colors"
          >
            <span>Open full {activeChannel.shortName} calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Zero-Reflow Grid Accordion for Expandable Formula Math */}
        <div className="sk-accordion" data-open={isFormulaOpen ? 'true' : 'false'}>
          <div className="sk-accordion-inner">
            <div className="sk-accordion-content pt-3">
              <div className="rounded-[16px] bg-white border border-[#110E1B]/[0.07] p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 text-[13px] font-body text-[#5E5B70]">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86829A]">
                    Gross order volume
                  </div>
                  <div className="mt-1 font-semibold text-[#110E1B] tabular-nums">
                    {formatMoney(displayGross, currencySymbol)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86829A]">
                    Platform fee deduction
                  </div>
                  <div className="mt-1 font-semibold text-[#110E1B] tabular-nums">
                    -{formatMoney(displayFee, currencySymbol)} ({activeChannel.feePct.toFixed(2)}%)
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86829A]">
                    Landed COGS &amp; shipping
                  </div>
                  <div className="mt-1 font-semibold text-[#110E1B] tabular-nums">
                    -{formatMoney(displayCosts, currencySymbol)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#86829A]">
                    Break-even ROAS equation
                  </div>
                  <div className="mt-1 font-semibold text-[#110E1B] tabular-nums">
                    {formatMoney(gross, currencySymbol)} &divide; {formatMoney(activeChannel.netKeepDollar, currencySymbol)} ={' '}
                    {breakEvenRoas ? `${breakEvenRoas.toFixed(2)}x` : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Borderless-Outer 6-Channel Comparison Tiles Directly on #F7F5FC */}
        <div className="mt-10">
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
                  onMouseMove={handleCardMouseMove}
                  className={`sk-tactile-card text-left rounded-[16px] bg-white p-4 cursor-pointer ${
                    isSelected
                      ? 'sk-channel-selected border-[1.5px] border-[#6929EC] shadow-[0_10px_24px_rgba(105,41,236,0.09)]'
                      : 'border border-[#110E1B]/[0.07] shadow-[0_2px_6px_rgba(17,14,27,0.02)]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
                  >
                    <div className="sk-card-sheen" />
                  </div>
                  <div className="relative z-10 flex items-center gap-2 text-[12px] font-medium text-[#5E5B70]">
                    {getChannelBrandIcon(ch.id, 'w-4 h-4 shrink-0')}
                    <span>{ch.shortName}</span>
                  </div>
                  <div className="relative z-10 text-[18px] font-semibold tracking-[-0.02em] text-[#110E1B] tabular-nums mt-2">
                    <OdometerNumber value={formatMoney(ch.netKeepDollar, currencySymbol)} />
                  </div>
                  <div
                    className={`relative z-10 text-[12px] font-body tabular-nums mt-0.5 ${
                      isSelected ? 'text-[#6929EC] font-medium' : 'text-[#86829A]'
                    }`}
                  >
                    <OdometerNumber value={`${ch.feePct.toFixed(1)}%`} /> fee
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. All 13 Seller Calculators on Continuous #F7F5FC */}
      <section id="calculators" className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pt-10 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.025em] text-[#110E1B]">
            All 13 seller calculators
          </h2>
          <SlidingSegmentedControl
            layout="pills"
            options={FILTER_OPTIONS}
            value={directoryFilter}
            onChange={setDirectoryFilter}
            ariaLabel="Filter calculators"
            className="bg-white border border-[#110E1B]/[0.07] p-1 rounded-[12px] inline-flex flex-wrap gap-1"
            pillClassName="bg-[#110C1D] rounded-[9px]"
            activeTextClassName="text-white font-medium"
            inactiveTextClassName="text-[#5E5B70] hover:text-[#110E1B] font-normal"
            buttonClassName="px-3.5 py-1.5 text-[13px] whitespace-nowrap"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {visibleTools.map((tool) => (
            <SellerCalculatorCard
              key={tool.path}
              icon={tool.icon}
              iconBgClass={tool.iconBgClass}
              rateHint={tool.rateHint}
              title={tool.name}
              description={tool.summary}
              href={tool.path}
            />
          ))}

          {gridRemainder !== 0 && (
            <a
              href="/contact"
              onMouseMove={handleCardMouseMove}
              className={`sk-tactile-card group flex flex-col justify-between rounded-[20px] border border-dashed border-[#D5D0E8] bg-white/50 p-6 hover:border-[#6929EC]/40 hover:bg-white/80 ${
                gridRemainder === 1 ? 'lg:col-span-2' : ''
              }`}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white border border-[#EAE7F5] text-[#6929EC]">
                    <Plus className="w-[18px] h-[18px]" />
                  </div>
                  <span className="font-mono text-[11px] font-medium text-[#78748A]">
                    2026 Roadmap
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[16px] font-semibold tracking-[-0.015em] text-[#110E1B] transition-colors group-hover:text-[#5B1FD6]">
                  Request a seller calculator
                </h3>

                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#5E5B70] font-body max-w-md">
                  Need another marketplace schedule, VAT country preset, or customs tariff formula added next? Let us know.
                </p>
              </div>

              <div className="relative z-10 mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#110E1B]/75 transition-colors group-hover:text-[#6929EC]">
                <span>Send request</span>
                <span className="sk-card-arrow">&rarr;</span>
              </div>
            </a>
          )}
        </div>
      </section>

      {/* 4. Compact Provenance Bar */}
      <section className="relative max-w-[1120px] mx-auto px-6 sm:px-10 pb-16">
        <div className="rounded-[16px] bg-white border border-[#110E1B]/[0.07] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[13px] font-body text-[#5E5B70]">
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
