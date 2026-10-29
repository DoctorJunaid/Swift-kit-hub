import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Layers, Copy, Check, ShieldCheck, Sparkles, Sliders, Box, Plus, Trash2 } from 'lucide-react';

interface CssBoxShadowPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

const PRESETS = [
  {
    label: 'Smooth Elevation (Card)',
    layers: [
      { id: '1', x: 0, y: 4, blur: 6, spread: -1, color: '#000000', opacity: 0.1, inset: false },
      { id: '2', x: 0, y: 2, blur: 4, spread: -2, color: '#000000', opacity: 0.1, inset: false },
    ],
  },
  {
    label: 'Floating Popover',
    layers: [
      { id: '1', x: 0, y: 10, blur: 25, spread: -5, color: '#000000', opacity: 0.25, inset: false },
      { id: '2', x: 0, y: 8, blur: 10, spread: -6, color: '#000000', opacity: 0.2, inset: false },
    ],
  },
  {
    label: 'Cyber Amber Glow',
    layers: [
      { id: '1', x: 0, y: 0, blur: 15, spread: 2, color: '#FFC21A', opacity: 0.6, inset: false },
      { id: '2', x: 0, y: 0, blur: 30, spread: 8, color: '#FFC21A', opacity: 0.25, inset: false },
    ],
  },
  {
    label: 'Neumorphic Inset',
    layers: [
      { id: '1', x: 4, y: 4, blur: 10, spread: 0, color: '#000000', opacity: 0.5, inset: true },
      { id: '2', x: -4, y: -4, blur: 10, spread: 0, color: '#FFFFFF', opacity: 0.1, inset: true },
    ],
  },
];

