import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Smartphone,
  Eye,
  EyeOff,
  Download,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Layers,
  UploadCloud,
  FileVideo,
  FileImage,
  Maximize2,
  ExternalLink,
} from 'lucide-react';

export type SafeZonePlatform = 'tiktok' | 'reels' | 'shorts' | 'meta-ads';

interface SafeZoneCheckerPageProps {
  route: RouteDefinition;
  platform: SafeZonePlatform;
  currencySymbol?: string;
}

interface PlatformSpec {
  name: string;
  badge: string;
  resolution: string;
  aspectRatio: string;
  topDangerPx: number;
  bottomDangerPx: number;
  rightDangerPx: number;
  leftDangerPx: number;
  uiDescription: string;
  takeaways: string[];
}

const PLATFORM_SPECS: Record<SafeZonePlatform, PlatformSpec> = {
  tiktok: {
    name: 'TikTok',
    badge: 'TikTok 2026 UI Standard',
    resolution: '1080 × 1920 px',
    aspectRatio: '9:16 Vertical',
    topDangerPx: 120,
    bottomDangerPx: 380,
    rightDangerPx: 140,
    leftDangerPx: 60,
    uiDescription:
      'TikTok UI covers the bottom 380px (caption, username, music ticker) and right 140px (profile icon, like, comment, bookmark, share buttons). Keep logos, headlines, and call-to-actions inside the central green safe zone.',
    takeaways: [
      'Right-Rail Button Clearance: Keep all copy 140px away from the right edge to avoid TikTok like/comment/share icons obscuring your text.',
      'Bottom Caption Safe Margin: Reserve the bottom 380px for TikTok username and 2-line audio description.',
      'Top Navigation Header: Leave 120px clearance at the top to prevent overlap with the "Following / For You" tabs and search magnifying glass.',
    ],
  },
  reels: {
    name: 'Instagram Reels',
    badge: 'Instagram Reels 2026 Spec',
    resolution: '1080 × 1920 px',
    aspectRatio: '9:16 Vertical',
    topDangerPx: 140,
    bottomDangerPx: 360,
    rightDangerPx: 130,
    leftDangerPx: 50,
    uiDescription:
      'Instagram Reels places user profile, follow button, caption, and audio attribution in the bottom 360px, plus like/comment/share icons along the right edge. Grid feed crop defaults to 1:1 or 4:5 center.',
    takeaways: [
      'Feed & Profile Grid 4:5 Safety: Ensure key action stays within the 1080×1350 center rectangle so feed previews don\'t clip heads or product shots.',
      'Audio Pill & Follow Button Margin: Maintain a 360px clear zone at the bottom for multi-line captions and artist audio attribution tags.',
      'Right-Side Engagement Stack: Keep crucial discounts and value props 130px away from the right boundary.',
    ],
  },
  shorts: {
    name: 'YouTube Shorts',
    badge: 'YouTube Shorts 2026 Spec',
    resolution: '1080 × 1920 px',
    aspectRatio: '9:16 Vertical',
    topDangerPx: 130,
    bottomDangerPx: 340,
    rightDangerPx: 145,
    leftDangerPx: 50,
    uiDescription:
      'YouTube Shorts places channel title, red Subscribe button, and video description in the bottom 340px, with like/dislike, comments, and sound remix buttons stacked on the right rail.',
    takeaways: [
      'Channel Subscribe Pill Clearance: Keep promotional copy above the 340px bottom mark to prevent the YouTube red Subscribe pill from covering text.',
      'Remix & Engagement Rail: Allow 145px clearance on the right edge for YouTube Shorts thumbs-up, comment, and sound remix icons.',
      'Top Title & Search Area: Keep 130px clear at top for the search bar and camera capture button.',
    ],
  },
  'meta-ads': {
    name: 'Meta Ads (Reels & Stories)',
    badge: 'Meta Ads 9:16 Standard',
    resolution: '1080 × 1920 px',
    aspectRatio: '9:16 Vertical',
    topDangerPx: 250,
    bottomDangerPx: 380,
    rightDangerPx: 80,
    leftDangerPx: 60,
    uiDescription:
      'Meta (Facebook & Instagram Stories / Reels Ads) overlays the top account bar with the "Sponsored" label and three-dots menu, plus the high-contrast call-to-action pill ("Shop Now", "Learn More") anchored at the bottom.',
    takeaways: [
      'Sponsored Header Clearance: Maintain a generous 250px buffer at the top to clear the account avatar, profile name, and Sponsored tag.',
      'Call-To-Action Pill Zone: Reserve the bottom 380px for the dynamic Meta CTA button and headline banner.',
      '20% Text Rule & Contrast: Keep critical text centered to prevent ad delivery penalties across Audience Network and Instagram.',
    ],
  },
};

