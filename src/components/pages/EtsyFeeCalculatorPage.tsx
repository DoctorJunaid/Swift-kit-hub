import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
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
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Globe,
  Package,
  Gem,
  Shirt,
  FileDown,
  Clock,
  TrendingUp,
  Layers,
  Sparkles,
} from 'lucide-react';

interface EtsyFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface EtsyPreset {
  id: string;
  label: string;
  sub: string;
  icon: React.FC<{ className?: string }>;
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
    label: 'Handmade Jewelry',
    sub: '$45 + $5 ship',
    icon: Gem,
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
    label: 'Print-on-Demand',
    sub: '$28 + $4.99 ship',
    icon: Shirt,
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
    label: 'Digital SVG/Art',
    sub: '$8.50 instant file',
    icon: FileDown,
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
    label: 'Vintage & Antique',
    sub: '$950 offsite cap',
    icon: Clock,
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

const REGION_LIST: { code: EtsyRegionCode; name: string; currencyLabel: string }[] = [
  { code: 'US', name: 'US (United States)', currencyLabel: '$ USD' },
  { code: 'UK', name: 'UK (United Kingdom)', currencyLabel: '£ GBP' },
  { code: 'CA', name: 'CA (Canada)', currencyLabel: '$ CAD' },
  { code: 'EU', name: 'EU (European Union)', currencyLabel: '€ EUR' },
  { code: 'AU', name: 'AU (Australia)', currencyLabel: '$ AUD' },
];

function formatMoney(value: number, symbol: string): string {
  const abs = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  className?: string;
}

/**
 * Resilient NumericInput component:
 * 1. Auto-clears on focus if 0 so typing immediately replaces (no "01" bug).
 * 2. Allows field to be empty while typing without forcing back to 0.
 * 3. Strips unnecessary leading zeroes gracefully.
 */
const NumericInput: React.FC<NumericInputProps> = ({
  id,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  placeholder,
  className = '',
}) => {
  const [localVal, setLocalVal] = useState<string>(() =>
    value === 0 && placeholder ? '' : String(value)
  );
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!isFocusedRef.current) {
      setLocalVal(value === 0 && placeholder ? '' : String(value));
    }
  }, [value, placeholder]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    // Strip redundant leading zeroes when entering a number (e.g. '01' -> '1', '05' -> '5')
    if (raw.length > 1 && raw.startsWith('0') && !raw.startsWith('0.')) {
      raw = raw.replace(/^0+(?=\d)/, '');
    }
    setLocalVal(raw);

    if (raw === '' || raw === '.') {
      onChange(0);
      return;
    }

    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && isFinite(parsed)) {
      onChange(parsed);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    isFocusedRef.current = true;
    if (localVal === '0') {
      setLocalVal('');
    } else {
      e.target.select();
    }
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    if (localVal === '' || localVal === '.') {
      if (!placeholder) {
        setLocalVal(String(value));
      }
    } else {
      const parsed = parseFloat(localVal);
      if (!isNaN(parsed) && isFinite(parsed)) {
        setLocalVal(String(parsed));
        onChange(parsed);
      } else {
        setLocalVal(String(value));
      }
    }
  };

  return (
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      step={step}
      value={localVal}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      placeholder={placeholder}
      className={className}
    />
  );
};

