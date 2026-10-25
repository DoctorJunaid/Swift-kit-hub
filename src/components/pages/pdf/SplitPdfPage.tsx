import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../../config/routesData';
import { Breadcrumbs } from '../../common/Breadcrumbs';
import { CATEGORY_THEME } from '../../../lib/tools-registry';
import {
  FileUp,
  Settings2,
  Download,
  Trash2,
  FileText,
  AlertCircle,
  FileArchive,
  Check,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

interface SplitPdfPageProps {
  route: RouteDefinition;
}

type SplitMode = 'extract' | 'burst' | 'split';

export const SplitPdfPage: React.FC<SplitPdfPageProps> = ({ route }) => {

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);

  const [splitMode, setSplitMode] = useState<SplitMode>('extract');
  const [extractRanges, setExtractRanges] = useState<string>('');
  const [splitEveryN, setSplitEveryN] = useState<number>(2);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Use indigo/violet style matching standard design
  const focusRing = 'focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500';
  const buttonPrimary = 'bg-indigo-600 hover:bg-indigo-700 text-white';
  const buttonSecondary = 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--ink)] border border-[var(--line)]';

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please select a valid PDF file.');
      return;
    }

    try {
      setError(null);
      setSuccessMessage(null);
      setPdfFile(file);
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      setPdfBytes(bytes);

      const pdfDoc = await PDFDocument.load(bytes);
      setPageCount(pdfDoc.getPageCount());

      // Auto-set dummy range as an example
      setExtractRanges(`1-${Math.min(3, pdfDoc.getPageCount())}`);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load PDF. It might be corrupted or encrypted.');
      setPdfFile(null);
      setPdfBytes(null);
      setPageCount(0);
    }
  };

  const handleLoadSample = async () => {
    try {
      setIsProcessing(true);
      setError(null);
      setSuccessMessage(null);

      // Create a dummy PDF with pdf-lib since we don't have one hosted
      const pdfDoc = await PDFDocument.create();
      for (let i = 0; i < 5; i++) {
        const page = pdfDoc.addPage([600, 400]);
        page.drawText(`Sample Page ${i + 1}`, { x: 50, y: 350, size: 30 });
      }
      const pdfBytesData = await pdfDoc.save();
      const blob = new Blob([pdfBytesData as any], { type: 'application/pdf' });
      const file = new File([blob], 'sample.pdf', { type: 'application/pdf' });

      setPdfFile(file);
      setPdfBytes(pdfBytesData);
      setPageCount(5);
      setExtractRanges('1-3');
    } catch (err) {
      setError('Failed to create sample PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setPdfFile(null);
    setPdfBytes(null);
    setPageCount(0);
    setExtractRanges('');
    setSplitEveryN(2);
    setError(null);
    setSuccessMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Helper to parse "1-3, 5" into [0, 1, 2, 4] (0-indexed)
  const parseRanges = (rangeStr: string, maxPages: number): number[] => {
    const pages = new Set<number>();
    const parts = rangeStr.split(',').map(p => p.trim()).filter(Boolean);

    for (const part of parts) {
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        if (isNaN(start) || isNaN(end) || start < 1 || end > maxPages || start > end) {
          throw new Error(`Invalid range: ${part}`);
        }
        for (let i = start; i <= end; i++) {
          pages.add(i - 1);
        }
      } else {
        const p = Number(part);
        if (isNaN(p) || p < 1 || p > maxPages) {
          throw new Error(`Invalid page number: ${part}`);
        }
        pages.add(p - 1);
      }
    }

    return Array.from(pages).sort((a, b) => a - b);
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleProcess = async () => {
    if (!pdfBytes) return;

    try {
      setIsProcessing(true);
      setError(null);
      setSuccessMessage(null);

      const srcDoc = await PDFDocument.load(pdfBytes);
      const totalPages = srcDoc.getPageCount();

      if (splitMode === 'extract') {
        const pagesToExtract = parseRanges(extractRanges, totalPages);
        if (pagesToExtract.length === 0) throw new Error('No valid pages to extract.');

        const newDoc = await PDFDocument.create();
        const copiedPages = await newDoc.copyPages(srcDoc, pagesToExtract);
        copiedPages.forEach(p => newDoc.addPage(p));

        const outBytes = await newDoc.save();
        const blob = new Blob([outBytes as any], { type: 'application/pdf' });
        downloadBlob(blob, `extracted-${pdfFile?.name || 'document.pdf'}`);
        setSuccessMessage('Successfully extracted pages.');

      } else if (splitMode === 'burst') {
        const zip = new JSZip();
        for (let i = 0; i < totalPages; i++) {
          const newDoc = await PDFDocument.create();
          const [copiedPage] = await newDoc.copyPages(srcDoc, [i]);
          newDoc.addPage(copiedPage);
          const outBytes = await newDoc.save();
          zip.file(`page-${i + 1}.pdf`, outBytes);
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, `burst-${(pdfFile?.name || 'document').replace('.pdf', '')}.zip`);
        setSuccessMessage(`Successfully burst into ${totalPages} files.`);

      } else if (splitMode === 'split') {
        const zip = new JSZip();
        const step = Math.max(1, splitEveryN);
        let part = 1;

        for (let i = 0; i < totalPages; i += step) {
          const newDoc = await PDFDocument.create();
          const indices = [];
          for (let j = i; j < Math.min(i + step, totalPages); j++) {
            indices.push(j);
          }
          const copiedPages = await newDoc.copyPages(srcDoc, indices);
          copiedPages.forEach(p => newDoc.addPage(p));

          const outBytes = await newDoc.save();
          zip.file(`part-${part}.pdf`, outBytes);
          part++;
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(zipBlob, `split-${(pdfFile?.name || 'document').replace('.pdf', '')}.zip`);
        setSuccessMessage(`Successfully split into ${part - 1} files.`);
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const titleMain = route.h1.split(':')[0] || route.h1;
  const titleSub = route.h1.includes(':') ? route.h1.split(':')[1] : null;

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* Title & Breadcrumbs */}
      <div className="mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-[var(--line)] flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-1">
            <Breadcrumbs
              items={[
                { label: 'PDF & Document Tools', path: '/category/pdf-document-tools' },
                { label: route.targetKeyword || route.h1 }
              ]}
            />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-[var(--ink)] tracking-tight leading-tight">
            <span>{titleMain}</span>
            {titleSub && (
              <>
                <span className="sr-only">:</span>
                <span className="block text-xl sm:text-2xl text-[var(--ink-2)] mt-1 font-normal font-serif italic">
                  {titleSub.trim()}
                </span>
              </>
            )}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--ink-2)] max-w-3xl leading-relaxed">
            {route.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleLoadSample}
            className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all ${buttonSecondary}`}
          >
            Load Sample PDF
          </button>
          <button
            onClick={handleReset}
            className={`px-3 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${buttonSecondary}`}
            title="Reset tool"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

        {/* Left Column: Input / Settings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--line)]">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                <FileUp className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-[var(--ink)] uppercase tracking-wider font-mono">
                1. Upload PDF
              </h2>
            </div>

            {!pdfFile ? (
              <div
                className="border-2 border-dashed border-[var(--line)] hover:border-indigo-400/50 hover:bg-indigo-50/10 rounded-xl p-8 transition-colors text-center cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-12 h-12 rounded-full bg-[var(--surface-2)] group-hover:bg-indigo-500/10 flex items-center justify-center mx-auto mb-3 text-[var(--ink-3)] group-hover:text-indigo-600 transition-colors">
                  <FileUp className="w-6 h-6" />
                </div>
                <p className="text-[var(--ink)] font-medium mb-1">Click to upload PDF</p>
                <p className="text-xs text-[var(--ink-3)]">Max file size: 100MB • 100% Secure Client-Side</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="application/pdf"
                  className="hidden"
                />
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 bg-[var(--surface-2)] border border-[var(--line)] rounded-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-8 h-8 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--ink)] truncate">{pdfFile.name}</p>
                    <p className="text-xs text-[var(--ink-2)]">{pageCount} pages • {(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="p-2 text-[var(--ink-3)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {successMessage && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm flex items-start gap-2">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}
          </div>

          <div className={`bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 shadow-sm transition-opacity ${!pdfFile ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--line)]">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                <Settings2 className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-[var(--ink)] uppercase tracking-wider font-mono">
                2. Split Options
              </h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(['extract', 'split', 'burst'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setSplitMode(mode)}
                    className={`py-2 px-3 text-sm font-medium rounded-lg border transition-all ${
                      splitMode === mode
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300'
                        : 'border-[var(--line)] text-[var(--ink-2)] hover:border-indigo-300'
                    }`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>

              <div className="p-4 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
                {splitMode === 'extract' && (
                  <div>
                    <label className="block text-sm font-medium text-[var(--ink)] mb-1">
                      Pages to Extract
                    </label>
                    <input
                      type="text"
                      value={extractRanges}
                      onChange={e => setExtractRanges(e.target.value)}
                      placeholder="e.g. 1-3, 5, 8-10"
                      className={`w-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] rounded-lg px-3 py-2 text-sm outline-none transition-shadow ${focusRing}`}
                    />
                    <p className="text-xs text-[var(--ink-3)] mt-2">
                      Creates a single new PDF containing only these pages.
                    </p>
                  </div>
                )}

                {splitMode === 'split' && (
                  <div>
                    <label className="block text-sm font-medium text-[var(--ink)] mb-1">
                      Split every N pages
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={pageCount || 999}
                      value={splitEveryN}
                      onChange={e => setSplitEveryN(Number(e.target.value) || 1)}
                      className={`w-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] rounded-lg px-3 py-2 text-sm outline-none transition-shadow ${focusRing}`}
                    />
                    <p className="text-xs text-[var(--ink-3)] mt-2">
                      Splits the document into multiple PDFs, each containing {splitEveryN} pages.
                    </p>
                  </div>
                )}

                {splitMode === 'burst' && (
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)] mb-1">Burst into Single Pages</p>
                    <p className="text-xs text-[var(--ink-3)]">
                      The document will be split into {pageCount || '?'} separate 1-page PDF files.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleProcess}
              disabled={!pdfFile || isProcessing}
              className={`mt-6 w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                !pdfFile || isProcessing
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg'
              }`}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                <>
                  {splitMode === 'extract' ? <Download className="w-5 h-5" /> : <FileArchive className="w-5 h-5" />}
                  {splitMode === 'extract' ? 'Extract PDF' : 'Download ZIP Bundle'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Educational / SEO Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[var(--surface-2)] rounded-2xl p-6 border border-[var(--line)]">
            <h3 className="text-lg font-bold text-[var(--ink)] mb-4">How it works</h3>
            <ul className="space-y-4">
              {[
                { title: '100% Private', desc: 'Files never leave your browser. Processing runs entirely on your device via WebAssembly.', icon: ShieldCheck },
                { title: 'Fast Execution', desc: 'No upload or download wait times. Instant PDF manipulation.', icon: RotateCcw },
                { title: 'ZIP Output', desc: 'When splitting into multiple parts, files are automatically bundled into a clean ZIP archive.', icon: FileArchive },
              ].map((item, i) => (
                <li key={i} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-white dark:bg-[#1A1A1A] border border-[var(--line)] flex items-center justify-center shrink-0">
                    <item.icon className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--ink)] text-sm">{item.title}</h4>
                    <p className="text-xs text-[var(--ink-2)] mt-0.5">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {route.faqs && route.faqs.length > 0 && (
             <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-5 sm:p-6">
              <h3 className="text-lg font-bold text-[var(--ink)] mb-4">FAQ</h3>
              <div className="space-y-4">
                {route.faqs.map((faq, i) => (
                  <details key={i} className="group">
                    <summary className="font-semibold text-sm text-[var(--ink)] cursor-pointer list-none flex justify-between items-center pr-2">
                      {faq.question}
                      <span className="text-[var(--ink-3)] group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="text-sm text-[var(--ink-2)] mt-2 pr-4">{faq.answer}</p>
                  </details>
                ))}
              </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
