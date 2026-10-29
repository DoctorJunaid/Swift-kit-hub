import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Ratio, Check, Copy, Flame, ShieldCheck, Sparkles, Smartphone, Monitor, Film, Maximize2 } from 'lucide-react';

interface VideoAspectRatioPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface RatioPreset {
  name: string;
  w: number;
  h: number;
  desc: string;
  icon: 'phone' | 'monitor' | 'film' | 'square';
}

const RATIO_PRESETS: RatioPreset[] = [
  { name: '16:9 Standard Widescreen', w: 16, h: 9, desc: 'YouTube, TV, Presentations, Desktop Video', icon: 'monitor' },
  { name: '9:16 Vertical Reel/Short', w: 9, h: 16, desc: 'TikTok, Instagram Reels, YouTube Shorts, Stories', icon: 'phone' },
  { name: '1:1 Square Format', w: 1, h: 1, desc: 'Instagram Feed, Carousel Ads, LinkedIn Posts', icon: 'square' },
  { name: '4:5 Social Portrait', w: 4, h: 5, desc: 'Instagram Portrait Feed, Facebook Sponsored Ads', icon: 'phone' },
  { name: '21:9 Ultrawide Cinema', w: 21, h: 9, desc: 'Cinematic Anamorphic, Gaming Ultrawide Monitors', icon: 'film' },
  { name: '4:3 Classic TV / Retro', w: 4, h: 3, desc: 'Retro Archives, iPad Displays, Vintage Formats', icon: 'monitor' },
];

function calculateGcd(a: number, b: number): number {
  return b === 0 ? a : calculateGcd(b, a % b);
}