function hexToRgba(hex: string, alpha: number): string {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map((char) => char + char).join('');
  }
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const CssBoxShadowPage: React.FC<CssBoxShadowPageProps> = ({ route }) => {
  const [layers, setLayers] = useState<ShadowLayer[]>([
    { id: '1', x: 0, y: 10, blur: 25, spread: -5, color: '#000000', opacity: 0.25, inset: false },
    { id: '2', x: 0, y: 8, blur: 10, spread: -6, color: '#000000', opacity: 0.2, inset: false },
  ]);
  const [activeLayerIndex, setActiveLayerIndex] = useState<number>(0);
  const [boxColor, setBoxColor] = useState<string>('#0f172a');
  const [previewBg, setPreviewBg] = useState<'dark' | 'light' | 'grid'>('dark');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeLayer = layers[activeLayerIndex] || layers[0];

  const shadowCssString = useMemo(() => {
    return layers
      .map((l) => {
        const rgba = hexToRgba(l.color, l.opacity);
        return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${rgba}`;
      })
      .join(', ');
  }, [layers]);

  const tailwindClass = useMemo(() => {
    const raw = shadowCssString.replace(/\s+/g, '_');
    return 'shadow-[' + raw + ']';
  }, [shadowCssString]);

  const updateActiveLayer = (updates: Partial<ShadowLayer>) => {
    setLayers(
      layers.map((l, idx) => (idx === activeLayerIndex ? { ...l, ...updates } : l))
    );
  };

  const addLayer = () => {
    const newL: ShadowLayer = {
      id: Date.now().toString(),
      x: 0,
      y: 4,
      blur: 10,
      spread: 0,
      color: '#000000',
      opacity: 0.15,
      inset: false,
    };
    setLayers([...layers, newL]);
    setActiveLayerIndex(layers.length);
  };

  const removeLayer = (indexToRemove: number) => {
    if (layers.length <= 1) return;
    const filtered = layers.filter((_, idx) => idx !== indexToRemove);
    setLayers(filtered);
    setActiveLayerIndex(Math.max(0, indexToRemove - 1));
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="CSS Visual Studio"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Layers className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">{layers.length}</span>
              <span className="text-xs text-slate-400 font-mono">
                {layers.length === 1 ? 'Shadow Layer' : 'Shadow Layers'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-amber-400 truncate max-w-xs hidden sm:inline">
              box-shadow: {shadowCssString.slice(0, 40)}...
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(`box-shadow: ${shadowCssString};`, 'hud')}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'hud' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'hud' ? 'Copied' : 'Copy CSS'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Depth Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setLayers(p.layers);
                setActiveLayerIndex(0);
              }}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          {/* Layer Tabs */}
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 flex-wrap">
              {layers.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveLayerIndex(idx)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 ${
                    activeLayerIndex === idx
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>Layer {idx + 1}</span>
                  {layers.length > 1 && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        removeLayer(idx);
                      }}
                      className="hover:text-rose-600 ml-1 text-sm leading-none"
                    >
                      &times;
                    </span>
                  )}
                </button>
              ))}
              <button
                onClick={addLayer}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 text-xs font-mono flex items-center gap-1"
                title="Add shadow layer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="flex items-center gap-1 text-xs font-mono">
              <label className="text-slate-400 flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeLayer?.inset || false}
                  onChange={(e) => updateActiveLayer({ inset: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-900 text-amber-400 focus:ring-0"
                />
                <span>Inset Shadow</span>
              </label>
            </div>
          </div>

          {/* Slider Controls */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 font-mono text-xs">
            <div>
              <div className="flex items-center justify-between mb-1 text-slate-300">
                <span>Horizontal Offset (X)</span>
                <span className="text-amber-400 font-bold">{activeLayer?.x}px</span>
              </div>
              <input
                type="range"
                min="-60"
                max="60"
                value={activeLayer?.x || 0}
                onChange={(e) => updateActiveLayer({ x: Number(e.target.value) })}
                className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1 text-slate-300">
                <span>Vertical Offset (Y)</span>
                <span className="text-amber-400 font-bold">{activeLayer?.y}px</span>
              </div>
              <input
                type="range"
                min="-60"
                max="60"
                value={activeLayer?.y || 0}
                onChange={(e) => updateActiveLayer({ y: Number(e.target.value) })}
                className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1 text-slate-300">
                <span>Blur Radius</span>
                <span className="text-amber-400 font-bold">{activeLayer?.blur}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={activeLayer?.blur || 0}
                onChange={(e) => updateActiveLayer({ blur: Number(e.target.value) })}
                className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1 text-slate-300">
                <span>Spread Radius</span>
                <span className="text-amber-400 font-bold">{activeLayer?.spread}px</span>
              </div>
              <input
                type="range"
                min="-40"
                max="60"
                value={activeLayer?.spread || 0}
                onChange={(e) => updateActiveLayer({ spread: Number(e.target.value) })}
                className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1 text-slate-300">
                <span>Shadow Opacity</span>
                <span className="text-amber-400 font-bold">
                  {Math.round((activeLayer?.opacity || 0) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={activeLayer?.opacity || 0}
                onChange={(e) => updateActiveLayer({ opacity: Number(e.target.value) })}
                className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Shadow Color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activeLayer?.color || '#000000'}
                  onChange={(e) => updateActiveLayer({ color: e.target.value })}
                  className="w-8 h-8 rounded bg-transparent border-0 cursor-pointer"
                />
                <span className="text-slate-300 uppercase">{activeLayer?.color}</span>
              </div>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Live Canvas & Code Output
            </h2>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                onClick={() => setPreviewBg('dark')}
                className={`px-2 py-0.5 rounded ${previewBg === 'dark' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                Dark
              </button>
              <button
                onClick={() => setPreviewBg('light')}
                className={`px-2 py-0.5 rounded ${previewBg === 'light' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                Light
              </button>
            </div>
          </div>

          {/* Interactive Canvas */}
          <div
            className={`h-64 rounded-xl border flex items-center justify-center p-6 transition-colors overflow-hidden ${
              previewBg === 'dark'
                ? 'bg-slate-950 border-slate-800'
                : 'bg-slate-200 border-slate-300'
            }`}
          >
            <div
              style={{
                boxShadow: shadowCssString,
                backgroundColor: boxColor,
              }}
              className="w-44 h-44 rounded-2xl flex flex-col items-center justify-center p-4 border border-white/10 transition-all duration-150"
            >
              <Box className="w-8 h-8 text-amber-400 mb-2" />
              <span className="text-xs font-mono font-bold text-white">Preview Card</span>
              <span className="text-[10px] font-mono text-slate-400 mt-1">
                {layers.length} Layers
              </span>
            </div>
          </div>

          {/* CSS Declarations */}
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase text-slate-500 font-bold">Standard CSS</span>
                <button
                  onClick={() => copyToClipboard(`box-shadow: ${shadowCssString};`, 'css')}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  {copiedKey === 'css' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === 'css' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="text-slate-200 bg-slate-900/80 p-2.5 rounded border border-slate-800/80 break-all select-all">
                box-shadow: {shadowCssString};
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase text-cyan-400 font-bold">Tailwind CSS (Arbitrary)</span>
                <button
                  onClick={() => copyToClipboard(tailwindClass, 'tw')}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {copiedKey === 'tw' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === 'tw' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="text-slate-200 bg-slate-900/80 p-2.5 rounded border border-slate-800/80 break-all select-all">
                {tailwindClass}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Multi-layer CSS shadows generated 100% client-side without bloated libraries.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="css-box-shadow-generator" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default CssBoxShadowPage;
