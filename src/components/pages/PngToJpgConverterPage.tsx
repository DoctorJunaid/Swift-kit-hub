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
  Sliders,
  Palette,
  Zap
} from 'lucide-react';

interface PngToJpgConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ConvertedPngFile {
  id: string;
  name: string;
  originalSize: number;
  jpgSize: number;
  jpgUrl: string;
  savedPercent: number;
}

export const PngToJpgConverterPage: React.FC<PngToJpgConverterPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [files, setFiles] = useState<ConvertedPngFile[]>([]);
  const [quality, setQuality] = useState<number>(90);
  const [backgroundColor, setBackgroundColor] = useState<string>('#FFFFFF');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleFiles = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setIsProcessing(true);

    const newConverted: ConvertedPngFile[] = [];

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
          // Flatten transparent background with selected color matte
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(bmp, 0, 0);

          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/jpeg', quality / 100)
          );

          if (blob) {
            const url = URL.createObjectURL(blob);
            const saved = Math.round(((file.size - blob.size) / file.size) * 100);
            newConverted.push({
              id: `${Date.now()}-${i}`,
              name: file.name.replace(/\.[^/.]+$/, '') + '.jpg',
              originalSize: file.size,
              jpgSize: blob.size,
              jpgUrl: url,
              savedPercent: saved
            });
          }
        }
      } catch (err) {
        console.error('PNG conversion failed for', file.name, err);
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
      const response = await fetch(f.jpgUrl);
      const blob = await response.blob();
      zip.file(f.name, blob);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiftkithub-jpg-batch-${Date.now()}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalOriginal = files.reduce((acc, f) => acc + f.originalSize, 0);
  const totalJpg = files.reduce((acc, f) => acc + f.jpgSize, 0);
  const totalSavedPercent =
    totalOriginal > 0 ? Math.round(((totalOriginal - totalJpg) / totalOriginal) * 100) : 0;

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
              {files.length} Converted • Matte: {backgroundColor} • {totalSavedPercent}% Saved
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Transparency Flattening • Zero Black Background Glitches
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
            <span>Download All ZIP</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      {/* Upload Box */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Upload className="w-4 h-4 text-amber-500" />
          Batch PNG Image Upload
        </h2>

        <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[var(--line)] rounded-2xl hover:border-amber-500 cursor-pointer transition-colors bg-[var(--surface)]">
          <FileImage className="w-8 h-8 text-[var(--ink-3)] mb-2" />
          <span className="text-xs font-bold text-[var(--ink)]">
            Drop PNG files here (including transparent PNGs)
          </span>
          <span className="text-[11px] text-[var(--ink-3)] mt-0.5">
            Batch converts and flattens background transparency directly in browser
          </span>
          <input
            type="file"
            multiple
            accept="image/png"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
        </label>
      </div>

      {/* Background Matte & Quality Settings */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          Transparency Matte &amp; Quality
        </h3>

        {/* Matte Color Picker */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-amber-500" />
            Transparency Matte Color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="w-10 h-10 rounded-xl border border-[var(--line)] cursor-pointer p-0.5"
            />
            <div className="flex gap-2">
              {[
                { hex: '#FFFFFF', label: 'White' },
                { hex: '#000000', label: 'Black' },
                { hex: '#F8FAFC', label: 'Off-White' }
              ].map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => setBackgroundColor(swatch.hex)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
                >
                  {swatch.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-[var(--ink-3)]">
            JPEG format does not support transparency; transparent pixels will blend into this color.
          </p>
        </div>

        {/* Quality Slider */}
        <div className="space-y-2 pt-2 border-t border-[var(--line)]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--ink)]">JPEG Quality</label>
            <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {quality}%
            </span>
          </div>
          <input
            type="range"
            min={60}
            max={100}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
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
          <div className="text-[10px] text-[var(--ink-3)]">PNG to JPG</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
            Reduction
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
            {totalOriginal > 0 ? `${Math.round((totalOriginal - totalJpg) / 1024)} KB` : '0 KB'}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Memory saved</div>
        </div>
      </div>

      {/* Converted Files List */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Converted JPG Files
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
                      {Math.round(file.jpgSize / 1024)} KB
                    </span>{' '}
                    ({file.savedPercent > 0 ? `-${file.savedPercent}%` : '0%'})
                  </div>
                </div>
                <a
                  href={file.jpgUrl}
                  download={file.name}
                  className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 transition-colors shrink-0"
                  title="Download JPG"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-[var(--ink-3)]">
            Upload PNG files to convert to standard lightweight JPEG format.
          </div>
        )}
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Server Logging
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Your graphics, logos, and screenshots are processed in memory via HTML5 Canvas. No photos are ever sent to remote servers.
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
            <span className="text-xs font-bold text-[var(--ink)]">Matte Color:</span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 text-xs font-bold rounded-lg font-mono">
              {backgroundColor} (Clean Flattening)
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