export const SafeZoneCheckerPage: React.FC<SafeZoneCheckerPageProps> = ({
  route,
  platform: initialPlatform,
  currencySymbol = '$',
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [currentPlatform, setCurrentPlatform] = useState<SafeZonePlatform>(initialPlatform);
  const spec = PLATFORM_SPECS[currentPlatform];

  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState<boolean>(false);
  const [showOverlayUi, setShowOverlayUi] = useState<boolean>(true);
  const [showDangerHeatmap, setShowDangerHeatmap] = useState<boolean>(true);
  const [showCenterGuides, setShowCenterGuides] = useState<boolean>(true);
  const [opacity, setOpacity] = useState<number>(85);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    setIsVideo(file.type.startsWith('video/'));
  };

  // 1-Click Sample Vertical Creative
  const handleLoadSampleCreative = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d')!;

    // Vibrant commercial gradient background
    const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
    bg.addColorStop(0, '#0F172A');
    bg.addColorStop(0.5, '#1E293B');
    bg.addColorStop(1, '#090D16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    // Dynamic brand lighting sphere
    const glow = ctx.createRadialGradient(540, 960, 50, 540, 960, 600);
    glow.addColorStop(0, 'rgba(255, 194, 26, 0.25)');
    glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(540, 960, 600, 0, Math.PI * 2);
    ctx.fill();

    // Central e-commerce showcase graphic
    ctx.fillStyle = '#FFC21A';
    ctx.beginPath();
    ctx.roundRect(340, 760, 400, 400, 40);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('9:16 DTC', 540, 940);
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('PRODUCT', 540, 1000);

    // Headline in Safe Zone
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('CLEAR SAFE ZONE', 540, 620);

    ctx.fillStyle = '#94A3B8';
    ctx.font = 'medium 32px sans-serif';
    ctx.fillText('100% Unobscured Value Proposition', 540, 680);

    // Deliberate Danger Zone text to demonstrate violation detector!
    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('WARNING: Bottom Text Clipped By App UI', 540, 1780);

    setMediaUrl(canvas.toDataURL('image/png'));
    setIsVideo(false);
  };

  return (
    <ToolPageTemplate
      title={route.title}
      subtitle={route.subtitle}
      badge={spec.badge}
      categoryName="Social Media Utilities"
      categorySlug="social-media-utilities"
      takeaways={spec.takeaways}
    >
      <div className="space-y-8">
        {/* Platform Selector Switcher Bar */}
        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink-2)] uppercase tracking-wider">
              Preview Platform:
            </span>
            <div className="flex flex-wrap items-center gap-1.5 bg-[var(--surface-2)] p-1 rounded-xl">
              {(['tiktok', 'reels', 'shorts', 'meta-ads'] as SafeZonePlatform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPlatform(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    currentPlatform === p
                      ? 'bg-white text-slate-900 shadow-sm ring-1 ring-black/5'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {PLATFORM_SPECS[p].name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[var(--ink-2)]">
            <span>Canvas: 1080 × 1920 (9:16)</span>
            <span className="text-emerald-600 font-semibold">2026 UI Active</span>
          </div>
        </div>

        {/* Media Dropzone & 1-Click Sample Button */}
        <div className="rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-0)] p-8 text-center transition-all hover:border-[var(--brand)]/50">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*,video/*"
            className="hidden"
          />

          <div className="max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[var(--surface-2)] flex items-center justify-center mx-auto text-[var(--ink-2)]">
              <Smartphone className="w-8 h-8 text-[var(--brand)]" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-[var(--ink)]">
                Drop 9:16 Video or Image Creative Here
              </h3>
              <p className="text-xs text-[var(--ink-2)] mt-1">
                Upload your ad creative, TikTok hook, or Reel video to check whether buttons or captions will obscure your text.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--brand)] text-[var(--brand-ink)] font-semibold text-sm shadow-sm hover:brightness-105 active:scale-95 transition-all"
              >
                <FileImage className="w-4 h-4" />
                Select Creative File
              </button>

              <button
                type="button"
                onClick={handleLoadSampleCreative}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)] text-[var(--ink)] font-medium text-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                Try with Sample 9:16 Creative (1-Click)
              </button>
            </div>
          </div>
        </div>

        {/* Live Safe Zone Studio (Active when media loaded) */}
        {mediaUrl && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Center Stage: Phone Mockup with Overlay (6 cols) */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-[320px] sm:w-[360px] aspect-[9/16] rounded-[44px] border-[10px] border-slate-900 bg-black relative shadow-2xl overflow-hidden ring-1 ring-white/20 select-none">
                {/* Media Element */}
                {isVideo ? (
                  <video
                    src={mediaUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={mediaUrl}
                    alt="Creative Preview"
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Safe Zone Outlines & Danger Heatmap */}
                {showDangerHeatmap && (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Top Danger Bar */}
                    <div
                      className="absolute inset-x-0 top-0 bg-rose-500/25 border-b-2 border-rose-500/80 flex items-center justify-center text-[10px] font-bold text-rose-200 tracking-wider"
                      style={{ height: `${(spec.topDangerPx / 1920) * 100}%` }}
                    >
                      TOP EXCLUSION ({spec.topDangerPx}px)
                    </div>

                    {/* Bottom Danger Bar */}
                    <div
                      className="absolute inset-x-0 bottom-0 bg-rose-500/25 border-t-2 border-rose-500/80 flex items-center justify-center text-[10px] font-bold text-rose-200 tracking-wider"
                      style={{ height: `${(spec.bottomDangerPx / 1920) * 100}%` }}
                    >
                      BOTTOM UI OVERLAY ({spec.bottomDangerPx}px)
                    </div>

                    {/* Right Danger Rail */}
                    <div
                      className="absolute right-0 bg-rose-500/25 border-l-2 border-rose-500/80 flex items-center justify-center text-[9px] font-bold text-rose-200 uppercase writing-vertical"
                      style={{
                        top: `${(spec.topDangerPx / 1920) * 100}%`,
                        bottom: `${(spec.bottomDangerPx / 1920) * 100}%`,
                        width: `${(spec.rightDangerPx / 1080) * 100}%`,
                      }}
                    >
                      BUTTONS
                    </div>

                    {/* Central Safe Zone Box */}
                    <div
                      className="absolute border-2 border-dashed border-emerald-400/90 bg-emerald-500/5 flex items-center justify-center"
                      style={{
                        top: `${(spec.topDangerPx / 1920) * 100}%`,
                        bottom: `${(spec.bottomDangerPx / 1920) * 100}%`,
                        left: `${(spec.leftDangerPx / 1080) * 100}%`,
                        right: `${(spec.rightDangerPx / 1080) * 100}%`,
                      }}
                    >
                      <span className="px-2 py-0.5 rounded bg-emerald-500/80 text-white font-black text-[10px] uppercase tracking-wider shadow">
                        100% Safe Zone
                      </span>
                    </div>
                  </div>
                )}

                {/* Simulated Platform Native UI Overlay */}
                {showOverlayUi && (
                  <div
                    className="absolute inset-0 pointer-events-none transition-opacity"
                    style={{ opacity: opacity / 100 }}
                  >
                    {/* TIKTOK MOCKUP */}
                    {currentPlatform === 'tiktok' && (
                      <div className="w-full h-full flex flex-col justify-between p-4 text-white">
                        {/* Top Navigation */}
                        <div className="flex items-center justify-between text-xs font-semibold pt-2 px-2">
                          <span className="opacity-75">LIVE</span>
                          <div className="flex gap-3">
                            <span className="opacity-60">Following</span>
                            <span className="font-bold border-b-2 border-white pb-0.5">For You</span>
                          </div>
                          <span>🔍</span>
                        </div>

                        {/* Middle & Right Rail */}
                        <div className="flex justify-between items-end pb-3">
                          {/* Bottom Left Username & Caption */}
                          <div className="space-y-1.5 max-w-[210px] text-xs">
                            <div className="font-bold flex items-center gap-1">@brand_official</div>
                            <div className="line-clamp-2 text-[11px] opacity-90">
                              Transform your e-commerce creative with 100% safe zone margin precision! #growth #adcreative
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] opacity-80">
                              <span>🎵</span>
                              <span className="truncate">Original Sound - Trending Audio 2026</span>
                            </div>
                          </div>

                          {/* Right Side Buttons Rail */}
                          <div className="flex flex-col items-center gap-3.5 pr-1">
                            <div className="w-9 h-9 rounded-full bg-white/20 border-2 border-white flex items-center justify-center text-xs">
                              👤
                            </div>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-xl">❤️</span>
                              <span className="text-[10px] font-bold">142K</span>
                            </div>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-xl">💬</span>
                              <span className="text-[10px] font-bold">2.4K</span>
                            </div>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-xl">🔖</span>
                              <span className="text-[10px] font-bold">19K</span>
                            </div>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-xl">↗️</span>
                              <span className="text-[10px] font-bold">Share</span>
                            </div>
                            <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/50 animate-spin" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* INSTAGRAM REELS MOCKUP */}
                    {currentPlatform === 'reels' && (
                      <div className="w-full h-full flex flex-col justify-between p-4 text-white">
                        <div className="flex items-center justify-between text-xs font-bold pt-2 px-1">
                          <span>Reels</span>
                          <span>📷</span>
                        </div>

                        <div className="flex justify-between items-end pb-4">
                          <div className="space-y-1.5 max-w-[210px] text-xs">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-white/30" />
                              <span className="font-bold">d2c_brand</span>
                              <span className="text-[10px] border border-white/40 px-1.5 py-0.2 rounded font-semibold">
                                Follow
                              </span>
                            </div>
                            <div className="text-[11px] line-clamp-2">
                              Ensure high ROAS on Meta with pixel-perfect Reels boundaries.
                            </div>
                          </div>

                          <div className="flex flex-col items-center gap-3.5 pr-1 text-xs font-bold">
                            <span>❤️ 98K</span>
                            <span>💬 1.1K</span>
                            <span>✈️</span>
                            <span>⋯</span>
                            <div className="w-6 h-6 rounded border border-white" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* YOUTUBE SHORTS MOCKUP */}
                    {currentPlatform === 'shorts' && (
                      <div className="w-full h-full flex flex-col justify-between p-4 text-white">
                        <div className="flex items-center justify-between text-xs pt-2">
                          <span className="font-bold">Shorts</span>
                          <span>🔍 📷</span>
                        </div>

                        <div className="flex justify-between items-end pb-4">
                          <div className="space-y-1.5 max-w-[210px]">
                            <div className="font-bold text-xs">Scale Video Ads in 2026</div>
                            <div className="flex items-center gap-2 text-xs">
                              <div className="w-6 h-6 rounded-full bg-red-600" />
                              <span className="font-semibold text-[11px]">@MediaBuyerHQ</span>
                              <span className="bg-white text-black px-2 py-0.5 rounded-full text-[10px] font-bold">
                                Subscribe
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-center gap-3 text-xs font-bold">
                            <span>👍 54K</span>
                            <span>👎 Dislike</span>
                            <span>💬 890</span>
                            <span>↗️ Share</span>
                            <span>Remix</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* META ADS MOCKUP */}
                    {currentPlatform === 'meta-ads' && (
                      <div className="w-full h-full flex flex-col justify-between p-4 text-white">
                        {/* Top Sponsored Header */}
                        <div className="flex items-center justify-between pt-2 px-1">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-500 font-bold flex items-center justify-center text-xs">
                              M
                            </div>
                            <div>
                              <div className="text-xs font-bold">DirectBrand Official</div>
                              <div className="text-[10px] opacity-75">Sponsored</div>
                            </div>
                          </div>
                          <span>⋯</span>
                        </div>

                        {/* Bottom Sponsored CTA */}
                        <div className="w-full pb-3 space-y-2">
                          <div className="bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/20 text-xs">
                            <div className="font-bold">Limited Time: 25% Off Summer Collection</div>
                            <div className="text-[10px] opacity-80">directbrand.com</div>
                          </div>
                          <button
                            type="button"
                            className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-lg uppercase tracking-wider"
                          >
                            Shop Now
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Stage: Controls & Specification Table (6 cols) */}
            <div className="lg:col-span-6 space-y-5">
              {/* Overlay Visibility Controls */}
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] space-y-4">
                <h4 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[var(--brand)]" />
                  Inspector & Overlay Controls
                </h4>

                <div className="space-y-3">
                  <label className="flex items-center justify-between text-xs text-[var(--ink)] cursor-pointer">
                    <span className="font-semibold">Platform Native UI Buttons & Captions:</span>
                    <input
                      type="checkbox"
                      checked={showOverlayUi}
                      onChange={(e) => setShowOverlayUi(e.target.checked)}
                      className="rounded accent-[var(--brand)]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-[var(--ink)] cursor-pointer">
                    <span className="font-semibold">Red Danger Zone Heatmap:</span>
                    <input
                      type="checkbox"
                      checked={showDangerHeatmap}
                      onChange={(e) => setShowDangerHeatmap(e.target.checked)}
                      className="rounded accent-[var(--brand)]"
                    />
                  </label>

                  <div className="flex items-center justify-between text-xs text-[var(--ink-2)] pt-1">
                    <span>UI Opacity:</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="20"
                        max="100"
                        value={opacity}
                        onChange={(e) => setOpacity(Number(e.target.value))}
                        className="w-24 accent-[var(--brand)] cursor-pointer"
                      />
                      <span className="font-mono text-xs text-[var(--ink)]">{opacity}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exact Pixel Specification Table */}
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] space-y-3">
                <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                  {spec.name} 2026 Pixel Exclusion Specs
                </h4>

                <div className="divide-y divide-[var(--border)] text-xs">
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Canvas Aspect Ratio:</span>
                    <span className="font-mono font-semibold text-[var(--ink)]">{spec.aspectRatio}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Optimal Resolution:</span>
                    <span className="font-mono font-semibold text-[var(--ink)]">{spec.resolution}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Top Header Danger Area:</span>
                    <span className="font-mono font-semibold text-rose-600">{spec.topDangerPx} px</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Bottom Caption Danger Area:</span>
                    <span className="font-mono font-semibold text-rose-600">{spec.bottomDangerPx} px</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Right-Rail Icons Exclusion:</span>
                    <span className="font-mono font-semibold text-rose-600">{spec.rightDangerPx} px</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Safe Zone Width:</span>
                    <span className="font-mono font-semibold text-emerald-600">
                      {1080 - spec.leftDangerPx - spec.rightDangerPx} px
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-[var(--ink-2)]">Safe Zone Height:</span>
                    <span className="font-mono font-semibold text-emerald-600">
                      {1920 - spec.topDangerPx - spec.bottomDangerPx} px
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3 KPI Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiTile
            label="Central Safe Zone Dimensions"
            value={`${1080 - spec.leftDangerPx - spec.rightDangerPx} × ${1920 - spec.topDangerPx - spec.bottomDangerPx} px`}
            hint="Guaranteed unobscured headline area"
            tone="positive"
          />
          <KpiTile
            label="Bottom Overlay Buffer"
            value={`${spec.bottomDangerPx} px`}
            hint="Clear of usernames, music & CTA buttons"
            tone="neutral"
          />
          <KpiTile
            label="In-Browser Privacy"
            value="0 KB Uploaded"
            hint="Unreleased ad creatives stay on your machine"
            tone="positive"
          />
        </div>

        {/* Educational Guide */}
        <GuideAccordion
          items={[
            {
              title: `Why do ads and organic videos suffer lower engagement outside the ${spec.name} safe zone?`,
              content:
                `${spec.name} places critical interactive buttons (likes, comments, share arrows, audio titles, account profiles, and CTA buttons) directly over the top of the video feed. When discount codes, key hooks, or subtitles fall beneath these buttons, viewers cannot read your message. In paid advertising, this causes lower CTR and higher CPMs. By keeping all text inside the central green safe zone, your message remains 100% visible across every smartphone model.`,
            },
            {
              title: 'What is the Instagram Reels 4:5 feed crop rule?',
              content:
                'While Instagram Reels are recorded in 9:16 (1080 × 1920 px), they are cropped to 4:5 (1080 × 1350 px) when displayed in the home feed, and cropped to 1:1 square (1080 × 1080 px) on user profile tabs. Keep your visual focus and main headlines inside the center 1080 × 1080 square so your content looks clean in every tab.',
            },
            {
              title: 'Are video files or sensitive advertising campaigns stored on servers?',
              content:
                'No. The SwiftKitHub Safe Zone Checker renders your video or image creative 100% locally in your browser memory using the HTML5 Canvas and Video API. Zero video frames are transmitted over the internet, keeping your unreleased campaigns completely confidential.',
            },
          ]}
        />

        {/* Bento SEO Section */}
        <BentoSeoSection
          badge="Social Video Optimization"
          title={`Master ${spec.name} 9:16 Safe Zones for Maximum Retention and ROAS`}
          subtitle={`Learn how media buyers prevent button obstruction and maximize conversions on ${spec.name}.`}
          cards={[
            {
              title: 'Eliminate Button Occlusion',
              content:
                'Keep promotional discounts and subtitles out of the right-rail button stack and bottom caption block.',
              tag: 'Clean Framing',
            },
            {
              title: 'High-Converting CTAs',
              content:
                'Position primary calls-to-action directly above the bottom interface to capture immediate viewer focus.',
              tag: 'Higher CTR',
            },
            {
              title: 'Zero Leak Guarantee',
              content:
                'Unreleased ad creatives and confidential client hooks never touch a remote cloud server.',
              tag: '100% Private',
            },
            {
              title: 'Multi-Platform Verification',
              content:
                'Test 1 creative across TikTok, Reels, Shorts, and Meta Ads in a single click with synchronized overlay masks.',
              tag: 'Cross-Platform',
            },
          ]}
        />

        {/* Recommended Tools Rail */}
        <RecommendedToolsRail
          currentToolSlug={route.slug}
          toolSlugs={[
            'social-media-image-resizer',
            'video-aspect-ratio-calculator',
            'tiktok-engagement-rate-calculator',
            'youtube-engagement-calculator',
            'whisper-transcriber',
          ]}
        />
      </div>
    </ToolPageTemplate>
  );
};
