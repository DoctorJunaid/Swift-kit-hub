import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculatePaypalMerchantFees,
  calculateOrderMetrics,
  formatCurrency,
} from '../../utils/calculatorMath';
import { CalculatorInputs, CalculatorOutputs, PaypalChannelId } from '../../types/calculator';
import {
  CreditCard,
  RotateCcw,
  Copy,
  Check,
  ArrowLeftRight,
  Download,
  Receipt,
} from 'lucide-react';

interface PaypalFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type PaypalChannel = PaypalChannelId;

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
    name: 'Checkout ($50)',
    sub: 'PayPal Checkout (3.49% + $0.49)',
    amount: 50.0,
    channel: 'checkout_standard',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 14.0,
  },
  {
    id: 'standard-cards',
    name: 'Cards ($95)',
    sub: 'Standard Debit/Credit Cards (2.99% + $0.49)',
    amount: 95.0,
    channel: 'standard_cards',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 28.0,
  },
  {
    id: 'cross-border-order',
    name: 'Intl + FX ($150)',
    sub: 'Cross-Border (+1.50%) • FX (+3.00%)',
    amount: 150.0,
    channel: 'checkout_standard',
    isCrossBorder: true,
    isCurrencyConversion: true,
    isInstantTransfer: false,
    cogs: 40.0,
  },
  {
    id: 'pay-with-crypto',
    name: 'Pay with Crypto ($150)',
    sub: '0.99% promo thru Jul 31, 2027 • 0% FX/Intl surcharge',
    amount: 150.0,
    channel: 'pay_with_crypto',
    isCrossBorder: true,
    isCurrencyConversion: true,
    isInstantTransfer: false,
    cogs: 40.0,
  },
  {
    id: 'pay-later',
    name: 'Pay Later ($120)',
    sub: 'Pay in 4 / Monthly (4.99% + $0.49)',
    amount: 120.0,
    channel: 'pay_later',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 35.0,
  },
  {
    id: 'in-person-qr',
    name: 'QR Code ($35)',
    sub: 'In-Person QR (2.29% + $0.09)',
    amount: 35.0,
    channel: 'qr_code',
    isCrossBorder: false,
    isCurrencyConversion: false,
    isInstantTransfer: false,
    cogs: 10.0,
  },
  {
    id: 'micropayment-tip',
    name: 'Micropayment ($6)',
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
    notes: 'Standard US online PayPal button, guest checkout & invoicing',
  },
  {
    id: 'standard_cards',
    label: 'Standard Cards',
    rateDisplay: '2.99% + $0.49',
    percent: 2.99,
    fixed: 0.49,
    notes: 'Standard PayPal credit/debit card checkout & Goods/Services',
  },
  {
    id: 'advanced_cards',
    label: 'Advanced Cards',
    rateDisplay: '2.59% + $0.49',
    percent: 2.59,
    fixed: 0.49,
    notes: 'Direct custom white-label card fields (unprotected rate)',
  },
  {
    id: 'pay_later',
    label: 'PayPal Pay Later',
    rateDisplay: '4.99% + $0.49',
    percent: 4.99,
    fixed: 0.49,
    notes: 'Pay in 4 & Pay Monthly BNPL installment financing',
  },
  {
    id: 'pay_with_crypto',
    label: 'Pay with Crypto',
    rateDisplay: '0.99% + $0.00',
    percent: 0.99,
    fixed: 0.00,
    notes: '0.99% promo thru Jul 31, 2027 (1.50% Aug 1); 0% intl/FX spread',
  },
  {
    id: 'qr_code',
    label: 'In-Person QR Code',
    rateDisplay: '2.29% + $0.09',
    percent: 2.29,
    fixed: 0.09,
    notes: 'PayPal / Venmo in-person QR & Zettle POS payments',
  },
  {
    id: 'micropayments',
    label: 'Micropayments',
    rateDisplay: '4.99% + $0.09',
    percent: 4.99,
    fixed: 0.09,
    notes: 'Micro-goods under $10 (avoids $0.49 fixed fee drag)',
  },
  {
    id: 'venmo',
    label: 'Pay with Venmo',
    rateDisplay: '3.49% + $0.49',
    percent: 3.49,
    fixed: 0.49,
    notes: 'US Venmo consumer checkout inside your PayPal merchant integration',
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
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const validChannelIds = useMemo(
    () => new Set<PaypalChannel>(PAYPAL_CHANNELS.map((c) => c.id)),
    []
  );

  // Mode: standard (gross -> net) vs reverse (target net -> invoice bill)
  const [calcMode, setCalcMode] = useState<'standard' | 'reverse'>(() => {
    return initialParams?.get('mode') === 'reverse' ? 'reverse' : 'standard';
  });

  // Parameters
  const [transactionAmount, setTransactionAmount] = useState<number>(() => {
    const p = initialParams?.get('amt');
    if (p === null || p === undefined) return 50.0;
    const parsed = parseFloat(p);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 50.0;
  });
  const [targetNetPayout, setTargetNetPayout] = useState<number>(() => {
    const p = initialParams?.get('net');
    if (p === null || p === undefined) return 500.0;
    const parsed = parseFloat(p);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 500.0;
  });
  const [productCogs, setProductCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    if (p === null || p === undefined) return 14.0;
    const parsed = parseFloat(p);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 14.0;
  });

  // Channel & Options
  const [activeChannelId, setActiveChannelId] = useState<PaypalChannel>(() => {
    const p = initialParams?.get('ch') as PaypalChannel | null;
    return p && validChannelIds.has(p) ? p : 'checkout_standard';
  });
  const [isCrossBorder, setIsCrossBorder] = useState<boolean>(() => {
    return initialParams?.get('cb') === '1';
  });
  const [isCurrencyConversion, setIsCurrencyConversion] = useState<boolean>(() => {
    return initialParams?.get('fx') === '1';
  });
  const [isInstantTransfer, setIsInstantTransfer] = useState<boolean>(() => {
    return initialParams?.get('inst') === '1';
  });

  // Preset tracking
  const [activePresetId, setActivePresetId] = useState<string>('standard-ecommerce');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  // Sync URL query params so Share copies a full permalink
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('mode', calcMode);
    params.set('amt', transactionAmount.toString());
    params.set('net', targetNetPayout.toString());
    params.set('ch', activeChannelId);
    params.set('cb', isCrossBorder ? '1' : '0');
    params.set('fx', isCurrencyConversion ? '1' : '0');
    params.set('inst', isInstantTransfer ? '1' : '0');
    params.set('cogs', productCogs.toString());
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [
    calcMode,
    transactionAmount,
    targetNetPayout,
    activeChannelId,
    isCrossBorder,
    isCurrencyConversion,
    isInstantTransfer,
    productCogs,
  ]);

  const activeChannel = useMemo(
    () => PAYPAL_CHANNELS.find((c) => c.id === activeChannelId) || PAYPAL_CHANNELS[0],
    [activeChannelId]
  );

  const isCryptoChannel = activeChannelId === 'pay_with_crypto';

  const activeResults = useMemo(
    () =>
      calculatePaypalMerchantFees({
        mode: calcMode,
        amount: transactionAmount,
        targetNet: targetNetPayout,
        channel: activeChannelId,
        isCrossBorder,
        isCurrencyConversion,
        isInstantTransfer,
        cogs: productCogs,
      }),
    [
      calcMode,
      transactionAmount,
      targetNetPayout,
      activeChannelId,
      isCrossBorder,
      isCurrencyConversion,
      isInstantTransfer,
      productCogs,
    ]
  );

  // Direct comparison when Pay with Crypto is active vs cross-border Checkout + FX
  const intlCheckoutComparison = useMemo(() => {
    if (!isCryptoChannel) return null;
    const compareGross = calcMode === 'standard' ? transactionAmount : activeResults.requiredGross;
    return calculatePaypalMerchantFees({
      mode: 'standard',
      amount: compareGross,
      channel: 'checkout_standard',
      isCrossBorder: true,
      isCurrencyConversion: true,
      isInstantTransfer,
      cogs: productCogs,
    });
  }, [isCryptoChannel, calcMode, transactionAmount, activeResults.requiredGross, isInstantTransfer, productCogs]);

  const totalPercentageRate = activeResults.totalPercentRate;
  const totalFixedFee = activeResults.fixedRate;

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
    setCalcMode('standard');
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
Gross Transaction: ${formatCurrency(activeResults.gross, currencySymbol)}
Channel (${activeChannel.label}): ${activeChannel.rateDisplay}
Total PayPal Deductions: -${formatCurrency(activeResults.totalFees, currencySymbol)}
Net Seller Payout: ${formatCurrency(activeResults.netDeposit, currencySymbol)}
Effective Fee Cut: ${activeResults.effectiveFeePercent.toFixed(2)}%
Stripe Equivalent Comparison: ${activeResults.paypalVsStripeDiff >= 0 ? `+${formatCurrency(activeResults.paypalVsStripeDiff, currencySymbol)} higher than Stripe` : `-${formatCurrency(Math.abs(activeResults.paypalVsStripeDiff), currencySymbol)} lower than Stripe`}
Calculated via SwiftKitHub: ${window.location.href}`
        : `PayPal Reverse Billing Breakdown (2026):
