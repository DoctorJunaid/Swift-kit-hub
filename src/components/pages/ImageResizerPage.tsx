import React, { useState, useRef, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Image, Upload, Download, Check, ShieldCheck, Sparkles, Lock, Unlock, RefreshCw, Trash2 } from 'lucide-react';

interface ImageResizerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface LoadedImage {
  id: string;
  name: string;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  targetWidth: number;
  targetHeight: number;
  src: string;
  resizedBlobUrl?: string;
  resizedSize?: number;
}

const COMMON_PRESETS = [
  { label: 'Full HD (1920x1080)', w: 1920, h: 1080 },
  { label: 'Instagram Square (1080x1080)', w: 1080, h: 1080 },
  { label: 'Instagram Portrait (1080x1350)', w: 1080, h: 1350 },
  { label: 'Twitter / Web Banner (1200x675)', w: 1200, h: 675 },
  { label: 'Thumbnail (400x400)', w: 400, h: 400 },
];

export const ImageResizerPage: React.FC<ImageResizerPageProps> = ({ route }) => {
  const [images, setImages] = useState<LoadedImage[]>([]);
  const [scaleMode, setScaleMode] = useState<'dimensions' | 'percentage'>('dimensions');
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [targetWidth, setTargetWidth] = useState<number | string>(1080);
  const [targetHeight, setTargetHeight] = useState<number | string>(1080);
  const [scalePercentage, setScalePercentage] = useState<number>(50);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/webp');
  const [quality, setQuality] = useState<number>(0.9);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: LoadedImage[] = [];
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        img.onload = () => {
          const w = img.naturalWidth;
          const h = img.naturalHeight;
          const numTW = typeof targetWidth === 'number' ? targetWidth : parseInt(targetWidth) || w;
          const numTH = typeof targetHeight === 'number' ? targetHeight : parseInt(targetHeight) || h;
          setImages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              name: file.name,
              originalWidth: w,
              originalHeight: h,
              originalSize: file.size,
              targetWidth: numTW,
              targetHeight: lockAspect && numTW ? Math.round((numTW * h) / w) : numTH,
              src: event.target?.result as string,
            },
          ]);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleWidthChange = (valStr: string) => {
    let raw = valStr;
    if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
    setTargetWidth(raw);
    const w = parseInt(raw);
    if (!isNaN(w) && w > 0 && lockAspect && images.length > 0 && images[0].originalWidth > 0) {
      const ratio = images[0].originalHeight / images[0].originalWidth;
      setTargetHeight(Math.round(w * ratio));
    }
  };

  const handleHeightChange = (valStr: string) => {
    let raw = valStr;
    if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
    setTargetHeight(raw);
    const h = parseInt(raw);
    if (!isNaN(h) && h > 0 && lockAspect && images.length > 0 && images[0].originalHeight > 0) {
      const ratio = images[0].originalWidth / images[0].originalHeight;
      setTargetWidth(Math.round(h * ratio));
    }
  };

  const processAllImages = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);

    const numTargetW = typeof targetWidth === 'number' ? targetWidth : parseInt(targetWidth) || 1080;
    const numTargetH = typeof targetHeight === 'number' ? targetHeight : parseInt(targetHeight) || 1080;

    const updated = await Promise.all(
      images.map(async (imgItem) => {
        return new Promise<LoadedImage>((resolve) => {
          const img = new window.Image();
          img.onload = () => {
            let finalW = numTargetW;
            let finalH = numTargetH;

            if (scaleMode === 'percentage') {
              finalW = Math.round((imgItem.originalWidth * scalePercentage) / 100);
              finalH = Math.round((imgItem.originalHeight * scalePercentage) / 100);
            } else if (lockAspect) {
              const ratio = imgItem.originalHeight / imgItem.originalWidth;
              finalH = Math.round(finalW * ratio);
            }

            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, finalW);
            canvas.height = Math.max(1, finalH);
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(img, 0, 0, finalW, finalH);
            }

            canvas.toBlob(
              (blob) => {
                if (blob) {
                  const url = URL.createObjectURL(blob);
                  resolve({
                    ...imgItem,
                    targetWidth: finalW,
                    targetHeight: finalH,
                    resizedBlobUrl: url,
                    resizedSize: blob.size,
                  });
                } else {
                  resolve(imgItem);
                }
              },
              outputFormat,
              quality
            );
          };
          img.src = imgItem.src;
        });
      })
    );

    setImages(updated);
    setIsProcessing(false);
  };

  const downloadImage = (imgItem: LoadedImage) => {
    if (!imgItem.resizedBlobUrl) return;
    const a = document.createElement('a');
    a.href = imgItem.resizedBlobUrl;
    const ext = outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';
    const baseName = imgItem.name.replace(/\.[^/.]+$/, '');
    a.download = `${baseName}-${imgItem.targetWidth}x${imgItem.targetHeight}.${ext}`;
    a.click();
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Image Engine V2"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Image className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">{images.length}</span>
              <span className="text-xs text-slate-400 font-mono">
                {images.length === 1 ? 'Photo Loaded' : 'Photos Loaded'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-amber-400 hidden sm:inline">
              {scaleMode === 'dimensions' ? `${targetWidth}x${targetHeight} px` : `${scalePercentage}% Scale`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={processAllImages}
              disabled={images.length === 0 || isProcessing}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Resizing...' : 'Resize Batch'}</span>
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Resolution Presets:
          </span>
          {COMMON_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setScaleMode('dimensions');
                setTargetWidth(p.w);
                setTargetHeight(p.h);
              }}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label.split(' ')[0]} ({p.w}&times;{p.h})
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          {/* Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-800 hover:border-amber-400/60 bg-slate-950/60 rounded-xl p-8 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Upload className="w-10 h-10 text-amber-400 mx-auto mb-2" />
            <span className="text-sm font-semibold text-white block">
              Click or Drag & Drop Images Here
            </span>
            <span className="text-xs text-slate-400 block mt-1">
              Supports JPG, PNG, and WebP (Batch processing enabled)
            </span>
          </div>

          {/* Mode Switcher */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-bold">Resizing Mode:</span>
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-slate-800">
                <button
                  onClick={() => setScaleMode('dimensions')}
                  className={`px-3 py-1 rounded ${scaleMode === 'dimensions' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'}`}
                >
                  By Pixels
                </button>
                <button
                  onClick={() => setScaleMode('percentage')}
                  className={`px-3 py-1 rounded ${scaleMode === 'percentage' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'}`}
                >
                  By Percentage
                </button>
              </div>
            </div>

            {scaleMode === 'dimensions' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Target Width (px)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="1080"
                      value={targetWidth}
                      onChange={(e) => handleWidthChange(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400 rounded px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Target Height (px)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="1080"
                      value={targetHeight}
                      onChange={(e) => handleHeightChange(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400 rounded px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => setLockAspect(!lockAspect)}
                    className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300"
                  >
                    {lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    <span>{lockAspect ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5 text-slate-300">
                  <span>Scale Percentage</span>
                  <span className="text-amber-400 font-bold">{scalePercentage}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="200"
                  value={scalePercentage}
                  onChange={(e) => setScalePercentage(Number(e.target.value))}
                  className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
                />
              </div>
            )}

            {/* Format & Quality */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800">
              <div>
                <label className="text-slate-400 block mb-1">Output Format</label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as typeof outputFormat)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-white"
                >
                  <option value="image/webp">WebP (Smallest)</option>
                  <option value="image/jpeg">JPEG (Standard)</option>
                  <option value="image/png">PNG (Lossless)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Quality: {Math.round(quality * 100)}%</label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-amber-400 bg-slate-900 rounded cursor-pointer mt-2"
                />
              </div>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Batch Image Queue
            </h2>
            {images.length > 0 && (
              <button
                onClick={() => setImages([])}
                className="text-xs text-rose-400 hover:text-rose-300 font-mono flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            )}
          </div>

          {images.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {images.map((imgItem) => (
                <div
                  key={imgItem.id}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs flex items-center gap-3"
                >
                  <img
                    src={imgItem.resizedBlobUrl || imgItem.src}
                    alt={imgItem.name}
                    className="w-16 h-16 rounded object-cover border border-slate-800 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-white font-bold block truncate">{imgItem.name}</span>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Original: {imgItem.originalWidth}&times;{imgItem.originalHeight} ({formatBytes(imgItem.originalSize)})
                    </div>
                    {imgItem.resizedBlobUrl ? (
                      <div className="text-[11px] text-emerald-400 mt-0.5 font-bold">
                        Resized: {imgItem.targetWidth}&times;{imgItem.targetHeight} ({formatBytes(imgItem.resizedSize || 0)})
                      </div>
                    ) : (
                      <div className="text-[11px] text-amber-400 mt-0.5">Pending Batch Resize</div>
                    )}
                  </div>
                  <div>
                    {imgItem.resizedBlobUrl ? (
                      <button
                        onClick={() => downloadImage(imgItem)}
                        className="p-2 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors"
                        title="Download Resized Photo"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={processAllImages}
                        className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-amber-400 text-slate-300 text-[11px]"
                      >
                        Resize
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-xs text-slate-500">
              No images loaded. Upload photos to start batch resizing.
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>All image resizing executes client-side on HTML5 Canvas. Zero uploads.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="image-resizer" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default ImageResizerPage;
