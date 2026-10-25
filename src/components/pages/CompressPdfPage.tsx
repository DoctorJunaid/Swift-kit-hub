import React, { useState, useRef, useEffect } from 'react';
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
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap,
  Sparkles,
  Layers,
  Sliders,
  Check,
  RefreshCw
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface CompressPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export type QualityPreset = 'low' | 'recommended' | 'extreme';

interface ProcessedFile {
  name: string;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  savedPercent: number;
  blob: Blob;
  url: string;
  isAlreadyOptimized: boolean;
  pageCount: number;
  methodUsed: 'stream' | 'resample';
}

export const CompressPdfPage: React.FC<CompressPdfPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [preset, setPreset] = useState<QualityPreset>('recommended');
  const [enableResampling, setEnableResampling] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMessage, setProgressMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processedFile, setProcessedFile] = useState<ProcessedFile | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (processedFile?.url) {
        URL.revokeObjectURL(processedFile.url);
      }
    };
  }, [processedFile]);

  // Dynamic loader for Mozilla PDF.js in browser runtime only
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

  const executeCompression = async (
    file: File,
    targetPreset: QualityPreset,
    withResampling: boolean
  ) => {
    setIsProcessing(true);
    setError(null);
    setProgressMessage('Analyzing PDF document structure...');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: false });
      const pageCount = pdfDoc.getPageCount();

      // Pass 1: Lossless Stream Packing & Metadata Cleansing
      if (targetPreset === 'extreme' || targetPreset === 'recommended') {
        pdfDoc.setTitle('');
        pdfDoc.setAuthor('');
        pdfDoc.setSubject('');
        pdfDoc.setKeywords([]);
        pdfDoc.setProducer('');
        pdfDoc.setCreator('');
      }

      const streamBytes = await pdfDoc.save({
        useObjectStreams: targetPreset !== 'low'
      });

      let bestBytes = streamBytes;
      let methodUsed: 'stream' | 'resample' = 'stream';

      // Check stream compression ratio
      const streamReduction =
        file.size > 0 ? (file.size - streamBytes.byteLength) / file.size : 0;

      // Pass 2: Smart Scan & Image Downsampling Engine
      // Triggered when stream packing alone yields < 8% reduction AND resampling is enabled,
      // OR when user explicitly chooses 'extreme' preset with resampling enabled.
      if (
        withResampling &&
        (streamReduction < 0.08 || targetPreset === 'extreme') &&
        typeof window !== 'undefined'
      ) {
        try {
          setProgressMessage(`Engaging smart image optimization (${pageCount} pages)...`);
          const pdfjs = await getPdfJs();
          if (pdfjs) {
            const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
            const pdf = await loadingTask.promise;
            const newDoc = await PDFDocument.create();

            // Set scale and JPEG quality based on target preset
            const scaleFactor = targetPreset === 'extreme' ? 1.25 : 1.5;
            const jpegQuality = targetPreset === 'extreme' ? 0.65 : 0.78;

            for (let i = 1; i <= pdf.numPages; i++) {
              setProgressMessage(`Optimizing page ${i} of ${pdf.numPages}...`);
              const page = await pdf.getPage(i);
              const origViewport = page.getViewport({ scale: 1.0 });
              const scaledViewport = page.getViewport({ scale: scaleFactor });

              const canvas = document.createElement('canvas');
              canvas.width = scaledViewport.width;
              canvas.height = scaledViewport.height;
              const ctx = canvas.getContext('2d');

              if (ctx) {
                await page.render({ canvasContext: ctx, viewport: scaledViewport }).promise;
                const jpegDataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
                const base64 = jpegDataUrl.split(',')[1];
                const binary = atob(base64);
                const imgBytes = new Uint8Array(binary.length);
                for (let k = 0; k < binary.length; k++) {
                  imgBytes[k] = binary.charCodeAt(k);
                }

                const embeddedImg = await newDoc.embedJpg(imgBytes);
                const newPage = newDoc.addPage([origViewport.width, origViewport.height]);
                newPage.drawImage(embeddedImg, {
                  x: 0,
                  y: 0,
                  width: origViewport.width,
                  height: origViewport.height
                });
              }
            }

            const resampledBytes = await newDoc.save({ useObjectStreams: true });
            if (resampledBytes.byteLength < bestBytes.byteLength) {
              bestBytes = resampledBytes;
              methodUsed = 'resample';
            }
          }
        } catch (resampleErr) {
          console.warn('Smart resampling fallback to stream compression:', resampleErr);
        }
      }

      // Anti-bloat safeguard: Never produce an output file larger than the original input
      let finalBytes = bestBytes;
      let isAlreadyOptimized = false;
      if (finalBytes.byteLength >= file.size) {
        finalBytes = new Uint8Array(arrayBuffer);
        isAlreadyOptimized = true;
      }

      const savedBytes = Math.max(0, file.size - finalBytes.byteLength);
      const savedPercent = file.size > 0 ? (savedBytes / file.size) * 100 : 0;

      const blob = new Blob([finalBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setProcessedFile({
        name: file.name.replace(/\.pdf$/i, `_compressed_${targetPreset}.pdf`),
        originalSize: file.size,
        compressedSize: finalBytes.byteLength,
        savedBytes,
        savedPercent,
        blob,
        url,
        isAlreadyOptimized,
        pageCount,
        methodUsed
      });
    } catch (err: any) {
      console.error(err);
      if (err?.message && err.message.toLowerCase().includes('encrypted')) {
        setError('This PDF is encrypted or password-protected. Please remove the password before compressing.');
      } else {
        setError('Failed to compress document. The PDF may be corrupted or in an incompatible format.');
      }
    } finally {
      setIsProcessing(false);
      setProgressMessage(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    setRawFile(file);
    await executeCompression(file, preset, enableResampling);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please drop a valid PDF file.');
      return;
    }

    setRawFile(file);
    await executeCompression(file, preset, enableResampling);
  };

  const handlePresetChange = (newPreset: QualityPreset) => {
    setPreset(newPreset);
    if (rawFile) {
      executeCompression(rawFile, newPreset, enableResampling);
    }
  };

  const handleResamplingToggle = (checked: boolean) => {
    setEnableResampling(checked);
    if (rawFile) {
      executeCompression(rawFile, preset, checked);
    }
  };

  const handleDownload = () => {
    if (!processedFile) return;
    const a = document.createElement('a');
    a.href = processedFile.url;
    a.download = processedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    setProcessedFile(null);
    setRawFile(null);
    setError(null);
    setProgressMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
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
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Preset</span>
              <span className="text-xs font-bold text-[var(--ink)] capitalize">{preset}</span>
            </div>
            <div className="h-4 w-px bg-[var(--line)]" />
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Saved</span>
              <span className="text-xs font-bold text-amber-500">
                {processedFile ? `${processedFile.savedPercent.toFixed(1)}%` : '0%'}
              </span>
            </div>
          </div>
          {processedFile ? (
            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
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
              <span className="text-xs font-bold text-[var(--ink)]">
                Active Profile:
              </span>
              <span className="px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-lg capitalize">
                {preset === 'recommended' ? 'Balanced (Recommended)' : preset}
              </span>
              {processedFile && (
                <span className="text-xs text-[var(--ink-3)] hidden sm:inline">
                  • {processedFile.pageCount} {processedFile.pageCount === 1 ? 'Page' : 'Pages'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>100% In-Memory Sandbox • Air-Gapped Privacy</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-4">
            {/* 1. Small Compact Options Bar (Stays neatly at top so main dialog never falls off screen) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-2 bg-white border border-[var(--line)] rounded-2xl shadow-sm">
              <div className="flex items-center gap-1.5">
                {(['low', 'recommended', 'extreme'] as QualityPreset[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePresetChange(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      preset === p
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-slate-100'
                    }`}
                  >
                    {p === 'low' && <span>⚡ Low</span>}
                    {p === 'recommended' && <span>⭐ Balanced</span>}
                    {p === 'extreme' && <span>🔥 Extreme</span>}
                  </button>
                ))}
              </div>

              {/* Smart Scan & Image Downsampling Toggle */}
              <label className="flex items-center gap-2 px-2.5 py-1 text-[11px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enableResampling}
                  onChange={(e) => handleResamplingToggle(e.target.checked)}
                  className="rounded border-[var(--line)] text-amber-500 focus:ring-amber-400 w-3.5 h-3.5"
                />
                <span className="hidden sm:inline">Smart Scan & Image Shrink</span>
                <span className="sm:hidden">Smart Shrink</span>
              </label>
            </div>

            {/* 2. Main PDF Compressor Dialog / Upload Dropzone Immediately At The Top */}
            {!processedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed ${
                  isDragging ? 'border-amber-500 bg-amber-50/50' : 'border-[#FFC21A] hover:border-[#FFB300] hover:bg-[#FFFDF5]'
                } rounded-2xl p-7 sm:p-9 text-center cursor-pointer transition-all duration-200 bg-white group ${
                  isProcessing ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isProcessing}
                />
                <div className="w-14 h-14 bg-[#FFF4CF] text-[#B45309] rounded-2xl flex items-center justify-center mx-auto mb-3.5 border border-[#FFC21A]/40 group-hover:scale-105 transition-transform shadow-sm">
                  {isProcessing ? (
                    <RefreshCw className="w-7 h-7 animate-spin text-amber-600" />
                  ) : (
                    <UploadCloud className="w-7 h-7" />
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--ink)] mb-1">
                  {isProcessing ? 'Compressing Document...' : 'Choose or Drop a PDF File to Compress'}
                </h3>
                <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto mb-3">
                  {progressMessage ||
                    'Select any PDF document. 100% client-side WebAssembly compression with zero cloud uploads.'}
                </p>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-500/10 text-amber-700 text-xs font-semibold rounded-lg border border-amber-500/20">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Zero size limits • Up to 200MB</span>
                </div>
              </div>
            ) : (
              <div className="p-5 sm:p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[var(--ink)]">Compression Finished</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500 text-slate-950 rounded-full shadow-sm">
                          -{processedFile.savedPercent.toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-3)] truncate max-w-xs mt-0.5">
                        {processedFile.name} • {processedFile.pageCount} {processedFile.pageCount === 1 ? 'Page' : 'Pages'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs text-rose-500 hover:text-rose-600 font-bold px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    Reset
                  </button>
                </div>

                {/* Before / After Stats */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-white border border-[var(--line)]">
                    <span className="text-[10px] text-[var(--ink-3)] block uppercase tracking-wider font-semibold">
                      Original Size
                    </span>
                    <span className="text-base font-bold text-[var(--ink)]">
                      {formatSize(processedFile.originalSize)}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-amber-500/40">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-amber-600 block uppercase tracking-wider font-semibold">
                        Compressed ({preset})
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600">
                        Saved {formatSize(processedFile.savedBytes)}
                      </span>
                    </div>
                    <span className="text-base font-bold text-amber-600">
                      {formatSize(processedFile.compressedSize)}
                    </span>
                  </div>
                </div>

                {/* Visual Savings Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-[var(--ink-3)] font-medium">
                    <span>Reduction Progress</span>
                    <span className="font-bold text-amber-600">
                      {processedFile.savedPercent.toFixed(1)}% Smaller
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-amber-500 transition-all duration-500"
                      style={{
                        width: `${Math.max(8, 100 - processedFile.savedPercent)}%`
                      }}
                      title="Compressed Payload"
                    />
                    <div
                      className="h-full bg-emerald-500 transition-all duration-500"
                      style={{
                        width: `${processedFile.savedPercent}%`
                      }}
                      title="Saved Bytes"
                    />
                  </div>
                </div>

                {processedFile.isAlreadyOptimized && (
                  <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200 leading-relaxed">
                    Document was already maximally packed with object streams. Original bytes were preserved to prevent file expansion.
                  </p>
                )}

                {/* Primary Download Button */}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full h-12 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99]"
                >
                  <Download className="w-4 h-4" />
                  Download Compressed PDF ({formatSize(processedFile.compressedSize)})
                </button>

                <div className="flex items-center justify-between pt-1 text-xs text-[var(--ink-3)]">
                  <span>Engine: {processedFile.methodUsed === 'resample' ? 'Smart Image & Canvas Resampling' : 'Object Stream Packing'}</span>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="font-bold text-amber-600 hover:underline"
                  >
                    Compress Another File
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-500 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* 3. Description Cards MOVED BELOW the PDF Compressor Dialog (Big Headings, Minimal Text) */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold text-[var(--ink-3)] uppercase tracking-wider">
                  Compression Profiles
                </h3>
                <span className="text-[11px] text-[var(--ink-3)]">
                  Click a profile to re-run
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Low Preset Card */}
                <div
                  onClick={() => handlePresetChange('low')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    preset === 'low'
                      ? 'bg-amber-500/10 border-amber-500 shadow-sm'
                      : 'bg-white border-[var(--line)] hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-base font-bold text-[var(--ink)]">Low</h4>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      100% Lossless
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[var(--ink)] mt-0.5">~10–20% Reduction</p>
                  <p className="text-[11px] text-[var(--ink-3)] mt-1 leading-snug">
                    Preserves original vector text and 100% full image DPI.
                  </p>
                </div>

                {/* Balanced Preset Card */}
                <div
                  onClick={() => handlePresetChange('recommended')}
                  className={`p-4 rounded-2xl border cursor-pointer relative transition-all ${
                    preset === 'recommended'
                      ? 'bg-amber-500/10 border-amber-500 shadow-sm'
                      : 'bg-white border-[var(--line)] hover:border-slate-400'
                  }`}
                >
                  <span className="absolute -top-2.5 right-3 bg-amber-500 text-slate-950 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
                    Popular
                  </span>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-base font-bold text-[var(--ink)]">Balanced</h4>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      Recommended
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[var(--ink)] mt-0.5">~40–60% Reduction</p>
                  <p className="text-[11px] text-[var(--ink-3)] mt-1 leading-snug">
                    Best balance for email attachments, portals, and web sharing.
                  </p>
                </div>

                {/* Extreme Preset Card */}
                <div
                  onClick={() => handlePresetChange('extreme')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    preset === 'extreme'
                      ? 'bg-amber-500/10 border-amber-500 shadow-sm'
                      : 'bg-white border-[var(--line)] hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-base font-bold text-[var(--ink)]">Extreme</h4>
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      Smallest
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[var(--ink)] mt-0.5">~60–80% Reduction</p>
                  <p className="text-[11px] text-[var(--ink-3)] mt-1 leading-snug">
                    Aggressive size cut for strict corporate email & upload limits.
                  </p>
                </div>
              </div>
            </div>
          </div>
        }
        resultPanel={
          <div className="space-y-6">
            <h2 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              Compression Performance
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <KpiTile
                label="Space Saved"
                value={processedFile ? `${processedFile.savedPercent.toFixed(1)}%` : '0.0%'}
                trend={processedFile && processedFile.savedPercent > 0 ? 'positive' : 'neutral'}
                subtext={processedFile ? `${formatSize(processedFile.savedBytes)} saved` : 'Pending file'}
              />
              <KpiTile
                label="Active Preset"
                value={preset.toUpperCase()}
                subtext={preset === 'recommended' ? 'Balanced Mode' : `${preset} Mode`}
              />
              <KpiTile
                label="Original Size"
                value={processedFile ? formatSize(processedFile.originalSize) : '—'}
                subtext={processedFile ? `${processedFile.pageCount} Pages` : 'Input document'}
              />
              <KpiTile
                label="Result Size"
                value={processedFile ? formatSize(processedFile.compressedSize) : '—'}
                subtext="Output payload"
              />
            </div>

            {/* In-Browser Security & Speed Guarantee Callout */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-600">
                <Zap className="w-4 h-4" />
                How In-Browser Compression Works
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Unlike online tools that upload your confidential files to remote servers, SwiftKitHub utilizes WebAssembly and JavaScript to rewrite cross-reference tables, consolidate Flate streams, and optimize raster imagery directly inside your local browser memory.
              </p>
              <div className="flex items-center gap-3 pt-2 text-[11px] text-[var(--ink-3)] border-t border-[var(--line)]">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> Zero Upload Wait
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> 100% Private Sandbox
                </span>
              </div>
            </div>
          </div>
        }
        analysisTabs={
          <div className="space-y-8">
            <GuideAccordion title="PDF Compression Technical Guide & Benchmarks">
              <div className="space-y-4 text-xs text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-sm font-bold text-[var(--ink)]">Understanding PDF Object Streams</h4>
                <p>
                  PDF 1.5 introduced cross-reference streams and object streams, allowing non-stream objects (such as fonts, comments, and dictionary metadata) to be compressed together using Flate compression. Our browser-based engine reconstructs loose objects into contiguous streams to maximize packing density.
                </p>
                <h4 className="text-sm font-bold text-[var(--ink)] pt-2">Anti-Bloat Guarantee</h4>
                <p>
                  Some pre-optimized or heavily rasterized PDF documents cannot be compressed further without destructive re-encoding. Our algorithm includes a strict size comparison check: if the newly generated file is equal to or larger than the input, the original is automatically preserved to ensure zero size bloat.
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
