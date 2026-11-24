import React, { useState, useRef, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  BatchImageItem,
  BatchConvertOptions,
  convertSingleImage,
  createBatchDownloadZip,
} from '../../utils/heicAvifConverterEngine';
import {
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileArchive,
  Sliders,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Layers,
  Check,
} from 'lucide-react';

interface BulkHeicAvifConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const BulkHeicAvifConverterPage: React.FC<BulkHeicAvifConverterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [items, setItems] = useState<BatchImageItem[]>([]);
  const [options, setOptions] = useState<BatchConvertOptions>({
    format: 'image/jpeg',
    quality: 0.9,
    scalePercent: 100,
  });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalOriginalBytes = useMemo(
    () => items.reduce((acc, it) => acc + it.originalSize, 0),
    [items]
  );
  const totalConvertedBytes = useMemo(
    () => items.reduce((acc, it) => acc + (it.convertedSize || it.originalSize), 0),
    [items]
  );
  const completedCount = useMemo(
    () => items.filter((it) => it.status === 'completed').length,
    [items]
  );

  const handleFilesAdded = (files: FileList | null) => {
    if (!files) return;
    const newItems: BatchImageItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      newItems.push({
        id: `item-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
        file: f,
        name: f.name,
        originalSize: f.size,
        originalType: f.type || 'image/heic',
        previewUrl: URL.createObjectURL(f),
        status: 'queued',
      });
    }

    setItems((prev) => [...prev, ...newItems]);
  };

  const handleStartConversion = async () => {
    if (items.length === 0 || isProcessing) return;
    setIsProcessing(true);

    const updated = [...items];

    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      if (item.status === 'completed') continue;

      updated[i] = { ...item, status: 'converting' };
      setItems([...updated]);

      try {
        const res = await convertSingleImage(item, options);
        updated[i] = {
          ...item,
          status: 'completed',
          convertedBlob: res.convertedBlob,
          convertedUrl: res.convertedUrl,
          convertedSize: res.convertedSize,
          convertedFormat: options.format,
        };
      } catch (err: any) {
        updated[i] = {
          ...item,
          status: 'error',
          errorMessage: err.message || 'Conversion error',
        };
      }

      setItems([...updated]);
    }

    setIsProcessing(false);
  };

  const handleDownloadZip = async () => {
    if (completedCount === 0 || isZipping) return;
    setIsZipping(true);
    try {
      const zipBlob = await createBatchDownloadZip(items);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SwiftKitHub_Converted_Images_${Date.now()}.zip`;
      a.click();
    } catch (err) {
      console.error('Error creating ZIP:', err);
    } finally {
      setIsZipping(false);
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleClearAll = () => {
    setItems([]);
  };

  const handleLoadSampleBatch = () => {
    // Generate dummy sample files for testing
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 1200, 800);
    ctx.fillStyle = '#FFC21A';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('Sample AVIF/HEIC Asset', 100, 400);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const file1 = new File([blob], 'IMG_2027_iPhone_Photo_01.heic', { type: 'image/heic' });
      const file2 = new File([blob], 'Product_Banner_Modern.avif', { type: 'image/avif' });
      const file3 = new File([blob], 'iCloud_Vacation_Capture_03.heic', { type: 'image/heic' });

      const newItems: BatchImageItem[] = [
        {
          id: `sample-1`,
          file: file1,
          name: file1.name,
          originalSize: 2450000,
          originalType: 'image/heic',
          previewUrl: URL.createObjectURL(file1),
          status: 'queued',
        },
        {
          id: `sample-2`,
          file: file2,
          name: file2.name,
          originalSize: 1820000,
          originalType: 'image/avif',
          previewUrl: URL.createObjectURL(file2),
          status: 'queued',
        },
        {
          id: `sample-3`,
          file: file3,
          name: file3.name,
          originalSize: 3100000,
          originalType: 'image/heic',
          previewUrl: URL.createObjectURL(file3),
          status: 'queued',
        },
      ];

      setItems(newItems);
    });
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Demo:
        </span>
        <button
          type="button"
          onClick={handleLoadSampleBatch}
          className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Load 3 Demo iPhone HEIC / AVIF Photos
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Unlimited Local Batching • 0 Files Uploaded
        </span>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* Upload Box */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="p-8 rounded-[24px] bg-white border-2 border-dashed border-[var(--line)] hover:border-[#FFC21A] transition-all cursor-pointer text-center group shadow-card"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".heic,.heif,.avif,.webp,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(e) => handleFilesAdded(e.target.files)}
        />

        <div className="w-14 h-14 rounded-2xl bg-amber-50 group-hover:bg-[#FFC21A]/20 flex items-center justify-center mx-auto mb-3 transition-colors">
          <Upload className="w-6 h-6 text-amber-600" />
        </div>

        <h3 className="text-base font-bold text-[var(--ink)] mb-1">
          Drop up to 200+ iPhone HEIC or AVIF Images
        </h3>
        <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto mb-3">
          No file limits. No account required. Runs 100% locally on your machine with zero server lag.
        </p>

        <span className="text-[11px] font-mono text-[var(--ink-3)] bg-slate-100 px-2.5 py-1 rounded-md">
          Supports .HEIC, .AVIF, .WEBP, .PNG, .JPG
        </span>
      </div>

      {/* Conversion Settings */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
          Batch Output Settings:
        </label>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Convert To Format:
            </label>
            <select
              value={options.format}
              onChange={(e) => setOptions((p) => ({ ...p, format: e.target.value as any }))}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            >
              <option value="image/jpeg">JPG / JPEG (Universal)</option>
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/webp">WebP (Modern Web)</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Quality: {Math.round(options.quality * 100)}%
            </label>
            <input
              type="range"
              min="0.6"
              max="1.0"
              step="0.05"
              value={options.quality}
              onChange={(e) => setOptions((p) => ({ ...p, quality: parseFloat(e.target.value) }))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            Resolution Scale:
          </label>
          <div className="grid grid-cols-3 gap-2 text-xs font-bold">
            {[100, 75, 50].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setOptions((p) => ({ ...p, scalePercent: s }))}
                className={`py-1.5 rounded-lg border transition-all cursor-pointer ${
                  options.scalePercent === s
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {s === 100 ? 'Original (100%)' : `${s}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <button
          type="button"
          onClick={handleStartConversion}
          disabled={items.length === 0 || isProcessing}
          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Converting Batch...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" /> Convert {items.length} Images Locally
            </>
          )}
        </button>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
      {/* Batch Header & Actions */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
        <div>
          <h4 className="text-sm font-bold text-[var(--ink)]">Batch Image Queue ({items.length})</h4>
          <span className="text-xs text-[var(--ink-2)]">
            {completedCount} of {items.length} completed
          </span>
        </div>

        <div className="flex items-center gap-2">
          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5 text-[#FFC21A]" />
              {isZipping ? 'Packaging ZIP...' : `Download All (${completedCount}) as ZIP`}
            </button>
          )}

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold cursor-pointer"
            >
              Clear Queue
            </button>
          )}
        </div>
      </div>

      {/* Metrics Banner */}
      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Original</span>
            <span className="font-mono font-bold text-slate-900">
              {(totalOriginalBytes / (1024 * 1024)).toFixed(1)} MB
            </span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Target Format</span>
            <span className="font-mono font-bold text-slate-900 uppercase">
              {options.format.replace('image/', '')}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Status</span>
            <span className="font-mono font-bold text-emerald-600">
              {completedCount === items.length && items.length > 0 ? 'All Done ✓' : `${completedCount}/${items.length}`}
            </span>
          </div>
        </div>
      )}

      {/* List of Files */}
      {items.length === 0 ? (
        <div className="p-12 text-center space-y-3">
          <Upload className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-display font-bold text-base text-[var(--ink)]">
            Queue Is Currently Empty
          </h3>
          <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto">
            Drop your iCloud iPhone `.heic` photos or web `.avif` assets into the upload zone to convert them in bulk.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {items.map((it) => (
            <div
              key={it.id}
              className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 border border-slate-300 shrink-0 flex items-center justify-center">
                  <img src={it.previewUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{it.name}</div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                    {(it.originalSize / 1024).toFixed(1)} KB • {it.originalType || 'HEIC'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {it.status === 'completed' && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1">
                    <Check className="w-3 h-3" /> Converted
                  </span>
                )}
                {it.status === 'converting' && (
                  <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Processing
                  </span>
                )}
                {it.status === 'queued' && (
                  <span className="text-[11px] font-bold text-slate-600 bg-slate-200 px-2 py-0.5 rounded">
                    Queued
                  </span>
                )}

                {it.convertedUrl && (
                  <a
                    href={it.convertedUrl}
                    download={`converted_${it.name.replace(/\.[^/.]+$/, '')}.${options.format === 'image/png' ? 'png' : options.format === 'image/webp' ? 'webp' : 'jpg'}`}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                    title="Download Converted File"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleRemoveItem(it.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 cursor-pointer"
                  title="Remove from queue"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleClearAll}
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
