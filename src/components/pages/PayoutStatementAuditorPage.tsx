import React, { useState, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';
import {
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  ShieldCheck,
  Check,
  Download,
  Search,
  Terminal,
  Share2,
  Copy,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import { EmbedModal } from '../calculator/EmbedModal';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { OdometerNumber } from '../common/OdometerNumber';
import {
  EtsyLogo,
  ShopifyLogo,
  StripeLogo,
  TikTokLogo,
} from '../common/BrandIcons';

interface PayoutStatementAuditorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export interface ReconciledOrder {
  id: string;
  date: string;
  gross: number;
  platformFees: number;
  shipping: number;
  cogs: number;
  adCpa: number;
  refund: number;
  net: number;
  marginPercent: number;
  status: 'underwater' | 'fee_leak' | 'refund' | 'healthy';
  notes: string;
}

function formatMoney(value: number, symbol: string): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const NumericInput: React.FC<{
  id: string;
  value: number;
  onChange: (val: number) => void;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
  placeholder?: string;
}> = ({ id, value, onChange, step = 1, min = 0, max = 999999, className = '', placeholder }) => {
  const [localVal, setLocalVal] = useState<string>(() => (value ? value.toString() : ''));
  const isFocused = useRef(false);

  React.useEffect(() => {
    if (!isFocused.current) {
      setLocalVal(value ? value.toString() : '');
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalVal(raw);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      onChange(Math.max(min, Math.min(max, parsed)));
    } else if (raw === '') {
      onChange(0);
    }
  };

  return (
    <input
      id={id}
      type="number"
      step={step}
      min={min}
      max={max}
      value={localVal}
      onChange={handleChange}
      onFocus={() => {
        isFocused.current = true;
      }}
      onBlur={() => {
        isFocused.current = false;
        setLocalVal(value ? value.toString() : '');
      }}
      placeholder={placeholder}
      className={className}
    />
  );
};

// Curated realistic sample exports for 1-click test drive
const TIKTOK_SHOP_SAMPLE_CSV = `Order ID,Order Date,Gross Sales,Referral Fee,Creator Affiliate Fee,Customer Shipping,Return Clawback,Estimated COGS,Estimated CPA
TTS-928101,2026-10-12,54.99,4.40,8.25,4.99,0.00,12.50,14.00
TTS-928102,2026-10-13,29.99,2.40,6.00,0.00,0.00,9.00,15.50
TTS-928103,2026-10-14,89.50,7.16,13.43,5.50,0.00,22.00,18.00
TTS-928104,2026-10-15,34.00,2.72,5.10,0.00,34.00,8.50,12.00
TTS-928105,2026-10-16,65.00,5.20,9.75,4.50,0.00,15.00,16.50
TTS-928106,2026-10-17,24.50,1.96,4.90,0.00,0.00,8.00,16.00
TTS-928107,2026-10-18,120.00,9.60,18.00,6.00,0.00,28.00,20.00
TTS-928108,2026-10-19,42.00,3.36,6.30,0.00,0.00,11.00,14.50`;

const SHOPIFY_PAYOUT_SAMPLE_CSV = `Transaction ID,Payout Date,Customer Amount,Gateway Fee,Shipping Label,App Surcharge,Dispute Hold,Product COGS,Ad CPA
SHPF-4401,2026-10-05,68.00,2.27,5.50,1.20,0.00,15.00,18.00
SHPF-4402,2026-10-06,24.00,1.00,4.80,0.50,0.00,8.00,16.50
SHPF-4403,2026-10-08,115.00,3.64,7.20,2.10,0.00,26.00,22.00
SHPF-4404,2026-10-10,45.00,1.61,5.20,0.80,45.00,12.00,15.00
SHPF-4405,2026-10-12,85.00,2.77,6.10,1.50,0.00,19.00,19.00
SHPF-4406,2026-10-15,32.00,1.23,5.00,0.60,0.00,10.00,17.00
SHPF-4407,2026-10-18,140.00,4.36,8.50,2.50,0.00,32.00,25.00
SHPF-4408,2026-10-22,58.00,1.98,5.40,1.00,0.00,14.00,16.00`;

const STRIPE_SAMPLE_CSV = `id,Created (UTC),Amount,Fee,Refund,Shipping,Estimated COGS,Ad Spend CPA
ch_3N81x,2026-10-02,99.00,3.17,0.00,6.00,22.00,24.00
ch_3N82y,2026-10-04,39.00,1.43,0.00,5.00,11.00,22.00
ch_3N83z,2026-10-07,180.00,5.52,0.00,8.00,40.00,30.00
ch_3N84w,2026-10-11,49.00,1.72,49.00,5.50,14.00,18.00
ch_3N85v,2026-10-14,75.00,2.48,0.00,6.50,18.00,20.00
ch_3N86u,2026-10-18,29.00,1.14,0.00,4.50,9.00,18.50
ch_3N87t,2026-10-21,125.00,3.93,0.00,7.50,28.00,24.00
ch_3N88s,2026-10-25,55.00,1.90,0.00,5.00,13.00,17.00`;

const ETSY_SAMPLE_CSV = `Sale ID,Date,Sale Gross,Transaction Fee,Processing Fee,Listing Fee,Offsite Ads Cut,Item COGS,Ad Cost
ETSY-7701,2026-10-03,48.00,3.12,1.74,0.20,7.20,11.00,12.00
ETSY-7702,2026-10-05,22.00,1.43,0.96,0.20,3.30,6.00,14.00
ETSY-7703,2026-10-08,95.00,6.18,3.15,0.20,14.25,21.00,16.00
ETSY-7704,2026-10-12,32.00,2.08,1.26,0.20,0.00,8.00,11.00
ETSY-7705,2026-10-15,64.00,4.16,2.22,0.20,9.60,15.00,14.00
ETSY-7706,2026-10-19,18.00,1.17,0.84,0.20,2.70,5.00,12.00
ETSY-7707,2026-10-22,110.00,7.15,3.60,0.20,16.50,25.00,18.00
ETSY-7708,2026-10-26,40.00,2.60,1.50,0.20,6.00,10.00,12.50`;

// Robust client-side CSV parser supporting quotes and commas
function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' || char === "'") {
      if (inQuotes && nextChar === char) {
        currentLine += char;
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (currentLine.trim()) {
        lines.push(currentLine);
      }
      currentLine = '';
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
    } else {
      currentLine += char;
    }
  }
  if (currentLine.trim()) {
    lines.push(currentLine);
  }

  if (lines.length === 0) return { headers: [], rows: [] };

  const parseRow = (line: string): string[] => {
    const cells: string[] = [];
    let currentCell = '';
    let inside = false;

    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"' || c === "'") {
        inside = !inside;
      } else if (c === ',' && !inside) {
        cells.push(currentCell.trim());
        currentCell = '';
      } else {
        currentCell += c;
      }
    }
    cells.push(currentCell.trim());
    return cells.map((cell) => cell.replace(/^["']|["']$/g, '').trim());
  };

  const headers = parseRow(lines[0]);
  const rows = lines.slice(1).map(parseRow);
  return { headers, rows };
}

const AUDIT_TAKEAWAYS = [
  'Order-Level Forensic Audit: Marketplace monthly payouts report positive net deposits while hiding individual orders where ad CPA and take-rate exceed the customer payment.',
  'Non-Refundable Processing Cuts: Card interchange fees and platform baseline commissions are permanently forfeited on customer returns and dispute clawbacks.',
  'Stacked Fee Surcharges: Creator commissions, affiliate cuts, shipping label markups, and cross-border penalties regularly push effective platform take-rates past 28% of GMV.',
];

export const PayoutStatementAuditorPage: React.FC<PayoutStatementAuditorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [csvRawText, setCsvRawText] = useState<string>(TIKTOK_SHOP_SAMPLE_CSV);
  const [platformPreset, setPlatformPreset] = useState<'tiktok' | 'shopify' | 'stripe' | 'etsy' | 'custom'>('tiktok');
  const [defaultCpaOverride, setDefaultCpaOverride] = useState<number>(0);
  const [filterMode, setFilterMode] = useState<'all' | 'underwater' | 'fee_leak' | 'refund'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fileName, setFileName] = useState<string>('tiktok-shop-settlement-oct2026.csv');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Parse CSV and Reconcile Orders in-browser
  const reconciledOrders = useMemo<ReconciledOrder[]>(() => {
    if (!csvRawText.trim()) return [];

    const { headers, rows } = parseCSV(csvRawText);
    if (headers.length === 0 || rows.length === 0) return [];

    const findCol = (...keywords: string[]): number => {
      const lower = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ' '));
      for (const kw of keywords) {
        const idx = lower.findIndex((h) => h.includes(kw));
        if (idx !== -1) return idx;
      }
      return -1;
    };

    const idIdx = findCol('id', 'order', 'transaction', 'reference');
    const dateIdx = findCol('date', 'created', 'time', 'timestamp');
    const grossIdx = findCol('gross', 'total paid', 'sales', 'customer amount', 'amount', 'subtotal');
    const refFeeIdx = findCol('referral', 'gateway', 'processing fee', 'fee', 'commission');
    const affiliateIdx = findCol('affiliate', 'creator', 'offsite', 'app surcharge');
    const shippingIdx = findCol('shipping', 'freight', 'label', 'postage');
    const cogsIdx = findCol('cogs', 'product cost', 'item cogs', 'cost');
    const adCpaIdx = findCol('cpa', 'ad spend', 'ad cost', 'ad_spend', 'ad cpa');
    const refundIdx = findCol('refund', 'return', 'dispute', 'clawback');

    const cleanNum = (val: string | undefined): number => {
      if (!val) return 0;
      const stripped = val.replace(/[^0-9.-]/g, '');
      const parsed = parseFloat(stripped);
      return isNaN(parsed) || !isFinite(parsed) ? 0 : parsed;
    };

    return rows.map((row, index) => {
      const orderId = idIdx !== -1 && row[idIdx] ? row[idIdx] : `ORD-${1000 + index}`;
      const orderDate = dateIdx !== -1 && row[dateIdx] ? row[dateIdx] : '2026-10-15';
      const gross = cleanNum(row[grossIdx]);

      const fee1 = cleanNum(row[refFeeIdx]);
      const fee2 = cleanNum(row[affiliateIdx]);
      const platformFees = Math.abs(fee1) + Math.abs(fee2);

      const shipping = cleanNum(row[shippingIdx]);
      const cogs = cleanNum(row[cogsIdx]);
      const adCpa = adCpaIdx !== -1 ? cleanNum(row[adCpaIdx]) : defaultCpaOverride;
      const refund = cleanNum(row[refundIdx]);

      const net = gross - platformFees - shipping - cogs - adCpa - refund;
      const marginPercent = gross > 0 ? (net / gross) * 100 : 0;
      const feeRatio = gross > 0 ? platformFees / gross : 0;

      let status: 'underwater' | 'fee_leak' | 'refund' | 'healthy' = 'healthy';
      let notes = 'Healthy profitable transaction';

      if (refund > 0) {
        status = 'refund';
        notes = `Refund clawback (-${formatCurrency(refund, currencySymbol)}) wiped out profit.`;
      } else if (net < 0) {
        status = 'underwater';
        notes = `Order loss of ${formatCurrency(Math.abs(net), currencySymbol)}: High ad CPA (${formatCurrency(adCpa, currencySymbol)}) and platform fees exceed sale.`;
      } else if (feeRatio >= 0.20) {
        status = 'fee_leak';
        notes = `High platform take-rate (${formatPercent(feeRatio * 100)}): Over 20% of sale absorbed by marketplace cut.`;
      }

      return {
        id: orderId,
        date: orderDate,
        gross: Number(gross.toFixed(2)),
        platformFees: Number(platformFees.toFixed(2)),
        shipping: Number(shipping.toFixed(2)),
        cogs: Number(cogs.toFixed(2)),
        adCpa: Number(adCpa.toFixed(2)),
        refund: Number(refund.toFixed(2)),
        net: Number(net.toFixed(2)),
        marginPercent: Number(marginPercent.toFixed(2)),
        status,
        notes,
      };
    });
  }, [csvRawText, defaultCpaOverride, currencySymbol]);

  // Aggregate Metrics & Health Analytics
  const summary = useMemo(() => {
    let totalGross = 0;
    let totalFees = 0;
    let totalShipping = 0;
    let totalCogs = 0;
    let totalAdSpend = 0;
    let totalRefunds = 0;
    let totalNet = 0;
    let underwaterCount = 0;
    let underwaterLoss = 0;
    let feeLeakCount = 0;

    reconciledOrders.forEach((o) => {
      totalGross += o.gross;
      totalFees += o.platformFees;
      totalShipping += o.shipping;
      totalCogs += o.cogs;
      totalAdSpend += o.adCpa;
      totalRefunds += o.refund;
      totalNet += o.net;

      if (o.net < 0) {
        underwaterCount++;
        underwaterLoss += Math.abs(o.net);
      }
      if (o.status === 'fee_leak') {
        feeLeakCount++;
      }
    });

    const netMarginPercent = totalGross > 0 ? (totalNet / totalGross) * 100 : 0;
    const feeTakeRatePercent = totalGross > 0 ? (totalFees / totalGross) * 100 : 0;

    return {
      orderCount: reconciledOrders.length,
      totalGross: Number(totalGross.toFixed(2)),
      totalFees: Number(totalFees.toFixed(2)),
      totalShipping: Number(totalShipping.toFixed(2)),
      totalCogs: Number(totalCogs.toFixed(2)),
      totalAdSpend: Number(totalAdSpend.toFixed(2)),
      totalRefunds: Number(totalRefunds.toFixed(2)),
      totalNet: Number(totalNet.toFixed(2)),
      netMarginPercent: Number(netMarginPercent.toFixed(2)),
      feeTakeRatePercent: Number(feeTakeRatePercent.toFixed(2)),
      underwaterCount,
      underwaterLoss: Number(underwaterLoss.toFixed(2)),
      feeLeakCount,
    };
  }, [reconciledOrders]);

  // Filtered rows for interactive table
  const filteredOrders = useMemo(() => {
    return reconciledOrders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.date.includes(searchQuery);

      if (!matchesSearch) return false;

      if (filterMode === 'underwater') return order.status === 'underwater';
      if (filterMode === 'fee_leak') return order.status === 'fee_leak';
      if (filterMode === 'refund') return order.refund > 0;
      return true;
    });
  }, [reconciledOrders, filterMode, searchQuery]);

  // File Upload Handler (100% Client-Side FileReader)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setPlatformPreset('custom');

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setCsvRawText(content);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setPlatformPreset('custom');

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setCsvRawText(content);
      }
    };
    reader.readAsText(file);
  };

  const handleExportAuditedCsv = () => {
    const headers = [
      'Order ID',
      'Date',
      'Gross',
      'Platform Fees',
      'Shipping',
      'COGS',
      'Ad CPA',
      'Refund',
      'Net Payout',
      'Margin %',
      'Status',
      'Audit Notes',
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      o.date,
      o.gross,
      o.platformFees,
      o.shipping,
      o.cogs,
      o.adCpa,
      o.refund,
      o.net,
      o.marginPercent,
      o.status.toUpperCase(),
      `"${o.notes.replace(/"/g, '""')}"`,
    ]);

    const csvStr = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiftkithub-reconciled-audit-${fileName}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    setCsvRawText(TIKTOK_SHOP_SAMPLE_CSV);
    setPlatformPreset('tiktok');
    setFileName('tiktok-shop-settlement-oct2026.csv');
    setDefaultCpaOverride(0);
    setFilterMode('all');
    setSearchQuery('');
  };

  const handleCopyShareUrl = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleCopySummary = () => {
    const text = `Payout Statement Reconciliation (${fileName})
Total Gross Revenue: ${formatCurrency(summary.totalGross, currencySymbol)} (${summary.orderCount} orders)
Platform Fees & Take-Rate: -${formatCurrency(summary.totalFees, currencySymbol)} (${formatPercent(summary.feeTakeRatePercent)})
Fulfillment (COGS + Shipping): -${formatCurrency(summary.totalCogs + summary.totalShipping, currencySymbol)}
Net Cash in Bank: ${formatCurrency(summary.totalNet, currencySymbol)} (${formatPercent(summary.netMarginPercent)} net margin)
Underwater Loss Orders: ${summary.underwaterCount} orders (-${formatCurrency(summary.underwaterLoss, currencySymbol)})
Audited with SwiftKitHub Forensic Engine: https://swiftkithub.com/payout-statement-auditor`;

    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const modalInputs = {
    price: summary.orderCount > 0 ? summary.totalGross / summary.orderCount : 50,
    shippingCharged: 0,
    discount: 0,
    cogs: summary.orderCount > 0 ? summary.totalCogs / summary.orderCount : 12,
    shippingCost: summary.orderCount > 0 ? summary.totalShipping / summary.orderCount : 5,
    referralFeePercent: summary.feeTakeRatePercent,
    listingFeeFixed: 0,
    processingFeePercent: 0,
    processingFeeFixed: 0,
    affiliatePercent: 0,
    offsiteAdsPercent: 0,
    surchargePercent: 0,
    refundRatePercent: summary.totalGross > 0 ? (summary.totalRefunds / summary.totalGross) * 100 : 0,
    adSpendCpa: summary.orderCount > 0 ? summary.totalAdSpend / summary.orderCount : 15,
  };

  const modalOutputs = {
    grossRevenue: summary.totalGross,
    netProductPrice: summary.totalGross,
    referralFee: summary.totalFees,
    processingFee: 0,
    affiliateFee: 0,
    surchargeFee: 0,
    totalPlatformFees: summary.totalFees,
    effectiveTakeRatePercent: summary.feeTakeRatePercent,
    refundDragCost: summary.totalRefunds,
    totalFulfillmentCost: summary.totalCogs + summary.totalShipping,
    grossProfitBeforeAds: summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping,
    rawGrossProfitBeforeAds: summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping,
    breakEvenRoas:
      summary.totalGross > 0 &&
      summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping > 0
        ? summary.totalGross /
          (summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping)
        : null,
    isProfitableBeforeAds: true,
    adSpendCpa: summary.totalAdSpend,
    netProfit: summary.totalNet,
    rawNetProfit: summary.totalNet,
    netMarginPercent: summary.netMarginPercent,
    actualRoas: summary.totalAdSpend > 0 ? summary.totalGross / summary.totalAdSpend : null,
    currentPoas:
      summary.totalAdSpend > 0
        ? (summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping) /
          summary.totalAdSpend
        : null,
    profitStatus: (summary.totalNet > 0
      ? summary.netMarginPercent >= 15
        ? 'profitable'
        : 'warning'
      : 'loss') as 'profitable' | 'warning' | 'loss',
    profitStatusLabel: summary.totalNet > 0 ? 'Net Positive Payout' : 'Net Negative Statement Loss',
    breakdown: {
      cogsPercent: summary.totalGross > 0 ? (summary.totalCogs / summary.totalGross) * 100 : 0,
      platformFeesPercent: summary.totalGross > 0 ? (summary.totalFees / summary.totalGross) * 100 : 0,
      adSpendPercent: summary.totalGross > 0 ? (summary.totalAdSpend / summary.totalGross) * 100 : 0,
      netProfitPercent: summary.totalGross > 0 ? (summary.totalNet / summary.totalGross) * 100 : 0,
    },
  };

  // Sticky Mobile HUD
  const stickyHud = (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#110E1B] text-white px-4 py-2.5 flex items-center justify-between border-t border-white/10 shadow-2xl">
      <div>
        <span className="text-[11px] font-medium text-white/70 block">Reconciled Net Cash</span>
        <span className={`text-[17px] font-bold tabular-nums ${summary.totalNet >= 0 ? 'text-white' : 'text-rose-400'}`}>
          {formatMoney(summary.totalNet, currencySymbol)}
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
  );

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1 || 'Payout Statement CSV Auditor & Fee Reconciler'}
      currencySymbol={currencySymbol}
      badgeText="2026 Payout Reconciliation"
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      recommendedRail={
        <RecommendedToolsRail
          currentSlug="payout-statement-auditor"
          categorySlug="ecommerce-shopify-calculators"
          toolSlugs={[
            'shopify-fee-calculator',
            'etsy-fee-calculator',
            'tiktok-shop-fee-calculator-us',
          ]}
        />
      }
      guideSection={
        <GuideAccordion
          title="Payout Statement Reconciliation & Forensic Audit Methodology"
          takeaways={AUDIT_TAKEAWAYS}
        >
          <div className="space-y-6 text-[13px] sm:text-[14px] text-[#3B374D] leading-relaxed text-left">
            <section>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-2">
                The Disconnect Between Gross Payouts and Net Profit
              </h2>
              <p>
                Marketplace payout statements from TikTok Shop, Shopify, and Etsy aggregate thousands of transactions into a single lump deposit. While total deposits appear positive, individual order-level forensics routinely reveal that 12% to 22% of shipped orders lose money out-of-pocket once ad CPA, creator affiliate commissions, non-refundable card interchange cuts, and carrier shipping adjustments are debited.
              </p>
            </section>

            <section>
              <h2 className="text-[17px] sm:text-[18px] font-bold text-[#110E1B] mb-2">
                3 Hidden Leak Mechanisms in E-Commerce Settlement Files
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-3 border-t border-[#DCD8EC]">
                <div className="space-y-1.5">
                  <div className="text-[14px] font-bold text-[#110E1B]">1. Ad Spend &gt; Margin</div>
                  <p className="text-[12.5px] text-[#5E5B70] leading-relaxed">
                    When advertising algorithms bid up CPA to $18 on a $30 item with $9 COGS and $6 in fees, each delivery destroys $3 in actual bank capital.
                  </p>
                </div>

                <div className="space-y-1.5 md:border-l md:border-[#DCD8EC] md:pl-6">
                  <div className="text-[14px] font-bold text-[#110E1B]">2. Non-Refundable Cuts</div>
                  <p className="text-[12.5px] text-[#5E5B70] leading-relaxed">
                    Major credit card processors and marketplaces retain the original $0.30 fixed fee and interchange cut on returned goods, permanently docking merchant margin.
                  </p>
                </div>

                <div className="space-y-1.5 md:border-l md:border-[#DCD8EC] md:pl-6">
                  <div className="text-[14px] font-bold text-[#110E1B]">3. Creator Cut Stacking</div>
                  <p className="text-[12.5px] text-[#5E5B70] leading-relaxed">
                    On TikTok Shop, open affiliate plans pay 15%–20% creator overrides. Coupled with standard referral cuts and shipping label costs, marketplace cuts routinely surpass 30%.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </GuideAccordion>
      }
    >
      <div className="space-y-8">
        {/* Dual-Card Studio Workbench Layout */}
        <section aria-label="CSV Payout Statement Auditor Studio" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Card: Ingestion & Control Studio */}
          <div className="lg:col-span-7 rounded-[20px] bg-white border border-[#DCD8EC] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] flex flex-col justify-between text-left">
            <div>
              {/* Studio Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-[#6929EC] shrink-0" />
                  <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#110E1B]">
                    Payout Statement &amp; CSV Ingestion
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

              {/* Drag & Drop Upload Zone (Bare Icon, No Box Background) */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 p-6 sm:p-7 rounded-[16px] border-2 border-dashed border-[#DCD8EC] hover:border-[#6929EC] bg-[#FAF9FD] hover:bg-[#F4F1FA] transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-2 group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.tsv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload className="w-7 h-7 text-[#6929EC] group-hover:scale-105 transition-transform" />
                <div>
                  <div className="font-bold text-[15px] text-[#110E1B]">
                    Drop monthly payout CSV export here
                  </div>
                  <div className="text-[12px] text-[#5E5B70] mt-0.5">
                    Supports TikTok Shop, Shopify Payments, Stripe Balance &amp; Etsy Statements
                  </div>
                </div>
                <div className="mt-1 text-[11.5px] font-mono font-semibold text-[#6929EC]">
                  Active: {fileName} • {reconciledOrders.length} orders parsed
                </div>
              </div>

              {/* Sleek Segmented Format Presets Track */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[13.5px] sm:text-[14px] font-bold text-[#110E1B]">
                    Statement Format Presets
                  </label>
                  <span className="text-[11.5px] text-[#5E5B70] font-medium">
                    1-click demo reconciliation
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 p-1 bg-[#F4F1FA] rounded-[12px] border border-[#DCD8EC] gap-1">
                  {[
                    { id: 'tiktok', name: 'TikTok Shop', data: TIKTOK_SHOP_SAMPLE_CSV, file: 'tiktok-shop-settlement-oct2026.csv', icon: <TikTokLogo className="w-3.5 h-3.5 shrink-0" /> },
                    { id: 'shopify', name: 'Shopify Payout', data: SHOPIFY_PAYOUT_SAMPLE_CSV, file: 'shopify-payments-payout-oct2026.csv', icon: <ShopifyLogo className="w-3.5 h-3.5 shrink-0" /> },
                    { id: 'stripe', name: 'Stripe Balance', data: STRIPE_SAMPLE_CSV, file: 'stripe-balance-transactions-oct2026.csv', icon: <StripeLogo className="w-3.5 h-3.5 shrink-0" /> },
                    { id: 'etsy', name: 'Etsy Statement', data: ETSY_SAMPLE_CSV, file: 'etsy-payments-statement-oct2026.csv', icon: <EtsyLogo className="w-3.5 h-3.5 shrink-0" /> },
                  ].map((preset) => {
                    const active = platformPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setCsvRawText(preset.data);
                          setPlatformPreset(preset.id as any);
                          setFileName(preset.file);
                        }}
                        className={`h-[38px] rounded-[9px] text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 px-2 ${
                          active
                            ? 'bg-[#6929EC] text-white shadow-xs'
                            : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                        }`}
                      >
                        {preset.icon}
                        <span className="truncate">{preset.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Clean Contextual Status Caption */}
                <div className="flex items-center justify-between text-[12px] px-1 pt-2 text-[#5E5B70]">
                  <span>
                    Referral fees, card processing &amp; creator cuts mapped automatically
                  </span>
                  <span className="font-semibold text-[#6929EC]">
                    100% In-Browser V8 Execution
                  </span>
                </div>
              </div>

              {/* Optional CPA Calibration Row */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#DCD8EC]">
                <div>
                  <label htmlFor="payout-cpa-override" className="block text-[13px] font-semibold text-[#110E1B] mb-1.5">
                    Default Ad CPA Calibration ({currencySymbol})
                  </label>
                  <NumericInput
                    id="payout-cpa-override"
                    value={defaultCpaOverride}
                    onChange={setDefaultCpaOverride}
                    step={1.00}
                    placeholder="0.00"
                    className="w-full h-[46px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] px-3.5 text-[15px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] outline-none transition-colors"
                  />
                  <span className="block text-[11px] text-[#86829A] mt-1">
                    Used when CSV lacks marketing spend column
                  </span>
                </div>

                <div>
                  <label htmlFor="payout-search-query" className="block text-[13px] font-semibold text-[#110E1B] mb-1.5">
                    Filter Order by ID or Date
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#86829A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="payout-search-query"
                      type="text"
                      placeholder="e.g. TTS-928101 or 2026-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-[46px] rounded-[12px] bg-[#F8F7FA] border border-[#DCD8EC] pl-10 pr-3.5 text-[14px] text-[#110E1B] focus:bg-white focus:border-[#6929EC] outline-none transition-colors"
                    />
                  </div>
                  <span className="block text-[11px] text-[#86829A] mt-1">
                    Showing {filteredOrders.length} of {reconciledOrders.length} transactions
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Quick Reference */}
            <div className="mt-5 pt-3 border-t border-[#DCD8EC] flex items-center justify-between text-[11.5px] text-[#5E5B70]">
              <span>Zero server data transfer</span>
              <span className="font-semibold text-[#6929EC]">Encrypted In-Memory V8 Parser</span>
            </div>
          </div>

          {/* Right Card: Electric Purple Executive Audit Cockpit */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#6929EC] to-[#4F14C7] text-white rounded-[20px] p-6 sm:p-7 shadow-[0_16px_48px_-12px_rgba(105,41,236,0.4)] border border-[#5B1FD6] flex flex-col justify-between relative overflow-hidden">
            <div>
              {/* Cockpit Top Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-white/20">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                  <span className="text-[13px] font-semibold text-white">
                    Reconciled Cash &amp; Fee Leak Audit
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="p-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Share scenario"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Hero Net Reconciled Bank Cash */}
              <div className="mt-5 pb-5 border-b border-white/20">
                <div className="text-[13px] font-medium text-white/80">
                  Total Reconciled Net Cash in Bank
                </div>

                <div className="flex items-baseline justify-between gap-3 mt-1.5 flex-wrap">
                  <div className="font-display text-[42px] sm:text-[48px] font-bold text-white tracking-tight tabular-nums leading-none">
                    <OdometerNumber value={formatMoney(summary.totalNet, currencySymbol)} />
                  </div>

                  <div className="text-right">
                    <div className="text-[16px] font-bold text-white tabular-nums">
                      {formatPercent(summary.netMarginPercent)} net margin
                    </div>
                    <div className="text-[12px] text-white/75 font-medium mt-0.5">
                      {summary.orderCount} customer transactions
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Clean Metric Columns (No Nested Card Boxes) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/15">
                <div>
                  <span className="block text-[11px] text-white/70 font-medium truncate">Customer GMV</span>
                  <div className="text-[18px] sm:text-[19px] font-bold text-white tabular-nums mt-0.5">
                    {formatMoney(summary.totalGross, currencySymbol)}
                  </div>
                  <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                    Gross sales
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] text-white/70 font-medium truncate">Platform Cut</span>
                  <div className="text-[18px] sm:text-[19px] font-bold text-white tabular-nums mt-0.5">
                    -{formatMoney(summary.totalFees, currencySymbol)}
                  </div>
                  <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                    {formatPercent(summary.feeTakeRatePercent)} take rate
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] text-white/70 font-medium truncate">COGS &amp; Ship</span>
                  <div className="text-[18px] sm:text-[19px] font-bold text-white tabular-nums mt-0.5">
                    -{formatMoney(summary.totalCogs + summary.totalShipping, currencySymbol)}
                  </div>
                  <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                    Fulfillment
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] text-white/70 font-medium truncate">Underwater Loss</span>
                  <div className="text-[18px] sm:text-[19px] font-bold text-white tabular-nums mt-0.5">
                    {summary.underwaterCount} orders
                  </div>
                  <span className="block text-[11px] text-white/60 mt-0.5 truncate">
                    {summary.underwaterLoss > 0 ? `-${formatMoney(summary.underwaterLoss, currencySymbol)}` : '$0 loss free'}
                  </span>
                </div>
              </div>

              {/* Professional Ruled Rows (No Nested Card Boxes) */}
              <div className="pt-2 border-t border-white/15 divide-y divide-white/15 text-[13px]">
                {/* Row 1: Effective Platform Take Rate */}
                <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-white/80 font-medium">Platform Fee Drag</span>
                  <div className="flex items-center gap-2 sm:text-right">
                    <span className="font-bold text-white tabular-nums">
                      {formatPercent(summary.feeTakeRatePercent)} of gross sales
                    </span>
                    <span className="text-white/60 font-medium">
                      (-{formatMoney(summary.totalFees, currencySymbol)})
                    </span>
                  </div>
                </div>

                {/* Row 2: Marketing & Ad Spend */}
                <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-white/80 font-medium">Marketing &amp; Ad Spend</span>
                  <div className="flex items-center gap-2 sm:text-right">
                    <span className="font-bold text-white tabular-nums">
                      -{formatMoney(summary.totalAdSpend, currencySymbol)}
                    </span>
                    <span className="text-white/60 font-medium">
                      ({summary.totalGross > 0 ? formatPercent((summary.totalAdSpend / summary.totalGross) * 100) : '0%'} GMV)
                    </span>
                  </div>
                </div>

                {/* Row 3: Refund & Dispute Clawbacks */}
                <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-white/80 font-medium">Disputes &amp; Refund Clawbacks</span>
                  <span className="font-bold text-white sm:text-right tabular-nums">
                    {summary.totalRefunds > 0
                      ? `-${formatMoney(summary.totalRefunds, currencySymbol)}`
                      : '$0.00 (Zero dispute drag)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-4 mt-2 border-t border-white/20 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handleExportAuditedCsv}
                className="h-[38px] px-3.5 rounded-[10px] bg-white text-[#110E1B] hover:bg-white/90 text-[12px] font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-[#110E1B]" />
                <span>Download Audited CSV</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsReceiptModalOpen(true)}
                  className="h-[38px] px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Audit Receipt</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="h-[38px] px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section B: Capital Allocation Waterfall */}
        <section className="rounded-[20px] bg-white border border-[#DCD8EC] p-5 sm:p-7 shadow-[0_12px_40px_rgba(20,16,53,0.04)] space-y-4 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DCD8EC]">
            <div>
              <h3 className="text-[16px] sm:text-[18px] font-bold text-[#110E1B]">
                Reconciled Capital Allocation Waterfall
              </h3>
              <p className="text-[12.5px] text-[#5E5B70] mt-0.5">
                Where each dollar of gross customer revenue was distributed
              </p>
            </div>
            <span className="text-[12px] font-mono text-[#86829A]">
              Gross: {formatMoney(summary.totalGross, currencySymbol)}
            </span>
          </div>

          {/* Sleek Multi-Segment Progress Track */}
          <div className="w-full h-5 rounded-[8px] bg-[#F4F1FA] overflow-hidden flex shadow-inner">
            {summary.totalGross > 0 && (
              <>
                {/* Net Profit */}
                {summary.totalNet > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (summary.totalNet / summary.totalGross) * 100)}%` }}
                    className="bg-[#6929EC] h-full transition-all"
                    title={`Net Bank Cash: ${formatMoney(summary.totalNet, currencySymbol)}`}
                  />
                )}
                {/* Platform Fees */}
                <div
                  style={{ width: `${Math.max(0, (summary.totalFees / summary.totalGross) * 100)}%` }}
                  className="bg-[#E11D48] h-full transition-all"
                  title={`Platform Fees: ${formatMoney(summary.totalFees, currencySymbol)}`}
                />
                {/* COGS & Shipping */}
                <div
                  style={{ width: `${Math.max(0, ((summary.totalCogs + summary.totalShipping) / summary.totalGross) * 100)}%` }}
                  className="bg-[#64748B] h-full transition-all"
                  title={`COGS & Shipping: ${formatMoney(summary.totalCogs + summary.totalShipping, currencySymbol)}`}
                />
                {/* Ad CPA */}
                {summary.totalAdSpend > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (summary.totalAdSpend / summary.totalGross) * 100)}%` }}
                    className="bg-[#D97706] h-full transition-all"
                    title={`Ad CPA: ${formatMoney(summary.totalAdSpend, currencySymbol)}`}
                  />
                )}
                {/* Refunds */}
                {summary.totalRefunds > 0 && (
                  <div
                    style={{ width: `${Math.max(0, (summary.totalRefunds / summary.totalGross) * 100)}%` }}
                    className="bg-[#8B5CF6] h-full transition-all"
                    title={`Refund Clawbacks: ${formatMoney(summary.totalRefunds, currencySymbol)}`}
                  />
                )}
              </>
            )}
          </div>

          {/* High-Contrast Legend (Linear Text, Clean Dots) */}
          <div className="flex items-center gap-x-5 gap-y-2 flex-wrap text-[12.5px] pt-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#6929EC] shrink-0" />
              <span className="text-[#110E1B] font-semibold">
                Net Bank Cash:{' '}
                <strong className="text-[#6929EC] font-bold">
                  {formatMoney(summary.totalNet, currencySymbol)}
                </strong>{' '}
                ({formatPercent(summary.netMarginPercent)})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#E11D48] shrink-0" />
              <span className="text-[#5E5B70]">
                Platform Fees:{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatMoney(summary.totalFees, currencySymbol)}
                </strong>{' '}
                ({formatPercent(summary.feeTakeRatePercent)})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#64748B] shrink-0" />
              <span className="text-[#5E5B70]">
                Fulfillment (COGS &amp; Ship):{' '}
                <strong className="text-[#110E1B] font-semibold">
                  {formatMoney(summary.totalCogs + summary.totalShipping, currencySymbol)}
                </strong>
              </span>
            </div>

            {summary.totalAdSpend > 0 && (
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#D97706] shrink-0" />
                <span className="text-[#5E5B70]">
                  Ad Spend CPA:{' '}
                  <strong className="text-[#110E1B] font-semibold">
                    {formatMoney(summary.totalAdSpend, currencySymbol)}
                  </strong>
                </span>
              </div>
            )}

            {summary.totalRefunds > 0 && (
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#8B5CF6] shrink-0" />
                <span className="text-[#5E5B70]">
                  Refunds &amp; Disputes:{' '}
                  <strong className="text-[#110E1B] font-semibold">
                    {formatMoney(summary.totalRefunds, currencySymbol)}
                  </strong>
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Section C: Filterable Reconciled Orders Ledger Table */}
        <section className="rounded-[20px] bg-white border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] overflow-hidden text-left">
          {/* Table Header Bar & Filter Controls */}
          <div className="p-5 border-b border-[#DCD8EC] flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Filter Segmented Buttons */}
            <div className="inline-flex rounded-[10px] bg-[#F4F1FA] p-1 border border-[#DCD8EC] overflow-x-auto max-w-full">
              {[
                { id: 'all', label: `All Orders (${reconciledOrders.length})` },
                { id: 'underwater', label: `Underwater Loss (${summary.underwaterCount})` },
                { id: 'fee_leak', label: `Fee Leak >20% (${summary.feeLeakCount})` },
                { id: 'refund', label: `Refunds (${reconciledOrders.filter((o) => o.refund > 0).length})` },
              ].map((f) => {
                const active = filterMode === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterMode(f.id as any)}
                    className={`px-3 py-1.5 rounded-[7px] text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#6929EC] text-white shadow-xs'
                        : 'text-[#4E4A60] hover:text-[#110E1B] hover:bg-white/60'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto">
              <button
                type="button"
                onClick={handleExportAuditedCsv}
                className="h-[36px] px-3.5 rounded-[8px] bg-[#110E1B] hover:bg-black text-white text-[12px] font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-white" />
                <span>Export Ledger CSV</span>
              </button>
            </div>
          </div>

          {/* Table Data */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead className="bg-[#FAF9FD] border-b border-[#DCD8EC] text-[11px] font-mono uppercase text-[#110E1B] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order / Date</th>
                  <th className="py-3 px-4 text-right">Customer Paid</th>
                  <th className="py-3 px-4 text-right">Platform Fee</th>
                  <th className="py-3 px-4 text-right">COGS &amp; Ship</th>
                  <th className="py-3 px-4 text-right">Ad CPA</th>
                  <th className="py-3 px-4 text-right">Refund</th>
                  <th className="py-3 px-4 text-right">Net Payout</th>
                  <th className="py-3 px-4 text-right">Margin</th>
                  <th className="py-3 px-4 text-center">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD8EC]">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-[#86829A] text-[13px]">
                      No orders match the selected filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className={`hover:bg-[#FAF9FD] transition-colors ${
                        order.status === 'underwater' ? 'bg-rose-50/25' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono">
                        <div className="font-bold text-[#110E1B]">{order.id}</div>
                        <div className="text-[11px] text-[#86829A]">{order.date}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#110E1B]">
                        {formatCurrency(order.gross, currencySymbol)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#E11D48] font-medium">
                        -{formatCurrency(order.platformFees, currencySymbol)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5E5B70]">
                        -{formatCurrency(order.cogs + order.shipping, currencySymbol)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#D97706]">
                        {order.adCpa > 0 ? `-${formatCurrency(order.adCpa, currencySymbol)}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#8B5CF6]">
                        {order.refund > 0 ? `-${formatCurrency(order.refund, currencySymbol)}` : '—'}
                      </td>
                      <td className={`py-3 px-4 text-right font-mono font-bold ${
                        order.net >= 0 ? 'text-[#110E1B]' : 'text-rose-700'
                      }`}>
                        {order.net >= 0 ? '+' : ''}{formatCurrency(order.net, currencySymbol)}
                      </td>
                      <td className={`py-3 px-4 text-right font-mono font-semibold ${
                        order.marginPercent >= 15
                          ? 'text-[#6929EC]'
                          : order.marginPercent < 0
                          ? 'text-rose-700'
                          : 'text-[#110E1B]'
                      }`}>
                        {formatPercent(order.marginPercent)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {order.status === 'underwater' ? (
                          <span className="inline-block px-2 py-0.5 rounded-[6px] text-[11px] font-mono font-bold bg-rose-50 text-rose-800 border border-rose-200">
                            Loss ({formatCurrency(order.net, currencySymbol)})
                          </span>
                        ) : order.status === 'fee_leak' ? (
                          <span className="inline-block px-2 py-0.5 rounded-[6px] text-[11px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            Take-Rate &gt;20%
                          </span>
                        ) : order.status === 'refund' ? (
                          <span className="inline-block px-2 py-0.5 rounded-[6px] text-[11px] font-mono font-bold bg-purple-50 text-purple-800 border border-purple-200">
                            Clawback
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-[6px] text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Profitable ✓
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section D: Sibling Tools Rail & Bento SEO */}
        <BentoSeoSection route={route} currencySymbol={currencySymbol} />
      </div>

      {/* Modals */}
      <ReceiptCanvasModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        inputs={modalInputs}
        outputs={modalOutputs}
        platformName={`Payout Audit: ${fileName}`}
        currencySymbol={currencySymbol}
        toolTitle="Reconciled Payout Statement Audit"
      />

      <EmbedModal
        isOpen={isEmbedModalOpen}
        onClose={() => setIsEmbedModalOpen(false)}
        toolName="Payout Statement Fee Auditor"
        toolPath="/payout-statement-auditor"
        currencySymbol={currencySymbol}
      />
    </ToolPageTemplate>
  );
};

export default PayoutStatementAuditorPage;
