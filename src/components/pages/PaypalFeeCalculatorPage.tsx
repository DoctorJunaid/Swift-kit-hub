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
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import {
  CreditCard,
  QrCode,
  Globe,
  Receipt,
  RotateCcw,
  Copy,
  Check,
  ArrowLeftRight,
  TrendingUp,
  Percent,
  Zap,
  ArrowRight,
  ShieldCheck,
  DollarSign,
} from 'lucide-react';

interface PaypalFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type PaypalChannel =
  | 'checkout_standard'
  | 'advanced_cards'
  | 'qr_over_10'
  | 'qr_under_10'
  | 'micropayments'
  | 'venmo';

interface PaypalPreset {
  id: string;
  name: string;
  sub: string;
  amount: number;
  channel: PaypalChannel;
  isCrossBorder: boolean;
  isCurrencyConversion: boolean;
  isInstantTransfer: boolean;
  cogs: number;
}

const PAYPAL_PRESETS: PaypalPreset[] = [
  {
    id: 'standard-ecommerce',
    name: 'Standard Checkout ($50)',
    sub: 'PayPal Checkout (3.49% + $0.49)',
    amount: 50.0,
    channel: 'checkout_standard',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 14.0,
  },
  {
    id: 'advanced-cards',
    name: 'Advanced Cards ($95)',
    sub: 'Direct debit/credit processing (2.59% + $0.49)',
    amount: 95.0,
    channel: 'advanced_cards',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 28.0,
  },
  {
    id: 'cross-border-order',
    name: 'International Buyer ($150)',
    sub: 'Cross-Border (+1.50%) • FX (+3.00%)',
    amount: 150.0,
    channel: 'checkout_standard',
    isCrossBorder: true,
    isCurrencyConversion: true,
    isInstantTransfer: false,
    cogs: 40.0,
  },
  {
    id: 'in-person-qr',
    name: 'In-Person Market Sale ($35)',
    sub: 'QR Code > $10 (1.90% + $0.10)',
    amount: 35.0,
    channel: 'qr_over_10',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 10.0,
  },
  {
    id: 'micropayment-tip',
    name: 'Digital Tip / Download ($6)',
    sub: 'Micropayments (4.99% + $0.09) vs $0.49 fixed',
    amount: 6.0,
    channel: 'micropayments',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 0.0,
  },
];

const PAYPAL_CHANNELS: { id: PaypalChannel; label: string; rateDisplay: string; percent: number; fixed: number; notes: string }[] = [
  {
    id: 'checkout_standard',
    label: 'PayPal Checkout',
    rateDisplay: '3.49% + $0.49',
    percent: 3.49,
    fixed: 0.49,
    notes: 'Standard US online commercial transactions & Pay with PayPal buttons',
  },
  {
    id: 'advanced_cards',
    label: 'Advanced Debit/Credit',
    rateDisplay: '2.59% + $0.49',
    percent: 2.59,
    fixed: 0.49,
    notes: 'Direct custom white-label card field processing on your site',
  },
  {
    id: 'qr_over_10',
    label: 'In-Person QR (> $10)',
    rateDisplay: '1.90% + $0.10',
    percent: 1.90,
    fixed: 0.10,
    notes: 'In-store or pop-up QR code payments above $10.00',
  },
  {
    id: 'micropayments',
    label: 'Micropayments',
    rateDisplay: '4.99% + $0.09',
    percent: 4.99,
    fixed: 0.09,
    notes: 'Optimal for micro-goods under $10 (saves massive fixed fee drag)',
  },
  {
    id: 'venmo',
    label: 'Venmo via PayPal',
    rateDisplay: '3.49% + $0.49',
    percent: 3.49,
    fixed: 0.49,
    notes: 'US Venmo user checkout routed through your PayPal merchant hub',
  },
];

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

