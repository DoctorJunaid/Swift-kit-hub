import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import JSZip from 'jszip';
import {
  FileImage,
  Download,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Trash2,
  Sliders,
  Sparkles,
  Zap
} from 'lucide-react';

interface JpgToWebpConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ConvertedFile {
  id: string;
  name: string;
  originalSize: number;
  webpSize: number;
  webpUrl: string;
  savedPercent: number;
}

export const JpgToWebpConverterPage: React.FC<JpgToWebpConverterPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [quality, setQuality] = useState<number>(82);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFiles = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setIsProcessing(true);

    const newConverted: ConvertedFile[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      if (!file.type.includes('image')) continue;

      try {
        const bmp = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = bmp.width;
        canvas.height = bmp.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(bmp, 0, 0);
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/webp', quality / 100)
          );

          if (blob) {
            const url = URL.createObjectURL(blob);
            const saved = Math.round(((file.size - blob.size) / file.size) * 100);
            newConverted.push({
              id: `${Date.now()}-${i}`,
              name: file.name.replace(/\.[^/.]+$/, '') + '.webp',
              originalSize: file.size,
              webpSize: blob.size,
              webpUrl: url,
              savedPercent: saved
            });
          }
        }
      } catch (err) {
        console.error('Conversion failed for', file.name, err);
      }
    }

    setFiles((prev) => [...prev, ...newConverted]);
    setIsProcessing(false);
  };

  const handleClear = () => {
    setFiles([]);
  };

  const handleDownloadAllZip = async () => {
    if (files.length === 0) return;
    const zip = new JSZip();

    for (const f of files) {
      const response = await fetch(f.webpUrl);
      const blob = await response.blob();
      zip.file(f.name, blob);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiftkithub-webp-batch-${Date.now()}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalOriginal = files.reduce((acc, f) => acc + f.originalSize, 0);
  const totalWebp = files.reduce((acc, f) => acc + f.webpSize, 0);
  const totalSavedPercent =
    totalOriginal > 0 ? Math.round(((totalOriginal - totalWebp) / totalOriginal) * 100) : 0;

  // Sticky HUD
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {files.length} Files Converted • {totalSavedPercent}% Bandwidth Saved
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Next-Gen WebP Compression • 100% Client-Side Canvas
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadAllZip}
            disabled={files.length === 0}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] disabled:opacity-50 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download ZIP</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      {/* Upload Zone */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Upload className="w-4 h-4 text-amber-500" />
          Batch JPG / JPEG Upload
        </h2>

        <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[var(--line)] rounded-2xl hover:border-amber-500 cursor-pointer transition-colors bg-[var(--surface)]">
          <FileImage className="w-8 h-8 text-[var(--ink-3)] mb-2" />
          <span className="text-xs font-bold text-[var(--ink)]">
            Drop JPG or JPEG files here
          </span>
          <span className="text-[11px] text-[var(--ink-3)] mt-0.5">
            Batch convert up to 50 photos directly in memory
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/jpg"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
        </label>
      </div>

      {/* Quality Setting */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-amber-500" />
            WebP Quality Setting
          </label>
          <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            {quality}% (Recommended)
          </span>
        </div>
        <input
          type="range"
          min={50}
          max={100}
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
          className="w-full accent-amber-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-[var(--ink-3)] font-mono">
          <span>50% (Max Compression)</span>
          <span>82% (Sweet Spot)</span>
          <span>100% (Lossless)</span>
        </div>
      </div>
    </div>
  );

  // Right Result Panel
  const resultPanel = (
    <div className="space-y-6">
      {/* 3 Metric Scorecards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Converted
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--ink)] my-1">
            {files.length}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Files in batch</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
            Savings
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-600 my-1">
            {totalSavedPercent}%
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Size reduction</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Saved
          </div>
          <div className="text-sm sm:text-base font-bold font-mono text-amber-600 my-1 truncate">
            {totalOriginal > 0 ? `${Math.round((totalOriginal - totalWebp) / 1024)} KB` : '0 KB'}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Bandwidth cut</div>
        </div>
      </div>

      {/* Converted Files List */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Converted WebP Files
          </span>
          {files.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadAllZip}
                className="text-xs text-amber-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download All (ZIP)</span>
              </button>
              <button
                onClick={handleClear}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {files.length > 0 ? (
          <div className="divide-y divide-[var(--line)] max-h-80 overflow-y-auto pr-1">
            {files.map((file) => (
              <div key={file.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-[var(--ink)] truncate">{file.name}</div>
                  <div className="text-[10px] text-[var(--ink-3)] font-mono">
                    {Math.round(file.originalSize / 1024)} KB →{' '}
                    <span className="text-emerald-600 font-bold">
                      {Math.round(file.webpSize / 1024)} KB
                    </span>{' '}
                    ({file.savedPercent > 0 ? `-${file.savedPercent}%` : '0%'})
                  </div>
                </div>
                <a
                  href={file.webpUrl}
                  download={file.name}
                  className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 transition-colors shrink-0"
                  title="Download WebP"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-[var(--ink-3)]">
            Upload JPG or JPEG images to begin batch WebP conversion.
          </div>
        )}
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Server Uploads
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Photos are converted locally in your browser&apos;s memory via HTML5 Canvas. Your personal images never touch any server.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleClear}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Target Format:</span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 text-xs font-bold rounded-lg font-mono">
              WebP (Next-Gen Google Image Format)
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Air-Gapped In-Browser Processing • Batch ZIP Export</span>
          </div>
        </div>
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};