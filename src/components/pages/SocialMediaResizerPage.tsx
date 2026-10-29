import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap,
  Sliders,
  Eye,
  Archive,
  Layers,
  ChevronRight,
  Maximize2,
  Move,
  Grid,
  Sparkles,
  FileImage,
  Trash2
} from 'lucide-react';
import JSZip from 'jszip';

interface SocialMediaResizerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export type PlatformKey =
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'linkedin'
  | 'twitter'
  | 'facebook'
  | 'ecommerce'
  | 'custom';

export type FramingMode = 'blur-fit' | 'solid-fit' | 'fill-crop' | 'stretch';
export type ExportFormat = 'image/webp' | 'image/jpeg' | 'image/png';

export interface SocialPreset {
  id: string;
  platform: PlatformKey;
  label: string;
  sublabel: string;
  width: number;
  height: number;
  ratioLabel: string;
}

export const SOCIAL_PRESETS: SocialPreset[] = [
  // Instagram
  { id: 'ig-square', platform: 'instagram', label: 'Instagram Square', sublabel: 'Feed Post', width: 1080, height: 1080, ratioLabel: '1:1' },
  { id: 'ig-portrait', platform: 'instagram', label: 'Instagram Portrait', sublabel: 'Optimal Feed Reach', width: 1080, height: 1350, ratioLabel: '4:5' },
  { id: 'ig-story', platform: 'instagram', label: 'Instagram Story / Reel', sublabel: 'Full Screen Mobile', width: 1080, height: 1920, ratioLabel: '9:16' },
  { id: 'ig-landscape', platform: 'instagram', label: 'Instagram Landscape', sublabel: 'Feed Post', width: 1080, height: 566, ratioLabel: '1.91:1' },

  // YouTube
  { id: 'yt-thumb', platform: 'youtube', label: 'YouTube Thumbnail', sublabel: 'HD Video Cover', width: 1280, height: 720, ratioLabel: '16:9' },
  { id: 'yt-banner', platform: 'youtube', label: 'YouTube Channel Banner', sublabel: 'Desktop & TV Header', width: 2560, height: 1440, ratioLabel: '16:9' },
  { id: 'yt-avatar', platform: 'youtube', label: 'YouTube Profile Avatar', sublabel: 'Channel Icon', width: 800, height: 800, ratioLabel: '1:1' },

  // TikTok
  { id: 'tt-cover', platform: 'tiktok', label: 'TikTok Video Cover', sublabel: 'Feed Preview', width: 1080, height: 1920, ratioLabel: '9:16' },
  { id: 'tt-avatar', platform: 'tiktok', label: 'TikTok Profile Avatar', sublabel: 'Account Icon', width: 200, height: 200, ratioLabel: '1:1' },

  // LinkedIn
  { id: 'li-post', platform: 'linkedin', label: 'LinkedIn Post', sublabel: 'Feed Landscape', width: 1200, height: 627, ratioLabel: '1.91:1' },
  { id: 'li-square', platform: 'linkedin', label: 'LinkedIn Square', sublabel: 'Feed Carousel / Post', width: 1200, height: 1200, ratioLabel: '1:1' },
  { id: 'li-banner', platform: 'linkedin', label: 'LinkedIn Banner', sublabel: 'Personal & Company Cover', width: 1584, height: 396, ratioLabel: '4:1' },

  // Twitter / X
  { id: 'x-post', platform: 'twitter', label: 'X (Twitter) Post', sublabel: 'Feed Image', width: 1600, height: 900, ratioLabel: '16:9' },
  { id: 'x-header', platform: 'twitter', label: 'X (Twitter) Header', sublabel: 'Profile Banner', width: 1500, height: 500, ratioLabel: '3:1' },

  // Facebook
  { id: 'fb-post', platform: 'facebook', label: 'Facebook Feed Post', sublabel: 'Desktop & Mobile Feed', width: 1200, height: 630, ratioLabel: '1.91:1' },
  { id: 'fb-cover', platform: 'facebook', label: 'Facebook Page Cover', sublabel: 'Header Banner', width: 820, height: 312, ratioLabel: '2.63:1' },
  { id: 'fb-story', platform: 'facebook', label: 'Facebook Story', sublabel: 'Vertical Story', width: 1080, height: 1920, ratioLabel: '9:16' },

  // E-Commerce
  { id: 'ecom-square-hd', platform: 'ecommerce', label: 'Shopify HD Product', sublabel: 'Square Zoom Standard', width: 2048, height: 2048, ratioLabel: '1:1' },
  { id: 'ecom-square', platform: 'ecommerce', label: 'Standard Product Photo', sublabel: 'Marketplace Feed', width: 1024, height: 1024, ratioLabel: '1:1' },
  { id: 'ecom-banner', platform: 'ecommerce', label: 'Collection Hero Banner', sublabel: 'Storefront Header', width: 1600, height: 900, ratioLabel: '16:9' }
];

