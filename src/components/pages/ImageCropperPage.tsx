import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Crop,
  Download,
  Upload,
  RotateCw,
  Maximize2,
  Sliders,
  CheckCircle2,
  ShieldCheck,
  Image as ImageIcon,
  Check
} from 'lucide-react';

interface ImageCropperPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type AspectRatioType = 'free' | '1:1' | '16:9' | '9:16' | '4:5' | '4:3';

export const ImageCropperPage: React.FC<ImageCropperPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('photo');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>('1:1');
  const [quality, setQuality] = useState<number>(92);
  const [format, setFormat] = useState<'png' | 'jpeg' | 'webp'>('jpeg');
  const [rotation, setRotation] = useState<number>(0);

  // Crop Coordinates in percentages [0-100]
  const [cropBox, setCropBox] = useState<{ x: number; y: number; width: number; height: number }>({
    x: 10,
    y: 10,
    width: 80,
    height: 80
  });

  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(null);
  const [croppedSize, setCroppedSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // File Upload Handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name.replace(/\.[^/.]+$/, ''));
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setRotation(0);
  };

  // Adjust crop aspect ratio
  useEffect(() => {
    if (aspectRatio === 'free') return;
    const ratioMap: Record<string, number> = {
      '1:1': 1,
      '16:9': 16 / 9,
      '9:16': 9 / 16,
      '4:5': 4 / 5,
      '4:3': 4 / 3
    };
    const r = ratioMap[aspectRatio] || 1;

    setCropBox((prev) => {
      let w = prev.width;
      let h = w / r;
      if (h > 90) {
        h = 90;
        w = h * r;
      }
      return {
        x: Math.max(0, Math.min(100 - w, prev.x)),
        y: Math.max(0, Math.min(100 - h, prev.y)),
        width: Math.min(100, w),
        height: Math.min(100, h)
      };
    });
  }, [aspectRatio]);

  // Execute Canvas Crop
  useEffect(() => {
    if (!imageSrc || !imageRef.current) return;
    const img = imageRef.current;

    const renderCrop = () => {
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!nw || !nh) return;

      setNaturalSize({ width: nw, height: nh });

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sx = (cropBox.x / 100) * nw;
      const sy = (cropBox.y / 100) * nh;
      const sw = (cropBox.width / 100) * nw;
      const sh = (cropBox.height / 100) * nh;

      canvas.width = Math.round(sw);
      canvas.height = Math.round(sh);
      setCroppedSize({ width: canvas.width, height: canvas.height });

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

      const mime = `image/${format}`;
      const dataUrl = canvas.toDataURL(mime, quality / 100);
      setCroppedPreviewUrl(dataUrl);
    };

    if (img.complete) {
      renderCrop();
    } else {
      img.onload = renderCrop;
    }
  }, [imageSrc, cropBox, format, quality, rotation]);

  const handleDownload = () => {
    if (!croppedPreviewUrl) return;
    const a = document.createElement('a');
    a.href = croppedPreviewUrl;
    a.download = `${imageName}-cropped.${format === 'jpeg' ? 'jpg' : format}`;
    a.click();
  };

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
            <Crop className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {croppedSize.width} × {croppedSize.height} px • Aspect: {aspectRatio}
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              100% In-Browser HTML5 Canvas • Zero Watermarks
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            disabled={!croppedPreviewUrl}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] disabled:opacity-50 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Cropped</span>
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
          Upload Image to Crop
        </h2>

        <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[var(--line)] rounded-2xl hover:border-amber-500 cursor-pointer transition-colors bg-[var(--surface)]">
          <ImageIcon className="w-8 h-8 text-[var(--ink-3)] mb-2" />
          <span className="text-xs font-bold text-[var(--ink)]">
            Click to upload or drag &amp; drop photo
          </span>
          <span className="text-[11px] text-[var(--ink-3)] mt-0.5">
            PNG, JPG, JPEG, WebP • 100% Client-Side
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {/* Aspect Ratio & Settings */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          Aspect Ratio &amp; Export Format
        </h3>

        {/* Aspect Ratio Buttons */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[var(--ink)]">Aspect Ratio Preset</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: '1:1', label: '1:1 Square' },
              { id: '16:9', label: '16:9 Landscape' },
              { id: '9:16', label: '9:16 Stories' },
              { id: '4:5', label: '4:5 Portrait' },
              { id: '4:3', label: '4:3 Classic' },
              { id: 'free', label: 'Freeform' }
            ].map((ratio) => (
              <button
                key={ratio.id}
                type="button"
                onClick={() => setAspectRatio(ratio.id as any)}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  aspectRatio === ratio.id
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        {/* Format Selector */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[var(--line)]">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Output Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as any)}
              className="w-full p-2.5 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
            >
              <option value="jpeg">JPG / JPEG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP (Next-Gen)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink)]">Quality: {quality}%</label>
            <input
              type="range"
              min={60}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer pt-2"
            />
          </div>
        </div>
      </div>
    </div>
  );

  // Right Result Panel
  const resultPanel = (
    <div className="space-y-6">
      {/* Visual Crop Stage */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
            <Crop className="w-3.5 h-3.5 text-amber-500" />
            Interactive Crop Stage
          </span>
          {croppedSize.width > 0 && (
            <span className="text-xs font-mono font-bold text-amber-600">
              {croppedSize.width} × {croppedSize.height} px
            </span>
          )}
        </div>

        {imageSrc ? (
          <div className="space-y-4">
            <div className="relative max-h-80 flex items-center justify-center bg-slate-900 rounded-2xl overflow-hidden p-2">
              <img
                ref={imageRef}
                src={imageSrc}
                alt="Source preview"
                className="max-h-72 max-w-full object-contain select-none"
              />
            </div>

            {/* Cropped Preview */}
            {croppedPreviewUrl && (
              <div className="p-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] space-y-3">
                <div className="text-xs font-bold text-[var(--ink)]">Cropped Result Preview:</div>
                <div className="max-h-60 flex items-center justify-center bg-slate-950/5 rounded-xl p-2">
                  <img
                    src={croppedPreviewUrl}
                    alt="Cropped output"
                    className="max-h-52 object-contain rounded-lg shadow-sm"
                  />
                </div>
                <button
                  onClick={handleDownload}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Cropped Photo</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-[var(--ink-3)]">
            Upload an image to start cropping to exact dimensions.
          </div>
        )}
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Watermarks
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Your photography is processed locally via HTML5 Canvas. Photos are never uploaded or stored on any server. Free forever without branding watermarks.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => {
        setImageSrc(null);
        setCroppedPreviewUrl(null);
      }}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Quick Ratio:</span>
            {['1:1', '16:9', '9:16', '4:5'].map((r) => (
              <button
                key={r}
                onClick={() => setAspectRatio(r as any)}
                className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
              >
                {r}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zero Watermarks • Full Lossless Canvas Export</span>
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