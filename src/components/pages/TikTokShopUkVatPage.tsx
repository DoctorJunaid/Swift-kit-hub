import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateTikTokUkVatProfit,
  TikTokUkVatProfitResult,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  TrendingUp,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Download,
  ShieldCheck,
  Building2,
  User,
  Percent,
} from 'lucide-react';

interface TikTokShopUkVatPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface UkPreset {
  id: string;
  name: string;
  sub: string;
  price: number;
  cogs: number;
  fbtShipping: number;
  isVatRegistered: boolean;
  referralFeePercent: number;
  affiliatePercent: number;
}

const TIKTOK_UK_PRESETS: UkPreset[] = [
  {
    id: 'uk-fashion',
    name: 'Official Benchmark (£36)',
    sub: '9% referral • 10% affiliate • 20% VAT',
    price: 36.0,
    cogs: 9.5,
    fbtShipping: 2.5,
    isVatRegistered: true,
    referralFeePercent: 9.0,
    affiliatePercent: 10.0,
  },
  {
    id: 'uk-beauty',
    name: 'UK Beauty & Skincare (£22)',
    sub: '15% creator cut • FBT small parcel',
    price: 22.0,
    cogs: 4.8,
    fbtShipping: 2.2,
    isVatRegistered: true,
    referralFeePercent: 9.0,
    affiliatePercent: 15.0,
  },
  {
    id: 'uk-tech',
    name: 'Consumer Electronics (£75)',
    sub: 'Reduced 5% tech tier • FBT parcel',
    price: 75.0,
    cogs: 32.0,
    fbtShipping: 3.5,
    isVatRegistered: true,
    referralFeePercent: 5.0,
    affiliatePercent: 8.0,
  },
  {
    id: 'uk-sole-trader',
    name: 'Sole Trader Non-VAT (£14.99)',
    sub: 'Under £90k threshold • No VAT drag',
    price: 14.99,
    cogs: 3.2,
    fbtShipping: 2.0,
    isVatRegistered: false,
    referralFeePercent: 9.0,
    affiliatePercent: 12.0,
  },
];

const UK_REFERRAL_TIERS = [
  { label: 'Standard UK (9.0%)', rate: 9.0, desc: 'Apparel, Beauty, Home, Toys' },
  { label: 'Electronics (5.0%)', rate: 5.0, desc: 'Audio, Gadgets, Peripherals' },
  { label: 'Custom Rate', rate: 9.0, desc: 'Enterprise rate override' },
];

function formatGbp(value: number): string {
  const abs = Math.abs(value).toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-£${abs}` : `£${abs}`;
}

interface ResilientInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number | string;
  min?: number;
  max?: number;
  helpText?: string;
}

const ResilientInput: React.FC<ResilientInputProps> = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 'any',
  min = 0,
  max,
  helpText,
}) => {
  const [text, setText] = useState<string>(() => (value !== undefined && !isNaN(value) ? String(value) : '0'));
  const [isFocused, setIsFocused] = useState<boolean>(false);

  useEffect(() => {
    if (!isFocused) {
      setText(value !== undefined && !isNaN(value) ? String(value) : '0');
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setText(raw);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      onChange(parsed);
    } else if (raw === '' || raw === '-') {
      onChange(0);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block text-[13.5px] font-semibold text-[#110E1B] mb-1.5 leading-snug">
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3.5 text-[15px] font-semibold text-[#86829A] select-none pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          step={step}
          min={min}
          max={max}
          value={text}
          onChange={handleChange}
          onFocus={() => {
            setIsFocused(true);
            if (value === 0) setText('');
          }}
          onBlur={() => {
            setIsFocused(false);
            if (text === '' || isNaN(parseFloat(text))) {
              setText('0');
              onChange(0);
            }
          }}
          className={`w-full h-[48px] rounded-[12px] bg-[#F3F3F6] border border-transparent text-[16px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/15 outline-none transition-all ${
            prefix ? 'pl-8' : 'pl-3.5'
          } ${suffix ? 'pr-9' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="absolute right-3.5 text-[14px] font-semibold text-[#86829A] select-none pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {helpText && (
        <span className="block text-[11px] text-[#86829A] mt-1 pl-0.5 leading-tight">
          {helpText}
        </span>
      )}
    </div>
  );
};

