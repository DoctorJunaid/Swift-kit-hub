import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OdometerNumber } from '../common/OdometerNumber';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import {
  calculateStripeMerchantFees,
  calculateOrderMetrics,
  formatCurrency,
} from '../../utils/calculatorMath';
import {
  CalculatorInputs,
  CalculatorOutputs,
  StripeInvoicingTier,
  StripePaymentRail,
} from '../../types/calculator';
import { debouncedTrackCalculation, trackEvent } from '../../utils/analytics';
import {
  Copy,
  Check,
  Download,
  RotateCcw,
  CreditCard,
  Receipt,
  ArrowLeftRight,
  Landmark,
} from 'lucide-react';

interface StripeFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface StripePreset {
  id: string;
  name: string;
  sub: string;
  mode: 'standard' | 'reverse';
  rail: StripePaymentRail;
  amount: number;
  cogs: number;
  isInternationalCard: boolean;
  isCurrencyConversion: boolean;
  enableBilling: boolean;
  enableTax: boolean;
  invoicingTier: StripeInvoicingTier;
  enableRadarTeams: boolean;
  isInstantPayout: boolean;
}

const STRIPE_RAILS: {
  id: StripePaymentRail;
  label: string;
  rateDisplay: string;
  notes: string;
  supportsIntlAndFx: boolean;
}[] = [
  {
    id: 'card_online',
    label: 'Online Cards',
    rateDisplay: '2.9% + $0.30',
    notes: 'US Visa, Mastercard, Amex, Discover, Apple Pay & Google Pay',
    supportsIntlAndFx: true,
  },
  {
    id: 'ach_direct_debit',
    label: 'ACH Direct Debit',
    rateDisplay: '0.8% ($5.00 cap)',
    notes: 'Capped at $5.00 max on transfers >= $625 (~4 business days)',
    supportsIntlAndFx: false,
  },
  {
    id: 'terminal_in_person',
    label: 'Stripe Terminal',
    rateDisplay: '2.7% + $0.05',
    notes: 'Card-present tap / EMV chip hardware checkout',
    supportsIntlAndFx: true,
  },
  {
    id: 'card_manual',
    label: 'Manual Keyed-In',
    rateDisplay: '3.4% + $0.30',
    notes: 'Includes +0.5% risk surcharge for MOTO / manual card entry',
    supportsIntlAndFx: true,
  },
  {
    id: 'link_instant_bank',
    label: 'Link Instant Bank',
    rateDisplay: '2.6% + $0.30',
    notes: 'Instant bank-debit confirmation with built-in risk guarantee',
    supportsIntlAndFx: false,
  },
];

