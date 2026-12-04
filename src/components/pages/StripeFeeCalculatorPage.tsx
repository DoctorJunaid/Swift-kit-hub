import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateReverseInvoice,
  calculateOrderMetrics,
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
  CreditCard,
  Globe,
  Receipt,
  ArrowRight,
  ShieldCheck,
  Zap,
  DollarSign,
  ArrowLeftRight,
} from 'lucide-react';

interface StripeFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface StripePreset {
  id: string;
  name: string;
  sub: string;
  amount: number;
  cogs: number;
  isInternational: boolean;
  isCurrencyConversion: boolean;
  invoicingTier: 'none' | 'starter' | 'plus';
  enableRadarTeams: boolean;
  isInstantPayout: boolean;
}

const STRIPE_PRESETS: StripePreset[] = [
  {
    id: 'saas-recurring',
    name: 'SaaS Subscription ($49/mo)',
    sub: 'Domestic card • Standard rolling payout',
    amount: 49.0,
    cogs: 0.0,
    isInternational: false,
    isCurrencyConversion: false,
    invoicingTier: 'none',
    enableRadarTeams: false,
    isInstantPayout: false,
  },
  {
    id: 'agency-invoice',
    name: 'Agency Client Invoice ($2,500)',
    sub: 'Invoicing Plus (0.5%) • Reverse bill',
    amount: 2500.0,
    cogs: 0.0,
    isInternational: false,
    isCurrencyConversion: false,
    invoicingTier: 'plus',
    enableRadarTeams: false,
    isInstantPayout: false,
  },
  {
    id: 'cross-border-order',
    name: 'Cross-Border Digital ($85)',
    sub: 'Intl card (+1.5%) • FX Conversion (+1.0%)',
    amount: 85.0,
    cogs: 15.0,
    isInternational: true,
    isCurrencyConversion: true,
    invoicingTier: 'none',
    enableRadarTeams: true,
    isInstantPayout: false,
  },
  {
    id: 'microtransaction',
    name: 'Digital Asset / Tip ($5.00)',
    sub: 'Fixed fee impact ($0.30 fixed = 6% drag)',
    amount: 5.0,
    cogs: 0.0,
    isInternational: false,
    isCurrencyConversion: false,
    invoicingTier: 'none',
    enableRadarTeams: false,
    isInstantPayout: false,
  },
  {
    id: 'instant-payout-deal',
    name: 'High-Volume Deal ($10,000)',
    sub: 'Instant Payout (1.5%) • Radar screened',
    amount: 10000.0,
    cogs: 1200.0,
    isInternational: false,
    isCurrencyConversion: false,
    invoicingTier: 'starter',
    enableRadarTeams: true,
    isInstantPayout: true,
  },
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
          className={`w-full h-11 bg-white border border-[#EAE7F5] rounded-[10px] text-[15px] font-semibold text-[#110E1B] transition-all focus:outline-none focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/15 ${
            prefix ? 'pl-8' : 'pl-3.5'
          } ${suffix ? 'pr-9' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="absolute right-3.5 text-[13px] font-semibold text-[#86829A] select-none pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {helpText && <p className="text-[11.5px] text-[#86829A] mt-1.5 leading-normal">{helpText}</p>}
    </div>
  );
};

export const StripeFeeCalculatorPage: React.FC<StripeFeeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Mode: standard (gross -> net) vs reverse (target net -> invoice total)
  const [calcMode, setCalcMode] = useState<'standard' | 'reverse'>('standard');

  // Input states
  const [transactionAmount, setTransactionAmount] = useState<number>(49.0);
  const [targetNetPayout, setTargetNetPayout] = useState<number>(1000.0);
  const [productCogs, setProductCogs] = useState<number>(0.0);

  // Stripe options
  const [isInternational, setIsInternational] = useState<boolean>(false);
  const [isCurrencyConversion, setIsCurrencyConversion] = useState<boolean>(false);
  const [invoicingTier, setInvoicingTier] = useState<'none' | 'starter' | 'plus'>('none');
  const [enableRadarTeams, setEnableRadarTeams] = useState<boolean>(false);
  const [isInstantPayout, setIsInstantPayout] = useState<boolean>(false);

  // Active preset ID
  const [activePresetId, setActivePresetId] = useState<string>('saas-recurring');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  // Rates computation
  const baseRatePercent = 2.9;
  const baseFixedFee = 0.30;
  const intlRatePercent = isInternational ? 1.5 : 0.0;
  const fxRatePercent = isCurrencyConversion ? 1.0 : 0.0;
  const invoicingRatePercent = invoicingTier === 'plus' ? 0.5 : invoicingTier === 'starter' ? 0.4 : 0.0;
  const radarFixedFee = enableRadarTeams ? 0.02 : 0.0;

  const totalPercentageRate = baseRatePercent + intlRatePercent + fxRatePercent + invoicingRatePercent;
  const totalFixedFee = baseFixedFee + radarFixedFee;

  // Standard Calculations
  const standardResults = useMemo(() => {
    const gross = Math.max(0, transactionAmount);
    const stripePercentFee = gross * (totalPercentageRate / 100);
    const stripeFixedFee = gross > 0 ? totalFixedFee : 0;
    const stripeTotalFee = stripePercentFee + stripeFixedFee;

    // Instant payout fee (1.5%, minimum $0.50)
    const netBeforeInstant = Math.max(0, gross - stripeTotalFee);
    const instantPayoutFee = isInstantPayout && netBeforeInstant > 0 ? Math.max(0.50, netBeforeInstant * 0.015) : 0;

    const totalDeductions = stripeTotalFee + instantPayoutFee;
    const netCashDeposit = Math.max(0, gross - totalDeductions);
    const netProfitAfterCogs = netCashDeposit - productCogs;
    const effectiveFeePercent = gross > 0 ? (totalDeductions / gross) * 100 : 0;
    const netMarginPercent = gross > 0 ? (netProfitAfterCogs / gross) * 100 : 0;

    return {
      gross,
      stripePercentFee,
      stripeFixedFee,
      stripeTotalFee,
      instantPayoutFee,
      totalDeductions,
      netCashDeposit,
      netProfitAfterCogs,
      effectiveFeePercent,
      netMarginPercent,
    };
  }, [
    transactionAmount,
    totalPercentageRate,
    totalFixedFee,
    isInstantPayout,
    productCogs,
  ]);

  // Reverse Calculations (What to charge to receive target net)
  const reverseResults = useMemo(() => {
    const targetNet = Math.max(0, targetNetPayout);
    const rev = calculateReverseInvoice(targetNet, totalPercentageRate, totalFixedFee, 0);

    // If instant payout is enabled in reverse mode:
    let requiredGross = rev.targetGrossToInvoice;
    let feeDeducted = rev.totalFeeDeducted;

    if (isInstantPayout && targetNet > 0) {
      // Net received before instant payout must be NetTarget / (1 - 0.015)
      const netBeforeInstant = targetNet / (1 - 0.015);
      const revInstant = calculateReverseInvoice(netBeforeInstant, totalPercentageRate, totalFixedFee, 0);
      requiredGross = revInstant.targetGrossToInvoice;
      feeDeducted = requiredGross - targetNet;
    }

    const effectiveFeePercent = requiredGross > 0 ? (feeDeducted / requiredGross) * 100 : 0;
    const netProfitAfterCogs = targetNet - productCogs;

    return {
      targetNet,
      requiredGross,
      feeDeducted,
      effectiveFeePercent,
      netProfitAfterCogs,
    };
  }, [
    targetNetPayout,
    totalPercentageRate,
    totalFixedFee,
    isInstantPayout,
    productCogs,
  ]);

  // Handle Preset Selection
  const applyPreset = (p: StripePreset) => {
    setActivePresetId(p.id);
    setTransactionAmount(p.amount);
    setTargetNetPayout(p.amount);
    setProductCogs(p.cogs);
    setIsInternational(p.isInternational);
    setIsCurrencyConversion(p.isCurrencyConversion);
    setInvoicingTier(p.invoicingTier);
    setEnableRadarTeams(p.enableRadarTeams);
    setIsInstantPayout(p.isInstantPayout);
  };

  const handleReset = () => {
    applyPreset(STRIPE_PRESETS[0]);
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyBreakdown = () => {
    if (typeof window === 'undefined') return;
    const text =
      calcMode === 'standard'
        ? `Stripe Payout Breakdown (2026):
Gross Charge: ${formatCurrency(standardResults.gross, currencySymbol)}
Stripe Processing Fee (${totalPercentageRate.toFixed(2)}% + $${totalFixedFee.toFixed(2)}): -${formatCurrency(standardResults.stripeTotalFee, currencySymbol)}
${standardResults.instantPayoutFee > 0 ? `Instant Payout Fee (1.5%): -${formatCurrency(standardResults.instantPayoutFee, currencySymbol)}\n` : ''}Net Bank Deposit: ${formatCurrency(standardResults.netCashDeposit, currencySymbol)}
Effective Fee Cut: ${standardResults.effectiveFeePercent.toFixed(2)}%
Calculated via SwiftKitHub: ${window.location.href}`
        : `Stripe Reverse Invoice Breakdown (2026):
Target Net Bank Deposit: ${formatCurrency(reverseResults.targetNet, currencySymbol)}
Amount to Bill Client: ${formatCurrency(reverseResults.requiredGross, currencySymbol)}
Total Stripe Fees Deducted: -${formatCurrency(reverseResults.feeDeducted, currencySymbol)}
Effective Fee Rate: ${reverseResults.effectiveFeePercent.toFixed(2)}%
Calculated via SwiftKitHub: ${window.location.href}`;

    navigator.clipboard.writeText(text);
    setCopiedBreakdown(true);
    setTimeout(() => setCopiedBreakdown(false), 2000);
  };

  // Sensitivity Matrix across monthly volume
  const volumeMatrix = useMemo(() => {
    const volumes = [1000, 5000, 10000, 25000, 50000, 100000];
    const avgOrder = calcMode === 'standard' ? Math.max(10, transactionAmount) : Math.max(10, targetNetPayout);

    return volumes.map((vol) => {
      const txCount = Math.max(1, Math.round(vol / avgOrder));
      const gross = vol;
      const pctFee = gross * (totalPercentageRate / 100);
      const fixFee = txCount * totalFixedFee;
      const stripeTotal = pctFee + fixFee;
      const net = gross - stripeTotal;
      const effPercent = (stripeTotal / gross) * 100;

      // Comparison vs Merchant of Record (5.0% + $0.50 Lemon Squeezy / Polar)
      const morTotal = gross * 0.05 + txCount * 0.50;
      const savingsVsMor = morTotal - stripeTotal;

      return {
        volume: vol,
        transactions: txCount,
        stripeTotal,
        net,
        effectiveRate: effPercent,
        savingsVsMor,
      };
    });
  }, [calcMode, transactionAmount, targetNetPayout, totalPercentageRate, totalFixedFee]);

  // Bridge props for ReceiptCanvasModal
  const modalInputs: CalculatorInputs = useMemo(
    () => ({
      price: calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross,
      shippingCharged: 0,
      discount: 0,
      cogs: productCogs,
      shippingCost: 0,
      referralFeePercent: 0,
      listingFeeFixed: 0,
      processingFeePercent: totalPercentageRate,
      processingFeeFixed: totalFixedFee,
      affiliatePercent: 0,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: 0,
      adSpendCpa: 0,
      additionalCostFixed: 0,
    }),
    [calcMode, standardResults, reverseResults, productCogs, totalPercentageRate, totalFixedFee]
  );

  const modalOutputs: CalculatorOutputs = useMemo(
    () => calculateOrderMetrics(modalInputs),
    [modalInputs]
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="Stripe 2026 Fee Engine"
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyBreakdown}
            className="h-9 px-3.5 rounded-[10px] bg-white border border-[#EAE7F5] text-[#110E1B] hover:border-[#6929EC]/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedBreakdown ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBreakdown ? 'Copied P&L' : 'Copy Breakdown'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsReceiptOpen(true)}
            className="h-9 px-3.5 rounded-[10px] bg-[#6929EC] hover:bg-[#5B21D6] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Generate Receipt</span>
          </button>
        </div>
      }
      presetRow={
        <div className="flex flex-col gap-3">
          {/* Mode Switcher */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className="inline-flex p-1 rounded-[12px] bg-[#F4F1FF] border border-[#EAE7F5]">
              <button
                type="button"
                onClick={() => setCalcMode('standard')}
                className={`h-9 px-4 rounded-[9px] text-[13px] font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  calcMode === 'standard'
                    ? 'bg-[#6929EC] text-white shadow-xs'
                    : 'text-[#5E5B70] hover:text-[#110E1B]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Standard (Gross $\rightarrow$ Net)</span>
              </button>
              <button
                type="button"
                onClick={() => setCalcMode('reverse')}
                className={`h-9 px-4 rounded-[9px] text-[13px] font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  calcMode === 'reverse'
                    ? 'bg-[#6929EC] text-white shadow-xs'
                    : 'text-[#5E5B70] hover:text-[#110E1B]'
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Reverse Invoice (Bill Client)</span>
              </button>
            </div>

            <div className="text-[12px] text-[#5E5B70]">
              Official 2026 US Rate: <strong className="text-[#110E1B]">2.9% + $0.30</strong> domestic checkout
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#86829A] whitespace-nowrap mr-1">
              Presets:
            </span>
            {STRIPE_PRESETS.map((p) => {
              const isSelected = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`px-3.5 py-2 rounded-[10px] text-[13px] font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 border ${
                    isSelected
                      ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                      : 'bg-white text-[#3F3B52] border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#FBFBFE]'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      }
      inputsPanel={
        <div className="space-y-6">
          {/* Main Financial Inputs Card */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EDFA] mb-5">
              <div>
                <h2 className="text-[16px] font-bold text-[#110E1B]">
                  {calcMode === 'standard' ? 'Transaction Parameters' : 'Reverse Invoice Target'}
                </h2>
                <p className="text-[12.5px] text-[#5E5B70]">
                  {calcMode === 'standard'
                    ? 'Enter customer charge amount, landed COGS, and currency options'
                    : 'Enter the exact net dollars you want delivered to your bank account'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-[#86829A] hover:text-[#110E1B] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {calcMode === 'standard' ? (
                <ResilientInput
                  id="transactionAmount"
                  label="Customer Payment Amount"
                  value={transactionAmount}
                  onChange={setTransactionAmount}
                  prefix={currencySymbol}
                  min={0.50}
                  step={5}
                  helpText="Total amount charged to client card or customer"
                />
              ) : (
                <ResilientInput
                  id="targetNetPayout"
                  label="Target Net Cash to Receive"
                  value={targetNetPayout}
                  onChange={setTargetNetPayout}
                  prefix={currencySymbol}
                  min={1}
                  step={50}
                  helpText="Exact money you need deposited after Stripe fees"
                />
              )}

              <ResilientInput
                id="productCogs"
                label="Direct Item / Service Cost (COGS)"
                value={productCogs}
                onChange={setProductCogs}
                prefix={currencySymbol}
                min={0}
                step={5}
                helpText="Optional: Wholesale, fulfillment, or contractor costs"
              />
            </div>
          </div>

          {/* Surcharges & Stripe Add-ons */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs space-y-5">
            <div>
              <h3 className="text-[15px] font-bold text-[#110E1B] mb-1">
                Payment Channel &amp; Regional Surcharges
              </h3>
              <p className="text-[12px] text-[#5E5B70]">
                Configure cross-border interchange, foreign exchange, and billing tools
              </p>
            </div>

            {/* Card Origin Toggle */}
            <div>
              <label className="block text-[13px] font-semibold text-[#110E1B] mb-2">
                Card Origin / Location
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsInternational(false)}
                  className={`p-3 rounded-[10px] border text-left transition-all cursor-pointer ${
                    !isInternational
                      ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                      : 'bg-white border-[#EAE7F5] hover:border-[#6929EC]/40'
                  }`}
                >
                  <div className={`text-[13px] font-bold ${!isInternational ? 'text-[#6929EC]' : 'text-[#110E1B]'}`}>
                    Domestic US Card
                  </div>
                  <div className="text-[11px] text-[#5E5B70] mt-0.5">2.9% + $0.30 standard rate</div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsInternational(true)}
                  className={`p-3 rounded-[10px] border text-left transition-all cursor-pointer ${
                    isInternational
                      ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                      : 'bg-white border-[#EAE7F5] hover:border-[#6929EC]/40'
                  }`}
                >
                  <div className={`text-[13px] font-bold ${isInternational ? 'text-[#6929EC]' : 'text-[#110E1B]'}`}>
                    International Card
                  </div>
                  <div className="text-[11px] text-[#5E5B70] mt-0.5">+1.50% cross-border surcharge</div>
                </button>
              </div>
            </div>

            {/* Currency Conversion Toggle */}
            <div className="pt-3 border-t border-[#F0EDFA] flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Currency Conversion (FX)</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  Required when customer pays in non-settlement currency (+1.00%)
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isCurrencyConversion}
                onClick={() => setIsCurrencyConversion(!isCurrencyConversion)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isCurrencyConversion ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    isCurrencyConversion ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Stripe Invoicing Tiers */}
            <div className="pt-3 border-t border-[#F0EDFA]">
              <label className="block text-[13px] font-semibold text-[#110E1B] mb-2">
                Stripe Invoicing Tier
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'none', label: 'Checkout / API', sub: '0% extra (free)' },
                  { id: 'starter', label: 'Invoicing Starter', sub: '0.4% per paid bill' },
                  { id: 'plus', label: 'Invoicing Plus', sub: '0.5% auto-reconcile' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setInvoicingTier(tier.id as any)}
                    className={`p-2.5 rounded-[10px] border text-left transition-all cursor-pointer ${
                      invoicingTier === tier.id
                        ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                        : 'bg-white border-[#EAE7F5] hover:border-[#6929EC]/40'
                    }`}
                  >
                    <div className={`text-[12px] font-bold ${invoicingTier === tier.id ? 'text-[#6929EC]' : 'text-[#110E1B]'}`}>
                      {tier.label}
                    </div>
                    <div className="text-[10px] text-[#5E5B70] mt-0.5">{tier.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Instant Payout Toggle */}
            <div className="pt-3 border-t border-[#F0EDFA] flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Instant Payout to Debit Card</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  Funds delivered in &lt; 30 minutes (1.50% fee, min $0.50)
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isInstantPayout}
                onClick={() => setIsInstantPayout(!isInstantPayout)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isInstantPayout ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    isInstantPayout ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-6">
          {/* Main Payout Card: Signature Electric Violet */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/20 mb-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/90 font-bold">
                {calcMode === 'standard' ? 'Stripe Payout Statement' : 'Reverse Invoice Target'}
              </span>
              <span className="text-[11px] font-mono text-white/80">
                Rate: {totalPercentageRate.toFixed(2)}% + ${totalFixedFee.toFixed(2)}
              </span>
            </div>

            <div className="mb-6">
              <div className="text-[12px] text-white/90 font-medium mb-1">
                {calcMode === 'standard' ? 'Net Seller Cash Deposited' : 'Required Amount to Bill Client'}
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight tabular-nums text-white">
                  {currencySymbol}
                  <OdometerNumber
                    value={(calcMode === 'standard' ? standardResults.netCashDeposit : reverseResults.requiredGross).toFixed(2)}
                  />
                </span>
                <span className="text-sm font-bold text-emerald-300">
                  {calcMode === 'standard'
                    ? `${(100 - standardResults.effectiveFeePercent).toFixed(2)}% retained`
                    : `+${formatCurrency(reverseResults.feeDeducted, currencySymbol)} fee passed`}
                </span>
              </div>
            </div>

            {/* Quick KPI Grid */}
            <div className="grid grid-cols-3 gap-2 p-3.5 rounded-[14px] bg-white/10 border border-white/15 mb-5 text-center">
              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  {calcMode === 'standard' ? 'Total Stripe Fee' : 'Fee Recovered'}
                </div>
                <div className="text-[14px] font-extrabold text-rose-200 tabular-nums">
                  -{formatCurrency(calcMode === 'standard' ? standardResults.totalDeductions : reverseResults.feeDeducted, currencySymbol)}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  Effective Cut
                </div>
                <div className="text-[14px] font-extrabold text-white tabular-nums">
                  {calcMode === 'standard'
                    ? `${standardResults.effectiveFeePercent.toFixed(2)}%`
                    : `${reverseResults.effectiveFeePercent.toFixed(2)}%`}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  Net Profit
                </div>
                <div className="text-[14px] font-extrabold text-emerald-200 tabular-nums">
                  {formatCurrency(calcMode === 'standard' ? standardResults.netProfitAfterCogs : reverseResults.netProfitAfterCogs, currencySymbol)}
                </div>
              </div>
            </div>

            {/* Itemized Deductions List */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/80">Base Card Processing (2.9%):</span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * 0.029, currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/80">Per-Transaction Fixed Fee:</span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency(baseFixedFee, currencySymbol)}
                </span>
              </div>
              {isInternational && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">International Card Surcharge (+1.5%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * 0.015, currencySymbol)}
                  </span>
                </div>
              )}
              {isCurrencyConversion && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Currency Conversion Spread (+1.0%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * 0.01, currencySymbol)}
                  </span>
                </div>
              )}
              {invoicingTier !== 'none' && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Invoicing ({invoicingTier === 'plus' ? '0.5%' : '0.4%'}):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * (invoicingTier === 'plus' ? 0.005 : 0.004), currencySymbol)}
                  </span>
                </div>
              )}
              {isInstantPayout && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Instant Debit Payout (1.5%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(calcMode === 'standard' ? standardResults.instantPayoutFee : (reverseResults.targetNet / 0.985) * 0.015, currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 font-bold text-sm text-white">
                <span>{calcMode === 'standard' ? 'Actual Bank Deposit:' : 'Delivered to You:'}</span>
                <span className="font-mono text-emerald-300">
                  {formatCurrency(calcMode === 'standard' ? standardResults.netCashDeposit : reverseResults.targetNet, currencySymbol)}
                </span>
              </div>
            </div>
          </div>

          {/* Volume Sensitivity Matrix Table */}
          <div className="p-5 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <h3 className="text-[14px] font-bold text-[#110E1B] mb-1">
              Monthly Volume Scaling Table
            </h3>
            <p className="text-[12px] text-[#5E5B70] mb-4">
              Estimated total Stripe deductions vs Merchant of Record (MoR) across transaction volume
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold">
                    <th className="pb-2">Monthly GMV</th>
                    <th className="pb-2">Tx Count</th>
                    <th className="pb-2">Stripe Fees</th>
                    <th className="pb-2">Net Deposit</th>
                    <th className="pb-2 text-right">Vs MoR (5%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDFA]">
                  {volumeMatrix.map((row) => (
                    <tr key={row.volume} className="hover:bg-[#FBFBFE]">
                      <td className="py-2.5 font-bold text-[#110E1B] tabular-nums">
                        {formatCurrency(row.volume, currencySymbol)}
                      </td>
                      <td className="py-2.5 text-[#5E5B70] tabular-nums">{row.transactions}</td>
                      <td className="py-2.5 text-rose-600 font-semibold tabular-nums">
                        -{formatCurrency(row.stripeTotal, currencySymbol)}
                      </td>
                      <td className="py-2.5 text-emerald-600 font-bold tabular-nums">
                        {formatCurrency(row.net, currencySymbol)}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-emerald-700 tabular-nums">
                        +{formatCurrency(row.savingsVsMor, currencySymbol)} saved
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    >
      <ReceiptCanvasModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        inputs={modalInputs}
        outputs={modalOutputs}
        platformName="Stripe Payment Processing"
        currencySymbol={currencySymbol}
        toolTitle="Stripe Fee & Net-to-Gross Invoice Statement"
      />
    </ToolPageTemplate>
  );
};
