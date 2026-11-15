import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  ETSY_REGION_SCHEDULES,
  EtsyRegionCode,
  EtsyOffsiteAdsTier,
  EtsyFeeInputs,
  calculateEtsyFeeMetrics,
  solveEtsyPriceForTargetProfit,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  Store,
  Receipt,
  Truck,
  ShieldAlert,
  Scale,
  Hammer,
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Share2,
  RotateCcw,
  Layers,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Globe,
  Package,
} from 'lucide-react';

interface EtsyFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface EtsyPreset {
  id: string;
  label: string;
  region: EtsyRegionCode;
  itemPrice: number;
  shippingCharged: number;
  giftWrapCharged: number;
  discountPercent: number;
  quantity: number;
  isDigitalItem: boolean;
  unitMaterialCost: number;
  laborMinutesPerUnit: number;
  hourlyLaborRate: number;
  sellerShippingCost: number;
  offsiteAdsTier: EtsyOffsiteAdsTier;
  etsyAdsSpendPerOrder: number;
}

const ETSY_PRESETS: EtsyPreset[] = [
  {
    id: 'handmade-jewelry',
    label: 'Handmade Jewelry ($45 + $5 Ship)',
    region: 'US',
    itemPrice: 45.0,
    shippingCharged: 5.0,
    giftWrapCharged: 0,
    discountPercent: 0,
    quantity: 1,
    isDigitalItem: false,
    unitMaterialCost: 12.0,
    laborMinutesPerUnit: 20,
    hourlyLaborRate: 0,
    sellerShippingCost: 4.5,
    offsiteAdsTier: 'none',
    etsyAdsSpendPerOrder: 0,
  },
  {
    id: 'pod-apparel',
    label: 'Print-on-Demand Tee ($28 + $4.99)',
    region: 'US',
    itemPrice: 28.0,
    shippingCharged: 4.99,
    giftWrapCharged: 0,
    discountPercent: 0,
    quantity: 1,
    isDigitalItem: false,
    unitMaterialCost: 11.5,
    laborMinutesPerUnit: 0,
    hourlyLaborRate: 0,
    sellerShippingCost: 4.75,
    offsiteAdsTier: 'none',
    etsyAdsSpendPerOrder: 2.5,
  },
  {
    id: 'digital-download',
    label: 'Digital Planner / SVG ($8.50)',
    region: 'US',
    itemPrice: 8.5,
    shippingCharged: 0,
    giftWrapCharged: 0,
    discountPercent: 0,
    quantity: 1,
    isDigitalItem: true,
    unitMaterialCost: 0,
    laborMinutesPerUnit: 0,
    hourlyLaborRate: 0,
    sellerShippingCost: 0,
    offsiteAdsTier: 'none',
    etsyAdsSpendPerOrder: 0,
  },
  {
    id: 'high-ticket-vintage',
    label: 'High-Ticket Vintage ($950 Offsite Cap)',
    region: 'US',
    itemPrice: 950.0,
    shippingCharged: 65.0,
    giftWrapCharged: 0,
    discountPercent: 0,
    quantity: 1,
    isDigitalItem: false,
    unitMaterialCost: 340.0,
    laborMinutesPerUnit: 0,
    hourlyLaborRate: 0,
    sellerShippingCost: 58.0,
    offsiteAdsTier: 'mandatory_12',
    etsyAdsSpendPerOrder: 0,
  },
];

const REGION_CODES: EtsyRegionCode[] = ['US', 'UK', 'CA', 'EU', 'AU'];