const STRIPE_PRESETS: StripePreset[] = [
  {
    id: 'saas-recurring',
    name: 'SaaS MRR ($49/mo)',
    sub: 'Online Card + Stripe Billing (0.7%)',
    mode: 'standard',
    rail: 'card_online',
    amount: 49.0,
    cogs: 0.0,
    isInternationalCard: false,
    isCurrencyConversion: false,
    enableBilling: true,
    enableTax: false,
    invoicingTier: 'none',
    enableRadarTeams: false,
    isInstantPayout: false,
  },
  {
    id: 'agency-invoice',
    name: 'Agency Card ($2,500)',
    sub: 'Reverse Invoice + Invoicing Plus (0.5%)',
    mode: 'reverse',
    rail: 'card_online',
    amount: 2500.0,
    cogs: 0.0,
    isInternationalCard: false,
    isCurrencyConversion: false,
    enableBilling: false,
    enableTax: false,
    invoicingTier: 'plus',
    enableRadarTeams: false,
    isInstantPayout: false,
  },
  {
    id: 'b2b-ach',
    name: 'B2B ACH ($2,500 Cap)',
    sub: 'ACH Direct Debit capped at $5.00 flat',
    mode: 'standard',
    rail: 'ach_direct_debit',
    amount: 2500.0,
    cogs: 0.0,
    isInternationalCard: false,
    isCurrencyConversion: false,
    enableBilling: false,
    enableTax: false,
    invoicingTier: 'none',
    enableRadarTeams: false,
    isInstantPayout: false,
  },
  {
    id: 'cross-border-saas',
    name: 'Global SaaS ($85)',
    sub: 'Intl (+1.5%) + FX (+1%) + Billing + Tax',
    mode: 'standard',
    rail: 'card_online',
    amount: 85.0,
    cogs: 15.0,
    isInternationalCard: true,
    isCurrencyConversion: true,
    enableBilling: true,
    enableTax: true,
    invoicingTier: 'none',
    enableRadarTeams: true,
    isInstantPayout: false,
  },
  {
    id: 'pos-terminal',
    name: 'Terminal POS ($60)',
    sub: 'Card-present Terminal (2.7% + $0.05)',
    mode: 'standard',
    rail: 'terminal_in_person',
    amount: 60.0,
    cogs: 18.0,
    isInternationalCard: false,
    isCurrencyConversion: false,
    enableBilling: false,
    enableTax: false,
    invoicingTier: 'none',
    enableRadarTeams: false,
    isInstantPayout: false,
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
  const [text, setText] = useState<string>(() =>
    value !== undefined && !isNaN(value) ? String(value) : '0'
  );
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
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const readParamNumber = (key: string, fallback: number): number => {
    const raw = initialParams?.get(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  };

  const readParamRail = (): StripePaymentRail => {
    const raw = initialParams?.get('rail') as StripePaymentRail | null;
    return raw && STRIPE_RAILS.some((r) => r.id === raw) ? raw : 'card_online';
  };

  const readParamInvoicing = (): StripeInvoicingTier => {
    const raw = initialParams?.get('inv');
    return raw === 'starter' || raw === 'plus' ? raw : 'none';
  };

  const [calcMode, setCalcMode] = useState<'standard' | 'reverse'>(() =>
    initialParams?.get('mode') === 'reverse' ? 'reverse' : 'standard'
  );
  const [rail, setRail] = useState<StripePaymentRail>(readParamRail);
  const [transactionAmount, setTransactionAmount] = useState<number>(() => readParamNumber('amt', 100.0));
  const [targetNetPayout, setTargetNetPayout] = useState<number>(() => readParamNumber('net', 1000.0));
  const [productCogs, setProductCogs] = useState<number>(() => readParamNumber('cogs', 0.0));

  const [isInternationalCard, setIsInternationalCard] = useState<boolean>(
    () => initialParams?.get('intl') === '1'
  );
  const [isCurrencyConversion, setIsCurrencyConversion] = useState<boolean>(
    () => initialParams?.get('fx') === '1'
  );
  const [enableBilling, setEnableBilling] = useState<boolean>(
    () => initialParams?.get('bill') === '1'
  );
  const [enableTax, setEnableTax] = useState<boolean>(
    () => initialParams?.get('tax') === '1'
  );
  const [invoicingTier, setInvoicingTier] = useState<StripeInvoicingTier>(readParamInvoicing);
  const [enableRadarTeams, setEnableRadarTeams] = useState<boolean>(
    () => initialParams?.get('radar') === '1'
  );
  const [isInstantPayout, setIsInstantPayout] = useState<boolean>(
    () => initialParams?.get('instant') === '1'
  );

  const [activePresetId, setActivePresetId] = useState<string>(
    () => (initialParams && initialParams.toString().length > 0 ? 'custom' : 'default')
  );
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  const activeRailConfig = useMemo(
    () => STRIPE_RAILS.find((r) => r.id === rail) || STRIPE_RAILS[0],
    [rail]
  );

  const results = useMemo(
    () =>
      calculateStripeMerchantFees({
        mode: calcMode,
        amount: transactionAmount,
        targetNet: targetNetPayout,
        rail,
        isInternationalCard,
        isCurrencyConversion,
        enableBilling,
        enableTax,
        invoicingTier,
        enableRadarTeams,
        isInstantPayout,
        cogs: productCogs,
      }),
    [
      calcMode,
      transactionAmount,
      targetNetPayout,
      rail,
      isInternationalCard,
      isCurrencyConversion,
      enableBilling,
      enableTax,
      invoicingTier,
      enableRadarTeams,
      isInstantPayout,
      productCogs,
    ]
  );

  useEffect(() => {
    debouncedTrackCalculation('stripe-fee-calculator', {
      mode: calcMode,
      rail,
      gross: results.gross,
      total_fees: results.totalFees,
    });
  }, [calcMode, rail, results.gross, results.totalFees]);

  const applyPreset = (p: StripePreset) => {
    setActivePresetId(p.id);
    setCalcMode(p.mode);
    setRail(p.rail);
    if (p.mode === 'reverse') {
      setTargetNetPayout(p.amount);
    } else {
      setTransactionAmount(p.amount);
    }
    setProductCogs(p.cogs);
    setIsInternationalCard(p.isInternationalCard);
    setIsCurrencyConversion(p.isCurrencyConversion);
    setEnableBilling(p.enableBilling);
    setEnableTax(p.enableTax);
    setInvoicingTier(p.invoicingTier);
    setEnableRadarTeams(p.enableRadarTeams);
    setIsInstantPayout(p.isInstantPayout);
    trackEvent('stripe_preset_click', { preset_id: p.id });
  };

  const handleReset = () => {
    setActivePresetId('default');
    setCalcMode('standard');
    setRail('card_online');
    setTransactionAmount(100.0);
    setTargetNetPayout(1000.0);
    setProductCogs(0.0);
    setIsInternationalCard(false);
    setIsCurrencyConversion(false);
    setEnableBilling(false);
    setEnableTax(false);
    setInvoicingTier('none');
    setEnableRadarTeams(false);
    setIsInstantPayout(false);
  };

  const buildPermalinkUrl = () => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams();
    params.set('mode', calcMode);
    params.set('rail', rail);
    if (calcMode === 'reverse') {
      params.set('net', String(targetNetPayout));
    } else {
      params.set('amt', String(transactionAmount));
    }
    if (productCogs > 0) params.set('cogs', String(productCogs));
    if (isInternationalCard && activeRailConfig.supportsIntlAndFx) params.set('intl', '1');
    if (isCurrencyConversion && activeRailConfig.supportsIntlAndFx) params.set('fx', '1');
    if (enableBilling) params.set('bill', '1');
    if (enableTax) params.set('tax', '1');
    if (invoicingTier !== 'none') params.set('inv', invoicingTier);
    if (enableRadarTeams) params.set('radar', '1');
    if (isInstantPayout) params.set('instant', '1');
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(buildPermalinkUrl());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    trackEvent('share_permalink', { tool: 'stripe-fee-calculator' });
  };

  const handleCopyBreakdown = () => {
    if (typeof window === 'undefined') return;
    const shareUrl = buildPermalinkUrl();
    const text = [
      `Stripe ${calcMode === 'reverse' ? 'Reverse Invoice' : 'Payout'} Audit (2026 • ${activeRailConfig.label})`,
      calcMode === 'reverse'
        ? `Target Net Bank Deposit: ${formatCurrency(results.netDeposit, currencySymbol)}`
        : `Customer Charge: ${formatCurrency(results.gross, currencySymbol)}`,
      calcMode === 'reverse'
        ? `Amount to Bill Client: ${formatCurrency(results.requiredGross, currencySymbol)}`
        : null,
      `Base Rail (${activeRailConfig.rateDisplay}): -${formatCurrency(results.railPercentFee + results.railFixedFee, currencySymbol)}`,
      results.intlFee > 0 ? `International Card (+1.5%): -${formatCurrency(results.intlFee, currencySymbol)}` : null,
      results.fxFee > 0 ? `Currency Conversion (+1.0%): -${formatCurrency(results.fxFee, currencySymbol)}` : null,
      results.billingFee > 0 ? `Stripe Billing (+0.7%): -${formatCurrency(results.billingFee, currencySymbol)}` : null,
      results.taxFee > 0 ? `Stripe Tax Basic (+0.5%): -${formatCurrency(results.taxFee, currencySymbol)}` : null,
      results.invoicingFee > 0 ? `Stripe Invoicing (${invoicingTier === 'plus' ? '0.5%' : '0.4%'}): -${formatCurrency(results.invoicingFee, currencySymbol)}` : null,
      results.radarFee > 0 ? `Radar Teams (+$0.02): -${formatCurrency(results.radarFee, currencySymbol)}` : null,
      results.instantPayoutFee > 0 ? `Instant Payout (1.5%, min $0.50): -${formatCurrency(results.instantPayoutFee, currencySymbol)}` : null,
      `Total Stripe Deductions: -${formatCurrency(results.totalFees, currencySymbol)} (${results.effectiveFeePercent.toFixed(2)}%)`,
      `Net Bank Deposit: ${formatCurrency(results.netDeposit, currencySymbol)}`,
      productCogs > 0 ? `Net Profit After COGS: ${formatCurrency(results.netProfitAfterCogs, currencySymbol)}` : null,
      `Calculated via SwiftKitHub: ${shareUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(text);
    setCopiedBreakdown(true);
    setTimeout(() => setCopiedBreakdown(false), 2000);
    trackEvent('copy_summary', { tool: 'stripe-fee-calculator' });
  };

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Notes'],
      ['Mode', calcMode === 'reverse' ? 'Reverse Invoice' : 'Standard Payout', activeRailConfig.label],
      ['Gross Charge / Invoice', results.gross.toFixed(2), activeRailConfig.rateDisplay],
      ['Rail Variable Fee', (-results.railPercentFee).toFixed(2), results.achCapApplied ? '$5.00 ACH cap active' : `${results.railRatePercent}%`],
      ['Rail Fixed Fee', (-results.railFixedFee).toFixed(2), `${currencySymbol}${results.railFixedFee.toFixed(2)}`],
      ['International Card Fee', (-results.intlFee).toFixed(2), `${results.intlRatePercent}%`],
      ['Currency Conversion Fee', (-results.fxFee).toFixed(2), `${results.fxRatePercent}%`],
      ['Stripe Billing Fee', (-results.billingFee).toFixed(2), `${results.billingRatePercent}%`],
      ['Stripe Tax Fee', (-results.taxFee).toFixed(2), `${results.taxRatePercent}%`],
      ['Stripe Invoicing Fee', (-results.invoicingFee).toFixed(2), `${results.invoicingRatePercent}%`],
      ['Radar for Fraud Teams', (-results.radarFee).toFixed(2), enableRadarTeams ? '$0.02 per screened charge' : 'Disabled'],
      ['Instant Debit Payout', (-results.instantPayoutFee).toFixed(2), isInstantPayout ? '1.50% (min $0.50)' : 'Standard payout ($0)'],
      ['Total Stripe Deductions', (-results.totalFees).toFixed(2), `${results.effectiveFeePercent.toFixed(2)}% effective cut`],
      ['Net Bank Deposit', results.netDeposit.toFixed(2), 'Delivered to settlement account'],
      ['Direct COGS', (-productCogs).toFixed(2), 'Entered unit/fulfillment cost'],
      ['Net Profit After COGS', results.netProfitAfterCogs.toFixed(2), `${results.netMarginPercent.toFixed(2)}% margin`],
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stripe-fee-audit-${rail}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    trackEvent('export_csv', { tool: 'stripe-fee-calculator' });
  };

  // Monthly Volume Scaling Table comparing Stripe (current settings) vs Polar.sh Starter MoR (5% + $0.50)
  const volumeMatrix = useMemo(() => {
    const volumes = [1000, 5000, 10000, 25000, 50000, 100000];
    const avgOrder = Math.max(10, results.gross > 0 ? results.gross : 100);

    return volumes.map((vol) => {
      const txCount = Math.max(1, Math.round(vol / avgOrder));
      const perTxGross = vol / txCount;
      const singleRes = calculateStripeMerchantFees({
        mode: 'standard',
        amount: perTxGross,
        rail,
        isInternationalCard,
        isCurrencyConversion,
        enableBilling,
        enableTax,
        invoicingTier,
        enableRadarTeams,
        isInstantPayout,
      });
      const stripeTotal = singleRes.totalFees * txCount;
      const net = vol - stripeTotal;
      const effPercent = (stripeTotal / vol) * 100;

      // Polar.sh Starter MoR baseline: 5.0% + $0.50 (handles global VAT/sales tax)
      const polarMorTotal = vol * 0.05 + txCount * 0.50;
      const savingsVsMor = polarMorTotal - stripeTotal;

      return {
        volume: vol,
        transactions: txCount,
        stripeTotal,
        net,
        effectiveRate: effPercent,
        savingsVsMor,
      };
    });
  }, [
    results.gross,
    rail,
    isInternationalCard,
    isCurrencyConversion,
    enableBilling,
    enableTax,
    invoicingTier,
    enableRadarTeams,
    isInstantPayout,
  ]);

  const modalInputs: CalculatorInputs = useMemo(
    () => ({
      price: results.gross,
      shippingCharged: 0,
      discount: 0,
      cogs: productCogs,
      shippingCost: 0,
      referralFeePercent: 0,
      listingFeeFixed: 0,
      processingFeePercent: results.effectiveFeePercent,
      processingFeeFixed: 0,
      affiliatePercent: 0,
      offsiteAdsPercent: 0,
      surchargePercent: 0,
      refundRatePercent: 0,
      adSpendCpa: 0,
      additionalCostFixed: 0,
    }),
    [results.gross, results.effectiveFeePercent, productCogs]
  );

  const modalOutputs: CalculatorOutputs = useMemo(
    () => calculateOrderMetrics(modalInputs),
    [modalInputs]
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="Stripe 2026 Schedule • Cards, ACH & Tax"
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      actions={
        <div className="flex items-center gap-2 flex-wrap">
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
            onClick={handleExportCsv}
            className="h-9 px-3.5 rounded-[10px] bg-white border border-[#EAE7F5] text-[#110E1B] hover:border-[#6929EC]/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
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
                <span>Reverse Invoice (Bill Client)</span>
              </button>
            </div>

            <div className="text-[12px] text-[#5E5B70]">
              Active Rail: <strong className="text-[#110E1B]">{activeRailConfig.label} ({activeRailConfig.rateDisplay})</strong>
            </div>
          </div>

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
          {/* Amount & COGS */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EDFA] mb-5">
              <div>
                <h2 className="text-[16px] font-bold text-[#110E1B]">
                  {calcMode === 'standard' ? 'Transaction Parameters' : 'Reverse Invoice Target'}
                </h2>
                <p className="text-[12.5px] text-[#5E5B70]">
                  {calcMode === 'standard'
                    ? 'Enter customer charge amount and direct cost basis'
                    : 'Enter the exact net deposit you want landed in your bank'}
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
                  min={0}
                  step={5}
                  helpText="Gross checkout charge sent to Stripe"
                />
              ) : (
                <ResilientInput
                  id="targetNetPayout"
                  label="Target Net Cash to Receive"
                  value={targetNetPayout}
                  onChange={setTargetNetPayout}
                  prefix={currencySymbol}
                  min={0}
                  step={50}
                  helpText="Exact net deposit required after Stripe fees"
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
                helpText="Optional: Wholesale, fulfillment, or contractor cost"
              />
            </div>
          </div>

          {/* Payment Rail & Surcharges */}
          <div className="p-5 md:p-6 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs space-y-5">
            <div>
              <h3 className="text-[15px] font-bold text-[#110E1B] mb-1">
                2026 Stripe Payment Rail &amp; SaaS Modules
              </h3>
              <p className="text-[12px] text-[#5E5B70]">
                Select card, ACH ($5 cap), Terminal, or Link rail plus Billing, Tax, and FX options
              </p>
            </div>

            {/* 5 Payment Rails */}
            <div>
              <label className="block text-[13px] font-semibold text-[#110E1B] mb-2">
                Payment Method / Rail
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STRIPE_RAILS.map((r) => {
                  const selected = rail === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRail(r.id)}
                      className={`p-3 rounded-[10px] border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                          : 'bg-white border-[#EAE7F5] hover:border-[#6929EC]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[13px] font-bold ${selected ? 'text-[#6929EC]' : 'text-[#110E1B]'}`}>
                          {r.label}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#5E5B70]">{r.rateDisplay}</span>
                      </div>
                      <div className="text-[11px] text-[#5E5B70] mt-0.5">{r.notes}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* International Card & Currency Conversion */}
            <div className="pt-3 border-t border-[#F0EDFA] space-y-3">
              {!activeRailConfig.supportsIntlAndFx && (
                <div className="p-2.5 rounded-[10px] bg-[#F7F5FC] border border-[#EAE7F5] text-[11.5px] text-[#5E5B70]">
                  US bank rails ({activeRailConfig.label}) settle domestically in USD and do not apply card international (+1.5%) or FX (+1.0%) surcharges.
                </div>
              )}

              <div className={`flex items-center justify-between ${!activeRailConfig.supportsIntlAndFx ? 'opacity-50 pointer-events-none' : ''}`}>
                <div>
                  <div className="text-[13px] font-bold text-[#110E1B]">International Card Surcharge</div>
                  <div className="text-[11.5px] text-[#5E5B70]">
                    Cards issued outside the merchant&apos;s country (+1.50%)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isInternationalCard && activeRailConfig.supportsIntlAndFx}
                  disabled={!activeRailConfig.supportsIntlAndFx}
                  onClick={() => setIsInternationalCard(!isInternationalCard)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    isInternationalCard && activeRailConfig.supportsIntlAndFx ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ${
                      isInternationalCard && activeRailConfig.supportsIntlAndFx ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className={`flex items-center justify-between ${!activeRailConfig.supportsIntlAndFx ? 'opacity-50 pointer-events-none' : ''}`}>
                <div>
                  <div className="text-[13px] font-bold text-[#110E1B]">Currency Conversion (FX)</div>
                  <div className="text-[11.5px] text-[#5E5B70]">
                    Settling a foreign-currency charge into USD (+1.00%)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isCurrencyConversion && activeRailConfig.supportsIntlAndFx}
                  disabled={!activeRailConfig.supportsIntlAndFx}
                  onClick={() => setIsCurrencyConversion(!isCurrencyConversion)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    isCurrencyConversion && activeRailConfig.supportsIntlAndFx ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ${
                      isCurrencyConversion && activeRailConfig.supportsIntlAndFx ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* SaaS Billing & Tax Add-ons */}
            <div className="pt-3 border-t border-[#F0EDFA] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-bold text-[#110E1B]">Stripe Billing (Subscriptions)</div>
                  <div className="text-[11.5px] text-[#5E5B70]">
                    Pay-as-you-go recurring billing &amp; metering volume (+0.70%)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enableBilling}
                  onClick={() => setEnableBilling(!enableBilling)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    enableBilling ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ${
                      enableBilling ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-bold text-[#110E1B]">Stripe Tax (Basic / Pay-as-you-go)</div>
                  <div className="text-[11.5px] text-[#5E5B70]">
                    Automated sales tax &amp; VAT calculation (+0.50% per transaction)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enableTax}
                  onClick={() => setEnableTax(!enableTax)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    enableTax ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ${
                      enableTax ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Stripe Invoicing Tiers */}
            <div className="pt-3 border-t border-[#F0EDFA]">
              <label className="block text-[13px] font-semibold text-[#110E1B] mb-2">
                Stripe Invoicing Tier
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'none', label: 'Checkout / API', sub: '0% extra (included)' },
                    { id: 'starter', label: 'Invoicing Starter', sub: '+0.40% per paid bill' },
                    { id: 'plus', label: 'Invoicing Plus', sub: '+0.50% auto-reconcile' },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setInvoicingTier(tier.id)}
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

            {/* Radar & Instant Payout */}
            <div className="pt-3 border-t border-[#F0EDFA] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-bold text-[#110E1B]">Radar for Fraud Teams</div>
                  <div className="text-[11.5px] text-[#5E5B70]">
                    Custom fraud rules &amp; manual review controls (+$0.02 per screened tx)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enableRadarTeams}
                  onClick={() => setEnableRadarTeams(!enableRadarTeams)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    enableRadarTeams ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ${
                      enableRadarTeams ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-bold text-[#110E1B]">Instant Payout to Debit Card</div>
                  <div className="text-[11.5px] text-[#5E5B70]">
                    Funds settled in &lt; 30 minutes (1.50% fee, min $0.50)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isInstantPayout}
                  onClick={() => setIsInstantPayout(!isInstantPayout)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    isInstantPayout ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ${
                      isInstantPayout ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-6">
          {/* Main Payout Card */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] rounded-[20px] p-5 sm:p-7 text-white shadow-[0_20px_48px_-12px_rgba(105,41,236,0.36)] relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/20 mb-4 flex-wrap">
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/90 font-bold">
                {calcMode === 'standard' ? 'Stripe Payout Statement' : 'Reverse Invoice Target'}
              </span>
              <span className="text-[11px] font-mono text-white/90">
                {results.achCapApplied
                  ? 'ACH $5.00 Cap Active'
                  : `${results.totalPercentRate.toFixed(2)}% + ${currencySymbol}${results.fixedRate.toFixed(2)}`}
              </span>
            </div>

            <div className="mb-6">
              <div className="text-[12px] text-white/90 font-medium mb-1">
                {calcMode === 'standard' ? 'Net Seller Cash Deposited' : 'Required Amount to Bill Client'}
              </div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight tabular-nums text-white">
                  {currencySymbol}
                  <OdometerNumber
                    value={(calcMode === 'standard' ? results.netDeposit : results.requiredGross).toFixed(2)}
                  />
                </span>
                <span className="text-sm font-bold text-emerald-300">
                  {calcMode === 'standard'
                    ? `${(100 - results.effectiveFeePercent).toFixed(2)}% retained`
                    : `+${formatCurrency(results.totalFees, currencySymbol)} fee recovered`}
                </span>
              </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-3 gap-2 p-3.5 rounded-[14px] bg-white/10 border border-white/15 mb-5 text-center">
              <div>
                <div className="text-[10px] text-white/75 font-semibold uppercase tracking-wider mb-0.5">
                  {calcMode === 'standard' ? 'Total Stripe Fee' : 'Fee Recovered'}
                </div>
                <div className="text-[14px] font-extrabold text-rose-200 tabular-nums">
                  -{formatCurrency(results.totalFees, currencySymbol)}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/75 font-semibold uppercase tracking-wider mb-0.5">
                  Effective Cut
                </div>
                <div className="text-[14px] font-extrabold text-white tabular-nums">
                  {results.effectiveFeePercent.toFixed(2)}%
                </div>
              </div>

              <div>
                <div className="text-[10px] text-white/75 font-semibold uppercase tracking-wider mb-0.5">
                  Net Profit
                </div>
                <div className="text-[14px] font-extrabold text-emerald-200 tabular-nums">
                  {formatCurrency(results.netProfitAfterCogs, currencySymbol)}
                </div>
              </div>
            </div>

            {/* Itemized Deductions */}
            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between py-1 border-b border-white/15">
                <span className="text-white/85">
                  {activeRailConfig.label} ({results.railRatePercent.toFixed(2)}%
                  {results.achCapApplied ? ' • capped at $5.00' : ''}):
                </span>
                <span className="font-mono font-bold text-rose-200">
                  -{formatCurrency(results.railPercentFee, currencySymbol)}
                </span>
              </div>
              {results.railFixedFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">Per-Transaction Fixed Fee:</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.railFixedFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.intlFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">International Card Surcharge (+1.50%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.intlFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.fxFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">Currency Conversion Spread (+1.00%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.fxFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.billingFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">Stripe Billing Recurring (+0.70%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.billingFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.taxFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">Stripe Tax Basic (+0.50%):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.taxFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.invoicingFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">
                    Stripe Invoicing ({invoicingTier === 'plus' ? '+0.50%' : '+0.40%'}):
                  </span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.invoicingFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.radarFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">Radar for Fraud Teams (+$0.02):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.radarFee, currencySymbol)}
                  </span>
                </div>
              )}
              {results.instantPayoutFee > 0 && (
                <div className="flex justify-between py-1 border-b border-white/15">
                  <span className="text-white/85">Instant Debit Payout (1.50%, min $0.50):</span>
                  <span className="font-mono font-bold text-rose-200">
                    -{formatCurrency(results.instantPayoutFee, currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 font-bold text-sm text-white">
                <span>{calcMode === 'standard' ? 'Actual Bank Deposit:' : 'Delivered to You:'}</span>
                <span className="font-mono text-emerald-300">
                  {formatCurrency(results.netDeposit, currencySymbol)}
                </span>
              </div>
            </div>

            {/* ACH vs Card Savings Tip */}
            {rail !== 'ach_direct_debit' && results.savingsWithAch > 1 && (
              <div className="mt-4 p-3 rounded-[12px] bg-white/10 border border-white/20 flex items-start justify-between gap-3 text-[11.5px]">
                <div className="flex items-start gap-2">
                  <Landmark className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span className="text-white/95 leading-snug">
                    Switch this charge to <strong className="text-white">ACH Direct Debit (0.8%, $5 cap)</strong> to pay{' '}
                    <strong className="text-emerald-300">{formatCurrency(results.achEquivalentFee, currencySymbol)}</strong> and save{' '}
                    <strong className="text-emerald-300">{formatCurrency(results.savingsWithAch, currencySymbol)}</strong>.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRail('ach_direct_debit')}
                  className="px-2.5 py-1 rounded-[7px] bg-white text-[#5B1FD6] font-bold text-[11px] shrink-0 cursor-pointer hover:bg-slate-100"
                >
                  Test ACH
                </button>
              </div>
            )}
          </div>

          {/* Monthly Volume Scaling Table */}
          <div className="p-5 rounded-[16px] bg-white border border-[#EAE7F5] shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
              <h3 className="text-[14px] font-bold text-[#110E1B]">
                Monthly Volume Scaling vs Polar.sh MoR
              </h3>
              <a
                href="/stripe-vs-lemon-squeezy-vs-polar-mor"
                className="text-[11px] font-semibold text-[#6929EC] hover:underline"
              >
                Full MoR Comparison →
              </a>
            </div>
            <p className="text-[12px] text-[#5E5B70] mb-4">
              Stripe fees under your active settings compared against Polar.sh Starter MoR (5.0% + $0.50 tax-inclusive)
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE7F5] text-[#86829A] font-semibold">
                    <th className="pb-2">Monthly GMV</th>
                    <th className="pb-2">Tx Count</th>
                    <th className="pb-2">Stripe Fees</th>
                    <th className="pb-2">Net Deposit</th>
                    <th className="pb-2 text-right">Vs Polar MoR</th>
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
                      <td
                        className={`py-2.5 text-right font-semibold tabular-nums ${
                          row.savingsVsMor >= 0 ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {row.savingsVsMor >= 0
                          ? `+${formatCurrency(row.savingsVsMor, currencySymbol)} saved`
                          : `${formatCurrency(row.savingsVsMor, currencySymbol)} diff`}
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
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} showRelatedLinks={false} />}
    >
      <ReceiptCanvasModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        inputs={modalInputs}
        outputs={modalOutputs}
        platformName={`Stripe ${activeRailConfig.label}`}
        currencySymbol={currencySymbol}
        toolTitle="Stripe Fee & Reverse Invoice Statement"
      />
    </ToolPageTemplate>
  );
};