export const EtsyFeeCalculatorPage: React.FC<EtsyFeeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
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

  // Core order inputs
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

  // Advanced section & custom rate overrides
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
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

  // Modes & view toggle
  const [pricingMode, setPricingMode] = useState<'forward' | 'reverse'>('forward');
  const [targetNetProfit, setTargetNetProfit] = useState<number>(20.0);
  const [activeStrategyTab, setActiveStrategyTab] = useState<'offsite' | 'free-shipping' | 'bundles'>('offsite');
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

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
  const sym = outputs.currencySymbol || currencySymbol;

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
      net_profit: outputs.netProfit,
    });
  }, [route.slug, region, offsiteAdsTier, outputs.netProfit]);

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
    setTargetNetProfit(20);
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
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

    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('calculator_share', { platform: route.slug });
  };

  const handleCopySummary = () => {
    const lines = [
      `Etsy Seller Fee & Profit Audit (${activeSchedule.label})`,
      `Gross Buyer Checkout: ${formatCurrency(outputs.grossBuyerCheckout, sym)} (${quantity} unit${quantity > 1 ? 's' : ''})`,
      `Listing Fee (${quantity}x): -${formatCurrency(outputs.listingFeeTotal, sym)}`,
      `Transaction Fee (${outputs.appliedRates.transactionFeePct}%): -${formatCurrency(outputs.transactionFeeTotal, sym)}`,
      `Etsy Payments (${outputs.appliedRates.processingFeePct}% + ${formatCurrency(outputs.appliedRates.processingFeeFixed, sym)}): -${formatCurrency(outputs.processingFeeTotal, sym)}`,
      outputs.regulatoryFeeTotal > 0
        ? `Regulatory Operating Fee (${outputs.appliedRates.regulatoryFeePct}%): -${formatCurrency(outputs.regulatoryFeeTotal, sym)}`
        : null,
      outputs.currencyConversionFeeTotal > 0
        ? `Currency Conversion Fee (2.5%): -${formatCurrency(outputs.currencyConversionFeeTotal, sym)}`
        : null,
      outputs.offsiteAdsFeeTotal > 0
        ? `Offsite Ads Fee (${outputs.offsiteAdsRatePct}%${outputs.offsiteAdsCapApplied ? ' - capped' : ''}): -${formatCurrency(outputs.offsiteAdsFeeTotal, sym)}`
        : null,
      `Total Etsy Cut: -${formatCurrency(outputs.totalEtsyFees, sym)} (${formatPercent(outputs.effectiveEtsyTakeRatePct)})`,
      `Product Materials + Shipping Cost: -${formatCurrency(outputs.totalProductAndLaborCost + outputs.sellerShippingCost, sym)}`,
      outputs.etsyAdsSpend > 0 ? `On-Site Etsy Ads: -${formatCurrency(outputs.etsyAdsSpend, sym)}` : null,
      `Net Profit: ${formatCurrency(outputs.netProfit, sym)} (${formatPercent(outputs.netMarginPct)} net margin)`,
      `Break-Even Listing Price: ${formatCurrency(outputs.breakEvenItemPrice, sym)}`,
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    trackEvent('etsy_summary_copied', { region });
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Etsy Line Item', 'Amount', 'Details'],
      ['Shop Region & Currency', activeSchedule.label, sym],
      ['Gross Buyer Checkout', outputs.grossBuyerCheckout.toFixed(2), `${quantity} unit(s)`],
      ['Listing Auto-Renew Fee', (-outputs.listingFeeTotal).toFixed(2), `${quantity}x ${sym}${outputs.appliedRates.listingFeePerUnit}`],
      ['Transaction Fee (6.5%)', (-outputs.transactionFeeTotal).toFixed(2), `Item + Shipping`],
      ['Etsy Payments Processing Fee', (-outputs.processingFeeTotal).toFixed(2), `${outputs.appliedRates.processingFeePct}% + ${sym}${outputs.appliedRates.processingFeeFixed}`],
      ['Regulatory Operating Fee', (-outputs.regulatoryFeeTotal).toFixed(2), `${outputs.appliedRates.regulatoryFeePct}%`],
      ['Currency Conversion Fee', (-outputs.currencyConversionFeeTotal).toFixed(2), '2.5%'],
      ['Offsite Ads Cut', (-outputs.offsiteAdsFeeTotal).toFixed(2), `${outputs.offsiteAdsRatePct}%${outputs.offsiteAdsCapApplied ? ' (Capped at ' + sym + '100)' : ''}`],
      ['Total Etsy Fees', (-outputs.totalEtsyFees).toFixed(2), `${outputs.effectiveEtsyTakeRatePct.toFixed(2)}% take-rate`],
      ['Product Supplies & Labor', (-outputs.totalProductAndLaborCost).toFixed(2), ''],
      ['Postage & Mailer Paid', (-outputs.sellerShippingCost).toFixed(2), ''],
      ['Etsy Search Ads Spend', (-outputs.etsyAdsSpend).toFixed(2), ''],
      ['Net Seller Profit', outputs.netProfit.toFixed(2), `${outputs.netMarginPct.toFixed(2)}% net margin`],
      ['Minimum Break-Even Price', outputs.breakEvenItemPrice.toFixed(2), 'Floor unit price'],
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

  // Stacked Revenue Distribution Percentages
  const grossTotal = Math.max(0.01, outputs.grossBuyerCheckout);
  const netProfitPct = Math.max(0, Math.min(100, (outputs.netProfit / grossTotal) * 100));
  const etsyFeePct = Math.max(0, Math.min(100, (outputs.totalEtsyFees / grossTotal) * 100));
  const productCostPct = Math.max(
    0,
    Math.min(100, ((outputs.totalProductAndLaborCost + outputs.sellerShippingCost + outputs.etsyAdsSpend) / grossTotal) * 100)
  );

  const stickyHud = (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#110E1B]/95 backdrop-blur-md text-white px-4 py-2.5 border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.35)] flex items-center justify-between">
      <div className="min-w-0 pr-2">
        <div className="text-[10.5px] text-[#A5A0B8] truncate">
          Net Seller Profit ({quantity} unit{quantity > 1 ? 's' : ''}):
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-[17px] font-bold font-display text-white tabular-nums">
            {formatMoney(outputs.netProfit, sym)}
          </span>
          <span className="text-[11px] font-medium text-[#56D39A] tabular-nums">
            {formatPercent(outputs.netMarginPct)} margin
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('etsy-item-price');
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el?.focus();
          }}
          className="px-2.5 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          Edit Inputs
        </button>
        <button
          type="button"
          onClick={handleCopySummary}
          className="px-2.5 py-1.5 rounded-[8px] bg-[#F1641E] hover:bg-[#D9480F] text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          {copiedSummary ? 'Copied' : 'Audit'}
        </button>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={sym}
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleShare}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
    >
      <div className="space-y-10">
        {/* Dual-Card High-Impact Workbench with Hero POV */}
        <section aria-label="Etsy Profit & Fee Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Card: Input Studio */}
            <div className="bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between">
              <div>
                {/* Mobile-Only Hero POV Result Banner (High Contrast Typography) */}
                <div className="lg:hidden rounded-[16px] bg-gradient-to-br from-[#EA580C] to-[#C2410C] p-4 text-white shadow-[0_10px_24px_-6px_rgba(234,88,12,0.35)] mb-5">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/20">
                    <div className="text-[12.5px] text-white font-medium">
                      Net Seller Profit ({quantity} unit{quantity > 1 ? 's' : ''})
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[6px] bg-white/20 text-white border border-white/25">
                      {activeSchedule.label}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 mt-2">
                    <div className="font-display text-[28px] sm:text-[32px] font-bold text-white tabular-nums tracking-tight">
                      <OdometerNumber value={formatMoney(outputs.netProfit, sym)} />
                    </div>
                    <div className="text-[13.5px] font-semibold text-white tabular-nums">
                      {formatPercent(outputs.netMarginPct)} margin
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-white/20 text-center">
                    <div>
                      <span className="text-white/90 block text-[11px] font-medium">Etsy Fees</span>
                      <span className="font-bold text-white block text-[13.5px] tabular-nums mt-0.5 truncate">
                        -{formatMoney(outputs.totalEtsyFees, sym)}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/90 block text-[11px] font-medium">COGS &amp; Ship</span>
                      <span className="font-bold text-white block text-[13.5px] tabular-nums mt-0.5 truncate">
                        -{formatMoney(outputs.totalProductAndLaborCost + outputs.sellerShippingCost, sym)}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/90 block text-[11px] font-medium">Break-Even</span>
                      <span className="font-bold text-white block text-[13.5px] tabular-nums mt-0.5 truncate">
                        {formatMoney(outputs.breakEvenItemPrice, sym)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Header & Shop Region Selector */}
                <div className="space-y-3 pb-3 border-b border-[#DCD8EC]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#110E1B] shrink-0" />
                      <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                        Order &amp; Listing Parameters
                      </h2>
                    </div>

                    {/* Regional Schedule Pills */}
                    <div className="inline-flex rounded-[8px] bg-[#F3F3F6] p-0.5 border border-[#DCD8EC] overflow-x-auto no-scrollbar">
                      {REGION_LIST.map((reg) => {
                        const isSelected = region === reg.code;
                        return (
                          <button
                            key={reg.code}
                            type="button"
                            onClick={() => handleSelectRegion(reg.code)}
                            className={`px-2.5 py-1 rounded-[6px] text-[11.5px] font-semibold transition-colors cursor-pointer shrink-0 ${
                              isSelected
                                ? 'bg-[#110E1B] text-white shadow-2xs'
                                : 'text-[#2B273C] hover:text-[#110E1B]'
                            }`}
                          >
                            {reg.code} ({reg.currencyLabel.split(' ')[0]})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Region Rate Notice */}
                  <div className="flex items-center justify-between text-[11.5px] text-[#3B374D] font-medium pt-0.5">
                    <span>
                      Rates: {activeSchedule.transactionFeePct}% Tx + {activeSchedule.processingFeePct}% + {formatCurrency(activeSchedule.processingFeeFixed, sym)} Processing
                      {activeSchedule.regulatoryFeePct > 0 ? ` + ${activeSchedule.regulatoryFeePct}% Reg` : ''}
                    </span>
                    <span className="text-[#110E1B] font-bold">$0.20 listing renewal</span>
                  </div>
                </div>

                {/* Visual Category Presets (High-Impact Visual Cards with Icons & High Contrast) */}
                <div className="mt-4">
                  <div className="text-[12.5px] font-semibold text-[#110E1B] mb-2 flex items-center justify-between">
                    <span>Select an Etsy Product Archetype</span>
                    <span className="text-[11px] text-[#4E4A60] font-medium">Click to auto-populate</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ETSY_PRESETS.map((preset) => {
                      const Icon = preset.icon;
                      const active = activePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          className={`p-2.5 rounded-[12px] text-left transition-all cursor-pointer flex flex-col justify-between ${
                            active
                              ? 'border-2 border-[#EA580C] bg-[#FFF8F5] shadow-xs'
                              : 'border border-[#DCD8EC] bg-white hover:border-[#110E1B]/30 hover:bg-[#FAF9FD]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[12.5px] font-bold text-[#110E1B] leading-tight truncate">
                              {preset.label}
                            </span>
                            <div className={`w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0 ${
                              active ? 'bg-[#EA580C] text-white' : 'bg-[#F3F3F6] text-[#2B273C]'
                            }`}>
                              <Icon className="w-3 h-3" />
                            </div>
                          </div>
                          <div className={`text-[11.5px] font-semibold tabular-nums mt-1 ${active ? 'text-[#C2410C]' : 'text-[#4E4A60]'}`}>
                            {preset.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Roomy 2-Column Inputs */}
                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="etsy-item-price" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      {pricingMode === 'reverse'
                        ? `Target Profit (${sym})`
                        : `Item Listing Price (${sym})`}
                    </label>
                    <NumericInput
                      id="etsy-item-price"
                      value={pricingMode === 'reverse' ? targetNetProfit : itemPrice}
                      onChange={pricingMode === 'reverse' ? setTargetNetProfit : setItemPrice}
                      step={1}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="etsy-shipping-charged" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Buyer Shipping ({sym})
                    </label>
                    <NumericInput
                      id="etsy-shipping-charged"
                      value={isDigitalItem ? 0 : shippingCharged}
                      onChange={(v) => {
                        if (!isDigitalItem) setShippingCharged(v);
                      }}
                      step={0.5}
                      placeholder={isDigitalItem ? '0.00 (Digital)' : '0.00 (Free)'}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="etsy-cogs" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Item COGS &amp; Supplies ({sym})
                    </label>
                    <NumericInput
                      id="etsy-cogs"
                      value={unitMaterialCost}
                      onChange={setUnitMaterialCost}
                      step={1}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="etsy-seller-shipping" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Postage &amp; Label Cost ({sym})
                    </label>
                    <NumericInput
                      id="etsy-seller-shipping"
                      value={isDigitalItem ? 0 : sellerShippingCost}
                      onChange={(v) => {
                        if (!isDigitalItem) setSellerShippingCost(v);
                      }}
                      step={0.5}
                      placeholder={isDigitalItem ? '0.00 (Digital)' : '0.00'}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="etsy-qty" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Units Sold in Order
                    </label>
                    <NumericInput
                      id="etsy-qty"
                      min={1}
                      step={1}
                      value={quantity}
                      onChange={(v) => setQuantity(Math.max(1, Math.round(v)))}
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-4 text-[16px] sm:text-[17px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="etsy-discount" className="block text-[13.5px] sm:text-[14px] font-semibold text-[#110E1B] mb-1.5 truncate">
                      Shop Sale Discount (%)
                    </label>
                    <NumericInput
                      id="etsy-discount"
                      max={90}
                      step={5}
                      value={discountPercent}
                      onChange={setDiscountPercent}
                      placeholder="0% (None)"
                      className="w-full h-[48px] sm:h-[50px] rounded-[12px] bg-[#F3F3F6] px-4 border-0 text-[16px] sm:text-[17px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-2 focus:ring-[#F1641E]/20 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Reverse Target Price Solver Notice */}
                {pricingMode === 'reverse' && (
                  <div className="mt-4 p-3.5 rounded-[12px] bg-[#FFF8F5] border border-[#F1641E]/20 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-[#F1641E] font-semibold">Reverse Target Price: </span>
                      {reverseSolution.isAchievable ? (
                        <span className="text-[#110E1B]">
                          List item at{' '}
                          <strong className="text-sm font-bold tabular-nums">
                            {formatCurrency(reverseSolution.requiredItemPrice, sym)}
                          </strong>{' '}
                          to net {formatCurrency(targetNetProfit, sym)} after all Etsy cuts.
                        </span>
                      ) : (
                        <span className="text-rose-600 font-medium">
                          Target profit unreachable with current costs.
                        </span>
                      )}
                    </div>
                    {reverseSolution.isAchievable && (
                      <button
                        type="button"
                        onClick={() => {
                          setItemPrice(reverseSolution.requiredItemPrice);
                          setPricingMode('forward');
                        }}
                        className="px-2.5 py-1 rounded-[6px] bg-[#F1641E] text-white text-[11px] font-medium cursor-pointer hover:bg-[#D9480F] transition-colors"
                      >
                        Apply Price
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Collapsible Advanced Options (Offsite Ads, Maker Labor, FX, Reverse Solver) */}
              <div className="mt-5 pt-4 border-t border-[#110E1B]/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-between text-[13px] font-medium text-[#5E5B70] hover:text-[#110E1B] py-0.5 cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#86829A]" />
                    <span>Advanced Options (Offsite Ads, Maker Labor &amp; Reverse Pricing)</span>
                  </span>
                  {showAdvanced ? (
                    <ChevronUp className="w-4 h-4 text-[#86829A]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#86829A]" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-4 pt-3 border-t border-[#110E1B]/[0.06] text-xs">
                    {/* Offsite Ads Selector */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[12px] font-medium text-[#4C485F]">
                          Etsy Offsite Ads Attribution
                        </label>
                        <span className="text-[11px] text-[#86829A]">
                          Capped at {formatCurrency(activeSchedule.offsiteCapLocal, sym)} / order
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'none' as const, label: 'No Ads (0%)', sub: 'Organic Etsy search' },
                          { id: 'mandatory_12' as const, label: '12% Fee', sub: 'Mandatory for >$10k/yr' },
                          { id: 'optional_15' as const, label: '15% Fee', sub: 'Optional for <$10k/yr' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setOffsiteAdsTier(opt.id)}
                            className={`p-2.5 rounded-[10px] border text-left transition-colors cursor-pointer ${
                              offsiteAdsTier === opt.id
                                ? 'border-[#F1641E] bg-[#FFF8F5] text-[#110E1B]'
                                : 'border-[#110E1B]/[0.08] bg-[#F3F3F6]/40 text-[#5E5B70] hover:border-[#110E1B]/[0.15]'
                            }`}
                          >
                            <div className="font-semibold text-[#110E1B]">{opt.label}</div>
                            <div className="text-[11px] text-[#86829A] mt-0.5">{opt.sub}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Maker Labor Mode Toggle */}
                    <div className="p-3 rounded-[12px] bg-[#F3F3F6]/60 border border-[#110E1B]/[0.06] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#110E1B]">Maker Labor Valuation</span>
                        <div className="inline-flex rounded-[6px] bg-white p-0.5 border border-[#110E1B]/[0.08]">
                          <button
                            type="button"
                            onClick={() => setCostMode('simple')}
                            className={`px-2 py-0.5 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer ${
                              costMode === 'simple' ? 'bg-[#110E1B] text-white' : 'text-[#5E5B70]'
                            }`}
                          >
                            Simple COGS
                          </button>
                          <button
                            type="button"
                            onClick={() => setCostMode('maker')}
                            className={`px-2 py-0.5 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer ${
                              costMode === 'maker' ? 'bg-[#F1641E] text-white' : 'text-[#5E5B70]'
                            }`}
                          >
                            Add Labor Hours
                          </button>
                        </div>
                      </div>

                      {costMode === 'maker' && (
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className="block text-[11px] text-[#4C485F] mb-1">
                              Maker Time (Minutes/Unit)
                            </label>
                            <NumericInput
                              id="etsy-labor-mins"
                              step={5}
                              value={laborMinutesPerUnit}
                              onChange={setLaborMinutesPerUnit}
                              className="w-full h-[38px] rounded-[8px] bg-white px-3 border border-[#110E1B]/[0.10] text-[13px] font-medium text-[#110E1B] tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#4C485F] mb-1">
                              Hourly Maker Wage ({sym})
                            </label>
                            <NumericInput
                              id="etsy-labor-wage"
                              step={1}
                              value={hourlyLaborRate}
                              onChange={setHourlyLaborRate}
                              className="w-full h-[38px] rounded-[8px] bg-white px-3 border border-[#110E1B]/[0.10] text-[13px] font-medium text-[#110E1B] tabular-nums"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Condition Checkboxes */}
                    <div className="flex flex-wrap gap-4 pt-1">
                      <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isDigitalItem}
                          onChange={(e) => setIsDigitalItem(e.target.checked)}
                          className="w-4 h-4 rounded border-[#110E1B]/[0.20] accent-[#F1641E]"
                        />
                        <span>Digital Download (0 shipping fees)</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={currencyConversionEnabled}
                          onChange={(e) => setCurrencyConversionEnabled(e.target.checked)}
                          className="w-4 h-4 rounded border-[#110E1B]/[0.20] accent-[#F1641E]"
                        />
                        <span>Cross-Border Currency Conversion (+2.5%)</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={etsyPlusEnabled}
                          onChange={(e) => setEtsyPlusEnabled(e.target.checked)}
                          className="w-4 h-4 rounded border-[#110E1B]/[0.20] accent-[#F1641E]"
                        />
                        <span>Etsy Plus Subscription Credits</span>
                      </label>
                    </div>

                    {/* Secondary Fields */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-medium text-[#4C485F] mb-1">
                          On-Site Etsy Ads Spend ({sym})
                        </label>
                        <NumericInput
                          id="etsy-ads-spend"
                          step={0.5}
                          value={etsyAdsSpendPerOrder}
                          onChange={setEtsyAdsSpendPerOrder}
                          placeholder="0.00"
                          className="w-full h-[40px] rounded-[8px] bg-[#F3F3F6] px-3 border-0 text-[14px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-1 focus:ring-[#F1641E]/30 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4C485F] mb-1">
                          Gift Wrap Charged to Buyer ({sym})
                        </label>
                        <NumericInput
                          id="etsy-gift-wrap"
                          step={0.5}
                          value={isDigitalItem ? 0 : giftWrapCharged}
                          onChange={(v) => {
                            if (!isDigitalItem) setGiftWrapCharged(v);
                          }}
                          placeholder="0.00"
                          className="w-full h-[40px] rounded-[8px] bg-[#F3F3F6] px-3 border-0 text-[14px] font-medium text-[#110E1B] tabular-nums focus:bg-white focus:ring-1 focus:ring-[#F1641E]/30 outline-none"
                        />
                      </div>
                    </div>

                    {/* Calculation Mode Toggle */}
                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#5E5B70]">Calculation Mode</span>
                      <div className="inline-flex rounded-[8px] bg-[#F3F3F6] p-0.5 border border-[#110E1B]/[0.06]">
                        <button
                          type="button"
                          onClick={() => setPricingMode('forward')}
                          className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium transition-colors cursor-pointer ${
                            pricingMode === 'forward'
                              ? 'bg-white text-[#110E1B] shadow-2xs font-semibold'
                              : 'text-[#5E5B70] hover:text-[#110E1B]'
                          }`}
                        >
                          Forward Profit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPricingMode('reverse')}
                          className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium transition-colors cursor-pointer ${
                            pricingMode === 'reverse'
                              ? 'bg-white text-[#F1641E] shadow-2xs font-semibold'
                              : 'text-[#5E5B70] hover:text-[#110E1B]'
                          }`}
                        >
                          Reverse Target Price
                        </button>
                      </div>
                    </div>

                    {/* Custom Rates Toggle */}
                    <div className="pt-2 border-t border-[#110E1B]/[0.06]">
                      <button
                        type="button"
                        onClick={() => setShowCustomRates(!showCustomRates)}
                        className="text-[11px] font-medium text-[#F1641E] hover:text-[#D9480F] cursor-pointer"
                      >
                        {showCustomRates ? '− Hide Custom Fee Overrides' : '+ Custom Fee Overrides (Regulatory & Processing)'}
                      </button>

                      {showCustomRates && (
                        <div className="mt-2.5 space-y-2">
                          <label className="inline-flex items-center gap-2 text-[#5E5B70] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={useCustomRates}
                              onChange={(e) => setUseCustomRates(e.target.checked)}
                              className="w-3.5 h-3.5 rounded border-[#110E1B]/[0.20] accent-[#F1641E]"
                            />
                            <span>Enable custom rates override</span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div>
                              <label className="block text-[10px] text-[#86829A]">Tx %</label>
                              <NumericInput
                                id="etsy-custom-tx"
                                step={0.1}
                                value={customTransactionFeePct}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomTransactionFeePct(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#86829A]">Proc %</label>
                              <NumericInput
                                id="etsy-custom-proc"
                                step={0.1}
                                value={customProcessingFeePct}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomProcessingFeePct(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#86829A]">Fixed ({sym})</label>
                              <NumericInput
                                id="etsy-custom-fixed"
                                step={0.05}
                                value={customProcessingFeeFixed}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomProcessingFeeFixed(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#86829A]">Reg %</label>
                              <NumericInput
                                id="etsy-custom-reg"
                                step={0.05}
                                value={customRegulatoryFeePct}
                                onChange={(v) => {
                                  setUseCustomRates(true);
                                  setCustomRegulatoryFeePct(v);
                                }}
                                className="w-full h-[36px] rounded-[8px] bg-[#F3F3F6] px-2 text-[13px] font-medium text-[#110E1B] tabular-nums"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Card: Artisan Terracotta Result Studio with Hero POV */}
            <div className="bg-gradient-to-b from-[#EA580C] to-[#C2410C] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(234,88,12,0.36)] flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-white shrink-0" />
                    <h2 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.02em] text-white">
                      Etsy Payout Statement
                    </h2>
                  </div>

                  <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-[6px] bg-white/20 text-white border border-white/25">
                    {activeSchedule.label} • {quantity} unit{quantity > 1 ? 's' : ''}
                  </span>
                </div>

                {/* Hero Outcome Section (Clean Typography, High Contrast) */}
                <div className="mt-6 pb-6 border-b border-white/20">
                  <div className="text-[13.5px] text-white font-medium">
                    Net Seller Cash Deposit ({quantity} unit{quantity > 1 ? 's' : ''} order)
                  </div>
                  <div className="flex items-baseline justify-between gap-3 mt-1.5">
                    <div className="font-display text-[40px] sm:text-[46px] font-extrabold text-white tabular-nums tracking-tight leading-none">
                      <OdometerNumber value={formatMoney(outputs.netProfit, sym)} />
                    </div>
                    <div className="text-right">
                      <div className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums">
                        {formatPercent(outputs.netMarginPct)} margin
                      </div>
                    </div>
                  </div>

                  {/* 3 Metric Columns (High Contrast Pure Typographic Alignment) */}
                  <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-white/20">
                    <div>
                      <span className="text-white text-[12.5px] font-medium block">Total Etsy Cut</span>
                      <span className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums mt-0.5 block truncate">
                        -{formatMoney(outputs.totalEtsyFees, sym)}
                      </span>
                      <span className="text-white/90 text-[11.5px] font-medium block mt-0.5">
                        {outputs.effectiveEtsyTakeRatePct.toFixed(1)}% take-rate
                      </span>
                    </div>
                    <div>
                      <span className="text-white text-[12.5px] font-medium block">Materials &amp; Ship</span>
                      <span className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums mt-0.5 block truncate">
                        -{formatMoney(outputs.totalProductAndLaborCost + outputs.sellerShippingCost, sym)}
                      </span>
                      <span className="text-white/90 text-[11.5px] font-medium block mt-0.5">
                        Product costs
                      </span>
                    </div>
                    <div>
                      <span className="text-white text-[12.5px] font-medium block">Break-Even</span>
                      <span className="text-[16px] sm:text-[17px] font-bold text-white tabular-nums mt-0.5 block truncate">
                        {formatMoney(outputs.breakEvenItemPrice, sym)}
                      </span>
                      <span className="text-white/90 text-[11.5px] font-medium block mt-0.5">
                        Floor price
                      </span>
                    </div>
                  </div>

                  {/* Visual Revenue Distribution Bar (High-Contrast Color Scheme) */}
                  <div className="mt-5 pt-4 border-t border-white/20">
                    <div className="flex items-center justify-between text-[12px] text-white font-medium mb-1.5">
                      <span>Order Revenue Distribution</span>
                      <span className="tabular-nums font-bold">Gross {formatCurrency(outputs.grossBuyerCheckout, sym)}</span>
                    </div>
                    <div className="w-full h-3.5 rounded-[6px] bg-black/25 overflow-hidden flex ring-1 ring-white/20">
                      <div
                        style={{ width: `${netProfitPct}%` }}
                        className="h-full bg-[#34D399] transition-all duration-300"
                        title={`Net Profit: ${netProfitPct.toFixed(1)}%`}
                      />
                      <div
                        style={{ width: `${etsyFeePct}%` }}
                        className="h-full bg-white transition-all duration-300"
                        title={`Etsy Fees: ${etsyFeePct.toFixed(1)}%`}
                      />
                      <div
                        style={{ width: `${productCostPct}%` }}
                        className="h-full bg-[#1E1B2E] transition-all duration-300"
                        title={`Costs: ${productCostPct.toFixed(1)}%`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-white font-semibold mt-2">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-[#34D399] inline-block shadow-2xs" />
                        Profit {netProfitPct.toFixed(0)}%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-white inline-block shadow-2xs" />
                        Etsy {etsyFeePct.toFixed(0)}%
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-[#1E1B2E] inline-block shadow-2xs" />
                        Costs {productCostPct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Line-by-Line Itemized Deductions (Pure High-Contrast White) */}
                <div className="divide-y divide-white/20 text-[14.5px]">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Gross buyer checkout</span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      <OdometerNumber value={formatMoney(outputs.grossBuyerCheckout, sym)} />
                    </span>
                  </div>

                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">
                      Listing auto-renew ({quantity}x @ $0.20)
                    </span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      -{formatMoney(outputs.listingFeeTotal, sym)}
                    </span>
                  </div>

                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">
                      6.5% Transaction fee (item &amp; ship)
                    </span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      -{formatMoney(outputs.transactionFeeTotal, sym)}
                    </span>
                  </div>

                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">
                      Etsy Payments ({outputs.appliedRates.processingFeePct}% + {formatCurrency(outputs.appliedRates.processingFeeFixed, sym)})
                    </span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      -{formatMoney(outputs.processingFeeTotal, sym)}
                    </span>
                  </div>

                  {outputs.regulatoryFeeTotal > 0 && (
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-white font-medium">Regulatory operating fee ({outputs.appliedRates.regulatoryFeePct}%)</span>
                      <span className="text-[16px] font-bold text-white tabular-nums">
                        -{formatMoney(outputs.regulatoryFeeTotal, sym)}
                      </span>
                    </div>
                  )}

                  {outputs.offsiteAdsFeeTotal > 0 && (
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-white font-medium">
                        Offsite Ads fee ({outputs.offsiteAdsRatePct}%{outputs.offsiteAdsCapApplied ? ' • capped' : ''})
                      </span>
                      <span className="text-[16px] font-bold text-white tabular-nums">
                        -{formatMoney(outputs.offsiteAdsFeeTotal, sym)}
                      </span>
                    </div>
                  )}

                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Materials &amp; postage paid</span>
                    <span className="text-[16px] font-bold text-white tabular-nums">
                      -{formatMoney(outputs.totalProductAndLaborCost + outputs.sellerShippingCost, sym)}
                    </span>
                  </div>

                  {outputs.etsyAdsSpend > 0 && (
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-white font-medium">On-site Etsy Ads</span>
                      <span className="text-[16px] font-bold text-white tabular-nums">
                        -{formatMoney(outputs.etsyAdsSpend, sym)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons (High Contrast Solid White & Translucent) */}
              <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white hover:bg-slate-100 text-[#110E1B] text-xs font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5 text-[#110E1B]" />}
                  <span>{copiedSummary ? 'Copied' : 'Copy Audit'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-colors cursor-pointer border border-white/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-colors cursor-pointer border border-white/25"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer ml-auto border border-white/20"
                  title="Reset to defaults"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Strategy Scenarios Section (Offsite Ads, Free Shipping Guarantee, Bundles) */}
        <section aria-label="Etsy Pricing Strategy & Insights" className="w-full">
          <div className="bg-white border border-[#DCD8EC] rounded-[24px] p-6 sm:p-8 shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCD8EC]">
              <div>
                <h3 className="text-lg sm:text-[20px] font-display font-bold text-[#110E1B]">
                  Etsy Seller Strategy &amp; Scenario Simulator
                </h3>
                <p className="text-xs sm:text-sm text-[#3B374D] font-medium mt-0.5">
                  Test your listing against Offsite Ads attribution, $35+ Free Shipping Priority, and bundle unit scaling.
                </p>
              </div>

              {/* Strategy Tabs */}
              <div className="inline-flex rounded-[8px] bg-[#F3F3F6] p-0.5 border border-[#DCD8EC] overflow-x-auto no-scrollbar">
                {[
                  { id: 'offsite' as const, label: 'Offsite Ads Impact', icon: Scale },
                  { id: 'free-shipping' as const, label: '$35+ Free Shipping Priority', icon: Truck },
                  { id: 'bundles' as const, label: 'Multi-Unit Bundles', icon: Layers },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeStrategyTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveStrategyTab(tab.id)}
                      className={`px-3 py-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-white text-[#110E1B] shadow-2xs font-bold'
                          : 'text-[#2B273C] hover:text-[#110E1B]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab 1: Offsite Ads Stress Test */}
            {activeStrategyTab === 'offsite' && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm sm:text-[14.5px] tabular-nums">
                  <thead>
                    <tr className="border-b-2 border-[#DCD8EC] text-xs uppercase tracking-wider text-[#110E1B] font-bold">
                      <th className="py-3 pr-4 font-bold">Attribution Source</th>
                      <th className="py-3 pr-4 font-bold">Offsite Fee</th>
                      <th className="py-3 pr-4 font-bold">Total Etsy Cut</th>
                      <th className="py-3 pr-4 font-bold">Net Profit</th>
                      <th className="py-3 pr-4 font-bold">Net Margin</th>
                      <th className="py-3 font-bold text-right">Price to Maintain Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC]/60">
                    {outputs.offsiteStressTest.map((row) => (
                      <tr key={row.tier} className={offsiteAdsTier === row.tier ? 'bg-[#FFF8F5]' : ''}>
                        <td className="py-3.5 pr-4 font-bold text-[#110E1B]">
                          <div className="flex items-center gap-2">
                            <span>{row.label}</span>
                            {offsiteAdsTier === row.tier && (
                              <span className="text-xs font-bold text-[#EA580C]">
                                • Active
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          -{formatCurrency(row.offsiteFee, sym)}
                          {row.capApplied && <span className="ml-1 text-[11px] text-[#059669] font-bold">($100 Cap)</span>}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          -{formatCurrency(row.totalFees, sym)} ({formatPercent(row.effectiveTakeRatePct)})
                        </td>
                        <td
                          className={`py-3 pr-4 font-bold ${
                            row.netProfit >= 0 ? 'text-[#059669]' : 'text-rose-600'
                          }`}
                        >
                          {formatCurrency(row.netProfit, sym)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {formatPercent(row.netMarginPct)}
                        </td>
                        <td className="py-3 font-bold text-right text-[#110E1B]">
                          {formatCurrency(row.recommendedPriceToKeepSameProfit, sym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 2: Free Shipping Guarantee */}
            {activeStrategyTab === 'free-shipping' && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm sm:text-[14.5px] tabular-nums">
                  <thead>
                    <tr className="border-b-2 border-[#DCD8EC] text-xs uppercase tracking-wider text-[#110E1B] font-bold">
                      <th className="py-3 pr-4 font-bold">Pricing Strategy</th>
                      <th className="py-3 pr-4 font-bold">Listing Price</th>
                      <th className="py-3 pr-4 font-bold">Buyer Shipping</th>
                      <th className="py-3 pr-4 font-bold">Total Etsy Fees</th>
                      <th className="py-3 pr-4 font-bold">Net Profit</th>
                      <th className="py-3 font-bold text-right">Etsy US Search Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC]/60">
                    {outputs.freeShippingComparison.map((opt) => (
                      <tr key={opt.id}>
                        <td className="py-3.5 pr-4 font-bold text-[#110E1B]">
                          {opt.label}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {formatCurrency(opt.itemPrice, sym)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {formatCurrency(opt.shippingCharged, sym)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          -{formatCurrency(opt.totalEtsyFees, sym)}
                        </td>
                        <td
                          className={`py-3 pr-4 font-bold ${
                            opt.netProfit >= 0 ? 'text-[#059669]' : 'text-rose-600'
                          }`}
                        >
                          {formatCurrency(opt.netProfit, sym)}
                        </td>
                        <td className="py-3 font-bold text-right">
                          {opt.qualifiesForUsFreeShippingGuarantee ? (
                            <span className="text-xs font-bold text-[#059669]">
                              ✓ Unlocks $35+ Search Boost
                            </span>
                          ) : (
                            <span className="text-xs text-[#4E4A60] font-semibold">
                              Standard Visibility
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 3: Multi-Unit Bundles */}
            {activeStrategyTab === 'bundles' && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm sm:text-[14.5px] tabular-nums">
                  <thead>
                    <tr className="border-b-2 border-[#DCD8EC] text-xs uppercase tracking-wider text-[#110E1B] font-bold">
                      <th className="py-3 pr-4 font-bold">Cart Size</th>
                      <th className="py-3 pr-4 font-bold">Buyer Checkout</th>
                      <th className="py-3 pr-4 font-bold">Listing Renewals</th>
                      <th className="py-3 pr-4 font-bold">Etsy Effective Cut</th>
                      <th className="py-3 pr-4 font-bold">Total Order Profit</th>
                      <th className="py-3 font-bold text-right">Profit / Unit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC]/60">
                    {multiQuantityRows.map((row) => (
                      <tr key={row.qty} className={quantity === row.qty ? 'bg-[#FFF8F5]' : ''}>
                        <td className="py-3.5 pr-4 font-bold text-[#110E1B]">
                          {row.qty} Unit{row.qty > 1 ? 's' : ''}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          {formatCurrency(row.buyerCheckout, sym)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          -${row.listingFees.toFixed(2)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#2B273C]">
                          -{formatCurrency(row.totalFees, sym)} ({formatPercent(row.effectiveTakeRate)})
                        </td>
                        <td
                          className={`py-3 pr-4 font-bold ${
                            row.netProfit >= 0 ? 'text-[#059669]' : 'text-rose-600'
                          }`}
                        >
                          {formatCurrency(row.netProfit, sym)}
                        </td>
                        <td className="py-3 font-bold text-right text-[#110E1B]">
                          {formatCurrency(row.profitPerUnit, sym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Practical Takeaway Notes (High Contrast) */}
            <div className="mt-5 pt-4 border-t border-[#DCD8EC] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#2B273C]">
              <div className="flex items-start gap-2.5 p-3 rounded-[12px] bg-[#FAF9FD] border border-[#DCD8EC]">
                <Truck className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#110E1B] font-bold">Etsy Taxes Shipping:</strong>{' '}
                  Etsy levies the 6.5% transaction fee on both the item price and buyer-paid postage. Rolling postage into the listing price does not increase your fee, but it unlocks priority search placement for US shoppers.
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-[12px] bg-[#FAF9FD] border border-[#DCD8EC]">
                <ShieldAlert className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#110E1B] font-bold">Offsite Ads Fee Protection:</strong>{' '}
                  Offsite Ads fee is capped at $100 per transaction regardless of item value. High-ticket vintage sellers netting over $1,000 enjoy lower effective ad percentages.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento SEO Section (Without duplicate Related Tools text block) */}
        <BentoSeoSection route={route} currencySymbol={sym} showRelatedLinks={false} />

        {/* Sibling Instruments Rail */}
        <RecommendedToolsRail currentSlug={route.slug} />
      </div>
    </ToolPageTemplate>
  );
};