export const SocialMediaResizerPage: React.FC<SocialMediaResizerPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Image source state
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [sourceDimensions, setSourceDimensions] = useState<{ width: number; height: number } | null>(null);
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingZip, setIsProcessingZip] = useState(false);

  // Preset & Sizing state
  const [activePlatform, setActivePlatform] = useState<PlatformKey>('instagram');
  const [activePresetId, setActivePresetId] = useState<string>('ig-portrait');
  const [customWidth, setCustomWidth] = useState<number | string>(1080);
  const [customHeight, setCustomHeight] = useState<number | string>(1080);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);

  // Framing & Adjustment state
  const [framingMode, setFramingMode] = useState<FramingMode>('blur-fit');
  const [solidBgColor, setSolidBgColor] = useState<string>('#ffffff');
  const [zoomLevel, setZoomLevel] = useState<number>(100); // 100% to 250%
  const [panX, setPanX] = useState<number>(0); // -100 to +100
  const [panY, setPanY] = useState<number>(0); // -100 to +100
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Export state
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/webp');
  const [exportQuality, setExportQuality] = useState<number>(90); // 60 to 100

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingCanvasRef = useRef<boolean>(false);
  const dragStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Get active dimensions
  const getTargetDimensions = useCallback((): { width: number; height: number } => {
    if (activePlatform === 'custom') {
      return {
        width: Math.max(10, Math.min(8000, Number(customWidth) || 1080)),
        height: Math.max(10, Math.min(8000, Number(customHeight) || 1080))
      };
    }
    const preset = SOCIAL_PRESETS.find(p => p.id === activePresetId);
    if (preset) {
      return { width: preset.width, height: preset.height };
    }
    return { width: 1080, height: 1080 };
  }, [activePlatform, activePresetId, customWidth, customHeight]);

  // Load File
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP, SVG, BMP).');
      return;
    }
    setSourceFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setSourceDataUrl(dataUrl);
      const img = new Image();
      img.onload = () => {
        setSourceImg(img);
        setSourceDimensions({ width: img.naturalWidth, height: img.naturalHeight });
        setPanX(0);
        setPanY(0);
        setZoomLevel(100);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Render Canvas
  const renderPreview = useCallback(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !sourceImg) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: targetW, height: targetH } = getTargetDimensions();

    // Set canvas dimensions to target
    canvas.width = targetW;
    canvas.height = targetH;

    ctx.clearRect(0, 0, targetW, targetH);

    const srcW = sourceImg.naturalWidth;
    const srcH = sourceImg.naturalHeight;
    const zoomMultiplier = zoomLevel / 100;

    if (framingMode === 'blur-fit') {
      // 1. Draw blurred, scaled-up background
      ctx.save();
      const scaleBg = Math.max(targetW / srcW, targetH / srcH) * 1.25;
      const bgW = srcW * scaleBg;
      const bgH = srcH * scaleBg;
      const bgX = (targetW - bgW) / 2;
      const bgY = (targetH - bgH) / 2;

      ctx.filter = 'blur(35px) brightness(0.75)';
      ctx.drawImage(sourceImg, bgX, bgY, bgW, bgH);
      ctx.restore();

      // 2. Draw sharp foreground image contained
      const scaleFg = Math.min(targetW / srcW, targetH / srcH) * zoomMultiplier;
      const fgW = srcW * scaleFg;
      const fgH = srcH * scaleFg;
      const offsetX = (panX / 100) * (targetW / 2);
      const offsetY = (panY / 100) * (targetH / 2);
      const fgX = (targetW - fgW) / 2 + offsetX;
      const fgY = (targetH - fgH) / 2 + offsetY;

      ctx.drawImage(sourceImg, fgX, fgY, fgW, fgH);
    } else if (framingMode === 'solid-fit') {
      // 1. Fill solid background
      ctx.fillStyle = solidBgColor;
      ctx.fillRect(0, 0, targetW, targetH);

      // 2. Draw contained foreground image
      const scaleFg = Math.min(targetW / srcW, targetH / srcH) * zoomMultiplier;
      const fgW = srcW * scaleFg;
      const fgH = srcH * scaleFg;
      const offsetX = (panX / 100) * (targetW / 2);
      const offsetY = (panY / 100) * (targetH / 2);
      const fgX = (targetW - fgW) / 2 + offsetX;
      const fgY = (targetH - fgH) / 2 + offsetY;

      ctx.drawImage(sourceImg, fgX, fgY, fgW, fgH);
    } else if (framingMode === 'fill-crop') {
      // Image covers entire canvas (cover)
      const scaleCover = Math.max(targetW / srcW, targetH / srcH) * zoomMultiplier;
      const drawW = srcW * scaleCover;
      const drawH = srcH * scaleCover;
      const offsetX = (panX / 100) * ((drawW - targetW) / 2 || targetW / 4);
      const offsetY = (panY / 100) * ((drawH - targetH) / 2 || targetH / 4);
      const drawX = (targetW - drawW) / 2 + offsetX;
      const drawY = (targetH - drawH) / 2 + offsetY;

      ctx.drawImage(sourceImg, drawX, drawY, drawW, drawH);
    } else if (framingMode === 'stretch') {
      // Stretch to exact bounds
      ctx.drawImage(sourceImg, 0, 0, targetW, targetH);
    }

    // Grid Overlay
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = Math.max(1, Math.round(targetW / 600));

      // Rule of thirds lines
      ctx.beginPath();
      // Vertical lines
      ctx.moveTo(targetW / 3, 0);
      ctx.lineTo(targetW / 3, targetH);
      ctx.moveTo((targetW * 2) / 3, 0);
      ctx.lineTo((targetW * 2) / 3, targetH);
      // Horizontal lines
      ctx.moveTo(0, targetH / 3);
      ctx.lineTo(targetW, targetH / 3);
      ctx.moveTo(0, (targetH * 2) / 3);
      ctx.lineTo(targetW, (targetH * 2) / 3);
      ctx.stroke();

      // Outer border guide
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.strokeRect(0, 0, targetW, targetH);
      ctx.restore();
    }
  }, [
    sourceImg,
    framingMode,
    solidBgColor,
    zoomLevel,
    panX,
    panY,
    showGrid,
    getTargetDimensions
  ]);

  useEffect(() => {
    renderPreview();
  }, [renderPreview]);

  // Export Single Image
  const handleExportSingle = () => {
    if (!sourceImg) return;
    const { width: targetW, height: targetH } = getTargetDimensions();

    // Create offscreen canvas without grid guide
    const offCanvas = document.createElement('canvas');
    offCanvas.width = targetW;
    offCanvas.height = targetH;
    const ctx = offCanvas.getContext('2d');
    if (!ctx) return;

    const srcW = sourceImg.naturalWidth;
    const srcH = sourceImg.naturalHeight;
    const zoomMultiplier = zoomLevel / 100;

    if (framingMode === 'blur-fit') {
      ctx.save();
      const scaleBg = Math.max(targetW / srcW, targetH / srcH) * 1.25;
      const bgW = srcW * scaleBg;
      const bgH = srcH * scaleBg;
      const bgX = (targetW - bgW) / 2;
      const bgY = (targetH - bgH) / 2;
      ctx.filter = 'blur(35px) brightness(0.75)';
      ctx.drawImage(sourceImg, bgX, bgY, bgW, bgH);
      ctx.restore();

      const scaleFg = Math.min(targetW / srcW, targetH / srcH) * zoomMultiplier;
      const fgW = srcW * scaleFg;
      const fgH = srcH * scaleFg;
      const offsetX = (panX / 100) * (targetW / 2);
      const offsetY = (panY / 100) * (targetH / 2);
      ctx.drawImage(sourceImg, (targetW - fgW) / 2 + offsetX, (targetH - fgH) / 2 + offsetY, fgW, fgH);
    } else if (framingMode === 'solid-fit') {
      ctx.fillStyle = solidBgColor;
      ctx.fillRect(0, 0, targetW, targetH);

      const scaleFg = Math.min(targetW / srcW, targetH / srcH) * zoomMultiplier;
      const fgW = srcW * scaleFg;
      const fgH = srcH * scaleFg;
      const offsetX = (panX / 100) * (targetW / 2);
      const offsetY = (panY / 100) * (targetH / 2);
      ctx.drawImage(sourceImg, (targetW - fgW) / 2 + offsetX, (targetH - fgH) / 2 + offsetY, fgW, fgH);
    } else if (framingMode === 'fill-crop') {
      const scaleCover = Math.max(targetW / srcW, targetH / srcH) * zoomMultiplier;
      const drawW = srcW * scaleCover;
      const drawH = srcH * scaleCover;
      const offsetX = (panX / 100) * ((drawW - targetW) / 2 || targetW / 4);
      const offsetY = (panY / 100) * ((drawH - targetH) / 2 || targetH / 4);
      ctx.drawImage(sourceImg, (targetW - drawW) / 2 + offsetX, (targetH - drawH) / 2 + offsetY, drawW, drawH);
    } else if (framingMode === 'stretch') {
      ctx.drawImage(sourceImg, 0, 0, targetW, targetH);
    }

    const quality = exportQuality / 100;
    const mime = exportFormat;
    const ext = mime === 'image/webp' ? 'webp' : mime === 'image/jpeg' ? 'jpg' : 'png';
    const baseName = sourceFile?.name.replace(/\.[^/.]+$/, '') || 'resized-image';
    const presetLabel = activePlatform === 'custom' ? `${targetW}x${targetH}` : activePresetId;

    offCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}-${presetLabel}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      mime,
      quality
    );
  };

  // Export Batch ZIP for All Social Formats
  const handleExportAllPresetsZip = async () => {
    if (!sourceImg) return;
    setIsProcessingZip(true);

    try {
      const zip = new JSZip();
      const baseName = sourceFile?.name.replace(/\.[^/.]+$/, '') || 'social-pack';
      const folder = zip.folder(`${baseName}-social-kit`);

      const topPresets = SOCIAL_PRESETS.filter(p =>
        ['ig-square', 'ig-portrait', 'ig-story', 'yt-thumb', 'li-post', 'x-post'].includes(p.id)
      );

      for (const preset of topPresets) {
        const offCanvas = document.createElement('canvas');
        offCanvas.width = preset.width;
        offCanvas.height = preset.height;
        const ctx = offCanvas.getContext('2d');
        if (!ctx) continue;

        const srcW = sourceImg.naturalWidth;
        const srcH = sourceImg.naturalHeight;

        // Use smart blur background for high-end look
        ctx.save();
        const scaleBg = Math.max(preset.width / srcW, preset.height / srcH) * 1.25;
        const bgW = srcW * scaleBg;
        const bgH = srcH * scaleBg;
        ctx.filter = 'blur(35px) brightness(0.75)';
        ctx.drawImage(sourceImg, (preset.width - bgW) / 2, (preset.height - bgH) / 2, bgW, bgH);
        ctx.restore();

        const scaleFg = Math.min(preset.width / srcW, preset.height / srcH);
        const fgW = srcW * scaleFg;
        const fgH = srcH * scaleFg;
        ctx.drawImage(sourceImg, (preset.width - fgW) / 2, (preset.height - fgH) / 2, fgW, fgH);

        const blob = await new Promise<Blob | null>((resolve) =>
          offCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
        );

        if (blob && folder) {
          folder.file(`${preset.platform}_${preset.id}_${preset.width}x${preset.height}.jpg`, blob);
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}-social-media-pack.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to create social ZIP pack', err);
      alert('Error generating social media ZIP bundle. Please try individual export.');
    } finally {
      setIsProcessingZip(false);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setSourceImg(null);
    setSourceDimensions(null);
    setSourceDataUrl(null);
    setPanX(0);
    setPanY(0);
    setZoomLevel(100);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const currentDims = getTargetDimensions();
  const currentPreset = SOCIAL_PRESETS.find(p => p.id === activePresetId);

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
            <Maximize2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {activePlatform === 'custom' ? 'Custom Dimension' : currentPreset?.label || 'Image Resizer'}
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              {currentDims.width} × {currentDims.height} px • {framingMode}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {sourceImg && (
            <button
              onClick={handleExportSingle}
              className="h-8 px-3.5 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Inputs Panel (Left)
  const inputsPanel = (
    <div className="space-y-6">
      {/* Upload Zone */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <FileImage className="w-4 h-4 text-amber-500" />
            1. Upload Master Image
          </h2>
          {sourceFile && (
            <button
              onClick={handleReset}
              className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
              : 'border-[var(--line)] hover:border-amber-400 bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/bmp"
            className="hidden"
          />

          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>

          {sourceFile && sourceDimensions ? (
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--ink)] truncate max-w-xs mx-auto">
                {sourceFile.name}
              </p>
              <p className="text-[11px] text-[var(--ink-3)] font-mono">
                {sourceDimensions.width} × {sourceDimensions.height} px • {(sourceFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--ink)]">
                Drop your image here or <span className="text-amber-600 underline">browse</span>
              </p>
              <p className="text-[11px] text-[var(--ink-3)]">
                PNG, JPG, WebP, SVG • 100% Client-Side In-Memory
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Target Preset Selection */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-500" />
          2. Select Platform Preset
        </h2>

        {/* Platform tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium">
          {(
            [
              ['instagram', 'Instagram'],
              ['youtube', 'YouTube'],
              ['tiktok', 'TikTok'],
              ['linkedin', 'LinkedIn'],
              ['twitter', 'X (Twitter)'],
              ['facebook', 'Facebook'],
              ['ecommerce', 'Shopify'],
              ['custom', 'Custom Size']
            ] as const
          ).map(([key, name]) => (
            <button
              key={key}
              onClick={() => {
                setActivePlatform(key);
                if (key !== 'custom') {
                  const firstOfPlatform = SOCIAL_PRESETS.find(p => p.platform === key);
                  if (firstOfPlatform) setActivePresetId(firstOfPlatform.id);
                }
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activePlatform === key
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-bold shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {/* Sub-presets for platform */}
        {activePlatform !== 'custom' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {SOCIAL_PRESETS.filter(p => p.platform === activePlatform).map((preset) => (
              <button
                key={preset.id}
                onClick={() => setActivePresetId(preset.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  activePresetId === preset.id
                    ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 ring-1 ring-amber-500/20'
                    : 'border-[var(--line)] hover:border-slate-300 dark:hover:border-slate-700 bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">{preset.label}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                    {preset.ratioLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-3)] font-mono">
                  <span>{preset.sublabel}</span>
                  <span>{preset.width} × {preset.height}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          /* Custom Width & Height Inputs */
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Width (Pixels)
                </label>
                <input
                  type="number"
                  min="50"
                  max="8000"
                  placeholder="1080"
                  value={customWidth}
                  onChange={(e) => {
                    let raw = e.target.value;
                    if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
                    setCustomWidth(raw);
                    const w = parseInt(raw);
                    if (!isNaN(w) && w > 0 && lockAspectRatio && sourceDimensions) {
                      const ratio = sourceDimensions.height / sourceDimensions.width;
                      setCustomHeight(Math.round(w * ratio));
                    }
                  }}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Height (Pixels)
                </label>
                <input
                  type="number"
                  min="50"
                  max="8000"
                  placeholder="1080"
                  value={customHeight}
                  onChange={(e) => {
                    let raw = e.target.value;
                    if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
                    setCustomHeight(raw);
                    const h = parseInt(raw);
                    if (!isNaN(h) && h > 0 && lockAspectRatio && sourceDimensions) {
                      const ratio = sourceDimensions.width / sourceDimensions.height;
                      setCustomWidth(Math.round(h * ratio));
                    }
                  }}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--ink-2)] cursor-pointer">
              <input
                type="checkbox"
                checked={lockAspectRatio}
                onChange={(e) => setLockAspectRatio(e.target.checked)}
                className="rounded border-[var(--line)] text-amber-500 focus:ring-amber-500"
              />
              <span>Lock Aspect Ratio to original image</span>
            </label>
          </div>
        )}
      </div>

      {/* Framing & Position Controls */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          3. Framing & Background Style
        </h2>

        {/* Framing mode selectors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'blur-fit', label: 'Smart Blur', sub: 'No black bars' },
            { id: 'fill-crop', label: 'Fill & Crop', sub: 'Zoom to edge' },
            { id: 'solid-fit', label: 'Solid Color', sub: 'Clean border' },
            { id: 'stretch', label: 'Stretch', sub: 'Exact bounds' }
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setFramingMode(mode.id as FramingMode)}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                framingMode === mode.id
                  ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-slate-950 dark:text-amber-300 font-bold ring-1 ring-amber-500/30'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-bold leading-tight">{mode.label}</div>
              <div className="text-[10px] text-[var(--ink-3)] mt-0.5">{mode.sub}</div>
            </button>
          ))}
        </div>

        {/* Solid color picker if solid-fit */}
        {framingMode === 'solid-fit' && (
          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs text-[var(--ink-2)] font-medium">Background Color:</span>
            <div className="flex items-center gap-2">
              {['#ffffff', '#000000', '#f1f5f9', '#0f172a'].map((color) => (
                <button
                  key={color}
                  onClick={() => setSolidBgColor(color)}
                  style={{ backgroundColor: color }}
                  className={`w-6 h-6 rounded-full border border-slate-300 shadow-xs cursor-pointer ${
                    solidBgColor === color ? 'ring-2 ring-amber-500 ring-offset-2' : ''
                  }`}
                />
              ))}
              <input
                type="color"
                value={solidBgColor}
                onChange={(e) => setSolidBgColor(e.target.value)}
                className="w-7 h-7 rounded border-0 cursor-pointer p-0 bg-transparent"
              />
            </div>
          </div>
        )}

        {/* Zoom & Pan Sliders */}
        {framingMode !== 'stretch' && (
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[var(--ink-2)] font-medium">Zoom Level</span>
                <span className="font-mono font-bold text-[var(--ink)]">{zoomLevel}%</span>
              </div>
              <input
                type="range"
                min="100"
                max="250"
                value={zoomLevel}
                onChange={(e) => setZoomLevel(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[var(--ink-2)] font-medium">Pan X (H)</span>
                  <span className="font-mono text-[var(--ink-3)]">{panX}%</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={panX}
                  onChange={(e) => setPanX(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[var(--ink-2)] font-medium">Pan Y (V)</span>
                  <span className="font-mono text-[var(--ink-3)]">{panY}%</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={panY}
                  onChange={(e) => setPanY(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => {
                  setPanX(0);
                  setPanY(0);
                  setZoomLevel(100);
                }}
                className="text-[11px] text-[var(--ink-3)] hover:text-amber-600 flex items-center gap-1 cursor-pointer font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Pan & Zoom
              </button>

              <button
                onClick={() => setShowGrid(!showGrid)}
                className={`text-[11px] flex items-center gap-1 cursor-pointer font-medium ${
                  showGrid ? 'text-amber-600' : 'text-[var(--ink-3)]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>{showGrid ? 'Hide Grid' : 'Show Rule-of-Thirds Grid'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Export Format Settings */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Download className="w-4 h-4 text-amber-500" />
          4. Export Format & Quality
        </h2>

        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'image/webp', label: 'WebP', note: 'Fastest Web Speed' },
            { id: 'image/jpeg', label: 'JPG', note: 'Universal Social' },
            { id: 'image/png', label: 'PNG', note: 'Lossless Sharpness' }
          ].map((fmt) => (
            <button
              key={fmt.id}
              onClick={() => setExportFormat(fmt.id as ExportFormat)}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                exportFormat === fmt.id
                  ? 'border-amber-500 bg-amber-50/40 text-slate-900 font-bold ring-1 ring-amber-500/30'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]'
              }`}
            >
              <div className="text-xs font-bold">{fmt.label}</div>
              <div className="text-[10px] text-[var(--ink-3)] mt-0.5">{fmt.note}</div>
            </button>
          ))}
        </div>

        {exportFormat !== 'image/png' && (
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[var(--ink-2)] font-medium">Compression Quality</span>
              <span className="font-mono font-bold text-[var(--ink)]">{exportQuality}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              value={exportQuality}
              onChange={(e) => setExportQuality(parseInt(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );

  // Result Panel (Right)
  const resultPanel = (
    <div className="space-y-6">
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[var(--ink)]">Live Framing Preview</span>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-[11px] font-bold">
              {currentDims.width} × {currentDims.height}
            </span>
          </div>

          <span className="text-xs text-[var(--ink-3)] font-mono">
            {activePlatform === 'custom' ? 'Custom' : currentPreset?.ratioLabel}
          </span>
        </div>

        {/* Canvas Display Viewport */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center min-h-[360px] p-4 border border-slate-800">
          {sourceImg ? (
            <canvas
              ref={previewCanvasRef}
              className="max-w-full max-h-[460px] object-contain shadow-2xl rounded-lg"
            />
          ) : (
            <div className="text-center space-y-2 p-8">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-2">
                <FileImage className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-300">No Image Uploaded Yet</p>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Upload a photo to see live real-time social framing, background blur bleed, and rule-of-thirds grid guides.
              </p>
            </div>
          )}
        </div>

        {/* Primary Download Actions */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={handleExportSingle}
            disabled={!sourceImg}
            className={`w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
              sourceImg
                ? 'bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.99] text-slate-950 cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>
              Download Resized {activePlatform === 'custom' ? 'Custom' : currentPreset?.label || 'Image'}
            </span>
          </button>

          <button
            onClick={handleExportAllPresetsZip}
            disabled={!sourceImg || isProcessingZip}
            className={`w-full h-11 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
              sourceImg && !isProcessingZip
                ? 'border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink)] cursor-pointer'
                : 'border-slate-200 text-slate-400 cursor-not-allowed bg-slate-100'
            }`}
          >
            <Archive className="w-3.5 h-3.5 text-amber-600" />
            <span>
              {isProcessingZip ? 'Generating Social Pack...' : 'Download Full Social Media Pack (.ZIP Archive)'}
            </span>
          </button>
        </div>
      </div>

      {/* Feature Explainer */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
          <Zap className="w-4 h-4 text-amber-500" />
          Zero-Loss Client-Side Rendering Engine
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Unlike bloated cloud photo editors that compress your images through lossy server pipelines or charge monthly subscriptions, SwiftKitHub utilizes high-fidelity HTML5 Canvas bicubic resampling directly inside your device&apos;s local memory.
        </p>
        <div className="space-y-1.5 pt-1 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Smart background blur (no harsh letterbox bars)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>1-Click Multi-Platform ZIP export for agency campaigns</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>100% private in-browser execution with zero uploads</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Selected Target:</span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg font-mono">
              {currentDims.width} × {currentDims.height} px ({activePlatform === 'custom' ? 'Custom' : currentPreset?.label})
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Private In-Browser Canvas • Zero Cloud Uploads</span>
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
