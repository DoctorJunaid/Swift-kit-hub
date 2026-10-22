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
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Zap,
  BarChart3,
  Layers,
  Store,
  ShoppingCart,
  Boxes,
  FileText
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

  // Derived Target Metrics (using full precision internal contribution)
  const targetMetrics = useMemo(
    () =>
      calculateTargetProfitMetrics(
        outputs.grossRevenue,
        outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds,
        targetMargin
      ),
    [outputs.grossRevenue, outputs.rawGrossProfitBeforeAds, outputs.grossProfitBeforeAds, targetMargin]
  );

  // Derived Simulation Metrics (using full precision internal contribution for exact integer order reconciliation)
  const simulation = useMemo(
    () =>
      simulateMonthlyScale(
        monthlySpend,
        outputs.grossRevenue,
        outputs.rawGrossProfitBeforeAds ?? outputs.grossProfitBeforeAds,
        targetMetrics.targetRoas || outputs.breakEvenRoas || 2.0
      ),
    [monthlySpend, outputs.grossRevenue, outputs.rawGrossProfitBeforeAds, outputs.grossProfitBeforeAds, targetMetrics.targetRoas, outputs.breakEvenRoas]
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

  // Preset definitions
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
    const text = `🎯 MEDIA BUYING GUARDRAILS & TARGET ROAS BRIEF
────────────────────────────────────────
• Product Price: ${formatCurrency(outputs.grossRevenue, currencySymbol)}
• Landed COGS + Shipping: ${formatCurrency(inputs.cogs + inputs.shippingCost, currencySymbol)}
• Platform Take-Rate: ${formatCurrency(outputs.totalPlatformFees, currencySymbol)} (${formatPercent(outputs.effectiveTakeRatePercent)})

🚨 AD CAMPAIGN RULES:
1. Hard Kill Point: CPA > ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)} (Break-Even ROAS: ${formatMultiplier(outputs.breakEvenRoas)})
   ➔ If Cost Per Purchase exceeds ${formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}, KILL OR PAUSE THE AD SET.
2. Target Scale Point: CPA ≤ ${formatCurrency(targetMetrics.targetAllowableCpa, currencySymbol)} (Target ROAS: ${formatMultiplier(targetMetrics.targetRoas)})
   ➔ Delivers desired ${targetMargin}% Net Profit Margin (${formatCurrency(targetMetrics.targetNetProfitPerUnit, currencySymbol)}/unit).
   ➔ Safe to scale ad budget by +20% every 48 hours.

📊 MONTHLY BUDGET PROJECTION (${formatCurrency(monthlySpend, currencySymbol)} Ad Spend):
• Est. Orders Needed: ${simulation.estimatedOrders.toLocaleString()} orders
• Projected Revenue: ${formatCurrency(simulation.projectedGrossRevenue, currencySymbol)}
• Projected Net Profit: ${formatCurrency(simulation.projectedNetProfit, currencySymbol)} (${formatPercent(simulation.projectedNetMarginPercent)} Net Margin)
• Projected POAS: ${formatMultiplier(simulation.poas)}
────────────────────────────────────────
Generated with 100% Client-Side Precision at ${window.location.origin}/break-even-roas-calculator`;

    navigator.clipboard.writeText(text);
    setCopiedPlan(true);
    setTimeout(() => setCopiedPlan(false), 2200);
    trackEvent('media_plan_copied', { target_margin: targetMargin, monthly_spend: monthlySpend });
  };

  return (
    <div className="mt-6 max-w-6xl mx-auto space-y-6 font-sans">
      
      {/* 1. BUSINESS MODEL 1-CLICK PRESETS */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100 gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight flex items-center space-x-2">
              <span>1-Click Business Model Presets</span>
              <span className="text-[11px] font-normal text-slate-400">
                (Published Schedules)
              </span>
            </h3>
            <p className="text-xs text-slate-500 font-normal mt-0.5">
              Auto-populates published payment gateways, marketplace take-rates, and standard refund drag buffers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-4">
          {businessModels.map(model => {
            const isSelected = activeModel === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => handleApplyModel(model)}
                className={`text-left p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100/80 text-slate-800 border-slate-200/80'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1.5">
                  <div className={`p-1 rounded-md ${isSelected ? 'bg-white/10 text-white' : 'bg-white text-slate-700 border border-slate-200'}`}>
                    {model.icon}
                  </div>
                  <span className="text-xs font-semibold">{model.label}</span>
                </div>
                <div className={`text-[10px] leading-tight ${isSelected ? 'text-slate-300' : 'text-slate-500 font-light'}`}>
                  {model.tag}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. TARGET PROFIT CUSHION & KILL-POINT RULE (2-COLUMN GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Target Margin & Cushion Slider */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 tracking-tight">
                    Target Profit Margin Cushion
                  </h3>
                  <p className="text-xs text-slate-500 font-light">
                    Never scale ads for $0 break-even. Lock in your desired net profit per unit.
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold text-slate-900 tabular-nums bg-slate-100 px-3 py-1 rounded-md border border-slate-200">
                {targetMargin}% Net
              </span>
            </div>

            {/* Slider Control */}
            <div className="pt-6 pb-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
                <span>0% (Break-Even Floor)</span>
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
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
                  Break-Even Floor (0% Profit)
                </div>
                <div className="text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatMultiplier(outputs.breakEvenRoas)}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Kill Point CPA: <span className="font-medium text-slate-700">{formatCurrency(outputs.grossProfitBeforeAds, currencySymbol)}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80">
                <div className="text-[11px] font-medium uppercase tracking-wider text-amber-700 mb-1">
                  Target ROAS ({targetMargin}% Net Profit)
                </div>
                <div className="text-2xl font-semibold text-amber-700 tabular-nums">
                  {formatMultiplier(targetMetrics.targetRoas)}
                </div>
                <div className="text-xs text-amber-800 mt-1">
                  Target Max CPA: <span className="font-semibold text-amber-900">{formatCurrency(targetMetrics.targetAllowableCpa, currencySymbol)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-light">
            <span>Required net profit per order:</span>
            <span className="font-semibold text-slate-800 tabular-nums">
              +{formatCurrency(targetMetrics.targetNetProfitPerUnit, currencySymbol)}
            </span>
          </div>
        </div>

        {/* Right Column: Actionable "Kill or Scale" Ad Rule Verdict */}
        <div className="lg:col-span-5 bg-[#1B1B1B] text-white rounded-2xl p-6 sm:p-7 shadow-md flex flex-col justify-between border border-[#3D3D3D]">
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

            <div className="py-5 space-y-3.5 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-slate-400 text-[11px] uppercase tracking-wider mb-1">
                  Your Current Ad CPA
                </div>
                <div className="text-xl font-bold text-white tabular-nums">
                  {formatCurrency(inputs.adSpendCpa, currencySymbol)}
                  <span className="text-xs font-normal text-slate-400 ml-2">
                    ({formatMultiplier(outputs.actualRoas)} current ROAS)
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {adVerdict.recommendation}
              </p>
            </div>
          </div>

          {/* Copy Brief Button */}
          <div className="pt-4 border-t border-white/10">
            <button
              onClick={handleCopyMediaPlan}
              className="w-full py-2.5 px-4 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-semibold transition-all flex items-center justify-center space-x-2 active:scale-95 shadow-sm"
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
                Simulate monthly ad budgets at your Target ROAS to project actual dollar net cash take-home.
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

        {/* 4 Simulation Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Required Orders
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {simulation.estimatedOrders.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              ~{Math.round(simulation.estimatedOrders / 30)} orders/day
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Projected Gross Revenue
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(simulation.projectedGrossRevenue, currencySymbol)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              At {formatMultiplier(simulation.simulatedRoas)} Target ROAS
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              Estimated Net Take-Home
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(simulation.projectedNetProfit, currencySymbol)}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">
              {formatPercent(simulation.projectedNetMarginPercent)} Net Profit Margin
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
              POAS (Gross Profit on Ad Spend)
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatMultiplier(simulation.poas)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {simulation.poas >= 1.0 ? '≥1.0x (Cash flow positive)' : '<1.0x (Ad spend exceeds contribution)'}
            </div>
          </div>
        </div>
      </div>

      {/* 4. MONETIZATION & HIGH-VALUE TOOL INTEGRATIONS */}
      <div className="bg-[#1B1B1B] text-white rounded-2xl p-6 sm:p-7 border border-[#3D3D3D] shadow-sm">
        <div className="flex items-center space-x-2.5 mb-4">
          <Sparkles className="w-4 h-4 text-slate-400" />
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
                Shopify ($1/month trial) →
              </div>
              <p className="text-xs text-slate-400 font-light mt-1.5 leading-relaxed">
                Build high-converting product pages with native 1-click checkout that elevates AOV and lowers break-even requirements.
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
                Track first-party server-side pixels, true POAS, and blended MER across Meta, TikTok, and Google Ads in real-time.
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
                Ad Spy & Creative Strategy
              </div>
              <div className="text-sm font-bold text-white group-hover:text-slate-200 transition-colors">
                Foreplay.co Ad Swipe File →
              </div>
              <p className="text-xs text-slate-400 font-light mt-1.5 leading-relaxed">
                Save and analyze 10,000+ winning DTC ad creatives and TikTok hooks that keep Click-Through Rates (CTR) above 2.5%.
              </p>
            </div>
          </a>
        </div>
      </div>

    </div>
  );
};
