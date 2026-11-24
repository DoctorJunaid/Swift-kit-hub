import React, { useState, useMemo, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { NumberField } from '../tool-template/NumberField';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import { BreakEvenSeoDeepDive } from '../calculator/BreakEvenSeoDeepDive';
import { useRoasStore } from '../../stores/useRoasStore';
import {
  BUSINESS_MODEL_PRESETS,
  SAMPLE_DATA_PRESETS,
  formatCurrencySafe,
  formatPercentSafe,
  formatMultiplierSafe,
} from '../../stores/roasStore';
import {
  calculateOrderMetrics,
  generateSensitivityMatrix,
  formatCurrency,
  formatPercent,
  formatMultiplier,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import { trackEvent } from '../../utils/analytics';
import {
  TrendingUp,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Download,
  Copy,
  Check,
  Share2,
  FileSpreadsheet,
  AlertTriangle,
  Layers,
} from 'lucide-react';

interface BreakEvenCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const ROAS_TAKEAWAYS = [
  'Break-even ROAS is an operational survival floor, never a scaling target. Scaling at 1.0x net margin leaves zero cash buffer for returns, chargebacks, or overhead.',
  'Payment processor fixed cuts ($0.30–$0.49) and customer refund allowances compound aggressively on low-AOV checkouts, shrinking your maximum allowable ad spend.',
  'True POAS (Profit On Ad Spend) reconciles landed COGS and processing cuts to reveal whether ad spend is cash accretive (>1.0x) or dilutive (<1.0x).',
];

export const BreakEvenCalculatorPage: React.FC<BreakEvenCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const {
    inputs,
    derived,
    setInput,
    setMultipleInputs,
    applyBusinessModel,
    resetToDefaults,
  } = useRoasStore();

  const [showOverrides, setShowOverrides] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

  // Sticky HUD on mobile scroll
  const [showStickyHud, setShowStickyHud] = useState<boolean>(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleScroll = () => {
      setShowStickyHud(window.scrollY > 380);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync orderInputs for math engine & receipt modal
  const orderInputs: CalculatorInputs = useMemo(() => ({
    price: derived.effectiveAov,
    shippingCharged: 0,
    discount: 0,
    cogs: inputs.cogs,
    shippingCost: inputs.ship,
    referralFeePercent: inputs.referralPercent,
    listingFeeFixed: 0,
    processingFeePercent: inputs.feePercent,
    processingFeeFixed: inputs.feeFixed,
    affiliatePercent: 0,
    offsiteAdsPercent: 0,
    surchargePercent: 0,
    refundRatePercent: inputs.refundPercent,
    adSpendCpa: derived.effectiveCpa,
  }), [
    derived.effectiveAov,
    derived.effectiveCpa,
    inputs.cogs,
    inputs.ship,
    inputs.referralPercent,
    inputs.feePercent,
    inputs.feeFixed,
    inputs.refundPercent,
  ]);

  const orderOutputs: CalculatorOutputs = useMemo(() => {
    return calculateOrderMetrics(orderInputs);
  }, [orderInputs]);

  // Sensitivity Matrix (5 standard scenarios from verify-math)
  const sensitivityRows = useMemo(() => {
    if (!derived.isProfitableBeforeAds || derived.breakEvenRoas === null) return [];
    return generateSensitivityMatrix(
      derived.effectiveAov,
      orderOutputs.grossProfitBeforeAds,
      derived.breakEvenRoas
    );
  }, [derived.effectiveAov, orderOutputs.grossProfitBeforeAds, derived.breakEvenRoas, derived.isProfitableBeforeAds]);

  // Preset switching
  const activePreset = BUSINESS_MODEL_PRESETS.find((p) => p.id === inputs.activeModelPresetId) || BUSINESS_MODEL_PRESETS[0];

  const handleApplyPreset = (presetId: string) => {
    applyBusinessModel(presetId);
    trackEvent('roas_preset_applied', { preset: presetId });
  };

  const handleReset = () => {
    resetToDefaults();
    trackEvent('roas_calculator_reset');
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('price', derived.effectiveAov.toString());
    url.searchParams.set('cpa', derived.effectiveCpa.toString());
    url.searchParams.set('cogs', inputs.cogs.toString());
    url.searchParams.set('ship', inputs.ship.toString());
    url.searchParams.set('fee_pct', inputs.feePercent.toString());
    url.searchParams.set('fee_fix', inputs.feeFixed.toString());
    url.searchParams.set('preset', inputs.activeModelPresetId);
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('roas_share_copied');
  };

  const handleCopyBrief = () => {
    const brief = `📊 BREAK-EVEN ROAS AUDIT BRIEF (SwiftKitHub)
• Retail Price (AOV): ${formatCurrencySafe(derived.effectiveAov, currencySymbol)}
• Landed COGS & Shipping: ${formatCurrencySafe(inputs.cogs + inputs.ship, currencySymbol)} (${formatCurrencySafe(inputs.cogs, currencySymbol)} COGS + ${formatCurrencySafe(inputs.ship, currencySymbol)} Ship)
• Platform Processing Fees: ${formatCurrencySafe(derived.feeAmount, currencySymbol)} (${inputs.feePercent}% + ${formatCurrencySafe(inputs.feeFixed, currencySymbol)})
• Pre-Ad Contribution Margin: ${formatCurrencySafe(derived.contributionMargin, currencySymbol)} (${derived.effectiveAov > 0 ? ((derived.contributionMargin / derived.effectiveAov) * 100).toFixed(1) : 0}% margin)
• BREAK-EVEN ROAS FLOOR: ${derived.breakEvenRoas !== null ? `${derived.breakEvenRoas.toFixed(2)}x` : 'N/A'} (Kill-Point CPA: ${formatCurrencySafe(derived.contributionMargin, currencySymbol)})
• Current Realized ROAS: ${derived.currentRoas !== null ? `${derived.currentRoas.toFixed(2)}x` : 'N/A'} (@ ${formatCurrencySafe(derived.effectiveCpa, currencySymbol)} CPA)
• Net Cash Profit/Unit: ${derived.netProfitPerOrder >= 0 ? '+' : ''}${formatCurrencySafe(derived.netProfitPerOrder, currencySymbol)} (${derived.netMarginPercent !== null ? derived.netMarginPercent.toFixed(1) : 0}% net margin)
• True POAS (Cash Multiple): ${derived.currentPoas !== null ? `${derived.currentPoas.toFixed(2)}x` : 'N/A'} (${derived.currentPoas !== null && derived.currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'})
• STOP-LOSS RULE: IF 3-Day Ad CPA > ${formatCurrencySafe(derived.contributionMargin, currencySymbol)} THEN PAUSE AD SET IMMEDIATELY.
Reconciled via SwiftKitHub: https://swiftkithub.com/break-even-roas-calculator`;
    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
    trackEvent('roas_brief_copied');
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Unit / Note'],
      ['Retail Selling Price (AOV)', derived.effectiveAov.toFixed(2), currencySymbol],
      ['Product Landed COGS', inputs.cogs.toFixed(2), currencySymbol],
      ['Shipping & Packaging', inputs.ship.toFixed(2), currencySymbol],
      ['Platform Gateway Fee', derived.feeAmount.toFixed(2), `${inputs.feePercent}% + ${currencySymbol}${inputs.feeFixed}`],
      ['Customer Refund Allowance', derived.refundDrag.toFixed(2), `${inputs.refundPercent}% reserve`],
      ['Gross Contribution (Kill CPA)', derived.contributionMargin.toFixed(2), `${currencySymbol} max allowable CPA`],
      ['Break-Even ROAS Floor', derived.breakEvenRoas !== null ? derived.breakEvenRoas.toFixed(2) : 'N/A', 'Multiple'],
      ['Current Media CPA', derived.effectiveCpa.toFixed(2), `${currencySymbol}/acquisition`],
      ['Current Media ROAS', derived.currentRoas !== null ? derived.currentRoas.toFixed(2) : 'N/A', 'Multiple'],
      ['Net Profit per Order', derived.netProfitPerOrder.toFixed(2), currencySymbol],
      ['Net Margin Percent', derived.netMarginPercent !== null ? `${derived.netMarginPercent.toFixed(1)}%` : '0%', 'Margin'],
      ['Target ROAS', derived.targetRoas !== null ? derived.targetRoas.toFixed(2) : 'N/A', `@ ${inputs.targetMarginPercent}% goal`],
      ['True POAS', derived.currentPoas !== null ? derived.currentPoas.toFixed(2) : 'N/A', 'Cash multiple'],
      ['Stop-Loss Rule', `Pause ad set if CPA exceeds ${currencySymbol}${derived.contributionMargin.toFixed(2)}`, 'Action trigger'],
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.map((cell) => `"${cell}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `swiftkithub-breakeven-roas-audit.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    trackEvent('roas_csv_downloaded');
  };

  const stickyHud = showStickyHud ? (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[540px] bg-[#110E1B]/95 text-white backdrop-blur-md px-5 py-3 rounded-[16px] shadow-[0_12px_36px_rgba(0,0,0,0.35)] border border-white/10 flex items-center justify-between">
      <div>
        <span className="block text-[11px] text-[#A29DB8] font-medium">Break-Even ROAS</span>
        <div className="text-[17px] sm:text-[19px] font-bold text-white tabular-nums">
          {derived.breakEvenRoas !== null ? `${derived.breakEvenRoas.toFixed(2)}x` : 'N/A'}
          <span className="text-[12px] font-medium text-[#A29DB8] ml-1">floor</span>
        </div>
      </div>
      <div className="text-right">
        <span className="block text-[11px] text-[#A29DB8] font-medium">Kill CPA</span>
        <span className="text-[14px] sm:text-[15px] font-bold text-white tabular-nums">
          {formatCurrencySafe(derived.contributionMargin, currencySymbol)}
        </span>
      </div>
      <button
        type="button"
        onClick={handleCopyShareUrl}
        className="ml-2 px-3 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[12px] font-semibold transition-colors cursor-pointer"
      >
        {copiedLink ? 'Copied' : 'Share'}
      </button>
    </div>
  ) : null;

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1 || 'Break-Even ROAS & Max CPA Calculator'}
      currencySymbol={currencySymbol}
      badgeText="2027 Ad Economics Engine"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      recommendedRail={
        <RecommendedToolsRail
          currentSlug="break-even-roas-calculator"
          categorySlug="marketing-advertising-calculators"
          toolSlugs={[
            'product-margin-calculator',
            'shopify-fee-calculator',
            'meta-ads-profit-calculator',
          ]}
        />
      }
      guideSection={
        <GuideAccordion
          title="Break-Even ROAS Calculation: Formulas, Sensitivity & Stop-Loss Rules"
          takeaways={ROAS_TAKEAWAYS}
        >
          <BreakEvenSeoDeepDive
            price={derived.effectiveAov}
            cogs={inputs.cogs}
            shippingCost={inputs.ship}
            cpa={derived.effectiveCpa}
            breakEvenRoas={derived.breakEvenRoas}
            grossProfitBeforeAds={derived.contributionMargin}
            currencySymbol={currencySymbol}
          />
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <div className="space-y-8">
        {/* Dual-Card High-Impact Studio Workbench */}
        <section aria-label="Break-Even ROAS Studio Workbench" className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Input Studio (7 cols on desktop) */}
            <div className="lg:col-span-7 bg-white rounded-[20px] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] flex flex-col justify-between text-left">
              <div>
                {/* Header & Reset */}
                <div className="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#110E1B] shrink-0" />
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                      Order Economics &amp; Ad Budget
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

                {/* Sleek Segmented Format Presets Track */}
                <div className="mt-4">
                  <label className="block text-[13px] font-bold text-[#110E1B] mb-2">
                    Operating Model Presets
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-4 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC] gap-1">
                    {[
                      { id: 'shopify-dtc', label: 'Shopify DTC' },
                      { id: 'tiktok-shop-us', label: 'TikTok Shop' },
                      { id: 'amazon-fba', label: 'Amazon FBA' },
                      { id: 'saas-digital', label: 'Digital SaaS' },
                    ].map((preset) => {
                      const active = inputs.activeModelPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleApplyPreset(preset.id)}
                          className={`h-[38px] rounded-[9px] text-[12px] sm:text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center truncate px-2 ${
                            active
                              ? 'bg-[#6929EC] text-white shadow-xs'
                              : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary 2-Column Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <NumberField
                    id="break-even-aov"
                    label="Retail Selling Price (AOV)"
                    value={inputs.aov}
                    onChange={(val) => setInput('aov', val)}
                    prefix={currencySymbol}
                    step={1}
                    min={0}
                    helperText="Gross customer checkout price"
                  />

                  <NumberField
                    id="break-even-cpa"
                    label="Current Target CPA"
                    value={inputs.cpa}
                    onChange={(val) => setInput('cpa', val)}
                    prefix={currencySymbol}
                    step={0.5}
                    min={0}
                    helperText="Cost per customer acquisition"
                  />

                  <NumberField
                    id="break-even-cogs"
                    label="Product Cost (COGS)"
                    value={inputs.cogs}
                    onChange={(val) => setInput('cogs', val)}
                    prefix={currencySymbol}
                    step={0.5}
                    min={0}
                    helperText="Manufacturing & landed freight"
                  />

                  <NumberField
                    id="break-even-ship"
                    label="Shipping & Packaging"
                    value={inputs.ship}
                    onChange={(val) => setInput('ship', val)}
                    prefix={currencySymbol}
                    step={0.5}
                    min={0}
                    helperText="Courier label and fulfillment box"
                  />
                </div>

                {/* Collapsible Fee & Margin Overrides */}
                <div className="mt-4 pt-3 border-t border-[#DCD8EC]">
                  <button
                    type="button"
                    onClick={() => setShowOverrides(!showOverrides)}
                    className="flex items-center justify-between w-full text-[12.5px] font-semibold text-[#5E5B70] hover:text-[#110E1B] cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#6929EC]" />
                      <span>Payment fees &amp; target margin overrides</span>
                    </div>
                    {showOverrides ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showOverrides && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-[#DCD8EC] animate-in slide-in-from-top-1 duration-150">
                      <NumberField
                        id="break-even-fee-pct"
                        label="Gateway Fee (%)"
                        value={inputs.feePercent}
                        onChange={(val) => setInput('feePercent', val)}
                        suffix="%"
                        step={0.1}
                        min={0}
                        max={100}
                      />
                      <NumberField
                        id="break-even-fee-fixed"
                        label="Fixed Surcharge ($)"
                        value={inputs.feeFixed}
                        onChange={(val) => setInput('feeFixed', val)}
                        prefix={currencySymbol}
                        step={0.05}
                        min={0}
                      />
                      <NumberField
                        id="break-even-target-margin"
                        label="Target Margin (%)"
                        value={inputs.targetMarginPercent}
                        onChange={(val) => setInput('targetMarginPercent', val)}
                        suffix="%"
                        step={1}
                        min={0}
                        max={90}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Status Caption */}
              <div className="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[12px] text-[#5E5B70]">
                <span>
                  Pre-Ad Contribution:{' '}
                  <strong className="text-[#110E1B] font-bold">
                    {formatCurrencySafe(derived.contributionMargin, currencySymbol)}
                  </strong>
                  {' '}({derived.effectiveAov > 0 ? ((derived.contributionMargin / derived.effectiveAov) * 100).toFixed(1) : 0}%)
                </span>
                <span className="font-semibold text-[#6929EC]">
                  Fee Cut: {formatCurrencySafe(derived.feeAmount, currencySymbol)}
                </span>
              </div>
            </div>

            {/* Right Card: High-Contrast Electric Purple Cockpit (5 cols on desktop) */}
            <div className="lg:col-span-5 bg-[#6929EC] text-white rounded-[20px] border border-[#5B1FD6] shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] p-6 sm:p-7 flex flex-col justify-between text-left relative overflow-hidden">
              <div>
                {/* Cockpit Top Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-white/20">
                  <span className="text-[13px] font-semibold text-white tracking-wide">
                    ROAS Floor &amp; Ad Stop-Loss
                  </span>
                  <span className="text-[11px] font-medium text-white/80">
                    {derived.profitStatus === 'profitable'
                      ? 'Scale Zone'
                      : derived.profitStatus === 'warning'
                      ? 'Tight Margin'
                      : 'Stop-Loss Zone'}
                  </span>
                </div>

                {/* Hero Primary Metric (Break-Even ROAS Floor) */}
                <div className="mt-5 pb-5 border-b border-white/20">
                  <span className="text-[13px] font-medium text-white/80 block">
                    Break-Even ROAS Floor
                  </span>
                  <div className="text-[44px] sm:text-[48px] font-bold text-white tracking-tight mt-1 font-display leading-none">
                    <OdometerNumber
                      value={derived.breakEvenRoas !== null ? `${derived.breakEvenRoas.toFixed(2)}x` : 'N/A'}
                    />
                  </div>
                  <div className="text-[12px] text-white/75 font-medium mt-1">
                    Minimum ad return needed to avoid losing money after COGS &amp; fees
                  </div>
                </div>

                {/* 4-Stat Column Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Max Ad CPA</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {formatCurrencySafe(derived.contributionMargin, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">Kill floor</span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Net Profit</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {derived.netProfitPerOrder >= 0 ? '+' : ''}{formatCurrencySafe(derived.netProfitPerOrder, currencySymbol)}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      {derived.netMarginPercent !== null ? `${derived.netMarginPercent.toFixed(1)}%` : '0%'}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">Target ROAS</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {derived.targetRoas !== null ? `${derived.targetRoas.toFixed(2)}x` : '—'}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      @{inputs.targetMarginPercent}% goal
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] text-white/70 font-medium truncate">True POAS</span>
                    <div className="text-[17px] sm:text-[18px] font-bold text-white tabular-nums mt-0.5">
                      {derived.currentPoas !== null ? `${derived.currentPoas.toFixed(2)}x` : '—'}
                    </div>
                    <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                      {derived.currentPoas !== null && derived.currentPoas >= 1.0 ? 'Accretive' : 'Dilutive'}
                    </span>
                  </div>
                </div>

                {/* Professional Ruled Rows (No Nested Card Boxes) */}
                <div className="mt-4 pt-2 border-t border-white/15 divide-y divide-white/15 text-[13px]">
                  {/* Row 1: Kill-Point Stop Loss */}
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Kill-Point Stop-Loss</span>
                    <span className="font-bold text-white text-right tabular-nums">
                      Pause ad if CPA &gt; {formatCurrencySafe(derived.contributionMargin, currencySymbol)}
                    </span>
                  </div>

                  {/* Row 2: Current Media ROAS */}
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Current Media ROAS</span>
                    <div className="flex items-center gap-1.5 text-right">
                      <span className="font-bold text-white tabular-nums">
                        {derived.currentRoas !== null ? `${derived.currentRoas.toFixed(2)}x` : '—'}
                      </span>
                      <span className="text-white/60 font-medium text-[11.5px]">
                        ({formatCurrencySafe(derived.effectiveAov, currencySymbol)} / {formatCurrencySafe(derived.effectiveCpa, currencySymbol)})
                      </span>
                    </div>
                  </div>

                  {/* Row 3: Gross Unit Contribution */}
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-white/80 font-medium">Gross Contribution</span>
                    <span className="font-bold text-white text-right tabular-nums">
                      {formatCurrencySafe(derived.contributionMargin, currencySymbol)} ({derived.effectiveAov > 0 ? ((derived.contributionMargin / derived.effectiveAov) * 100).toFixed(1) : 0}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="pt-5 mt-4 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="h-10 px-4 rounded-[10px] bg-white hover:bg-slate-100 text-[#110E1B] font-bold text-[12px] inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#110E1B]" /> : <Copy className="w-3.5 h-3.5 text-[#110E1B]" />}
                  <span>{copiedBrief ? 'Copied Brief!' : 'Copy Media Plan'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCsv}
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
                  onClick={handleCopyShareUrl}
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

        {/* Section B: Capital Allocation Breakdown (Linear Multi-Segment Track) */}
        <section className="rounded-[20px] bg-white border border-[#DCD8EC] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] space-y-4 text-left">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCD8EC]">
            <h3 className="text-[16px] sm:text-[18px] font-bold text-[#110E1B]">
              Unit Revenue Allocation Breakdown
            </h3>
            <span className="text-[12px] font-mono text-[#86829A]">
              Retail: {formatCurrencySafe(derived.effectiveAov, currencySymbol)}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-5 rounded-[8px] bg-[#F4F1FA] overflow-hidden flex shadow-inner">
            {derived.effectiveAov > 0 && (
              <>
                {/* Net Profit */}
                {derived.netProfitPerOrder > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (derived.netProfitPerOrder / derived.effectiveAov) * 100)}%` }}
                    className="bg-[#6929EC] h-full transition-all"
                    title={`Net Profit: ${formatCurrencySafe(derived.netProfitPerOrder, currencySymbol)}`}
                  />
                )}
                {/* Ad Spend CPA */}
                {derived.effectiveCpa > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (derived.effectiveCpa / derived.effectiveAov) * 100)}%` }}
                    className="bg-[#D97706] h-full transition-all"
                    title={`Ad CPA: ${formatCurrencySafe(derived.effectiveCpa, currencySymbol)}`}
                  />
                )}
                {/* COGS & Shipping */}
                {derived.totalFulfillment > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (derived.totalFulfillment / derived.effectiveAov) * 100)}%` }}
                    className="bg-[#64748B] h-full transition-all"
                    title={`COGS & Shipping: ${formatCurrencySafe(derived.totalFulfillment, currencySymbol)}`}
                  />
                )}
                {/* Platform Processing Fees */}
                {derived.feeAmount > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (derived.feeAmount / derived.effectiveAov) * 100)}%` }}
                    className="bg-[#E11D48] h-full transition-all"
                    title={`Platform Fee: ${formatCurrencySafe(derived.feeAmount, currencySymbol)}`}
                  />
                )}
              </>
            )}
          </div>

          {/* Typographic Legend */}
          <div className="flex items-center gap-x-5 gap-y-2 flex-wrap text-[12.5px] pt-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#6929EC] shrink-0" />
              <span className="text-[#110E1B] font-semibold">
                Net Profit:{' '}
                <strong className="text-[#6929EC] font-bold">
                  {formatCurrencySafe(derived.netProfitPerOrder, currencySymbol)}
                </strong>{' '}
                ({derived.netMarginPercent !== null ? `${derived.netMarginPercent.toFixed(1)}%` : '0%'})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#D97706] shrink-0" />
              <span className="text-[#5E5B70]">
                Ad Spend CPA:{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrencySafe(derived.effectiveCpa, currencySymbol)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#64748B] shrink-0" />
              <span className="text-[#5E5B70]">
                Fulfillment (COGS &amp; Ship):{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrencySafe(derived.totalFulfillment, currencySymbol)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#E11D48] shrink-0" />
              <span className="text-[#5E5B70]">
                Platform Fee:{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatCurrencySafe(derived.feeAmount, currencySymbol)}
                </strong>
              </span>
            </div>
          </div>
        </section>

        {/* Section C: Sensitivity Matrix Table */}
        {sensitivityRows.length > 0 && (
          <section className="rounded-[20px] bg-white border border-[#DCD8EC] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] text-left">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCD8EC] mb-4">
              <div>
                <h3 className="text-[16px] sm:text-[18px] font-bold text-[#110E1B]">
                  ROAS Sensitivity &amp; Scaling Matrix
                </h3>
                <p className="text-[12px] text-[#5E5B70] mt-0.5">
                  How net profit and margin evolve across media buying performance tiers
                </p>
              </div>
              <span className="text-[12px] font-mono text-[#86829A]">5 Tiers Analyzed</span>
            </div>

            <div className="overflow-x-auto rounded-[12px] border border-[#DCD8EC]">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Performance Scenario</th>
                    <th className="py-3 px-4 text-right">Target ROAS</th>
                    <th className="py-3 px-4 text-right">Implied Ad CPA</th>
                    <th className="py-3 px-4 text-right">Unit Net Profit</th>
                    <th className="py-3 px-4 text-right">Net Margin</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD8EC]">
                  {sensitivityRows.map((row) => {
                    const isLoss = row.status === 'loss';
                    const isFloor = row.status === 'break-even';
                    return (
                      <tr
                        key={row.scenarioName}
                        className={`hover:bg-[#FAF9FD] transition-colors ${
                          isLoss ? 'bg-rose-50/25' : isFloor ? 'bg-amber-50/20' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-semibold text-[#110E1B]">
                          {row.scenarioName}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#6929EC]">
                          {row.simulatedRoas.toFixed(2)}x
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#5E5B70]">
                          {formatCurrency(row.impliedCpa, currencySymbol)}
                        </td>
                        <td className={`py-3 px-4 text-right font-mono font-bold ${
                          row.netProfit >= 0 ? 'text-[#110E1B]' : 'text-rose-700'
                        }`}>
                          {row.netProfit >= 0 ? '+' : ''}{formatCurrency(row.netProfit, currencySymbol)}
                        </td>
                        <td className={`py-3 px-4 text-right font-mono font-semibold ${
                          row.netMarginPercent > 15
                            ? 'text-[#6929EC]'
                            : row.netMarginPercent < 0
                            ? 'text-rose-700'
                            : 'text-[#110E1B]'
                        }`}>
                          {formatPercent(row.netMarginPercent)}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-[11.5px] font-bold">
                          {isLoss ? (
                            <span className="text-rose-700">Stop-Loss Trigger</span>
                          ) : isFloor ? (
                            <span className="text-amber-700">Break-Even Floor</span>
                          ) : (
                            <span className="text-emerald-700">Profitable Scale</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Modals */}
      <ReceiptCanvasModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        inputs={orderInputs}
        outputs={orderOutputs}
        platformName={`ROAS Audit: ${activePreset.name}`}
        currencySymbol={currencySymbol}
        toolTitle="Break-Even ROAS Audit"
      />
    </ToolPageTemplate>
  );
};

export default BreakEvenCalculatorPage;
