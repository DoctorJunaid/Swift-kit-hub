import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateTikTokUsProfit,
  TikTokUsProfitOutputs,
  generateSensitivityMatrix,
  formatCurrency,
  formatPercent,
  formatMultiplier,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  TrendingUp,
  Percent,
  Copy,
  Check,
  Download,
  Share2,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShoppingBag,
  Truck,
  Video,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface TikTokShopUsFeePageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface TikTokPreset {
  id: string;
  name: string;
  sub: string;
  price: number;
  shippingCharged: number;
  discount: number;
  cogs: number;
  shippingCost: number;
  referralFeePercent: number;
  highValueThreshold: number;
  affiliatePercent: number;
  adSpendCpa: number;
  refundRatePercent: number;
  categoryLabel: string;
}

const TIKTOK_US_PRESETS: TikTokPreset[] = [
  {
    id: 'official-standard',
    name: 'Official Benchmark ($50)',
    sub: '6% referral • 10% affiliate',
    price: 50.0,
    shippingCharged: 0.0,
    discount: 0.0,
    cogs: 15.0,
    shippingCost: 5.0,
    referralFeePercent: 6.0,
    highValueThreshold: 0,
    affiliatePercent: 10.0,
    adSpendCpa: 10.0,
    refundRatePercent: 0.0,
    categoryLabel: 'Standard (6.0%)',
  },
  {
    id: 'viral-beauty',
    name: 'Viral Beauty & Skincare ($28)',
    sub: '6% referral • 15% creator cut • FBT small',
    price: 28.0,
    shippingCharged: 0.0,
    discount: 0.0,
    cogs: 5.5,
    shippingCost: 3.8,
    referralFeePercent: 6.0,
    highValueThreshold: 0,
    affiliatePercent: 15.0,
    adSpendCpa: 6.0,
    refundRatePercent: 3.0,
    categoryLabel: 'Standard (6.0%)',
  },
  {
    id: 'consumer-tech',
    name: 'Consumer Tech & Audio ($65)',
    sub: '6% referral • FBT standard',
    price: 65.0,
    shippingCharged: 0.0,
    discount: 0.0,
    cogs: 22.0,
    shippingCost: 4.5,
    referralFeePercent: 6.0,
    highValueThreshold: 0,
    affiliatePercent: 8.0,
    adSpendCpa: 12.0,
    refundRatePercent: 2.0,
    categoryLabel: 'Standard (6.0%)',
  },
  {
    id: 'fine-jewelry',
    name: 'Fine Jewelry & Pre-Owned ($120)',
    sub: 'Reduced 5% referral tier',
    price: 120.0,
    shippingCharged: 0.0,
    discount: 0.0,
    cogs: 35.0,
    shippingCost: 8.0,
    referralFeePercent: 5.0,
    highValueThreshold: 0,
    affiliatePercent: 10.0,
    adSpendCpa: 20.0,
    refundRatePercent: 1.5,
    categoryLabel: 'Jewelry / Pre-Owned (5.0%)',
  },
  {
    id: 'new-seller-promo',
    name: 'New Seller 30-Day ($38)',
    sub: '3% promo tier • 10% affiliate',
    price: 38.0,
    shippingCharged: 0.0,
    discount: 0.0,
    cogs: 10.0,
    shippingCost: 4.0,
    referralFeePercent: 3.0,
    highValueThreshold: 0,
    affiliatePercent: 10.0,
    adSpendCpa: 6.0,
    refundRatePercent: 0.0,
    categoryLabel: 'New Seller Promo (3.0%)',
  },
  {
    id: 'high-value-luxury',
    name: 'High-Value Luxury ($6,000)',
    sub: '5% <= $4.5k, 2.9% excess + $5 refund cap',
    price: 6000.0,
    shippingCharged: 0.0,
    discount: 0.0,
    cogs: 3600.0,
    shippingCost: 45.0,
    referralFeePercent: 5.0,
    highValueThreshold: 4500,
    affiliatePercent: 5.0,
    adSpendCpa: 180.0,
    refundRatePercent: 2.0,
    categoryLabel: 'Jewelry / Pre-Owned (5.0%)',
  },
];

const CATEGORY_TIERS = [
  { label: 'Standard (6.0%)', rate: 6.0, description: 'Apparel, Beauty, Home, Electronics, Toys' },
  { label: 'Jewelry / Pre-Owned (5.0%)', rate: 5.0, description: 'Select fine jewelry & pre-owned goods' },
  { label: 'New Seller Promo (3.0%)', rate: 3.0, description: 'First 30 days onboarding rate' },
  { label: 'Custom / 8% Override', rate: 8.0, description: 'Custom contract or enterprise tier' },
];

function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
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

