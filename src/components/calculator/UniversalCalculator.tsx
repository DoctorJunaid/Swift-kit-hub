import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import platformFeesConfig from '../../config/platformFees2026.json';
import { CalculatorInputs, PlatformConfig } from '../../types/calculator';
import {
  calculateOrderMetrics,
  generateSensitivityMatrix,
  calculateReversePriceForTargetNetProfit,
  formatCurrency,
  formatPercent,
  formatMultiplier,
} from '../../utils/calculatorMath';
import {
  TikTokIcon,
  ShopifyIcon,
  EtsyIcon,
  StripeIcon,
  GumroadIcon,
  LemonSqueezyIcon,
  PayPalIcon,
} from '../brand/PlatformLogos';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from './BentoSeoSection';
import { StackedBreakdownBar } from './StackedBreakdownBar';
import { SensitivityMatrixTable } from './SensitivityMatrixTable';
import { BreakEvenAdvancedEngine } from './BreakEvenAdvancedEngine';
import { ReceiptCanvasModal } from './ReceiptCanvasModal';
import { EmbedModal } from './EmbedModal';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  Copy,
  Check,
  Share2,
  Download,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  RotateCcw,
  Target,
  Sparkles,
  TrendingUp,
  BarChart3,
  Layers,
  ShieldCheck,
  ExternalLink,
  Receipt,
  Code2,
  ArrowLeftRight,
} from 'lucide-react';

interface UniversalCalculatorProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface PlatformPresetItem {
  id: string;
  name: string;
  price?: number;
  cogs?: number;
  shippingCost?: number;
  adSpendCpa?: number;
  referralFeePercent?: number;
  listingFeeFixed?: number;
  processingFeePercent?: number;
  processingFeeFixed?: number;
  affiliatePercent?: number;
  refundRatePercent?: number;
  notes?: string;
}

