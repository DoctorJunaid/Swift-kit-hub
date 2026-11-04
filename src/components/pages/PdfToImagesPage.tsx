import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const PDF_TO_IMAGES_TAKEAWAYS = [
  'High-Resolution Canvas Rasterization: Extract PDF pages into crisp, standalone PNG or JPG graphics directly in-browser.',
  'Configurable Rendering DPI: Toggle between standard web resolution and high-DPI archival quality for presentations and print.',
  'Single Page or Bulk ZIP Export: Download individual page images or package all extracted pages into a single ZIP archive without server delays.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  FileImage,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  FileText,
  Layers,
  ZoomIn
} from 'lucide-react';
import JSZip from 'jszip';
import { PDFDocument, StandardFonts } from 'pdf-lib';

interface PdfToImagesPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export const PdfToImagesPage: React.FC<PdfToImagesPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [scale, setScale] = useState<number>(2); // 1 = 72dpi, 2 = 144dpi, 3 = 216dpi
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [renderProgress, setRenderProgress] = useState<{ current: number; total: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic loader for Mozilla PDF.js in browser runtime only (zero SSR crash)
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    setPdfFile(file);
    await processPdf(file, format, scale);
  };

  const handleLoadSamplePdf = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const sampleDoc = await PDFDocument.create();
      const font = await sampleDoc.embedFont(StandardFonts.HelveticaBold);
      const regular = await sampleDoc.embedFont(StandardFonts.Helvetica);

      const p1 = sampleDoc.addPage([600, 400]);
      p1.drawText('Sample PDF Document - Page 1', { x: 50, y: 340, size: 20, font });
      p1.drawText('High-Resolution In-Browser PDF Page Rasterization', { x: 50, y: 300, size: 12, font: regular });
      p1.drawText('100% Private Client-Side Conversion • 0 KB Uploaded', { x: 50, y: 270, size: 11, font: regular });

      const p2 = sampleDoc.addPage([600, 400]);
      p2.drawText('Sample PDF Document - Page 2', { x: 50, y: 340, size: 20, font });
      p2.drawText('Ready for Instant PNG / JPG Extraction and ZIP Download', { x: 50, y: 300, size: 12, font: regular });

      const bytes = await sampleDoc.save();
      const file = new File([bytes as any], 'Sample_Document_Pages.pdf', { type: 'application/pdf' });
      setPdfFile(file);
      await processPdf(file, format, scale);
    } catch (err: any) {
      console.error(err);
      setError('Failed to generate sample PDF.');
    }
  };

  const processPdf = async (file: File, selectedFormat: 'png' | 'jpeg', renderScale: number) => {
    setIsProcessing(true);
    setError(null);
    setStatusMessage('Loading PDF rendering engine in browser...');
    setPages([]);

    try {
      const pdfjsLib = await getPdfJs();
      if (!pdfjsLib) {
        throw new Error('PDF.js unavailable in this environment');
      }

      const buffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const pdf = await loadingTask.promise;
      const totalPages = pdf.numPages;

      setRenderProgress({ current: 0, total: totalPages });
      setStatusMessage(`Rendering page 1 of ${totalPages}...`);

      const renderedList: RenderedPage[] = [];

      for (let i = 1; i <= totalPages; i++) {
        setRenderProgress({ current: i, total: totalPages });
        setStatusMessage(`Rendering page ${i} of ${totalPages}...`);

        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: renderScale });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        if (!context) throw new Error('Could not create canvas context');

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (selectedFormat === 'jpeg') {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({
          canvasContext: context,
          viewport
        }).promise;

        const mime = selectedFormat === 'png' ? 'image/png' : 'image/jpeg';
        const quality = selectedFormat === 'jpeg' ? 0.95 : undefined;
        const dataUrl = canvas.toDataURL(mime, quality);

        renderedList.push({
          pageNumber: i,
          dataUrl,
          width: Math.round(viewport.width),
          height: Math.round(viewport.height)
        });
      }

      setPages(renderedList);
      setStatusMessage(`Extracted ${totalPages} high-resolution pages successfully.`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to extract images from PDF.');
    } finally {
      setIsProcessing(false);
      setRenderProgress(null);
    }
  };

  const handleDownloadSingle = (page: RenderedPage) => {
    const ext = format === 'png' ? 'png' : 'jpg';
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `${(pdfFile?.name || 'document').replace(/\.pdf$/i, '')}-page-${page.pageNumber}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadZip = async () => {
    if (pages.length === 0) return;

    setIsProcessing(true);
    setStatusMessage('Bundling images into ZIP archive...');

    try {
      const zip = new JSZip();
      const ext = format === 'png' ? 'png' : 'jpg';
      const baseName = (pdfFile?.name || 'document').replace(/\.pdf$/i, '');

      for (const p of pages) {
        const base64Data = p.dataUrl.split(',')[1];
        zip.file(`${baseName}-page-${p.pageNumber}.${ext}`, base64Data, { base64: true });
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}-images.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 60000);

      setStatusMessage(`Downloaded ${pages.length} images in a ZIP archive.`);
    } catch (err: any) {
      console.error(err);
      setError('Failed to create ZIP archive.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setPdfFile(null);
    setPages([]);
    setError(null);
    setStatusMessage(null);
    setRenderProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
              <span className="text-xs font-bold text-amber-400">{pages.length}</span>
            </div>
            <div className="h-4 w-px bg-[var(--line)]" />
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Format</span>
              <span className="text-xs font-bold text-[var(--ink)] uppercase">{format} ({scale}x)</span>
            </div>
          </div>
          {pages.length > 0 ? (
            <button
              onClick={handleDownloadZip}
              disabled={isProcessing}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              ZIP All
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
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
            <div className="flex flex-wrap items-center gap-3">
              {/* Image Format */}
              <div className="flex items-center gap-1 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
                {(['png', 'jpeg'] as const).map(fmt => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setFormat(fmt);
                      if (pdfFile) processPdf(pdfFile, fmt, scale);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                      format === fmt
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {fmt === 'png' ? 'PNG (Lossless)' : 'JPG (Web)'}
                  </button>
                ))}
              </div>

              {/* Resolution Scale */}
              <div className="flex items-center gap-1 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
                {([1, 2, 3] as const).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setScale(s);
                      if (pdfFile) processPdf(pdfFile, format, s);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      scale === s
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {s}x {s === 1 ? '(72 DPI)' : s === 2 ? '(Retina 144 DPI)' : '(Print 216 DPI)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>100% Client-Side Rendering • Zero Server Uploads</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-6">
            {/* Upload Area */}
            {!pdfFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#FFC21A] hover:border-[#FFB300] hover:bg-[#FFFDF5] rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 bg-white group"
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
                  Upload PDF to Extract Images
                </h3>
                <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto">
                  Render PDF pages into pixel-perfect PNG or JPG images at 1x, 2x, or 3x resolution directly in your browser.
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={handleLoadSamplePdf}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold shadow-sm transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Try with Sample PDF (1-Click)
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[var(--line)]">
                  <div className="flex items-center gap-2.5 truncate">
                    <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-xs font-bold text-[var(--ink)] truncate">{pdfFile.name}</span>
                    <span className="text-[11px] text-[var(--ink-3)] shrink-0">
                      ({pages.length} pages rendered)
                    </span>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition-colors shrink-0"
                  >
                    Change File
                  </button>
                </div>

                {/* Progress Indicator */}
                {isProcessing && renderProgress && (
                  <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-2">
                    <div className="flex justify-between text-xs text-[var(--ink-2)]">
                      <span>Rendering pages...</span>
                      <span>{renderProgress.current} / {renderProgress.total}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-200"
                        style={{ width: `${(renderProgress.current / renderProgress.total) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Extracted Pages Grid */}
                {pages.length > 0 && (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                      {pages.map(page => (
                        <div
                          key={page.pageNumber}
                          className="bg-[var(--surface)] rounded-xl border border-[var(--line)] overflow-hidden flex flex-col justify-between group hover:border-slate-700 transition-colors"
                        >
                          <div className="aspect-[3/4] bg-[var(--surface-2)] p-2 flex items-center justify-center overflow-hidden">
                            <img
                              src={page.dataUrl}
                              alt={`Page ${page.pageNumber}`}
                              className="max-w-full max-h-full object-contain shadow-sm"
                            />
                          </div>
                          <div className="p-2.5 bg-[var(--surface-2)]/60 border-t border-[var(--line)] flex items-center justify-between">
                            <div>
                              <span className="text-xs font-bold text-[var(--ink)]">Page {page.pageNumber}</span>
                              <span className="text-[10px] text-[var(--ink-3)] block">
                                {page.width}x{page.height}px
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDownloadSingle(page)}
                              title="Download Single Page"
                              className="p-1.5 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 rounded-lg transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Download All Button */}
                    <button
                      type="button"
                      onClick={handleDownloadZip}
                      disabled={isProcessing}
                      className="w-full h-12 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download All {pages.length} Pages as ZIP</span>
                    </button>
                  </>
                )}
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
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        }
        resultPanel={
          <div className="space-y-6">
            <h2 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              Rendering Configuration
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <KpiTile
                label="Pages Rendered"
                value={pages.length.toString()}
                subtext={pdfFile ? pdfFile.name : 'Awaiting file'}
              />
              <KpiTile
                label="Target Format"
                value={format.toUpperCase()}
                subtext={format === 'png' ? 'Lossless format' : 'Compressed JPG'}
              />
              <KpiTile
                label="DPI Resolution"
                value={`${scale * 72} DPI`}
                subtext={`${scale}x pixel density`}
              />
              <KpiTile
                label="Client Security"
                value="Air-Gapped"
                trend="positive"
                subtext="Zero telemetry"
              />
            </div>

            {/* Privacy Callout */}
            <div className="p-5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <ShieldCheck className="w-4 h-4" />
                Confidential Page Extraction
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Renderings are computed locally on your device GPU/CPU using HTML5 Canvas. Your documents are never uploaded to any remote server or third-party API.
              </p>
            </div>
          </div>
        }
        analysisTabs={
          <div className="space-y-8">
            <GuideAccordion
              title="PDF Page Rasterization Technical Guide"
              takeaways={PDF_TO_IMAGES_TAKEAWAYS}
            >
              <div className="space-y-4 text-xs text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-sm font-bold text-[var(--ink)]">Resolution Scaling (DPI Multipliers)</h4>
                <p>
                  Standard PDFs are defined in points where 1 point = 1/72 inch (72 DPI). Selecting <code className="px-1 py-0.5 bg-[var(--surface)] rounded text-amber-400">2x</code> renders at 144 DPI for crisp displays, while <code className="px-1 py-0.5 bg-[var(--surface)] rounded text-amber-400">3x</code> produces 216 DPI print-grade graphics suitable for posters, presentations, and OCR scanning.
                </p>
                <h4 className="text-sm font-bold text-[var(--ink)] pt-2">PNG vs. JPEG Output</h4>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>PNG:</strong> True lossless compression with full alpha channel support, ideal for vector line drawings, legal contracts, and technical diagrams.</li>
                  <li><strong>JPEG:</strong> High-efficiency lossy compression with 95% quality rating, ideal for photo-heavy brochures and minimizing overall archive sizes.</li>
                </ul>
              </div>
            </GuideAccordion>

            <BentoSeoSection route={route} currencySymbol={currencySymbol} showRelatedLinks={false} />
            <RecommendedToolsRail currentSlug={route.slug} />
          </div>
        }
        showModeToggle={false}
      />
    </>
  );
};
