import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const MERGE_SPLIT_PDF_TAKEAWAYS = [
  'Zero-Latency Client-Side Assembly: Merge multiple PDF documents or extract custom page intervals directly in browser memory.',
  'Air-Gapped Confidentiality: Sensitive legal contracts, invoices, and bank statements remain strictly private on your device.',
  'Lossless Catalog Rebinding: Reorganizes document catalogs and page tree dictionaries without rasterizing or degrading original vector text.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  FileText,
  Trash2,
  MoveUp,
  MoveDown,
  Layers,
  Split,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  FileCheck,
  Sparkles
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

interface MergeSplitPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface PdfFileInfo {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
}

export const MergeSplitPdfPage: React.FC<MergeSplitPdfPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [mode, setMode] = useState<'merge' | 'split'>('merge');
  const [files, setFiles] = useState<PdfFileInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [splitRange, setSplitRange] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    setError(null);
    setStatusMessage(null);

    const pdfList: PdfFileInfo[] = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        continue;
      }

      try {
        const buffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
        const pageCount = pdf.getPageCount();

        pdfList.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          size: file.size,
          pageCount
        });
      } catch (err) {
        console.error('Failed to parse PDF:', err);
        setError(`Could not read "${file.name}". It may be password-protected or corrupted.`);
      }
    }

    if (pdfList.length === 0) {
      if (!error) setError('Please select valid, unencrypted PDF documents.');
      return;
    }

    if (mode === 'split') {
      // Split mode operates on a single file
      setFiles([pdfList[0]]);
    } else {
      setFiles(prev => [...prev, ...pdfList]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    setError(null);
    setStatusMessage(null);
  };

  const moveFile = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === files.length - 1)
    ) return;

    const newFiles = [...files];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
    setFiles(newFiles);
  };

  const handleModeSwitch = (newMode: 'merge' | 'split') => {
    setMode(newMode);
    setFiles([]);
    setError(null);
    setStatusMessage(null);
  };

  const handleReset = () => {
    setFiles([]);
    setError(null);
    setStatusMessage(null);
    setSplitRange('all');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const processMerge = async () => {
    if (files.length < 2) {
      setError('Please upload at least 2 PDF documents to merge.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Merging documents locally in your browser...');

    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdfFile of files) {
        const fileBuffer = await pdfFile.file.arrayBuffer();
        const pdf = await PDFDocument.load(fileBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach(page => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `merged-document-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 60000);

      setStatusMessage(`Successfully merged ${files.length} documents into one PDF.`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to merge PDFs. One of the documents may be password protected.');
    } finally {
      setIsProcessing(false);
    }
  };

  const parsePageRange = (rangeStr: string, totalPages: number): number[] => {
    if (rangeStr.trim().toLowerCase() === 'all' || !rangeStr.trim()) {
      return Array.from({ length: totalPages }, (_, i) => i);
    }

    const indices = new Set<number>();
    const parts = rangeStr.split(',');

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [startStr, endStr] = trimmed.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          const min = Math.max(1, Math.min(start, end));
          const max = Math.min(totalPages, Math.max(start, end));
          for (let p = min; p <= max; p++) {
            indices.add(p - 1);
          }
        }
      } else {
        const p = parseInt(trimmed, 10);
        if (!isNaN(p) && p >= 1 && p <= totalPages) {
          indices.add(p - 1);
        }
      }
    }

    return Array.from(indices).sort((a, b) => a - b);
  };

  const processSplit = async () => {
    if (files.length !== 1) {
      setError('Please upload exactly 1 PDF document to split.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Splitting pages locally in browser memory...');

    try {
      const pdfFile = files[0];
      const fileBuffer = await pdfFile.file.arrayBuffer();
      const pdf = await PDFDocument.load(fileBuffer);
      const totalPages = pdf.getPageCount();

      if (totalPages <= 1) {
        setError('This PDF contains only 1 page and cannot be split.');
        setIsProcessing(false);
        return;
      }

      const targetIndices = parsePageRange(splitRange, totalPages);
      if (targetIndices.length === 0) {
        setError(`Invalid page range. Please enter numbers between 1 and ${totalPages}.`);
        setIsProcessing(false);
        return;
      }

      // If user selected only 1 single page, output single PDF directly
      if (targetIndices.length === 1) {
        const singlePagePdf = await PDFDocument.create();
        const [copiedPage] = await singlePagePdf.copyPages(pdf, targetIndices);
        singlePagePdf.addPage(copiedPage);
        const singlePageBytes = await singlePagePdf.save();

        const blob = new Blob([singlePageBytes as unknown as BlobPart], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pdfFile.name.replace(/\.pdf$/i, '')}-page-${targetIndices[0] + 1}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 60000);

        setStatusMessage(`Extracted page ${targetIndices[0] + 1} successfully.`);
        setIsProcessing(false);
        return;
      }

      // Bundle multiple extracted pages into a ZIP
      const zip = new JSZip();
      const baseName = pdfFile.name.replace(/\.pdf$/i, '');

      for (let i = 0; i < targetIndices.length; i++) {
        const pageIdx = targetIndices[i];
        const singlePagePdf = await PDFDocument.create();
        const [copiedPage] = await singlePagePdf.copyPages(pdf, [pageIdx]);
        singlePagePdf.addPage(copiedPage);
        const singlePageBytes = await singlePagePdf.save();

        zip.file(`${baseName}-page-${pageIdx + 1}.pdf`, singlePageBytes);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}-split-pages.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 60000);

      setStatusMessage(`Extracted ${targetIndices.length} pages into a ZIP archive.`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to split PDF. The document may be encrypted or corrupted.');
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPagesCount = files.reduce((acc, f) => acc + f.pageCount, 0);
  const totalSizeBytes = files.reduce((acc, f) => acc + f.size, 0);
  const formattedTotalSize =
    totalSizeBytes > 1048576
      ? `${(totalSizeBytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(totalSizeBytes / 1024).toFixed(1)} KB`;

  return (
    <>
      {/* Mobile Sticky HUD Bar */}
      <div
        className="md:hidden fixed left-0 right-0 z-40 bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--line)] px-4 py-2.5 transition-all duration-200"
        style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      >
        <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Mode</span>
              <span className="text-xs font-bold text-[var(--ink)] capitalize">
                {mode === 'merge' ? 'Merge PDFs' : 'Split PDF'}
              </span>
            </div>
            <div className="h-4 w-px bg-[var(--line)]" />
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Docs</span>
              <span className="text-xs font-bold text-amber-400">
                {files.length} ({totalPagesCount} pgs)
              </span>
            </div>
          </div>
          <button
            onClick={mode === 'merge' ? processMerge : processSplit}
            disabled={isProcessing || files.length === 0 || (mode === 'merge' && files.length < 2)}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            {isProcessing ? 'Working...' : mode === 'merge' ? 'Merge Now' : 'Split Now'}
          </button>
        </div>
      </div>

      <ToolPageTemplate
        route={route}
        mode={'unit' as any}
        onModeChange={() => {}}
        onReset={handleReset}
        onShare={() => {}}
        presetRow={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-2 p-1 bg-white rounded-xl border border-[var(--line)]">
              <button
                type="button"
                onClick={() => handleModeSwitch('merge')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'merge'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                <Layers className="w-4 h-4" />
                Merge PDFs
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('split')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'split'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                <Split className="w-4 h-4" />
                Split PDF
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>100% Client-Side • Zero Server Uploads</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-6">
            {/* Mode Description Banner */}
            <div className="p-4 rounded-2xl bg-white border border-[var(--line)] flex items-start gap-3">
              <FileCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-[var(--ink-2)] leading-relaxed">
                {mode === 'merge' ? (
                  <p>
                    <strong className="text-[var(--ink)]">Merge Mode:</strong> Upload 2 or more PDF documents. Arrange the order using the Up and Down controls, and click <strong>Merge &amp; Download</strong> to combine them into a single file without quality loss.
                  </p>
                ) : (
                  <p>
                    <strong className="text-[var(--ink)]">Split Mode:</strong> Upload a single PDF document. Extract all pages into an organized ZIP archive, or specify a custom page range (e.g. <code className="px-1.5 py-0.5 bg-white rounded border border-[var(--line)] text-amber-500">1-3, 5</code>).
                  </p>
                )}
              </div>
            </div>

            {/* Drag & Drop File Upload Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#FFC21A] hover:border-[#FFB300] hover:bg-[#FFFDF5] rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 bg-white group"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple={mode === 'merge'}
                accept="application/pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="w-14 h-14 bg-[#FFF4CF] text-[#B45309] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#FFC21A]/40 group-hover:scale-105 transition-transform">
                <UploadCloud className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-1">
                {mode === 'merge' ? 'Click or Drop PDF Files to Merge' : 'Click or Drop a PDF File to Split'}
              </h3>
              <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto">
                {mode === 'merge'
                  ? 'Select 2 or more PDF documents from your device. Reorder before combining.'
                  : 'Select a PDF document with multiple pages to extract pages.'}
              </p>
            </div>

            {/* Split Page Range Configuration (Split Mode Only) */}
            {mode === 'split' && files.length > 0 && (
              <div className="p-4 rounded-2xl bg-white border border-[var(--line)] space-y-3">
                <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                  Page Extraction Range
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={splitRange}
                    onChange={(e) => setSplitRange(e.target.value)}
                    placeholder="all or 1-3, 5"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-[var(--line)] text-[var(--ink)] text-xs focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setSplitRange('all')}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      splitRange === 'all'
                        ? 'bg-amber-500/20 text-amber-500 border-amber-500/30'
                        : 'bg-white text-[var(--ink-2)] border-[var(--line)] hover:text-[var(--ink)]'
                    }`}
                  >
                    All Pages
                  </button>
                </div>
                <p className="text-[11px] text-[var(--ink-3)]">
                  Use comma-separated numbers or hyphen ranges. Total document pages: <span className="text-[var(--ink)] font-bold">{files[0].pageCount}</span>.
                </p>
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Status Notification */}
            {statusMessage && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}

            {/* Uploaded Documents List */}
            {files.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink-2)] uppercase tracking-wider">
                    {mode === 'merge' ? `Files to Combine (${files.length})` : 'Selected Document'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles([])}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-2">
                  {files.map((f, i) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-3 p-3 bg-white border border-[var(--line)] rounded-xl hover:border-slate-400 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[var(--ink)] truncate">{f.name}</p>
                        <p className="text-[11px] text-[var(--ink-3)]">
                          {(f.size / 1024).toFixed(1)} KB • {f.pageCount} {f.pageCount === 1 ? 'page' : 'pages'}
                        </p>
                      </div>

                      {mode === 'merge' && (
                        <div className="flex items-center gap-1 border-r border-[var(--line)] pr-2">
                          <button
                            type="button"
                            onClick={() => moveFile(i, 'up')}
                            disabled={i === 0}
                            title="Move Up"
                            className="p-1 rounded text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-slate-100 disabled:opacity-20 disabled:hover:bg-transparent"
                          >
                            <MoveUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFile(i, 'down')}
                            disabled={i === files.length - 1}
                            title="Move Down"
                            className="p-1 rounded text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-slate-100 disabled:opacity-20 disabled:hover:bg-transparent"
                          >
                            <MoveDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removeFile(f.id)}
                        title="Remove Document"
                        className="p-1.5 text-[var(--ink-3)] hover:text-rose-400 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Action Button */}
            {files.length > 0 && (
              <button
                type="button"
                onClick={mode === 'merge' ? processMerge : processSplit}
                disabled={isProcessing || (mode === 'merge' && files.length < 2)}
                className="w-full h-12 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {isProcessing ? (
                  <span>Processing Document(s)...</span>
                ) : mode === 'merge' ? (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Merge {files.length} PDFs &amp; Download</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Split PDF &amp; Download ZIP</span>
                  </>
                )}
              </button>
            )}
          </div>
        }
        resultPanel={
          <div className="space-y-6">
            <h2 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              Document Metrics &amp; Audit
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <KpiTile
                label="Files Loaded"
                value={files.length.toString()}
                subtext={mode === 'merge' ? 'Min. 2 required' : '1 required'}
              />
              <KpiTile
                label="Total Pages"
                value={totalPagesCount.toString()}
                subtext="Cumulative count"
              />
              <KpiTile
                label="Total Size"
                value={formattedTotalSize}
                subtext="Local buffer size"
              />
              <KpiTile
                label="Engine Status"
                value={isProcessing ? 'Processing' : files.length > 0 ? 'Ready' : 'Awaiting File'}
                trend={files.length > 0 ? 'positive' : 'neutral'}
                subtext="pdf-lib client runtime"
              />
            </div>

            {/* Security Guarantee Box */}
            <div className="p-5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <ShieldCheck className="w-4 h-4" />
                Air-Gapped Client-Side Security
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Your PDF contracts, tax forms, and proprietary documents are processed strictly within your browser's WebAssembly sandbox. Files are never uploaded, cached, or transmitted to any remote cloud server.
              </p>
              <div className="flex items-center gap-3 pt-2 text-[11px] text-[var(--ink-3)] border-t border-[var(--line)]">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-amber-400" /> 0 KB Network Cost
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-amber-400" /> No File Limits
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-amber-400" /> Instant Export
                </span>
              </div>
            </div>
          </div>
        }
        analysisTabs={
          <div className="space-y-8">
            <GuideAccordion
              title="Browser-Based PDF Merging & Splitting Guide"
              takeaways={MERGE_SPLIT_PDF_TAKEAWAYS}
            >
              <div className="space-y-4 text-xs text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-sm font-bold text-[var(--ink)]">How Client-Side PDF Processing Works</h4>
                <p>
                  Traditional web PDF mergers upload your documents to backend servers (often running Ghostscript or Poppler) to generate combined files. This exposes sensitive personal, medical, or financial documents to third-party infrastructure.
                </p>
                <p>
                  SwiftKitHub executes all PDF stream parsing, cross-reference table indexing, and page tree merging entirely inside your device's memory using JavaScript and WebAssembly via <code className="px-1.5 py-0.5 bg-[var(--surface-2)] rounded text-amber-400">pdf-lib</code>.
                </p>
                <h4 className="text-sm font-bold text-[var(--ink)] pt-2">Best Practices for Merging Documents</h4>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>Preserve Page Orientation:</strong> Merging preserves individual page rotations, crop boxes, and embedded font subsets across differing source documents.</li>
                  <li><strong>Custom Page Ranges:</strong> When splitting large documents (e.g. 100+ pages), target specific page intervals like <code>1-10, 25-30</code> to avoid unnecessarily large archives.</li>
                  <li><strong>Encrypted Documents:</strong> Password-protected or DRM-locked PDFs must be unlocked before merging or splitting, as client-side tools respect standard security permissions.</li>
                </ul>
              </div>
            </GuideAccordion>

            <BentoSeoSection route={route} currencySymbol={currencySymbol} />
            <RecommendedToolsRail currentSlug={route.slug} />
          </div>
        }
        showModeToggle={false}
      />
    </>
  );
};
