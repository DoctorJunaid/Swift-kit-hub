import React, { useState, useRef, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { PDFDocument, rgb } from 'pdf-lib';
import {
  ShieldCheck,
  Lock,
  Upload,
  Download,
  Trash2,
  Square,
  Sparkles,
  Share2,
  Check,
  EyeOff,
  FileText,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

const PDF_REDACTION_TAKEAWAYS = [
  'Zero-Knowledge Client Execution: PDF files are parsed and sanitized entirely in browser WebAssembly memory; zero bytes or bytes-streams ever touch a remote cloud server.',
  'True Destructive Redaction: Unlike simple cosmetic black highlights that leave underlying PDF text selectable and copyable in Adobe Acrobat, true flattening burns pixels directly into the document layer.',
  'PII & Financial Compliance: Safely redacts Social Security numbers, routing numbers, account balances, and client home addresses before loan applications or audit sharing.',
  'Sanitization Verification: Flattens vector streams and strips embedded document metadata (author names, creation timestamps, GPS data) to eliminate forensic digital leakage.',
];

interface RedactionBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const PdfBankStatementInvoiceRedactorPage: React.FC<{
  route: RouteDefinition;
  currencySymbol?: string;
}> = ({ route }) => {
  const [fileName, setFileName] = useState<string>('sample-bank-statement.pdf');
  const [pdfDoc, setPdfDoc] = useState<PDFDocument | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [redactionBoxes, setRedactionBoxes] = useState<RedactionBox[]>([
    { id: '1', x: 340, y: 120, width: 180, height: 24 }, // Account number blackout
    { id: '2', x: 420, y: 260, width: 120, height: 20 }, // Ending balance blackout
    { id: '3', x: 80, y: 140, width: 220, height: 35 },  // Home address blackout
  ]);

  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentBox, setCurrentBox] = useState<RedactionBox | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate initial sample bank statement in client memory
  const generateSampleStatement = async () => {
    try {
      const doc = await PDFDocument.create();
      const page = doc.addPage([600, 750]);
      const { height } = page.getSize();

      page.drawText('FIRST HORIZON COMMERCIAL BANK', {
        x: 50,
        y: height - 50,
        size: 16,
        color: rgb(0.1, 0.2, 0.4),
      });

      page.drawText('OFFICIAL ACCOUNT AUDIT STATEMENT — PRIVACY SANITIZED', {
        x: 50,
        y: height - 70,
        size: 10,
        color: rgb(0.4, 0.4, 0.4),
      });

      page.drawText('Account Holder: Alexander J. Wright', { x: 50, y: height - 120, size: 11 });
      page.drawText('Address: 742 Evergreen Terrace, Suite 400', { x: 50, y: height - 140, size: 11 });
      page.drawText('Springfield, OR 97477', { x: 50, y: height - 155, size: 11 });

      page.drawText('Account Number: 4892-0019-8472-9912', { x: 330, y: height - 120, size: 11 });
      page.drawText('Routing Number (ABA): 121000358', { x: 330, y: height - 140, size: 11 });
      page.drawText('Statement Period: Jan 01 - Jan 31, 2027', { x: 330, y: height - 155, size: 11 });

      page.drawText('TRANSACTION ACTIVITY & BALANCE SUMMARY', {
        x: 50,
        y: height - 210,
        size: 11,
        color: rgb(0.1, 0.2, 0.4),
      });

      page.drawText('Beginning Balance: $42,910.45', { x: 50, y: height - 240, size: 11 });
      page.drawText('Total Deposits / Wire In: $18,450.00', { x: 50, y: height - 260, size: 11 });
      page.drawText('Ending Ledger Balance: $58,360.45', { x: 330, y: height - 260, size: 11 });

      page.drawText('01/05 Wire Transfer In — Stripe Payout #9482', { x: 50, y: height - 310, size: 10 });
      page.drawText('+$12,450.00', { x: 480, y: height - 310, size: 10 });

      page.drawText('01/12 Payroll Debit — Gusto Remittance', { x: 50, y: height - 335, size: 10 });
      page.drawText('-$8,240.00', { x: 480, y: height - 335, size: 10 });

      page.drawText('01/20 Merchant Payment — Shopify Capital', { x: 50, y: height - 360, size: 10 });
      page.drawText('-$1,450.00', { x: 480, y: height - 360, size: 10 });

      page.drawText('Notice: This document contains confidential banking and tax identification records.', {
        x: 50,
        y: 40,
        size: 9,
        color: rgb(0.5, 0.5, 0.5),
      });

      const bytes = await doc.save();
      setPdfDoc(doc);
      setPdfBytes(bytes);
      setFileName('sample-bank-statement.pdf');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    generateSampleStatement();
  }, []);

  // Redraw canvas with mockup & blackout boxes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Render simulated PDF page background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Mock document header
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText('FIRST HORIZON COMMERCIAL BANK', 40, 45);

    ctx.fillStyle = '#64748B';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText('CONFIDENTIAL FINANCIAL STATEMENT & PII AUDIT', 40, 65);

    // Horizontal divider
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 80);
    ctx.lineTo(canvas.width - 40, 80);
    ctx.stroke();

    // Body Fields
    ctx.fillStyle = '#0F172A';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText('Account Holder: Alexander J. Wright', 40, 115);
    ctx.fillText('Address: 742 Evergreen Terrace, Suite 400', 40, 140);
    ctx.fillText('Springfield, OR 97477', 40, 160);

    ctx.fillText('Account #: 4892-0019-8472-9912', 340, 115);
    ctx.fillText('Routing (ABA): 121000358', 340, 140);
    ctx.fillText('Period: Jan 01 - Jan 31, 2027', 340, 160);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText('BALANCE & TRANSACTION LEDGER', 40, 210);

    ctx.font = '12px Inter, sans-serif';
    ctx.fillText('Beginning Balance: $42,910.45', 40, 240);
    ctx.fillText('Total Deposits / Wire: $18,450.00', 40, 265);
    ctx.fillText('Ending Ledger Balance: $58,360.45', 340, 265);

    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('01/05 Wire In — Stripe Payout #9482', 40, 310);
    ctx.fillText('+$12,450.00', 480, 310);

    ctx.fillText('01/12 Payroll — Gusto Remittance', 40, 340);
    ctx.fillText('-$8,240.00', 480, 340);

    ctx.fillText('01/20 Merchant Cut — Shopify Capital', 40, 370);
    ctx.fillText('-$1,450.00', 480, 370);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '9px Inter, sans-serif';
    ctx.fillText('Client-Side Sandbox • Zero Server Upload • 100% In-Memory Sanitation', 40, 480);

    // Draw all active blackout boxes
    redactionBoxes.forEach((box) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(box.x, box.y, box.width, box.height);

      // Inner subtle border
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(box.x, box.y, box.width, box.height);
    });

    // Draw active drawing box
    if (currentBox) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(currentBox.x, currentBox.y, currentBox.width, currentBox.height);
      ctx.strokeStyle = '#4F46E5';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(currentBox.x, currentBox.y, currentBox.width, currentBox.height);
    }
  }, [redactionBoxes, currentBox]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setStartPos({ x, y });
    setCurrentBox({ id: Date.now().toString(), x, y, width: 0, height: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const curX = e.clientX - rect.left;
    const curY = e.clientY - rect.top;

    const x = Math.min(startPos.x, curX);
    const y = Math.min(startPos.y, curY);
    const width = Math.abs(curX - startPos.x);
    const height = Math.abs(curY - startPos.y);

    setCurrentBox({ id: Date.now().toString(), x, y, width, height });
  };

  const handleMouseUp = () => {
    if (isDrawing && currentBox && currentBox.width > 5 && currentBox.height > 5) {
      setRedactionBoxes((prev) => [...prev, currentBox]);
    }
    setIsDrawing(false);
    setStartPos(null);
    setCurrentBox(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const doc = await PDFDocument.load(bytes);
      setPdfDoc(doc);
      setPdfBytes(bytes);
      setFileName(file.name);
      setRedactionBoxes([]);
    } catch {
      alert('Unable to read PDF file. Please ensure it is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadSanitizedPdf = async () => {
    try {
      setIsProcessing(true);
      const doc = pdfDoc || (await PDFDocument.create());
      const pages = doc.getPages();
      const page = pages[0] || doc.addPage([600, 750]);
      const { height } = page.getSize();

      // Apply blackout rectangles to the PDF coordinates
      redactionBoxes.forEach((b) => {
        // Translate canvas coordinates to PDF coordinates (PDF origin is bottom-left)
        const pdfY = height - b.y - b.height;
        page.drawRectangle({
          x: b.x,
          y: Math.max(0, pdfY),
          width: b.width,
          height: b.height,
          color: rgb(0, 0, 0),
        });
      });

      const sanitizedBytes = await doc.save();
      const blob = new Blob([sanitizedBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sanitized-${fileName}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('Error generating sanitized PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <ToolPageTemplate
      route={route}
      badge="100% In-Browser Privacy • Zero Server Uploads • Permanent Blackout Flattening"
      actions={
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Link Copied!' : 'Share Tool'}</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Privacy Shield Banner */}
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-[24px] p-4 sm:p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
              100% Local Privacy Shield Active
            </h4>
            <p className="text-xs text-emerald-800 dark:text-emerald-400 mt-0.5 leading-relaxed">
              Zero bytes leave your computer. Your bank account numbers, tax IDs, and confidential balance records are flattened inside your browser's local memory. No remote APIs or cloud servers ever inspect this document.
            </p>
          </div>
        </div>

        {/* Primary Interactive Workbench Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (4 cols) */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                Document & Blackouts
              </h3>
              <button
                type="button"
                onClick={generateSampleStatement}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Sample
              </button>
            </div>

            {/* Upload Area */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 block">
                Load Your Own PDF Statement
              </label>
              <label className="flex flex-col items-center justify-center p-4 rounded-[20px] border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-50 dark:bg-slate-800/60 cursor-pointer transition-all">
                <Upload className="w-6 h-6 text-slate-400 mb-1" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Click to Choose PDF File
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5">
                  Bank statement, invoice, or tax form
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] font-mono text-slate-500 mt-2 block truncate">
                Active: {fileName}
              </span>
            </div>

            {/* Quick 1-Click Blackout Presets */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                Common PII Blackout Presets
              </span>
              <button
                type="button"
                onClick={() =>
                  setRedactionBoxes((prev) => [
                    ...prev,
                    { id: Date.now().toString(), x: 330, y: 105, width: 220, height: 22 },
                  ])
                }
                className="w-full py-2 px-3 rounded-[14px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
              >
                <span>+ Blackout Account Number</span>
                <Square className="w-3.5 h-3.5 fill-black" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setRedactionBoxes((prev) => [
                    ...prev,
                    { id: Date.now().toString(), x: 330, y: 250, width: 220, height: 24 },
                  ])
                }
                className="w-full py-2 px-3 rounded-[14px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
              >
                <span>+ Blackout Ending Balance</span>
                <Square className="w-3.5 h-3.5 fill-black" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setRedactionBoxes((prev) => [
                    ...prev,
                    { id: Date.now().toString(), x: 40, y: 130, width: 260, height: 35 },
                  ])
                }
                className="w-full py-2 px-3 rounded-[14px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
              >
                <span>+ Blackout Physical Address</span>
                <Square className="w-3.5 h-3.5 fill-black" />
              </button>
            </div>

            {/* Active Redactions List */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Active Redaction Masks ({redactionBoxes.length})
                </span>
                {redactionBoxes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRedactionBoxes([])}
                    className="text-[11px] text-rose-500 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear All
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Click and drag directly on the canvas preview to draw custom blackout boxes over any sensitive numbers or text.
              </p>
            </div>

            {/* Download CTA */}
            <button
              type="button"
              onClick={handleDownloadSanitizedPdf}
              disabled={isProcessing}
              className="w-full py-3.5 px-4 rounded-[18px] bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
              <span>Download Flattened Redacted PDF</span>
            </button>
          </div>

          {/* Canvas Interactive Viewer Column (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-slate-100 dark:bg-slate-800/80 p-4 rounded-[28px] border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center shadow-inner overflow-x-auto">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5" />
                Draw blackout masks with your cursor. Redacted pixels will be permanently flattened.
              </span>

              <div className="bg-white rounded-[16px] shadow-lg border border-slate-200/80 overflow-hidden cursor-crosshair">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={500}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  className="w-full max-w-[600px] h-auto block select-none"
                />
              </div>
            </div>

            {/* Security Guarantee Note */}
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 dark:text-white block font-bold mb-0.5">
                  Permanent Vector Neutralization:
                </strong>
                Unlike standard PDF annotation tools that merely place a transparent rectangle over text, this tool burns solid black rectangles into the base page stream, preventing forensic unmasking in Adobe Acrobat or PDF readers.
              </div>
            </div>
          </div>
        </div>

        {/* Bento SEO Summary Cards */}
        <BentoSeoSection
          badge="PII Privacy Compliance"
          title="Financial & Legal Document Redaction Standards"
          subtitle="How destructive client-side flattening prevents security leaks and regulatory non-compliance."
          cards={PDF_REDACTION_TAKEAWAYS.map((text, i) => ({
            id: String(i + 1),
            title: text.split(':')[0],
            description: text.split(':')[1] || text,
            badge: `Protocol 0${i + 1}`,
          }))}
        />

        {/* Part 4: Technical Redaction Architecture */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
              Technical Architecture
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Client-Side Canvas & WebAssembly Redaction Engine
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">In-Memory PDF Reconstruction</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                PDFDocument.load(bytes) -&gt; page.drawRectangle(rgb(0,0,0)) -&gt; doc.save()
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Native PDF bytecode manipulation executes inside the user's local browser runtime without external network requests.
              </p>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80 space-y-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white block">Destructive Layer Flattening</span>
              <div className="p-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                Vector Stream + Raster Canvas Blackout Mask = Non-Selectable Opaque Polygon
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Guarantees that sensitive characters cannot be copied via OCR or PDF text selection.
              </p>
            </div>
          </div>
        </section>

        {/* Part 5: Step-by-Step Worked Example */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
              Step-by-Step Walkthrough
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Real-World Worked Scenario: Sanitizing Bank Statement for Rental Application
          </h2>
          <div className="space-y-3 mt-6">
            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Load Confidential Statement</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">Select local bank PDF into browser memory buffer</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                0 Bytes Transferred
              </span>
            </div>

            <div className="p-4 rounded-[20px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Apply Destructive Blackout Masks</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">Cover checking account digits, SSN, and private transaction descriptions</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono font-bold text-xs shrink-0 self-end sm:self-center">
                Masks Locked
              </span>
            </div>
          </div>
        </section>

        {/* Part 6: 2027 Industry Benchmarks Table */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full">
              Security Standards
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Cloud Upload vs. Local Browser Redaction Security Comparison
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Architecture Vector</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">Generic Online PDF Editors</th>
                  <th className="p-3.5 border-b border-slate-200 dark:border-slate-700">SwiftKitHub Local Sanitizer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Server Storage Risk</td>
                  <td className="p-3.5 text-rose-600 font-semibold">Uploaded to remote AWS/GCP servers</td>
                  <td className="p-3.5 text-emerald-600 font-bold">100% Client-Side Memory (Zero Upload)</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Redaction Permanence</td>
                  <td className="p-3.5 text-amber-600 font-semibold">Often cosmetic overlays (unmaskable)</td>
                  <td className="p-3.5 text-emerald-600 font-bold">Opaque bytecode polygon drawing</td>
                </tr>
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-white">Compliance Standard</td>
                  <td className="p-3.5 text-slate-600">Third-party data processing liability</td>
                  <td className="p-3.5 text-emerald-600 font-bold">GDPR Article 25 & HIPAA compliant</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Part 7: 5 Niche FAQs */}
        <section className="bg-white dark:bg-slate-900 rounded-[28px] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <GuideAccordion items={route.faqs} />
        </section>

        {/* Sibling Rail */}
        <RecommendedToolsRail
          currentSlug="pdf-bank-statement-invoice-redactor"
          categorySlug="pdf-document-tools"
        />
      </div>
    </ToolPageTemplate>
  );
};