export const UniversalCalculator: React.FC<UniversalCalculatorProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Get platform configuration if applicable
  const platformConfig: PlatformConfig | undefined = route.platformKey
    ? (platformFeesConfig.platforms as Record<string, any>)[route.platformKey]
    : undefined;

  // Clean baseline defaults without URL overrides
  const baselineDefaults: CalculatorInputs = useMemo(() => {
    const d = route.defaultInputs || {};
    const p = platformConfig;
    return {
      price: d.price ?? 49.99,
      shippingCharged: d.shippingCharged ?? 0,
      discount: d.discount ?? 0,
      cogs: d.cogs ?? 12.0,
      shippingCost: d.shippingCost ?? 5.0,
      referralFeePercent: p ? p.referralFeePercent : (d.referralFeePercent ?? 8.0),
      listingFeeFixed: p ? p.listingFeeFixed : (d.listingFeeFixed ?? 0),
      processingFeePercent: p ? p.processingFeePercent : (d.processingFeePercent ?? 2.9),
      processingFeeFixed: p ? p.processingFeeFixed : (d.processingFeeFixed ?? 0.3),
      affiliatePercent: p?.defaultAffiliatePercent ?? (d.affiliatePercent ?? 0),
      offsiteAdsPercent: p?.defaultOffsiteAdsPercent ?? (d.offsiteAdsPercent ?? 0),
      surchargePercent: d.surchargePercent ?? 0,
      refundRatePercent: d.refundRatePercent ?? 0,
      adSpendCpa: d.adSpendCpa ?? 10.0,
      additionalCostFixed: 0,
    };
  }, [route, platformConfig]);

  // Initial values merged from URL query or defaults
  const initialInputs: CalculatorInputs = useMemo(() => {
    let urlParams: URLSearchParams | null = null;
    if (typeof window !== 'undefined') {
      urlParams = new URLSearchParams(window.location.search);
    }

    const getParam = (key: string, fallback: number) => {
      if (!urlParams || !urlParams.has(key)) return fallback;
      const val = parseFloat(urlParams.get(key) || '');
      return isNaN(val) || !isFinite(val) || val < 0 ? fallback : val;
    };

    return {
      price: getParam('price', baselineDefaults.price),
      shippingCharged: getParam('ship_charge', baselineDefaults.shippingCharged),
      discount: getParam('discount', baselineDefaults.discount),
      cogs: getParam('cogs', baselineDefaults.cogs),
      shippingCost: getParam('ship_cost', baselineDefaults.shippingCost),
      referralFeePercent: getParam('ref_fee', baselineDefaults.referralFeePercent),
      listingFeeFixed: getParam('list_fee', baselineDefaults.listingFeeFixed),
      processingFeePercent: getParam('proc_fee', baselineDefaults.processingFeePercent),
      processingFeeFixed: getParam('proc_fixed', baselineDefaults.processingFeeFixed),
      affiliatePercent: getParam('affiliate', baselineDefaults.affiliatePercent),
      offsiteAdsPercent: getParam('offsite_ads', baselineDefaults.offsiteAdsPercent),
      surchargePercent: getParam('surcharge', baselineDefaults.surchargePercent),
      refundRatePercent: getParam('refund', baselineDefaults.refundRatePercent),
      adSpendCpa: getParam('cpa', baselineDefaults.adSpendCpa),
      additionalCostFixed: 0,
    };
  }, [baselineDefaults]);

  const [inputs, setInputs] = useState<CalculatorInputs>(initialInputs);
  const [activePreset, setActivePreset] = useState<string>('default');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'matrix' | 'waterfall' | 'media-rules'>('matrix');

  // New interactive states: Kill-Or-Scale Receipt Modal, Embed Modal, and Reverse Target Profit Slider
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState<boolean>(false);
  const [isReverseMode, setIsReverseMode] = useState<boolean>(false);
  const [targetNetProfit, setTargetNetProfit] = useState<number>(15.0);
  const [reverseApplied, setReverseApplied] = useState<boolean>(false);

  const { isStuck } = useStickyHudScroll();

  // Sync state if initialInputs changes
  useEffect(() => {
    setInputs(initialInputs);
  }, [initialInputs]);

  // Derived outputs
  const outputs = useMemo(() => calculateOrderMetrics(inputs), [inputs]);
  const sensitivityRows = useMemo(
    () => generateSensitivityMatrix(outputs.grossRevenue, outputs.grossProfitBeforeAds, outputs.breakEvenRoas),
    [outputs]
  );

  // Reverse Solver derivation
  const reverseResult = useMemo(
    () => calculateReversePriceForTargetNetProfit(targetNetProfit, inputs),
    [targetNetProfit, inputs]
  );

  const handleApplyReversePrice = () => {
    if (reverseResult.isAchievable && reverseResult.requiredRetailPrice > 0) {
      handleInputChange('price', reverseResult.requiredRetailPrice);
      setReverseApplied(true);
      setTimeout(() => setReverseApplied(false), 2000);
      trackEvent('reverse_target_price_applied', {
        platform: route.slug,
        target_profit: targetNetProfit,
        required_price: reverseResult.requiredRetailPrice,
      });
    }
  };

  // Track calculator usage with debounce
  useEffect(() => {
    debouncedTrackCalculation('calculator_used', {
      tool_slug: route.slug,
    });
  }, [route.slug]);

  // Handle Input Changes
  const handleInputChange = (field: keyof CalculatorInputs, value: number) => {
    const cleanVal = isNaN(value) || !isFinite(value) || value < 0 ? 0 : value;
    setInputs((prev) => ({ ...prev, [field]: cleanVal }));
  };

  // Curated Platform Presets
  const platformPresets = useMemo<PlatformPresetItem[]>(() => {
    if (platformConfig?.altPresets && platformConfig.altPresets.length > 0) {
      return platformConfig.altPresets.map((p: any) => ({
        id: p.id,
        name: p.label,
        referralFeePercent: p.referralFeePercent,
        processingFeePercent: p.processingFeePercent,
        processingFeeFixed: p.processingFeeFixed,
      }));
    }

    if (route.slug === 'dropshipping-profit-calculator') {
      return [
        {
          id: 'aliexpress-standard',
          name: 'AliExpress Direct',
          price: 49.99,
          cogs: 11.5,
          shippingCost: 5.5,
          adSpendCpa: 14.0,
          referralFeePercent: 0,
          processingFeePercent: 2.9,
          processingFeeFixed: 0.3,
          refundRatePercent: 4.0,
        },
        {
          id: 'cj-dropshipping',
          name: 'CJ Dropshipping Agent',
          price: 65.0,
          cogs: 16.0,
          shippingCost: 7.2,
          adSpendCpa: 18.0,
          referralFeePercent: 0,
          processingFeePercent: 2.9,
          processingFeeFixed: 0.3,
          refundRatePercent: 2.5,
        },
        {
          id: 'us-domestic-supplier',
          name: 'US Local Warehouse',
          price: 85.0,
          cogs: 26.0,
          shippingCost: 8.5,
          adSpendCpa: 22.0,
          referralFeePercent: 0,
          processingFeePercent: 2.9,
          processingFeeFixed: 0.3,
          refundRatePercent: 1.5,
        },
      ];
    }

    if (route.slug === 'tiktok-affiliate-profit-calculator') {
      return [
        {
          id: 'standard-10',
          name: '10% Creator Open Plan',
          affiliatePercent: 10,
          referralFeePercent: 8,
          price: 45.0,
          cogs: 10.0,
          shippingCost: 4.5,
          adSpendCpa: 0,
        },
        {
          id: 'target-15',
          name: '15% Targeted Creator Plan',
          affiliatePercent: 15,
          referralFeePercent: 8,
          price: 55.0,
          cogs: 12.0,
          shippingCost: 4.5,
          adSpendCpa: 0,
        },
        {
          id: 'vip-20',
          name: '20% VIP Influencer Deal',
          affiliatePercent: 20,
          referralFeePercent: 8,
          price: 75.0,
          cogs: 16.0,
          shippingCost: 5.0,
          adSpendCpa: 0,
        },
      ];
    }

    return [
      {
        id: 'low-ticket',
        name: 'Low-Ticket ($25)',
        price: 25.0,
        cogs: 6.0,
        shippingCost: 4.0,
        adSpendCpa: 6.5,
      },
      {
        id: 'mid-ticket',
        name: 'Mid-Ticket ($65)',
        price: 65.0,
        cogs: 16.0,
        shippingCost: 6.0,
        adSpendCpa: 16.0,
      },
      {
        id: 'high-ticket',
        name: 'High-Ticket ($150)',
        price: 150.0,
        cogs: 38.0,
        shippingCost: 10.0,
        adSpendCpa: 35.0,
      },
    ];
  }, [platformConfig, route.slug]);

  const handleApplyPreset = (preset: PlatformPresetItem) => {
    setActivePreset(preset.id);
    setInputs((prev) => ({
      ...prev,
      ...(preset.price !== undefined && { price: preset.price }),
      ...(preset.cogs !== undefined && { cogs: preset.cogs }),
      ...(preset.shippingCost !== undefined && { shippingCost: preset.shippingCost }),
      ...(preset.adSpendCpa !== undefined && { adSpendCpa: preset.adSpendCpa }),
      ...(preset.referralFeePercent !== undefined && { referralFeePercent: preset.referralFeePercent }),
      ...(preset.listingFeeFixed !== undefined && { listingFeeFixed: preset.listingFeeFixed }),
      ...(preset.processingFeePercent !== undefined && { processingFeePercent: preset.processingFeePercent }),
      ...(preset.processingFeeFixed !== undefined && { processingFeeFixed: preset.processingFeeFixed }),
      ...(preset.affiliatePercent !== undefined && { affiliatePercent: preset.affiliatePercent }),
      ...(preset.refundRatePercent !== undefined && { refundRatePercent: preset.refundRatePercent }),
    }));
    trackEvent('preset_applied', { platform: route.slug, preset_id: preset.id });
  };

  const handleApplyPresetInputs = (presetInputs: Partial<CalculatorInputs>) => {
    setInputs((prev) => ({ ...prev, ...presetInputs }));
  };

  const handleResetToOfficial = () => {
    setInputs(baselineDefaults);
    setActivePreset('default');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.search = '';
      window.history.replaceState({}, '', url.toString());
    }
    trackEvent('calculator_reset', { platform: route.slug });
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('price', inputs.price.toFixed(2));
      url.searchParams.set('cogs', inputs.cogs.toFixed(2));
      url.searchParams.set('ship_cost', inputs.shippingCost.toFixed(2));
      url.searchParams.set('cpa', inputs.adSpendCpa.toFixed(2));
      if (inputs.referralFeePercent) url.searchParams.set('ref_fee', inputs.referralFeePercent.toString());
      if (inputs.processingFeePercent) url.searchParams.set('proc_fee', inputs.processingFeePercent.toString());
      if (inputs.affiliatePercent) url.searchParams.set('affiliate', inputs.affiliatePercent.toString());

      window.history.replaceState({}, '', url.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      trackEvent('calculator_share', { platform: route.slug });
    }
  };

  const handleCopyBrief = () => {
    const platformName = platformConfig?.name || route.h1;
    const brief = `📊 ${platformName.toUpperCase()} MARGIN & FEE EXECUTIVE BRIEF (${route.targetKeyword || route.h1})
• Retail Selling Price: ${formatCurrency(outputs.grossRevenue, currencySymbol)}
• Landed Product COGS: ${formatCurrency(inputs.cogs, currencySymbol)} | Courier Freight: ${formatCurrency(inputs.shippingCost, currencySymbol)}
• Platform Take-Rate: ${formatCurrency(outputs.totalPlatformFees, currencySymbol)} (${formatPercent(outputs.effectiveTakeRatePercent)} effective)
  - Referral Fee: ${formatCurrency(outputs.referralFee, currencySymbol)} (${inputs.referralFeePercent}%)
  - Processing Fee: ${formatCurrency(outputs.processingFee, currencySymbol)} (${inputs.processingFeePercent}% + ${formatCurrency(inputs.processingFeeFixed, currencySymbol)})
  ${outputs.affiliateFee > 0 ? `- Affiliate Commission: ${formatCurrency(outputs.affiliateFee, currencySymbol)} (${inputs.affiliatePercent}%)\n` : ''}• Target Media CPA: ${formatCurrency(inputs.adSpendCpa, currencySymbol)} ➔ Realized ROAS: ${formatMultiplier(outputs.actualRoas)}
• Pre-Ad Contribution Margin: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} (${formatPercent(outputs.grossRevenue > 0 ? (outputs.grossProfitBeforeAds / outputs.grossRevenue) * 100 : 0)})
• Break-Even ROAS Floor: ${formatMultiplier(outputs.breakEvenRoas)} (Kill-Point CPA: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)})
• Net Cash Profit/Order: ${formatCurrency(outputs.netProfit, currencySymbol)} (${formatPercent(outputs.netMarginPercent)} Net Margin)
• POAS: ${formatMultiplier(outputs.currentPoas)} (${outputs.profitStatus === 'profitable' ? 'Cash Accretive' : 'Cash Dilutive'})
Generated via SwiftKitHub: https://swiftkithub.com${route.path}`;

    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
    trackEvent('brief_copied', { platform: route.slug });
  };

  const handleExportCsv = () => {
    const csvContent = [
      ['Metric', 'Value'],
      ['Retail Selling Price', outputs.grossRevenue.toFixed(2)],
      ['Landed Product COGS', inputs.cogs.toFixed(2)],
      ['Shipping & Packaging', inputs.shippingCost.toFixed(2)],
      ['Platform Referral Fee', outputs.referralFee.toFixed(2)],
      ['Payment Processing Fee', outputs.processingFee.toFixed(2)],
      ['Affiliate Fee', outputs.affiliateFee.toFixed(2)],
      ['Total Platform Deductions', outputs.totalPlatformFees.toFixed(2)],
      ['Effective Take Rate %', outputs.effectiveTakeRatePercent.toFixed(2)],
      ['Target Ad Spend CPA', inputs.adSpendCpa.toFixed(2)],
      ['Pre-Ad Contribution Margin', outputs.grossProfitBeforeAds.toFixed(2)],
      ['Break-Even ROAS Floor', outputs.breakEvenRoas !== null ? outputs.breakEvenRoas.toFixed(2) : 'N/A'],
      ['Net Cash Profit Per Order', outputs.netProfit.toFixed(2)],
      ['Net Margin %', outputs.netMarginPercent.toFixed(2)],
    ]
      .map((r) => r.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${route.slug}_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Alternative Platform Competitors
  const landedTotal = inputs.cogs + inputs.shippingCost;
  const competitors = useMemo(() => {
    const allPlatforms = [
      {
        id: 'shopify_us',
        name: 'Shopify',
        logo: <ShopifyIcon className="w-5 h-5 text-emerald-600" />,
        rateDisplay: '2.9% + $0.30',
        fee: inputs.price * 0.029 + 0.3,
        net: inputs.price - (inputs.price * 0.029 + 0.3) - landedTotal - inputs.adSpendCpa,
        slug: 'shopify-fee-calculator',
      },
      {
        id: 'tiktok_us',
        name: 'TikTok Shop US',
        logo: <TikTokIcon className="w-5 h-5" />,
        rateDisplay: '8.0% Flat',
        fee: inputs.price * 0.08,
        net: inputs.price - inputs.price * 0.08 - landedTotal - inputs.adSpendCpa,
        slug: 'tiktok-shop-fee-calculator-us',
      },
      {
        id: 'etsy_us',
        name: 'Etsy',
        logo: <EtsyIcon className="w-5 h-5 text-orange-600" />,
        rateDisplay: '6.5% + 3% + $0.45',
        fee: inputs.price * 0.065 + inputs.price * 0.03 + 0.25 + 0.2,
        net: inputs.price - (inputs.price * 0.065 + inputs.price * 0.03 + 0.45) - landedTotal - inputs.adSpendCpa,
        slug: 'etsy-fee-calculator',
      },
      {
        id: 'stripe_us',
        name: 'Stripe',
        logo: <StripeIcon className="w-5 h-5 text-indigo-600" />,
        rateDisplay: '2.9% + $0.30',
        fee: inputs.price * 0.029 + 0.3,
        net: inputs.price - (inputs.price * 0.029 + 0.3) - landedTotal - inputs.adSpendCpa,
        slug: 'stripe-fee-calculator',
      },
      {
        id: 'paypal_us',
        name: 'PayPal',
        logo: <PayPalIcon className="w-5 h-5 text-blue-600" />,
        rateDisplay: '3.49% + $0.49',
        fee: inputs.price * 0.0349 + 0.49,
        net: inputs.price - (inputs.price * 0.0349 + 0.49) - landedTotal - inputs.adSpendCpa,
        slug: 'paypal-fee-calculator',
      },
      {
        id: 'lemon_squeezy',
        name: 'Lemon Squeezy',
        logo: <LemonSqueezyIcon className="w-5 h-5 text-amber-600" />,
        rateDisplay: '5.0% + $0.50',
        fee: inputs.price * 0.05 + 0.5,
        net: inputs.price - (inputs.price * 0.05 + 0.5) - landedTotal - inputs.adSpendCpa,
        slug: 'lemon-squeezy-vs-gumroad-calculator',
      },
      {
        id: 'gumroad',
        name: 'Gumroad',
        logo: <GumroadIcon className="w-5 h-5 text-pink-600" />,
        rateDisplay: '10.0% Flat',
        fee: inputs.price * 0.1 + 0.5,
        net: inputs.price - (inputs.price * 0.1 + 0.5) - landedTotal - inputs.adSpendCpa,
        slug: 'lemon-squeezy-vs-gumroad-calculator',
      },
    ];

    const filtered = allPlatforms.filter((p) => p.id !== route.platformKey && p.slug !== route.slug);
    return filtered.slice(0, 3);
  }, [inputs.price, landedTotal, inputs.adSpendCpa, route.platformKey, route.slug]);

  const platformDisplayName = platformConfig?.name || route.h1.replace(/ Calculator.*/i, '').trim();

  const isProfit = outputs.netProfit > 0.05;
  const isLoss = outputs.netProfit < -0.05;
  const isBreakEven = !isProfit && !isLoss;

  let profitColor = 'text-[#F04438]';
  let statusText = 'Negative Return / Loss';

  if (isProfit) {
    profitColor = 'text-[#12B76A]';
    statusText = 'Profitable Order';
  } else if (isBreakEven) {
    profitColor = 'text-[#FFC21A]';
    statusText = 'Break-Even';
  }

  // 1. Preset Selector Row
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          FEE SCHEDULE PRESETS:
        </span>
        {platformPresets.map((p) => {
          const isActive = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">PLATFORM:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {platformDisplayName}
        </span>
      </div>
    </div>
  );

  // 2. Inputs Panel Card
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · UNIT PRICING &amp; PLATFORM DEDUCTIONS
          </span>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">Editable</span>
        </div>

        {/* Forward Price vs Reverse Target Profit Mode Selector */}
        <div className="mb-4 p-1 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setIsReverseMode(false)}
            className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all cursor-pointer ${
              !isReverseMode
                ? 'bg-white text-slate-900 font-bold shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Forward (Price ➔ Net Profit)
          </button>
          <button
            type="button"
            onClick={() => setIsReverseMode(true)}
            className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              isReverseMode
                ? 'bg-slate-900 text-[#FFC21A] font-bold shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Reverse (Target Profit ➔ Price)</span>
          </button>
        </div>

        {/* Reverse Target Profit Interactive Slider Workbench */}
        {isReverseMode && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-left space-y-3.5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-700" />
                <span className="font-bold text-xs uppercase tracking-wider text-amber-900">
                  Target Cash Profit Desired Per Unit
                </span>
              </div>
              <span className="font-mono text-base font-bold text-amber-950">
                {formatCurrency(targetNetProfit, currencySymbol)} <span className="text-xs font-normal text-amber-800">/unit</span>
              </span>
            </div>

            {/* Slider Control */}
            <div className="space-y-1.5">
              <input
                type="range"
                min={1}
                max={100}
                step={0.5}
                value={targetNetProfit}
                onChange={(e) => setTargetNetProfit(parseFloat(e.target.value) || 0)}
                className="w-full accent-amber-600 cursor-pointer h-2 bg-amber-200/90 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-amber-750">
                <span>{currencySymbol}1.00</span>
                <span>{currencySymbol}25.00</span>
                <span>{currencySymbol}50.00</span>
                <span>{currencySymbol}75.00</span>
                <span>{currencySymbol}100.00</span>
              </div>
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-amber-800 font-medium">Quick Targets:</span>
              {[5, 10, 15, 20, 25, 35, 50].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetNetProfit(t)}
                  className={`px-2 py-0.5 rounded-md font-mono text-[11px] transition-all cursor-pointer ${
                    targetNetProfit === t
                      ? 'bg-amber-900 text-white font-bold'
                      : 'bg-white border border-amber-300 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  {currencySymbol}{t}
                </button>
              ))}
            </div>

            {/* Live Reverse Calculation Result Card */}
            {reverseResult.isAchievable ? (
              <div className="pt-2 border-t border-amber-200/80 space-y-2.5">
                <div className="p-3 bg-white rounded-xl border border-amber-300/80 flex items-center justify-between shadow-xs">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                      Exact Retail Price to Charge
                    </div>
                    <div className="font-mono text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                      {formatCurrency(reverseResult.requiredRetailPrice, currencySymbol)}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Achieves <strong className="text-emerald-700 font-semibold">{formatPercent(reverseResult.netMarginPercent)} net margin</strong> (BE ROAS {formatMultiplier(reverseResult.breakEvenRoas)})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyReversePrice}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FFC21A] font-mono text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    {reverseApplied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{reverseApplied ? 'Applied!' : 'Apply Price'}</span>
                  </button>
                </div>

                <p className="text-[11px] text-amber-900/90 leading-relaxed font-sans">
                  💡 <strong>Formula Breakdown:</strong> To pocket <strong>{formatCurrency(targetNetProfit, currencySymbol)}</strong> cash in bank after <strong>{formatCurrency(reverseResult.totalPlatformFees, currencySymbol)}</strong> platform cuts ({reverseResult.combinedFeeRatePercent}% rate), <strong>{formatCurrency(reverseResult.totalFulfillmentCost, currencySymbol)}</strong> fulfillment/COGS, and <strong>{formatCurrency(reverseResult.totalMarketingCost, currencySymbol)}</strong> CPA, you must charge <strong>{formatCurrency(reverseResult.requiredRetailPrice, currencySymbol)}</strong>.
                </p>
              </div>
            ) : (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                ⚠️ {reverseResult.unachievableReason}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <NumberField
            id={`${route.slug}-price`}
            label="Retail Customer Price"
            value={inputs.price}
            onChange={(val) => handleInputChange('price', val)}
            prefix={currencySymbol}
            step={1}
            min={0}
            helpText="Gross selling price paid by customer"
          />

          <NumberField
            id={`${route.slug}-cogs`}
            label="Product Sourcing (COGS)"
            value={inputs.cogs}
            onChange={(val) => handleInputChange('cogs', val)}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Landed inventory manufacturing cost"
          />

          <NumberField
            id={`${route.slug}-shippingCost`}
            label="Shipping & Packaging"
            value={inputs.shippingCost}
            onChange={(val) => handleInputChange('shippingCost', val)}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Box, tape, label & postage fees"
          />

          <NumberField
            id={`${route.slug}-adSpendCpa`}
            label="Target Ad Spend / CPA"
            value={inputs.adSpendCpa}
            onChange={(val) => handleInputChange('adSpendCpa', val)}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Blended cost per paid acquisition"
          />

          <NumberField
            id={`${route.slug}-referralFee`}
            label="Marketplace Referral Rate"
            value={inputs.referralFeePercent}
            onChange={(val) => handleInputChange('referralFeePercent', val)}
            suffix="%"
            step={0.1}
            min={0}
            max={100}
            helpText="Category platform cut (e.g. 8% TikTok, 6.5% Etsy)"
          />

          <NumberField
            id={`${route.slug}-procFee`}
            label="Card Processing Rate"
            value={inputs.processingFeePercent}
            onChange={(val) => handleInputChange('processingFeePercent', val)}
            suffix="%"
            step={0.1}
            min={0}
            max={100}
            helpText="Stripe, Shopify or merchant gateway %"
          />

          <NumberField
            id={`${route.slug}-procFixed`}
            label="+ Fixed Transaction Fee"
            value={inputs.processingFeeFixed}
            onChange={(val) => handleInputChange('processingFeeFixed', val)}
            prefix={currencySymbol}
            step={0.05}
            min={0}
            helpText="Flat fee per successful charge (e.g. $0.30)"
          />

          <NumberField
            id={`${route.slug}-affiliate`}
            label="Affiliate / Creator Split"
            value={inputs.affiliatePercent}
            onChange={(val) => handleInputChange('affiliatePercent', val)}
            suffix="%"
            step={1}
            min={0}
            max={100}
            helpText="TikTok creator commission percentage"
          />
        </div>

        {/* Expandable Advanced Overrides */}
        <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Shipping charged, discount &amp; refund drag</span>
            </div>
            {isAdvancedOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {isAdvancedOpen && (
            <div className="grid grid-cols-2 gap-3 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
              <NumberField
                id={`${route.slug}-shipCharge`}
                label="Customer Shipping Charged"
                value={inputs.shippingCharged}
                onChange={(val) => handleInputChange('shippingCharged', val)}
                prefix={currencySymbol}
                step={0.5}
                min={0}
                helpText="Shipping revenue collected at checkout"
              />
              <NumberField
                id={`${route.slug}-discount`}
                label="Coupon / Voucher Discount"
                value={inputs.discount}
                onChange={(val) => handleInputChange('discount', val)}
                prefix={currencySymbol}
                step={0.5}
                min={0}
                helpText="Dollar discount deducted from retail price"
              />
              <NumberField
                id={`${route.slug}-refundRate`}
                label="Return / Refund Reserve"
                value={inputs.refundRatePercent}
                onChange={(val) => handleInputChange('refundRatePercent', val)}
                suffix="%"
                step={0.5}
                min={0}
                max={50}
                helpText="Proportion of orders refunded"
              />
              <NumberField
                id={`${route.slug}-surcharge`}
                label="Regulatory / Cross-Border Fee"
                value={inputs.surchargePercent}
                onChange={(val) => handleInputChange('surchargePercent', val)}
                suffix="%"
                step={0.5}
                min={0}
                max={30}
                helpText="International or offsite ads surcharge"
              />
            </div>
          )}
        </div>
      </div>

      {/* Preset Status Footer */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>
          Schedule: <strong className="text-[var(--ink)]">{platformDisplayName}</strong>
        </span>
        <button
          type="button"
          onClick={handleResetToOfficial}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          Reset to official rates
        </button>
      </div>
    </div>
  );

  // 3. Results Panel Card
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Result Hero Headline: Vibrant Green / Red / Yellow Net Profit */}
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              MODELED NET CASH PROFIT / ORDER
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{statusText}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div
              className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}
            >
              {outputs.netProfit >= 0 ? '+' : ''}
              {formatCurrency(outputs.netProfit, currencySymbol)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{formatPercent(outputs.netMarginPercent)} Net Margin</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatMultiplier(outputs.breakEvenRoas)} BE ROAS</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${outputs.profitStatus === 'profitable' ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {outputs.profitStatus === 'profitable' ? 'Cash Accretive' : 'Cash Dilutive'}
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Break-Even ROAS"
            value={formatMultiplier(outputs.breakEvenRoas)}
            subnote="Minimum target"
            formula="Price ÷ Contribution"
            tooltipText="Minimum advertising return on ad spend required to not lose money after all deductions."
          />
          <KpiTile
            label="Platform Take-Rate"
            value={formatPercent(outputs.effectiveTakeRatePercent)}
            subnote={formatCurrency(outputs.totalPlatformFees, currencySymbol)}
            formula="Total Fees ÷ Revenue"
            tooltipText="Effective platform percentage cut, including percentage referral and fixed card fees."
          />
          <KpiTile
            label="Pre-Ad Margin"
            value={formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}
            subnote={`${formatPercent(outputs.grossRevenue > 0 ? (outputs.grossProfitBeforeAds / outputs.grossRevenue) * 100 : 0)} of retail`}
            formula="Price - COGS - Fees"
            tooltipText="Cash available per order before media ad spend is deducted."
          />
          <KpiTile
            label="Current POAS"
            value={formatMultiplier(outputs.currentPoas)}
            subnote={outputs.currentPoas !== null && outputs.currentPoas >= 1.0 ? '≥ 1.0x Healthy' : '< 1.0x Deficit'}
            formula="Contribution ÷ Ad CPA"
            tooltipText="Profit On Ad Spend. POAS above 1.0x means your order contribution exceeds your ad cost."
          />
        </div>

        {/* Viral Fee Leakage Shock Callout */}
        {outputs.totalPlatformFees > 0 && (
          <div className="mb-4 p-3.5 rounded-[16px] bg-gradient-to-r from-amber-50 via-red-50/40 to-amber-50/20 border border-amber-300/80 shadow-2xs text-left">
            <div className="flex items-start gap-2.5">
              <span className="text-xl shrink-0 mt-0.5" aria-hidden="true">💸</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-full">
                    Platform Fee Leakage Alert
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-500">
                    Scaled @ 500 orders/mo
                  </span>
                </div>
                <div className="font-display font-extrabold text-base sm:text-lg text-slate-900 mt-1">
                  You surrender <span className="text-[#F04438]">{formatCurrency(outputs.totalPlatformFees * 6000, currencySymbol)}</span>/yr to platform &amp; gateway cuts
                </div>
                <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                  Every order loses <strong>{formatCurrency(outputs.totalPlatformFees, currencySymbol)}</strong> ({formatPercent(outputs.effectiveTakeRatePercent)} of revenue). Raising AOV with product bundles recaptures this margin directly into net profit.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Unit Economics Transparent Deduction Ledger */}
        <div className="rounded-[16px] bg-white border border-[var(--line)] p-4 shadow-2xs space-y-2 text-xs sm:text-sm font-sans mb-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
            <span>Transaction Item</span>
            <span>Order Value</span>
          </div>

          <div className="flex justify-between items-center text-slate-700">
            <span>Customer Retail Checkout</span>
            <span className="font-semibold text-slate-900 tabular-nums font-mono">
              +{formatCurrency(outputs.grossRevenue, currencySymbol)}
            </span>
          </div>

          <div className="flex justify-between items-center text-slate-600">
            <span>Product Sourcing (COGS)</span>
            <span className="text-[#F04438] font-medium tabular-nums font-mono">
              -{formatCurrency(inputs.cogs, currencySymbol)}
            </span>
          </div>

          {inputs.shippingCost > 0 && (
            <div className="flex justify-between items-center text-slate-600">
              <span>Shipping &amp; Fulfillment</span>
              <span className="text-[#F04438] font-medium tabular-nums font-mono">
                -{formatCurrency(inputs.shippingCost, currencySymbol)}
              </span>
            </div>
          )}

          {outputs.referralFee > 0 && (
            <div className="flex justify-between items-center text-slate-600">
              <span>Platform Referral Fee ({inputs.referralFeePercent}%)</span>
              <span className="text-[#F04438] font-medium tabular-nums font-mono">
                -{formatCurrency(outputs.referralFee, currencySymbol)}
              </span>
            </div>
          )}

          {outputs.processingFee > 0 && (
            <div className="flex justify-between items-center text-slate-600">
              <span>Card Processing ({inputs.processingFeePercent}% + {formatCurrency(inputs.processingFeeFixed, currencySymbol)})</span>
              <span className="text-[#F04438] font-medium tabular-nums font-mono">
                -{formatCurrency(outputs.processingFee, currencySymbol)}
              </span>
            </div>
          )}

          {outputs.affiliateFee > 0 && (
            <div className="flex justify-between items-center text-slate-600">
              <span>Creator Affiliate Cut ({inputs.affiliatePercent}%)</span>
              <span className="text-[#F04438] font-medium tabular-nums font-mono">
                -{formatCurrency(outputs.affiliateFee, currencySymbol)}
              </span>
            </div>
          )}

          {inputs.adSpendCpa > 0 && (
            <div className="flex justify-between items-center text-slate-600">
              <span>Target Paid Ad Spend (CPA)</span>
              <span className="text-[#F04438] font-medium tabular-nums font-mono">
                -{formatCurrency(inputs.adSpendCpa, currencySymbol)}
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex justify-between items-center font-bold text-slate-900">
            <span>Net Take-Home Cash</span>
            <span className={`tabular-nums font-mono text-sm ${outputs.netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {outputs.netProfit >= 0 ? '+' : ''}{formatCurrency(outputs.netProfit, currencySymbol)}
            </span>
          </div>
        </div>

        {/* Alternative Platform Showdown */}
        <div className="rounded-[16px] bg-white border border-[var(--line)] p-3.5 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--ink-3)]">
              Alternative Platform Net Margin Showdown
            </span>
            <span className="text-[10px] font-mono text-[var(--ink-3)]">Dynamic live model</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {competitors.map((c) => (
              <a
                key={c.name}
                href={`/${c.slug}`}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-[#FFC21A] transition-all bg-slate-50/50 hover:bg-white text-left group cursor-pointer block"
                title={`Open ${c.name} Fee Calculator`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="p-1 rounded-md bg-white border border-slate-200 group-hover:border-[#FFC21A] shrink-0">
                    {c.logo}
                  </div>
                  <span className="font-semibold text-xs text-slate-900 truncate">{c.name}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-500 tabular-nums">Fee: {formatCurrency(c.fee, currencySymbol)}</div>
                <div className={`font-mono text-xs font-bold tabular-nums ${c.net > 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                  Net: {formatCurrency(c.net, currencySymbol)}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Actions Row */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyBrief}
          className="flex-1 min-h-[44px] px-4 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] border border-[#E5CE52] font-display font-bold text-xs sm:text-[14px] shadow-xs active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-[#14120A]" /> : <Copy className="w-4 h-4 text-[#14120A]" />}
          <span>{copiedBrief ? 'Copied Brief!' : 'Copy Executive Brief'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsReceiptModalOpen(true)}
          className="min-h-[44px] px-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-[#FFC21A] font-mono text-xs font-bold border border-slate-800 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
          title="Generate Kill-Or-Scale terminal PNG receipt"
        >
          <Receipt className="w-3.5 h-3.5 text-[#FFC21A]" />
          <span>Audit Receipt</span>
        </button>

        <button
          type="button"
          onClick={() => setIsEmbedModalOpen(true)}
          className="min-h-[44px] px-3.5 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Embed this interactive calculator on your blog"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Embed</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="min-h-[44px] px-3.5 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5 text-[var(--ink)]" />}
          <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] px-3.5 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Export CSV audit file"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CSV</span>
        </button>
      </div>
    </div>
  );

  // 4. Analysis Tabs Panel
  const analysisTabs = (
    <div className="w-full space-y-4">
      {/* Tab Controls Bar */}
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveAnalysisTab('matrix')}
          className={`px-4 py-2 rounded-full font-mono text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
            activeAnalysisTab === 'matrix'
              ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>ROAS Scaling Matrix</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAnalysisTab('waterfall')}
          className={`px-4 py-2 rounded-full font-mono text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
            activeAnalysisTab === 'waterfall'
              ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Revenue Allocation Waterfall</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAnalysisTab('media-rules')}
          className={`px-4 py-2 rounded-full font-mono text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
            activeAnalysisTab === 'media-rules'
              ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Media Buyer Ad Rules &amp; Cushion</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeAnalysisTab === 'matrix' && (
        <div className="animate-in fade-in duration-150">
          <SensitivityMatrixTable rows={sensitivityRows} currencySymbol={currencySymbol} />
        </div>
      )}

      {activeAnalysisTab === 'waterfall' && (
        <div className="animate-in fade-in duration-150">
          <StackedBreakdownBar outputs={outputs} currencySymbol={currencySymbol} />
        </div>
      )}

      {activeAnalysisTab === 'media-rules' && (
        <div className="animate-in fade-in duration-150">
          <BreakEvenAdvancedEngine
            inputs={inputs}
            outputs={outputs}
            currencySymbol={currencySymbol}
            onApplyPreset={handleApplyPresetInputs}
          />
        </div>
      )}
    </div>
  );

  return (
    <>
      <ToolPageTemplate
        route={route}
      mode="unit-order"
      onModeChange={() => {}}
      showModeToggle={false}
      onReset={handleResetToOfficial}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      stickyHud={
        isStuck ? (
          <div className="fixed top-14 left-0 right-0 z-40 bg-[#111113]/95 backdrop-blur-md border-b border-white/10 px-4 py-2.5 text-white flex items-center justify-between shadow-xl transition-all">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs font-mono text-slate-400">Net Profit:</span>
              <span className={`font-mono text-sm font-bold ${outputs.profitStatus === 'profitable' ? 'text-[#12B76A]' : outputs.profitStatus === 'warning' ? 'text-[#FFC21A]' : 'text-[#F04438]'}`}>
                {outputs.netProfit >= 0 ? '+' : ''}{formatCurrency(outputs.netProfit, currencySymbol)}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-xs font-mono text-slate-400">Margin:</span>
              <span className="font-mono text-xs font-semibold text-white">
                {formatPercent(outputs.netMarginPercent)}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-xs font-mono text-slate-400">BE ROAS:</span>
              <span className="font-mono text-xs font-semibold text-[#FFC21A]">
                {formatMultiplier(outputs.breakEvenRoas)}
              </span>
            </div>
            <button
              onClick={handleCopyLink}
              className="px-3 py-1 bg-[#FFC21A] text-[#111113] rounded-full text-xs font-bold font-mono hover:bg-white transition-all cursor-pointer"
            >
              {copiedLink ? 'Copied' : 'Share'}
            </button>
          </div>
        ) : null
      }
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      guideSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} showRelatedLinks={false} />}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
    />

    <ReceiptCanvasModal
      isOpen={isReceiptModalOpen}
      onClose={() => setIsReceiptModalOpen(false)}
      inputs={inputs}
      outputs={outputs}
      platformName={platformDisplayName}
      currencySymbol={currencySymbol}
      toolTitle={route.h1 || route.title}
    />

    <EmbedModal
      isOpen={isEmbedModalOpen}
      onClose={() => setIsEmbedModalOpen(false)}
      toolName={route.h1 || route.targetKeyword || 'Calculator'}
      toolPath={route.path}
      currencySymbol={currencySymbol}
    />
  </>
);
};
