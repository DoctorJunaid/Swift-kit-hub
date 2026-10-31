import React, { useState, useRef, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  DEFAULT_YOUTUBE_STATE,
  SIMULATED_COMPETITOR_VIDEOS,
  YouTubePreviewState,
  analyzeTitleTruncation,
  exportAbComparisonCanvas,
} from '../../utils/youtubePreviewEngine';
import {
  Tv,
  Smartphone,
  Search,
  Sidebar,
  Sun,
  Moon,
  Upload,
  Download,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Check,
  RotateCcw,
} from 'lucide-react';

interface YouTubeThumbnailTesterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const YouTubeThumbnailTesterPage: React.FC<YouTubeThumbnailTesterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [state, setState] = useState<YouTubePreviewState>(DEFAULT_YOUTUBE_STATE);
  const [activeVariantIndex, setActiveVariantIndex] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const truncation = useMemo(() => {
    return analyzeTitleTruncation(state.title);
  }, [state.title]);

  const updateState = <K extends keyof YouTubePreviewState>(key: K, value: YouTubePreviewState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleThumbnailUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    const updatedVariants = [...state.variants];
    updatedVariants[activeVariantIndex] = {
      ...updatedVariants[activeVariantIndex],
      imageUrl: url,
    };
    updateState('variants', updatedVariants);
  };

  const handleExportComparison = async () => {
    setIsExporting(true);
    try {
      const dataUrl = await exportAbComparisonCanvas(state);
      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `YouTube_Thumbnail_AB_Comparison_${Date.now()}.png`;
        a.click();
      }
    } catch (err) {
      console.error('Failed to export comparison canvas:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const currentVariant = state.variants[activeVariantIndex] || state.variants[0];
  const isDark = state.theme === 'dark';

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Variant Switcher:
        </span>
        {state.variants.map((v, idx) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setActiveVariantIndex(idx)}
            className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeVariantIndex === idx
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => updateState('theme', isDark ? 'light' : 'dark')}
          className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-bold flex items-center gap-1.5 cursor-pointer"
        >
          {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
          {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* 1. Upload Thumbnail */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
            Upload Thumbnail for {currentVariant.label}:
          </label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Choose Image
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleThumbnailUpload(e.target.files[0]);
            }
          }}
        />

        <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
          <img
            src={currentVariant.imageUrl}
            alt="Thumbnail Preview"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-mono font-bold">
            {state.duration}
          </div>
        </div>
      </div>

      {/* 2. Video Title & Metadata */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Video Title:
            </label>
            <span
              className={`text-[10px] font-mono font-bold ${
                truncation.charCount > 60 ? 'text-amber-600' : 'text-slate-500'
              }`}
            >
              {truncation.charCount} / 100 chars
            </span>
          </div>
          <input
            type="text"
            value={state.title}
            onChange={(e) => updateState('title', e.target.value)}
            className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
          />
        </div>

        {/* Truncation warning */}
        {truncation.mobileTruncates && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Mobile Truncation Alert:</span> Characters beyond 55 may be cut with "..." on smartphones.
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Channel Name
            </label>
            <input
              type="text"
              value={state.channelName}
              onChange={(e) => updateState('channelName', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Duration (e.g. 14:28)
            </label>
            <input
              type="text"
              value={state.duration}
              onChange={(e) => updateState('duration', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Views (e.g. 284K views)
            </label>
            <input
              type="text"
              value={state.views}
              onChange={(e) => updateState('views', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Publish Time
            </label>
            <input
              type="text"
              value={state.publishedTime}
              onChange={(e) => updateState('publishedTime', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Export A/B Sheet */}
      <button
        type="button"
        onClick={handleExportComparison}
        disabled={isExporting}
        className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
      >
        <Download className="w-4 h-4 text-white" />
        {isExporting ? 'Generating Comparison Sheet...' : 'Export A/B Comparison Board (PNG)'}
      </button>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Viewport Tabs */}
      <div className="flex border-b border-[var(--line)] gap-2 pb-2">
        <button
          type="button"
          onClick={() => updateState('viewMode', 'desktop-home')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            state.viewMode === 'desktop-home'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Tv className="w-3.5 h-3.5" /> Desktop Home
        </button>
        <button
          type="button"
          onClick={() => updateState('viewMode', 'mobile-feed')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            state.viewMode === 'mobile-feed'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" /> Mobile Feed
        </button>
        <button
          type="button"
          onClick={() => updateState('viewMode', 'desktop-sidebar')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            state.viewMode === 'desktop-sidebar'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Sidebar className="w-3.5 h-3.5" /> Suggested Sidebar
        </button>
      </div>

      {/* Simulated YouTube Canvas */}
      <div
        className={`p-6 rounded-[24px] border transition-colors shadow-card ${
          isDark
            ? 'bg-[#0F0F0F] text-[#F1F1F1] border-slate-800'
            : 'bg-white text-[#0F0F0F] border-slate-200'
        }`}
      >
        {state.viewMode === 'desktop-home' ? (
          /* Desktop Home Grid Simulation */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* User Video Card */}
            <div className="space-y-2.5">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-800">
                <img
                  src={currentVariant.imageUrl}
                  alt={state.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-mono font-bold">
                  {state.duration}
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <img
                  src={state.avatarUrl}
                  alt={state.channelName}
                  className="w-9 h-9 rounded-full object-cover shrink-0 mt-0.5"
                />
                <div className="space-y-0.5">
                  <h4 className="font-semibold text-xs leading-snug line-clamp-2">
                    {state.title}
                  </h4>
                  <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {state.channelName}
                  </div>
                  <div className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {state.views} • {state.publishedTime}
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Competitor Videos */}
            {SIMULATED_COMPETITOR_VIDEOS.slice(0, 3).map((vid, i) => (
              <div key={i} className="space-y-2.5 opacity-80 hover:opacity-100 transition-opacity">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-800">
                  <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover" />
                  <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-mono font-bold">
                    {vid.duration}
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <div className="w-9 h-9 rounded-full bg-slate-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <h4 className="font-semibold text-xs leading-snug line-clamp-2">{vid.title}</h4>
                    <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {vid.channel}
                    </div>
                    <div className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {vid.views} • {vid.time}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : state.viewMode === 'mobile-feed' ? (
          /* Mobile Feed Simulation */
          <div className="max-w-[340px] mx-auto space-y-3">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-800">
              <img
                src={currentVariant.imageUrl}
                alt={state.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-mono font-bold">
                {state.duration}
              </div>
            </div>

            <div className="flex gap-3 items-start px-1">
              <img
                src={state.avatarUrl}
                alt={state.channelName}
                className="w-9 h-9 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 space-y-0.5">
                <h4 className="font-semibold text-xs leading-snug line-clamp-2">
                  {state.title}
                </h4>
                <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {state.channelName} • {state.views} • {state.publishedTime}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Desktop Sidebar Suggested Feed */
          <div className="space-y-3 max-w-md">
            <div className="flex gap-2.5 items-start p-2 rounded-xl border border-transparent hover:border-slate-700 transition-colors">
              <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0 bg-slate-800">
                <img
                  src={currentVariant.imageUrl}
                  alt={state.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/85 text-white text-[9px] font-mono font-bold">
                  {state.duration}
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-semibold text-xs leading-snug line-clamp-2">{state.title}</h4>
                <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {state.channelName}
                </div>
                <div className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {state.views} • {state.publishedTime}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => setState(DEFAULT_YOUTUBE_STATE)}
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
