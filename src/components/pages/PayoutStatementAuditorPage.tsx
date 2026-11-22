import React, { useState, useMemo, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';
import {
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  Check,
  Download,
  Filter,
  Search,
  Sparkles,
  RefreshCw,
  Terminal,
  Receipt,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { ReceiptCanvasModal } from '../calculator/ReceiptCanvasModal';
import { EmbedModal } from '../calculator/EmbedModal';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Breadcrumbs } from '../common/Breadcrumbs';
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

// Simple and robust client-side CSV parser supporting quotes and commas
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
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Parse CSV and Reconcile Orders in-browser
  const reconciledOrders = useMemo<ReconciledOrder[]>(() => {
    if (!csvRawText.trim()) return [];

    const { headers, rows } = parseCSV(csvRawText);
    if (headers.length === 0 || rows.length === 0) return [];

    // Helper to find column index matching keywords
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
      const orderId = (idIdx !== -1 && row[idIdx]) ? row[idIdx] : `ORD-${1000 + index}`;
      const orderDate = (dateIdx !== -1 && row[dateIdx]) ? row[dateIdx] : '2026-10-15';
      const gross = cleanNum(row[grossIdx]);

      // Combine platform fees
      let fee1 = cleanNum(row[refFeeIdx]);
      let fee2 = cleanNum(row[affiliateIdx]);
      const platformFees = Math.abs(fee1) + Math.abs(fee2);

      const shipping = cleanNum(row[shippingIdx]);
      const cogs = cleanNum(row[cogsIdx]);
      const adCpa = adCpaIdx !== -1 ? cleanNum(row[adCpaIdx]) : defaultCpaOverride;
      const refund = cleanNum(row[refundIdx]);

      // Reconciled Net Payout:
      // What hits merchant bank = gross - platformFees - shipping - cogs - adCpa - refund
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
    const headers = ['Order ID', 'Date', 'Gross', 'Platform Fees', 'Shipping', 'COGS', 'Ad CPA', 'Refund', 'Net Payout', 'Margin %', 'Status', 'Audit Notes'];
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

  // Build inputs & outputs for Receipt Canvas Modal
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
    breakEvenRoas: summary.totalGross > 0 && (summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping) > 0
      ? summary.totalGross / (summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping)
      : null,
    isProfitableBeforeAds: true,
    adSpendCpa: summary.totalAdSpend,
    netProfit: summary.totalNet,
    rawNetProfit: summary.totalNet,
    netMarginPercent: summary.netMarginPercent,
    actualRoas: summary.totalAdSpend > 0 ? summary.totalGross / summary.totalAdSpend : null,
    currentPoas: summary.totalAdSpend > 0 ? (summary.totalGross - summary.totalFees - summary.totalCogs - summary.totalShipping) / summary.totalAdSpend : null,
    profitStatus: (summary.totalNet > 0 ? (summary.netMarginPercent >= 15 ? 'profitable' : 'warning') : 'loss') as 'profitable' | 'warning' | 'loss',
    profitStatusLabel: summary.totalNet > 0 ? 'Net Positive Payout' : 'Net Negative Statement Loss',
    breakdown: {
      cogsPercent: summary.totalGross > 0 ? (summary.totalCogs / summary.totalGross) * 100 : 0,
      platformFeesPercent: summary.totalGross > 0 ? (summary.totalFees / summary.totalGross) * 100 : 0,
      adSpendPercent: summary.totalGross > 0 ? (summary.totalAdSpend / summary.totalGross) * 100 : 0,
      netProfitPercent: summary.totalGross > 0 ? (summary.totalNet / summary.totalGross) * 100 : 0,
    },
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 font-sans antialiased text-left text-[#110E1B]">
      <Breadcrumbs
        items={[
          { label: 'Seller Calculators', path: '/' },
          { label: 'CSV Payout Statement Auditor' },
        ]}
        className="text-[11px] mb-2 text-[#86829A]"
      />

      {/* Title & Trust Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#110E1B]/[0.08]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% Client-Side Engine • Zero Server Uploads</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-[#110E1B] tracking-tight">
            CSV Payout Statement Auditor &amp; Fee Reconciler
          </h1>
          <p className="text-sm sm:text-base text-[#5E5B70] font-normal mt-1 max-w-2xl leading-relaxed">
            Drag and drop your monthly payout export from TikTok Shop, Shopify, Stripe, or Etsy. Our in-browser V8 parser instantly audits fee take-rates and flags net-negative loss orders.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsReceiptModalOpen(true)}
            className="px-4 py-2 rounded-full bg-[#6929EC] hover:bg-[#5B1FD6] text-white font-mono text-xs font-medium transition-colors shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Audit Receipt PNG</span>
          </button>
          <button
            type="button"
            onClick={() => setIsEmbedModalOpen(true)}
            className="px-4 py-2 rounded-full bg-white hover:bg-[#F4F1FF] text-[#6929EC] font-mono text-xs font-medium border border-[#6929EC]/30 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Embed</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Upload Zone + One-Click Sample Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="lg:col-span-8 p-6 sm:p-8 rounded-[20px] border-2 border-dashed border-[#110E1B]/[0.15] hover:border-[#6929EC] bg-white hover:bg-[#F4F1FF]/30 transition-colors cursor-pointer flex flex-col items-center justify-center text-center gap-3 shadow-xs group"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-[14px] bg-[#F4F1FF] text-[#6929EC] group-hover:bg-[#6929EC] group-hover:text-white flex items-center justify-center transition-colors">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <div className="font-medium text-base text-[#110E1B]">
              Drag &amp; drop monthly payout CSV export here
            </div>
            <div className="text-xs text-[#86829A] mt-0.5">
              Supports TikTok Shop, Shopify Payments, Stripe Balance &amp; Etsy Statement exports
            </div>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-[#F7F5FC] text-[#5E5B70] border border-[#110E1B]/[0.08]">
              Active File: {fileName}
            </span>
          </div>
        </div>

        {/* 1-Click Test Drive Datasets */}
        <div className="lg:col-span-4 p-5 rounded-[20px] bg-white border border-[#110E1B]/[0.08] flex flex-col justify-between gap-3 text-left shadow-xs">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#86829A] block mb-1">
              Instant Demo Presets
            </span>
            <div className="text-xs text-[#5E5B70] leading-relaxed">
              Don't have your statement right now? Test our reconciliation engine with realistic marketplace sample statements:
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setCsvRawText(TIKTOK_SHOP_SAMPLE_CSV);
                setPlatformPreset('tiktok');
                setFileName('tiktok-shop-settlement-oct2026.csv');
              }}
              className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                platformPreset === 'tiktok'
                  ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                  : 'bg-white hover:bg-[#F7F5FC] text-[#110E1B] border-[#110E1B]/[0.08]'
              }`}
            >
              <div className="inline-flex items-center gap-2">
                <TikTokLogo className="w-4 h-4 shrink-0" />
                <span>TikTok Shop Settlement CSV</span>
              </div>
              <span className={`text-[10px] font-mono ${platformPreset === 'tiktok' ? 'text-white/80' : 'text-[#86829A]'}`}>8 Orders</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCsvRawText(SHOPIFY_PAYOUT_SAMPLE_CSV);
                setPlatformPreset('shopify');
                setFileName('shopify-payments-payout-oct2026.csv');
              }}
              className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                platformPreset === 'shopify'
                  ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                  : 'bg-white hover:bg-[#F7F5FC] text-[#110E1B] border-[#110E1B]/[0.08]'
              }`}
            >
              <div className="inline-flex items-center gap-2">
                <ShopifyLogo className="w-4 h-4 shrink-0" />
                <span>Shopify Monthly Payout Export</span>
              </div>
              <span className={`text-[10px] font-mono ${platformPreset === 'shopify' ? 'text-white/80' : 'text-[#86829A]'}`}>8 Orders</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCsvRawText(STRIPE_SAMPLE_CSV);
                setPlatformPreset('stripe');
                setFileName('stripe-balance-transactions-oct2026.csv');
              }}
              className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                platformPreset === 'stripe'
                  ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                  : 'bg-white hover:bg-[#F7F5FC] text-[#110E1B] border-[#110E1B]/[0.08]'
              }`}
            >
              <div className="inline-flex items-center gap-2">
                <StripeLogo className="w-4 h-4 shrink-0" />
                <span>Stripe Balance Transactions</span>
              </div>
              <span className={`text-[10px] font-mono ${platformPreset === 'stripe' ? 'text-white/80' : 'text-[#86829A]'}`}>8 Orders</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCsvRawText(ETSY_SAMPLE_CSV);
                setPlatformPreset('etsy');
                setFileName('etsy-payments-statement-oct2026.csv');
              }}
              className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                platformPreset === 'etsy'
                  ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                  : 'bg-white hover:bg-[#F7F5FC] text-[#110E1B] border-[#110E1B]/[0.08]'
              }`}
            >
              <div className="inline-flex items-center gap-2">
                <EtsyLogo className="w-4 h-4 shrink-0" />
                <span>Etsy Monthly Statement</span>
              </div>
              <span className={`text-[10px] font-mono ${platformPreset === 'etsy' ? 'text-white/80' : 'text-[#86829A]'}`}>8 Orders</span>
            </button>
          </div>
        </div>
      </div>

      {/* Reconciled Financial Scorecards (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total GMV */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
            1. Total Gross Sales
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {formatCurrency(summary.totalGross, currencySymbol)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {summary.orderCount} total customer transactions
          </div>
        </div>

        {/* Total Deductions & Take Rate */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
            2. Platform Cut &amp; Fees
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold text-rose-600 mt-1">
            -{formatCurrency(summary.totalFees, currencySymbol)}
          </div>
          <div className="text-xs text-rose-700/80 mt-1 font-medium">
            {formatPercent(summary.feeTakeRatePercent)} effective platform take rate
          </div>
        </div>

        {/* Net Reconciled Bank Cash */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
            3. Net Cash in Bank
          </div>
          <div className={`font-mono text-2xl sm:text-3xl font-bold mt-1 ${
            summary.totalNet > 0 ? 'text-emerald-600' : 'text-rose-600'
          }`}>
            {summary.totalNet >= 0 ? '+' : ''}{formatCurrency(summary.totalNet, currencySymbol)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {formatPercent(summary.netMarginPercent)} reconciled net profit margin
          </div>
        </div>

        {/* Underwater Orders Alert Card */}
        <div className={`p-5 rounded-2xl border shadow-xs ${
          summary.underwaterCount > 0
            ? 'bg-rose-50/80 border-rose-200 text-rose-950'
            : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
              4. Underwater Orders
            </span>
            {summary.underwaterCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            ) : (
              <Check className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold mt-1">
            {summary.underwaterCount} <span className="text-xs font-normal">Orders</span>
          </div>
          <div className="text-xs mt-1 font-semibold">
            {summary.underwaterCount > 0 ? (
              <span className="text-rose-700">Lost cash: -{formatCurrency(summary.underwaterLoss, currencySymbol)}</span>
            ) : (
              <span className="text-emerald-700">Zero underwater orders!</span>
            )}
          </div>
        </div>
      </div>

      {/* Visual Revenue Reconciliation Waterfall Bar */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
            Reconciled Capital Allocation Waterfall
          </span>
          <span className="text-xs text-slate-400">Where each dollar of gross customer revenue went</span>
        </div>

        <div className="w-full h-6 rounded-xl bg-slate-100 overflow-hidden flex shadow-inner">
          {summary.totalGross > 0 && (
            <>
              {/* Net Profit */}
              {summary.totalNet > 0 && (
                <div
                  style={{ width: `${Math.max(0, (summary.totalNet / summary.totalGross) * 100)}%` }}
                  className="bg-emerald-500 h-full transition-all"
                  title={`Net Cash Profit: ${formatCurrency(summary.totalNet, currencySymbol)}`}
                />
              )}
              {/* Platform Fees */}
              <div
                style={{ width: `${Math.max(0, (summary.totalFees / summary.totalGross) * 100)}%` }}
                className="bg-rose-500 h-full transition-all"
                title={`Platform Fees: ${formatCurrency(summary.totalFees, currencySymbol)}`}
              />
              {/* COGS & Shipping */}
              <div
                style={{ width: `${Math.max(0, ((summary.totalCogs + summary.totalShipping) / summary.totalGross) * 100)}%` }}
                className="bg-slate-500 h-full transition-all"
                title={`Fulfillment & COGS: ${formatCurrency(summary.totalCogs + summary.totalShipping, currencySymbol)}`}
              />
              {/* Ad CPA */}
              {summary.totalAdSpend > 0 && (
                <div
                  style={{ width: `${Math.max(0, (summary.totalAdSpend / summary.totalGross) * 100)}%` }}
                  className="bg-amber-500 h-full transition-all"
                  title={`Ad CPA: ${formatCurrency(summary.totalAdSpend, currencySymbol)}`}
                />
              )}
              {/* Refunds */}
              {summary.totalRefunds > 0 && (
                <div
                  style={{ width: `${Math.max(0, (summary.totalRefunds / summary.totalGross) * 100)}%` }}
                  className="bg-purple-500 h-full transition-all"
                  title={`Refunds & Returns: ${formatCurrency(summary.totalRefunds, currencySymbol)}`}
                />
              )}
            </>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 flex-wrap text-xs text-slate-600 pt-1">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span>Net Bank Cash: {formatCurrency(summary.totalNet, currencySymbol)} ({formatPercent(summary.netMarginPercent)})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500" />
            <span>Platform Fees: {formatCurrency(summary.totalFees, currencySymbol)} ({formatPercent(summary.feeTakeRatePercent)})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-slate-500" />
            <span>COGS &amp; Shipping: {formatCurrency(summary.totalCogs + summary.totalShipping, currencySymbol)}</span>
          </div>
          {summary.totalAdSpend > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span>Ad Spend CPA: {formatCurrency(summary.totalAdSpend, currencySymbol)}</span>
            </div>
          )}
          {summary.totalRefunds > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span>Refund Clawbacks: {formatCurrency(summary.totalRefunds, currencySymbol)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Filterable Reconciled Orders Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs space-y-4">
        {/* Table Controls Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Orders ({reconciledOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('underwater')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'underwater'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              Underwater Loss ({summary.underwaterCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('fee_leak')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'fee_leak'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
              }`}
            >
              Fee Leak &gt;20% ({summary.feeLeakCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('refund')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterMode === 'refund'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
              }`}
            >
              Refunds ({reconciledOrders.filter((o) => o.refund > 0).length})
            </button>
          </div>

          {/* Search & Export Actions */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-slate-900"
              />
            </div>
            <button
              type="button"
              onClick={handleExportAuditedCsv}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-[#FFC21A] text-xs font-mono font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table Rows */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-y border-slate-200 text-[11px] font-mono uppercase text-slate-500">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Order / Date</th>
                <th className="py-2.5 px-4 font-semibold text-right">Customer Paid</th>
                <th className="py-2.5 px-4 font-semibold text-right">Platform Fee</th>
                <th className="py-2.5 px-4 font-semibold text-right">COGS &amp; Ship</th>
                <th className="py-2.5 px-4 font-semibold text-right">Ad CPA</th>
                <th className="py-2.5 px-4 font-semibold text-right">Refund</th>
                <th className="py-2.5 px-4 font-semibold text-right">Net Payout</th>
                <th className="py-2.5 px-4 font-semibold text-right">Margin</th>
                <th className="py-2.5 px-4 font-semibold text-center">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No orders match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      order.status === 'underwater' ? 'bg-rose-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-slate-900">{order.id}</div>
                      <div className="text-[10px] text-slate-400">{order.date}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                      {formatCurrency(order.gross, currencySymbol)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-rose-600">
                      -{formatCurrency(order.platformFees, currencySymbol)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600">
                      -{formatCurrency(order.cogs + order.shipping, currencySymbol)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-amber-600">
                      {order.adCpa > 0 ? `-${formatCurrency(order.adCpa, currencySymbol)}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-purple-600">
                      {order.refund > 0 ? `-${formatCurrency(order.refund, currencySymbol)}` : '—'}
                    </td>
                    <td className={`py-3 px-4 text-right font-mono font-bold ${
                      order.net >= 0 ? 'text-emerald-600' : 'text-rose-600 font-extrabold'
                    }`}>
                      {order.net >= 0 ? '+' : ''}{formatCurrency(order.net, currencySymbol)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      {formatPercent(order.marginPercent)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {order.status === 'underwater' ? (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          UNDERWATER ☠️
                        </span>
                      ) : order.status === 'fee_leak' ? (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          FEE LEAK ⚠️
                        </span>
                      ) : order.status === 'refund' ? (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-100 text-purple-800 border border-purple-200">
                          REFUND CLAWBACK
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          HEALTHY ✓
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Educational Guide Section (FAQ & Audit Intelligence) */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 text-left space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            How Hidden Fee Leaks Drain E-Commerce Net Profit
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
            Marketplace statements from Shopify, TikTok Shop, and Etsy often report positive revenue while obscuring subtle cost combinations that cause individual orders to lose money.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-600">
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
            <h3 className="font-bold text-slate-900 text-sm">1. Ad CPA &gt; Contribution Margin</h3>
            <p className="leading-relaxed">
              When an ad platform optimizes for volume rather than margin, it often bids up CPA to $18 on a $30 item. After $6 in platform fees and $9 in product COGS, the merchant loses $3 cash on every delivery.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
            <h3 className="font-bold text-slate-900 text-sm">2. Non-Refundable Processing Cuts</h3>
            <p className="leading-relaxed">
              Major credit card processors and marketplaces no longer refund transaction fees when customers return items. You absorb the original $0.30 fixed fee and the card interchange fee out of pocket.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
            <h3 className="font-bold text-slate-900 text-sm">3. Creator Commission Overrides</h3>
            <p className="leading-relaxed">
              On TikTok Shop, open affiliate plans pay out 15%–20% on gross item price. When coupled with standard 8% referral fees and buyer coupon subsidies, the platform cut easily exceeds 30% of order value.
            </p>
          </div>
        </div>
      </div>

      <BentoSeoSection route={route} currencySymbol={currencySymbol} />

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
    </div>
  );
};