export const VideoAspectRatioPage: React.FC<VideoAspectRatioPageProps> = ({ route }) => {
  const [sourceWidth, setSourceWidth] = useState<number | string>(1920);
  const [sourceHeight, setSourceHeight] = useState<number | string>(1080);
  const [lockDimension, setLockDimension] = useState<'width' | 'height'>('width');
  const [targetWidth, setTargetWidth] = useState<number | string>(1920);
  const [targetHeight, setTargetHeight] = useState<number | string>(1080);
  const [activePreset, setActivePreset] = useState<string>('16:9 Standard Widescreen');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const numSourceW = typeof sourceWidth === 'number' ? sourceWidth : parseInt(sourceWidth) || 0;
  const numSourceH = typeof sourceHeight === 'number' ? sourceHeight : parseInt(sourceHeight) || 0;
  const numTargetW = typeof targetWidth === 'number' ? targetWidth : parseInt(targetWidth) || 0;
  const numTargetH = typeof targetHeight === 'number' ? targetHeight : parseInt(targetHeight) || 0;

  // Calculate current source ratio
  const sourceRatio = useMemo(() => {
    if (numSourceW <= 0 || numSourceH <= 0) return { label: 'Invalid', decimal: 0, gcd: 1 };
    const div = calculateGcd(Math.round(numSourceW), Math.round(numSourceH));
    const simpW = Math.round(numSourceW) / div;
    const simpH = Math.round(numSourceH) / div;
    const decimal = numSourceW / numSourceH;
    return {
      label: `${simpW}:${simpH}`,
      decimal: decimal.toFixed(3),
      gcd: div,
    };
  }, [numSourceW, numSourceH]);

  // Recalculate target dimensions based on preset
  const handleApplyPreset = (preset: RatioPreset) => {
    setActivePreset(preset.name);
    if (lockDimension === 'width') {
      const computedHeight = Math.round((numTargetW * preset.h) / preset.w);
      // Ensure even pixel height for video encoding compatibility (H.264/HEVC/VP9)
      setTargetHeight(computedHeight % 2 === 0 ? computedHeight : computedHeight + 1);
    } else {
      const computedWidth = Math.round((numTargetH * preset.w) / preset.h);
      setTargetWidth(computedWidth % 2 === 0 ? computedWidth : computedWidth + 1);
    }
  };

  const handleWidthChange = (valStr: string) => {
    let raw = valStr;
    if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
    setTargetWidth(raw);
    const w = parseInt(raw);
    if (!isNaN(w) && w > 0) {
      const matched = RATIO_PRESETS.find((p) => p.name === activePreset) || RATIO_PRESETS[0];
      const compH = Math.round((w * matched.h) / matched.w);
      setTargetHeight(compH % 2 === 0 ? compH : compH + 1);
    }
  };

  const handleHeightChange = (valStr: string) => {
    let raw = valStr;
    if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
    setTargetHeight(raw);
    const h = parseInt(raw);
    if (!isNaN(h) && h > 0) {
      const matched = RATIO_PRESETS.find((p) => p.name === activePreset) || RATIO_PRESETS[0];
      const compW = Math.round((h * matched.w) / matched.h);
      setTargetWidth(compW % 2 === 0 ? compW : compW + 1);
    }
  };

  // Video codec compatibility check
  const isH264Safe = numTargetW % 2 === 0 && numTargetH % 2 === 0;
  const isMod16Safe = numTargetW % 16 === 0 && numTargetH % 16 === 0;

  const handleCopyDimensions = () => {
    navigator.clipboard.writeText(`${targetWidth}x${targetHeight}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Video Geometry Tool"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Ratio className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">
                {targetWidth} &times; {targetHeight}
              </span>
              <span className="text-xs text-amber-400 font-mono hidden sm:inline">
                ({activePreset.split(' ')[0]})
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-mono">
              <span>Source: {sourceRatio.label} ({sourceRatio.decimal})</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyDimensions}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-slate-950" /> : <Copy className="w-3.5 h-3.5" />}
              {isCopied ? 'Copied' : 'Copy Res'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" /> Target Standard:
          </span>
          {RATIO_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => handleApplyPreset(p)}
              className={`px-3 py-1 text-xs rounded-lg font-mono transition-all ${
                activePreset === p.name
                  ? 'bg-amber-400 text-slate-950 font-bold border-amber-400 shadow-sm'
                  : 'bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-6">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Ratio className="w-4 h-4 text-amber-400" /> Aspect Dimension Calculator
            </h2>
            <span className="text-xs text-slate-500 font-mono">H.264 / VP9 / AV1 Safe</span>
          </div>

          {/* Quick Preset Selector */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-2 font-mono">
              Target Ratio Profile
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {RATIO_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleApplyPreset(preset)}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    activePreset === preset.name
                      ? 'bg-amber-400/10 border-amber-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs font-semibold">
                    <span className="text-amber-400">{preset.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {(preset.w / preset.h).toFixed(2)}:1
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Dimension Controls */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 font-mono">
                Lock Constraint Dimension:
              </span>
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs font-mono">
                <button
                  onClick={() => setLockDimension('width')}
                  className={`px-2.5 py-1 rounded ${
                    lockDimension === 'width' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                  }`}
                >
                  Lock Width
                </button>
                <button
                  onClick={() => setLockDimension('height')}
                  className={`px-2.5 py-1 rounded ${
                    lockDimension === 'height' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                  }`}
                >
                  Lock Height
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 mb-1 block font-mono">
                  Width (px)
                </label>
                <input
                  type="number"
                  min="2"
                  step="2"
                  placeholder="1920"
                  value={targetWidth}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 mb-1 block font-mono">
                  Height (px)
                </label>
                <input
                  type="number"
                  min="2"
                  step="2"
                  placeholder="1080"
                  value={targetHeight}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
                />
              </div>
            </div>
          </div>

          {/* Source Aspect Ratio Identifier */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-3">
            <span className="text-xs font-semibold text-slate-300 font-mono block">
              Inspect Source Video Resolution
            </span>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="1"
                value={sourceWidth}
                onChange={(e) => {
                  let raw = e.target.value;
                  if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
                  setSourceWidth(raw);
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white font-mono text-xs outline-none"
                placeholder="Source Width"
              />
              <input
                type="number"
                min="1"
                value={sourceHeight}
                onChange={(e) => {
                  let raw = e.target.value;
                  if (/^0[0-9]/.test(raw)) raw = raw.replace(/^0+/, '') || '0';
                  setSourceHeight(raw);
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white font-mono text-xs outline-none"
                placeholder="Source Height"
              />
            </div>
            <div className="text-xs text-slate-400 font-mono">
              Detected Aspect Ratio:{' '}
              <strong className="text-amber-400">{sourceRatio.label}</strong> ({sourceRatio.decimal}:1)
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Dimension & Encoding Audit
            </h2>
            <button
              onClick={handleCopyDimensions}
              className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {isCopied ? 'Copied' : 'Copy Res'}
            </button>
          </div>

          {/* Primary Resolution Callout */}
          <div className="p-5 rounded-xl bg-gradient-to-br from-amber-950/20 via-slate-900 to-slate-950 border border-amber-500/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-mono text-amber-400 font-semibold tracking-wider">
                Output Target Resolution
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 font-mono">
                {activePreset.split(' ')[0]}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight mb-2">
              {targetWidth} &times; {targetHeight}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Total pixels: <strong className="text-slate-200">{((numTargetW * numTargetH) / 1000000).toFixed(2)} MP</strong> ({(numTargetW * numTargetH).toLocaleString()} px).
            </p>
          </div>

          {/* Interactive Proportional Canvas Preview */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs font-mono text-slate-400 block mb-3">
              Proportional Aspect Silhouette
            </span>
            <div className="h-44 w-full flex items-center justify-center bg-slate-900/60 rounded-lg p-3 overflow-hidden">
              <div
                style={{
                  aspectRatio: `${targetWidth} / ${targetHeight}`,
                  maxHeight: '100%',
                  maxWidth: '100%',
                }}
                className="bg-amber-400/20 border-2 border-amber-400 rounded flex flex-col items-center justify-center p-2 text-center transition-all duration-300 shadow-lg shadow-amber-400/5"
              >
                <Maximize2 className="w-4 h-4 text-amber-400 mb-1" />
                <span className="text-[10px] font-mono font-bold text-amber-300 leading-tight">
                  {targetWidth} &times; {targetHeight}
                </span>
                <span className="text-[9px] font-mono text-amber-400/80">
                  {activePreset.split(' ')[0]}
                </span>
              </div>
            </div>
          </div>

          {/* Codec Compatibility Flags */}
          <div className="space-y-2">
            <div
              className={`p-3 rounded-lg border flex items-center justify-between text-xs font-mono ${
                isH264Safe
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Check className={`w-4 h-4 ${isH264Safe ? 'text-emerald-400' : 'text-rose-400'}`} />
                <span>H.264 / HEVC Even-Pixel (Mod-2) Rule</span>
              </div>
              <span className="font-bold">{isH264Safe ? 'PASSED' : 'FAILED (Odd Pixel)'}</span>
            </div>

            <div
              className={`p-3 rounded-lg border flex items-center justify-between text-xs font-mono ${
                isMod16Safe
                  ? 'bg-cyan-950/20 border-cyan-500/30 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Hardware Encoder Macroblock (Mod-16) Alignment</span>
              </div>
              <span>{isMod16Safe ? 'Optimal' : 'Standard'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Pure client-side resolution solver. Zero data logging.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="video-aspect-ratio-calculator" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default VideoAspectRatioPage;
