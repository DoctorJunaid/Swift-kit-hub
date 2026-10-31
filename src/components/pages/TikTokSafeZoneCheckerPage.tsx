import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  PLATFORM_SPECS,
  SafeZoneSpec,
  checkCollision,
  renderFrameWithOverlay,
} from '../../utils/safeZoneSpecs';
import {
  Play,
  Pause,
  Upload,
  Download,
  Grid,
  Crosshair,
  Sliders,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Video,
  Image as ImageIcon,
  Check,
  AlertTriangle,
  Layers,
  Sparkles,
} from 'lucide-react';

interface TikTokSafeZoneCheckerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const TikTokSafeZoneCheckerPage: React.FC<TikTokSafeZoneCheckerPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [activePlatformId, setActivePlatformId] = useState<string>('tiktok-organic');
  const [mediaType, setMediaType] = useState<'video' | 'image'>('video');
  const [mediaUrl, setMediaUrl] = useState<string>(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.75);
  const [showRuleOfThirds, setShowRuleOfThirds] = useState<boolean>(true);
  const [showCenterGuide, setShowCenterGuide] = useState<boolean>(true);
  const [showSafeBox, setShowSafeBox] = useState<boolean>(true);
  const [showDangerZones, setShowDangerZones] = useState<boolean>(true);

  // Custom Headline/CTA simulator
  const [testCtaText, setTestCtaText] = useState<string>('🔥 50% OFF TODAY ONLY — SHOP NOW');
  const [ctaX, setCtaX] = useState<number>(100);
  const [ctaY, setCtaY] = useState<number>(1350);
  const [ctaWidth, setCtaWidth] = useState<number>(750);
  const [ctaHeight, setCtaHeight] = useState<number>(120);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentSpec: SafeZoneSpec = PLATFORM_SPECS[activePlatformId] || PLATFORM_SPECS['tiktok-organic'];

  // Collision check
  const collision = checkCollision(
    { x: ctaX, y: ctaY, width: ctaWidth, height: ctaHeight },
    currentSpec
  );

  const handleFileUpload = (file: File) => {
    const isVid = file.type.startsWith('video');
    setMediaType(isVid ? 'video' : 'image');
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const loadSample = (type: 'ecommerce' | 'ugc' | 'fashion') => {
    if (type === 'ecommerce') {
      setMediaType('image');
      setMediaUrl('https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1080&h=1920&q=80');
      setTestCtaText('LIMITED DROP: SHOP SWIFT SNEAKERS');
      setCtaY(1380);
    } else if (type === 'ugc') {
      setMediaType('image');
      setMediaUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1080&h=1920&q=80');
      setTestCtaText('HOW I SCALED MY STORE TO 7-FIGURES');
      setCtaY(900);
    } else {
      setMediaType('image');
      setMediaUrl('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1080&h=1920&q=80');
      setTestCtaText('NEW AUTUMN COLLECTION AVAILABLE NOW');
      setCtaY(1100);
    }
    setIsPlaying(false);
  };

  const handleExportFrame = (withOverlay: boolean) => {
    const el = videoRef.current || (document.getElementById('safe-zone-image-preview') as HTMLImageElement);
    if (!el) return;

    const dataUrl = renderFrameWithOverlay(el, currentSpec, {
      includeOverlay: withOverlay,
      overlayOpacity,
      showRuleOfThirds,
      showCenterGuide,
      showSafeBox,
    });

    if (dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${currentSpec.id}_safe_zone_${withOverlay ? 'preview' : 'clean'}_1080x1920.png`;
      a.click();
    }
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Demo Templates:
        </span>
        <button
          type="button"
          onClick={() => loadSample('ecommerce')}
          className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-bold transition-all cursor-pointer"
        >
          E-Commerce Product Ad
        </button>
        <button
          type="button"
          onClick={() => loadSample('ugc')}
          className="text-xs px-3 py-1.5 rounded-lg bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200 font-bold transition-all cursor-pointer"
        >
          UGC Creator Talking Head
        </button>
        <button
          type="button"
          onClick={() => loadSample('fashion')}
          className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 font-bold transition-all cursor-pointer"
        >
          Fashion Lookbook 9:16
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-mono bg-slate-100 px-2.5 py-1 rounded-md text-slate-700 font-bold">
          Target: 1080 × 1920 (9:16)
        </span>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* Platform Selector Tabs */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
          Select Target Platform Mask:
        </label>
        <div className="grid grid-cols-2 gap-2">
          {Object.values(PLATFORM_SPECS).map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => setActivePlatformId(spec.id)}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                activePlatformId === spec.id
                  ? 'bg-slate-950 text-amber-400 border-slate-950 shadow-md'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
              }`}
            >
              <div className="text-xs font-bold truncate">{spec.name}</div>
              <div className="text-[10px] opacity-75 mt-0.5 truncate">{spec.platform.toUpperCase()}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Media Upload Area */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
            Upload Video or 9:16 Graphic:
          </label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Select Local File
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <p className="text-xs text-[var(--ink-2)]">
          Loads your video directly in your browser. 0 bytes are uploaded to any external server.
        </p>

        {mediaType === 'video' && (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={togglePlay}
              className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-800"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Pause Video' : 'Play Video'}
            </button>
          </div>
        )}
      </div>

      {/* Overlay & Grid Controls */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
          Overlay Visibility & Guides:
        </label>

        <div>
          <div className="flex justify-between text-xs font-bold text-[var(--ink)] mb-1">
            <span>UI Mask Opacity</span>
            <span>{Math.round(overlayOpacity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
            className="w-full accent-amber-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <label className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showDangerZones}
              onChange={(e) => setShowDangerZones(e.target.checked)}
              className="accent-amber-500"
            />
            Danger Zones
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showSafeBox}
              onChange={(e) => setShowSafeBox(e.target.checked)}
              className="accent-amber-500"
            />
            Safe Margin Box
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showRuleOfThirds}
              onChange={(e) => setShowRuleOfThirds(e.target.checked)}
              className="accent-amber-500"
            />
            Rule of Thirds
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showCenterGuide}
              onChange={(e) => setShowCenterGuide(e.target.checked)}
              className="accent-amber-500"
            />
            Center Crosshair
          </label>
        </div>
      </div>

      {/* CTA & Headline Collision Tester */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
          CTA & Caption Collision Tester:
        </label>

        <div>
          <label className="text-[10px] font-bold text-[var(--ink-3)] block uppercase">
            Test Text / CTA Headline
          </label>
          <input
            type="text"
            value={testCtaText}
            onChange={(e) => setTestCtaText(e.target.value)}
            className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold text-[var(--ink-3)] block uppercase">
              Vertical Y (px): {ctaY}
            </label>
            <input
              type="range"
              min="100"
              max="1800"
              step="20"
              value={ctaY}
              onChange={(e) => setCtaY(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-[var(--ink-3)] block uppercase">
              Horizontal X (px): {ctaX}
            </label>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={ctaX}
              onChange={(e) => setCtaX(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        {/* Collision Warning Banner */}
        <div
          className={`p-3 rounded-xl border flex items-start gap-2.5 ${
            collision.collides
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {collision.collides ? (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          )}

          <div>
            <div className="text-xs font-bold">
              {collision.collides
                ? 'Collision Warning: Covered by UI!'
                : '100% Safe: Clear of All UI Controls'}
            </div>
            {collision.collides && (
              <div className="text-[11px] mt-0.5 opacity-90">
                Collides with: {collision.collidingZones.join(', ')}. Move headline upward or away from the right rail.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card flex flex-col items-center">
      <div className="w-full flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--ink)]">{currentSpec.name} Simulator</h3>
          <p className="text-xs text-[var(--ink-2)]">{currentSpec.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleExportFrame(true)}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Overlay PNG
          </button>
          <button
            type="button"
            onClick={() => handleExportFrame(false)}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center gap-1 cursor-pointer"
          >
            Clean Frame
          </button>
        </div>
      </div>

      {/* 9:16 Phone Canvas Mockup */}
      <div className="relative w-full max-w-[340px] aspect-[9/16] rounded-[36px] overflow-hidden shadow-2xl border-[6px] border-slate-900 bg-black flex items-center justify-center">
        {/* Media Layer */}
        {mediaType === 'video' ? (
          <video
            ref={videoRef}
            src={mediaUrl}
            loop
            muted
            playsInline
            crossOrigin="anonymous"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <img
            id="safe-zone-image-preview"
            src={mediaUrl}
            alt="Preview"
            crossOrigin="anonymous"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Rule of Thirds SVG */}
        {showRuleOfThirds && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920">
            <line x1="360" y1="0" x2="360" y2="1920" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="8 8" />
            <line x1="720" y1="0" x2="720" y2="1920" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="8 8" />
            <line x1="0" y1="640" x2="1080" y2="640" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="8 8" />
            <line x1="0" y1="1280" x2="1080" y2="1280" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="8 8" />
          </svg>
        )}

        {/* Center Crosshair Guide */}
        {showCenterGuide && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-12 h-0.5 bg-[#FFC21A]/80" />
            <div className="h-12 w-0.5 bg-[#FFC21A]/80 absolute" />
          </div>
        )}

        {/* Safe Margin Boundary Box */}
        {showSafeBox && (
          <div
            className="absolute border-2 border-emerald-400 pointer-events-none"
            style={{
              top: `${(currentSpec.topMargin / 1920) * 100}%`,
              bottom: `${(currentSpec.bottomMargin / 1920) * 100}%`,
              left: `${(currentSpec.leftMargin / 1080) * 100}%`,
              right: `${(currentSpec.rightMargin / 1080) * 100}%`,
            }}
          >
            <span className="absolute top-1 left-1.5 text-[8px] font-extrabold uppercase bg-emerald-500 text-black px-1 rounded">
              100% Safe Zone
            </span>
          </div>
        )}

        {/* Danger Zones Overlay */}
        {showDangerZones && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ opacity: overlayOpacity }}
          >
            {currentSpec.dangerZones.map((zone, i) => (
              <div
                key={i}
                className="absolute bg-rose-600/35 border border-rose-500/80 flex items-center justify-center text-center p-1"
                style={{
                  left: `${(zone.x / 1080) * 100}%`,
                  top: `${(zone.y / 1920) * 100}%`,
                  width: `${(zone.width / 1080) * 100}%`,
                  height: `${(zone.height / 1920) * 100}%`,
                }}
              >
                <span className="text-[9px] font-bold text-white bg-black/60 px-1 py-0.5 rounded leading-tight">
                  {zone.name}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Custom Test CTA Mockup */}
        {testCtaText && (
          <div
            className={`absolute px-2.5 py-1.5 rounded-lg font-bold text-[10px] text-center shadow-lg transition-all ${
              collision.collides
                ? 'bg-rose-500 text-white ring-2 ring-white animate-pulse'
                : 'bg-amber-400 text-black'
            }`}
            style={{
              left: `${(ctaX / 1080) * 100}%`,
              top: `${(ctaY / 1920) * 100}%`,
              maxWidth: `${(ctaWidth / 1080) * 100}%`,
            }}
          >
            {testCtaText}
          </div>
        )}
      </div>

      {/* Cheat Sheet Table */}
      <div className="w-full mt-6 pt-4 border-t border-[var(--line)] space-y-2">
        <h4 className="text-xs font-bold text-[var(--ink)]">
          {currentSpec.name} Dimension & Margin Reference:
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Top Safe Gap</span>
            <span className="font-mono font-bold text-slate-900">{currentSpec.topMargin} px</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Bottom Safe Gap</span>
            <span className="font-mono font-bold text-slate-900">{currentSpec.bottomMargin} px</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Right Action Rail</span>
            <span className="font-mono font-bold text-slate-900">{currentSpec.rightMargin} px</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Left Edge Gap</span>
            <span className="font-mono font-bold text-slate-900">{currentSpec.leftMargin} px</span>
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
      onReset={() => {
        setOverlayOpacity(0.75);
        setCtaY(1350);
        setCtaX(100);
      }}
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
