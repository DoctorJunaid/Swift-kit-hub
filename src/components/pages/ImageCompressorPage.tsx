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
  FileImage,
  Trash2,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap,
  Sliders,
  Eye,
  RefreshCw,
  Archive,
  Layers,
  ChevronRight
} from 'lucide-react';
import JSZip from 'jszip';

interface ImageCompressorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export type QualityPreset = 'high' | 'recommended' | 'extreme' | 'custom';
export type TargetFormat = 'original' | 'webp' | 'jpeg' | 'png';

export interface CompressedImageItem {
  id: string;
  name: string;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  savedPercent: number;
  originalWidth: number;
  originalHeight: number;
  compressedWidth: number;
  compressedHeight: number;
  originalUrl: string;
  compressedUrl: string;
  blob: Blob;
  format: string;
  isProcessing: boolean;
  isAlreadyOptimized: boolean;
}

export const ImageCompressorPage: React.FC<ImageCompressorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [preset, setPreset] = useState<QualityPreset>('recommended');
  const [customQuality, setCustomQuality] = useState<number>(75);
  const [maxDimension, setMaxDimension] = useState<number>(0); // 0 = original
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('original');
  const [items, setItems] = useState<CompressedImageItem[]>([]);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCompareId, setActiveCompareId] = useState<string | null>(null);
  const [sliderPos, setSliderPos] = useState<number>(50); // 0 to 100%
  const [isZipping, setIsZipping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  // Revoke object URLs on unmount or item removal
  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
      });
    };
  }, []);

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
  };

  const getEffectiveQuality = (p: QualityPreset): number => {
    switch (p) {
      case 'high':
        return 0.85;
      case 'recommended':
        return 0.72;
      case 'extreme':
        return 0.5;
      case 'custom':
        return Math.min(1, Math.max(0.1, customQuality / 100));
    }
  };

  const compressSingleFile = async (
    file: File,
    id: string
  ): Promise<CompressedImageItem> => {
    return new Promise((resolve, reject) => {
      const originalUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = async () => {
        try {
          const originalWidth = img.naturalWidth;
          const originalHeight = img.naturalHeight;

          // Determine scaling if maxDimension is set
          let targetWidth = originalWidth;
          let targetHeight = originalHeight;

          if (maxDimension > 0 && (originalWidth > maxDimension || originalHeight > maxDimension)) {
            if (originalWidth >= originalHeight) {
              targetWidth = maxDimension;
              targetHeight = Math.round((originalHeight * maxDimension) / originalWidth);
            } else {
              targetHeight = maxDimension;
              targetWidth = Math.round((originalWidth * maxDimension) / originalHeight);
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext('2d', { alpha: true });

          if (!ctx) {
            URL.revokeObjectURL(originalUrl);
            throw new Error('Canvas context could not be created');
          }

          // Render image onto canvas with high quality smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          // Determine output MIME type
          let mimeType = file.type;
          let extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';

          if (targetFormat === 'webp') {
            mimeType = 'image/webp';
            extension = 'webp';
          } else if (targetFormat === 'jpeg') {
            mimeType = 'image/jpeg';
            extension = 'jpg';
            // Fill white background for JPEG in case of transparency
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = targetWidth;
            tempCanvas.height = targetHeight;
            const tempCtx = tempCanvas.getContext('2d');
            if (tempCtx) {
              tempCtx.fillStyle = '#ffffff';
              tempCtx.fillRect(0, 0, targetWidth, targetHeight);
              tempCtx.drawImage(canvas, 0, 0);
              ctx.drawImage(tempCanvas, 0, 0);
            }
          } else if (targetFormat === 'png') {
            mimeType = 'image/png';
            extension = 'png';
          } else {
            // Keep original, but if PNG and preset is extreme or balanced, WebP offers huge savings
            if (file.type === 'image/png' && preset === 'extreme') {
              mimeType = 'image/webp';
              extension = 'webp';
            }
          }

          const quality = getEffectiveQuality(preset);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                URL.revokeObjectURL(originalUrl);
                reject(new Error('Failed to encode image'));
                return;
              }

              // Anti-bloat protection: If compressed blob is larger than original and dimensions didn't shrink, preserve original
              let finalBlob = blob;
              let compressedSize = blob.size;
              let isAlreadyOptimized = false;

              if (blob.size >= file.size && maxDimension === 0 && targetFormat === 'original') {
                finalBlob = file;
                compressedSize = file.size;
                isAlreadyOptimized = true;
              }

              const compressedUrl = URL.createObjectURL(finalBlob);
              const savedBytes = Math.max(0, file.size - compressedSize);
              const savedPercent = file.size > 0 ? (savedBytes / file.size) * 100 : 0;

              const baseName = file.name.replace(/\.[^/.]+$/, '');
              const newFileName = `${baseName}_compressed.${extension}`;

              resolve({
                id,
                name: newFileName,
                originalSize: file.size,
                compressedSize,
                savedBytes,
                savedPercent,
                originalWidth,
                originalHeight,
                compressedWidth: targetWidth,
                compressedHeight: targetHeight,
                originalUrl,
                compressedUrl,
                blob: finalBlob,
                format: extension.toUpperCase(),
                isProcessing: false,
                isAlreadyOptimized
              });
            },
            mimeType,
            mimeType === 'image/png' ? undefined : quality
          );
        } catch (err) {
          URL.revokeObjectURL(originalUrl);
          reject(err);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(originalUrl);
        reject(new Error(`Failed to load ${file.name}`));
      };

      img.src = originalUrl;
    });
  };

  const handleProcessFiles = async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((f) =>
      f.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|bmp|svg)$/i.test(f.name)
    );

    if (validFiles.length === 0) {
      setError('Please select valid image files (JPG, PNG, WebP, BMP).');
      return;
    }

    setError(null);
    setIsProcessingBatch(true);

    try {
      const newItems: CompressedImageItem[] = [];

      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        const id = `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`;
        try {
          const item = await compressSingleFile(file, id);
          newItems.push(item);
        } catch (itemErr) {
          console.error(`Failed to compress ${file.name}:`, itemErr);
        }
      }

      setItems((prev) => [...prev, ...newItems]);
      if (newItems.length > 0 && !activeCompareId) {
        setActiveCompareId(newItems[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setError('An error occurred during batch compression.');
    } finally {
      setIsProcessingBatch(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        if (target.originalUrl) URL.revokeObjectURL(target.originalUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      const filtered = prev.filter((i) => i.id !== id);
      if (activeCompareId === id) {
        setActiveCompareId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const handleClearAll = () => {
    items.forEach((item) => {
      if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    });
    setItems([]);
    setActiveCompareId(null);
  };

  const handleDownloadSingle = (item: CompressedImageItem) => {
    const a = document.createElement('a');
    a.href = item.compressedUrl;
    a.download = item.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAllZip = async () => {
    if (items.length === 0) return;
    setIsZipping(true);

    try {
      const zip = new JSZip();
      const folder = zip.folder('compressed_images');

      for (const item of items) {
        folder?.file(item.name, item.blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(zipBlob);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `swiftkithub_compressed_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch (err) {
      console.error('ZIP generation error:', err);
      setError('Failed to bundle ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  };

  // Re-compress existing items if user changes preset or format
  const recompressAll = async (newPreset: QualityPreset, newFormat: TargetFormat, newMaxDim: number) => {
    // If user has already loaded items, we keep them or prompt
    // For fast performance, user can drop new files with updated settings
  };

  // Aggregate metrics
  const totalOriginalBytes = items.reduce((acc, curr) => acc + curr.originalSize, 0);
  const totalCompressedBytes = items.reduce((acc, curr) => acc + curr.compressedSize, 0);
  const totalSavedBytes = Math.max(0, totalOriginalBytes - totalCompressedBytes);
  const totalSavedPercent = totalOriginalBytes > 0 ? (totalSavedBytes / totalOriginalBytes) * 100 : 0;

  // Selected item for split comparison
  const activeCompareItem = items.find((i) => i.id === activeCompareId) || (items.length > 0 ? items[0] : null);

  // Split slider mouse/touch drag handler
  const handleSliderMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const pos = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setSliderPos(pos);
  };

  const stickyHud = (
    <div
      className={`fixed top-14 left-0 right-0 z-30 transition-all duration-300 ${
        isHeaderHidden
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      } bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm px-4 py-2.5`}
    >
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div>
            <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Images</span>
            <span className="text-xs font-bold text-[var(--ink)]">{items.length} Files</span>
          </div>
          <div className="h-4 w-px bg-[var(--line)]" />
          <div>
            <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Space Saved</span>
            <span className="text-xs font-bold text-amber-500">
              {formatSize(totalSavedBytes)} ({totalSavedPercent.toFixed(1)}%)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 ? (
            <button
              onClick={handleDownloadAllZip}
              disabled={isZipping}
              className="px-3.5 py-1.5 bg-[#FFC21A] hover:bg-[#FFB300] text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              {isZipping ? 'Zipping...' : `Download All (${items.length})`}
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-[#FFC21A] hover:bg-[#FFB300] text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Select Images
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* 1. Sleek Compact Profile Tabs */}
      <div className="p-3 bg-white border border-[var(--line)] rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5">
            {(['recommended', 'high', 'extreme', 'custom'] as QualityPreset[]).map((p) => (
              <button
                key={p}
                onClick={() => setPreset(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  preset === p
                    ? 'bg-[#FFC21A] text-slate-950 shadow-sm'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-slate-100'
                }`}
              >
                {p === 'recommended' && 'Balanced (Recommended)'}
                {p === 'high' && 'High Quality'}
                {p === 'extreme' && 'Extreme'}
                {p === 'custom' && 'Custom'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-2)]">
            <span className="font-semibold text-[var(--ink-3)] hidden sm:inline">Export As:</span>
            <select
              value={targetFormat}
              onChange={(e) => setTargetFormat(e.target.value as TargetFormat)}
              className="px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--line)] rounded-lg text-xs font-bold text-[var(--ink)] cursor-pointer"
            >
              <option value="original">Original Format</option>
              <option value="webp">WebP (Next-Gen)</option>
              <option value="jpeg">JPG / JPEG</option>
              <option value="png">PNG (Lossless)</option>
            </select>
          </div>
        </div>

        {/* Custom Quality & Max Dimension Drawer (if Custom selected or expanded) */}
        {preset === 'custom' && (
          <div className="pt-3 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="flex justify-between font-bold text-[var(--ink)] mb-1">
                <span>Compression Quality</span>
                <span className="font-mono text-amber-700">{customQuality}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={customQuality}
                onChange={(e) => setCustomQuality(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div>
              <span className="font-bold text-[var(--ink)] block mb-1">Max Pixel Dimension</span>
              <select
                value={maxDimension}
                onChange={(e) => setMaxDimension(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-lg font-medium text-[var(--ink)] cursor-pointer"
              >
                <option value={0}>Original Dimensions (No Resizing)</option>
                <option value={2048}>2048px (E-Commerce / Shopify Standard)</option>
                <option value={1920}>1920px (Full HD Screen Max)</option>
                <option value={1200}>1200px (Blog & Social Feed)</option>
                <option value={800}>800px (Compact Mobile / Thumbnail)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 2. Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed ${
          isDragging
            ? 'border-[#FFC21A] bg-[#FFFDF5] scale-[1.005]'
            : 'border-[var(--line)] hover:border-[#FFC21A] hover:bg-[#FFFDF5]/40'
        } rounded-[24px] p-8 sm:p-10 text-center transition-all bg-white shadow-xs group ${
          isProcessingBatch ? 'opacity-60 pointer-events-none' : ''
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.jpg,.jpeg,.png,.webp,.bmp"
          multiple
          className="hidden"
          onChange={handleFileUpload}
          disabled={isProcessingBatch}
        />

        <div className="w-16 h-16 rounded-2xl bg-[#FFF8E1] border border-[#FFC21A]/30 text-amber-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform shadow-xs">
          {isProcessingBatch ? (
            <RefreshCw className="w-8 h-8 animate-spin text-amber-600" />
          ) : (
            <UploadCloud className="w-8 h-8 text-amber-600" />
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-[var(--ink)] mb-2 font-display">
          {isProcessingBatch ? 'Optimizing Images in Memory...' : 'Drop Images Here to Compress'}
        </h3>

        <p className="text-xs sm:text-sm text-[var(--ink-2)] max-w-md mx-auto mb-5 leading-relaxed">
          PNG, JPG, WebP, BMP up to 50MB each. Process single images or batch upload dozens at once.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessingBatch}
            className="w-full sm:w-auto px-7 py-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.99] text-slate-950 font-bold text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileImage className="w-4 h-4" />
            Select Image Files
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 pt-6 mt-6 border-t border-[var(--line)] text-xs text-[var(--ink-3)]">
          <span>Batch Support</span>
          <span>•</span>
          <span>100% In-Browser Privacy</span>
          <span>•</span>
          <span>Zero Server Uploads</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3. Batch Items List */}
      {items.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Processed Queue ({items.length})
            </span>
            <button
              onClick={handleClearAll}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin">
            {items.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 bg-white ${
                  activeCompareId === item.id ? 'border-amber-400 shadow-sm ring-1 ring-amber-300' : 'border-[var(--line)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.compressedUrl}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-50"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[var(--ink)] truncate max-w-[180px] sm:max-w-xs">
                      {item.name}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] font-mono mt-0.5">
                      <span className="text-[var(--ink-3)] line-through">{formatSize(item.originalSize)}</span>
                      <ChevronRight className="w-3 h-3 text-[var(--ink-3)]" />
                      <span className="font-bold text-amber-700">{formatSize(item.compressedSize)}</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                        -{item.savedPercent.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setActiveCompareId(item.id)}
                    title="Compare Before & After"
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                      activeCompareId === item.id
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Compare</span>
                  </button>

                  <button
                    onClick={() => handleDownloadSingle(item)}
                    title="Download File"
                    className="p-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    title="Remove File"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const resultPanel = (
    <div className="space-y-6 text-left">
      {/* 1. Overall Batch Savings Metrics */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-amber-800 uppercase tracking-wider">
              Batch Space Reduction
            </span>
          </div>
          <span className="text-xs font-bold text-[var(--ink-3)] font-mono">
            {items.length} {items.length === 1 ? 'Image' : 'Images'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
            <span className="text-[10px] text-[var(--ink-3)] block uppercase tracking-wider font-semibold">
              Original Size
            </span>
            <span className="text-lg font-bold text-[var(--ink)] mt-0.5 block font-mono">
              {formatSize(totalOriginalBytes)}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-800 block uppercase tracking-wider font-semibold">
                Optimized
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                -{totalSavedPercent.toFixed(1)}%
              </span>
            </div>
            <span className="text-lg font-bold text-amber-800 mt-0.5 block font-mono">
              {formatSize(totalCompressedBytes)}
            </span>
          </div>
        </div>

        {/* Space Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-[var(--ink-3)] font-medium">
            <span>Payload Retained</span>
            <span className="font-bold text-emerald-700">
              {formatSize(totalSavedBytes)} Saved
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-amber-500 transition-all duration-500"
              style={{
                width: `${items.length > 0 ? Math.max(8, 100 - totalSavedPercent) : 100}%`
              }}
              title="Compressed Size"
            />
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${items.length > 0 ? totalSavedPercent : 0}%`
              }}
              title="Saved Size"
            />
          </div>
        </div>

        {items.length > 0 && (
          <button
            onClick={handleDownloadAllZip}
            disabled={isZipping}
            className="w-full h-12 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.99] text-slate-950 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <Archive className="w-4 h-4" />
            {isZipping ? 'Generating ZIP...' : `Download All Images (${formatSize(totalCompressedBytes)})`}
          </button>
        )}
      </div>

      {/* 2. Interactive Before / After Split Comparison Slider */}
      {activeCompareItem ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-600" />
              <h4 className="font-display font-bold text-base text-[var(--ink)]">
                Live Before / After Visual Inspection
              </h4>
            </div>
            <span className="text-xs font-mono text-[var(--ink-3)]">
              {sliderPos.toFixed(0)}% Split
            </span>
          </div>

          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            Drag the slider divider to inspect text sharpness, edge clarity, and compression artifacts in real time.
          </p>

          <div
            ref={sliderContainerRef}
            onMouseDown={(e) => {
              const handleMouseMove = (moveEvent: MouseEvent) => {
                handleSliderMove(moveEvent.clientX);
              };
              const handleMouseUp = () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleMouseUp);
              };
              window.addEventListener('mousemove', handleMouseMove);
              window.addEventListener('mouseup', handleMouseUp);
              handleSliderMove(e.clientX);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                handleSliderMove(e.touches[0].clientX);
              }
            }}
            className="relative w-full h-[320px] sm:h-[400px] rounded-2xl overflow-hidden select-none cursor-ew-resize border border-slate-200 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"
          >
            {/* Compressed / Right Image (Base) */}
            <img
              src={activeCompareItem.compressedUrl}
              alt="Compressed preview"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
            <div className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow-sm font-mono z-10">
              Compressed ({formatSize(activeCompareItem.compressedSize)})
            </div>

            {/* Original / Left Image (Clipped) */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src={activeCompareItem.originalUrl}
                alt="Original preview"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                style={{
                  width: sliderContainerRef.current ? sliderContainerRef.current.clientWidth : '100%',
                  maxWidth: 'none'
                }}
              />
              <div className="absolute bottom-3 left-3 bg-amber-500 text-slate-950 text-[10px] font-bold px-2.5 py-1 rounded-md shadow-sm font-mono z-10">
                Original ({formatSize(activeCompareItem.originalSize)})
              </div>
            </div>

            {/* Vertical Divider Bar */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#FFC21A] border-2 border-white shadow-md flex items-center justify-center text-slate-950 font-bold text-xs pointer-events-auto cursor-ew-resize">
                ⇄
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--ink-3)] font-mono pt-1">
            <span>Original: {activeCompareItem.originalWidth}×{activeCompareItem.originalHeight}</span>
            <span>Optimized: {activeCompareItem.compressedWidth}×{activeCompareItem.compressedHeight}</span>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
            <Zap className="w-4 h-4 text-amber-500" />
            Client-Side Image Optimization Architecture
          </div>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            SwiftKitHub compresses images locally inside your browser using HTML5 Canvas and native WebP/MozJPEG encoders. Your personal photos, receipts, and e-commerce assets are never sent to external servers.
          </p>
          <div className="flex items-center gap-3 pt-2 text-[11px] text-[var(--ink-3)] border-t border-[var(--line)]">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Zero Upload Wait
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 100% Private Sandbox
            </span>
          </div>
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
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">
              Active Preset:
            </span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg capitalize">
              {preset === 'recommended' ? 'Balanced (Recommended)' : preset}
            </span>
            {items.length > 0 && (
              <span className="text-xs font-mono font-bold text-emerald-700">
                {items.length} {items.length === 1 ? 'file ready' : 'files ready'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% In-Browser • Air-Gapped Privacy</span>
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