export const TikTokShopUsFeePage: React.FC<TikTokShopUsFeePageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const sym = currencySymbol;

  // Active preset
  const [activePreset, setActivePreset] = useState<string>('official-standard');

  // Core Inputs
  const [price, setPrice] = useState<number>(50.0);
  const [shippingCharged, setShippingCharged] = useState<number>(0.0);
  const [discount, setDiscount] = useState<number>(0.0);
  const [platformDiscount, setPlatformDiscount] = useState<number>(0.0);
  const [cogs, setCogs] = useState<number>(15.0);
  const [shippingCost, setShippingCost] = useState<number>(5.0);
  const [referralFeePercent, setReferralFeePercent] = useState<number>(6.0);
  const [highValueThreshold, setHighValueThreshold] = useState<number>(0);
  const [includeRefundAdminFee, setIncludeRefundAdminFee] = useState<boolean>(true);
  const [affiliatePercent, setAffiliatePercent] = useState<number>(10.0);
  const [adSpendCpa, setAdSpendCpa] = useState<number>(10.0);
  const [refundRatePercent, setRefundRatePercent] = useState<number>(0.0);

  // Active category tier
  const [selectedCategory, setSelectedCategory] = useState<string>('Standard (6.0%)');

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const num = (key: string): number | null => {
      if (!params.has(key)) return null;
      const v = parseFloat(params.get(key) || '');
      return Number.isFinite(v) && v >= 0 ? v : null;
    };
    let touched = false;
    const pPrice = num('price');
    if (pPrice !== null) { setPrice(pPrice); touched = true; }
    const pShipCharged = num('ship_charged');
    if (pShipCharged !== null) { setShippingCharged(pShipCharged); touched = true; }
    const pDiscount = num('discount');
    if (pDiscount !== null) { setDiscount(pDiscount); touched = true; }
    const pPlatDisc = num('platform_discount');
    if (pPlatDisc !== null) { setPlatformDiscount(pPlatDisc); touched = true; }
    const pCogs = num('cogs');
    if (pCogs !== null) { setCogs(pCogs); touched = true; }
    const pShip = num('shipping');
    if (pShip !== null) { setShippingCost(pShip); touched = true; }
    const pRef = num('referral');
    if (pRef !== null) {
      setReferralFeePercent(pRef);
      if (pRef === 6.0) setSelectedCategory('Standard (6.0%)');
      else if (pRef === 5.0) setSelectedCategory('Jewelry / Pre-Owned (5.0%)');
      else if (pRef === 3.0) setSelectedCategory('New Seller Promo (3.0%)');
      else setSelectedCategory('Custom / 8% Override');
      touched = true;
    }
    const pThresh = num('threshold');
    if (pThresh !== null) { setHighValueThreshold(pThresh); touched = true; }
    const pAff = num('affiliate');
    if (pAff !== null) { setAffiliatePercent(pAff); touched = true; }
    const pCpa = num('cpa');
    if (pCpa !== null) { setAdSpendCpa(pCpa); touched = true; }
    const pRefund = num('refund');
    if (pRefund !== null) { setRefundRatePercent(Math.min(100, pRefund)); touched = true; }
    if (params.has('refund_admin')) {
      setIncludeRefundAdminFee(params.get('refund_admin') !== '0');
      touched = true;
    }
    if (touched) setActivePreset('custom');
  }, []);

  // Secondary tools state
  const [monthlyOrders, setMonthlyOrders] = useState<number>(500);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'waterfall' | 'sensitivity' | 'volume' | 'schedule'>('waterfall');
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

  // Copy / Share feedback state
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Apply preset handler
  const handleApplyPreset = (preset: TikTokPreset) => {
    setActivePreset(preset.id);
    setPrice(preset.price);
    setShippingCharged(preset.shippingCharged);
    setDiscount(preset.discount);
    setPlatformDiscount(0.0);
    setCogs(preset.cogs);
    setShippingCost(preset.shippingCost);
    setReferralFeePercent(preset.referralFeePercent);
    setHighValueThreshold(preset.highValueThreshold);
    setAffiliatePercent(preset.affiliatePercent);
    setAdSpendCpa(preset.adSpendCpa);
    setRefundRatePercent(preset.refundRatePercent);
    setSelectedCategory(preset.categoryLabel);
  };

  const handleReset = () => {
    setIncludeRefundAdminFee(true);
    handleApplyPreset(TIKTOK_US_PRESETS[0]);
  };

  // Native TikTok US Engine
  const ttUsOutputs: TikTokUsProfitOutputs = useMemo(
    () =>
      calculateTikTokUsProfit({
        price,
        shippingCharged,
        sellerDiscount: discount,
        platformDiscount,
        cogs,
        shippingCost,
        referralFeePercent,
        highValueThreshold,
        highValueExcessRatePercent: 2.9,
        affiliatePercent,
        adSpendCpa,
        refundRatePercent,
        includeRefundAdminFee,
      }),
    [
      price,
      shippingCharged,
      discount,
      platformDiscount,
      cogs,
      shippingCost,
      referralFeePercent,
      highValueThreshold,
      affiliatePercent,
      adSpendCpa,
      refundRatePercent,
      includeRefundAdminFee,
    ]
  );

  // Adapter objects for ReceiptCanvasModal
  const calcInputs: CalculatorInputs = useMemo(
    () => ({
      price,
      shippingCharged,
      discount,
      cogs,
      shippingCost,
      referralFeePercent,
      listingFeeFixed: 0,
      processingFeePercent: 0,
      processingFeeFixed: 0,
      affiliatePercent,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent,
      adSpendCpa,
      additionalCostFixed: ttUsOutputs.expectedRefundAdminDrag,
    }),
    [
      price,
      shippingCharged,
      discount,
      cogs,
      shippingCost,
      referralFeePercent,
      affiliatePercent,
      refundRatePercent,
      adSpendCpa,
      ttUsOutputs.expectedRefundAdminDrag,
    ]
  );

  const outputs: CalculatorOutputs = useMemo(
    () => ({
      grossRevenue: ttUsOutputs.grossRevenue,
      netProductPrice: ttUsOutputs.netItemPrice,
      referralFee: ttUsOutputs.referralFee,
      processingFee: 0,
      affiliateFee: ttUsOutputs.affiliateFee,
      surchargeFee: ttUsOutputs.expectedRefundAdminDrag,
      totalPlatformFees: ttUsOutputs.totalPlatformFees,
      effectiveTakeRatePercent: ttUsOutputs.effectiveTakeRatePercent,
      refundDragCost: ttUsOutputs.refundRevenueDrag,
      totalFulfillmentCost: ttUsOutputs.totalLandedCost,
      grossProfitBeforeAds: ttUsOutputs.grossProfitBeforeAds,
      rawGrossProfitBeforeAds: ttUsOutputs.grossProfitBeforeAds,
      breakEvenRoas: ttUsOutputs.breakEvenRoas,
      isProfitableBeforeAds: ttUsOutputs.isProfitableBeforeAds,
      adSpendCpa: ttUsOutputs.adSpendCpa,
      netProfit: ttUsOutputs.netProfit,
      rawNetProfit: ttUsOutputs.netProfit,
      netMarginPercent: ttUsOutputs.netMarginPercent,
      actualRoas: ttUsOutputs.actualRoas,
      currentPoas: ttUsOutputs.currentPoas,
      profitStatus:
        ttUsOutputs.netMarginPercent >= 15
          ? 'profitable'
          : ttUsOutputs.netMarginPercent > 0
          ? 'warning'
          : 'loss',
      profitStatusLabel:
        ttUsOutputs.netMarginPercent >= 15
          ? 'Healthy Margin — Ready to Scale'
          : ttUsOutputs.netMarginPercent > 0
          ? 'Thin Margin — Vulnerable to Ad Cost Spikes'
          : 'Unprofitable — Loss Per Unit',
      breakdown: ttUsOutputs.breakdown,
    }),
    [ttUsOutputs]
  );

  // Sensitivity Matrix
  const sensitivityRows = useMemo(() => {
    return generateSensitivityMatrix(
      outputs.grossRevenue,
      outputs.grossProfitBeforeAds,
      outputs.breakEvenRoas
    );
  }, [outputs.grossRevenue, outputs.grossProfitBeforeAds, outputs.breakEvenRoas]);

  // Analytics logging
  useEffect(() => {
    debouncedTrackCalculation('tiktok-shop-fee-calculator-us', {
      price,
      referral_fee_pct: referralFeePercent,
      affiliate_pct: affiliatePercent,
      net_profit: outputs.netProfit,
      break_even_roas: outputs.breakEvenRoas,
    });
  }, [price, referralFeePercent, affiliatePercent, outputs.netProfit, outputs.breakEvenRoas]);

  // Share permalink
  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('price', String(price));
    if (shippingCharged > 0) params.set('ship_charged', String(shippingCharged));
    if (discount > 0) params.set('discount', String(discount));
    if (platformDiscount > 0) params.set('platform_discount', String(platformDiscount));
    params.set('cogs', String(cogs));
    params.set('shipping', String(shippingCost));
    params.set('referral', String(referralFeePercent));
    if (highValueThreshold > 0) params.set('threshold', String(highValueThreshold));
    params.set('affiliate', String(affiliatePercent));
    if (adSpendCpa > 0) params.set('cpa', String(adSpendCpa));
    if (refundRatePercent > 0) params.set('refund', String(refundRatePercent));
    if (!includeRefundAdminFee) params.set('refund_admin', '0');

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('share_permalink', { tool: 'tiktok-shop-fee-calculator-us' });
  };

  // Copy Summary audit text
  const handleCopySummary = () => {
    const lines = [
      `TikTok Shop US Fee & Profit Audit`,
      `==================================`,
      `Gross Customer Price: ${formatCurrency(outputs.grossRevenue, sym)}`,
      `TikTok Referral Fee (${referralFeePercent}%${ttUsOutputs.highValueTierApplied ? '→2.9%' : ''}): -${formatCurrency(outputs.referralFee, sym)}`,
      `Creator Affiliate Cut (${affiliatePercent}% of net item): -${formatCurrency(outputs.affiliateFee, sym)}`,
      ttUsOutputs.expectedRefundAdminDrag > 0
        ? `Refund Admin Reserve (20% of referral, $5 cap): -${formatCurrency(ttUsOutputs.expectedRefundAdminDrag, sym)}`
        : null,
      `Total Platform Fees: -${formatCurrency(outputs.totalPlatformFees, sym)} (${outputs.effectiveTakeRatePercent.toFixed(1)}%)`,
      `Product COGS: -${formatCurrency(cogs, sym)}`,
      `Shipping & FBT Cost: -${formatCurrency(shippingCost, sym)}`,
      outputs.refundDragCost > 0 ? `Refund Drag: -${formatCurrency(outputs.refundDragCost, sym)}` : null,
      `Gross Profit Before Ads: ${formatCurrency(outputs.grossProfitBeforeAds, sym)} (Max CPA)`,
      `Break-Even ROAS: ${formatMultiplier(outputs.breakEvenRoas)}`,
      `Ad Spend CPA: -${formatCurrency(adSpendCpa, sym)}`,
      `----------------------------------`,
      `Net Seller Cash Deposit: ${formatCurrency(outputs.netProfit, sym)}`,
      `Net Profit Margin: ${formatPercent(outputs.netMarginPercent)}`,
      `Verified 2026 TikTok US Official Fee Engine • SwiftKitHub`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(lines);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    trackEvent('copy_summary', { tool: 'tiktok-shop-fee-calculator-us' });
  };

  // CSV Export
  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Per Order ($)', `Monthly Projected (${monthlyOrders} orders)`],
      ['Gross Customer Price', outputs.grossRevenue.toFixed(2), (outputs.grossRevenue * monthlyOrders).toFixed(2)],
      ['TikTok Referral Fee', (-outputs.referralFee).toFixed(2), (-outputs.referralFee * monthlyOrders).toFixed(2)],
      ['Creator Affiliate Cut', (-outputs.affiliateFee).toFixed(2), (-outputs.affiliateFee * monthlyOrders).toFixed(2)],
      ['Total Platform Cuts', (-outputs.totalPlatformFees).toFixed(2), (-outputs.totalPlatformFees * monthlyOrders).toFixed(2)],
      ['Product COGS', (-cogs).toFixed(2), (-cogs * monthlyOrders).toFixed(2)],
      ['Fulfillment / FBT Shipping', (-shippingCost).toFixed(2), (-shippingCost * monthlyOrders).toFixed(2)],
      ['Refund Rate Drag', (-outputs.refundDragCost).toFixed(2), (-outputs.refundDragCost * monthlyOrders).toFixed(2)],
      ['Paid Ad Spend (CPA)', (-adSpendCpa).toFixed(2), (-adSpendCpa * monthlyOrders).toFixed(2)],
      ['Net Seller Profit', outputs.netProfit.toFixed(2), (outputs.netProfit * monthlyOrders).toFixed(2)],
      ['Net Margin %', `${outputs.netMarginPercent.toFixed(2)}%`, `${outputs.netMarginPercent.toFixed(2)}%`],
      ['Break-Even ROAS', formatMultiplier(outputs.breakEvenRoas), formatMultiplier(outputs.breakEvenRoas)],
    ];
    const csvContent = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tiktok-shop-us-profit-audit-${price}usd.csv`;
    link.click();
    URL.revokeObjectURL(url);
    trackEvent('export_csv', { tool: 'tiktok-shop-fee-calculator-us' });
  };

  // Sticky Mobile HUD
  const stickyHud = (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#110E1B]/95 backdrop-blur-md text-white px-4 py-2.5 border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.35)] flex items-center justify-between">
      <div className="min-w-0 pr-2">
        <div className="text-[10.5px] text-[#A5A0B8] truncate">
          Net Profit (per order):
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-[17px] font-bold font-display text-white tabular-nums">
            {formatMoney(outputs.netProfit, sym)}
          </span>
          <span
            className={`text-[11px] font-medium tabular-nums ${
              outputs.netProfit >= 0 ? 'text-[#56D39A]' : 'text-rose-400'
            }`}
          >
            {formatPercent(outputs.netMarginPercent)} margin
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('tt-price');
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
        {/* Presets Segment Bar */}
        <section aria-label="TikTok Shop Product Presets">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-bold text-[#5E5B70] uppercase tracking-wider">
              TikTok Shop US Presets
            </span>
            <span className="text-[11px] text-[#86829A]">Click to auto-populate</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {TIKTOK_US_PRESETS.map((p) => {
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
        <section aria-label="TikTok Shop Calculator Inputs and Results">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Clean Input Studio */}
            <div className="lg:col-span-7 bg-white rounded-[20px] p-5 sm:p-7 border border-[#EAE7F5] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#EAE7F5]">
                  <div>
                    <h2 className="text-[17px] font-bold text-[#110E1B] tracking-tight font-display">
                      Order &amp; Commission Parameters
                    </h2>
                    <p className="text-[12px] text-[#5E5B70] mt-0.5">
                      Input your customer listing price, COGS, and creator affiliate rates.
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

                {/* Category Tier Selector */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[13.5px] font-semibold text-[#110E1B]">
                      TikTok Shop Referral Category Tier (2026)
                    </label>
                    <span className="text-[12px] font-semibold text-[#6929EC]">{referralFeePercent}% active</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 p-1 bg-[#F3F3F6] rounded-[12px] gap-1">
                    {CATEGORY_TIERS.map((tier) => {
                      const isSelected = selectedCategory === tier.label;
                      return (
                        <button
                          key={tier.label}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(tier.label);
                            setReferralFeePercent(tier.rate);
                            setActivePreset('custom');
                          }}
                          className={`h-[40px] rounded-[10px] text-[12px] sm:text-[13px] font-bold transition-all flex items-center justify-center px-1.5 cursor-pointer ${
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
                    {selectedCategory === 'Jewelry / Pre-Owned (5.0%)'
                      ? 'Reduced 5.0% tier for eligible fine jewelry & pre-owned items (2.9% above high-value category threshold).'
                      : selectedCategory === 'New Seller Promo (3.0%)'
                      ? '3.0% promotional referral rate during the first 30 days after US onboarding.'
                      : selectedCategory === 'Custom / 8% Override'
                      ? 'Use 8.0% or any custom rate to simulate negotiated enterprise tiers or legacy schedules.'
                      : 'Standard 6.0% US Seller Center referral baseline across Apparel, Beauty, Home, Electronics & Toys.'}
                  </p>
                </div>

                {/* Primary Financial Inputs */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ResilientInput
                    id="tt-price"
                    label="Customer Listing Price"
                    prefix={sym}
                    value={price}
                    onChange={(v) => {
                      setPrice(v);
                      setActivePreset('custom');
                    }}
                  />
                  <ResilientInput
                    id="tt-cogs"
                    label="Item Acquisition COGS"
                    prefix={sym}
                    value={cogs}
                    onChange={(v) => {
                      setCogs(v);
                      setActivePreset('custom');
                    }}
                  />
                  <ResilientInput
                    id="tt-shipping"
                    label="Shipping / FBT Fulfillment"
                    prefix={sym}
                    value={shippingCost}
                    onChange={(v) => {
                      setShippingCost(v);
                      setActivePreset('custom');
                    }}
                  />
                  <ResilientInput
                    id="tt-affiliate"
                    label="Creator Affiliate Commission"
                    suffix="%"
                    value={affiliatePercent}
                    onChange={(v) => {
                      setAffiliatePercent(v);
                      setActivePreset('custom');
                    }}
                  />
                </div>

                {/* Affiliate Quick Pills */}
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <span className="text-[12px] font-semibold text-[#5E5B70] mr-0.5">Quick Tiers:</span>
                  {[0, 5, 10, 15, 20].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setAffiliatePercent(rate);
                        setActivePreset('custom');
                      }}
                      className={`px-3 py-1 rounded-[8px] text-[12px] font-bold border transition-colors cursor-pointer ${
                        affiliatePercent === rate
                          ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-2xs'
                          : 'bg-white text-[#5E5B70] border-[#EAE7F5] hover:border-[#6929EC]'
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>

                {/* Paid Ad CPA & Referral Override */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EAE7F5]">
                  <ResilientInput
                    id="tt-cpa"
                    label="Paid Ad Spend (CPA)"
                    prefix={sym}
                    value={adSpendCpa}
                    onChange={(v) => {
                      setAdSpendCpa(v);
                      setActivePreset('custom');
                    }}
                    helpText="Blended Spark Ad or GMV Max spend"
                  />
                  <ResilientInput
                    id="tt-referral-rate"
                    label="Referral Fee Override"
                    suffix="%"
                    value={referralFeePercent}
                    onChange={(v) => {
                      setReferralFeePercent(v);
                      setSelectedCategory('Custom / 8% Override');
                      setActivePreset('custom');
                    }}
                    helpText="Standard 6.0% US baseline (Apr 2024–2026)"
                  />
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
                      <span>Advanced Settings (Buyer Shipping, Refund Admin $5 Cap &amp; Luxury Threshold)</span>
                    </span>
                    {showAdvanced ? (
                      <ChevronUp className="w-4 h-4 text-[#86829A]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#86829A]" />
                    )}
                  </button>

                  {showAdvanced && (
                    <div className="mt-4 pt-3 border-t border-[#EAE7F5] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <ResilientInput
                          id="tt-shipping-charged"
                          label="Buyer Shipping Paid"
                          prefix={sym}
                          value={shippingCharged}
                          onChange={(v) => {
                            setShippingCharged(v);
                            setActivePreset('custom');
                          }}
                          helpText="Included in referral base"
                        />
                        <ResilientInput
                          id="tt-discount"
                          label="Seller Coupon / Promo"
                          prefix={sym}
                          value={discount}
                          onChange={(v) => {
                            setDiscount(v);
                            setActivePreset('custom');
                          }}
                          helpText="Reduces referral & aff base"
                        />
                        <ResilientInput
                          id="tt-refund-rate"
                          label="Return Rate"
                          suffix="%"
                          value={refundRatePercent}
                          onChange={(v) => {
                            setRefundRatePercent(v);
                            setActivePreset('custom');
                          }}
                          helpText="Post-ship return rate"
                        />
                        <ResilientInput
                          id="tt-high-value-threshold"
                          label="Luxury Tier Cutoff"
                          prefix={sym}
                          value={highValueThreshold}
                          onChange={(v) => {
                            setHighValueThreshold(v);
                            setActivePreset('custom');
                          }}
                          helpText="e.g. $4,500 (2.9% excess)"
                        />
                      </div>
                      <label className="flex items-start gap-2.5 p-3 rounded-[12px] bg-[#FAF9FD] border border-[#EAE7F5] text-[12px] text-[#2B273C] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeRefundAdminFee}
                          onChange={(e) => {
                            setIncludeRefundAdminFee(e.target.checked);
                            setActivePreset('custom');
                          }}
                          className="mt-0.5 rounded border-[#86829A] text-[#6929EC] focus:ring-[#6929EC]"
                        />
                        <span>
                          <strong>Model 20% US Refund Administration Fee ($5.00/SKU cap):</strong>{' '}
                          TikTok retains 20% of the referral fee on post-shipment refunds (<strong>{formatMoney(ttUsOutputs.refundAdminFeePerReturnedUnit, sym)}/return</strong>{ttUsOutputs.refundAdminCapApplied ? ' — $5.00 cap active' : ''}). Pre-shipment cancellations &amp; creator samples are exempt.
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Official 2026 Verification Notice */}
              <div className="mt-6 pt-4 border-t border-[#EAE7F5] flex items-center justify-between text-[11px] text-[#5E5B70]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#6929EC]" />
                  <span>Verified with official TikTok Shop US 2026 fee structure.</span>
                </span>
                <span className="font-mono text-[#86829A]">Payment processing included</span>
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
                      TikTok Payout Statement
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-white/80 uppercase tracking-wider">
                    Per Order
                  </span>
                </div>

                {/* Hero Net Take-Home */}
                <div className="mt-5 pb-5 border-b border-white/20">
                  <div className="text-[13px] text-white/90 font-medium">
                    Net Seller Cash Deposit
                  </div>
                  <div className="flex items-baseline justify-between gap-3 mt-1">
                    <div className="font-display text-[38px] sm:text-[44px] font-extrabold text-white tabular-nums tracking-tight leading-none">
                      <OdometerNumber value={formatMoney(outputs.netProfit, sym)} />
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-[16px] font-bold tabular-nums ${
                          outputs.netProfit >= 0 ? 'text-[#56D39A]' : 'text-rose-300'
                        }`}
                      >
                        {formatPercent(outputs.netMarginPercent)} margin
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3 Core Decision Metrics */}
                <div className="grid grid-cols-3 gap-3 mt-4 pt-2">
                  <div>
                    <span className="text-white/80 text-[11.5px] font-medium block">Break-Even ROAS</span>
                    <span className="text-[16px] font-bold text-white tabular-nums mt-0.5 block truncate">
                      {formatMultiplier(outputs.breakEvenRoas)}
                    </span>
                    <span className="text-white/70 text-[10.5px] block mt-0.5">Floor multiplier</span>
                  </div>
                  <div>
                    <span className="text-white/80 text-[11.5px] font-medium block">Kill-Point CPA</span>
                    <span className="text-[16px] font-bold text-white tabular-nums mt-0.5 block truncate">
                      {formatMoney(outputs.grossProfitBeforeAds, sym)}
                    </span>
                    <span className="text-white/70 text-[10.5px] block mt-0.5">Max allowable CPA</span>
                  </div>
                  <div>
                    <span className="text-white/80 text-[11.5px] font-medium block">Total Fees</span>
                    <span className="text-[16px] font-bold text-white tabular-nums mt-0.5 block truncate">
                      -{formatMoney(outputs.totalPlatformFees, sym)}
                    </span>
                    <span className="text-white/70 text-[10.5px] block mt-0.5">
                      {outputs.effectiveTakeRatePercent.toFixed(1)}% take-rate
                    </span>
                  </div>
                </div>

                {/* Line Item Breakdown */}
                <div className="mt-5 pt-4 border-t border-white/20 space-y-2 text-[12.5px]">
                  <div className="flex items-center justify-between text-white/90">
                    <span>TikTok Referral Fee ({referralFeePercent}%)</span>
                    <span className="font-medium tabular-nums">-{formatMoney(outputs.referralFee, sym)}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/90">
                    <span>Creator Affiliate Cut ({affiliatePercent}%)</span>
                    <span className="font-medium tabular-nums">-{formatMoney(outputs.affiliateFee, sym)}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/90">
                    <span>Landed Costs (COGS + FBT)</span>
                    <span className="font-medium tabular-nums">-{formatMoney(cogs + shippingCost, sym)}</span>
                  </div>
                  {adSpendCpa > 0 && (
                    <div className="flex items-center justify-between text-white/90">
                      <span>Ad Spend (Spark / GMV Max)</span>
                      <span className="font-medium tabular-nums">-{formatMoney(adSpendCpa, sym)}</span>
                    </div>
                  )}
                  {ttUsOutputs.expectedRefundAdminDrag > 0 && (
                    <div className="flex items-center justify-between text-white/90">
                      <span>Refund Admin Fee Drag (20% / $5 cap)</span>
                      <span className="font-medium tabular-nums">-{formatMoney(ttUsOutputs.expectedRefundAdminDrag, sym)}</span>
                    </div>
                  )}
                  {outputs.refundDragCost > 0 && (
                    <div className="flex items-center justify-between text-white/80">
                      <span>Refund Revenue Reserve ({refundRatePercent}%)</span>
                      <span className="font-medium tabular-nums">-{formatMoney(outputs.refundDragCost, sym)}</span>
                    </div>
                  )}
                </div>
                {includeRefundAdminFee && outputs.referralFee > 0 && (
                  <div className="mt-3 px-3 py-2 rounded-[10px] bg-white/10 text-[11.5px] text-white/90 flex items-center justify-between gap-2">
                    <span>If returned post-ship, TikTok keeps 20% ref admin:</span>
                    <strong className="font-mono tabular-nums text-[#56D39A]">
                      {formatMoney(ttUsOutputs.refundAdminFeePerReturnedUnit, sym)}/unit{ttUsOutputs.refundAdminCapApplied ? ' (capped)' : ''}
                    </strong>
                  </div>
                )}

                {/* Distribution Progress Bar */}
                <div className="mt-5">
                  <div className="text-[11px] text-white/80 mb-1.5 flex items-center justify-between">
                    <span>Revenue Distribution Breakdown</span>
                    <span>100% Gross</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/20 overflow-hidden flex">
                    <div
                      className="bg-white/90 h-full"
                      style={{ width: `${Math.min(100, Math.max(0, outputs.breakdown.platformFeesPercent))}%` }}
                      title={`TikTok + Creator Fees: ${outputs.breakdown.platformFeesPercent.toFixed(1)}%`}
                    />
                    <div
                      className="bg-white/50 h-full"
                      style={{ width: `${Math.min(100, Math.max(0, outputs.breakdown.cogsPercent))}%` }}
                      title={`COGS + Fulfillment: ${outputs.breakdown.cogsPercent.toFixed(1)}%`}
                    />
                    <div
                      className="bg-white/30 h-full"
                      style={{ width: `${Math.min(100, Math.max(0, outputs.breakdown.adSpendPercent))}%` }}
                      title={`Ad Spend: ${outputs.breakdown.adSpendPercent.toFixed(1)}%`}
                    />
                    <div
                      className="bg-[#56D39A] h-full"
                      style={{ width: `${Math.min(100, Math.max(0, outputs.breakdown.netProfitPercent))}%` }}
                      title={`Net Profit: ${outputs.breakdown.netProfitPercent.toFixed(1)}%`}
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
        <section aria-label="TikTok Shop Deep Analysis">
          <div className="bg-white rounded-[20px] p-5 sm:p-7 border border-[#EAE7F5] shadow-xs">
            {/* Tabs Header */}
            <div className="flex items-center gap-2 border-b border-[#EAE7F5] pb-3 overflow-x-auto">
              {[
                { id: 'waterfall' as const, label: 'Unit Economics Waterfall' },
                { id: 'sensitivity' as const, label: 'ROAS & CPA Sensitivity Matrix' },
                { id: 'volume' as const, label: 'Monthly Volume & Payout Projection' },
                { id: 'schedule' as const, label: '2026 Official Fee Schedule' },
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

            {/* Tab 1: Unit Economics Waterfall */}
            {activeTab === 'waterfall' && (
              <div className="mt-6 space-y-4">
                <div className="text-[13px] text-[#5E5B70]">
                  Step-by-step mathematical reconciliation from gross customer price to your bank deposit:
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold text-[11.5px] uppercase">
                        <th className="py-2.5 pr-4">Step</th>
                        <th className="py-2.5 px-4">Line Item</th>
                        <th className="py-2.5 px-4">Formula / Source</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                        <th className="py-2.5 pl-4 text-right">% of Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7F5] font-medium text-[#110E1B]">
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">1</td>
                        <td className="py-3 px-4 font-bold">Gross Selling Price</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Customer Listing Price</td>
                        <td className="py-3 px-4 text-right font-bold">{formatCurrency(outputs.grossRevenue, sym)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">100.0%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">2</td>
                        <td className="py-3 px-4 text-rose-600">TikTok Referral Fee</td>
                        <td className="py-3 px-4 text-[#5E5B70]">{referralFeePercent}% of (Item + Buyer Ship){ttUsOutputs.highValueTierApplied ? ` + 2.9% > ${sym}${highValueThreshold}` : ''}</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(outputs.referralFee, sym)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (outputs.referralFee / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">3</td>
                        <td className="py-3 px-4 text-rose-600">Creator Affiliate Commission</td>
                        <td className="py-3 px-4 text-[#5E5B70]">{affiliatePercent}% of net item price ({formatCurrency(ttUsOutputs.netItemPrice, sym)})</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(outputs.affiliateFee, sym)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (outputs.affiliateFee / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                      </tr>
                      {ttUsOutputs.expectedRefundAdminDrag > 0 && (
                        <tr>
                          <td className="py-3 pr-4 text-[#5E5B70]">3b</td>
                          <td className="py-3 px-4 text-rose-600">US Refund Admin Reserve</td>
                          <td className="py-3 px-4 text-[#5E5B70]">20% of referral fee (max $5.00/SKU) × {refundRatePercent}% returns</td>
                          <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(ttUsOutputs.expectedRefundAdminDrag, sym)}</td>
                          <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (ttUsOutputs.expectedRefundAdminDrag / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">4</td>
                        <td className="py-3 px-4 text-rose-600">Item Acquisition COGS</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Manufacturing or wholesale product cost</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(cogs, sym)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (cogs / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#5E5B70]">5</td>
                        <td className="py-3 px-4 text-rose-600">Fulfillment / FBT Shipping</td>
                        <td className="py-3 px-4 text-[#5E5B70]">FBT logistics or postage label</td>
                        <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(shippingCost, sym)}</td>
                        <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (shippingCost / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                      </tr>
                      {outputs.refundDragCost > 0 && (
                        <tr>
                          <td className="py-3 pr-4 text-[#5E5B70]">5b</td>
                          <td className="py-3 px-4 text-rose-600">Return Revenue Drag ({refundRatePercent}%)</td>
                          <td className="py-3 px-4 text-[#5E5B70]">Unsalvageable return allowance on gross sales</td>
                          <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(outputs.refundDragCost, sym)}</td>
                          <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (outputs.refundDragCost / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                        </tr>
                      )}
                      <tr className="bg-[#F9F9FB] font-bold">
                        <td className="py-3 pr-4 text-[#6929EC]">★</td>
                        <td className="py-3 px-4 text-[#6929EC]">Gross Profit Before Ads (Max CPA)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">Revenue minus All Fees &amp; Landed Costs</td>
                        <td className="py-3 px-4 text-right text-[#6929EC]">{formatCurrency(outputs.grossProfitBeforeAds, sym)}</td>
                        <td className="py-3 pl-4 text-right text-[#6929EC]">{outputs.grossRevenue > 0 ? (outputs.grossProfitBeforeAds / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                      </tr>
                      {adSpendCpa > 0 && (
                        <tr>
                          <td className="py-3 pr-4 text-[#5E5B70]">6</td>
                          <td className="py-3 px-4 text-rose-600">Paid Ad Spend (CPA)</td>
                          <td className="py-3 px-4 text-[#5E5B70]">Spark Ads or GMV Max target CPA</td>
                          <td className="py-3 px-4 text-right text-rose-600">-{formatCurrency(adSpendCpa, sym)}</td>
                          <td className="py-3 pl-4 text-right text-[#5E5B70]">{outputs.grossRevenue > 0 ? (adSpendCpa / outputs.grossRevenue * 100).toFixed(1) : '0.0'}%</td>
                        </tr>
                      )}
                      <tr className="border-t-2 border-[#110E1B] bg-[#F4F1FF] font-extrabold text-[#110E1B]">
                        <td className="py-3.5 pr-4 text-[#6929EC]">✓</td>
                        <td className="py-3.5 px-4 text-[#6929EC]">Net Seller Cash Deposit</td>
                        <td className="py-3.5 px-4 text-[#5E5B70]">Final payout into seller bank account</td>
                        <td className="py-3.5 px-4 text-right text-[15px] text-[#6929EC]">
                          {formatCurrency(outputs.netProfit, sym)}
                        </td>
                        <td className="py-3.5 pl-4 text-right text-[#6929EC]">
                          {formatPercent(outputs.netMarginPercent)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Sensitivity Matrix */}
            {activeTab === 'sensitivity' && (
              <div className="mt-6 space-y-4">
                <div className="text-[13px] text-[#5E5B70]">
                  How your TikTok Shop profitability and break-even ROAS fluctuate under varying advertising CPA targets:
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold text-[11.5px] uppercase">
                        <th className="py-2.5 pr-4">Scenario</th>
                        <th className="py-2.5 px-4">Simulated ROAS</th>
                        <th className="py-2.5 px-4">Implied CPA</th>
                        <th className="py-2.5 px-4 text-right">Net Profit</th>
                        <th className="py-2.5 pl-4 text-right">Net Margin %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7F5] font-medium text-[#110E1B]">
                      {sensitivityRows.map((row, i) => (
                        <tr
                          key={i}
                          className={
                            row.status === 'break-even'
                              ? 'bg-[#F9F9FB] font-bold'
                              : row.status === 'loss'
                              ? 'bg-rose-50/50'
                              : ''
                          }
                        >
                          <td className="py-3 pr-4 font-semibold">{row.scenarioName}</td>
                          <td className="py-3 px-4 tabular-nums">{formatMultiplier(row.simulatedRoas)}</td>
                          <td className="py-3 px-4 tabular-nums">{formatCurrency(row.impliedCpa, sym)}</td>
                          <td
                            className={`py-3 px-4 text-right tabular-nums font-bold ${
                              row.netProfit >= 0 ? 'text-[#110E1B]' : 'text-rose-600'
                            }`}
                          >
                            {formatCurrency(row.netProfit, sym)}
                          </td>
                          <td
                            className={`py-3 pl-4 text-right tabular-nums font-bold ${
                              row.netMarginPercent >= 0 ? 'text-[#56D39A]' : 'text-rose-600'
                            }`}
                          >
                            {formatPercent(row.netMarginPercent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Monthly Volume & Payout Projection */}
            {activeTab === 'volume' && (
              <div className="mt-6 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="tt-monthly-slider" className="text-[13px] font-bold text-[#110E1B]">
                      Monthly Order Volume: <span className="text-[#6929EC] tabular-nums">{monthlyOrders.toLocaleString()} units</span>
                    </label>
                    <span className="text-[12px] text-[#5E5B70]">
                      Gross GMV: {formatCurrency(outputs.grossRevenue * monthlyOrders, sym)}
                    </span>
                  </div>
                  <input
                    id="tt-monthly-slider"
                    type="range"
                    min={50}
                    max={5000}
                    step={50}
                    value={monthlyOrders}
                    onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                    className="w-full h-2 bg-[#EAE7F5] rounded-lg appearance-none cursor-pointer accent-[#6929EC]"
                  />
                  <div className="flex justify-between text-[11px] text-[#86829A] mt-1">
                    <span>50 orders/mo (Starter)</span>
                    <span>1,000 orders/mo (Scaling)</span>
                    <span>5,000 orders/mo (Viral Scale)</span>
                  </div>
                </div>

                {/* 4 Monthly KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-[14px] bg-[#F9F9FB] border border-[#EAE7F5]">
                    <div className="text-[11.5px] font-medium text-[#5E5B70]">Gross TikTok GMV</div>
                    <div className="text-[20px] font-bold text-[#110E1B] tabular-nums mt-1">
                      {formatCurrency(outputs.grossRevenue * monthlyOrders, sym)}
                    </div>
                  </div>
                  <div className="p-4 rounded-[14px] bg-[#F9F9FB] border border-[#EAE7F5]">
                    <div className="text-[11.5px] font-medium text-[#5E5B70]">TikTok {referralFeePercent}% Referral</div>
                    <div className="text-[20px] font-bold text-rose-600 tabular-nums mt-1">
                      -{formatCurrency(outputs.referralFee * monthlyOrders, sym)}
                    </div>
                  </div>
                  <div className="p-4 rounded-[14px] bg-[#F9F9FB] border border-[#EAE7F5]">
                    <div className="text-[11.5px] font-medium text-[#5E5B70]">Creator Affiliate Payout</div>
                    <div className="text-[20px] font-bold text-rose-600 tabular-nums mt-1">
                      -{formatCurrency(outputs.affiliateFee * monthlyOrders, sym)}
                    </div>
                  </div>
                  <div className="p-4 rounded-[14px] bg-[#F4F1FF] border border-[#6929EC]/30">
                    <div className="text-[11.5px] font-bold text-[#6929EC]">Monthly Net Profit</div>
                    <div className="text-[20px] font-extrabold text-[#6929EC] tabular-nums mt-1">
                      {formatCurrency(outputs.netProfit * monthlyOrders, sym)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: 2026 Official Fee Schedule */}
            {activeTab === 'schedule' && (
              <div className="mt-6 space-y-4">
                <div className="text-[13px] text-[#5E5B70]">
                  Official 2026 TikTok Shop US fee schedule policies and settlement guidelines:
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold text-[11.5px] uppercase">
                        <th className="py-2.5 pr-4">Fee Component</th>
                        <th className="py-2.5 px-4">2026 Rate</th>
                        <th className="py-2.5 px-4">Application &amp; Scope</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7F5] font-medium text-[#110E1B]">
                      <tr>
                        <td className="py-3 pr-4 font-bold">Standard US Referral Commission</td>
                        <td className="py-3 px-4 font-semibold text-[#6929EC]">6.0% flat</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Standard US Seller Center baseline (effective Apr 2024–2026) applied to item price minus seller discount plus buyer shipping &amp; platform discounts.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Jewelry &amp; Pre-Owned Tier</td>
                        <td className="py-3 px-4 font-semibold text-[#6929EC]">5.0% (2.9% high-value excess)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Select jewelry &amp; pre-owned goods; high-value luxury categories drop to 2.9% on the price portion above the category threshold.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">New Seller 30-Day Promo</td>
                        <td className="py-3 px-4 font-semibold text-[#56D39A]">3.0%</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Introductory US merchant onboarding window before transitioning to the standard 6.0% schedule.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Refund Administration Fee</td>
                        <td className="py-3 px-4 font-semibold text-rose-600">20% of referral ($5.00/SKU cap)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Retained on post-shipment refunds/returns. Pre-shipment cancellations and creator samples are exempt.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Payment Processing Fee</td>
                        <td className="py-3 px-4 font-semibold text-[#56D39A]">0.0% (Included)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Unlike Etsy or Shopify Payments, credit card processing is 100% bundled inside TikTok&apos;s 6.0% referral cut.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Creator Affiliate Commission</td>
                        <td className="py-3 px-4 font-semibold text-[#110E1B]">1% to 80% (Typically 10%–20%)</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Calculated on net item price (excluding customer shipping &amp; tax) and clawed back when orders return.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-bold">Fulfilled by TikTok (FBT US)</td>
                        <td className="py-3 px-4 font-semibold text-[#110E1B]">$1.75 – $21.50+ / unit</td>
                        <td className="py-3 px-4 text-[#5E5B70]">
                          Weight/dimension fulfillment tiers with 30–60 day promotional free storage before daily cubic storage fees apply.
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
        <BentoSeoSection route={route} showRelatedLinks={false} />

        {/* Sibling Instruments Rail */}
        <RecommendedToolsRail currentSlug={route.slug} />
      </div>

      {/* Receipt Canvas Modal */}
      <ReceiptCanvasModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        inputs={calcInputs}
        outputs={outputs}
        platformName={`TikTok Shop US (${TIKTOK_US_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'})`}
        currencySymbol={currencySymbol}
        toolTitle="TikTok Shop US Fee & Profit Audit"
      />
    </ToolPageTemplate>
  );
};
