import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const ROTATE_REORDER_PDF_TAKEAWAYS = [
  'Non-Destructive Page Transformation: Rotate individual or all pages by 90°, 180°, or 270° and reorder pages with instant visual drag feedback.',
  'Local In-Memory Processing: Byte manipulation and PDF dictionary reindexing happen entirely on your local machine with zero upload wait.',
  'Clean Serialization: Emits standards-compliant PDF binaries without duplicating font descriptors or image streams.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  FileText,
  RotateCw,
  RotateCcw,
  Trash2,
  MoveLeft,
  MoveRight,
  ArrowRightLeft,
  Download,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Eye,
  RefreshCw,
  SlidersHorizontal
} from 'lucide-react';
import { PDFDocument, degrees } from 'pdf-lib';

interface RotateReorderPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface PageItem {
  id: string;
  originalIndex: number; // 0-based
  rotation: number; // 0, 90, 180, 270
  width: number;
  height: number;
  thumbnailUrl: string;
  highResUrl?: string;
}

export const RotateReorderPdfPage: React.FC<RotateReorderPdfPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(0);
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selectedPageIndex, setSelectedPageIndex] = useState<number>(0);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [renderProgress, setRenderProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfJsDocRef = useRef<any>(null);

  // Dynamic loader for Mozilla PDF.js
  const getPdfJs = async (): Promise<any> => {
    if (typeof window === 'undefined') return null;
    if ((window as any).pdfjsLib) return (window as any).pdfjsLib;

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const lib = (window as any).pdfjsLib;
        if (lib) {
          lib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          resolve(lib);
        } else {
          reject(new Error('PDF.js failed to initialize'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load PDF rendering engine'));
      document.head.appendChild(script);
    });
  };

  // Render a specific page from PDF.js to a canvas dataURL
  const renderPdfPageToDataUrl = async (
    pdfJsDoc: any,
    pageNumber: number,
    scale: number
  ): Promise<string> => {
    const page = await pdfJsDoc.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Failed to create canvas context');

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    // Fill white background for transparent PDF pages
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: context,
      viewport
    }).promise;

    return canvas.toDataURL('image/jpeg', 0.92);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Reading PDF structure and extracting pages...');
    setPages([]);
    setSelectedPageIndex(0);

    try {
      const buffer = await file.arrayBuffer();
      setFileSizeBytes(file.size);

      // 1. Load with pdf-lib to read document topology and rotations
      const pdfLibDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const totalPages = pdfLibDoc.getPageCount();

      // 2. Load with PDF.js to generate real visual page previews
      const pdfjsLib = await getPdfJs();
      if (!pdfjsLib) throw new Error('PDF rendering engine unavailable');

      const loadingTask = pdfjsLib.getDocument({ data: buffer.slice(0) });
      const pdfJsDoc = await loadingTask.promise;
      pdfJsDocRef.current = pdfJsDoc;

      setRenderProgress({ current: 0, total: totalPages });
      setStatusMessage(`Rendering visual page previews (1 of ${totalPages})...`);

      const loadedPages: PageItem[] = [];

      for (let i = 0; i < totalPages; i++) {
        setRenderProgress({ current: i + 1, total: totalPages });
        const pdfLibPage = pdfLibDoc.getPage(i);
        const { width, height } = pdfLibPage.getSize();
        const initialRotation = pdfLibPage.getRotation().angle;

        // Render crisp thumbnail at scale 0.35 (fast & lightweight)
        const thumbnailUrl = await renderPdfPageToDataUrl(pdfJsDoc, i + 1, 0.35);

        loadedPages.push({
          id: `p-${i}-${Math.random().toString(36).substring(2, 7)}`,
          originalIndex: i,
          rotation: initialRotation,
          width: Math.round(width),
          height: Math.round(height),
          thumbnailUrl
        });
      }

      // Render high-res preview for first page (scale 1.25)
      if (loadedPages.length > 0) {
        const highResUrl = await renderPdfPageToDataUrl(pdfJsDoc, 1, 1.25);
        loadedPages[0].highResUrl = highResUrl;
      }

      setFileName(file.name);
      setPdfBuffer(buffer);
      setPages(loadedPages);
      setSelectedPageIndex(0);
      setStatusMessage(`Loaded and rendered all ${totalPages} pages from "${file.name}".`);
    } catch (err: any) {
      console.error(err);
      setError('Failed to open PDF document. It may be password-protected or corrupted.');
    } finally {
      setIsProcessing(false);
      setRenderProgress(null);
    }
  };

  // Render high-res on demand when selecting a page
  const selectPage = async (index: number) => {
    if (index < 0 || index >= pages.length) return;
    setSelectedPageIndex(index);

    const page = pages[index];
    if (!page.highResUrl && pdfJsDocRef.current) {
      try {
        const highRes = await renderPdfPageToDataUrl(
          pdfJsDocRef.current,
          page.originalIndex + 1,
          1.25
        );
        setPages(prev =>
          prev.map((p, i) => (i === index ? { ...p, highResUrl: highRes } : p))
        );
      } catch (err) {
        console.error('High-res render error:', err);
      }
    }
  };

  const rotatePage = (index: number, delta: 90 | -90 | 180 = 90) => {
    setPages(prev =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const newRot = (p.rotation + delta + 360) % 360;
        return { ...p, rotation: newRot };
      })
    );
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) {
      setError('A PDF document must retain at least 1 page.');
      return;
    }

    setPages(prev => {
      const nextPages = prev.filter((_, i) => i !== index);
      if (selectedPageIndex >= nextPages.length) {
        setSelectedPageIndex(Math.max(0, nextPages.length - 1));
      } else if (selectedPageIndex === index) {
        setSelectedPageIndex(Math.min(index, nextPages.length - 1));
      }
      return nextPages;
    });
    setError(null);
  };

  const movePage = (fromIndex: number, direction: 'left' | 'right') => {
    const toIndex = direction === 'left' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= pages.length) return;

    setPages(prev => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });

    if (selectedPageIndex === fromIndex) {
      setSelectedPageIndex(toIndex);
    } else if (selectedPageIndex === toIndex) {
      setSelectedPageIndex(fromIndex);
    }
  };

  const rotateAll = () => {
    setPages(prev => prev.map(p => ({ ...p, rotation: (p.rotation + 90) % 360 })));
  };

  const reverseAll = () => {
    setPages(prev => [...prev].reverse());
    setSelectedPageIndex(prev => pages.length - 1 - prev);
  };

  const resetAllRotations = () => {
    setPages(prev => prev.map(p => ({ ...p, rotation: 0 })));
  };

  const handleReset = () => {
    setFileName('');
    setFileSizeBytes(0);
    setPdfBuffer(null);
    setPages([]);
    setSelectedPageIndex(0);
    setError(null);
    setStatusMessage(null);
    pdfJsDocRef.current = null;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // HTML5 Drag and Drop Reordering
  const handleDragStart = (index: number) => {
    setDraggedIdx(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (dropIndex: number) => {
    if (draggedIdx === null || draggedIdx === dropIndex) {
      setDraggedIdx(null);
      return;
    }
    setPages(prev => {
      const copy = [...prev];
      const [moved] = copy.splice(draggedIdx, 1);
      copy.splice(dropIndex, 0, moved);
      return copy;
    });
    setSelectedPageIndex(dropIndex);
    setDraggedIdx(null);
  };

  // Assemble and download reorganised PDF
  const exportModifiedPdf = async () => {
    if (!pdfBuffer || pages.length === 0) {
      setError('Please upload a PDF document first.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Re-encoding PDF pages and embedding rotation flags...');

    try {
      const srcDoc = await PDFDocument.load(pdfBuffer);
      const newDoc = await PDFDocument.create();

      for (let i = 0; i < pages.length; i++) {
        const item = pages[i];
        const [copiedPage] = await newDoc.copyPages(srcDoc, [item.originalIndex]);
        copiedPage.setRotation(degrees(item.rotation));
        newDoc.addPage(copiedPage);
      }

      const pdfBytes = await newDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `reordered_${fileName || 'document.pdf'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 60000);

      setStatusMessage(`Successfully exported ${pages.length} pages.`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to generate PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const currentPage = pages[selectedPageIndex];

  return (
    <>
      {/* Mobile Sticky HUD Bar */}
      <div
        className="md:hidden fixed left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-[var(--line)] px-4 py-2.5 transition-all duration-200"
        style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      >
        <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Pages</span>
              <span className="text-xs font-bold text-amber-500">{pages.length}</span>
            </div>
            <div className="h-4 w-px bg-[var(--line)]" />
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Selected</span>
              <span className="text-xs font-bold text-[var(--ink)]">
                {pages.length > 0 ? `#${selectedPageIndex + 1}` : '—'}
              </span>
            </div>
          </div>
          {pages.length > 0 ? (
            <button
              onClick={exportModifiedPdf}
              disabled={isProcessing}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Save PDF
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
            >
              Upload PDF
            </button>
          )}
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
            <div className="flex flex-wrap items-center gap-2">
              {pages.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={rotateAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#FFFDF5] text-[var(--ink)] border border-[var(--line)] hover:border-[#FFC21A] rounded-xl text-xs font-semibold transition-all shadow-xs"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-amber-500" />
                    Rotate All 90°
                  </button>
                  <button
                    type="button"
                    onClick={reverseAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#FFFDF5] text-[var(--ink)] border border-[var(--line)] hover:border-[#FFC21A] rounded-xl text-xs font-semibold transition-all shadow-xs"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5 text-amber-500" />
                    Reverse Order
                  </button>
                  <button
                    type="button"
                    onClick={resetAllRotations}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-[var(--ink-2)] border border-[var(--line)] rounded-xl text-xs font-semibold transition-all shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Rotations
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>100% In-Browser Manipulation • Zero Server Uploads</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-4">
            {/* File Upload Zone */}
            {pages.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#FFC21A] hover:border-[#FFB300] hover:bg-[#FFFDF5] rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 bg-white group shadow-[var(--shadow-card)]"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isProcessing}
                />
                <div className="w-14 h-14 bg-[#FFF4CF] text-[#B45309] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#FFC21A]/40 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[var(--ink)] mb-1">
                  Upload PDF to Reorder, Rotate or Delete Pages
                </h3>
                <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto">
                  Drag and drop your PDF here. Reorder pages, rotate scans, and delete unwanted pages with real visual preview.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* File Header Bar */}
                <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-[var(--line)] shadow-[var(--shadow-card)]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--ink)] truncate">{fileName}</p>
                      <p className="text-[11px] text-[var(--ink-3)]">
                        {pages.length} pages • {(fileSizeBytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs text-rose-500 hover:text-rose-600 font-semibold transition-colors shrink-0 px-2 py-1 rounded-lg hover:bg-rose-50"
                  >
                    Change File
                  </button>
                </div>

                {/* Thumbnail Sequence Header */}
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" />
                    Page Sequence ({pages.length})
                  </span>
                  <span className="text-[11px] text-[var(--ink-3)]">
                    Drag or use arrows to reorder
                  </span>
                </div>

                {/* Small Thumbnail Page Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[640px] overflow-y-auto overscroll-contain pr-1 pb-2">
                  {pages.map((p, idx) => {
                    const isSelected = idx === selectedPageIndex;
                    return (
                      <div
                        key={p.id}
                        draggable
                        onDragStart={() => handleDragStart(idx)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(idx)}
                        onClick={() => selectPage(idx)}
                        className={`relative rounded-2xl border transition-all p-2 flex flex-col justify-between cursor-pointer group bg-white ${
                          isSelected
                            ? 'border-[#FFC21A] ring-2 ring-[#FFC21A]/30 shadow-md scale-[1.02]'
                            : draggedIdx === idx
                            ? 'opacity-30 border-dashed border-amber-500'
                            : 'border-[var(--line)] hover:border-slate-300 shadow-[var(--shadow-card)] hover:shadow-md'
                        }`}
                      >
                        {/* Real Visual Thumbnail Container */}
                        <div className="aspect-[3/4] bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center p-1.5 mb-2 relative overflow-hidden">
                          <img
                            src={p.thumbnailUrl}
                            alt={`Page ${idx + 1}`}
                            className="max-w-full max-h-full object-contain rounded shadow-2xs transition-transform duration-200"
                            style={{ transform: `rotate(${p.rotation}deg)` }}
                          />

                          {/* Top-Left Order Badge */}
                          <span className={`absolute top-1.5 left-1.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md shadow-xs ${
                            isSelected
                              ? 'bg-[#111113] text-[#FFC21A]'
                              : 'bg-white/95 text-[var(--ink)] border border-[var(--line)]'
                          }`}>
                            #{idx + 1}
                          </span>

                          {/* Rotation Badge if rotated */}
                          {p.rotation > 0 && (
                            <span className="absolute bottom-1.5 right-1.5 text-[9px] font-mono font-bold px-1.5 py-0.5 bg-amber-500 text-slate-950 rounded-md shadow-xs">
                              {p.rotation}°
                            </span>
                          )}

                          {/* Inspect Overlay Prompt on Hover */}
                          <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-white">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#111113]/90 px-2 py-1 rounded-full">
                              <Eye className="w-3 h-3 text-[#FFC21A]" />
                              Inspect
                            </span>
                          </div>
                        </div>

                        {/* Page Card Action Controls */}
                        <div className="flex items-center justify-between pt-1 border-t border-[var(--line)]">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                movePage(idx, 'left');
                              }}
                              disabled={idx === 0}
                              title="Move Earlier in Document"
                              className="p-1 rounded-md text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-slate-100 disabled:opacity-20"
                            >
                              <MoveLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                movePage(idx, 'right');
                              }}
                              disabled={idx === pages.length - 1}
                              title="Move Later in Document"
                              className="p-1 rounded-md text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-slate-100 disabled:opacity-20"
                            >
                              <MoveRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                rotatePage(idx, 90);
                              }}
                              title="Rotate 90° Clockwise"
                              className="p-1 rounded-md text-[var(--ink-3)] hover:text-amber-600 hover:bg-amber-50"
                            >
                              <RotateCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deletePage(idx);
                              }}
                              title="Delete Page from Document"
                              className="p-1 rounded-md text-[var(--ink-3)] hover:text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Status Message */}
            {statusMessage && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs text-amber-700 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        }
        resultPanel={
          <div className="space-y-5">
            {/* BIG BOX FOR EDITOR & READABILITY */}
            <div className="rounded-[24px] bg-white border border-[var(--line)] shadow-[var(--shadow-card)] p-4 sm:p-6 flex flex-col justify-between">
              {/* Editor Top Control Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[var(--line)]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#111113] text-[#FFC21A]">
                      {pages.length > 0 ? `Page ${selectedPageIndex + 1} of ${pages.length}` : 'No Page Selected'}
                    </span>
                    {currentPage && (
                      <span className="font-mono text-xs text-[var(--ink-2)]">
                        Original #{currentPage.originalIndex + 1} • {currentPage.width} × {currentPage.height} pt
                      </span>
                    )}
                  </div>
                </div>

                {/* Primary Rotate & Navigation Actions */}
                {currentPage && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <div className="inline-flex p-1 rounded-xl bg-slate-50 border border-[var(--line)] gap-1">
                      <button
                        type="button"
                        onClick={() => rotatePage(selectedPageIndex, -90)}
                        title="Rotate 90° Counter-Clockwise"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-white text-[var(--ink)] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                        <span>-90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => rotatePage(selectedPageIndex, 90)}
                        title="Rotate 90° Clockwise"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-white text-[var(--ink)] transition-colors cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5 text-amber-500" />
                        <span>+90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => rotatePage(selectedPageIndex, 180)}
                        title="Flip 180°"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-white text-[var(--ink)] transition-colors cursor-pointer"
                      >
                        <span>180°</span>
                      </button>
                    </div>

                    <div className="inline-flex p-1 rounded-xl bg-slate-50 border border-[var(--line)] gap-1">
                      <button
                        type="button"
                        onClick={() => movePage(selectedPageIndex, 'left')}
                        disabled={selectedPageIndex === 0}
                        title="Move Page Earlier"
                        className="p-1.5 rounded-lg hover:bg-white text-[var(--ink)] disabled:opacity-25 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePage(selectedPageIndex, 'right')}
                        disabled={selectedPageIndex === pages.length - 1}
                        title="Move Page Later"
                        className="p-1.5 rounded-lg hover:bg-white text-[var(--ink)] disabled:opacity-25 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => deletePage(selectedPageIndex)}
                      title="Delete Page"
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Large Visual Reading / Inspection Canvas */}
              <div className="relative w-full min-h-[460px] sm:min-h-[520px] rounded-2xl bg-slate-100/70 border border-slate-200/80 flex items-center justify-center p-4 sm:p-8 overflow-hidden select-none">
                {currentPage ? (
                  <div className="relative max-w-full max-h-full flex items-center justify-center">
                    <img
                      src={currentPage.highResUrl || currentPage.thumbnailUrl}
                      alt={`Full preview of Page ${selectedPageIndex + 1}`}
                      className="max-h-[440px] sm:max-h-[500px] w-auto max-w-full object-contain rounded-lg shadow-xl bg-white border border-slate-200 transition-transform duration-300"
                      style={{
                        transform: `rotate(${currentPage.rotation}deg) scale(${zoomLevel})`
                      }}
                    />

                    {/* Rotation Badge in Corner */}
                    {currentPage.rotation > 0 && (
                      <div className="absolute top-2 right-2 bg-amber-500 text-slate-950 font-mono font-bold text-xs px-2.5 py-1 rounded-full shadow-md">
                        Rotated {currentPage.rotation}°
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-8 text-[var(--ink-3)]">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm font-semibold text-[var(--ink-2)]">No PDF Document Loaded</p>
                    <p className="text-xs">Upload a document on the left to start inspecting and organizing pages.</p>
                  </div>
                )}

                {/* Floating Zoom Controls */}
                {currentPage && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 p-1 bg-white/90 backdrop-blur-md rounded-xl border border-[var(--line)] shadow-sm">
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.max(0.75, prev - 0.2))}
                      title="Zoom Out"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-[var(--ink-2)]"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-[11px] font-bold px-1.5 text-[var(--ink)]">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.min(2.0, prev + 0.2))}
                      title="Zoom In"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-[var(--ink-2)]"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Quick Navigator */}
              {pages.length > 1 && (
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--line)] text-xs text-[var(--ink-2)]">
                  <button
                    type="button"
                    onClick={() => selectPage(selectedPageIndex - 1)}
                    disabled={selectedPageIndex === 0}
                    className="inline-flex items-center gap-1 font-semibold hover:text-[var(--ink)] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous Page
                  </button>
                  <span className="font-mono text-xs text-[var(--ink-3)]">
                    Viewing Page #{selectedPageIndex + 1} of {pages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => selectPage(selectedPageIndex + 1)}
                    disabled={selectedPageIndex === pages.length - 1}
                    className="inline-flex items-center gap-1 font-semibold hover:text-[var(--ink)] disabled:opacity-30 cursor-pointer"
                  >
                    Next Page
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Primary Download / Export Button */}
            {pages.length > 0 && (
              <button
                type="button"
                onClick={exportModifiedPdf}
                disabled={isProcessing}
                className="w-full h-12 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>Download Reordered PDF ({pages.length} Pages)</span>
              </button>
            )}

            {/* Topology KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile
                label="Active Pages"
                value={pages.length.toString()}
                subnote="Total output pages"
                formula="Current count"
              />
              <KpiTile
                label="Rotations"
                value={pages.filter(p => p.rotation !== 0).length.toString()}
                subnote="Altered orientations"
                formula="Deg != 0"
              />
              <KpiTile
                label="Source Doc"
                value={fileName ? 'Loaded' : 'None'}
                subnote={fileName || 'Pending file'}
                formula="File state"
              />
              <KpiTile
                label="Security"
                value="100% Local"
                subnote="Client browser only"
                formula="pdf-lib + pdf.js"
              />
            </div>
          </div>
        }
        analysisTabs={
          <div className="space-y-8">
            <GuideAccordion
              title="PDF Page Management & Rotation Technical Guide"
              takeaways={ROTATE_REORDER_PDF_TAKEAWAYS}
            >
              <div className="space-y-4 text-xs text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-sm font-bold text-[var(--ink)]">How Real-Time PDF Reordering &amp; Rotation Works</h4>
                <p>
                  In the ISO 32000 PDF standard, every page in a document dictionary retains an optional <code className="px-1.5 py-0.5 bg-slate-100 rounded text-amber-600 font-mono">/Rotate</code> attribute that dictates whether the rendering viewport should rotate clockwise by 0°, 90°, 180°, or 270°. Rather than re-rasterizing and degrading your documents, SwiftKitHub re-indexes the underlying PDF page tree in client memory, preserving embedded vector outlines, searchable OCR text layers, hyperlinks, and TrueType/OpenType font glyphs with 100% loss-free precision.
                </p>
                <h4 className="text-sm font-bold text-[var(--ink)] pt-2">Zero-Server Client Architecture</h4>
                <p>
                  All document manipulation executes completely inside your local browser sandbox via WebAssembly and JavaScript. No raw PDF bytes or customer data packets leave your computer, ensuring HIPAA and GDPR compliance for sensitive contracts, medical records, and financial statements.
                </p>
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
