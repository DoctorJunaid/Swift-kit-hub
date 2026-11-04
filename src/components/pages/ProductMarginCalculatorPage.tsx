import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { NumberField } from '../tool-template/NumberField';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const PRODUCT_MARGIN_TAKEAWAYS = [
  'Gross Margin vs Markup Distinction: Clarifies the difference between margin (profit / revenue) and markup (profit / cost).',
  'True Landed Unit Profit: Subtracts merchant payment fees, return rates, and order fulfillment costs to reveal net take-home margin.',
  'Wholesale & Retail Keystone Pricing: Models multi-tier pricing structures to safeguard profitability across direct and wholesale channels.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { ProductMarginSeoSection } from '../calculator/ProductMarginSeoSection';
import {
  calculateProductMarginMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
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
  Sparkles,
  Layers,
  Scale,
  Percent,
  DollarSign,
  Package,
  Zap,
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
    name: 'Electronics & Hardware',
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
    name: 'Food & Beverage',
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
  const [showAdvancedCosts, setShowAdvancedCosts] = useState<boolean>(true);
  const [shippingCost, setShippingCost] = useState<number>(5.50);
  const [packagingCost, setPackagingCost] = useState<number>(1.50);
  const [processingFeePercent, setProcessingFeePercent] = useState<number>(2.9);
  const [processingFeeFixed, setProcessingFeeFixed] = useState<number>(0.30);
  const [marketingCost, setMarketingCost] = useState<number>(18.00);

  // Optional Fixed Monthly Overhead & Volume
  const [showOverhead, setShowOverhead] = useState<boolean>(true);
  const [monthlyOverhead, setMonthlyOverhead] = useState<number>(3500.00);
  const [monthlyUnits, setMonthlyUnits] = useState<number>(300);

  // UI state
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'benchmarks' | 'waterfall' | 'wholesale' | 'breakeven'>('benchmarks');
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (!isHudVisible) {
      setIsHudExpanded(false);
    }
  }, [isHudVisible]);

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
      `Product Margin & Markup Plan [${activePreset.toUpperCase()}]`,
      `======================================================`,
      `Product Cost (COGS): ${formatCurrency(cost, currencySymbol)}`,
      `Selling Price: ${formatCurrency(metrics.price, currencySymbol)} (${(metrics.price / (cost || 1)).toFixed(2)}x cost multiplier)`,
      `Gross Profit: ${formatCurrency(metrics.grossProfit, currencySymbol)}`,
      `Gross Margin: ${formatPercent(metrics.grossMarginPercent)}`,
      `Markup: ${formatPercent(metrics.markupPercent)}`,
      `Total Variable Cost: ${formatCurrency(metrics.totalVariableCost, currencySymbol)}`,
      `Net Cash Profit: ${formatCurrency(metrics.netProfit, currencySymbol)} (${formatPercent(metrics.netMarginPercent)} net margin)`,
      `Monthly Break-Even Volume: ${metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits} units/month` : 'Unattainable'}`,
      `Projected Monthly Net Operating Profit: ${formatCurrency(metrics.projectedMonthlyNetProfit, currencySymbol)} (@ ${monthlyUnits} units)`,
    ].join('\n');

    navigator.clipboard.writeText(lines).then(() => {
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2200);
    });
  };

  // Share calculation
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
      ['Metric', 'Value'],
      ['Calculation Mode', mode],
      ['Active Preset', activePreset],
      ['Product Cost (COGS)', cost.toFixed(2)],
      ['Target Selling Price', metrics.price.toFixed(2)],
      ['Gross Profit Per Unit', metrics.grossProfit.toFixed(2)],
      ['Gross Margin %', `${metrics.grossMarginPercent.toFixed(2)}%`],
      ['Markup %', `${metrics.markupPercent.toFixed(2)}%`],
      ['Customer Shipping', shippingCost.toFixed(2)],
      ['Packaging & Inserts', packagingCost.toFixed(2)],
      ['Payment Gateway Processing', metrics.processingFee.toFixed(2)],
      ['Marketing / Ad CPA Allocation', marketingCost.toFixed(2)],
      ['Total Landed Variable Cost', metrics.totalVariableCost.toFixed(2)],
      ['Net Profit Per Unit', metrics.netProfit.toFixed(2)],
      ['Net Margin %', `${metrics.netMarginPercent.toFixed(2)}%`],
      ['Monthly Fixed Overhead', monthlyOverhead.toFixed(2)],
      ['Monthly Unit Volume', monthlyUnits.toString()],
      ['Unit Overhead Absorption', metrics.unitOverhead.toFixed(2)],
      ['Operating Profit Per Unit', metrics.operatingProfitPerUnit.toFixed(2)],
      ['Break-Even Monthly Units', metrics.breakEvenUnits !== null ? metrics.breakEvenUnits.toString() : 'N/A'],
      ['Projected Monthly Gross Revenue', metrics.projectedMonthlyRevenue.toFixed(2)],
      ['Projected Monthly Net Profit', metrics.projectedMonthlyNetProfit.toFixed(2)],
    ];

    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `product_margin_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Health Classification (matching ResultHero.tsx convention)
  const isLoss = metrics.netProfit < -0.05;
  const isBreakEven = Math.abs(metrics.netProfit) <= 0.05;
  const isTight = !isLoss && !isBreakEven && (metrics.grossMarginPercent < 35 || metrics.netMarginPercent < 15);
  const isProfit = metrics.netProfit > 0.05 && !isTight;

  let profitColor = 'text-[#F04438]';
  let profitStatusLabel = 'Underpriced / Loss';

  if (isLoss) {
    profitColor = 'text-[#F04438]';
    profitStatusLabel = 'Negative Margin';
  } else if (isBreakEven) {
    profitColor = 'text-[#FFC21A]';
    profitStatusLabel = 'Break-Even';
  } else if (isTight) {
    profitColor = 'text-[#FFC21A]';
    profitStatusLabel = 'Thin Margin Cushion';
  } else {
    profitColor = 'text-[#12B76A]';
    profitStatusLabel = 'Healthy Margin';
  }

  // Revenue Allocation Fractions for Stacked Bar
  const revenueDenominator = metrics.price > 0 ? metrics.price : 1;
  const costPct = Math.min(100, Math.max(0, (cost / revenueDenominator) * 100));
  const shippingPct = Math.min(100, Math.max(0, (shippingCost / revenueDenominator) * 100));
  const packagingPct = Math.min(100, Math.max(0, (packagingCost / revenueDenominator) * 100));
  const processingPct = Math.min(100, Math.max(0, (metrics.processingFee / revenueDenominator) * 100));
  const marketingPct = Math.min(100, Math.max(0, (marketingCost / revenueDenominator) * 100));
  const netProfitPct = metrics.netProfit > 0 ? Math.min(100, Math.max(0, (metrics.netProfit / revenueDenominator) * 100)) : 0;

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

  // 1. Inputs Panel Card
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Mode Switcher Segmented Control */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · PRICING &amp; MARGIN SOLVER
          </span>
          <div className="inline-flex p-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs font-bold gap-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleModeChange('cost-and-price')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                mode === 'cost-and-price'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              Cost &amp; Price
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('cost-and-margin')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                mode === 'cost-and-margin'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              Target Margin %
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('cost-and-markup')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                mode === 'cost-and-markup'
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              Target Markup %
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Field Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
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
            helpText="Unit manufacturing, landed freight & packaging"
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
              helpText="Customer retail price or catalogue sticker"
            />
          )}

          {mode === 'cost-and-margin' && (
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
              helpText="Profit percentage of retail price (e.g. 50%)"
            />
          )}

          {mode === 'cost-and-markup' && (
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
              helpText="Percentage added to cost (e.g. 100% doubles cost)"
            />
          )}
        </div>

        {/* Quick Margin / Markup Select Chips */}
        {mode === 'cost-and-margin' && (
          <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-[var(--line)] overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              QUICK MARGIN:
            </span>
            {[20, 30, 40, 50, 60, 75, 80].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTargetMargin(m);
                  updateUrlParam('margin', m);
                }}
                className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer shrink-0 ${
                  targetMargin === m
                    ? 'bg-[#111113] text-[#FFC21A] border border-[#111113]'
                    : 'bg-[var(--surface-2)] text-[var(--ink-2)] border border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {m}%
              </button>
            ))}
          </div>
        )}

        {mode === 'cost-and-markup' && (
          <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-[var(--line)] overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              QUICK MARKUP:
            </span>
            {[25, 50, 100, 150, 200, 300, 400].map((mk) => (
              <button
                key={mk}
                type="button"
                onClick={() => {
                  setTargetMarkup(mk);
                  updateUrlParam('markup', mk);
                }}
                className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer shrink-0 ${
                  targetMarkup === mk
                    ? 'bg-[#111113] text-[#FFC21A] border border-[#111113]'
                    : 'bg-[var(--surface-2)] text-[var(--ink-2)] border border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {mk}%
              </button>
            ))}
          </div>
        )}

        {/* Collapsible Section 1: Fulfillment, Fees & Ad Marketing */}
        <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowAdvancedCosts(!showAdvancedCosts)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Fulfillment, payment gateway &amp; ad marketing</span>
            </div>
            {showAdvancedCosts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAdvancedCosts && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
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
                helpText="Courier freight & parcel delivery"
              />
              <NumberField
                id="margin-packaging"
                label="Packaging & Inserts"
                value={packagingCost}
                onChange={(val) => setPackagingCost(val)}
                prefix={currencySymbol}
                step={0.25}
                min={0}
                helpText="Custom box, tissue & collateral"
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
                helpText="Payment gateway commission rate"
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
                helpText="Target customer acquisition ad cost"
              />
            </div>
          )}
        </div>

        {/* Collapsible Section 2: Fixed Monthly Overhead & Volume Break-Even */}
        <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowOverhead(!showOverhead)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" />
              <span>Monthly fixed overhead &amp; volume scale</span>
            </div>
            {showOverhead ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showOverhead && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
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
                helpText="Rent, payroll, software subscriptions"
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
                helpText="Estimated monthly order volume to amortize fixed costs"
              />
            </div>
          )}
        </div>
      </div>

      {/* Inputs Card Footer */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>
          Preset: <strong className="text-[var(--ink)]">{MARGIN_PRESETS.find((p) => p.id === activePreset)?.name || 'Custom'}</strong>
        </span>
        <button
          type="button"
          onClick={() => handleSelectPreset(MARGIN_PRESETS[0])}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          Reset to DTC Apparel
        </button>
      </div>
    </div>
  );

  // 2. Results Scorecard Panel Card (Signature Vibrant Green/Red/Yellow Hierarchy matching ROAS & Meta Ads)
  const resultsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Result Hero Headline: Vibrant Green / Red / Yellow Net Profit */}
        <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
          {/* Top Header: Clean Mono Label + Subtle Minimal Status Indicator (NO PILLS, NO DOTS) */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              MODELED NET CASH PROFIT / UNIT
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className={profitColor}>{profitStatusLabel}</span>
            </div>
          </div>

          {/* Large Tabular Display Profit Figure */}
          <div className="flex items-baseline gap-3">
            <div
              className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}
            >
              {formatCurrency(metrics.netProfit, currencySymbol)}
            </div>
          </div>

          {/* Clean Editorial Metric Readout (NO BUBBLY PILLS) */}
          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">{formatPercent(metrics.netMarginPercent)} Net Margin</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[var(--ink)]">{formatCurrency(metrics.price, currencySymbol)} Selling Price ({(metrics.price / (cost || 1)).toFixed(2)}x)</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className={`font-semibold ${metrics.netProfit > 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
              {metrics.netProfit > 0 ? 'Cash Accretive' : 'Cash Dilutive'}
            </span>
          </div>
        </div>

        {/* 4 KPI Tiles Grid (1 row desktop, 2x2 phone/tablet) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Target Selling Price"
            value={formatCurrency(metrics.price, currencySymbol)}
            subnote={`${(metrics.price / (cost || 1)).toFixed(2)}x Multiplier`}
            formula="Cost ÷ (1 - Margin%)"
            tooltipText="Customer retail selling price to achieve your target profit margin after all unit costs."
          />
          <KpiTile
            label="Gross Profit / Unit"
            value={formatCurrency(metrics.grossProfit, currencySymbol)}
            subnote={`${formatPercent(metrics.grossMarginPercent)} Gross margin`}
            formula="Price - Landed COGS"
            tooltipText="Gross unit cash contribution remaining before fulfillment logistics and paid media spend."
          />
          <KpiTile
            label="Markup (%)"
            value={formatPercent(metrics.markupPercent)}
            subnote="Added to cost basis"
            formula="((Price - Cost) ÷ Cost) × 100"
            tooltipText="Percentage added on top of your product manufacturing cost basis."
          />
          <KpiTile
            label="Net Cash Margin"
            value={formatPercent(metrics.netMarginPercent)}
            subnote={`${formatCurrency(metrics.netProfit, currencySymbol)} take-home`}
            formula="Price - All Variable Costs"
            tooltipText="Actual net take-home cash profit per unit after COGS, customer shipping, packaging, and ad CPA."
          />
        </div>

        {/* Insight Banner */}
        <div className="mb-4">
          <div className="w-full rounded-[18px] bg-[#111113] text-[#FFC21A] p-4 border border-[#111113] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#FFC21A]/15 border border-[#FFC21A]/30 flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-3.5 h-3.5 text-[#FFC21A] fill-[#FFC21A]" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFC21A]/90">
                  PRICING &amp; MARGIN RULE • 2026 AUDIT
                </div>
                <p className="font-sans text-xs sm:text-sm font-medium text-white/95 leading-snug mt-0.5">
                  {isLoss
                    ? `UNDERPRICED WARNING: Current price of ${formatCurrency(metrics.price, currencySymbol)} produces a loss of ${formatCurrency(Math.abs(metrics.netProfit), currencySymbol)}/unit. Raise price above ${formatCurrency(metrics.totalVariableCost, currencySymbol)} to cover variable logistics & ad costs.`
                    : isTight
                    ? `TIGHT MARGIN CUSHION: Net margin (${formatPercent(metrics.netMarginPercent)}) leaves less than 15% safety buffer. Cap customer acquisition CPA under ${formatCurrency(marketingCost, currencySymbol)} to avoid net losses on returns.`
                    : `HEALTHY UNIT ECONOMICS: ${(metrics.price / (cost || 1)).toFixed(2)}x cost multiplier leaves ${formatCurrency(metrics.netProfit, currencySymbol)} cash profit per order (${formatPercent(metrics.netMarginPercent)} net margin) after shipping, packaging, and ad spend.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyPlan}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] font-mono text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
              title="Copy pricing & margin plan to clipboard"
            >
              {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#14120A]" /> : <Copy className="w-3.5 h-3.5 text-[#14120A]" />}
              <span>{copiedBrief ? 'Plan Copied' : 'Copy Plan'}</span>
            </button>
          </div>
        </div>

        {/* Mini Breakdown Summary (4 rows matching GlobalToolWorkbench) */}
        <div className="p-3.5 sm:p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Gross margin spread (pre-logistics):</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrency(metrics.grossProfit, currencySymbol)} ({formatPercent(metrics.grossMarginPercent)})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Variable fulfillment &amp; processing:</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrency(metrics.totalVariableCost - cost, currencySymbol)} (Shipping + Pack + Gateway)
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Target CPA marketing cushion:</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrency(marketingCost, currencySymbol)} / order ({formatPercent(metrics.price > 0 ? (marketingCost / metrics.price) * 100 : 0)})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Volume break-even threshold:</span>
            <span className="font-bold text-[var(--ink)]">
              {metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits} units/month` : 'Unattainable'} (@ {formatCurrency(monthlyOverhead, currencySymbol)} overhead)
            </span>
          </div>
        </div>
      </div>

      {/* Primary Actions Row (Brand Yellow Primary matching Home & GlobalToolWorkbench) */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyPlan}
          className="flex-1 min-h-[44px] px-5 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] border border-[#E5CE52] font-display font-bold text-xs sm:text-[14px] shadow-xs active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-[#14120A]" /> : <Copy className="w-4 h-4 text-[#14120A]" />}
          <span>{copiedBrief ? 'Pricing Plan Copied!' : 'Copy Pricing Plan'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareLink}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5 text-[var(--ink)]" />}
          <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Export CSV audit file"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CSV</span>
        </button>
      </div>
    </div>
  );

  // 3. Preset Channel Selector Bar
  const presetSelectorBar = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          INDUSTRY PRESET:
        </span>
        {MARGIN_PRESETS.map((preset) => {
          const isActive = preset.id === activePreset;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{preset.name}</span>
              <span className={`text-[10px] font-mono ${isActive ? 'text-[#FFC21A]/80' : 'text-[var(--ink-3)]'}`}>
                ({preset.targetMargin}% margin)
              </span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">SECTOR:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {MARGIN_PRESETS.find((p) => p.id === activePreset)?.sector || 'Custom'}
        </span>
      </div>
    </div>
  );

  // 4. Interactive Analysis Tabs Component
  const analysisTabsContent = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card p-4 sm:p-6 text-left">
      {/* Tab Switcher Segmented Control */}
      <div className="flex items-center gap-1.5 p-1 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] mb-5 overflow-x-auto no-scrollbar">
        {[
          { id: 'benchmarks', label: 'Margin vs Markup Table', icon: <Target className="w-3.5 h-3.5" /> },
          { id: 'waterfall', label: 'Cost Waterfall & Deductions', icon: <BarChart3 className="w-3.5 h-3.5" /> },
          { id: 'wholesale', label: 'Wholesale B2B Matrix', icon: <Package className="w-3.5 h-3.5" /> },
          { id: 'breakeven', label: 'Overhead & Scale Curve', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-[12px] font-mono text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Margin vs Markup Conversion Table */}
      {activeTab === 'benchmarks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">Margin vs. Markup Equivalence Reference</h3>
              <p className="text-xs text-[var(--ink-2)]">Standard retail benchmarks evaluated against your active {formatCurrency(cost, currencySymbol)} product cost.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              Selling Price = Cost ÷ (1 - Margin)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Target Margin %</th>
                  <th className="py-2.5 px-3">Equivalent Markup</th>
                  <th className="py-2.5 px-3">Multiplier</th>
                  <th className="py-2.5 px-3">Required Selling Price</th>
                  <th className="py-2.5 px-3">Gross Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {marginBenchmarkTiers.map((tier, idx) => {
                  const targetPriceForTier = cost > 0 ? cost / (1 - (tier.margin / 100)) : 0;
                  const profitForTier = targetPriceForTier - cost;
                  const isClosest = Math.abs(metrics.grossMarginPercent - tier.margin) < 5;

                  return (
                    <tr key={idx} className={isClosest ? 'bg-[var(--surface-2)] font-bold' : ''}>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">
                        {tier.margin}%
                        {isClosest && (
                          <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-[#111113] text-[#FFC21A] font-bold">
                            Current Tier
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{tier.markup.toFixed(2)}%</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">{tier.multiplier}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">{formatCurrency(targetPriceForTier, currencySymbol)}</td>
                      <td className="py-2.5 px-3 font-bold text-[#12B76A]">{formatCurrency(profitForTier, currencySymbol)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Cost Waterfall */}
      {activeTab === 'waterfall' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">Itemized Revenue Allocation &amp; Cost Waterfall</h3>
              <p className="text-xs text-[var(--ink-2)]">Where every dollar goes from consumer checkout to net cash bank deposit.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              100% Itemized
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Revenue / Cost Layer</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">% of Selling Price</th>
                  <th className="py-2.5 px-3">Accounting Category</th>
                  <th className="py-2.5 px-3">Margin Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                <tr>
                  <td className="py-2.5 px-3 font-bold">Gross Selling Price (AOV)</td>
                  <td className="py-2.5 px-3 font-bold">{formatCurrency(metrics.price, currencySymbol)}</td>
                  <td className="py-2.5 px-3">100.0%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Top-Line Revenue</td>
                  <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">Benchmark Baseline</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">1. Product Cost (COGS)</td>
                  <td className="py-2.5 px-3 text-[#F04438]">-{formatCurrency(cost, currencySymbol)}</td>
                  <td className="py-2.5 px-3">{costPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Manufacturing / Sourcing</td>
                  <td className="py-2.5 px-3 text-[#F04438]">Direct Inventory Cost</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">Gross Profit (Pre-Fulfillment)</td>
                  <td className="py-2.5 px-3 font-bold text-[#12B76A]">{formatCurrency(metrics.grossProfit, currencySymbol)}</td>
                  <td className="py-2.5 px-3 font-bold text-[#12B76A]">{metrics.grossMarginPercent.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Gross Contribution</td>
                  <td className="py-2.5 px-3 text-[#12B76A]">Funds Operations &amp; Ads</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">2. Customer Shipping &amp; Courier</td>
                  <td className="py-2.5 px-3 text-[#F04438]">-{formatCurrency(shippingCost, currencySymbol)}</td>
                  <td className="py-2.5 px-3">{shippingPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Fulfillment Logistics</td>
                  <td className="py-2.5 px-3 text-[var(--ink-3)]">Variable Order Cost</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">3. Packaging, Boxes &amp; Inserts</td>
                  <td className="py-2.5 px-3 text-[#F04438]">-{formatCurrency(packagingCost, currencySymbol)}</td>
                  <td className="py-2.5 px-3">{packagingPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Fulfillment Materials</td>
                  <td className="py-2.5 px-3 text-[var(--ink-3)]">Variable Order Cost</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">4. Payment Gateway (Stripe/Shopify)</td>
                  <td className="py-2.5 px-3 text-[#F04438]">-{formatCurrency(metrics.processingFee, currencySymbol)}</td>
                  <td className="py-2.5 px-3">{processingPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Merchant Gateway Fee</td>
                  <td className="py-2.5 px-3 text-[var(--ink-3)]">{processingFeePercent}% + ${processingFeeFixed.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium">5. Paid Marketing / Ad CPA</td>
                  <td className="py-2.5 px-3 text-[#F04438]">-{formatCurrency(marketingCost, currencySymbol)}</td>
                  <td className="py-2.5 px-3">{marketingPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Customer Acquisition Cost</td>
                  <td className="py-2.5 px-3 text-[var(--ink-3)]">Paid Media Spend</td>
                </tr>
                <tr className="bg-[var(--surface-2)]">
                  <td className="py-2.5 px-3 font-bold text-[var(--ink)]">Net Cash Profit (Take-Home)</td>
                  <td className={`py-2.5 px-3 font-black ${metrics.netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                    {metrics.netProfit >= 0 ? '+' : ''}{formatCurrency(metrics.netProfit, currencySymbol)}
                  </td>
                  <td className={`py-2.5 px-3 font-black ${metrics.netProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                    {metrics.netMarginPercent.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-[var(--ink-2)]">Net Operating Margin</td>
                  <td className="py-2.5 px-3 font-bold text-[#12B76A]">Bankable Profit</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Wholesale Matrix */}
      {activeTab === 'wholesale' && (
        <div className="space-y-6">
          {/* Unified Retail vs Wholesale Price & Margin Structure Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
              <div>
                <h3 className="font-display font-bold text-base text-[var(--ink)]">
                  Retail vs. Wholesale Keystone &amp; Distributor Pricing Structure
                </h3>
                <p className="text-xs text-[var(--ink-2)] font-sans">
                  Unified comparison of Distributor (30% margin), Wholesale Keystone (50% margin / 2x cost), and Retail MSRP pricing tiers.
                </p>
              </div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
                Factory Cost: {formatCurrency(cost, currencySymbol)}
              </span>
            </div>

            <div className="overflow-x-auto border border-[var(--line)] rounded-xl">
              <table className="w-full text-xs text-left border-collapse font-mono">
                <thead className="bg-[var(--surface-2)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider border-b border-[var(--line)]">
                  <tr>
                    <th className="py-2.5 px-3">Channel Tier</th>
                    <th className="py-2.5 px-3">Selling Price</th>
                    <th className="py-2.5 px-3">Gross Margin %</th>
                    <th className="py-2.5 px-3">Markup %</th>
                    <th className="py-2.5 px-3">Break-Even ROAS</th>
                    <th className="py-2.5 px-3">Channel Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                  {[
                    {
                      tier: 'Distributor Tier (30% Margin)',
                      price: cost / 0.7,
                      margin: 30.0,
                      markup: 42.86,
                      beRoas: '1.43x',
                      role: 'High-volume regional master distributors',
                    },
                    {
                      tier: 'Wholesale Keystone (50% Margin)',
                      price: cost * 2,
                      margin: 50.0,
                      markup: 100.0,
                      beRoas: '2.00x',
                      role: 'Traditional retailer wholesale purchase price',
                    },
                    {
                      tier: 'Direct-to-Consumer / Retail MSRP',
                      price: metrics.price,
                      margin: metrics.grossMarginPercent,
                      markup: metrics.markupPercent,
                      beRoas: `${metrics.grossProfit > 0 ? (metrics.price / metrics.grossProfit).toFixed(2) : '—'}x`,
                      role: 'Final consumer sticker price (Shopify, TikTok Shop, Store)',
                    },
                  ].map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[var(--surface-2)] transition-colors">
                      <td className="py-2.5 px-3 font-bold text-[var(--ink)]">{row.tier}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{formatCurrency(row.price, currencySymbol)}</td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-600">{row.margin.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 font-semibold text-blue-600">{row.markup.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 font-bold text-amber-600">{row.beRoas}</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)] font-sans text-[11px]">{row.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] pt-3">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">Tiered Wholesale &amp; Volume Pricing Matrix</h3>
              <p className="text-xs text-[var(--ink-2)]">Model wholesale bulk discounts, B2B price breaks, and total batch revenue.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              Cost: {formatCurrency(cost, currencySymbol)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Tier Category</th>
                  <th className="py-2.5 px-3">Order Quantity</th>
                  <th className="py-2.5 px-3">Discount</th>
                  <th className="py-2.5 px-3">Unit Wholesale Price</th>
                  <th className="py-2.5 px-3">Unit Profit</th>
                  <th className="py-2.5 px-3">Gross Margin</th>
                  <th className="py-2.5 px-3">Total Batch Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {wholesaleTiers.map((t, idx) => {
                  const tierPrice = metrics.price * (1 - t.discountPct / 100);
                  const tierProfit = tierPrice - cost;
                  const tierMargin = tierPrice > 0 ? (tierProfit / tierPrice) * 100 : 0;
                  const batchProfit = tierProfit * t.qty;

                  return (
                    <tr key={idx} className="hover:bg-[var(--surface-2)] transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">{t.tier}</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">{t.qty.toLocaleString()} units</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">{t.discountPct > 0 ? `-${t.discountPct}%` : 'Full Retail'}</td>
                      <td className="py-2.5 px-3 font-bold text-[var(--ink)]">{formatCurrency(tierPrice, currencySymbol)}</td>
                      <td className={`py-2.5 px-3 font-semibold ${tierProfit >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                        {formatCurrency(tierProfit, currencySymbol)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">{tierMargin.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 font-black text-[#12B76A]">{formatCurrency(batchProfit, currencySymbol)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Overhead & Scale Curve */}
      {activeTab === 'breakeven' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">Monthly Fixed Overhead Absorption Curve</h3>
              <p className="text-xs text-[var(--ink-2)]">Projected net operating profit across monthly unit volumes amortizing {formatCurrency(monthlyOverhead, currencySymbol)} fixed overhead.</p>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
              Break-Even: {metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits} Units` : 'N/A'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Monthly Volume</th>
                  <th className="py-2.5 px-3">Gross Revenue</th>
                  <th className="py-2.5 px-3">Gross Profit</th>
                  <th className="py-2.5 px-3">Unit Overhead</th>
                  <th className="py-2.5 px-3">Fixed Overhead</th>
                  <th className="py-2.5 px-3">Net Operating Cashflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {[50, 100, 200, 300, 500, 1000, 2500].map((unitsTier) => {
                  const rev = unitsTier * metrics.price;
                  const gross = unitsTier * metrics.grossProfit;
                  const unitOv = monthlyOverhead / unitsTier;
                  const net = (metrics.netProfit * unitsTier) - monthlyOverhead;
                  const isCurrent = Math.abs(unitsTier - monthlyUnits) < 50;

                  return (
                    <tr key={unitsTier} className={isCurrent ? 'bg-[var(--surface-2)] font-bold' : ''}>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">
                        {unitsTier.toLocaleString()} units
                        {isCurrent && (
                          <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-[#111113] text-[#FFC21A] font-bold">
                            Current Target
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{formatCurrency(rev, currencySymbol)}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--ink)]">{formatCurrency(gross, currencySymbol)}</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">{formatCurrency(unitOv, currencySymbol)}/unit</td>
                      <td className="py-2.5 px-3 text-[var(--ink-2)]">-{formatCurrency(monthlyOverhead, currencySymbol)}</td>
                      <td className={`py-2.5 px-3 font-black ${net >= 0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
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
    </div>
  );

  // 5. Sticky Mobile HUD Component (matching ResultHud.tsx)
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        {/* Left: Net Profit Number & Clean Minimal Status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              NET / UNIT
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
                {formatCurrency(metrics.netProfit, currencySymbol)}
              </span>
              <span className={`font-mono text-[11px] font-bold uppercase tracking-wider ${profitColor}`}>
                {isLoss ? 'Loss' : isBreakEven ? 'Break-Even' : 'Profit'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Price & Net Margin mini stats + Expand Button */}
        <div className="flex items-center gap-2 text-right shrink-0">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
            <span>
              PRICE <strong className="text-white font-bold">{formatCurrency(metrics.price, currencySymbol)}</strong>
            </span>
            <span className="text-[10px] text-white/60">
              MARGIN <strong className="text-[#FFC21A] font-bold">{formatPercent(metrics.netMarginPercent)}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsHudExpanded(!isHudExpanded)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FFC21A] hover:text-[#14120A] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Toggle mobile KPI sheet"
          >
            {isHudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable 2x2 Obsidian Glass KPI Sheet on mobile */}
      {isHudExpanded && (
        <div className="p-3 bg-[#18181B] border-t border-white/10 grid grid-cols-2 gap-2 text-left animate-in slide-in-from-top-2 duration-150">
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">COGS Basis</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrency(cost, currencySymbol)}</span>
            <span className="font-mono text-[10px] text-white/60">Landed unit cost</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Gross Margin</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatPercent(metrics.grossMarginPercent)}</span>
            <span className="font-mono text-[10px] text-white/60">{formatCurrency(metrics.grossProfit, currencySymbol)} profit</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Markup %</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatPercent(metrics.markupPercent)}</span>
            <span className="font-mono text-[10px] text-white/60">{(metrics.price / (cost || 1)).toFixed(2)}x multiplier</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Break-Even</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{metrics.breakEvenUnits !== null ? `${metrics.breakEvenUnits}u` : '—'}</span>
            <span className="font-mono text-[10px] text-white/60">Fixed overhead</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      showModeToggle={false}
      onModeChange={(m) => {}}
      onReset={handleReset}
      onShare={handleShareLink}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      presetRow={presetSelectorBar}
      inputsPanel={inputsPanel}
      resultPanel={resultsPanel}
      analysisTabs={analysisTabsContent}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The 2026 E-Commerce Product Margin & Pricing Guide: Gross Margin, Markup & Keystone Math"
          takeaways={PRODUCT_MARGIN_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The Mathematical Difference Between Margin and Markup</h3>
              <p>
                The single most destructive error in retail and e-commerce accounting is conflating <strong>gross margin</strong> with <strong>markup percentage</strong>. While both express profitability, they use completely different denominators:
              </p>
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2 space-y-1">
                <div>• Gross Margin % = ((Selling Price - Cost) ÷ Selling Price) × 100</div>
                <div>• Markup % = ((Selling Price - Cost) ÷ Cost Price) × 100</div>
                <div>• Target Selling Price from Margin = Cost ÷ (1 - (Target Margin % ÷ 100))</div>
                <div>• Target Selling Price from Markup = Cost × (1 + (Target Markup % ÷ 100))</div>
              </div>
              <p className="mt-2 text-xs text-[var(--ink-2)]">
                If an item costs $50 and sells for $100, the markup is 100% ($50 ÷ $50), but the gross profit margin is only 50% ($50 ÷ $100). Adding a 50% markup to a $50 cost results in a $75 price and a 33.3% margin—often leaving insufficient cushion to cover shipping, processing fees, and digital customer acquisition.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Keystone Pricing vs Modern E-Commerce Multipliers</h3>
              <p>
                Traditional brick-and-mortar retail relies on <strong>Keystone Pricing</strong>: doubling manufacturing wholesale cost to set the retail price (a 100% markup, yielding a 50% gross margin). However, modern direct-to-consumer (DTC) brands selling on Shopify, TikTok Shop, or Amazon face variable customer acquisition costs (CPA), platform payment gateways (2.9% + $0.30), pick-and-pack fulfillment ($5–$8), and 3%–10% customer return drag.
              </p>
              <p className="mt-2 text-xs text-[var(--ink-2)]">
                Consequently, sustainable DTC businesses typically require a <strong>3.0x to 5.0x cost multiplier</strong> (67% to 80% gross margin). This creates the necessary financial headroom to bid aggressively in Meta and Google ad auctions while retaining healthy double-digit net operating profit.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. Volume Break-Even &amp; Fixed Overhead Absorption</h3>
              <p>
                Gross profit per unit must aggregate across monthly order volume to absorb fixed corporate overhead (salaries, office leases, Shopify apps, storage minimums).
              </p>
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] mt-2">
                <div>Break-Even Unit Volume = Total Monthly Fixed Overhead ÷ Net Contribution Per Unit</div>
              </div>
              <p className="mt-2 text-xs text-[var(--ink-2)]">
                If your fixed overhead is $3,500/month and your net cash profit after fulfillment and ad CPA is $22.23 per unit, your break-even threshold is exactly 158 units per month ($3,500 ÷ $22.23). Every unit sold beyond order #158 drops 100% of its contribution directly into pre-tax operating income.
              </p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={
        <>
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
          />
          <BentoSeoSection route={route} currencySymbol={currencySymbol} />
        </>
      }
    />
  );
};