export const EtsyFeeCalculatorPage: React.FC<EtsyFeeCalculatorPageProps> = ({ route }) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const readParamNumber = (key: string, fallback: number): number => {
    if (!initialParams || !initialParams.has(key)) return fallback;
    const n = parseFloat(initialParams.get(key) || '');
    return isNaN(n) || !isFinite(n) || n < 0 ? fallback : n;
  };

  const readParamRegion = (): EtsyRegionCode => {
    const r = (initialParams?.get('region') || 'US').toUpperCase();
    return r === 'UK' || r === 'CA' || r === 'EU' || r === 'AU' ? r : 'US';
  };

  const readParamOffsite = (): EtsyOffsiteAdsTier => {
    const t = initialParams?.get('offsite') || 'none';
    return t === 'mandatory_12' || t === 'optional_15' ? t : 'none';
  };

  const [region, setRegion] = useState<EtsyRegionCode>(readParamRegion);
  const [activePresetId, setActivePresetId] = useState<string>('handmade-jewelry');

  // Core order inputs (matches routesData workedExample by default: $45 + $5 ship = $50 gross, $12 COGS, $4.50 ship cost)
  const [itemPrice, setItemPrice] = useState<number>(() => readParamNumber('price', 45.0));
  const [shippingCharged, setShippingCharged] = useState<number>(() =>
    readParamNumber('ship_charge', 5.0)
  );
  const [giftWrapCharged, setGiftWrapCharged] = useState<number>(() =>
    readParamNumber('gift', 0)
  );
  const [discountPercent, setDiscountPercent] = useState<number>(() =>
    readParamNumber('disc', 0)
  );
  const [quantity, setQuantity] = useState<number>(() =>
    Math.max(1, Math.round(readParamNumber('qty', 1)))
  );
  const [isDigitalItem, setIsDigitalItem] = useState<boolean>(
    () => initialParams?.get('digital') === '1'
  );

  // Maker & fulfillment costs
  const [costMode, setCostMode] = useState<'simple' | 'maker'>(() =>
    readParamNumber('labor_mins', 0) > 0 && readParamNumber('wage', 0) > 0 ? 'maker' : 'simple'
  );
  const [unitMaterialCost, setUnitMaterialCost] = useState<number>(() =>
    readParamNumber('cogs', 12.0)
  );
  const [laborMinutesPerUnit, setLaborMinutesPerUnit] = useState<number>(() =>
    readParamNumber('labor_mins', 20)
  );
  const [hourlyLaborRate, setHourlyLaborRate] = useState<number>(() =>
    readParamNumber('wage', 0)
  );
  const [sellerShippingCost, setSellerShippingCost] = useState<number>(() =>
    readParamNumber('ship_cost', 4.5)
  );

  // Etsy fees, ads, currency
  const [offsiteAdsTier, setOffsiteAdsTier] = useState<EtsyOffsiteAdsTier>(readParamOffsite);
  const [etsyAdsSpendPerOrder, setEtsyAdsSpendPerOrder] = useState<number>(() =>
    readParamNumber('ads', 0)
  );
  const [currencyConversionEnabled, setCurrencyConversionEnabled] = useState<boolean>(
    () => initialParams?.get('fx') === '1'
  );
  const [etsyPlusEnabled, setEtsyPlusEnabled] = useState<boolean>(
    () => initialParams?.get('plus') === '1'
  );

  // Optional custom rate overrides
  const [showCustomRates, setShowCustomRates] = useState<boolean>(false);
  const [useCustomRates, setUseCustomRates] = useState<boolean>(false);
  const [customTransactionFeePct, setCustomTransactionFeePct] = useState<number>(
    ETSY_REGION_SCHEDULES[region].transactionFeePct
  );
  const [customProcessingFeePct, setCustomProcessingFeePct] = useState<number>(
    ETSY_REGION_SCHEDULES[region].processingFeePct
  );
  const [customProcessingFeeFixed, setCustomProcessingFeeFixed] = useState<number>(
    ETSY_REGION_SCHEDULES[region].processingFeeFixed
  );
  const [customRegulatoryFeePct, setCustomRegulatoryFeePct] = useState<number>(
    ETSY_REGION_SCHEDULES[region].regulatoryFeePct
  );

  // Mode, tabs, clipboard state
  const [pricingMode, setPricingMode] = useState<'forward' | 'reverse'>('forward');
  const [targetNetProfit, setTargetNetProfit] = useState<number>(20.0);
  const [reverseApplied, setReverseApplied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'offsite' | 'free-shipping' | 'bundles'>('offsite');
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const { isStuck } = useStickyHudScroll();
  const activeSchedule = ETSY_REGION_SCHEDULES[region];

  const handleSelectRegion = (nextRegion: EtsyRegionCode) => {
    setRegion(nextRegion);
    const sch = ETSY_REGION_SCHEDULES[nextRegion];
    setCustomTransactionFeePct(sch.transactionFeePct);
    setCustomProcessingFeePct(sch.processingFeePct);
    setCustomProcessingFeeFixed(sch.processingFeeFixed);
    setCustomRegulatoryFeePct(sch.regulatoryFeePct);
    trackEvent('etsy_region_changed', { region: nextRegion });
  };

  const feeInputs: EtsyFeeInputs = useMemo(
    () => ({
      itemPrice,
      shippingCharged,
      giftWrapCharged,
      discountPercent,
      quantity,
      isDigitalItem,
      unitMaterialCost,
      laborMinutesPerUnit: costMode === 'maker' ? laborMinutesPerUnit : 0,
      hourlyLaborRate: costMode === 'maker' ? hourlyLaborRate : 0,
      sellerShippingCost,
      offsiteAdsTier,
      etsyAdsSpendPerOrder,
      currencyConversionEnabled,
      etsyPlusEnabled,
      region,
      ...(useCustomRates
        ? {
            customTransactionFeePct,
            customProcessingFeePct,
            customProcessingFeeFixed,
            customRegulatoryFeePct,
          }
        : {}),
    }),
    [
      itemPrice,
      shippingCharged,
      giftWrapCharged,
      discountPercent,
      quantity,
      isDigitalItem,
      unitMaterialCost,
      costMode,
      laborMinutesPerUnit,
      hourlyLaborRate,
      sellerShippingCost,
      offsiteAdsTier,
      etsyAdsSpendPerOrder,
      currencyConversionEnabled,
      etsyPlusEnabled,
      region,
      useCustomRates,
      customTransactionFeePct,
      customProcessingFeePct,
      customProcessingFeeFixed,
      customRegulatoryFeePct,
    ]
  );

  const outputs = useMemo(() => calculateEtsyFeeMetrics(feeInputs), [feeInputs]);
  const sym = outputs.currencySymbol;

  const reverseSolution = useMemo(
    () => solveEtsyPriceForTargetProfit(targetNetProfit, feeInputs),
    [targetNetProfit, feeInputs]
  );

  const multiQuantityRows = useMemo(() => {
    return [1, 2, 3, 5].map((qty) => {
      const m = calculateEtsyFeeMetrics({
        ...feeInputs,
        quantity: qty,
      });
      return {
        qty,
        buyerCheckout: m.grossBuyerCheckout,
        listingFees: m.listingFeeTotal,
        totalFees: m.totalEtsyFees,
        effectiveTakeRate: m.effectiveEtsyTakeRatePct,
        netProfit: m.netProfit,
        profitPerUnit: Math.round((m.netProfit / qty) * 100) / 100,
      };
    });
  }, [feeInputs]);

  useEffect(() => {
    debouncedTrackCalculation('calculator_used', {
      tool_slug: route.slug,
      region,
      offsite_tier: offsiteAdsTier,
    });
  }, [route.slug, region, offsiteAdsTier]);

  const handleApplyPreset = (preset: EtsyPreset) => {
    setActivePresetId(preset.id);
    setRegion(preset.region);
    setItemPrice(preset.itemPrice);
    setShippingCharged(preset.shippingCharged);
    setGiftWrapCharged(preset.giftWrapCharged);
    setDiscountPercent(preset.discountPercent);
    setQuantity(preset.quantity);
    setIsDigitalItem(preset.isDigitalItem);
    setUnitMaterialCost(preset.unitMaterialCost);
    setLaborMinutesPerUnit(preset.laborMinutesPerUnit);
    setHourlyLaborRate(preset.hourlyLaborRate);
    setCostMode(preset.hourlyLaborRate > 0 ? 'maker' : 'simple');
    setSellerShippingCost(preset.sellerShippingCost);
    setOffsiteAdsTier(preset.offsiteAdsTier);
    setEtsyAdsSpendPerOrder(preset.etsyAdsSpendPerOrder);
    setUseCustomRates(false);
    trackEvent('etsy_preset_applied', { preset_id: preset.id });
  };

  const handleReset = () => {
    handleApplyPreset(ETSY_PRESETS[0]);
    setCurrencyConversionEnabled(false);
    setEtsyPlusEnabled(false);
    setPricingMode('forward');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.search = '';
      window.history.replaceState({}, '', url.toString());
    }
  };

  const buildShareUrl = (): string => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    url.searchParams.set('region', region);
    url.searchParams.set('price', itemPrice.toFixed(2));
    url.searchParams.set('ship_charge', shippingCharged.toFixed(2));
    url.searchParams.set('cogs', unitMaterialCost.toFixed(2));
    url.searchParams.set('ship_cost', sellerShippingCost.toFixed(2));
    url.searchParams.set('qty', quantity.toString());
    url.searchParams.set('offsite', offsiteAdsTier);
    if (discountPercent > 0) url.searchParams.set('disc', discountPercent.toString());
    else url.searchParams.delete('disc');
    if (etsyAdsSpendPerOrder > 0) url.searchParams.set('ads', etsyAdsSpendPerOrder.toFixed(2));
    else url.searchParams.delete('ads');
    if (isDigitalItem) url.searchParams.set('digital', '1');
    else url.searchParams.delete('digital');
    if (currencyConversionEnabled) url.searchParams.set('fx', '1');
    else url.searchParams.delete('fx');
    if (etsyPlusEnabled) url.searchParams.set('plus', '1');
    else url.searchParams.delete('plus');
    return url.toString();
  };

  const handleShare = () => {
    const shareUrl = buildShareUrl();
    if (!shareUrl) return;
    window.history.replaceState({}, '', shareUrl);
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('calculator_share', { platform: route.slug });
  };

  const handleCopySummary = () => {
    const lines = [
      `Etsy Seller Fee & Profit Breakdown (${activeSchedule.label})`,
      `- Buyer Checkout Total: ${formatCurrency(outputs.grossBuyerCheckout, sym)} (${quantity}x @ ${formatCurrency(itemPrice, sym)}${!isDigitalItem ? ` + ${formatCurrency(outputs.shippingCharged, sym)} shipping` : ', digital'})`,
      `- Listing Fee: -${formatCurrency(outputs.listingFeeTotal, sym)}`,
      `- Transaction Fee (${outputs.appliedRates.transactionFeePct}%): -${formatCurrency(outputs.transactionFeeTotal, sym)}`,
      `- Etsy Payments (${outputs.appliedRates.processingFeePct}% + ${formatCurrency(outputs.appliedRates.processingFeeFixed, sym)}): -${formatCurrency(outputs.processingFeeTotal, sym)}`,
      outputs.regulatoryFeeTotal > 0
        ? `- Regulatory Operating Fee (${outputs.appliedRates.regulatoryFeePct}%): -${formatCurrency(outputs.regulatoryFeeTotal, sym)}`
        : null,
      outputs.currencyConversionFeeTotal > 0
        ? `- Currency Conversion Fee (2.5%): -${formatCurrency(outputs.currencyConversionFeeTotal, sym)}`
        : null,
      outputs.offsiteAdsFeeTotal > 0
        ? `- Offsite Ads Fee (${outputs.offsiteAdsRatePct}%${outputs.offsiteAdsCapApplied ? ' - capped' : ''}): -${formatCurrency(outputs.offsiteAdsFeeTotal, sym)}`
        : null,
      `- Total Etsy Deductions: -${formatCurrency(outputs.totalEtsyFees, sym)} (${formatPercent(outputs.effectiveEtsyTakeRatePct)} take-rate)`,
      `- Seller Product & Labor Cost: -${formatCurrency(outputs.totalProductAndLaborCost, sym)}`,
      !isDigitalItem ? `- Actual Shipping Label Cost: -${formatCurrency(outputs.sellerShippingCost, sym)}` : null,
      outputs.etsyAdsSpend > 0 ? `- On-Site Etsy Ads Spend: -${formatCurrency(outputs.etsyAdsSpend, sym)}` : null,
      `- Net Profit: ${outputs.netProfit >= 0 ? '+' : ''}${formatCurrency(outputs.netProfit, sym)} (${formatPercent(outputs.netMarginPct)} margin)`,
      `- Minimum Break-Even Listing Price: ${formatCurrency(outputs.breakEvenItemPrice, sym)}`,
      `Calculated with SwiftKitHub: https://swiftkithub.com${route.path}`,
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    trackEvent('etsy_summary_copied', { region });
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Etsy Statement Line Item', 'Amount', 'Notes'],
      ['Region / Currency', activeSchedule.label, sym],
      ['Gross Buyer Checkout Revenue', outputs.grossBuyerCheckout.toFixed(2), `Qty ${quantity}`],
      ['Listing / Auto-Renewal Fee', (-outputs.listingFeeTotal).toFixed(2), `${quantity}x ${sym}${outputs.appliedRates.listingFeePerUnit}`],
      ['Transaction Fee on Item & Gift Wrap', (-outputs.transactionFeeOnItem).toFixed(2), `${outputs.appliedRates.transactionFeePct}%`],
      ['Transaction Fee on Shipping', (-outputs.transactionFeeOnShipping).toFixed(2), `${outputs.appliedRates.transactionFeePct}%`],
      ['Etsy Payments Processing Fee', (-outputs.processingFeeTotal).toFixed(2), `${outputs.appliedRates.processingFeePct}% + ${sym}${outputs.appliedRates.processingFeeFixed}`],
      ['Regulatory Operating Fee', (-outputs.regulatoryFeeTotal).toFixed(2), `${outputs.appliedRates.regulatoryFeePct}%`],
      ['Currency Conversion Fee', (-outputs.currencyConversionFeeTotal).toFixed(2), `${outputs.appliedRates.currencyConversionPct}%`],
      ['Offsite Ads Fee', (-outputs.offsiteAdsFeeTotal).toFixed(2), `${outputs.offsiteAdsRatePct}%${outputs.offsiteAdsCapApplied ? ' (Capped)' : ''}`],
      ['Total Etsy Fees', (-outputs.totalEtsyFees).toFixed(2), `${outputs.effectiveEtsyTakeRatePct.toFixed(2)}% take-rate`],
      ['Materials / COGS', (-outputs.totalMaterialCost).toFixed(2), ''],
      ['Maker Labor Cost', (-outputs.totalLaborCost).toFixed(2), `${laborMinutesPerUnit} min @ ${sym}${hourlyLaborRate}/hr`],
      ['Actual Postage & Mailer Cost', (-outputs.sellerShippingCost).toFixed(2), ''],
      ['On-Site Etsy Ads Spend', (-outputs.etsyAdsSpend).toFixed(2), ''],
      ['Net Seller Profit', outputs.netProfit.toFixed(2), `${outputs.netMarginPct.toFixed(2)}% net margin`],
      ['Break-Even Item Price', outputs.breakEvenItemPrice.toFixed(2), 'Minimum listing price for zero loss'],
    ];

    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `etsy-profit-statement-${region.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleApplyReversePrice = () => {
    if (!reverseSolution.isAchievable || reverseSolution.requiredItemPrice <= 0) return;
    setItemPrice(reverseSolution.requiredItemPrice);
    setReverseApplied(true);
    setTimeout(() => setReverseApplied(false), 1800);
  };

  const isProfitable = outputs.netProfit > 0.05;
  const isLoss = outputs.netProfit < -0.05;

  // 1. Top Region & Scenario Preset Strip
  const presetRow = (
    <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-stone-200/80">
      {/* Seller Country / Etsy Payments Schedule */}
      <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Seller country Etsy Payments schedule">
        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 mr-1">
          <Globe className="w-3.5 h-3.5 text-stone-500" />
          <span>Shop Region:</span>
        </span>
        {REGION_CODES.map((code) => {
          const sch = ETSY_REGION_SCHEDULES[code];
          const isSelected = region === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => handleSelectRegion(code)}
              className={`px-2.5 py-1.5 rounded-md font-mono text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                isSelected
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500 hover:bg-stone-50'
              }`}
            >
              {sch.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Quick Etsy Listing Presets */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 shrink-0 mr-1 hidden sm:inline">
          Presets:
        </span>
        {ETSY_PRESETS.map((p) => {
          const isActive = activePresetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 motion-reduce:transition-none cursor-pointer shrink-0 border ${
                isActive
                  ? 'bg-amber-50 text-amber-950 border-amber-400 font-semibold'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400 hover:bg-stone-50'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  // 2. Left Inputs Panel
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-5 rounded-xl bg-white border border-stone-200/90 shadow-xs flex flex-col justify-between text-left gap-4">
      <div className="space-y-4">
        {/* Forward vs Reverse Mode Switch */}
        <div className="p-1 rounded-lg bg-stone-100 border border-stone-200/80 grid grid-cols-2 gap-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setPricingMode('forward')}
            className={`py-1.5 px-2.5 rounded-md text-center transition-colors duration-150 motion-reduce:transition-none cursor-pointer ${
              pricingMode === 'forward'
                ? 'bg-white text-stone-900 font-semibold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Calculate Profit
          </button>
          <button
            type="button"
            onClick={() => setPricingMode('reverse')}
            className={`py-1.5 px-2.5 rounded-md text-center transition-colors duration-150 motion-reduce:transition-none cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              pricingMode === 'reverse'
                ? 'bg-stone-900 text-white font-semibold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Price for Target Profit</span>
          </button>
        </div>

        {/* Reverse Target Profit Helper Box */}
        {pricingMode === 'reverse' && (
          <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-300/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-950">
                Reverse Pricing Solver
              </span>
              <span className="text-[11px] font-mono text-amber-800">
                Includes {outputs.appliedRates.transactionFeePct}% Tx + {outputs.appliedRates.processingFeePct}% Pay
              </span>
            </div>

            <NumberField
              id="etsy-target-net-profit"
              label="Desired Net Profit After All Etsy Fees"
              value={targetNetProfit}
              onChange={(val) => setTargetNetProfit(Math.max(0, val))}
              prefix={sym}
              step={1}
              min={0}
            />

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-amber-900 font-medium">Targets:</span>
              {[5, 10, 15, 20, 25, 40].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setTargetNetProfit(amt)}
                  className={`px-2 py-1 rounded-md font-mono text-[11px] font-semibold border cursor-pointer transition-colors duration-150 ${
                    targetNetProfit === amt
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-800 border-amber-300 hover:bg-amber-100/60'
                  }`}
                >
                  {sym}
                  {amt}
                </button>
              ))}
            </div>

            {reverseSolution.isAchievable ? (
              <div className="p-3 rounded-md bg-white border border-amber-300 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">
                    Required Listing Price (Per Unit)
                  </div>
                  <div className="font-mono text-xl font-bold text-stone-900 tabular-nums mt-0.5">
                    {formatCurrency(reverseSolution.requiredItemPrice, sym)}
                  </div>
                  <div className="text-[11px] text-stone-600 mt-0.5">
                    Yields {formatPercent(reverseSolution.resultingMetrics.netMarginPct)} net margin after{' '}
                    {formatCurrency(reverseSolution.resultingMetrics.totalEtsyFees, sym)} Etsy fees
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApplyReversePrice}
                  className="px-3 py-2 rounded-md bg-stone-900 hover:bg-stone-800 text-white font-mono text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                >
                  {reverseApplied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : null}
                  <span>{reverseApplied ? 'Applied' : 'Apply Price'}</span>
                </button>
              </div>
            ) : (
              <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                Target profit cannot be reached under current discount or fee settings.
              </div>
            )}
          </div>
        )}

        {/* Section A: Customer Checkout Revenue */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1.5 border-b border-stone-100">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-stone-500" />
              <span>1. Listing Price &amp; Checkout Revenue</span>
            </span>
            <span className="font-mono text-[11px] text-stone-500 tabular-nums">
              Gross: {formatCurrency(outputs.grossBuyerCheckout, sym)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NumberField
              id="etsy-item-price"
              label="Item Listing Price (Per Unit)"
              value={itemPrice}
              onChange={(v) => setItemPrice(Math.max(0, v))}
              prefix={sym}
              step={1}
              min={0}
              helpText="Retail price before any shop discount"
            />

            <NumberField
              id="etsy-shipping-charged"
              label="Shipping Charged to Buyer"
              value={isDigitalItem ? 0 : shippingCharged}
              onChange={(v) => {
                if (!isDigitalItem) setShippingCharged(Math.max(0, v));
              }}
              prefix={sym}
              step={0.5}
              min={0}
              helpText={
                isDigitalItem
                  ? 'Disabled for digital downloads'
                  : 'Etsy charges 6.5% transaction fee on shipping too'
              }
            />

            <div>
              <NumberField
                id="etsy-discount-pct"
                label="Shop Sale / Coupon Discount"
                value={discountPercent}
                onChange={(v) => setDiscountPercent(Math.min(90, Math.max(0, v)))}
                suffix="%"
                step={5}
                min={0}
                max={90}
              />
              <div className="flex items-center gap-1 mt-1.5">
                {[0, 10, 15, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDiscountPercent(pct)}
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] border cursor-pointer transition-colors ${
                      discountPercent === pct
                        ? 'bg-stone-900 text-white border-stone-900 font-semibold'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              id="etsy-quantity"
              label="Units Sold in Order"
              value={quantity}
              onChange={(v) => setQuantity(Math.max(1, Math.round(v || 1)))}
              step={1}
              min={1}
              max={1000}
              helpText={
                quantity > 1
                  ? `${quantity}x ${sym}${outputs.appliedRates.listingFeePerUnit.toFixed(2)} auto-renewal listing fee`
                  : 'Single-unit checkout'
              }
            />
          </div>
        </div>

        {/* Section B: Product, Maker Labor & Fulfillment Cost */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between pb-1.5 border-b border-stone-100">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
              <Hammer className="w-3.5 h-3.5 text-stone-500" />
              <span>2. Materials, Labor &amp; Postage Cost</span>
            </span>

            <div className="inline-flex rounded-md bg-stone-100 p-0.5 border border-stone-200 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setCostMode('simple')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  costMode === 'simple'
                    ? 'bg-white text-stone-900 font-semibold shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Simple COGS
              </button>
              <button
                type="button"
                onClick={() => setCostMode('maker')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  costMode === 'maker'
                    ? 'bg-white text-stone-900 font-semibold shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Maker + Labor
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NumberField
              id="etsy-material-cogs"
              label={costMode === 'maker' ? 'Supplies & Packaging / Unit' : 'Item Cost / COGS (Per Unit)'}
              value={unitMaterialCost}
              onChange={(v) => setUnitMaterialCost(Math.max(0, v))}
              prefix={sym}
              step={0.5}
              min={0}
              helpText="Materials, blank cost, box & insert"
            />

            <NumberField
              id="etsy-seller-shipping"
              label="Actual Postage & Label Cost"
              value={isDigitalItem ? 0 : sellerShippingCost}
              onChange={(v) => {
                if (!isDigitalItem) setSellerShippingCost(Math.max(0, v));
              }}
              prefix={sym}
              step={0.5}
              min={0}
              helpText={isDigitalItem ? '$0 for digital files' : 'Real carrier postage you pay'}
            />

            {costMode === 'maker' && (
              <>
                <NumberField
                  id="etsy-labor-mins"
                  label="Maker Time (Minutes / Unit)"
                  value={laborMinutesPerUnit}
                  onChange={(v) => setLaborMinutesPerUnit(Math.max(0, v))}
                  suffix="min"
                  step={5}
                  min={0}
                  max={6000}
                />
                <NumberField
                  id="etsy-labor-wage"
                  label="Hourly Maker Wage"
                  value={hourlyLaborRate}
                  onChange={(v) => setHourlyLaborRate(Math.max(0, v))}
                  prefix={sym}
                  suffix="/hr"
                  step={1}
                  min={0}
                  helpText={`Labor/unit: ${formatCurrency(outputs.unitLaborCost, sym)}`}
                />
              </>
            )}
          </div>
        </div>

        {/* Section C: Etsy Offsite Ads, On-Site Ads & Fee Toggles */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between pb-1.5 border-b border-stone-100">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-stone-500" />
              <span>3. Offsite Ads &amp; Fee Conditions</span>
            </span>
          </div>

          {/* Offsite Ads Segmented Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.07em] text-stone-600">
                Offsite Ads Attribution (Capped at {formatCurrency(activeSchedule.offsiteCapLocal, sym)})
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Etsy Offsite Ads fee tier">
              {[
                { id: 'none' as EtsyOffsiteAdsTier, title: 'None (0%)', sub: 'Organic / Direct' },
                { id: 'mandatory_12' as EtsyOffsiteAdsTier, title: '12% Fee', sub: 'Shops >$10k/yr' },
                { id: 'optional_15' as EtsyOffsiteAdsTier, title: '15% Fee', sub: 'Shops <$10k/yr' },
              ].map((opt) => {
                const selected = offsiteAdsTier === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOffsiteAdsTier(opt.id)}
                    className={`p-2 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                      selected
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold">{opt.title}</div>
                    <div className={`text-[10px] mt-0.5 ${selected ? 'text-stone-300' : 'text-stone-500'}`}>
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            <NumberField
              id="etsy-onsite-ads"
              label="On-Site Etsy Ads Spend / Order"
              value={etsyAdsSpendPerOrder}
              onChange={(v) => setEtsyAdsSpendPerOrder(Math.max(0, v))}
              prefix={sym}
              step={0.5}
              min={0}
              helpText="Optional Etsy search ad spend per sale"
            />

            <NumberField
              id="etsy-gift-wrap"
              label="Gift Wrap Charged to Buyer"
              value={isDigitalItem ? 0 : giftWrapCharged}
              onChange={(v) => {
                if (!isDigitalItem) setGiftWrapCharged(Math.max(0, v));
              }}
              prefix={sym}
              step={0.5}
              min={0}
              helpText="6.5% transaction fee applies to gift wrap"
            />
          </div>

          {/* Condition Checkboxes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-50 cursor-pointer text-xs text-stone-800">
              <input
                type="checkbox"
                checked={isDigitalItem}
                onChange={(e) => setIsDigitalItem(e.target.checked)}
                className="rounded border-stone-400 text-stone-900 focus:ring-stone-700"
              />
              <span className="font-medium leading-tight">Digital Download</span>
            </label>

            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-50 cursor-pointer text-xs text-stone-800">
              <input
                type="checkbox"
                checked={currencyConversionEnabled}
                onChange={(e) => setCurrencyConversionEnabled(e.target.checked)}
                className="rounded border-stone-400 text-stone-900 focus:ring-stone-700"
              />
              <span className="font-medium leading-tight">+2.5% FX Convert</span>
            </label>

            <label className="flex items-center gap-2 p-2 rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-50 cursor-pointer text-xs text-stone-800">
              <input
                type="checkbox"
                checked={etsyPlusEnabled}
                onChange={(e) => setEtsyPlusEnabled(e.target.checked)}
                className="rounded border-stone-400 text-stone-900 focus:ring-stone-700"
              />
              <span className="font-medium leading-tight">Etsy Plus Credits</span>
            </label>
          </div>

          {/* Collapsible Custom Rate Overrides */}
          <div className="pt-2 border-t border-stone-200/70">
            <button
              type="button"
              onClick={() => setShowCustomRates(!showCustomRates)}
              className="w-full flex items-center justify-between text-xs font-mono font-semibold text-stone-600 hover:text-stone-900 cursor-pointer py-1"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Custom Payment / Regulatory Rate Overrides</span>
              </span>
              {showCustomRates ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showCustomRates && (
              <div className="mt-2.5 p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
                <label className="flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCustomRates}
                    onChange={(e) => setUseCustomRates(e.target.checked)}
                    className="rounded border-stone-400 text-stone-900"
                  />
                  <span>Override default {activeSchedule.code} fee percentages below</span>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <NumberField
                    id="etsy-custom-tx"
                    label="Transaction Fee %"
                    value={customTransactionFeePct}
                    onChange={(v) => {
                      setUseCustomRates(true);
                      setCustomTransactionFeePct(Math.max(0, v));
                    }}
                    suffix="%"
                    step={0.1}
                    min={0}
                    max={50}
                  />
                  <NumberField
                    id="etsy-custom-proc-pct"
                    label="Processing Rate %"
                    value={customProcessingFeePct}
                    onChange={(v) => {
                      setUseCustomRates(true);
                      setCustomProcessingFeePct(Math.max(0, v));
                    }}
                    suffix="%"
                    step={0.1}
                    min={0}
                    max={50}
                  />
                  <NumberField
                    id="etsy-custom-proc-fixed"
                    label="Processing Fixed Fee"
                    value={customProcessingFeeFixed}
                    onChange={(v) => {
                      setUseCustomRates(true);
                      setCustomProcessingFeeFixed(Math.max(0, v));
                    }}
                    prefix={sym}
                    step={0.05}
                    min={0}
                  />
                  <NumberField
                    id="etsy-custom-reg"
                    label="Regulatory Fee %"
                    value={customRegulatoryFeePct}
                    onChange={(v) => {
                      setUseCustomRates(true);
                      setCustomRegulatoryFeePct(Math.max(0, v));
                    }}
                    suffix="%"
                    step={0.05}
                    min={0}
                    max={20}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="pt-2.5 border-t border-stone-200/80 flex items-center justify-between text-[11px] font-mono text-stone-500">
        <span>{activeSchedule.label}</span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 font-semibold text-stone-700 hover:text-stone-950 underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset defaults</span>
        </button>
      </div>
    </div>
  );

  // 3. Right Results Panel & Payment Account Statement
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-5 rounded-xl bg-white border border-stone-200/90 shadow-xs flex flex-col justify-between text-left gap-4">
      <div className="space-y-4">
        {/* Primary Profit Readout */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Net Seller Take-Home Profit
            </span>
            <span
              role="status"
              className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold border ${
                isProfitable
                  ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
                  : isLoss
                  ? 'bg-rose-50 text-[#B91C1C] border-rose-200'
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
            >
              {isProfitable ? 'Profitable Order' : isLoss ? 'Net Loss Per Order' : 'Break-Even'}
            </span>
          </div>

          <div
            className={`font-mono font-extrabold text-[40px] sm:text-[50px] leading-[1.0] tracking-[-0.03em] tabular-nums ${
              isProfitable
                ? 'text-[#15803D]'
                : isLoss
                ? 'text-[#B91C1C]'
                : 'text-amber-700'
            }`}
          >
            {outputs.netProfit >= 0 ? '+' : ''}
            {formatCurrency(outputs.netProfit, sym)}
          </div>

          <div className="mt-2 font-mono text-xs text-stone-600 flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
            <span>
              <strong className="text-stone-900">{formatPercent(outputs.netMarginPct)}</strong> Net Margin
            </span>
            <span aria-hidden="true" className="text-stone-300">|</span>
            <span>
              <strong className="text-stone-900">{formatPercent(outputs.returnOnCostPct)}</strong> Return on Cost
            </span>
            <span aria-hidden="true" className="text-stone-300">|</span>
            <span>
              Break-Even Price: <strong className="text-stone-900">{formatCurrency(outputs.breakEvenItemPrice, sym)}</strong>
            </span>
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <KpiTile
            label="Total Etsy Fees"
            value={formatCurrency(outputs.totalEtsyFees, sym)}
            subnote={`${formatPercent(outputs.effectiveEtsyTakeRatePct)} effective cut`}
            formula="Listing + 6.5% Tx + Processing + Offsite"
            tooltipText="Combined marketplace and payment deductions withheld by Etsy."
            theme={outputs.effectiveEtsyTakeRatePct > 20 ? 'amber' : undefined}
          />
          <KpiTile
            label="Buyer Total"
            value={formatCurrency(outputs.grossBuyerCheckout, sym)}
            subnote={outputs.discountAmount > 0 ? `After -${formatCurrency(outputs.discountAmount, sym)} sale` : `${quantity} unit(s)`}
            formula="(Item Price × Qty − Discount) + Shipping"
            tooltipText="Total payment collected from the buyer before Etsy deducts fees."
          />
          <KpiTile
            label="Pre-Ad Margin"
            value={formatCurrency(outputs.profitBeforeAds, sym)}
            subnote={outputs.breakEvenRoas ? `BE ROAS ${outputs.breakEvenRoas.toFixed(2)}x` : 'No ad headroom'}
            formula="Checkout − Etsy Fees − COGS − Postage"
            tooltipText="Maximum Etsy Ads spend per order before the order loses money."
            theme={outputs.profitBeforeAds > 0 ? 'emerald' : 'rose'}
          />
          <KpiTile
            label="Break-Even Price"
            value={formatCurrency(outputs.breakEvenItemPrice, sym)}
            subnote="Min unit list price"
            formula="Lowest unit price where Net Profit >= $0"
            tooltipText="Lowest listing price per unit before discount that avoids losing money."
          />
        </div>

        {/* Line-by-Line Etsy Payment Account Statement */}
        <div className="rounded-xl border border-stone-200/90 bg-stone-50/50 p-3.5 sm:p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200 font-mono text-[11px] font-bold uppercase tracking-wider text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-stone-500" />
              <span>Etsy Payment Account Breakdown</span>
            </span>
            <span>{activeSchedule.code}</span>
          </div>

          <div className="flex justify-between items-center text-stone-800">
            <span>
              Item Subtotal ({quantity} × {formatCurrency(itemPrice, sym)})
            </span>
            <span className="font-mono font-semibold tabular-nums text-stone-900">
              +{formatCurrency(outputs.grossItemSubtotal, sym)}
            </span>
          </div>

          {outputs.discountAmount > 0 && (
            <div className="flex justify-between items-center text-stone-600">
              <span>Shop Sale Discount ({discountPercent}%)</span>
              <span className="font-mono tabular-nums text-[#B91C1C]">
                -{formatCurrency(outputs.discountAmount, sym)}
              </span>
            </div>
          )}

          {outputs.shippingCharged > 0 && (
            <div className="flex justify-between items-center text-stone-700">
              <span>Shipping Paid by Buyer</span>
              <span className="font-mono font-medium tabular-nums text-stone-900">
                +{formatCurrency(outputs.shippingCharged, sym)}
              </span>
            </div>
          )}

          {outputs.giftWrapCharged > 0 && (
            <div className="flex justify-between items-center text-stone-700">
              <span>Gift Wrap Paid by Buyer</span>
              <span className="font-mono font-medium tabular-nums text-stone-900">
                +{formatCurrency(outputs.giftWrapCharged, sym)}
              </span>
            </div>
          )}

          <div className="pt-1.5 border-t border-stone-200/70 space-y-1.5">
            <div className="flex justify-between items-center text-stone-700">
              <span>
                Listing Fee ({quantity} × {formatCurrency(outputs.appliedRates.listingFeePerUnit, sym)}
                {etsyPlusEnabled ? ' Etsy Plus' : ''})
              </span>
              <span className="font-mono tabular-nums text-[#B91C1C]">
                -{formatCurrency(outputs.listingFeeTotal, sym)}
              </span>
            </div>

            <div className="flex justify-between items-center text-stone-700">
              <span>Transaction Fee on Item ({outputs.appliedRates.transactionFeePct}%)</span>
              <span className="font-mono tabular-nums text-[#B91C1C]">
                -{formatCurrency(outputs.transactionFeeOnItem, sym)}
              </span>
            </div>

            {outputs.shippingCharged > 0 && (
              <div className="flex justify-between items-center text-stone-700">
                <span>Transaction Fee on Shipping ({outputs.appliedRates.transactionFeePct}%)</span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.transactionFeeOnShipping, sym)}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center text-stone-700">
              <span>
                Etsy Payments ({outputs.appliedRates.processingFeePct}% +{' '}
                {formatCurrency(outputs.appliedRates.processingFeeFixed, sym)})
              </span>
              <span className="font-mono tabular-nums text-[#B91C1C]">
                -{formatCurrency(outputs.processingFeeTotal, sym)}
              </span>
            </div>

            {outputs.regulatoryFeeTotal > 0 && (
              <div className="flex justify-between items-center text-stone-700">
                <span>Regulatory Operating Fee ({outputs.appliedRates.regulatoryFeePct}%)</span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.regulatoryFeeTotal, sym)}
                </span>
              </div>
            )}

            {outputs.currencyConversionFeeTotal > 0 && (
              <div className="flex justify-between items-center text-stone-700">
                <span>Currency Conversion Fee (2.5%)</span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.currencyConversionFeeTotal, sym)}
                </span>
              </div>
            )}

            {outputs.offsiteAdsFeeTotal > 0 && (
              <div className="flex justify-between items-center text-stone-800 font-medium">
                <span>
                  Offsite Ads Fee ({outputs.offsiteAdsRatePct}%
                  {outputs.offsiteAdsCapApplied
                    ? ` — capped at ${formatCurrency(outputs.appliedRates.offsiteAdsCapLocal, sym)}`
                    : ''}
                  )
                </span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.offsiteAdsFeeTotal, sym)}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pt-1 border-t border-stone-200/80 text-stone-900 font-semibold text-xs">
              <span>Total Etsy Fee Deductions ({formatPercent(outputs.effectiveEtsyTakeRatePct)})</span>
              <span className="font-mono tabular-nums text-[#B91C1C]">
                -{formatCurrency(outputs.totalEtsyFees, sym)}
              </span>
            </div>
          </div>

          {/* Seller Costs */}
          <div className="pt-1.5 border-t border-stone-200/70 space-y-1.5">
            <div className="flex justify-between items-center text-stone-700">
              <span>Materials / COGS ({quantity} unit{quantity > 1 ? 's' : ''})</span>
              <span className="font-mono tabular-nums text-[#B91C1C]">
                -{formatCurrency(outputs.totalMaterialCost, sym)}
              </span>
            </div>

            {outputs.totalLaborCost > 0 && (
              <div className="flex justify-between items-center text-stone-700">
                <span>Maker Labor ({laborMinutesPerUnit} min × {quantity})</span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.totalLaborCost, sym)}
                </span>
              </div>
            )}

            {outputs.sellerShippingCost > 0 && (
              <div className="flex justify-between items-center text-stone-700">
                <span>Actual Postage &amp; Mailer Paid</span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.sellerShippingCost, sym)}
                </span>
              </div>
            )}

            {outputs.etsyAdsSpend > 0 && (
              <div className="flex justify-between items-center text-stone-700">
                <span>On-Site Etsy Ads Spend</span>
                <span className="font-mono tabular-nums text-[#B91C1C]">
                  -{formatCurrency(outputs.etsyAdsSpend, sym)}
                </span>
              </div>
            )}
          </div>

          {/* Net Cash Bottom Line */}
          <div className="pt-2 border-t border-stone-300 flex justify-between items-center font-bold text-stone-900">
            <span>Net Seller Cash Deposit</span>
            <span
              className={`font-mono tabular-nums text-base ${
                outputs.netProfit >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
              }`}
            >
              {outputs.netProfit >= 0 ? '+' : ''}
              {formatCurrency(outputs.netProfit, sym)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="pt-3 border-t border-stone-200/80 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopySummary}
          className="flex-1 min-h-[40px] px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-sans font-semibold text-xs sm:text-sm transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-2"
        >
          {copiedSummary ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copiedSummary ? 'Copied Breakdown' : 'Copy Fee Breakdown'}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="min-h-[40px] px-3 py-2 rounded-lg bg-white hover:bg-stone-50 text-stone-800 font-mono text-xs font-semibold border border-stone-300 transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-[40px] px-3 py-2 rounded-lg bg-white hover:bg-stone-50 text-stone-800 font-mono text-xs font-semibold border border-stone-300 transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
      </div>
    </div>
  );

  // 4. Interactive Scenario Tabs (Offsite Ads Stress Test, $35+ Free Shipping Simulator, Bundle Tiers)
  const analysisTabs = (
    <div className="w-full space-y-3">
      <div className="flex items-center gap-1.5 border-b border-stone-200 pb-2.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'offsite' as const, label: 'Offsite Ads Stress-Test (0% vs 12% vs 15%)', icon: Scale },
          { id: 'free-shipping' as const, label: '$35+ Free Shipping Guarantee Simulator', icon: Truck },
          { id: 'bundles' as const, label: 'Multi-Unit & Bundle Margin Tiers', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0 inline-flex items-center gap-1.5 border ${
                isActive
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400 hover:bg-stone-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'offsite' && (
        <div className="rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <div className="px-4 py-3 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Offsite Ads Margin Protection Matrix (Official {formatCurrency(activeSchedule.offsiteCapLocal, sym)} Cap)
              </h2>
              <p className="text-xs text-stone-600">
                Compare profit across organic Etsy search vs. external Google/Meta Offsite Ad attribution.
              </p>
            </div>
            <span className="font-mono text-[11px] text-stone-500">
              Current profit target: {formatCurrency(outputs.netProfit, sym)}
            </span>
          </div>

          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 font-mono text-[11px] text-stone-600">
                <th className="py-2.5 px-4 font-semibold">Attribution Tier</th>
                <th className="py-2.5 px-4 font-semibold">Offsite Ad Fee</th>
                <th className="py-2.5 px-4 font-semibold">Total Etsy Cut</th>
                <th className="py-2.5 px-4 font-semibold">Net Profit</th>
                <th className="py-2.5 px-4 font-semibold">Net Margin</th>
                <th className="py-2.5 px-4 font-semibold">Price to Keep {formatCurrency(outputs.netProfit, sym)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {outputs.offsiteStressTest.map((row) => (
                <tr
                  key={row.tier}
                  className={offsiteAdsTier === row.tier ? 'bg-amber-50/50' : 'hover:bg-stone-50/60'}
                >
                  <td className="py-3 px-4 font-medium text-stone-900">
                    {row.label}
                    {offsiteAdsTier === row.tier && (
                      <span className="ml-2 font-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-900 text-white">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-700">
                    -{formatCurrency(row.offsiteFee, sym)}
                    {row.capApplied && <span className="ml-1 text-[10px] text-emerald-700">(Capped)</span>}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-700">
                    -{formatCurrency(row.totalFees, sym)} ({formatPercent(row.effectiveTakeRatePct)})
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-bold tabular-nums ${
                      row.isProfitable ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {row.netProfit >= 0 ? '+' : ''}
                    {formatCurrency(row.netProfit, sym)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-700">
                    {formatPercent(row.netMarginPct)}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold tabular-nums text-stone-900">
                    {formatCurrency(row.recommendedPriceToKeepSameProfit, sym)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'free-shipping' && (
        <div className="rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <div className="px-4 py-3 border-b border-stone-100">
            <h2 className="text-sm font-bold text-stone-900">
              Etsy $35+ Free Shipping Guarantee Simulator
            </h2>
            <p className="text-xs text-stone-600">
              Because Etsy charges the 6.5% transaction fee on shipping too, rolling postage into the item price unlocks $35+ US search priority with the exact same fee math.
            </p>
          </div>

          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 font-mono text-[11px] text-stone-600">
                <th className="py-2.5 px-4 font-semibold">Shipping Pricing Strategy</th>
                <th className="py-2.5 px-4 font-semibold">Listing Price</th>
                <th className="py-2.5 px-4 font-semibold">Buyer Shipping</th>
                <th className="py-2.5 px-4 font-semibold">Total Etsy Fees</th>
                <th className="py-2.5 px-4 font-semibold">Net Profit</th>
                <th className="py-2.5 px-4 font-semibold">$35+ Search Boost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {outputs.freeShippingComparison.map((opt) => (
                <tr key={opt.id} className="hover:bg-stone-50/60">
                  <td className="py-3 px-4 font-medium text-stone-900">{opt.label}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-800">
                    {formatCurrency(opt.itemPrice, sym)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-700">
                    {formatCurrency(opt.shippingCharged, sym)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#B91C1C]">
                    -{formatCurrency(opt.totalEtsyFees, sym)}
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-bold tabular-nums ${
                      opt.netProfit >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {opt.netProfit >= 0 ? '+' : ''}
                    {formatCurrency(opt.netProfit, sym)}
                    {opt.profitDeltaVsSeparate !== 0 && (
                      <span className="ml-1.5 text-[10px] font-normal text-stone-500">
                        ({opt.profitDeltaVsSeparate > 0 ? '+' : ''}
                        {formatCurrency(opt.profitDeltaVsSeparate, sym)})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px]">
                    {opt.qualifiesForUsFreeShippingGuarantee ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#15803D] border border-emerald-200 font-semibold">
                        Eligible
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200">
                        Not Eligible
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'bundles' && (
        <div className="rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <div className="px-4 py-3 border-b border-stone-100">
            <h2 className="text-sm font-bold text-stone-900">
              Multi-Quantity &amp; Bundle Economics (Amortizing Fixed Postage &amp; {formatCurrency(outputs.appliedRates.processingFeeFixed, sym)} Card Fee)
            </h2>
            <p className="text-xs text-stone-600">
              Multi-unit orders incur {formatCurrency(outputs.appliedRates.listingFeePerUnit, sym)} auto-renewal per item, but spread your shipping label and fixed processing charge across more revenue.
            </p>
          </div>

          <table className="w-full text-left text-xs border-collapse min-w-[560px]">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 font-mono text-[11px] text-stone-600">
                <th className="py-2.5 px-4 font-semibold">Order Quantity</th>
                <th className="py-2.5 px-4 font-semibold">Buyer Checkout</th>
                <th className="py-2.5 px-4 font-semibold">Listing Fees</th>
                <th className="py-2.5 px-4 font-semibold">Total Etsy Take-Rate</th>
                <th className="py-2.5 px-4 font-semibold">Total Order Profit</th>
                <th className="py-2.5 px-4 font-semibold">Profit Per Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {multiQuantityRows.map((row) => (
                <tr key={row.qty} className={quantity === row.qty ? 'bg-amber-50/50' : 'hover:bg-stone-50/60'}>
                  <td className="py-3 px-4 font-mono font-semibold text-stone-900">
                    {row.qty} Unit{row.qty > 1 ? 's' : ''}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-800">
                    {formatCurrency(row.buyerCheckout, sym)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#B91C1C]">
                    -{formatCurrency(row.listingFees, sym)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-stone-700">
                    {formatPercent(row.effectiveTakeRate)} ({formatCurrency(row.totalFees, sym)})
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-bold tabular-nums ${
                      row.netProfit >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {row.netProfit >= 0 ? '+' : ''}
                    {formatCurrency(row.netProfit, sym)}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold tabular-nums text-stone-900">
                    {formatCurrency(row.profitPerUnit, sym)}/unit
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // 5. Sticky HUD when scrolled past inputs
  const stickyHud = isStuck ? (
    <div className="fixed top-14 left-0 right-0 z-40 bg-stone-900 border-b border-stone-800 px-4 py-2 text-white">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between text-xs gap-3">
        <div className="flex items-center gap-3 min-w-0 font-mono tabular-nums">
          <span className="text-stone-400">Net Profit:</span>
          <span className={`font-bold text-sm ${outputs.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {outputs.netProfit >= 0 ? '+' : ''}
            {formatCurrency(outputs.netProfit, sym)}
          </span>
          <span className="text-stone-600 hidden sm:inline">|</span>
          <span className="hidden sm:inline text-stone-300">
            Etsy Fees: <strong>{formatCurrency(outputs.totalEtsyFees, sym)}</strong> ({formatPercent(outputs.effectiveEtsyTakeRatePct)})
          </span>
          <span className="text-stone-600 hidden md:inline">|</span>
          <span className="hidden md:inline text-stone-300">
            Break-Even: <strong>{formatCurrency(outputs.breakEvenItemPrice, sym)}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={handleShare}
          className="px-3 py-1 rounded-md bg-white text-stone-900 font-mono text-xs font-semibold hover:bg-stone-100 cursor-pointer shrink-0"
        >
          {copiedLink ? 'Copied' : 'Share'}
        </button>
      </div>
    </div>
  ) : null;

  // 6. Regional Etsy Reference Table + Route Editorial SEO Guide
  const guideSection = (
    <div className="space-y-8">
      <section className="space-y-3 text-left">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
            <Package className="w-4 h-4 text-stone-500" />
            <span>2026 Regional Etsy Payments &amp; Regulatory Operating Fees</span>
          </h2>
          <span className="text-[11px] font-mono text-stone-500">All 5 Primary Markets</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-stone-200/90 bg-white">
          <table className="w-full text-left text-xs border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 font-mono text-[11px] text-stone-600">
                <th className="py-2.5 px-4 font-semibold">Country / Region</th>
                <th className="py-2.5 px-4 font-semibold">Listing Fee</th>
                <th className="py-2.5 px-4 font-semibold">Transaction Fee</th>
                <th className="py-2.5 px-4 font-semibold">Etsy Payments Rate</th>
                <th className="py-2.5 px-4 font-semibold">Regulatory Operating Fee</th>
                <th className="py-2.5 px-4 font-semibold">Offsite Ads Cap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {REGION_CODES.map((code) => {
                const s = ETSY_REGION_SCHEDULES[code];
                return (
                  <tr key={code} className={region === code ? 'bg-amber-50/40' : 'hover:bg-stone-50/50'}>
                    <td className="py-2.5 px-4 font-semibold text-stone-900">{s.label}</td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-stone-700">
                      {formatCurrency(s.listingFeeLocal, s.currencySymbol)} ($0.20 USD)
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-stone-700">
                      {s.transactionFeePct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-stone-700">
                      {s.processingFeePct.toFixed(1)}% + {formatCurrency(s.processingFeeFixed, s.currencySymbol)}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-stone-700">
                      {s.regulatoryFeePct > 0 ? `${s.regulatoryFeePct}%` : '0%'}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-stone-700">
                      {formatCurrency(s.offsiteCapLocal, s.currencySymbol)} / order
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <BentoSeoSection route={route} currencySymbol={sym} showRelatedLinks={false} />
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      title="Etsy Seller Fee & Profit Calculator"
      currencySymbol={sym}
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleShare}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      guideSection={guideSection}
    />
  );
};
