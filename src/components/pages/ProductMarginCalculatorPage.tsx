import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { ProductMarginSeoSection } from '../calculator/ProductMarginSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { NumberField } from '../tool-template/NumberField';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateProductMarginMetrics,
  calculateOrderMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import {
  Copy,
  Check,
  Share2,
  Download,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  BarChart3,
  TrendingUp,
  Target,
  Layers,
  Scale,
  Package,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';

interface ProductMarginCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type SolverMode = 'cost-and-price' | 'cost-and-margin' | 'cost-and-markup';

interface MarginPreset {
  id: string;
  name: string;
  sector: string;
  cost: number;
  price: number;
  targetMargin: number;
  targetMarkup: number;
  shipping: number;
  packaging: number;
  marketing: number;
  feePercent: number;
  feeFixed: number;
  monthlyOverhead: number;
  monthlyUnits: number;
}

const MARGIN_PRESETS: MarginPreset[] = [
  {
    id: 'dtc-apparel',
    name: 'DTC Apparel',
    sector: 'Fashion & Clothing',
    cost: 22.00,
    price: 68.00,
    targetMargin: 67.6,
    targetMarkup: 209.1,
    shipping: 6.00,
    packaging: 1.50,
    marketing: 24.00,
    feePercent: 2.9,
    feeFixed: 0.30,
    monthlyOverhead: 4500.00,
    monthlyUnits: 350,
  },
  {
    id: 'beauty-cosmetics',
    name: 'Beauty & Skincare',
    sector: 'Personal Care & Cosmetics',
    cost: 12.00,
    price: 54.00,
    targetMargin: 77.8,
    targetMarkup: 350.0,
    shipping: 4.50,
    packaging: 2.00,
    marketing: 18.00,
    feePercent: 2.9,
    feeFixed: 0.30,
    monthlyOverhead: 3500.00,
    monthlyUnits: 500,
  },
  {
    id: 'consumer-electronics',
    name: 'Electronics & Tech',
    sector: 'Consumer Tech',
    cost: 65.00,
    price: 119.00,
    targetMargin: 45.4,
    targetMarkup: 83.1,
    shipping: 8.50,
    packaging: 2.50,
    marketing: 28.00,
    feePercent: 2.9,
    feeFixed: 0.30,
    monthlyOverhead: 6000.00,
    monthlyUnits: 250,
  },
  {
    id: 'food-beverage',
    name: 'Packaged Food & CPG',
    sector: 'Packaged CPG',
    cost: 8.50,
    price: 24.00,
    targetMargin: 64.6,
    targetMarkup: 182.4,
    shipping: 5.00,
    packaging: 1.20,
    marketing: 7.50,
    feePercent: 2.9,
    feeFixed: 0.30,
    monthlyOverhead: 2500.00,
    monthlyUnits: 600,
  },
  {
    id: 'b2b-wholesale',
    name: 'B2B Wholesale',
    sector: 'Distribution & Supplies',
    cost: 45.00,
    price: 65.00,
    targetMargin: 30.8,
    targetMarkup: 44.4,
    shipping: 0.00,
    packaging: 1.00,
    marketing: 5.00,
    feePercent: 2.5,
    feeFixed: 0.30,
    monthlyOverhead: 5000.00,
    monthlyUnits: 400,
  },
  {
    id: 'luxury-goods',
    name: 'Luxury & Jewelry',
    sector: 'Fine Jewelry & Watches',
    cost: 35.00,
    price: 175.00,
    targetMargin: 80.0,
    targetMarkup: 400.0,
    shipping: 12.00,
    packaging: 6.00,
    marketing: 45.00,
    feePercent: 2.9,
    feeFixed: 0.30,
    monthlyOverhead: 4000.00,
    monthlyUnits: 150,
  },
];

const PRODUCT_MARGIN_TAKEAWAYS = [
  'Gross Margin vs Markup Distinction: Clarifies the difference between margin (profit / revenue) and markup (profit / cost) to avoid destructive retail underpricing.',
  'True Landed Unit Profit: Subtracts merchant payment fees, customer delivery shipping, packaging, and digital ad acquisition costs to reveal take-home operating cash.',
  'Wholesale & Retail Keystone Pricing: Models multi-tier pricing structures to safeguard profitability across direct-to-consumer and wholesale retail channels.',
];

export const ProductMarginCalculatorPage: React.FC<ProductMarginCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Solver Mode
  const [mode, setMode] = useState<SolverMode>('cost-and-price');
  const [activePreset, setActivePreset] = useState<string>('dtc-apparel');

  // Primary Inputs
  const [cost, setCost] = useState<number>(35.00);
  const [price, setPrice] = useState<number>(85.00);
  const [targetMargin, setTargetMargin] = useState<number>(50.0);
  const [targetMarkup, setTargetMarkup] = useState<number>(100.0);

  // Optional Variable Logistics & Fulfillment Deductions
  const [showAdvancedCosts, setShowAdvancedCosts] = useState<boolean>(false);
  const [shippingCost, setShippingCost] = useState<number>(5.50);
  const [packagingCost, setPackagingCost] = useState<number>(1.50);
  const [processingFeePercent, setProcessingFeePercent] = useState<number>(2.9);
  const [processingFeeFixed, setProcessingFeeFixed] = useState<number>(0.30);
  const [marketingCost, setMarketingCost] = useState<number>(18.00);

  // Optional Fixed Monthly Overhead & Volume
  const [showOverhead, setShowOverhead] = useState<boolean>(false);
  const [monthlyOverhead, setMonthlyOverhead] = useState<number>(3500.00);
  const [monthlyUnits, setMonthlyUnits] = useState<number>(300);

  // UI state
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'benchmarks' | 'waterfall' | 'wholesale' | 'breakeven'>('benchmarks');

  // Mobile Sticky HUD
  const [showStickyHud, setShowStickyHud] = useState<boolean>(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleScroll = () => {
      setShowStickyHud(window.scrollY > 380);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Read URL params on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlMode = params.get('mode') as SolverMode;
      if (urlMode && ['cost-and-price', 'cost-and-margin', 'cost-and-markup'].includes(urlMode)) {
        setMode(urlMode);
      }
      if (params.get('cost')) setCost(parseFloat(params.get('cost')!) || 35.00);
      if (params.get('price')) setPrice(parseFloat(params.get('price')!) || 85.00);
      if (params.get('margin')) setTargetMargin(parseFloat(params.get('margin')!) || 50.0);
      if (params.get('markup')) setTargetMarkup(parseFloat(params.get('markup')!) || 100.0);
      if (params.get('shipping')) setShippingCost(parseFloat(params.get('shipping')!) || 5.50);
      if (params.get('marketing')) setMarketingCost(parseFloat(params.get('marketing')!) || 18.00);
      if (params.get('overhead')) setMonthlyOverhead(parseFloat(params.get('overhead')!) || 3500.00);
      if (params.get('units')) setMonthlyUnits(parseInt(params.get('units')!, 10) || 300);
    }
  }, []);

  // Update URL params statelessly
  const updateUrlParam = (key: string, value: string | number) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value.toString());
      } else {
        url.searchParams.delete(key);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Apply Industry Preset
  const handleSelectPreset = (preset: MarginPreset) => {
    setActivePreset(preset.id);
    setCost(preset.cost);
    setPrice(preset.price);
    setTargetMargin(preset.targetMargin);
    setTargetMarkup(preset.targetMarkup);
    setShippingCost(preset.shipping);
    setPackagingCost(preset.packaging);
    setMarketingCost(preset.marketing);
    setProcessingFeePercent(preset.feePercent);
    setProcessingFeeFixed(preset.feeFixed);
    setMonthlyOverhead(preset.monthlyOverhead);
    setMonthlyUnits(preset.monthlyUnits);
  };

  // Perform Calculation
  const metrics = useMemo(() => {
    return calculateProductMarginMetrics({
      mode,
      cost,
      price,
      targetMargin,
      targetMarkup,
      shippingCost: showAdvancedCosts ? shippingCost : 0,
      packagingCost: showAdvancedCosts ? packagingCost : 0,
      processingFeePercent: showAdvancedCosts ? processingFeePercent : 0,
      processingFeeFixed: showAdvancedCosts ? processingFeeFixed : 0,
      marketingCost: showAdvancedCosts ? marketingCost : 0,
      monthlyOverhead: showOverhead ? monthlyOverhead : 0,
      monthlyUnits: showOverhead ? monthlyUnits : 0,
    });
  }, [
    mode,
    cost,
    price,
    targetMargin,
    targetMarkup,
    showAdvancedCosts,
    shippingCost,
    packagingCost,
    processingFeePercent,
    processingFeeFixed,
    marketingCost,
    showOverhead,
    monthlyOverhead,
    monthlyUnits,
  ]);

  // Sync order inputs for Receipt Canvas modal
  const orderInputs: CalculatorInputs = useMemo(() => ({
    price: metrics.price,
    shippingCharged: 0,
    discount: 0,
    cogs: cost,
    shippingCost: showAdvancedCosts ? shippingCost : 0,
    referralFeePercent: 0,
    listingFeeFixed: 0,
    processingFeePercent: showAdvancedCosts ? processingFeePercent : 0,
    processingFeeFixed: showAdvancedCosts ? processingFeeFixed : 0,
    affiliatePercent: 0,
    offsiteAdsPercent: 0,
    surchargePercent: 0,
    refundRatePercent: 0,
    adSpendCpa: showAdvancedCosts ? marketingCost : 0,
  }), [
    metrics.price,
    cost,
    showAdvancedCosts,
    shippingCost,
    processingFeePercent,
    processingFeeFixed,
    marketingCost,
  ]);

  const orderOutputs: CalculatorOutputs = useMemo(() => {
    return calculateOrderMetrics(orderInputs);
  }, [orderInputs]);

  // Handle Mode Change
  const handleModeChange = (newMode: SolverMode) => {
    setMode(newMode);
    updateUrlParam('mode', newMode);
    if (newMode === 'cost-and-margin' && metrics.grossMarginPercent > 0) {
      setTargetMargin(parseFloat(metrics.grossMarginPercent.toFixed(1)));
    } else if (newMode === 'cost-and-markup' && metrics.markupPercent > 0) {
      setTargetMarkup(parseFloat(metrics.markupPercent.toFixed(1)));
    } else if (newMode === 'cost-and-price' && metrics.price > 0) {
      setPrice(parseFloat(metrics.price.toFixed(2)));
    }
  };

  // Reset to default
  const handleReset = () => {
    const def = MARGIN_PRESETS[0];
    handleSelectPreset(def);
    setMode('cost-and-price');
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  // Copy structured brief
  const handleCopyPlan = () => {
    const lines = [
      `📊 PRODUCT MARGIN & MARKUP AUDIT BRIEF (SwiftKitHub)`,
      `• Preset: ${MARGIN_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}`,
      `• Product Cost (COGS): ${formatCurrency(cost, currencySymbol)}`,
      `• Target Retail Selling Price: ${formatCurrency(metrics.price, currencySymbol)} (${(metrics.price / (cost || 1)).toFixed(2)}x cost multiplier)`,
      `• Gross Profit Spread: ${formatCurrency(metrics.grossProfit, currencySymbol)} (${formatPercent(metrics.grossMarginPercent)} gross margin)`,
      `• Applied Markup: ${formatPercent(metrics.markupPercent)}`,
      `• Variable Fulfillment & Fees: ${formatCurrency(metrics.totalVariableCost - cost, currencySymbol)} (Ship + Pack + Gateway)`,
      `• Customer Acquisition Ad CPA: ${formatCurrency(marketingCost, currencySymbol)}`,
      `• Net Cash Profit/Unit: ${metrics.netProfit >= 0 ? '+' : ''}${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} net margin)`,
      `• Break-Even Unit Volume: ${metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits} units/month` : 'Unattainable'} (@ ${formatCurrency(monthlyOverhead, currencySymbol)} fixed overhead)`,
      `• Projected Monthly Operating Profit: ${formatCurrency(metrics.projectedMonthlyNetProfit, currencySymbol)} (@ ${monthlyUnits} units)`,
      `Reconciled via SwiftKitHub: https://swiftkithub.com/product-margin-calculator`,
    ].join('\n');

    navigator.clipboard.writeText(lines).then(() => {
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2200);
    });
  };

  // Share calculation link
  const handleShareLink = () => {
    const params = new URLSearchParams({
      mode,
      cost: cost.toString(),
      price: price.toString(),
      margin: targetMargin.toString(),
      markup: targetMarkup.toString(),
      shipping: shippingCost.toString(),
      marketing: marketingCost.toString(),
      overhead: monthlyOverhead.toString(),
      units: monthlyUnits.toString(),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  // Export CSV
  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Unit / Details'],
      ['Calculation Mode', mode, 'Solver configuration'],
      ['Active Preset', activePreset, 'Industry profile'],
      ['Product Cost (COGS)', cost.toFixed(2), currencySymbol],
      ['Target Selling Price', metrics.price.toFixed(2), currencySymbol],
      ['Gross Profit Spread', metrics.grossProfit.toFixed(2), currencySymbol],
      ['Gross Margin Percent', `${metrics.grossMarginPercent.toFixed(2)}%`, 'Margin'],
      ['Applied Markup Percent', `${metrics.markupPercent.toFixed(2)}%`, 'Markup on cost'],
      ['Customer Shipping', shippingCost.toFixed(2), currencySymbol],
      ['Packaging & Inserts', packagingCost.toFixed(2), currencySymbol],
      ['Payment Gateway Processing', metrics.processingFee.toFixed(2), `${processingFeePercent}% + ${currencySymbol}${processingFeeFixed}`],
      ['Marketing CPA Allocation', marketingCost.toFixed(2), currencySymbol],
      ['Total Landed Variable Cost', metrics.totalVariableCost.toFixed(2), currencySymbol],
      ['Net Take-Home Cash Profit', metrics.netProfit.toFixed(2), currencySymbol],
      ['Net Margin Percent', `${metrics.netMarginPercent.toFixed(2)}%`, 'Net Take-Home'],
      ['Monthly Fixed Overhead', monthlyOverhead.toFixed(2), currencySymbol],
      ['Monthly Target Unit Volume', monthlyUnits.toString(), 'Orders/month'],
      ['Unit Overhead Absorption', metrics.unitOverhead.toFixed(2), currencySymbol],
      ['Operating Profit Per Unit', metrics.operatingProfitPerUnit.toFixed(2), currencySymbol],
      ['Break-Even Monthly Volume', metrics.breakEvenUnits !== null ? metrics.breakEvenUnits.toString() : 'N/A', 'Units to amortize overhead'],
      ['Projected Monthly Revenue', metrics.projectedMonthlyRevenue.toFixed(2), currencySymbol],
      ['Projected Monthly Net Profit', metrics.projectedMonthlyNetProfit.toFixed(2), currencySymbol],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `swiftkithub-product-margin-audit.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Profit Status Label
  const isLoss = metrics.netProfit < -0.05;
  const isBreakEven = Math.abs(metrics.netProfit) <= 0.05;
  const isTight = !isLoss && !isBreakEven && (metrics.grossMarginPercent < 35 || metrics.netMarginPercent < 15);

  let profitStatusLabel = 'Healthy Margin';
  if (isLoss) {
    profitStatusLabel = 'Negative Margin';
  } else if (isBreakEven) {
    profitStatusLabel = 'Break-Even Floor';
  } else if (isTight) {
    profitStatusLabel = 'Thin Margin Cushion';
  }

  // Margin vs Markup Benchmark Tiers
  const marginBenchmarkTiers = [
    { margin: 10, markup: 11.11, multiplier: '1.11x' },
    { margin: 15, markup: 17.65, multiplier: '1.18x' },
    { margin: 20, markup: 25.00, multiplier: '1.25x' },
    { margin: 25, markup: 33.33, multiplier: '1.33x' },
    { margin: 30, markup: 42.86, multiplier: '1.43x' },
    { margin: 33.33, markup: 50.00, multiplier: '1.50x' },
    { margin: 40, markup: 66.67, multiplier: '1.67x' },
    { margin: 50, markup: 100.00, multiplier: '2.00x (Keystone)' },
    { margin: 60, markup: 150.00, multiplier: '2.50x' },
    { margin: 70, markup: 233.33, multiplier: '3.33x' },
    { margin: 75, markup: 300.00, multiplier: '4.00x' },
    { margin: 80, markup: 400.00, multiplier: '5.00x' },
  ];

  // Wholesale Pricing Tiers
  const wholesaleTiers = [
    { tier: 'Single Unit', qty: 1, discountPct: 0 },
    { tier: 'Small Pack', qty: 5, discountPct: 5 },
    { tier: 'Retail Pack', qty: 25, discountPct: 10 },
    { tier: 'Wholesale Box', qty: 100, discountPct: 15 },
    { tier: 'Distributor Case', qty: 500, discountPct: 20 },
    { tier: 'Master Pallet', qty: 1000, discountPct: 25 },
  ];

  // Revenue Allocation Fractions for Stacked Bar
  const revenueDenominator = metrics.price > 0 ? metrics.price : 1;
  const costPct = Math.min(100, Math.max(0, (cost / revenueDenominator) * 100));
  const shippingPct = Math.min(100, Math.max(0, (shippingCost / revenueDenominator) * 100));
  const packagingPct = Math.min(100, Math.max(0, (packagingCost / revenueDenominator) * 100));
  const processingPct = Math.min(100, Math.max(0, (metrics.processingFee / revenueDenominator) * 100));
  const marketingPct = Math.min(100, Math.max(0, (marketingCost / revenueDenominator) * 100));
  const netProfitPct = metrics.netProfit > 0 ? Math.min(100, Math.max(0, (metrics.netProfit / revenueDenominator) * 100)) : 0;

  // Sticky HUD for mobile
  const stickyHud = showStickyHud ? (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[540px] bg-[#110E1B]/95 text-white backdrop-blur-md px-5 py-3 rounded-[16px] shadow-[0_12px_36px_rgba(0,0,0,0.35)] border border-white/10 flex items-center justify-between font-sans">
      <div>
        <span className="block text-[11px] text-[#A29DB8] font-medium font-mono">NET TAKE-HOME</span>
        <div className="text-[17px] sm:text-[19px] font-bold text-white tabular-nums font-mono">
          {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)}
          <span className="text-[12px] font-medium text-[#A29DB8] ml-1.5">
            ({metrics.netMarginPercent.toFixed(1)}%)
          </span>
        </div>
      </div>
      <div className="text-right">
        <span className="block text-[11px] text-[#A29DB8] font-medium font-mono">RETAIL PRICE</span>
        <span className="text-[14px] sm:text-[15px] font-bold text-white tabular-nums font-mono">
          {formatCurrency(metrics.price, currencySymbol)}
        </span>
      </div>
      <button
        type="button"
        onClick={handleShareLink}
        className="ml-2 px-3 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[12px] font-semibold transition-colors cursor-pointer"
      >
        {copiedLink ? 'Copied' : 'Share'}
      </button>
    </div>
  ) : null;

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1 || 'Product Margin & Markup Calculator'}
      currencySymbol={currencySymbol}
      badgeText="2027 Unit Economics Engine"
      onReset={handleReset}
      onShare={handleShareLink}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      recommendedRail={
        <RecommendedToolsRail
          currentSlug="product-margin-calculator"
          categorySlug="ecommerce-shopify-calculators"
          toolSlugs={[
            'shopify-fee-calculator',
            'break-even-roas-calculator',
            'tiktok-shop-fee-calculator-us',
          ]}
        />
      }
      guideSection={
        <GuideAccordion
          title="The 2027 E-Commerce Product Margin & Pricing Guide: Gross Margin, Markup & Keystone Math"
          takeaways={PRODUCT_MARGIN_TAKEAWAYS}
        >
          <ProductMarginSeoSection
            cost={cost}
            price={metrics.price}
            targetMargin={targetMargin}
            targetMarkup={targetMarkup}
            grossProfit={metrics.grossProfit}
            grossMarginPercent={metrics.grossMarginPercent}
            markupPercent={metrics.markupPercent}
            netProfit={metrics.netProfit}
            netMarginPercent={metrics.netMarginPercent}
            breakEvenUnits={metrics.breakEvenUnits}
            currencySymbol={currencySymbol}
            totalVariableCost={metrics.totalVariableCost}
            monthlyOverhead={monthlyOverhead}
            showFaqs={true}
          />
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <div className="space-y-8">
        {/* Dual-Card High-Impact Studio Workbench */}
        <section aria-label="Product Margin Studio Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Input Studio (7 cols on desktop) */}
            <div className="lg:col-span-7 bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between text-left">
              <div>
                {/* Header & Reset */}
                <div className="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#110E1B] shrink-0" />
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                      Pricing &amp; Margin Studio
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[12px] font-semibold text-[#86829A] hover:text-[#110E1B] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Operating Model Presets Track */}
                <div className="mt-4">
                  <label className="block text-[13px] font-bold text-[#110E1B] mb-2">
                    Industry Model Presets
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC] gap-1">
                    {MARGIN_PRESETS.map((preset) => {
                      const active = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className={`h-[38px] rounded-[9px] text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center truncate px-1.5 ${
                            active
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                          title={`${preset.name}: ${preset.targetMargin}% target margin`}
                        >
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Solver Mode Switcher */}
                <div className="mt-4">
                  <label className="block text-[13px] font-bold text-[#110E1B] mb-2">
                    Solver Objective
                  </label>

                  <div className="grid grid-cols-3 p-1 bg-[#F4F1FA] rounded-[10px] border border-[#DCD8EC] gap-1">
                    {[
                      { id: 'cost-and-price', label: 'Cost & Price' },
                      { id: 'cost-and-margin', label: 'Target Margin %' },
                      { id: 'cost-and-markup', label: 'Target Markup %' },
                    ].map((m) => {
                      const active = mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleModeChange(m.id as SolverMode)}
                          className={`h-[36px] rounded-[8px] text-[12px] sm:text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center truncate px-2 ${
                            active
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary 2-Column Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <NumberField
                    id="margin-cost"
                    label="Product Cost (COGS)"
                    value={cost}
                    onChange={(val) => {
                      setCost(val);
                      updateUrlParam('cost', val);
                    }}
                    prefix={currencySymbol}
                    step={1}
                    min={0}
                    helperText="Unit manufacturing, landed freight & packaging"
                  />

                  {mode === 'cost-and-price' && (
                    <NumberField
                      id="margin-price"
                      label="Selling Price (Retail)"
                      value={price}
                      onChange={(val) => {
                        setPrice(val);
                        updateUrlParam('price', val);
                      }}
                      prefix={currencySymbol}
                      step={1}
                      min={0}
                      helperText="Customer retail price or catalog sticker"
                    />
                  )}

                  {mode === 'cost-and-margin' && (
                    <div>
                      <NumberField
                        id="margin-targetMargin"
                        label="Target Gross Margin (%)"
                        value={targetMargin}
                        onChange={(val) => {
                          setTargetMargin(val);
                          updateUrlParam('margin', val);
                        }}
                        suffix="%"
                        step={1}
                        min={0}
                        max={99.9}
                        helperText="Profit percentage of retail price (e.g. 50%)"
                      />
                      <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
                        <span className="text-[10px] font-mono font-bold text-[#86829A] uppercase tracking-wider shrink-0">
                          Quick:
                        </span>
                        {[20, 30, 40, 50, 60, 75, 80].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              setTargetMargin(m);
                              updateUrlParam('margin', m);
                            }}
                            className={`px-2 py-0.5 rounded-[6px] text-[11px] font-mono font-semibold transition-all cursor-pointer shrink-0 ${
                              targetMargin === m
                                ? 'bg-[#6929EC] text-white shadow-xs font-bold'
                                : 'bg-[#FAF9FD] text-[#4E4A60] border border-[#DCD8EC] hover:text-[#110E1B]'
                            }`}
                          >
                            {m}%
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {mode === 'cost-and-markup' && (
                    <div>
                      <NumberField
                        id="margin-targetMarkup"
                        label="Target Markup (%)"
                        value={targetMarkup}
                        onChange={(val) => {
                          setTargetMarkup(val);
                          updateUrlParam('markup', val);
                        }}
                        suffix="%"
                        step={5}
                        min={0}
                        helperText="Percentage added on top of cost basis"
                      />
                      <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
                        <span className="text-[10px] font-mono font-bold text-[#86829A] uppercase tracking-wider shrink-0">
                          Quick:
                        </span>
                        {[25, 50, 100, 150, 200, 300, 400].map((mk) => (
                          <button
                            key={mk}
                            type="button"
                            onClick={() => {
                              setTargetMarkup(mk);
                              updateUrlParam('markup', mk);
                            }}
                            className={`px-2 py-0.5 rounded-[6px] text-[11px] font-mono font-semibold transition-all cursor-pointer shrink-0 ${
                              targetMarkup === mk
                                ? 'bg-[#6929EC] text-white shadow-xs font-bold'
                                : 'bg-[#FAF9FD] text-[#4E4A60] border border-[#DCD8EC] hover:text-[#110E1B]'
                            }`}
                          >
                            {mk}%
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Collapsible Section 1: Fulfillment, Fees & Ad Marketing */}
                <div className="mt-4 pt-3 border-t border-[#DCD8EC]">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedCosts(!showAdvancedCosts)}
                    className="flex items-center justify-between w-full text-[12.5px] font-semibold text-[#5E5B70] hover:text-[#110E1B] cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#6929EC]" />
                      <span>Fulfillment, payment gateway &amp; ad marketing deductions</span>
                    </div>
                    {showAdvancedCosts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showAdvancedCosts && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 pt-3 border-t border-[#DCD8EC] animate-in slide-in-from-top-1 duration-150">
                      <NumberField
                        id="margin-shipping"
                        label="Customer Shipping"
                        value={shippingCost}
                        onChange={(val) => {
                          setShippingCost(val);
                          updateUrlParam('shipping', val);
                        }}
                        prefix={currencySymbol}
                        step={0.5}
                        min={0}
                        helperText="Courier freight & parcel delivery"
                      />
                      <NumberField
                        id="margin-packaging"
                        label="Packaging & Inserts"
                        value={packagingCost}
                        onChange={(val) => setPackagingCost(val)}
                        prefix={currencySymbol}
                        step={0.25}
                        min={0}
                        helperText="Custom box, tissue & collateral"
                      />
                      <NumberField
                        id="margin-feePercent"
                        label="Processing Fee (%)"
                        value={processingFeePercent}
                        onChange={(val) => setProcessingFeePercent(val)}
                        suffix="%"
                        step={0.1}
                        min={0}
                        max={100}
                        helperText="Payment gateway commission rate"
                      />
                      <NumberField
                        id="margin-marketing"
                        label="Marketing CPA / Order"
                        value={marketingCost}
                        onChange={(val) => {
                          setMarketingCost(val);
                          updateUrlParam('marketing', val);
                        }}
                        prefix={currencySymbol}
                        step={1}
                        min={0}
                        helperText="Target customer acquisition ad cost"
                      />
                    </div>
                  )}
                </div>

                {/* Collapsible Section 2: Fixed Monthly Overhead & Volume Break-Even */}
                <div className="mt-4 pt-3 border-t border-[#DCD8EC]">
                  <button
                    type="button"
                    onClick={() => setShowOverhead(!showOverhead)}
                    className="flex items-center justify-between w-full text-[12.5px] font-semibold text-[#5E5B70] hover:text-[#110E1B] cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-[#6929EC]" />
                      <span>Monthly fixed overhead &amp; volume scale</span>
                    </div>
                    {showOverhead ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showOverhead && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 pt-3 border-t border-[#DCD8EC] animate-in slide-in-from-top-1 duration-150">
                      <NumberField
                        id="margin-monthlyOverhead"
                        label="Monthly Fixed Overhead"
                        value={monthlyOverhead}
                        onChange={(val) => {
                          setMonthlyOverhead(val);
                          updateUrlParam('overhead', val);
                        }}
                        prefix={currencySymbol}
                        step={100}
                        min={0}
                        helperText="Rent, payroll, software subscriptions"
                      />
                      <NumberField
                        id="margin-monthlyUnits"
                        label="Target Monthly Units"
                        value={monthlyUnits}
                        onChange={(val) => {
                          setMonthlyUnits(val);
                          updateUrlParam('units', val);
                        }}
                        step={10}
                        min={1}
                        helperText="Estimated monthly order volume to amortize fixed costs"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Status Caption */}
              <div className="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[12px] text-[#5E5B70]">
                <span>
                  Gross Profit Spread:{' '}
                  <strong className="text-[#110E1B] font-bold">
                    {formatCurrency(metrics.grossProfit, currencySymbol)}
                  </strong>
                  {' '}({metrics.grossMarginPercent.toFixed(1)}%)
                </span>
                <span className="font-semibold text-[#6929EC]">
                  Total Deductions: {formatCurrency(metrics.totalVariableCost - cost, currencySymbol)}
                </span>
              </div>
            </div>

            {/* Right Card: High-Contrast Electric Purple Cockpit (5 cols on desktop) */}
            <div className="lg:col-span-5 bg-[#6929EC] text-white rounded-[20px] border border-[#5B1FD6] shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] p-6 sm:p-7 flex flex-col justify-between text-left relative overflow-hidden">
              <div>
                {/* Cockpit Top Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-white/20">
                  <span className="text-[13px] font-semibold text-white tracking-wide">
                    Take-Home Profit &amp; Margin
                  </span>
                  <span className="text-[11px] font-medium text-white/80">
                    {profitStatusLabel}
                  </span>
                </div>

                {/* Hero Primary Metric (Net Profit Per Unit) */}
                <div className="mt-5 pb-5 border-b border-white/20">
                  <span className="text-[13px] font-medium text-white/80 block">
                    Net Cash Profit / Unit
                  </span>
                  <div className="text-[44px] sm:text-[48px] font-bold text-white tracking-tight mt-1 font-display leading-none">
                    <OdometerNumber
                      value={`${metrics.netProfit >= 0 ? '+' : ''}${formatCurrency(metrics.netProfit, currencySymbol)}`}
                    />
                  </div>
                  <div className="text-[12px] text-white/75 font-medium mt-1">
                    {metrics.netMarginPercent.toFixed(1)}% net margin &bull; {(metrics.price / (cost || 1)).toFixed(2)}x cost multiplier
                  </div>
                </div>

                {/* 4-Stat Column Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Retail Price</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {formatCurrency(metrics.price, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      {(metrics.price / (cost || 1)).toFixed(2)}x basis
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Gross Margin</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {metrics.grossMarginPercent.toFixed(1)}%
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      {formatCurrency(metrics.grossProfit, currencySymbol)} gross
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Applied Markup</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {metrics.markupPercent.toFixed(1)}%
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      Added to cost
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Break-Even</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits}u` : '—'}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      Amortize overhead
                    </span>
                  </div>
                </div>

                {/* Professional Ruled Rows (No Nested Card Boxes) */}
                <div className="mt-4 pt-2 border-t border-white/15 divide-y divide-white/15 text-[13px]">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Gross Profit Spread</span>
                    <span className="font-bold text-white text-right tabular-nums">
                      {formatCurrency(metrics.grossProfit, currencySymbol)} ({metrics.grossMarginPercent.toFixed(1)}%)
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Variable Logistics &amp; Gateway</span>
                    <span className="font-bold text-white text-right tabular-nums">
                      -{formatCurrency(metrics.totalVariableCost - cost, currencySymbol)}
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Target Ad CPA Marketing</span>
                    <span className="font-bold text-white text-right tabular-nums">
                      -{formatCurrency(marketingCost, currencySymbol)} / order
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Monthly Operating Cashflow</span>
                    <span className="font-bold text-white text-right tabular-nums">
                      {metrics.projectedMonthlyNetProfit >= 0 ? '+' : ''}{formatCurrency(metrics.projectedMonthlyNetProfit, currencySymbol)} (@ {monthlyUnits} units)
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="pt-5 mt-4 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPlan}
                  className="h-10 px-4 rounded-[10px] bg-white hover:bg-slate-100 text-[#110E1B] font-bold text-[12px] inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#110E1B]" /> : <Copy className="w-3.5 h-3.5 text-[#110E1B]" />}
                  <span>{copiedBrief ? 'Plan Copied!' : 'Copy Pricing Plan'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="h-10 px-3.5 rounded-[10px] bg-white/15 hover:bg-white/25 text-white font-semibold text-[12px] inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Download CSV Audit"
                >
                  <Download className="w-3.5 h-3.5 text-white" />
                  <span className="hidden sm:inline">CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsReceiptModalOpen(true)}
                  className="h-10 px-3.5 rounded-[10px] bg-white/15 hover:bg-white/25 text-white font-semibold text-[12px] inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Audit Canvas Snapshot"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-white" />
                  <span className="hidden sm:inline">Receipt</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareLink}
                  className="h-10 px-3.5 rounded-[10px] bg-white/15 hover:bg-white/25 text-white font-semibold text-[12px] inline-flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
                  title="Share calculation link"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5 text-white" />}
                  <span>{copiedLink ? 'Copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section B: Capital Allocation Breakdown (Linear Progress Bar) */}
        <section className="rounded-[20px] bg-white border border-[#DCD8EC] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] space-y-4 text-left">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCD8EC]">
            <h3 className="text-[16px] sm:text-[18px] font-bold text-[#110E1B]">
              Unit Revenue Allocation Breakdown
            </h3>
            <span className="text-[12px] font-mono text-[#86829A]">
              Retail Selling Price: {formatCurrency(metrics.price, currencySymbol)}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-5 rounded-[8px] bg-[#F4F1FA] overflow-hidden flex shadow-inner">
            {metrics.price > 0 && (
              <>
                {/* Net Profit */}
                {netProfitPct > 0 && (
                  <div
                    style={{ width: `${netProfitPct}%` }}
                    className="bg-[#6929EC] h-full transition-all"
                    title={`Net Cash Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${netProfitPct.toFixed(1)}%)`}
                  />
                )}
                {/* Marketing CPA */}
                {marketingPct > 0 && (
                  <div
                    style={{ width: `${marketingPct}%` }}
                    className="bg-[#D97706] h-full transition-all"
                    title={`Marketing CPA: ${formatCurrency(marketingCost, currencySymbol)} (${marketingPct.toFixed(1)}%)`}
                  />
                )}
                {/* Shipping & Packaging */}
                {(shippingPct + packagingPct) > 0 && (
                  <div
                    style={{ width: `${shippingPct + packagingPct}%` }}
                    className="bg-[#64748B] h-full transition-all"
                    title={`Shipping & Packaging: ${formatCurrency(shippingCost + packagingCost, currencySymbol)} (${(shippingPct + packagingPct).toFixed(1)}%)`}
                  />
                )}
                {/* Product COGS */}
                {costPct > 0 && (
                  <div
                    style={{ width: `${costPct}%` }}
                    className="bg-[#334155] h-full transition-all"
                    title={`Product Cost (COGS): ${formatCurrency(cost, currencySymbol)} (${costPct.toFixed(1)}%)`}
                  />
                )}
                {/* Gateway Fee */}
                {processingPct > 0 && (
                  <div
                    style={{ width: `${processingPct}%` }}
                    className="bg-[#E11D48] h-full transition-all"
                    title={`Payment Gateway: ${formatCurrency(metrics.processingFee, currencySymbol)} (${processingPct.toFixed(1)}%)`}
                  />
                )}
              </>
            )}
          </div>

          {/* Typographic Legend */}
          <div className="flex items-center gap-x-5 gap-y-2 flex-wrap text-[12.5px] pt-1 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#6929EC] shrink-0" />
              <span className="text-[#110E1B] font-semibold">
                Net Profit:{' '}
                <strong className="text-[#6929EC] font-bold">
                  {formatCurrency(metrics.netProfit, currencySymbol)}
                </strong>{' '}
                ({metrics.netMarginPercent.toFixed(1)}%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#D97706] shrink-0" />
              <span className="text-[#5E5B70]">
                Marketing CPA:{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrency(marketingCost, currencySymbol)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#64748B] shrink-0" />
              <span className="text-[#5E5B70]">
                Fulfillment (Ship/Pack):{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrency(shippingCost + packagingCost, currencySymbol)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#334155] shrink-0" />
              <span className="text-[#5E5B70]">
                Landed COGS:{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrency(cost, currencySymbol)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#E11D48] shrink-0" />
              <span className="text-[#5E5B70]">
                Gateway Processing:{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrency(metrics.processingFee, currencySymbol)}
                </strong>
              </span>
            </div>
          </div>
        </section>

        {/* Section C: Multi-Tab Detailed Analysis Suite */}
        <section className="rounded-[20px] bg-white border border-[#DCD8EC] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] text-left">
          {/* Tab Switcher Segmented Control */}
          <div className="flex items-center gap-1.5 p-1 rounded-[12px] bg-[#F4F1FA] border border-[#DCD8EC] mb-5 overflow-x-auto no-scrollbar">
            {[
              { id: 'benchmarks', label: 'Margin vs Markup Reference', icon: <Target className="w-3.5 h-3.5" /> },
              { id: 'waterfall', label: 'Cost Waterfall & Deductions', icon: <BarChart3 className="w-3.5 h-3.5" /> },
              { id: 'wholesale', label: 'Wholesale & Keystone Pricing', icon: <Package className="w-3.5 h-3.5" /> },
              { id: 'breakeven', label: 'Monthly Overhead Absorption', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
            ].map((tab) => {
              const isActive = activeAnalysisTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveAnalysisTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-[9px] font-mono text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#6929EC] text-white shadow-xs font-bold'
                      : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Margin vs Markup Conversion Table */}
          {activeAnalysisTab === 'benchmarks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#DCD8EC]">
                <div>
                  <h3 className="font-bold text-base text-[#110E1B]">Margin vs. Markup Equivalence Reference</h3>
                  <p className="text-xs text-[#5E5B70]">Standard retail benchmarks evaluated against your active {formatCurrency(cost, currencySymbol)} product cost basis.</p>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#86829A] shrink-0">
                  Price = Cost ÷ (1 - Margin)
                </span>
              </div>

              <div className="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
                <table className="w-full text-xs text-left border-collapse font-mono">
                  <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3">Target Margin %</th>
                      <th className="py-2.5 px-3">Equivalent Markup</th>
                      <th className="py-2.5 px-3">Multiplier</th>
                      <th className="py-2.5 px-3">Required Selling Price</th>
                      <th className="py-2.5 px-3 text-right">Gross Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC] text-[#110E1B]">
                    {marginBenchmarkTiers.map((tier, idx) => {
                      const targetPriceForTier = cost > 0 ? cost / (1 - (tier.margin / 100)) : 0;
                      const profitForTier = targetPriceForTier - cost;
                      const isClosest = Math.abs(metrics.grossMarginPercent - tier.margin) < 5;

                      return (
                        <tr key={idx} className={isClosest ? 'bg-[#FAF9FD] font-bold' : 'hover:bg-[#FAF9FD]/50 transition-colors'}>
                          <td className="py-2.5 px-3 font-semibold text-[#110E1B]">
                            {tier.margin}%
                            {isClosest && (
                              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-[#6929EC] text-white font-bold">
                                Current Tier
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-[#5E5B70]">{tier.markup.toFixed(2)}%</td>
                          <td className="py-2.5 px-3 text-[#5E5B70]">{tier.multiplier}</td>
                          <td className="py-2.5 px-3 font-bold text-[#110E1B]">{formatCurrency(targetPriceForTier, currencySymbol)}</td>
                          <td className="py-2.5 px-3 font-bold text-emerald-700 text-right">{formatCurrency(profitForTier, currencySymbol)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 2: Cost Waterfall */}
          {activeAnalysisTab === 'waterfall' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#DCD8EC]">
                <div>
                  <h3 className="font-bold text-base text-[#110E1B]">Itemized Revenue Allocation &amp; Cost Waterfall</h3>
                  <p className="text-xs text-[#5E5B70]">Where every dollar goes from consumer checkout to net cash bank deposit.</p>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#86829A] shrink-0">
                  100% Itemized
                </span>
              </div>

              <div className="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
                <table className="w-full text-xs text-left border-collapse font-mono">
                  <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3">Revenue / Cost Layer</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">% of Selling Price</th>
                      <th className="py-2.5 px-3">Accounting Category</th>
                      <th className="py-2.5 px-3 text-right">Margin Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC] text-[#110E1B]">
                    <tr>
                      <td className="py-2.5 px-3 font-bold">Gross Selling Price (AOV)</td>
                      <td className="py-2.5 px-3 font-bold">{formatCurrency(metrics.price, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">100.0%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Top-Line Revenue</td>
                      <td className="py-2.5 px-3 font-semibold text-[#110E1B] text-right">Benchmark Baseline</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium">1. Product Cost (COGS)</td>
                      <td className="py-2.5 px-3 text-rose-700">-{formatCurrency(cost, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">{costPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Manufacturing / Landed Sourcing</td>
                      <td className="py-2.5 px-3 text-rose-700 text-right">Direct Inventory Cost</td>
                    </tr>
                    <tr className="bg-[#FAF9FD]/60">
                      <td className="py-2.5 px-3 font-semibold text-[#110E1B]">Gross Profit (Pre-Fulfillment)</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">{formatCurrency(metrics.grossProfit, currencySymbol)}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">{metrics.grossMarginPercent.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Gross Contribution</td>
                      <td className="py-2.5 px-3 text-emerald-700 text-right">Funds Operations &amp; Ads</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium">2. Customer Shipping &amp; Courier</td>
                      <td className="py-2.5 px-3 text-rose-700">-{formatCurrency(shippingCost, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">{shippingPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Fulfillment Logistics</td>
                      <td className="py-2.5 px-3 text-[#86829A] text-right">Variable Order Cost</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium">3. Packaging, Boxes &amp; Inserts</td>
                      <td className="py-2.5 px-3 text-rose-700">-{formatCurrency(packagingCost, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">{packagingPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Fulfillment Materials</td>
                      <td className="py-2.5 px-3 text-[#86829A] text-right">Variable Order Cost</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium">4. Payment Gateway (Stripe/Shopify)</td>
                      <td className="py-2.5 px-3 text-rose-700">-{formatCurrency(metrics.processingFee, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">{processingPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Merchant Gateway Fee</td>
                      <td className="py-2.5 px-3 text-[#86829A] text-right">{processingFeePercent}% + ${processingFeeFixed.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium">5. Paid Marketing / Ad CPA</td>
                      <td className="py-2.5 px-3 text-rose-700">-{formatCurrency(marketingCost, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">{marketingPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Customer Acquisition Cost</td>
                      <td className="py-2.5 px-3 text-[#86829A] text-right">Paid Media Spend</td>
                    </tr>
                    <tr className="bg-[#FAF9FD]">
                      <td className="py-2.5 px-3 font-bold text-[#110E1B]">Net Cash Profit (Take-Home)</td>
                      <td className={`py-2.5 px-3 font-bold ${metrics.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)}
                      </td>
                      <td className={`py-2.5 px-3 font-bold ${metrics.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {metrics.netMarginPercent.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-[#5E5B70]">Net Operating Margin</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700 text-right">Bankable Profit</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Wholesale Matrix */}
          {activeAnalysisTab === 'wholesale' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#DCD8EC]">
                  <div>
                    <h3 className="font-bold text-base text-[#110E1B]">
                      Retail vs. Wholesale Keystone &amp; Distributor Pricing Structure
                    </h3>
                    <p className="text-xs text-[#5E5B70]">
                      Comparison of Distributor (30% margin), Wholesale Keystone (50% margin / 2x cost), and Retail MSRP pricing tiers.
                    </p>
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#86829A] shrink-0">
                    Factory Cost: {formatCurrency(cost, currencySymbol)}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
                  <table className="w-full text-xs text-left border-collapse font-mono">
                    <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Channel Tier</th>
                        <th className="py-2.5 px-3">Selling Price</th>
                        <th className="py-2.5 px-3">Gross Margin %</th>
                        <th className="py-2.5 px-3">Markup %</th>
                        <th className="py-2.5 px-3">Break-Even ROAS</th>
                        <th className="py-2.5 px-3 text-right">Channel Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCD8EC] text-[#110E1B]">
                      {[
                        {
                          tier: 'Distributor Tier (30% Margin)',
                          price: cost / 0.7,
                          margin: 30.0,
                          markup: 42.86,
                          beRoas: '1.43x',
                          role: 'Master regional wholesale distributors',
                        },
                        {
                          tier: 'Wholesale Keystone (50% Margin)',
                          price: cost * 2,
                          margin: 50.0,
                          markup: 100.0,
                          beRoas: '2.00x',
                          role: 'Traditional retailer purchase price',
                        },
                        {
                          tier: 'Direct-to-Consumer / Retail MSRP',
                          price: metrics.price,
                          margin: metrics.grossMarginPercent,
                          markup: metrics.markupPercent,
                          beRoas: `${metrics.grossProfit > 0 ? (metrics.price / metrics.grossProfit).toFixed(2) : '—'}x`,
                          role: 'Final consumer sticker price (Shopify, DTC)',
                        },
                      ].map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#FAF9FD] transition-colors">
                          <td className="py-2.5 px-3 font-bold text-[#110E1B]">{row.tier}</td>
                          <td className="py-2.5 px-3 font-bold text-[#110E1B]">{formatCurrency(row.price, currencySymbol)}</td>
                          <td className="py-2.5 px-3 font-semibold text-emerald-700">{row.margin.toFixed(1)}%</td>
                          <td className="py-2.5 px-3 font-semibold text-[#6929EC]">{row.markup.toFixed(1)}%</td>
                          <td className="py-2.5 px-3 font-bold text-[#D97706]">{row.beRoas}</td>
                          <td className="py-2.5 px-3 text-[#5E5B70] text-right">{row.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3 pt-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#DCD8EC]">
                  <div>
                    <h3 className="font-bold text-base text-[#110E1B]">Tiered Wholesale &amp; Volume Pricing Matrix</h3>
                    <p className="text-xs text-[#5E5B70]">Model wholesale bulk discounts, B2B price breaks, and total batch revenue.</p>
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#86829A] shrink-0">
                    Cost: {formatCurrency(cost, currencySymbol)}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
                  <table className="w-full text-xs text-left border-collapse font-mono">
                    <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Tier Category</th>
                        <th className="py-2.5 px-3">Order Quantity</th>
                        <th className="py-2.5 px-3">Discount</th>
                        <th className="py-2.5 px-3">Unit Wholesale Price</th>
                        <th className="py-2.5 px-3">Unit Profit</th>
                        <th className="py-2.5 px-3">Gross Margin</th>
                        <th className="py-2.5 px-3 text-right">Total Batch Profit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCD8EC] text-[#110E1B]">
                      {wholesaleTiers.map((t, idx) => {
                        const tierPrice = metrics.price * (1 - t.discountPct / 100);
                        const tierProfit = tierPrice - cost;
                        const tierMargin = tierPrice > 0 ? (tierProfit / tierPrice) * 100 : 0;
                        const batchProfit = tierProfit * t.qty;

                        return (
                          <tr key={idx} className="hover:bg-[#FAF9FD] transition-colors">
                            <td className="py-2.5 px-3 font-semibold text-[#110E1B]">{t.tier}</td>
                            <td className="py-2.5 px-3 text-[#5E5B70]">{t.qty.toLocaleString()} units</td>
                            <td className="py-2.5 px-3 font-semibold text-[#110E1B]">{t.discountPct > 0 ? `-${t.discountPct}%` : 'Full Retail'}</td>
                            <td className="py-2.5 px-3 font-bold text-[#110E1B]">{formatCurrency(tierPrice, currencySymbol)}</td>
                            <td className={`py-2.5 px-3 font-semibold ${tierProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {formatCurrency(tierProfit, currencySymbol)}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#110E1B]">{tierMargin.toFixed(1)}%</td>
                            <td className="py-2.5 px-3 font-bold text-emerald-700 text-right">{formatCurrency(batchProfit, currencySymbol)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Overhead & Scale Curve */}
          {activeAnalysisTab === 'breakeven' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#DCD8EC]">
                <div>
                  <h3 className="font-bold text-base text-[#110E1B]">Monthly Fixed Overhead Absorption Curve</h3>
                  <p className="text-xs text-[#5E5B70]">Projected net operating profit across monthly unit volumes amortizing {formatCurrency(monthlyOverhead, currencySymbol)} fixed overhead.</p>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#86829A] shrink-0">
                  Break-Even: {metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits} Units` : 'N/A'}
                </span>
              </div>

              <div className="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
                <table className="w-full text-xs text-left border-collapse font-mono">
                  <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3">Monthly Volume</th>
                      <th className="py-2.5 px-3">Gross Revenue</th>
                      <th className="py-2.5 px-3">Gross Profit</th>
                      <th className="py-2.5 px-3">Unit Overhead</th>
                      <th className="py-2.5 px-3">Fixed Overhead</th>
                      <th className="py-2.5 px-3 text-right">Net Operating Cashflow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCD8EC] text-[#110E1B]">
                    {[50, 100, 200, 300, 500, 1000, 2500].map((unitsTier) => {
                      const rev = unitsTier * metrics.price;
                      const gross = unitsTier * metrics.grossProfit;
                      const unitOv = monthlyOverhead / unitsTier;
                      const net = (metrics.netProfit * unitsTier) - monthlyOverhead;
                      const isCurrent = Math.abs(unitsTier - monthlyUnits) < 50;

                      return (
                        <tr key={unitsTier} className={isCurrent ? 'bg-[#FAF9FD] font-bold' : 'hover:bg-[#FAF9FD]/50 transition-colors'}>
                          <td className="py-2.5 px-3 font-semibold text-[#110E1B]">
                            {unitsTier.toLocaleString()} units
                            {isCurrent && (
                              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-[#6929EC] text-white font-bold">
                                Current Target
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-[#5E5B70]">{formatCurrency(rev, currencySymbol)}</td>
                          <td className="py-2.5 px-3 font-semibold text-[#110E1B]">{formatCurrency(gross, currencySymbol)}</td>
                          <td className="py-2.5 px-3 text-[#5E5B70]">{formatCurrency(unitOv, currencySymbol)}/unit</td>
                          <td className="py-2.5 px-3 text-[#5E5B70]">-{formatCurrency(monthlyOverhead, currencySymbol)}</td>
                          <td className={`py-2.5 px-3 font-bold text-right ${net >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {net >= 0 ? '+' : ''}{formatCurrency(net, currencySymbol)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Receipt Modal */}
      <ReceiptCanvasModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        inputs={orderInputs}
        outputs={orderOutputs}
        platformName={`Product Margin: ${MARGIN_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}`}
        currencySymbol={currencySymbol}
        toolTitle="Product Margin & Markup Audit"
      />
    </ToolPageTemplate>
  );
};

export default ProductMarginCalculatorPage;