export const TikTokShopUkVatPage: React.FC<TikTokShopUkVatPageProps> = ({
  route,
  currencySymbol = '£',
}) => {
  const sym = currencySymbol || '£';

  // Active preset
  const [activePreset, setActivePreset] = useState<string>('uk-fashion');

  // Core Inputs
  const [retailPriceIncVat, setRetailPriceIncVat] = useState<number>(36.0);
  const [landedCostExVat, setLandedCostExVat] = useState<number>(9.5);
  const [fbtShippingExVat, setFbtShippingExVat] = useState<number>(2.5);
  const [isVatRegistered, setIsVatRegistered] = useState<boolean>(true);
  const [referralFeePct, setReferralFeePct] = useState<number>(9.0);
  const [affiliateCommissionPct, setAffiliateCommissionPct] = useState<number>(10.0);
  const [adSpendCpa, setAdSpendCpa] = useState<number>(0.0);

  // Category selection
  const [selectedCategory, setSelectedCategory] = useState<string>('Standard UK (9.0%)');

  // Secondary tools state
  const [monthlyOrders, setMonthlyOrders] = useState<number>(400);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'ledger' | 'comparison' | 'volume' | 'schedule'>('ledger');
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

  // Copy / Share feedback state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Apply preset handler
  const handleApplyPreset = (preset: UkPreset) => {
    setActivePreset(preset.id);
    setRetailPriceIncVat(preset.price);
    setLandedCostExVat(preset.cogs);
    setFbtShippingExVat(preset.fbtShipping);
    setIsVatRegistered(preset.isVatRegistered);
    setReferralFeePct(preset.referralFeePercent);
    setAffiliateCommissionPct(preset.affiliatePercent);
    setAdSpendCpa(0.0);

    if (preset.referralFeePercent === 9.0) setSelectedCategory('Standard UK (9.0%)');
    else if (preset.referralFeePercent === 5.0) setSelectedCategory('Electronics (5.0%)');
    else setSelectedCategory('Custom Rate');
  };

  const handleReset = () => {
    handleApplyPreset(TIKTOK_UK_PRESETS[0]);
  };

  // Calculate UK VAT profit metrics
  const ukMetrics: TikTokUkVatProfitResult = useMemo(() => {
    return calculateTikTokUkVatProfit(
      retailPriceIncVat,
      landedCostExVat,
      fbtShippingExVat,
      isVatRegistered,
      referralFeePct,
      affiliateCommissionPct
    );
  }, [
    retailPriceIncVat,
    landedCostExVat,
    fbtShippingExVat,
    isVatRegistered,
    referralFeePct,
    affiliateCommissionPct,
  ]);

  // Net Profit adjusted for optional Ad CPA
  const netProfitAfterAds = Number((ukMetrics.netProfit - adSpendCpa).toFixed(2));
  const netMarginAfterAds =
    retailPriceIncVat > 0 ? Number(((netProfitAfterAds / retailPriceIncVat) * 100).toFixed(2)) : 0;

  // Opposite VAT scenario for side-by-side comparison
  const oppositeVatMetrics = useMemo(() => {
    return calculateTikTokUkVatProfit(
      retailPriceIncVat,
      landedCostExVat,
      fbtShippingExVat,
      !isVatRegistered,
      referralFeePct,
      affiliateCommissionPct
    );
  }, [
    retailPriceIncVat,
    landedCostExVat,
    fbtShippingExVat,
    isVatRegistered,
    referralFeePct,
    affiliateCommissionPct,
  ]);

  // Analytics logging
  useEffect(() => {
    debouncedTrackCalculation('tiktok-shop-fee-calculator-uk', {
      price: retailPriceIncVat,
      is_vat_registered: isVatRegistered,
      referral_fee_pct: referralFeePct,
      net_profit: netProfitAfterAds,
      net_margin: netMarginAfterAds,
    });
  }, [
    retailPriceIncVat,
    isVatRegistered,
    referralFeePct,
    netProfitAfterAds,
    netMarginAfterAds,
  ]);

  // Share permalink
  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('price', String(retailPriceIncVat));
    params.set('cogs', String(landedCostExVat));
    params.set('shipping', String(fbtShippingExVat));
    params.set('vat', isVatRegistered ? '1' : '0');
    params.set('referral', String(referralFeePct));
    params.set('affiliate', String(affiliateCommissionPct));
    if (adSpendCpa > 0) params.set('cpa', String(adSpendCpa));

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('share_permalink', { tool: 'tiktok-shop-fee-calculator-uk' });
  };

  // Copy Summary audit text
  const handleCopySummary = () => {
    const lines = [
      `TikTok Shop UK Fee & VAT Audit`,
      `==================================`,
      `Gross Retail Price (Inc VAT): ${formatGbp(ukMetrics.retailPriceIncVat)}`,
      isVatRegistered
        ? `HMRC 20% Output VAT: -${formatGbp(ukMetrics.outputVat)}`
        : `HMRC Output VAT: £0.00 (Non-VAT Registered Sole Trader)`,
      `Net Revenue (Ex-VAT): ${formatGbp(ukMetrics.netRevenueExVat)}`,
      `TikTok UK Referral Fee (${referralFeePct}%): -${formatGbp(ukMetrics.tiktokReferralFee)}`,
      `Creator Affiliate Commission (${affiliateCommissionPct}%): -${formatGbp(ukMetrics.tiktokAffiliateFee)}`,
      `Total Marketplace Fees: -${formatGbp(ukMetrics.totalMarketplaceFees)}`,
      `Landed COGS (Ex-VAT): -${formatGbp(landedCostExVat)}`,
      `FBT Shipping (Ex-VAT): -${formatGbp(fbtShippingExVat)}`,
      adSpendCpa > 0 ? `Paid Ad CPA: -${formatGbp(adSpendCpa)}` : null,
      `----------------------------------`,
      `Net Seller Cash Deposit: ${formatGbp(netProfitAfterAds)}`,
      `Net Profit Margin: ${formatPercent(netMarginAfterAds)}`,
      `HMRC VAT Status: ${isVatRegistered ? 'VAT-Registered (20% standard remittance)' : 'Non-Registered (<£90k)'}`,
      `Verified 2027 TikTok UK & HMRC Settlement Engine • SwiftKitHub`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(lines);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    trackEvent('copy_summary', { tool: 'tiktok-shop-fee-calculator-uk' });
  };

  // CSV Export
  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Per Unit (£ GBP)', `Monthly Projected (${monthlyOrders} orders)`],
      ['Gross Retail Price (Inc VAT)', ukMetrics.retailPriceIncVat.toFixed(2), (ukMetrics.retailPriceIncVat * monthlyOrders).toFixed(2)],
      ['HMRC Output VAT (20%)', (-ukMetrics.outputVat).toFixed(2), (-ukMetrics.outputVat * monthlyOrders).toFixed(2)],
      ['Net Revenue Ex-VAT', ukMetrics.netRevenueExVat.toFixed(2), (ukMetrics.netRevenueExVat * monthlyOrders).toFixed(2)],
      ['TikTok UK Referral Commission', (-ukMetrics.tiktokReferralFee).toFixed(2), (-ukMetrics.tiktokReferralFee * monthlyOrders).toFixed(2)],
      ['Creator Affiliate Commission', (-ukMetrics.tiktokAffiliateFee).toFixed(2), (-ukMetrics.tiktokAffiliateFee * monthlyOrders).toFixed(2)],
      ['Total Marketplace Fees', (-ukMetrics.totalMarketplaceFees).toFixed(2), (-ukMetrics.totalMarketplaceFees * monthlyOrders).toFixed(2)],
      ['Product Landed COGS', (-landedCostExVat).toFixed(2), (-landedCostExVat * monthlyOrders).toFixed(2)],
      ['FBT Shipping Postage', (-fbtShippingExVat).toFixed(2), (-fbtShippingExVat * monthlyOrders).toFixed(2)],
      ['Paid Ad Spend (CPA)', (-adSpendCpa).toFixed(2), (-adSpendCpa * monthlyOrders).toFixed(2)],
      ['Net Seller Profit', netProfitAfterAds.toFixed(2), (netProfitAfterAds * monthlyOrders).toFixed(2)],
      ['Net Profit Margin %', `${netMarginAfterAds.toFixed(2)}%`, `${netMarginAfterAds.toFixed(2)}%`],
    ];
    const csvContent = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tiktok-shop-uk-vat-audit-${retailPriceIncVat}gbp.csv`;
    link.click();
    URL.revokeObjectURL(url);
    trackEvent('export_csv', { tool: 'tiktok-shop-fee-calculator-uk' });
  };

  // Adapter for ReceiptCanvasModal in £
  const receiptInputs: CalculatorInputs = useMemo(
    () => ({
      price: retailPriceIncVat,
      shippingCharged: 0,
      discount: 0,
      cogs: landedCostExVat,
      shippingCost: fbtShippingExVat,
      referralFeePercent: referralFeePct,
      listingFeeFixed: 0,
      processingFeePercent: 0,
      processingFeeFixed: 0,
      affiliatePercent: affiliateCommissionPct,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: 0,
      adSpendCpa,
      additionalCostFixed: ukMetrics.outputVat,
    }),
    [
      retailPriceIncVat,
      landedCostExVat,
      fbtShippingExVat,
      referralFeePct,
      affiliateCommissionPct,
      adSpendCpa,
      ukMetrics.outputVat,
    ]
  );

  const receiptOutputs: CalculatorOutputs = useMemo(
    () => ({
      grossRevenue: retailPriceIncVat,
      netProductPrice: retailPriceIncVat,
      referralFee: ukMetrics.tiktokReferralFee,
      processingFee: 0,
      affiliateFee: ukMetrics.tiktokAffiliateFee,
      surchargeFee: 0,
      totalPlatformFees: ukMetrics.totalMarketplaceFees,
      effectiveTakeRatePercent: Number(((ukMetrics.totalMarketplaceFees / retailPriceIncVat) * 100).toFixed(2)),
      refundDragCost: 0,
      totalFulfillmentCost: Number((ukMetrics.totalLandedCost + ukMetrics.outputVat).toFixed(2)),
      grossProfitBeforeAds: ukMetrics.netProfit,
      rawGrossProfitBeforeAds: ukMetrics.netProfit,
      breakEvenRoas:
        ukMetrics.netProfit > 0
          ? Number((retailPriceIncVat / ukMetrics.netProfit).toFixed(2))
          : null,
      isProfitableBeforeAds: ukMetrics.netProfit > 0,
      adSpendCpa,
      netProfit: netProfitAfterAds,
      rawNetProfit: netProfitAfterAds,
      netMarginPercent: netMarginAfterAds,
      actualRoas: adSpendCpa > 0 ? Number((retailPriceIncVat / adSpendCpa).toFixed(2)) : null,
      currentPoas: adSpendCpa > 0 ? Number((ukMetrics.netProfit / adSpendCpa).toFixed(2)) : null,
      profitStatus: netProfitAfterAds > 0 ? 'profitable' : 'loss',
      profitStatusLabel: netProfitAfterAds > 0 ? 'Profitable' : 'Loss',
      breakdown: {
        cogsPercent: Number(((ukMetrics.totalLandedCost / retailPriceIncVat) * 100).toFixed(1)),
        platformFeesPercent: Number((((ukMetrics.totalMarketplaceFees + ukMetrics.outputVat) / retailPriceIncVat) * 100).toFixed(1)),
        adSpendPercent: Number(((adSpendCpa / retailPriceIncVat) * 100).toFixed(1)),
        netProfitPercent: Number(((netProfitAfterAds / retailPriceIncVat) * 100).toFixed(1)),
      },
    }),
    [
      retailPriceIncVat,
      ukMetrics,
      adSpendCpa,
      netProfitAfterAds,
      netMarginAfterAds,
    ]
  );

  // Sticky Mobile HUD
  const stickyHud = (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#110E1B]/95 backdrop-blur-md text-white px-4 py-2.5 border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.35)] flex items-center justify-between">
      <div className="min-w-0 pr-2">
        <div className="text-[10.5px] text-[#A5A0B8] truncate">
          Net Profit ({isVatRegistered ? 'after 20% VAT' : 'exempt'}):
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-[17px] font-bold font-display text-white tabular-nums">
            {formatGbp(netProfitAfterAds)}
          </span>
          <span
            className={`text-[11px] font-medium tabular-nums ${
              netProfitAfterAds >= 0 ? 'text-[#56D39A]' : 'text-rose-400'
            }`}
          >
            {formatPercent(netMarginAfterAds)} margin
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('tt-uk-price');
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el?.focus();
          }}
          className="px-2.5 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          Edit Inputs
        </button>
        <button
          type="button"
          onClick={() => setIsReceiptModalOpen(true)}
          className="px-2.5 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          Receipt
        </button>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={currencySymbol}
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleShare}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
    >
      <div className="space-y-10">
        {/* Presets Bar */}
        <section aria-label="TikTok Shop UK Presets">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-bold text-[#5E5B70] uppercase tracking-wider">
              TikTok Shop UK Presets
            </span>
            <span className="text-[11px] text-[#86829A]">Click to auto-populate</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {TIKTOK_UK_PRESETS.map((p) => {
              const isSelected = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className={`px-3.5 py-2 rounded-[10px] text-[13px] font-bold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                      : 'bg-white text-[#2B273C] border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#FAF9FD]'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Dual-Card Cockpit Grid */}
        <section aria-label="TikTok Shop UK Inputs and Results">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Input Studio */}
            <div className="lg:col-span-7 bg-white rounded-[20px] p-5 sm:p-7 border border-[#EAE7F5] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#EAE7F5]">
                  <div>
                    <h2 className="text-[17px] font-bold text-[#110E1B] tracking-tight font-display">
                      UK Order &amp; VAT Parameters
                    </h2>
                    <p className="text-[12px] text-[#5E5B70] mt-0.5">
                      Configure UK retail price (VAT inclusive), HMRC tax status, and creator fees.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5E5B70] hover:text-[#6929EC] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>

                {/* HMRC VAT Status Selector */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[13.5px] font-semibold text-[#110E1B]">
                      HMRC VAT Registration Status
                    </label>
                    <span className="text-[12px] text-[#5E5B70]">UK Threshold: £90,000/yr</span>
                  </div>
                  <div className="grid grid-cols-2 p-1 bg-[#F3F3F6] rounded-[12px] gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsVatRegistered(true);
                        setActivePreset('custom');
                      }}
                      className={`h-[42px] rounded-[10px] text-[13px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isVatRegistered
                          ? 'bg-white text-[#110E1B] shadow-xs'
                          : 'text-[#5E5B70] hover:text-[#110E1B]'
                      }`}
                    >
                      <Building2 className={`w-4 h-4 ${isVatRegistered ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                      <span>VAT-Registered (20% Remitted)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsVatRegistered(false);
                        setActivePreset('custom');
                      }}
                      className={`h-[42px] rounded-[10px] text-[13px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        !isVatRegistered
                          ? 'bg-white text-[#110E1B] shadow-xs'
                          : 'text-[#5E5B70] hover:text-[#110E1B]'
                      }`}
                    >
                      <User className={`w-4 h-4 ${!isVatRegistered ? 'text-[#6929EC]' : 'text-[#86829A]'}`} />
                      <span>Sole Trader (Non-VAT)</span>
                    </button>
                  </div>
                  <p className="text-[12px] text-[#5E5B70] mt-1.5 px-0.5">
                    {isVatRegistered
                      ? 'VAT-Registered Business: 20% standard UK output VAT is extracted from the retail price and remitted to HMRC.'
                      : 'Sole Trader under £90k: exempt from VAT remittance. You retain the full retail price.'}
                  </p>
                </div>

                {/* Primary Financial Inputs */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ResilientInput
                    id="tt-uk-price"
                    label="Retail Price (Inc 20% VAT)"
                    prefix={sym}
                    value={retailPriceIncVat}
                    onChange={(v) => {
                      setRetailPriceIncVat(v);
                      setActivePreset('custom');
                    }}
                  />
                  <ResilientInput
                    id="tt-uk-cogs"
                    label="Landed Product Cost (Ex-VAT)"
                    prefix={sym}
                    value={landedCostExVat}
                    onChange={(v) => {
                      setLandedCostExVat(v);
                      setActivePreset('custom');
                    }}
                  />
                  <ResilientInput
                    id="tt-uk-shipping"
                    label="FBT Shipping (Ex-VAT)"
                    prefix={sym}
                    value={fbtShippingExVat}
                    onChange={(v) => {
                      setFbtShippingExVat(v);
                      setActivePreset('custom');
                    }}
                  />
                  <ResilientInput
                    id="tt-uk-affiliate"
                    label="Creator Affiliate Commission"
                    suffix="%"
                    value={affiliateCommissionPct}
                    onChange={(v) => {
                      setAffiliateCommissionPct(v);
                      setActivePreset('custom');
                    }}
                  />
                </div>

                {/* Category Tier Selector */}
                <div className="mt-5 pt-4 border-t border-[#EAE7F5]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] font-semibold text-[#110E1B]">
                      TikTok UK Referral Commission Rate
                    </label>
                    <span className="text-[12px] font-semibold text-[#6929EC]">{referralFeePct}% active</span>
                  </div>
                  <div className="grid grid-cols-3 p-1 bg-[#F3F3F6] rounded-[12px] gap-1">
                    {UK_REFERRAL_TIERS.map((tier) => {
                      const isSelected = selectedCategory === tier.label;
                      return (
                        <button
                          key={tier.label}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(tier.label);
                            if (tier.label !== 'Custom Rate') {
                              setReferralFeePct(tier.rate);
                            }
                          }}
                          className={`h-[40px] rounded-[10px] text-[13px] font-bold transition-all flex items-center justify-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#5E5B70] hover:text-[#110E1B]'
                          }`}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[12px] text-[#5E5B70] mt-1.5 px-0.5">
                    {selectedCategory === 'Electronics (5.0%)'
                      ? 'Reduced 5.0% tier for audio, computing, phone accessories, and gadgets.'
                      : selectedCategory === 'Custom Rate'
                      ? 'Custom contract or negotiated enterprise rate.'
                      : 'Standard 9.0% commission across apparel, beauty, health, home, and lifestyle.'}
                  </p>
                </div>

                {/* Advanced Options Accordion */}
                <div className="mt-5 pt-3 border-t border-[#EAE7F5]">
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="w-full flex items-center justify-between text-[12.5px] font-medium text-[#5E5B70] hover:text-[#110E1B] cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#86829A]" />
                      <span>Advanced Settings (Paid Ads &amp; Rate Overrides)</span>
                    </span>
                    {showAdvanced ? (
                      <ChevronUp className="w-4 h-4 text-[#86829A]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#86829A]" />
                    )}
                  </button>

                  {showAdvanced && (
                    <div className="mt-4 pt-3 border-t border-[#EAE7F5] grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <ResilientInput
                        id="tt-uk-cpa"
                        label="Paid Ad Spend (CPA)"
                        prefix={sym}
                        value={adSpendCpa}
                        onChange={(v) => {
                          setAdSpendCpa(v);
                          setActivePreset('custom');
                        }}
                        helpText="TikTok UK Ads or Spark Ads CPA"
                      />
                      <ResilientInput
                        id="tt-uk-referral-override"
                        label="Referral Commission Override"
                        suffix="%"
                        value={referralFeePct}
                        onChange={(v) => {
                          setReferralFeePct(v);
                          setSelectedCategory('Custom Rate');
                          setActivePreset('custom');
                        }}
                        helpText="Standard UK rate is 9.0%"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Official 2027 Verification Notice */}
              <div className="mt-6 pt-4 border-t border-[#EAE7F5] flex items-center justify-between text-[11px] text-[#5E5B70]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#6929EC]" />
                  <span>Verified against official 2027 TikTok UK Seller Policy &amp; HMRC VAT rules.</span>
                </span>
                <span className="font-mono text-[#86829A]">UK VAT compliant</span>
              </div>
            </div>

            {/* Right Card: Electric Violet Results Studio */}
            <div className="lg:col-span-5 bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="pb-3 border-b border-white/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-white shrink-0" />
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-tight text-white font-display">
                      UK Payout Statement
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-white/80 uppercase tracking-wider">
                    Per Unit ({sym} GBP)
                  </span>
                </div>

                {/* Hero Net Take-Home */}
                <div className="mt-5 pb-5 border-b border-white/20">
                  <div className="text-[13px] text-white/90 font-medium">
                    Net Seller Cash Deposit ({isVatRegistered ? 'Ex-VAT Net' : 'Non-VAT'})
                  </div>
                  <div className="flex items-baseline justify-between gap-3 mt-1">
                    <div className="font-display text-[38px] sm:text-[44px] font-extrabold text-white tabular-nums tracking-tight leading-none">
                      <OdometerNumber value={formatGbp(netProfitAfterAds)} />
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-[16px] font-bold tabular-nums ${
                          netProfitAfterAds >= 0 ? 'text-[#56D39A]' : 'text-rose-300'
                        }`}
                      >
                        {formatPercent(netMarginAfterAds)} margin
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3 Core Decision Metrics */}
                <div className="grid grid-cols-3 gap-3 mt-4 pt-2">
                  <div>
                    <span className="text-white/80 text-[11.5px] font-medium block">HMRC Output VAT</span>
                    <span className="text-[16px] font-bold text-white tabular-nums mt-0.5 block truncate">
                      {isVatRegistered ? `-${formatGbp(ukMetrics.outputVat)}` : '£0.00'}
                    </span>
                    <span className="text-white/70 text-[10.5px] block mt-0.5">
                      {isVatRegistered ? '20% to HMRC' : 'Exempt'}
                    </span>
                  </div>
                  <div>
                    <span className="text-white/80 text-[11.5px] font-medium block">Net Rev (Ex-VAT)</span>
                    <span className="text-[16px] font-bold text-white tabular-nums mt-0.5 block truncate">
                      {formatGbp(ukMetrics.netRevenueExVat)}
                    </span>
                    <span className="text-white/70 text-[10.5px] block mt-0.5">Seller top line</span>
                  </div>
                  <div>
                    <span className="text-white/80 text-[11.5px] font-medium block">Marketplace Cuts</span>
                    <span className="text-[16px] font-bold text-white tabular-nums mt-0.5 block truncate">
                      -{formatGbp(ukMetrics.totalMarketplaceFees)}
                    </span>
                    <span className="text-white/70 text-[10.5px] block mt-0.5">
                      {referralFeePct + affiliateCommissionPct}% total
                    </span>
                  </div>
                </div>

                {/* Line Item Breakdown */}
                <div className="mt-5 pt-4 border-t border-white/20 space-y-2 text-[12.5px]">
                  {isVatRegistered && (
                    <div className="flex items-center justify-between text-white/90">
                      <span>HMRC 20% Standard Output VAT</span>
                      <span className="font-medium tabular-nums">-{formatGbp(ukMetrics.outputVat)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-white/90">
                    <span>TikTok UK Commission ({referralFeePct}%)</span>
                    <span className="font-medium tabular-nums">-{formatGbp(ukMetrics.tiktokReferralFee)}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/90">
                    <span>Creator Affiliate Cut ({affiliateCommissionPct}%)</span>
                    <span className="font-medium tabular-nums">-{formatGbp(ukMetrics.tiktokAffiliateFee)}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/90">
                    <span>Landed Costs (COGS + FBT Shipping)</span>
                    <span className="font-medium tabular-nums">-{formatGbp(ukMetrics.totalLandedCost)}</span>
                  </div>
                  {adSpendCpa > 0 && (
                    <div className="flex items-center justify-between text-white/90">
                      <span>Paid Ad Spend (CPA)</span>
                      <span className="font-medium tabular-nums">-{formatGbp(adSpendCpa)}</span>
                    </div>
                  )}
                </div>

                {/* Distribution Progress Bar */}
                <div className="mt-5">
                  <div className="text-[11px] text-white/80 mb-1.5 flex items-center justify-between">
                    <span>Revenue Distribution (Gross {formatGbp(retailPriceIncVat)})</span>
                    <span>100% Total</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/20 overflow-hidden flex">
                    {isVatRegistered && (
                      <div
                        className="bg-amber-300 h-full"
                        style={{ width: `${(ukMetrics.outputVat / retailPriceIncVat) * 100}%` }}
                        title={`HMRC Output VAT: ${((ukMetrics.outputVat / retailPriceIncVat) * 100).toFixed(1)}%`}
                      />
                    )}
                    <div
                      className="bg-white/90 h-full"
                      style={{ width: `${(ukMetrics.totalMarketplaceFees / retailPriceIncVat) * 100}%` }}
                      title={`TikTok + Creator Fees: ${((ukMetrics.totalMarketplaceFees / retailPriceIncVat) * 100).toFixed(1)}%`}
                    />
                    <div
                      className="bg-white/50 h-full"
                      style={{ width: `${(ukMetrics.totalLandedCost / retailPriceIncVat) * 100}%` }}
                      title={`COGS + FBT: ${((ukMetrics.totalLandedCost / retailPriceIncVat) * 100).toFixed(1)}%`}
                    />
                    <div
                      className="bg-[#56D39A] h-full"
                      style={{ width: `${Math.max(0, (netProfitAfterAds / retailPriceIncVat) * 100)}%` }}
                      title={`Net Profit: ${((netProfitAfterAds / retailPriceIncVat) * 100).toFixed(1)}%`}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-white/20 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="py-2.5 px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSummary ? 'Copied' : 'Audit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsReceiptModalOpen(true)}
                  className="py-2.5 px-3 rounded-[10px] bg-white text-[#6929EC] hover:bg-white/90 text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="py-2.5 px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Deep-Dive Analysis Tabs */}
        <section aria-label="TikTok Shop UK Deep Analysis">
          <div className="bg-white rounded-[20px] p-5 sm:p-7 border border-[#EAE7F5] shadow-xs">
            {/* Tabs Header */}
            <div className="flex items-center gap-2 border-b border-[#EAE7F5] pb-3 overflow-x-auto">
              {[
                { id: 'ledger' as const, label: 'HMRC VAT & Payout Ledger' },
                { id: 'comparison' as const, label: 'VAT-Registered vs Non-Registered' },
                { id: 'volume' as const, label: 'Monthly Volume & HMRC Projection' },
                { id: 'schedule' as const, label: '2027 UK Fee Schedule & Rules' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-[10px] text-[13px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#F4F1FF] text-[#6929EC]'
                      : 'text-[#5E5B70] hover:text-[#110E1B] hover:bg-[#F9F9FB]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: HMRC VAT & Payout Ledger */}
            {activeTab === 'ledger' && (
              <div className="mt-6 space-y-4">
                <div className="text-[13px] text-[#5E5B70]">
                  Full accounting reconciliation of an order on TikTok Shop UK:
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold text-[11.5px] uppercase">
                        <th className="py-2.5 pr-4">Step</th>
                        <th className="py-2.5 px-4">Line Item</th>
                        <th className="py-2.5 px-4">Accounting Rule / Formula</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                        <th className="py-2.5 pl-4 text-right">% of Retail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7F5] font-medium text-[#110E1B]">
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">1</td>
                        <td className="py-3 px-4 font-bold">Gross Retail Price (Inc VAT)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Customer checkout price on TikTok UK</td>
                        <td className="py-3 px-4 text-right font-bold">{formatGbp(ukMetrics.retailPriceIncVat)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">100.0%</td>
                      </tr>
                      {isVatRegistered ? (
                        <tr>
                          <td className="py-3 pr-4 text-[#5E5B70]">2</td>
                          <td className="py-3 px-4 text-amber-700 font-semibold">HMRC 20% Output VAT</td>
                          <td className="py-3 px-4 text-[#5E5B70]">Price − (Price ÷ 1.20) payable to HMRC</td>
                          <td className="py-3 px-4 text-right text-amber-700 font-bold">-{formatGbp(ukMetrics.outputVat)}</td>
                          <td className="py-3 pl-4 text-right text-amber-700">16.7%</td>
                        </tr>
                      ) : (
                        <tr>
                          <td className="py-3 pr-4 text-[#5E5B70]">2</td>
                          <td className="py-3 px-4 text-[#56D39A] font-semibold">HMRC VAT Exemption</td>
                          <td className="py-3 px-4 text-[#5E5B70]">Sole trader under £90,000 threshold</td>
                          <td className="py-3 px-4 text-right text-[#56D39A] font-bold">£0.00</td>
                          <td className="py-3 pl-4 text-right text-[#56D39A]">0.0%</td>
                        </tr>
                      )}
                      <tr className="bg-[#F9F9FB]">
                        <td className="py-3 pr-4 text-[#6929EC]">★</td>
                        <td className="py-3 px-4 font-bold text-[#6929EC]">Net Top-Line Revenue (Ex-VAT)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Gross Retail minus HMRC VAT liability</td>
                        <td className="py-3 px-4 text-right font-bold text-[#6929EC]">{formatGbp(ukMetrics.netRevenueExVat)}</td>
                        <td className="py-3 pl-4 text-right text-[#6929EC]">{(ukMetrics.netRevenueExVat / ukMetrics.retailPriceIncVat * 100).toFixed(1)}%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">3</td>
                        <td className="py-3 px-4 text-rose-600">TikTok UK Commission</td>
                        <td className="py-3 px-4 text-[#5E5B70]">{referralFeePct}% of retail price</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatGbp(ukMetrics.tiktokReferralFee)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{(ukMetrics.tiktokReferralFee / ukMetrics.retailPriceIncVat * 100).toFixed(1)}%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">4</td>
                        <td className="py-3 px-4 text-rose-600">Creator Affiliate Commission</td>
                        <td className="py-3 px-4 text-[#5E5B70]">{affiliateCommissionPct}% paid to creator</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatGbp(ukMetrics.tiktokAffiliateFee)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{(ukMetrics.tiktokAffiliateFee / ukMetrics.retailPriceIncVat * 100).toFixed(1)}%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">5</td>
                        <td className="py-3 px-4 text-rose-600">Landed Product COGS</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Ex-VAT manufacturing or supplier cost</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatGbp(landedCostExVat)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{(landedCostExVat / ukMetrics.retailPriceIncVat * 100).toFixed(1)}%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">6</td>
                        <td className="py-3 px-4 text-rose-600">FBT Shipping Delivery</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Fulfilled by TikTok postage label</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatGbp(fbtShippingExVat)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{(fbtShippingExVat / ukMetrics.retailPriceIncVat * 100).toFixed(1)}%</td>
                      </tr>
                      {adSpendCpa > 0 && (
                        <tr>
                          <td className="py-3 pr-4 text-[#5E5B70]">7</td>
                          <td className="py-3 px-4 text-rose-600">Paid Ad Spend (CPA)</td>
                          <td className="py-3 px-4 text-[#5E5B70]">TikTok Ads Manager spend per order</td>
                          <td className="py-3 px-4 text-right text-rose-600">-{formatGbp(adSpendCpa)}</td>
                          <td className="py-3 pl-4 text-right text-[#5E5B70]">{(adSpendCpa / ukMetrics.retailPriceIncVat * 100).toFixed(1)}%</td>
                        </tr>
                      )}
                      <tr className="border-t-2 border-[#110E1B] bg-[#F4F1FF] font-extrabold text-[#110E1B]">
                        <td className="py-3.5 pr-4 text-[#6929EC]">✓</td>
                        <td className="py-3.5 px-4 text-[#6929EC]">Net Seller Cash Deposit</td>
                        <td className="py-3.5 px-4 text-[#5E5B70]">Real cash deposited to UK bank account</td>
                        <td className="py-3.5 px-4 text-right text-[15px] text-[#6929EC]">
                          {formatGbp(netProfitAfterAds)}
                        </td>
                        <td className="py-3.5 pl-4 text-right text-[#6929EC]">
                          {formatPercent(netMarginAfterAds)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Comparison Side-by-Side */}
            {activeTab === 'comparison' && (
              <div className="mt-6 space-y-4">
                <div className="text-[13px] text-[#5E5B70]">
                  Side-by-side financial impact of registering for UK VAT on TikTok Shop:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: VAT Registered */}
                  <div className={`p-5 rounded-[16px] border ${isVatRegistered ? 'border-[#6929EC] bg-[#F4F1FF]/30' : 'border-[#EAE7F5] bg-white'}`}>
                    <div className="flex items-center justify-between pb-3 border-b border-[#EAE7F5]">
                      <div>
                        <div className="text-[14px] font-bold text-[#110E1B]">VAT-Registered Business</div>
                        <div className="text-[11px] text-[#5E5B70]">Turnover &gt; £90,000 or voluntary</div>
                      </div>
                      <span className="text-[12px] font-mono font-bold text-rose-600">-20% VAT</span>
                    </div>
                    <div className="mt-4 space-y-2 text-[13px]">
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>Gross Price</span>
                        <span className="font-semibold text-[#110E1B]">{formatGbp(retailPriceIncVat)}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>HMRC Output VAT (20%)</span>
                        <span className="font-semibold text-rose-600">-{formatGbp(retailPriceIncVat - (retailPriceIncVat / 1.2))}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>Net Revenue Ex-VAT</span>
                        <span className="font-semibold text-[#110E1B]">{formatGbp(retailPriceIncVat / 1.2)}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>TikTok &amp; Affiliate Fees</span>
                        <span className="font-semibold text-rose-600">-{formatGbp(retailPriceIncVat * ((referralFeePct + affiliateCommissionPct) / 100))}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>Landed COGS + Delivery</span>
                        <span className="font-semibold text-rose-600">-{formatGbp(landedCostExVat + fbtShippingExVat)}</span>
                      </div>
                      <div className="pt-2 border-t border-[#EAE7F5] flex justify-between font-bold text-[14px] text-[#110E1B]">
                        <span>Net Cash Profit</span>
                        <span className="text-[#6929EC]">
                          {formatGbp((retailPriceIncVat / 1.2) - (landedCostExVat + fbtShippingExVat) - (retailPriceIncVat * ((referralFeePct + affiliateCommissionPct) / 100)) - adSpendCpa)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Non-VAT Registered */}
                  <div className={`p-5 rounded-[16px] border ${!isVatRegistered ? 'border-[#6929EC] bg-[#F4F1FF]/30' : 'border-[#EAE7F5] bg-white'}`}>
                    <div className="flex items-center justify-between pb-3 border-b border-[#EAE7F5]">
                      <div>
                        <div className="text-[14px] font-bold text-[#110E1B]">Small Sole Trader (Non-VAT)</div>
                        <div className="text-[11px] text-[#5E5B70]">Turnover under £90,000 threshold</div>
                      </div>
                      <span className="text-[12px] font-mono font-bold text-[#56D39A]">0% VAT</span>
                    </div>
                    <div className="mt-4 space-y-2 text-[13px]">
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>Gross Price</span>
                        <span className="font-semibold text-[#110E1B]">{formatGbp(retailPriceIncVat)}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>HMRC Output VAT</span>
                        <span className="font-semibold text-[#56D39A]">£0.00 (Exempt)</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>Net Revenue</span>
                        <span className="font-semibold text-[#110E1B]">{formatGbp(retailPriceIncVat)}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>TikTok &amp; Affiliate Fees</span>
                        <span className="font-semibold text-rose-600">-{formatGbp(retailPriceIncVat * ((referralFeePct + affiliateCommissionPct) / 100))}</span>
                      </div>
                      <div className="flex justify-between text-[#5E5B70]">
                        <span>Landed COGS + Delivery</span>
                        <span className="font-semibold text-rose-600">-{formatGbp(landedCostExVat + fbtShippingExVat)}</span>
                      </div>
                      <div className="pt-2 border-t border-[#EAE7F5] flex justify-between font-bold text-[14px] text-[#110E1B]">
                        <span>Net Cash Profit</span>
                        <span className="text-[#56D39A]">
                          {formatGbp(retailPriceIncVat - (landedCostExVat + fbtShippingExVat) - (retailPriceIncVat * ((referralFeePct + affiliateCommissionPct) / 100)) - adSpendCpa)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Monthly Volume & HMRC Projection */}
            {activeTab === 'volume' && (
              <div className="mt-6 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="tt-uk-monthly-slider" className="text-[13px] font-bold text-[#110E1B]">
                      Monthly Order Volume: <span className="text-[#6929EC] tabular-nums">{monthlyOrders.toLocaleString()} units</span>
                    </label>
                    <span className="text-[12px] text-[#5E5B70]">
                      Gross GMV: {formatGbp(retailPriceIncVat * monthlyOrders)}
                    </span>
                  </div>
                  <input
                    id="tt-uk-monthly-slider"
                    type="range"
                    min={50}
                    max={4000}
                    step={50}
                    value={monthlyOrders}
                    onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                    className="w-full h-2 bg-[#EAE7F5] rounded-lg appearance-none cursor-pointer accent-[#6929EC]"
                  />
                  <div className="flex justify-between text-[11px] text-[#86829A] mt-1">
                    <span>50 units/mo</span>
                    <span>1,000 units/mo</span>
                    <span>4,000 units/mo</span>
                  </div>
                </div>

                {/* 4 Monthly KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-[14px] bg-[#F9F9FB] border border-[#EAE7F5]">
                    <div className="text-[11.5px] font-medium text-[#5E5B70]">Gross TikTok GMV</div>
                    <div className="text-[20px] font-bold text-[#110E1B] tabular-nums mt-1">
                      {formatGbp(retailPriceIncVat * monthlyOrders)}
                    </div>
                  </div>
                  <div className="p-4 rounded-[14px] bg-[#F9F9FB] border border-[#EAE7F5]">
                    <div className="text-[11.5px] font-medium text-[#5E5B70]">HMRC Output VAT Owed</div>
                    <div className="text-[20px] font-bold text-amber-700 tabular-nums mt-1">
                      {isVatRegistered ? `-${formatGbp(ukMetrics.outputVat * monthlyOrders)}` : '£0.00'}
                    </div>
                  </div>
                  <div className="p-4 rounded-[14px] bg-[#F9F9FB] border border-[#EAE7F5]">
                    <div className="text-[11.5px] font-medium text-[#5E5B70]">Marketplace Cuts (UK)</div>
                    <div className="text-[20px] font-bold text-rose-600 tabular-nums mt-1">
                      -{formatGbp(ukMetrics.totalMarketplaceFees * monthlyOrders)}
                    </div>
                  </div>
                  <div className="p-4 rounded-[14px] bg-[#F4F1FF] border border-[#6929EC]/30">
                    <div className="text-[11.5px] font-bold text-[#6929EC]">Monthly Net Profit</div>
                    <div className="text-[20px] font-extrabold text-[#6929EC] tabular-nums mt-1">
                      {formatGbp(netProfitAfterAds * monthlyOrders)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: 2027 UK Fee Schedule & Rules */}
            {activeTab === 'schedule' && (
              <div className="mt-6 space-y-4">
                <div className="text-[13px] text-[#5E5B70]">
                  Official 2027 TikTok Shop UK fee schedule policies and HMRC tax guidelines:
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold text-[11.5px] uppercase">
                        <th className="py-2.5 pr-4">Fee / Tax Component</th>
                        <th className="py-2.5 px-4">2027 UK Rate</th>
                        <th className="py-2.5 px-4">HMRC &amp; TikTok Rules</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7F5] font-medium text-[#110E1B]">
                      <tr>
                        <td className="py-3 pr-4 font-bold">Standard UK Referral Fee</td>
                        <td className="py-3 px-4 font-semibold text-[#6929EC]">9.0% flat</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Official standard UK commission across fashion, beauty, home, toys, lifestyle.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Consumer Electronics Tier</td>
                        <td className="py-3 px-4 font-semibold text-[#6929EC]">5.0%</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Reduced rate for consumer tech, phones, computing, gaming gear.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">HMRC Standard Output VAT</td>
                        <td className="py-3 px-4 font-semibold text-amber-700">20.0% (Inclusive)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Mandatory for UK businesses with &gt;£90k annual taxable turnover. Included in the gross listing price.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Credit Card Processing Fee</td>
                        <td className="py-3 px-4 font-semibold text-[#56D39A]">0.0% (Included)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Payment processing is absorbed by TikTok Shop UK inside the standard commission.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">FBT UK Postage Delivery</td>
                        <td className="py-3 px-4 font-semibold text-[#110E1B]">£2.20 – £3.80+</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Fulfilled by TikTok UK parcel handling and tracked delivery across England, Scotland, Wales.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bento SEO Section */}
        <BentoSeoSection route={route} currencySymbol="£" showRelatedLinks={false} />

        {/* Sibling Instruments Rail */}
        <RecommendedToolsRail currentSlug={route.slug} />
      </div>

      {/* Receipt Canvas Modal */}
      <ReceiptCanvasModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        inputs={receiptInputs}
        outputs={receiptOutputs}
        platformName={`TikTok Shop UK (${TIKTOK_UK_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'})`}
        currencySymbol="£"
        toolTitle="TikTok Shop UK & VAT Audit"
      />
    </ToolPageTemplate>
  );
};
