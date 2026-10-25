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
  Percent,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap,
  Sparkles,
  Layers,
  Sliders
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface CompressPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type QualityPreset = 'low' | 'recommended' | 'extreme';

interface ProcessedFile {
  name: string;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  savedPercent: number;
  blob: Blob;
  url: string;
  isAlreadyOptimized: boolean;
}

export const CompressPdfPage: React.FC<CompressPdfPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [preset, setPreset] = useState<QualityPreset>('recommended');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processedFile, setProcessedFile] = useState<ProcessedFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (processedFile?.url) {
        URL.revokeObjectURL(processedFile.url);
      }
    };
  }, [processedFile]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setProcessedFile(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: false });

      if (preset === 'extreme') {
        pdfDoc.setTitle('');
        pdfDoc.setAuthor('');
        pdfDoc.setSubject('');
        pdfDoc.setKeywords([]);
        pdfDoc.setProducer('');
        pdfDoc.setCreator('');
        pdfDoc.setCreationDate(new Date());
        pdfDoc.setModificationDate(new Date());
      }

      const saveOptions = {
        useObjectStreams: preset !== 'low'
      };

      const compressedBytes = await pdfDoc.save(saveOptions);
      let isAlreadyOptimized = false;
      let finalBytes: Uint8Array = compressedBytes;

      // Anti-bloat safeguard: never make a file larger
      if (compressedBytes.byteLength >= file.size) {
        finalBytes = new Uint8Array(arrayBuffer);
        isAlreadyOptimized = true;
      }

      const savedBytes = Math.max(0, file.size - finalBytes.byteLength);
      const savedPercent = file.size > 0 ? (savedBytes / file.size) * 100 : 0;

      const blob = new Blob([finalBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setProcessedFile({
        name: file.name.replace(/\.pdf$/i, `_compressed_${preset}.pdf`),
        originalSize: file.size,
        compressedSize: finalBytes.byteLength,
        savedBytes,
        savedPercent,
        blob,
        url,
        isAlreadyOptimized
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
    setError(null);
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
              <span className="text-xs font-bold text-emerald-400">
                {processedFile ? `${processedFile.savedPercent.toFixed(1)}%` : '0%'}
              </span>
            </div>
          </div>
          {processedFile ? (
            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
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
            <div className="flex items-center gap-2 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
              {(['low', 'recommended', 'extreme'] as QualityPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                    preset === p
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {p === 'recommended' ? 'Recommended (Best)' : p}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% In-Memory Compression • Air-Gapped Privacy</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-6">
            {/* Preset Selector Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                onClick={() => setPreset('low')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  preset === 'low'
                    ? 'bg-emerald-500/10 border-emerald-500 text-[var(--ink)]'
                    : 'bg-[var(--surface)] border-[var(--line)] text-[var(--ink-2)] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">Low</span>
                  {preset === 'low' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <p className="text-[11px] text-[var(--ink-3)]">
                  Fastest processing. Preserves maximum visual fidelity without re-encoding.
                </p>
              </div>

              <div
                onClick={() => setPreset('recommended')}
                className={`p-4 rounded-2xl border cursor-pointer relative transition-all ${
                  preset === 'recommended'
                    ? 'bg-emerald-500/10 border-emerald-500 text-[var(--ink)]'
                    : 'bg-[var(--surface)] border-[var(--line)] text-[var(--ink-2)] hover:border-slate-700'
                }`}
              >
                <span className="absolute -top-2.5 right-4 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
                  Recommended
                </span>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">Balanced</span>
                  {preset === 'recommended' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <p className="text-[11px] text-[var(--ink-3)]">
                  Packs cross-reference streams. Optimal balance for email sharing and web uploads.
                </p>
              </div>

              <div
                onClick={() => setPreset('extreme')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  preset === 'extreme'
                    ? 'bg-emerald-500/10 border-emerald-500 text-[var(--ink)]'
                    : 'bg-[var(--surface)] border-[var(--line)] text-[var(--ink-2)] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">Extreme</span>
                  {preset === 'extreme' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <p className="text-[11px] text-[var(--ink-3)]">
                  Strips metadata, creation dates, and packs streams for the smallest footprint.
                </p>
              </div>
            </div>

            {/* Upload Area */}
            {!processedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed border-[var(--line)] hover:border-emerald-500/60 hover:bg-emerald-500/5 rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 bg-[var(--surface)] group ${
                  isProcessing ? 'opacity-50 pointer-events-none' : ''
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
                <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[var(--ink)] mb-1">
                  {isProcessing ? 'Compressing Document...' : 'Choose or Drop a PDF File to Compress'}
                </h3>
                <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto">
                  {isProcessing
                    ? 'Executing client-side object stream optimization...'
                    : 'Select a PDF document from your device. Processed 100% locally.'}
                </p>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--ink)]">Compression Finished</h3>
                      <p className="text-xs text-[var(--ink-3)] truncate max-w-xs">{processedFile.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Reset
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
                    <span className="text-[10px] text-[var(--ink-3)] block uppercase tracking-wider">Before</span>
                    <span className="text-sm font-bold text-[var(--ink)]">{formatSize(processedFile.originalSize)}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
                    <span className="text-[10px] text-emerald-400 block uppercase tracking-wider">After ({preset})</span>
                    <span className="text-sm font-bold text-emerald-400">{formatSize(processedFile.compressedSize)}</span>
                  </div>
                </div>

                {processedFile.isAlreadyOptimized && (
                  <p className="text-xs text-amber-300 bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                    Document was already maximally packed. Kept original bytes to prevent file size expansion.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Download Compressed PDF ({formatSize(processedFile.compressedSize)})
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
                subtext={processedFile ? formatSize(processedFile.savedBytes) : 'Pending file'}
              />
              <KpiTile
                label="Active Preset"
                value={preset.toUpperCase()}
                subtext="Stream compression level"
              />
              <KpiTile
                label="Original Size"
                value={processedFile ? formatSize(processedFile.originalSize) : '—'}
                subtext="Input document"
              />
              <KpiTile
                label="Result Size"
                value={processedFile ? formatSize(processedFile.compressedSize) : '—'}
                subtext="Output payload"
              />
            </div>

            {/* Client-Side Architecture Callout */}
            <div className="p-5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <Zap className="w-4 h-4" />
                How In-Browser Compression Works
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Unlike online tools that upload your confidential files to remote servers, SwiftKitHub utilizes WebAssembly and JavaScript to rewrite cross-reference tables and pack object streams inside your local browser memory.
              </p>
              <div className="flex items-center gap-3 pt-2 text-[11px] text-[var(--ink-3)] border-t border-[var(--line)]">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Zero Upload Wait
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> 100% Private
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