export const PaypalFeeCalculatorPage: React.FC<PaypalFeeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  // Mode: standard (gross -> net) vs reverse (target net -> invoice bill)
  const [calcMode, setCalcMode] = useState<'standard' | 'reverse'>('standard');

  // Parameters
  const [transactionAmount, setTransactionAmount] = useState<number>(50.0);
  const [targetNetPayout, setTargetNetPayout] = useState<number>(500.0);
  const [productCogs, setProductCogs] = useState<number>(14.0);

  // Channel & Options
  const [activeChannelId, setActiveChannelId] = useState<PaypalChannel>('checkout_standard');
  const [isCrossBorder, setIsCrossBorder] = useState<boolean>(false);
  const [isCurrencyConversion, setIsCurrencyConversion] = useState<boolean>(false);
  const [isInstantTransfer, setIsInstantTransfer] = useState<boolean>(false);

  // Preset tracking
  const [activePresetId, setActivePresetId] = useState<string>('standard-ecommerce');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  const activeChannel = useMemo(
    () => PAYPAL_CHANNELS.find((c) => c.id === activeChannelId) || PAYPAL_CHANNELS[0],
    [activeChannelId]
  );

  // Rate additions
  const crossBorderPercent = isCrossBorder ? 1.50 : 0.0;
  const fxPercent = isCurrencyConversion ? 3.00 : 0.0;
  const totalPercentageRate = activeChannel.percent + crossBorderPercent + fxPercent;
  const totalFixedFee = activeChannel.fixed;

  // Standard Calculations
  const standardResults = useMemo(() => {
    const gross = Math.max(0, transactionAmount);
    const channelPercentCut = gross * (activeChannel.percent / 100);
    const crossBorderCut = gross * (crossBorderPercent / 100);
    const fxCut = gross * (fxPercent / 100);
    const fixedCut = gross > 0 ? totalFixedFee : 0;

    const basePaypalFee = channelPercentCut + fixedCut + crossBorderCut + fxCut;

    // Instant bank transfer: 1.50% (min $0.50, max $15.00)
    const netBeforeInstant = Math.max(0, gross - basePaypalFee);
    const instantTransferCut =
      isInstantTransfer && netBeforeInstant > 0
        ? Math.min(15.00, Math.max(0.50, netBeforeInstant * 0.015))
        : 0;

    const totalFees = basePaypalFee + instantTransferCut;
    const netCashDeposit = Math.max(0, gross - totalFees);
    const netProfitAfterCogs = netCashDeposit - productCogs;
    const effectiveFeePercent = gross > 0 ? (totalFees / gross) * 100 : 0;
    const netMarginPercent = gross > 0 ? (netProfitAfterCogs / gross) * 100 : 0;

    // Direct Stripe Comparison on identical gross
    const stripeEquivalent = gross > 0 ? gross * 0.029 + 0.30 : 0;
    const paypalVsStripeDiff = totalFees - stripeEquivalent;

    return {
      gross,
      channelPercentCut,
      crossBorderCut,
      fxCut,
      fixedCut,
      basePaypalFee,
      instantTransferCut,
      totalFees,
      netCashDeposit,
      netProfitAfterCogs,
      effectiveFeePercent,
      netMarginPercent,
      stripeEquivalent,
      paypalVsStripeDiff,
    };
  }, [
    transactionAmount,
    activeChannel,
    crossBorderPercent,
    fxPercent,
    totalFixedFee,
    isInstantTransfer,
    productCogs,
  ]);

  // Reverse Calculations (What to charge to receive target net)
  const reverseResults = useMemo(() => {
    const targetNet = Math.max(0, targetNetPayout);
    const rev = calculateReverseInvoice(targetNet, totalPercentageRate, totalFixedFee, 0);

    let requiredGross = rev.targetGrossToInvoice;
    let feeDeducted = rev.totalFeeDeducted;

    if (isInstantTransfer && targetNet > 0) {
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
    isInstantTransfer,
    productCogs,
  ]);

  // Handle Preset Selection
  const applyPreset = (p: PaypalPreset) => {
    setActivePresetId(p.id);
    setTransactionAmount(p.amount);
    setTargetNetPayout(p.amount);
    setActiveChannelId(p.channel);
    setIsCrossBorder(p.isCrossBorder);
    setIsCurrencyConversion(p.isCurrencyConversion);
    setIsInstantTransfer(p.isInstantTransfer);
    setProductCogs(p.cogs);
  };

  const handleReset = () => {
    applyPreset(PAYPAL_PRESETS[0]);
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
        ? `PayPal Commercial Fee Breakdown (2026):
Gross Transaction: ${formatCurrency(standardResults.gross, currencySymbol)}
Channel (${activeChannel.label}): ${activeChannel.rateDisplay}
Total PayPal Deductions: -${formatCurrency(standardResults.totalFees, currencySymbol)}
Net Seller Payout: ${formatCurrency(standardResults.netCashDeposit, currencySymbol)}
Effective Fee Cut: ${standardResults.effectiveFeePercent.toFixed(2)}%
Stripe Equivalent Comparison: ${standardResults.paypalVsStripeDiff >= 0 ? `+$${standardResults.paypalVsStripeDiff.toFixed(2)} higher than Stripe` : `-$${Math.abs(standardResults.paypalVsStripeDiff).toFixed(2)} lower than Stripe`}
Calculated via SwiftKitHub: ${window.location.href}`
        : `PayPal Reverse Billing Breakdown (2026):
Target Net Bank Deposit: ${formatCurrency(reverseResults.targetNet, currencySymbol)}
Required Amount to Bill: ${formatCurrency(reverseResults.requiredGross, currencySymbol)}
Total PayPal Fees Recovered: -${formatCurrency(reverseResults.feeDeducted, currencySymbol)}
Effective Rate: ${reverseResults.effectiveFeePercent.toFixed(2)}%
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
      const paypalTotal = gross * (totalPercentageRate / 100) + txCount * totalFixedFee;
      const net = gross - paypalTotal;
      const effPercent = (paypalTotal / gross) * 100;

      // Standard Stripe benchmark (2.9% + $0.30)
      const stripeTotal = gross * 0.029 + txCount * 0.30;
      const diffVsStripe = paypalTotal - stripeTotal;

      return {
        volume: vol,
        transactions: txCount,
        paypalTotal,
        net,
        effectiveRate: effPercent,
        diffVsStripe,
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
      badgeText="PayPal 2026 Merchant Engine"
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
                <span>Reverse Billing (Invoice Client)</span>
              </button>
            </div>

            <div className="text-[12px] text-[#5E5B70]">
              Official US Benchmark: <strong className="text-[#110E1B]">3.49% + $0.49</strong> checkout
            </div>
          </div>

          {/* Presets Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#86829A] whitespace-nowrap mr-1">
              Presets:
            </span>
            {PAYPAL_PRESETS.map((p) => {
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
          {/* Financial Amounts Card */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EDFA] mb-5">
              <div>
                <h2 className="text-[16px] font-bold text-[#110E1B]">
                  {calcMode === 'standard' ? 'Order & Transaction Details' : 'Reverse Target Net Amount'}
                </h2>
                <p className="text-[12.5px] text-[#5E5B70]">
                  {calcMode === 'standard'
                    ? 'Configure buyer payment total and optional inventory COGS'
                    : 'Enter the exact net dollars you require in your PayPal balance'}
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
                  label="Buyer Checkout Amount"
                  value={transactionAmount}
                  onChange={setTransactionAmount}
                  prefix={currencySymbol}
                  min={0.50}
                  step={5}
                  helpText="Total amount charged to customer on PayPal"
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
                  helpText="Net dollars you want retained after PayPal deductions"
                />
              )}

              <ResilientInput
                id="productCogs"
                label="Direct Product / Service COGS"
                value={productCogs}
                onChange={setProductCogs}
                prefix={currencySymbol}
                min={0}
                step={5}
                helpText="Optional: Landed product or fulfillment costs"
              />
            </div>
          </div>

          {/* Payment Method & Surcharges */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs space-y-5">
            <div>
              <h3 className="text-[15px] font-bold text-[#110E1B] mb-1">
                Transaction Channel &amp; Commercial Rates
              </h3>
              <p className="text-[12px] text-[#5E5B70]">
                Select PayPal payment flow, cross-border surcharge, and transfer speed
              </p>
            </div>

            {/* Channels Grid */}
            <div>
              <label className="block text-[13px] font-semibold text-[#110E1B] mb-2">
                Processing Channel / Fee Schedule
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {PAYPAL_CHANNELS.map((ch) => {
                  const isSelected = activeChannelId === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChannelId(ch.id)}
                      className={`p-3 rounded-[10px] border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                          : 'bg-white border-[#EAE7F5] hover:border-[#6929EC]/40'
                      }`}
                    >
                      <div className={`text-[13px] font-bold ${isSelected ? 'text-[#6929EC]' : 'text-[#110E1B]'}`}>
                        {ch.label}
                      </div>
                      <div className="text-[12px] font-extrabold text-[#110E1B] mt-0.5 tabular-nums">
                        {ch.rateDisplay}
                      </div>
                      <div className="text-[10.5px] text-[#5E5B70] mt-1 leading-tight line-clamp-2">
                        {ch.notes}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cross-Border Toggle */}
            <div className="pt-3 border-t border-[#F0EDFA] flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Cross-Border / International Buyer</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  Applies when buyer's account is registered outside the US (+1.50%)
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isCrossBorder}
                onClick={() => setIsCrossBorder(!isCrossBorder)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isCrossBorder ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    isCrossBorder ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Currency Conversion Toggle */}
            <div className="pt-3 border-t border-[#F0EDFA] flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Currency Conversion Spread (FX)</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  PayPal wholesale currency conversion spread (+3.00%)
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

            {/* Instant Bank Transfer Toggle */}
            <div className="pt-3 border-t border-[#F0EDFA] flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Instant Transfer to Debit/Bank</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  Transferred in minutes (1.50% fee, min $0.50, max $15.00) vs 1-3 day free ACH
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isInstantTransfer}
                onClick={() => setIsInstantTransfer(!isInstantTransfer)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isInstantTransfer ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    isInstantTransfer ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-6">
          {/* Main Statement Card: Signature Electric Violet */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/20 mb-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/90 font-bold">
                {calcMode === 'standard' ? 'PayPal Payout Summary' : 'Reverse Invoice Target'}
              </span>
              <span className="text-[11px] font-mono text-white/80">
                Rate: {totalPercentageRate.toFixed(2)}% + ${totalFixedFee.toFixed(2)}
              </span>
            </div>

            <div className="mb-6">
              <div className="text-[12px] text-white/90 font-medium mb-1">
                {calcMode === 'standard' ? 'Net Seller Balance Deposited' : 'Required Amount to Bill'}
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
                    : `+${formatCurrency(reverseResults.feeDeducted, currencySymbol)} recovered`}
                </span>
              </div>
            </div>

            {/* Quick KPI Grid */}
            <div className="grid grid-cols-3 gap-2 p-3.5 rounded-[14px] bg-white/10 border border-white/15 mb-5 text-center">
              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  {calcMode === 'standard' ? 'Total PayPal Cut' : 'Fee Passed'}
                </div>
                <div className="text-[14px] font-extrabold text-rose-200 tabular-nums">
                  -{formatCurrency(calcMode === 'standard' ? standardResults.totalFees : reverseResults.feeDeducted, currencySymbol)}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  Effective Rate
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

            {/* Direct Comparison vs Stripe */}
            {calcMode === 'standard' && (
              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/20 mb-4 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Stripe Benchmark (2.9% + $0.30)</div>
                  <div className="text-[11px] text-white/80">
                    Stripe fee would be {formatCurrency(standardResults.stripeEquivalent, currencySymbol)}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-mono font-bold ${standardResults.paypalVsStripeDiff > 0 ? 'text-amber-200' : 'text-emerald-300'}`}>
                    {standardResults.paypalVsStripeDiff > 0
                      ? `+${formatCurrency(standardResults.paypalVsStripeDiff, currencySymbol)} on PayPal`
                      : `-${formatCurrency(Math.abs(standardResults.paypalVsStripeDiff), currencySymbol)} on PayPal`}
                  </div>
                  <div className="text-[10px] text-white/70">
                    {standardResults.paypalVsStripeDiff > 0 ? 'Stripe is cheaper' : 'PayPal is cheaper'}
                  </div>
                </div>
              </div>
            )}

            {/* Deductions List */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/80">Channel Percentage ({activeChannel.percent}%):</span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * (activeChannel.percent / 100), currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/80">Per-Transaction Fixed Fee:</span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency(activeChannel.fixed, currencySymbol)}
                </span>
              </div>
              {isCrossBorder && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Cross-Border Surcharge (+1.50%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * 0.015, currencySymbol)}
                  </span>
                </div>
              )}
              {isCurrencyConversion && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Currency Spread (+3.00%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency((calcMode === 'standard' ? standardResults.gross : reverseResults.requiredGross) * 0.03, currencySymbol)}
                  </span>
                </div>
              )}
              {isInstantTransfer && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Instant Bank Transfer (1.5%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(standardResults.instantTransferCut, currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 font-bold text-sm text-white">
                <span>{calcMode === 'standard' ? 'Actual Deposited:' : 'Delivered to Balance:'}</span>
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
              Projected total PayPal fees and comparison vs Stripe across business volume
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold">
                    <th className="pb-2">Monthly GMV</th>
                    <th className="pb-2">Tx Count</th>
                    <th className="pb-2">PayPal Fees</th>
                    <th className="pb-2">Net Deposit</th>
                    <th className="pb-2 text-right">Vs Stripe (2.9%)</th>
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
                        -{formatCurrency(row.paypalTotal, currencySymbol)}
                      </td>
                      <td className="py-2.5 text-emerald-600 font-bold tabular-nums">
                        {formatCurrency(row.net, currencySymbol)}
                      </td>
                      <td className={`py-2.5 text-right font-semibold tabular-nums ${row.diffVsStripe > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {row.diffVsStripe > 0
                          ? `+${formatCurrency(row.diffVsStripe, currencySymbol)} cost`
                          : `-${formatCurrency(Math.abs(row.diffVsStripe), currencySymbol)} cheaper`}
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
        platformName="PayPal Commercial Merchant"
        currencySymbol={currencySymbol}
        toolTitle="PayPal Fee & Reverse Client Invoice Statement"
      />
    </ToolPageTemplate>
  );
};
