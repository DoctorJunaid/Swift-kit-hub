import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  FileText,
  RotateCw,
  Trash2,
  MoveLeft,
  MoveRight,
  ArrowRightLeft,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Layers,
  Sparkles
} from 'lucide-react';
import { PDFDocument, degrees } from 'pdf-lib';

interface RotateReorderPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface PageItem {
  id: string;
  originalIndex: number;
  rotation: number; // 0, 90, 180, 270
  width: number;
  height: number;
}

export const RotateReorderPdfPage: React.FC<RotateReorderPdfPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [fileName, setFileName] = useState<string>('');
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage(null);

    try {
      const buffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const count = pdf.getPageCount();

      const pageItems: PageItem[] = [];
      for (let i = 0; i < count; i++) {
        const page = pdf.getPage(i);
        const { width, height } = page.getSize();
        const currentRotation = page.getRotation().angle;
        pageItems.push({
          id: `page-${i}-${Math.random().toString(36).substring(2, 7)}`,
          originalIndex: i,
          rotation: currentRotation,
          width: Math.round(width),
          height: Math.round(height)
        });
      }

      setFileName(file.name);
      setPdfBuffer(buffer);
      setPages(pageItems);
      setStatusMessage(`Loaded ${count} pages from "${file.name}".`);
    } catch (err: any) {
      console.error(err);
      setError('Failed to open PDF. It may be password-protected or corrupted.');
    } finally {
      setIsProcessing(false);
    }
  };

  const rotatePage = (index: number) => {
    setPages(prev =>
      prev.map((p, i) => (i === index ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) {
      setError('A PDF document must retain at least 1 page.');
      return;
    }
    setPages(prev => prev.filter((_, i) => i !== index));
    setError(null);
  };

  const movePage = (fromIndex: number, direction: 'left' | 'right') => {
    const toIndex = direction === 'left' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= pages.length) return;

    const newPages = [...pages];
    const [moved] = newPages.splice(fromIndex, 1);
    newPages.splice(toIndex, 0, moved);
    setPages(newPages);
  };

  const rotateAll = () => {
    setPages(prev => prev.map(p => ({ ...p, rotation: (p.rotation + 90) % 360 })));
  };

  const reverseAll = () => {
    setPages(prev => [...prev].reverse());
  };

  const handleReset = () => {
    setFileName('');
    setPdfBuffer(null);
    setPages([]);
    setError(null);
    setStatusMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // HTML5 Drag and drop reordering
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
    const newPages = [...pages];
    const [moved] = newPages.splice(draggedIdx, 1);
    newPages.splice(dropIndex, 0, moved);
    setPages(newPages);
    setDraggedIdx(null);
  };

  const exportModifiedPdf = async () => {
    if (!pdfBuffer || pages.length === 0) {
      setError('Please upload a PDF document first.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Assembling customized PDF pages locally...');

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
      a.download = `reorganized_${fileName || 'document.pdf'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 60000);

      setStatusMessage(`Exported ${pages.length} pages successfully.`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to generate PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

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
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Pages</span>
              <span className="text-xs font-bold text-emerald-400">{pages.length}</span>
            </div>
            <div className="h-4 w-px bg-[var(--line)]" />
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Doc</span>
              <span className="text-xs font-bold text-[var(--ink)] truncate max-w-[100px] block">
                {fileName || 'None'}
              </span>
            </div>
          </div>
          {pages.length > 0 ? (
            <button
              onClick={exportModifiedPdf}
              disabled={isProcessing}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Save PDF
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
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
            <div className="flex items-center gap-2">
              {pages.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={rotateAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--surface-2)] hover:bg-slate-800 text-[var(--ink)] border border-[var(--line)] rounded-lg text-xs font-semibold transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
                    Rotate All 90°
                  </button>
                  <button
                    type="button"
                    onClick={reverseAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--surface-2)] hover:bg-slate-800 text-[var(--ink)] border border-[var(--line)] rounded-lg text-xs font-semibold transition-colors"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
                    Reverse Order
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% In-Browser Manipulation • Zero Telemetry</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-6">
            {/* File Upload Zone */}
            {pages.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[var(--line)] hover:border-emerald-500/60 hover:bg-emerald-500/5 rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 bg-[var(--surface)] group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isProcessing}
                />
                <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[var(--ink)] mb-1">
                  Upload PDF to Reorder, Rotate or Delete Pages
                </h3>
                <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto">
                  Drag and drop your PDF here. Reorder pages, rotate sideways scans, and remove unwanted pages with instant preview.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-[var(--surface)] rounded-xl border border-[var(--line)]">
                  <div className="flex items-center gap-2.5 truncate">
                    <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs font-bold text-[var(--ink)] truncate">{fileName}</span>
                    <span className="text-[11px] text-[var(--ink-3)] shrink-0">({pages.length} pages)</span>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition-colors shrink-0"
                  >
                    Change File
                  </button>
                </div>

                {/* Page Interactive Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {pages.map((p, idx) => (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDrop(idx)}
                      className={`relative bg-[var(--surface)] rounded-xl border transition-all p-3 flex flex-col justify-between group ${
                        draggedIdx === idx
                          ? 'opacity-40 border-emerald-500 ring-2 ring-emerald-500/30'
                          : 'border-[var(--line)] hover:border-slate-700'
                      }`}
                    >
                      {/* Page Mockup Canvas Container */}
                      <div className="aspect-[3/4] bg-[var(--surface-2)] rounded-lg border border-[var(--line)] flex flex-col items-center justify-center p-2 mb-2 relative overflow-hidden transition-transform">
                        <div
                          className="w-12 h-16 border border-slate-700 bg-slate-900/60 rounded flex flex-col items-center justify-center gap-1 transition-transform duration-200"
                          style={{ transform: `rotate(${p.rotation}deg)` }}
                        >
                          <FileText className="w-5 h-5 text-emerald-400" />
                          <div className="w-6 h-0.5 bg-slate-700 rounded" />
                          <div className="w-4 h-0.5 bg-slate-700 rounded" />
                        </div>
                        <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 bg-slate-900/90 text-slate-300 rounded border border-slate-800">
                          #{idx + 1}
                        </span>
                        {p.rotation > 0 && (
                          <span className="absolute bottom-1.5 right-1.5 text-[9px] font-bold px-1 py-0.5 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                            {p.rotation}°
                          </span>
                        )}
                      </div>

                      {/* Controls Footer */}
                      <div className="flex items-center justify-between pt-1 border-t border-[var(--line)]">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => movePage(idx, 'left')}
                            disabled={idx === 0}
                            title="Move Left"
                            className="p-1 rounded text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)] disabled:opacity-20"
                          >
                            <MoveLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePage(idx, 'right')}
                            disabled={idx === pages.length - 1}
                            title="Move Right"
                            className="p-1 rounded text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)] disabled:opacity-20"
                          >
                            <MoveRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => rotatePage(idx)}
                            title="Rotate 90° Clockwise"
                            className="p-1 rounded text-[var(--ink-3)] hover:text-emerald-400 hover:bg-[var(--surface-2)]"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePage(idx)}
                            title="Delete Page"
                            className="p-1 rounded text-[var(--ink-3)] hover:text-rose-400 hover:bg-[var(--surface-2)]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Export Button */}
                <button
                  type="button"
                  onClick={exportModifiedPdf}
                  disabled={isProcessing || pages.length === 0}
                  className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  {isProcessing ? (
                    <span>Exporting Document...</span>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download Reordered PDF ({pages.length} Pages)</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Status Message */}
            {statusMessage && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        }
        resultPanel={
          <div className="space-y-6">
            <h2 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              Document Audit &amp; Topology
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <KpiTile
                label="Active Pages"
                value={pages.length.toString()}
                subtext="Output page total"
              />
              <KpiTile
                label="Rotations"
                value={pages.filter(p => p.rotation !== 0).length.toString()}
                subtext="Rotated pages"
              />
              <KpiTile
                label="Source Document"
                value={fileName ? 'Loaded' : 'None'}
                subtext={fileName || 'Pending file'}
              />
              <KpiTile
                label="Client Engine"
                value="pdf-lib"
                subtext="Zero network calls"
              />
            </div>

            {/* Privacy Callout */}
            <div className="p-5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                No Cloud Uploads Required
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Pages are reorganized and rotated directly inside your web browser. Drag cards to change reading order, rotate upside-down pages, or delete unneeded pages without giving third parties access to your private files.
              </p>
            </div>
          </div>
        }
        analysisTabs={
          <div className="space-y-8">
            <GuideAccordion title="PDF Page Management & Rotation Technical Guide">
              <div className="space-y-4 text-xs text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-sm font-bold text-[var(--ink)]">How PDF Page Rotation Works</h4>
                <p>
                  In the ISO 32000 PDF specification, each page dictionary includes an optional <code className="px-1.5 py-0.5 bg-[var(--surface-2)] rounded text-emerald-400">/Rotate</code> entry that specifies the number of degrees by which the page should be rotated clockwise when displayed or printed (must be a multiple of 90). Our client-side engine updates this entry directly without re-rendering or degrading original vector art.
                </p>
                <h4 className="text-sm font-bold text-[var(--ink)] pt-2">Rearranging and Deleting Pages</h4>
                <p>
                  When you delete a page or alter its order, a clean page tree is synthesized. Page dictionary pointers are copied directly from the original document stream, meaning images, text layers, embedded TrueType/OpenType fonts, and hyperlinks are perfectly preserved.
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