Target Net Bank Deposit: ${formatCurrency(activeResults.netDeposit, currencySymbol)}
Required Amount to Bill: ${formatCurrency(activeResults.requiredGross, currencySymbol)}
Total PayPal Fees Recovered: -${formatCurrency(activeResults.totalFees, currencySymbol)}
Effective Rate: ${activeResults.effectiveFeePercent.toFixed(2)}%
Calculated via SwiftKitHub: ${window.location.href}`;

    navigator.clipboard.writeText(text);
    setCopiedBreakdown(true);
    setTimeout(() => setCopiedBreakdown(false), 2000);
  };

  const handleDownloadCsv = () => {
    if (typeof window === 'undefined') return;
    const rows = [
      ['PayPal 2026 Audit Metric', 'Amount / Value', 'Notes'],
      ['Calculation Mode', calcMode === 'standard' ? 'Standard (Gross to Net)' : 'Reverse Invoice', activeChannel.label],
      ['Gross Transaction Amount', activeResults.gross.toFixed(2), currencySymbol],
      ['Channel Base Fee Rate', `${activeResults.channelRatePercent.toFixed(2)}% + ${currencySymbol}${activeResults.fixedRate.toFixed(2)}`, activeChannel.label],
      ['Cross-Border Surcharge', activeResults.crossBorderFee.toFixed(2), isCryptoChannel ? 'Waived on Pay with Crypto' : isCrossBorder ? '+1.50% international' : 'Domestic'],
      ['Currency Conversion Spread', activeResults.fxFee.toFixed(2), isCryptoChannel ? 'Waived on Pay with Crypto' : isCurrencyConversion ? '+3.00% FX' : 'Disabled'],
      ['Instant Transfer Fee', activeResults.instantTransferFee.toFixed(2), isInstantTransfer ? '1.50% ($0.50-$15.00)' : 'Free 1-3d ACH'],
      ['Total PayPal Fees', activeResults.totalFees.toFixed(2), `${activeResults.effectiveFeePercent.toFixed(2)}% effective rate`],
      ['Net Cash Deposited', activeResults.netDeposit.toFixed(2), currencySymbol],
      ['Net Profit After COGS', activeResults.netProfitAfterCogs.toFixed(2), `${activeResults.netMarginPercent.toFixed(2)}% net margin`],
      ['Stripe 2.9% + $0.30 Benchmark', activeResults.stripeEquivalent.toFixed(2), `${activeResults.paypalVsStripeDiff >= 0 ? '+' : ''}${activeResults.paypalVsStripeDiff.toFixed(2)} PayPal delta`],
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `paypal-2026-fee-audit-${activeChannelId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
      price: activeResults.gross,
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
    [activeResults.gross, productCogs, totalPercentageRate, totalFixedFee]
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
            onClick={handleDownloadCsv}
            className="h-9 px-3 rounded-[10px] bg-white border border-[#EAE7F5] text-[#110E1B] hover:border-[#6929EC]/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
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
                <span>Standard (Gross → Net)</span>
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
              US Schedule: <strong className="text-[#110E1B]">3.49% + $0.49</strong> Checkout • <strong className="text-[#059669]">0.99%</strong> Crypto Promo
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
                  {isCryptoChannel
                    ? 'Bypassed ($0.00) — Pay with Crypto settles globally without +1.50% card cross-border fee'
                    : "Applies when buyer's account is registered outside the US (+1.50%)"}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!isCryptoChannel && isCrossBorder}
                disabled={isCryptoChannel}
                onClick={() => setIsCrossBorder(!isCrossBorder)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isCryptoChannel
                    ? 'bg-[#EAE7F5]/60 cursor-not-allowed opacity-60'
                    : isCrossBorder
                    ? 'bg-[#6929EC] cursor-pointer'
                    : 'bg-[#EAE7F5] cursor-pointer'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    !isCryptoChannel && isCrossBorder ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Currency Conversion Toggle */}
            <div className="pt-3 border-t border-[#F0EDFA] flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">Currency Conversion Spread (FX)</div>
                <div className="text-[11.5px] text-[#5E5B70]">
                  {isCryptoChannel
                    ? 'Bypassed ($0.00) — Pay with Crypto auto-settles in USD / PYUSD at 0.99% flat'
                    : 'PayPal wholesale currency conversion spread (+3.00%)'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!isCryptoChannel && isCurrencyConversion}
                disabled={isCryptoChannel}
                onClick={() => setIsCurrencyConversion(!isCurrencyConversion)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isCryptoChannel
                    ? 'bg-[#EAE7F5]/60 cursor-not-allowed opacity-60'
                    : isCurrencyConversion
                    ? 'bg-[#6929EC] cursor-pointer'
                    : 'bg-[#EAE7F5] cursor-pointer'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    !isCryptoChannel && isCurrencyConversion ? 'translate-x-5' : 'translate-x-0'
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
                    value={(calcMode === 'standard' ? activeResults.netDeposit : activeResults.requiredGross).toFixed(2)}
                  />
                </span>
                <span className="text-sm font-bold text-emerald-300">
                  {calcMode === 'standard'
                    ? `${(100 - activeResults.effectiveFeePercent).toFixed(2)}% retained`
                    : `+${formatCurrency(activeResults.totalFees, currencySymbol)} recovered`}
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
                  -{formatCurrency(activeResults.totalFees, currencySymbol)}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  Effective Rate
                </div>
                <div className="text-[14px] font-extrabold text-white tabular-nums">
                  {activeResults.effectiveFeePercent.toFixed(2)}%
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider mb-0.5">
                  Net Profit
                </div>
                <div className="text-[14px] font-extrabold text-emerald-200 tabular-nums">
                  {formatCurrency(activeResults.netProfitAfterCogs, currencySymbol)}
                </div>
              </div>
            </div>

            {/* Pay with Crypto International Savings Callout */}
            {isCryptoChannel && intlCheckoutComparison && (
              <div className="p-3.5 rounded-[14px] bg-emerald-400/15 border border-emerald-300/35 mb-4 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Pay with Crypto vs Intl Checkout + FX</div>
                  <div className="text-[11px] text-white/85">
                    0.99% promo thru Jul 31, 2027 (1.50% Aug 1) vs 7.99%+$0.49 card FX
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <div className="font-mono font-bold text-emerald-200">
                    Saves {formatCurrency(Math.max(0, intlCheckoutComparison.totalFees - activeResults.totalFees), currencySymbol)}
                  </div>
                  <div className="text-[10px] text-white/75">Per order</div>
                </div>
              </div>
            )}

            {/* Direct Comparison vs Stripe */}
            {calcMode === 'standard' && (
              <div className="p-3.5 rounded-[14px] bg-white/10 border border-white/20 mb-4 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Stripe Benchmark (2.9% + $0.30)</div>
                  <div className="text-[11px] text-white/80">
                    Stripe fee would be {formatCurrency(activeResults.stripeEquivalent, currencySymbol)}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-mono font-bold ${activeResults.paypalVsStripeDiff > 0 ? 'text-amber-200' : 'text-emerald-300'}`}>
                    {activeResults.paypalVsStripeDiff > 0
                      ? `+${formatCurrency(activeResults.paypalVsStripeDiff, currencySymbol)} on PayPal`
                      : `-${formatCurrency(Math.abs(activeResults.paypalVsStripeDiff), currencySymbol)} on PayPal`}
                  </div>
                  <div className="text-[10px] text-white/70">
                    {activeResults.paypalVsStripeDiff > 0 ? 'Stripe is cheaper' : 'PayPal is cheaper'}
                  </div>
                </div>
              </div>
            )}

            {/* Deductions List */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/80">Channel Percentage ({activeChannel.percent}%):</span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency(activeResults.channelPercentFee, currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/80">Per-Transaction Fixed Fee:</span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency(activeResults.fixedFee, currencySymbol)}
                </span>
              </div>
              {activeResults.crossBorderFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Cross-Border Surcharge (+1.50%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(activeResults.crossBorderFee, currencySymbol)}
                  </span>
                </div>
              )}
              {activeResults.fxFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Currency Spread (+3.00%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(activeResults.fxFee, currencySymbol)}
                  </span>
                </div>
              )}
              {isInstantTransfer && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/80">Instant Bank Transfer (1.5%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(activeResults.instantTransferFee, currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 font-bold text-sm text-white">
                <span>{calcMode === 'standard' ? 'Actual Deposited:' : 'Delivered to Balance:'}</span>
                <span className="font-mono text-emerald-300">
                  {formatCurrency(activeResults.netDeposit, currencySymbol)}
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
      recommendedRail={
        <RecommendedToolsRail
          currentSlug={route.slug}
          toolSlugs={[
            'stripe-fee-calculator',
            'stripe-vs-lemon-squeezy-vs-polar-mor',
            'shopify-fee-calculator',
          ]}
        />
      }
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
