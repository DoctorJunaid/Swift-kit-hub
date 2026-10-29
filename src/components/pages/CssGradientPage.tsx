import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Palette, Copy, Check, ShieldCheck, Sparkles, Plus, Trash2, RotateCw } from 'lucide-react';

interface CssGradientPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ColorStop {
  id: string;
  color: string;
  position: number;
}

const PRESETS = [
  {
    label: 'Cyber Amber Sunrise',
    type: 'linear' as const,
    angle: 135,
    stops: [
      { id: '1', color: '#FFC21A', position: 0 },
      { id: '2', color: '#FF416C', position: 100 },
    ],
  },
  {
    label: 'Deep Neon Ocean',
    type: 'linear' as const,
    angle: 90,
    stops: [
      { id: '1', color: '#0F2027', position: 0 },
      { id: '2', color: '#203A43', position: 50 },
      { id: '3', color: '#2C5364', position: 100 },
    ],
  },
  {
    label: 'Hyper Aurora',
    type: 'linear' as const,
    angle: 45,
    stops: [
      { id: '1', color: '#00F260', position: 0 },
      { id: '2', color: '#0575E6', position: 100 },
    ],
  },
  {
    label: 'Cosmic Radial Glow',
    type: 'radial' as const,
    angle: 0,
    stops: [
      { id: '1', color: '#667EEA', position: 0 },
      { id: '2', color: '#764BA2', position: 100 },
    ],
  },
];

export const CssGradientPage: React.FC<CssGradientPageProps> = ({ route }) => {
  const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState<number>(135);
  const [stops, setStops] = useState<ColorStop[]>([
    { id: '1', color: '#FFC21A', position: 0 },
    { id: '2', color: '#FF416C', position: 100 },
  ]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const sortedStops = useMemo(() => {
    return [...stops].sort((a, b) => a.position - b.position);
  }, [stops]);

  const gradientCssValue = useMemo(() => {
    const stopString = sortedStops.map((s) => `${s.color} ${s.position}%`).join(', ');
    if (gradientType === 'linear') {
      return `linear-gradient(${angle}deg, ${stopString})`;
    } else {
      return `radial-gradient(circle, ${stopString})`;
    }
  }, [gradientType, angle, sortedStops]);

  const tailwindClass = useMemo(() => {
    const raw = gradientCssValue.replace(/\s+/g, '_');
    return 'bg-[' + raw + ']';
  }, [gradientCssValue]);

  const updateStop = (id: string, updates: Partial<ColorStop>) => {
    setStops(stops.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const addStop = () => {
    const newStop: ColorStop = {
      id: Date.now().toString(),
      color: '#3B82F6',
      position: Math.round(
        (stops[stops.length - 1]?.position || 0) / 2 + (stops[0]?.position || 0) / 2
      ),
    };
    setStops([...stops, newStop]);
  };

  const removeStop = (id: string) => {
    if (stops.length <= 2) return;
    setStops(stops.filter((s) => s.id !== id));
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApplyPreset = (p: typeof PRESETS[0]) => {
    setGradientType(p.type);
    setAngle(p.angle);
    setStops(p.stops);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Visual Gradient Studio"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Palette className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white capitalize">
                {gradientType}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {gradientType === 'linear' ? `${angle}°` : 'Circle'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-amber-400 truncate max-w-xs hidden sm:inline">
              {stops.length} Color Stops
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(`background: ${gradientCssValue};`, 'hud')}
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
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Color Themes:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handleApplyPreset(p)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                onClick={() => setGradientType('linear')}
                className={`px-3 py-1 rounded-lg ${
                  gradientType === 'linear'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Linear Gradient
              </button>
              <button
                onClick={() => setGradientType('radial')}
                className={`px-3 py-1 rounded-lg ${
                  gradientType === 'radial'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Radial Gradient
              </button>
            </div>
            <button
              onClick={addStop}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 text-xs font-mono flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Color
            </button>
          </div>

          {gradientType === 'linear' && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs">
              <div className="flex items-center justify-between mb-1.5 text-slate-300">
                <span className="flex items-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5 text-amber-400" /> Gradient Angle
                </span>
                <span className="text-amber-400 font-bold">{angle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>
          )}

          {/* Color Stop Controls */}
          <div className="space-y-2.5 font-mono text-xs">
            <span className="text-slate-400 block font-semibold">Color Stops ({stops.length}):</span>
            {sortedStops.map((s, idx) => (
              <div
                key={s.id}
                className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-3"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="color"
                    value={s.color}
                    onChange={(e) => updateStop(s.id, { color: e.target.value })}
                    className="w-8 h-8 rounded bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={s.color}
                    onChange={(e) => updateStop(s.id, { color: e.target.value })}
                    className="w-20 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white font-mono uppercase text-xs"
                  />
                </div>

                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={s.position}
                    onChange={(e) => updateStop(s.id, { position: Number(e.target.value) })}
                    className="w-full accent-amber-400 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <span className="w-9 text-right text-amber-400 font-bold">{s.position}%</span>
                </div>

                {stops.length > 2 && (
                  <button
                    onClick={() => removeStop(s.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    title="Remove stop"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Live Preview & Code
            </h2>
            <button
              onClick={() => copyToClipboard(`background: ${gradientCssValue};`, 'css')}
              className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1"
            >
              {copiedKey === 'css' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'css' ? 'Copied' : 'Copy CSS'}
            </button>
          </div>

          {/* Interactive Gradient Canvas */}
          <div
            style={{ background: gradientCssValue }}
            className="h-60 rounded-xl border border-white/20 shadow-xl flex items-center justify-center p-6 text-center transition-all duration-200"
          >
            <div className="p-3 px-4 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-white font-mono text-xs">
              <span className="font-bold text-amber-400 block mb-0.5">Live Gradient Output</span>
              <span className="text-slate-300 text-[11px]">{gradientCssValue}</span>
            </div>
          </div>

          {/* CSS Declarations */}
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase text-slate-500 font-bold">Standard CSS</span>
                <button
                  onClick={() => copyToClipboard(`background: ${gradientCssValue};`, 'css')}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  {copiedKey === 'css' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === 'css' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="text-slate-200 bg-slate-900/80 p-2.5 rounded border border-slate-800/80 break-all select-all">
                background: {gradientCssValue};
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
            <span>Pure client-side color rendering. Zero tracking or telemetry.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="css-gradient-generator" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default CssGradientPage;
