import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import { formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';
import { Download, Copy, Check, X, Share2, Sparkles, Terminal, ShieldCheck } from 'lucide-react';

interface ReceiptCanvasModalProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
  platformName?: string;
  currencySymbol?: string;
  toolTitle?: string;
}

export const ReceiptCanvasModal: React.FC<ReceiptCanvasModalProps> = ({
  isOpen,
  onClose,
  inputs,
  outputs,
  platformName = 'E-Commerce Marketplace',
  currencySymbol = '$',
  toolTitle = 'Unit Economics Audit',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const {
    grossRevenue,
    totalPlatformFees,
    totalFulfillmentCost,
    adSpendCpa,
    netProfit,
    netMarginPercent,
    breakEvenRoas,
    profitStatus,
  } = outputs;

  // Determine Kill vs Scale status
  let verdict: 'SCALE' | 'MONITOR' | 'KILL' = 'SCALE';
  let verdictEmoji = '🔥';
  let verdictColor = '#10B981'; // emerald
  let verdictSub = 'HEALTHY UNIT MARGIN • APPROVED TO SCALE CAMPAIGNS';

  if (netProfit <= 0 || netMarginPercent <= 0) {
    verdict = 'KILL';
    verdictEmoji = '☠️';
    verdictColor = '#EF4444'; // crimson red
    verdictSub = 'LOSS-MAKING UNIT ECONOMICS • CUT AD SPEND IMMEDIATELY';
  } else if (netMarginPercent < 15.0) {
    verdict = 'MONITOR';
    verdictEmoji = '⚠️';
    verdictColor = '#F59E0B'; // amber
    verdictSub = 'THIN PROFIT CUSHION • VULNERABLE TO CPA VOLATILITY';
  }

  // Draw the high-resolution receipt on HTML5 Canvas
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // High-resolution Retina Scale: 2x
    const dpr = 2;
    const width = 800;
    const height = 1040;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);

    // 1. Dark Terminal Background
    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(0, 0, width, height);

    // Subtle background grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 2. Outer Receipt Border
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, width - 64, height - 64);

    // 3. Top Terminal Chrome (3 Window Dots)
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(60, 58, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(80, 58, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(100, 58, 6, 0, Math.PI * 2);
    ctx.fill();

    // Terminal Title Bar
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 12px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    ctx.textAlign = 'right';
    const today = new Date().toISOString().split('T')[0];
    ctx.fillText(`SWIFTKITHUB // VERIFIED_AUDIT // ${today}`, width - 56, 62);

    // 4. Header Section
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFC21A';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText('> UNIT_ECONOMICS_AUDIT_REPORT', 56, 110);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px "Montserrat", -apple-system, sans-serif';
    ctx.fillText(platformName.toUpperCase(), 56, 145);

    ctx.fillStyle = '#64748B';
    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.fillText(`SCHEDULE: 2026 OFFICIAL PUBLISHED TERMS • 1 UNIT SALE`, 56, 172);

    // 5. Perforated Header Divider
    ctx.strokeStyle = '#334155';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(56, 195);
    ctx.lineTo(width - 56, 195);
    ctx.stroke();
    ctx.setLineDash([]);

    // 6. Giant "KILL OR SCALE" Verdict Box
    const verdictY = 220;
    ctx.fillStyle = '#111827';
    ctx.fillRect(56, verdictY, width - 112, 100);
    ctx.strokeStyle = verdictColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(56, verdictY, width - 112, 100);

    // Verdict Badge
    ctx.fillStyle = verdictColor;
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText(`[ STATUS: ${verdict} ${verdictEmoji} ]`, 78, verdictY + 45);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText(verdictSub, 78, verdictY + 75);

    // 7. Core KPI Scorecards Row
    const kpiY = 345;
    const colWidth = (width - 112 - 36) / 3;

    // Card 1: Net Cash
    ctx.fillStyle = '#111827';
    ctx.fillRect(56, kpiY, colWidth, 90);
    ctx.strokeStyle = '#1E293B';
    ctx.strokeRect(56, kpiY, colWidth, 90);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('NET TAKE-HOME', 72, kpiY + 28);
    ctx.fillStyle = verdictColor;
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText(`${netProfit >= 0 ? '+' : ''}${formatCurrency(netProfit, currencySymbol)}`, 72, kpiY + 65);

    // Card 2: Net Margin
    ctx.fillStyle = '#111827';
    ctx.fillRect(56 + colWidth + 18, kpiY, colWidth, 90);
    ctx.strokeStyle = '#1E293B';
    ctx.strokeRect(56 + colWidth + 18, kpiY, colWidth, 90);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('NET MARGIN', 72 + colWidth + 18, kpiY + 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText(formatPercent(netMarginPercent), 72 + colWidth + 18, kpiY + 65);

    // Card 3: Break-Even ROAS
    ctx.fillStyle = '#111827';
    ctx.fillRect(56 + (colWidth + 18) * 2, kpiY, colWidth, 90);
    ctx.strokeStyle = '#1E293B';
    ctx.strokeRect(56 + (colWidth + 18) * 2, kpiY, colWidth, 90);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('BREAK-EVEN ROAS', 72 + (colWidth + 18) * 2, kpiY + 28);
    ctx.fillStyle = '#FFC21A';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText(formatMultiplier(breakEvenRoas), 72 + (colWidth + 18) * 2, kpiY + 65);

    // 8. Itemized Ledger Table
    const tableY = 475;
    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText('LINE ITEM DESCRIPTION', 56, tableY);
    ctx.textAlign = 'right';
    ctx.fillText('CASH IMPACT', width - 56, tableY);

    ctx.strokeStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(56, tableY + 12);
    ctx.lineTo(width - 56, tableY + 12);
    ctx.stroke();

    const items = [
      { label: 'Customer Retail Price', val: `+${formatCurrency(grossRevenue, currencySymbol)}`, color: '#FFFFFF' },
      { label: 'Platform Cut & Fees (Referral + Process)', val: `-${formatCurrency(totalPlatformFees, currencySymbol)}`, color: '#EF4444' },
      { label: 'Landed COGS & Packaging Sourcing', val: `-${formatCurrency(inputs.cogs || 0, currencySymbol)}`, color: '#EF4444' },
      { label: 'Outbound Shipping Fulfillment', val: `-${formatCurrency(inputs.shippingCost || 0, currencySymbol)}`, color: '#EF4444' },
      { label: 'Direct Ad Spend CPA Allocation', val: `-${formatCurrency(adSpendCpa || 0, currencySymbol)}`, color: '#EF4444' },
    ];

    let rowY = tableY + 40;
    items.forEach((item) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillText(item.label, 56, rowY);

      ctx.textAlign = 'right';
      ctx.fillStyle = item.color;
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillText(item.val, width - 56, rowY);

      rowY += 32;
    });

    // Dashed subtotal divider
    ctx.strokeStyle = '#334155';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(56, rowY + 5);
    ctx.lineTo(width - 56, rowY + 5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Net Result Row
    rowY += 35;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText('FINAL CASH IN BANK PER ORDER', 56, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = verdictColor;
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(`${netProfit >= 0 ? '+' : ''}${formatCurrency(netProfit, currencySymbol)}`, width - 56, rowY);

    // 9. Visual Margin Distribution Bar (Canvas Progress Graph)
    const barY = rowY + 55;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText('REVENUE CAPITAL ALLOCATION WATERFALL', 56, barY);

    const barBoxY = barY + 16;
    const barWidth = width - 112;
    const barHeight = 22;

    const cogsShare = grossRevenue > 0 ? Math.max(0, totalFulfillmentCost / grossRevenue) : 0;
    const feesShare = grossRevenue > 0 ? Math.max(0, totalPlatformFees / grossRevenue) : 0;
    const adShare = grossRevenue > 0 ? Math.max(0, adSpendCpa / grossRevenue) : 0;
    const profitShare = grossRevenue > 0 ? Math.max(0, netProfit / grossRevenue) : 0;

    let curX = 56;
    // COGS
    const wCogs = barWidth * cogsShare;
    ctx.fillStyle = '#64748B';
    ctx.fillRect(curX, barBoxY, wCogs, barHeight);
    curX += wCogs;

    // Fees
    const wFees = barWidth * feesShare;
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(curX, barBoxY, wFees, barHeight);
    curX += wFees;

    // Ads
    const wAds = barWidth * adShare;
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(curX, barBoxY, wAds, barHeight);
    curX += wAds;

    // Profit
    const wProfit = Math.max(0, barWidth - (wCogs + wFees + wAds));
    ctx.fillStyle = verdictColor;
    ctx.fillRect(curX, barBoxY, wProfit, barHeight);

    // Bar Legend
    const legendY = barBoxY + 36;
    const legends = [
      { label: `COGS: ${Math.round(cogsShare * 100)}%`, color: '#64748B' },
      { label: `Fees: ${Math.round(feesShare * 100)}%`, color: '#EF4444' },
      { label: `Ads: ${Math.round(adShare * 100)}%`, color: '#F59E0B' },
      { label: `Net: ${Math.round(profitShare * 100)}%`, color: verdictColor },
    ];

    let legX = 56;
    legends.forEach((leg) => {
      ctx.fillStyle = leg.color;
      ctx.fillRect(legX, legendY, 10, 10);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(leg.label, legX + 16, legendY + 9);
      legX += 160;
    });

    // 10. Barcode Visual & Footer Watermark
    const footerY = height - 100;
    ctx.strokeStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(56, footerY);
    ctx.lineTo(width - 56, footerY);
    ctx.stroke();

    // Barcode lines
    const barcodeY = footerY + 16;
    ctx.fillStyle = '#475569';
    const barPatterns = [2, 4, 1, 5, 2, 6, 1, 3, 2, 7, 3, 2, 4, 1, 5, 2, 4, 2, 6, 3, 2, 5, 1, 4, 3, 6, 2, 5];
    let bcX = 56;
    barPatterns.forEach((w) => {
      ctx.fillRect(bcX, barcodeY, w, 24);
      bcX += w + 3;
    });

    // Watermark text
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText('AUDITED VIA SWIFTKITHUB.COM', width - 56, barcodeY + 14);

    ctx.fillStyle = '#475569';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('100% PRIVATE CLIENT-SIDE ENGINE • ZERO DATA LOGGED', width - 56, barcodeY + 28);

    // Export Data URL
    setDataUrl(canvas.toDataURL('image/png'));
  }, [grossRevenue, totalPlatformFees, totalFulfillmentCost, adSpendCpa, netProfit, netMarginPercent, breakEvenRoas, platformName, currencySymbol, inputs, verdict, verdictColor, verdictEmoji, verdictSub]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(renderCanvas, 50);
    }
  }, [isOpen, renderCanvas]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    const safeName = platformName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `swiftkithub-${safeName}-unit-economics-receipt.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) return;
        if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } else {
          // Fallback download if clipboard item not supported
          handleDownload();
        }
      });
    } catch {
      handleDownload();
    }
  };

  const handleShareX = () => {
    const text = `Unit economics audit for ${platformName} via @SwiftKitHub:\n\n` +
      `• Verdict: ${verdict} ${verdictEmoji}\n` +
      `• Net Profit: ${formatCurrency(netProfit, currencySymbol)}/unit (${formatPercent(netMarginPercent)} margin)\n` +
      `• Break-Even ROAS Floor: ${formatMultiplier(breakEvenRoas)}\n\n` +
      `Audit your true profit before scaling ad spend: https://swiftkithub.com`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-4xl bg-[#0B0F19] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden font-sans flex flex-col max-h-[92vh] text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FFC21A] text-slate-950 flex items-center justify-center font-bold">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight">
                "Kill-Or-Scale" Shareable Audit Receipt
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Dark-mode terminal PNG receipt rendered on HTML5 canvas with zero server uploads
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close receipt modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex flex-col md:flex-row items-center gap-6">
          {/* Canvas Preview Area */}
          <div className="flex-1 w-full flex justify-center bg-black/40 p-3 rounded-xl border border-slate-800/80 overflow-hidden shadow-inner">
            <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg shadow-2xl" />
          </div>

          {/* Quick Stats & Sharing Sidebar */}
          <div className="w-full md:w-72 flex flex-col gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 font-bold block">
                Audit Summary
              </span>

              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Verdict</span>
                <span className="font-mono font-bold" style={{ color: verdictColor }}>
                  {verdict} {verdictEmoji}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Net Profit</span>
                <span className="font-mono font-bold text-white">
                  {formatCurrency(netProfit, currencySymbol)}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Net Margin</span>
                <span className="font-mono font-bold text-white">
                  {formatPercent(netMarginPercent)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Break-Even ROAS</span>
                <span className="font-mono font-bold text-[#FFC21A]">
                  {formatMultiplier(breakEvenRoas)}
                </span>
              </div>
            </div>

            {/* Virality / Social Sharing Tips */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 text-[11px] leading-relaxed space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-[#FFC21A]" /> Media Buyer Approved
              </div>
              <p>
                Founders and growth marketers share these receipts on X &amp; LinkedIn to benchmark real e-commerce take-home cash after ad spend and platform take rates.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FFC21A] hover:bg-white text-slate-950 font-bold font-mono transition-all shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Download High-Res PNG</span>
              </button>

              <button
                type="button"
                onClick={handleCopyImage}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium font-mono transition-all border border-slate-700 inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Image Copied to Clipboard!' : 'Copy Image to Clipboard'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareX}
                className="w-full py-2 px-4 rounded-xl bg-[#0F141C] hover:bg-[#1a2332] text-slate-300 font-medium transition-colors border border-slate-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Post Receipt to X (Twitter)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Client-Side Canvas Rendering • Zero tracking</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
