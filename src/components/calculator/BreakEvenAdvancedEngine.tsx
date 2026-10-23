import React, { useState, useMemo } from 'react';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import {
  calculateTargetProfitMetrics,
  simulateMonthlyScale,
  getAdVerdict,
  formatCurrency,
  formatPercent,
  formatMultiplier,
} from '../../utils/calculatorMath';
import {
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign,
  Copy,
  Check,
  ArrowRight,
  ShieldAlert,
  Zap,
  BarChart3,
  Layers,
  Store,
  ShoppingCart,
  Boxes,
  FileText,
  Info,
  ExternalLink
} from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

interface BreakEvenAdvancedEngineProps {
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
  currencySymbol?: string;
  onApplyPreset?: (presetInputs: Partial<CalculatorInputs>) => void;
}

export const BreakEvenAdvancedEngine: React.FC<BreakEvenAdvancedEngineProps> = ({
  inputs,
  outputs,
  currencySymbol = '$',
  onApplyPreset,
}) => {
  // State 1: Desired Net Margin Slider (Default: 20%)
  const [targetMargin, setTargetMargin] = useState<number>(20);

  // State 2: Monthly Ad Spend Simulation Slider (Default: $5,000)
  const [monthlySpend, setMonthlySpend] = useState<number>(5000);

  // State 3: Active Business Model Preset
  const [activeModel, setActiveModel] = useState<string>('shopify-dtc');

  // Copy state for Media Plan Brief
  const [copiedPlan, setCopiedPlan] = useState(false);

  // Derived Target Metrics (using reconciled display contribution to align target CPA and kill-point floor)
  const targetMetrics = useMemo(
    () =>
      calculateTargetProfitMetrics(
        outputs.grossRevenue,
        outputs.grossProfitBeforeAds,
        targetMargin
      ),
    [outputs.grossRevenue, outputs.grossProfitBeforeAds, targetMargin]
  );

  // Derived Simulation Metrics (only computed when Target ROAS is achievable; never falls back to arbitrary or non-target ROAS)
  const simulation = useMemo(
    () =>
      targetMetrics.isAchievable && targetMetrics.targetRoas !== null
        ? simulateMonthlyScale(
            monthlySpend,
            outputs.grossRevenue,
            outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds,
            targetMetrics.targetRoas
          )
        : null,
    [monthlySpend, outputs.grossRevenue, outputs.rawGrossProfitBeforeAds, outputs.grossProfitBeforeAds, targetMetrics.isAchievable, targetMetrics.targetRoas]
  );

  // Derived Live Ad Verdict
  const adVerdict = useMemo(
    () =>
      getAdVerdict(
        inputs.adSpendCpa,
        outputs.grossProfitBeforeAds,
        targetMetrics.targetAllowableCpa
      ),
    [inputs.adSpendCpa, outputs.grossProfitBeforeAds, targetMetrics.targetAllowableCpa]
  );

  // Preset definitions with full source attribution & scope documentation
  const businessModels = [
    {
      id: 'shopify-dtc',
      label: 'Shopify DTC',
      icon: <Store className="w-4 h-4" />,
      tag: '2.9% + $0.30 Fee • 3% Returns',
      inputs: {
        referralFeePercent: 0,
        processingFeePercent: 2.9,
        processingFeeFixed: 0.30,
        affiliatePercent: 0,
        refundRatePercent: 3,
      },
      officialSource: 'Shopify Official Pricing & Plan Terms',
      sourceUrl: 'https://www.shopify.com/pricing',
      market: 'US Domestic (Online Checkout)',
      lastChecked: 'October 2026',
      included: 'Official fee: Shopify Payments Basic card rate (2.9% + $0.30). Operational reserve: 3% estimated return allowance (not a platform fee).',
      excluded: 'Monthly subscription ($39–$399/mo), third-party gateway fee (2% without Shopify Payments), international cards (+1.5%)',
      nature: 'Configurable baseline assumption. Processing rates decrease to 2.4% + $0.30 on Advanced tier. Does not apply identically to every seller tier.'
    },
    {
      id: 'tiktok-shop',
      label: 'TikTok Shop US',
      icon: <ShoppingCart className="w-4 h-4" />,
      tag: '8% Referral • 10% Creator Affiliate',
      inputs: {
        referralFeePercent: 8.0,
        processingFeePercent: 0,
        processingFeeFixed: 0,
        affiliatePercent: 10,
        refundRatePercent: 4,
      },
      officialSource: 'TikTok Shop US Seller Center Policy',
      sourceUrl: 'https://seller-us.tiktok.com/',
      market: 'United States',
      lastChecked: 'October 2026',
      included: 'Official fee: 8.0% standard referral commission (card processing bundled). Voluntary setting: 10.0% creator affiliate cut. Operational reserve: 4.0% estimated return buffer.',
      excluded: '5.0% fine jewelry reduced tier, Fulfilled by TikTok (FBT) warehouse storage & shipping, seller-funded shipping vouchers',
      nature: 'Configurable baseline assumption. Affiliate commission is voluntary (typically 5%–20%). Every input is editable.'
    },
    {
      id: 'amazon-fba',
      label: 'Amazon FBA',
      icon: <Boxes className="w-4 h-4" />,
      tag: '15% Referral • FBA Logistics',
      inputs: {
        referralFeePercent: 15.0,
        processingFeePercent: 0,
        processingFeeFixed: 0,
        affiliatePercent: 0,
        refundRatePercent: 5,
      },
      officialSource: 'Amazon Seller Central Fee Schedule',
      sourceUrl: 'https://sellercentral.amazon.com/help/hub/reference/external/200336920',
      market: 'US Marketplace',
      lastChecked: 'October 2026',
      included: 'Official fee: 15.0% standard category referral commission. Operational reserve: 5% estimated return buffer (not an Amazon fee).',
      excluded: 'FBA per-unit fulfillment weight/size handling fees ($3.22+), monthly inventory storage fees, $39.99/mo Professional selling plan',
      nature: 'Configurable baseline assumption. FBA fulfillment fees vary significantly by package dimensions and weight and must be entered into Fulfillment Costs.'
    },
    {
      id: 'digital-saas',
      label: 'Digital / Info / SaaS',
      icon: <Zap className="w-4 h-4" />,
      tag: '3.5% Gateway • 0% COGS',
      inputs: {
        cogs: 0,
        shippingCost: 0,
        referralFeePercent: 0,
        processingFeePercent: 3.5,
        processingFeeFixed: 0.30,
        affiliatePercent: 0,
        refundRatePercent: 2,
      },
      officialSource: 'Stripe Standard Payments Pricing',
      sourceUrl: 'https://stripe.com/pricing',
      market: 'US / Global Card Networks',
      lastChecked: 'October 2026',
      included: 'Assumed 3.5% payment processing fee + $0.30 fixed fee (modeling domestic cards plus standard billing or international margin), 2% dispute/refund buffer, $0 COGS and $0 shipping',
      excluded: 'Chargeback dispute fees ($15/dispute if lost), custom wire transfer fees',
      nature: 'Baseline model for digital goods and software; no physical inventory or postage costs.'
    },
    {
      id: 'dropshipping',
      label: 'Dropshipping',
      icon: <Layers className="w-4 h-4" />,
      tag: '2.9% + $0.30 • 8% Refund Drag',
      inputs: {
        referralFeePercent: 0,
        processingFeePercent: 2.9,
        processingFeeFixed: 0.30,
        affiliatePercent: 0,
        refundRatePercent: 8,
      },
      officialSource: 'Shopify Payments & Supplier Processing Terms',
      sourceUrl: 'https://www.shopify.com/pricing',
      market: 'US Consumer Delivery from Overseas Supplier',
      lastChecked: 'October 2026',
      included: '2.9% + $0.30 gateway processing, elevated 8.0% return/chargeback buffer to reflect typical international transit dispute risks',
      excluded: 'Sourcing agent commissions, customs import duties, expedited air packet surcharges',
      nature: 'Risk-adjusted baseline assumption for dropshipping fulfillment timelines.'
    },
  ];

  const handleApplyModel = (model: typeof businessModels[0]) => {
    setActiveModel(model.id);
    if (onApplyPreset) {
      onApplyPreset(model.inputs);
    }
    trackEvent('model_preset_applied', { model_id: model.id });
  };

  const handleCopyMediaPlan = () => {
    const isKillNegative = outputs.grossProfitBeforeAds <= 0;
    const killPointText = isKillNegative
      ? `No viable CPA (Pre-ad contribution: ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)})`
      : `CPA > ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} (Break-Even ROAS: ${formatMultiplier(outputs.breakEvenRoas)})`;
    const targetPointText = targetMetrics.isAchievable && targetMetrics.targetAllowableCpa !== null
      ? `CPA ≤ ${formatCurrency(targetMetrics.targetAllowableCpa, currencySymbol)} (Target ROAS: ${formatMultiplier(targetMetrics.targetRoas)})`
      : `N/A — Desired ${targetMargin}% margin is unattainable with current unit contribution.`;

    const projectionBlock = simulation
      ? `• Status: ${simulation.statusLabel}
• Est. Orders Needed: ${simulation.estimatedOrders.toLocaleString()} orders
• Projected Revenue: ${formatCurrency(simulation.projectedGrossRevenue, currencySymbol)}
• Projected Net Profit: ${formatCurrency(simulation.projectedNetProfit, currencySymbol)} (${formatPercent(simulation.projectedNetMarginPercent)} Net Margin)
• Projected POAS (At Target ROAS): ${formatMultiplier(simulation.poas)}`
      : `• Projection Disabled: Target ROAS is N/A (${targetMetrics.unachievableReason || 'Target margin unattainable'}).`;

    const text = `🎯 MEDIA BUYING GUARDRAILS & TARGET ROAS BRIEF
────────────────────────────────────────
• Product Price: ${formatCurrency(outputs.grossRevenue, currencySymbol)}
• Landed COGS + Shipping: ${formatCurrency(inputs.cogs + inputs.shippingCost, currencySymbol)}
• Effective Platform Take-Rate: ${formatCurrency(outputs.totalPlatformFees, currencySymbol)} (${formatPercent(outputs.effectiveTakeRatePercent)})

🚨 AD CAMPAIGN RULES:
1. Hard Kill Point: ${killPointText}
   ➔ ${isKillNegative ? 'STOP ADS: Every sale loses or makes $0 before advertising. Increase price or reduce costs.' : `If Cost Per Purchase exceeds ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}, KILL OR PAUSE THE AD SET.`}
2. Target Scale Point: ${targetPointText}
   ➔ ${targetMetrics.isAchievable ? `Delivers desired ${targetMargin}% Net Profit Margin (${formatCurrency(targetMetrics.targetNetProfitPerUnit, currencySymbol)}/unit). When scaling, evaluate marginal CPA and blended store performance to verify incremental profitability.` : (targetMetrics.unachievableReason || 'Target margin cannot be achieved.')}

📊 MONTHLY BUDGET PROJECTION (${formatCurrency(monthlySpend, currencySymbol)} Ad Spend):
${projectionBlock}
────────────────────────────────────────
Generated with 100% Client-Side Precision at ${window.location.origin}/break-even-roas-calculator`;

    navigator.clipboard.writeText(text);
    setCopiedPlan(true);
    setTimeout(() => setCopiedPlan(false), 2200);
    trackEvent('media_plan_copied', { target_margin: targetMargin, monthly_spend: monthlySpend });
  };

  return (
    <div className="mt-8 max-w-6xl mx-auto space-y-8 font-sans">
      
      {/* 1. BUSINESS MODEL 1-CLICK PRESETS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight flex items-center space-x-2">
              <span>1-Click Business Model Presets</span>
              <span className="text-xs font-normal text-slate-400">
                (Published Schedules)
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">
              Auto-populates published payment gateways, marketplace take-rates, and standard refund drag buffers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-5">
          {businessModels.map(model => {
            const isSelected = activeModel === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => handleApplyModel(model)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100/80 text-slate-800 border-slate-200/80'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1.5">
                  <div className={`p-1 rounded-lg ${isSelected ? 'bg-white/10 text-white' : 'bg-white text-slate-700 border border-slate-200'}`}>
                    {model.icon}
                  </div>
                  <span className="text-xs sm:text-sm font-semibold">{model.label}</span>
                </div>
                <div className={`text-xs leading-tight ${isSelected ? 'text-slate-300' : 'text-slate-500 font-normal'}`}>
                  {model.tag}
                </div>
              </button>
            );
          })}
        </div>

        {/* Preset Documentation & Source Attribution Drawer */}
        {(() => {
          const activePresetMeta = businessModels.find(m => m.id === activeModel) || businessModels[0];
          return (
            <div className="mt-5 pt-4 border-t border-slate-100 bg-slate-50/80 rounded-xl p-4 sm:p-5 text-xs sm:text-sm text-slate-600">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200/70">
                <div className="flex items-center space-x-2 font-medium text-slate-800">
                  <Info className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Preset Scope & Official Source: <strong className="text-slate-900 font-semibold">{activePresetMeta.label}</strong></span>
                </div>
                <a
                  href={activePresetMeta.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-xs text-slate-700 hover:text-slate-950 font-medium underline underline-offset-2"
                >
                  <span>{activePresetMeta.officialSource}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3.5 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-slate-800 block mb-0.5">Market & Scope:</span>
                  <span className="text-slate-600 font-light">{activePresetMeta.market}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block mb-0.5">Date Last Checked:</span>
                  <span className="text-slate-600 font-light">{activePresetMeta.lastChecked}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block mb-0.5">Fees Included:</span>
                  <span className="text-slate-600 font-light">{activePresetMeta.included}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block mb-0.5">Fees Excluded:</span>
                  <span className="text-slate-600 font-light">{activePresetMeta.excluded}</span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/50 text-xs text-slate-500 font-light leading-relaxed">
                <span className="font-medium text-slate-700">Scope Note: </span>
                {activePresetMeta.nature} All calculator inputs remain 100% editable to model your exact merchant contract terms.
              </div>
            </div>
          );
        })()}
      </div>

      {/* 2. TARGET PROFIT CUSHION & KILL-POINT RULE (2-COLUMN GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Target Margin & Cushion Slider */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                    Target Profit Margin Cushion
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-light">
                    Never scale ads for $0 break-even. Lock in your desired net profit per unit.
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-slate-900 tabular-nums bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                {targetMargin}% Net
              </span>
            </div>

            {/* Slider Control */}
            <div className="pt-6 pb-4">
              <div className="flex items-center justify-between text-xs font-normal text-slate-500 mb-2">
                <span>0% (Floor)</span>
                <span>15% (Healthy DTC)</span>
                <span>25% (High Profit)</span>
                <span>35% (Digital)</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="1"
                value={targetMargin}
                onChange={e => setTargetMargin(parseInt(e.target.value) || 0)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#F97316]"
              />
            </div>

            {/* Dual Display: Break-Even Floor vs Target Scale Line */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50/80 border border-slate-200/80 shadow-2xs">
                <div className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">
                  Break-Even Floor (0% Profit)
                </div>
                <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
                  {outputs.breakEvenRoas !== null ? formatMultiplier(outputs.breakEvenRoas) : 'N/A'}
                </div>
                <div className="text-xs text-slate-500 mt-1.5 font-normal">
                  Kill Point CPA:{' '}
                  {outputs.grossProfitBeforeAds > 0 ? (
                    <span className="font-medium text-slate-800">{formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}</span>
                  ) : (
                    <span className="font-semibold text-crimson-600">
                      No viable CPA (pre-ad: {formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)})
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-amber-50/40 border border-amber-200/80 shadow-2xs">
                <div className="text-xs font-medium uppercase tracking-wider text-amber-800 mb-1">
                  Target ROAS ({targetMargin}% Net)
                </div>
                <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-amber-900 tabular-nums">
                  {targetMetrics.targetRoas !== null ? formatMultiplier(targetMetrics.targetRoas) : 'N/A'}
                </div>
                <div className="text-xs text-amber-800 mt-1.5 font-normal">
                  Target Max CPA:{' '}
                  {targetMetrics.targetAllowableCpa !== null ? (
                    <span className="font-semibold text-amber-950">{formatCurrency(targetMetrics.targetAllowableCpa, currencySymbol)}</span>
                  ) : (
                    <span className="font-semibold text-crimson-700">N/A</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col gap-1.5 text-xs sm:text-sm text-slate-500 font-light">
            <div className="flex items-center justify-between">
              <span>Required net profit per order:</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                +{formatCurrency(targetMetrics.targetNetProfitPerUnit, currencySymbol)}
              </span>
            </div>
            {targetMetrics.unachievableReason && (
              <div className="text-xs text-amber-900 bg-amber-50/90 border border-amber-200/80 rounded-xl p-3 mt-1 leading-relaxed">
                <strong>Target Unattainable:</strong> {targetMetrics.unachievableReason}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Actionable "Kill or Scale" Ad Rule Verdict */}
        <div className="lg:col-span-5 bg-[#1B1B1B] text-white rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between border border-[#3D3D3D]">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Media Buyer Ad Rule
                </span>
              </div>
            </div>

            <div className="py-5 space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="text-slate-400 text-xs uppercase tracking-wider mb-1 font-light">
                  Your Current Ad CPA
                </div>
                <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-white tabular-nums">
                  {formatCurrency(inputs.adSpendCpa, currencySymbol)}
                  <span className="text-xs font-normal text-slate-400 ml-2">
                    ({formatMultiplier(outputs.actualRoas)} current ROAS)
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                {adVerdict.recommendation}
              </p>
            </div>
          </div>

          {/* Copy Brief Button */}
          <div className="pt-4 border-t border-white/10">
            <button
              onClick={handleCopyMediaPlan}
              className="w-full py-3 px-4 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center space-x-2 active:scale-95 shadow-sm cursor-pointer"
            >
              {copiedPlan ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedPlan ? 'Brief Copied to Clipboard!' : 'Copy Media Plan Brief for Team/Client'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. REVERSE MONTHLY AD SPEND & SCALE SIMULATOR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-slate-100 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                Monthly Ad Spend & Revenue Scale Simulator
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-light mt-0.5">
                Simulate monthly ad budgets at your Target ROAS to project modeled dollar net cash profit.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-normal">Ad Budget:</span>
            <span className="text-base sm:text-lg font-bold text-slate-900 tabular-nums bg-slate-50 px-3 py-1 rounded-lg border border-slate-200">
              {formatCurrency(monthlySpend, currencySymbol)}/mo
            </span>
          </div>
        </div>

        {/* Spend Slider */}
        <div className="py-6 border-b border-slate-100">
          <div className="flex justify-between text-xs text-slate-500 font-medium mb-2">
            <span>$500/mo (Testing)</span>
            <span>$5,000/mo (Validation)</span>
            <span>$15,000/mo (Growth)</span>
            <span>$50,000/mo (Scale)</span>
          </div>
          <input
            type="range"
            min="500"
            max="50000"
            step="500"
            value={monthlySpend}
            onChange={e => setMonthlySpend(parseInt(e.target.value) || 500)}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#F97316]"
          />
        </div>

        {/* Unprofitable / Unattainable Target Banner */}
        {!simulation && (
          <div className={`mt-4 p-4 rounded-xl border text-xs ${
            (outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds) <= 0
              ? 'bg-crimson-50 border-crimson-200 text-crimson-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            <div className={`font-semibold flex items-center gap-1.5 mb-1 text-sm ${
              (outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds) <= 0
                ? 'text-crimson-800'
                : 'text-amber-900'
            }`}>
              <span>
                {(outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds) <= 0
                  ? '⚠️ Target-Based Projection Disabled — Structurally Unprofitable Unit Economics'
                  : '⚠️ Target-Based Projection Disabled — Target Margin Unattainable'}
              </span>
            </div>
            <p className={`leading-relaxed ${
              (outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds) <= 0
                ? 'text-crimson-700'
                : 'text-amber-800'
            }`}>
              {(outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds) <= 0
                ? `Unit contribution before advertising is ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}/order (${formatCurrency(outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds, currencySymbol, 3)} unrounded). Because every order produces a loss or $0 before ad spend, Break-Even ROAS and Target ROAS are undefined (N/A). Scaling monthly ad spend cannot fix negative pre-ad contribution and will only accelerate losses.`
                : `${targetMetrics.unachievableReason} Lower the Target Profit Margin Cushion slider or reduce product/fulfillment costs to enable monthly scale projections.`}
            </p>
          </div>
        )}

        {/* 4 Simulation Metric Cards (Clean, Thin, Confident Poppins Numbers) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Required Orders
            </div>
            <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
              {simulation ? simulation.estimatedOrders.toLocaleString() : 'N/A'}
            </div>
            <div className="text-xs text-slate-500 mt-1 font-normal">
              {simulation ? `~${Math.round(simulation.estimatedOrders / 30)} orders/day` : 'Target ROAS is N/A — projection disabled'}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Projected Gross Revenue
            </div>
            <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
              {simulation ? formatCurrency(simulation.projectedGrossRevenue, currencySymbol) : 'N/A'}
            </div>
            <div className="text-xs text-slate-500 mt-1 font-normal">
              {simulation ? `At ${formatMultiplier(simulation.simulatedRoas)} Target ROAS` : 'Target ROAS is N/A — projection disabled'}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Estimated Net Profit
            </div>
            <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
              {simulation ? formatCurrency(simulation.projectedNetProfit, currencySymbol) : 'N/A'}
            </div>
            <div className="text-xs text-slate-500 font-normal mt-1">
              {simulation ? `${formatPercent(simulation.projectedNetMarginPercent)} Net Margin` : 'Target ROAS is N/A — projection disabled'}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Projected POAS (Target)
            </div>
            <div className="text-2xl sm:text-3xl font-normal sm:font-medium text-slate-900 tabular-nums">
              {simulation ? formatMultiplier(simulation.poas) : 'N/A'}
            </div>
            <div className="text-xs text-slate-500 mt-1 font-light">
              {simulation
                ? (simulation.poas >= 1.0 ? '≥1.0x (Contribution exceeds ads)' : '<1.0x (Ads exceed contribution)')
                : 'Target ROAS is N/A — projection disabled'}
            </div>
          </div>
        </div>

        {/* Integer Order Volume Notice */}
        {simulation && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-start space-x-2.5 text-xs text-slate-500 font-light">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              <strong className="font-semibold text-slate-700">Integer Order Volume Notice:</strong> Modeled planning projection. Volume is derived in whole customer orders ({simulation.estimatedOrders.toLocaleString()} units), causing natural variance ({formatPercent(simulation.projectedNetMarginPercent)} modeled vs. {formatPercent(targetMargin)} target margin) from discrete unit fulfillment rather than continuous fractional orders. Internal calculations retain unrounded contribution values ({formatCurrency(outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds, currencySymbol, 3)} per unit in the default scenario) to prevent cumulative multi-order drift, while displayed financial figures are rounded to two decimal places ({formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}). Realized margins will vary with ad platform delivery, returns, and operating costs.
            </span>
          </div>
        )}
      </div>

      {/* 4. MONETIZATION & HIGH-VALUE TOOL INTEGRATIONS */}
      <div className="bg-[#1B1B1B] text-white rounded-2xl p-6 sm:p-7 border border-[#3D3D3D] shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm sm:text-base font-semibold tracking-tight text-white">
            Media Buyer Stack: Recommended Tools to Beat Break-Even ROAS
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="https://www.shopify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                E-Commerce Platform
              </div>
              <div className="text-sm font-bold text-white group-hover:text-slate-200 transition-colors">
                Shopify Platform →
              </div>
              <p className="text-xs text-slate-400 font-light mt-1.5 leading-relaxed">
                Direct-to-consumer store infrastructure with integrated checkout and merchant payment options.
              </p>
            </div>
          </a>

          <a
            href="https://www.triplewhale.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                Ad Attribution & MER
              </div>
              <div className="text-sm font-bold text-white group-hover:text-slate-200 transition-colors">
                Triple Whale Analytics →
              </div>
              <p className="text-xs text-slate-400 font-light mt-1.5 leading-relaxed">
                Multi-channel analytics platform for tracking blended marketing efficiency ratio (MER) and ad spend across channels.
              </p>
            </div>
          </a>

          <a
            href="https://foreplay.co"
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                Creative Research & Swipe Files
              </div>
              <div className="text-sm font-bold text-white group-hover:text-slate-200 transition-colors">
                Foreplay Creative Workflow →
              </div>
              <p className="text-xs text-slate-400 font-light mt-1.5 leading-relaxed">
                Organize, bookmark, and study social ad creatives and video hooks to research messaging trends and creative formats across platforms.
              </p>
            </div>
          </a>
        </div>
      </div>

    </div>
  );
};
