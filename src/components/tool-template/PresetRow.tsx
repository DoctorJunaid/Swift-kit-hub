import React, { useState } from 'react';
import {
  BUSINESS_MODEL_PRESETS,
  SAMPLE_DATA_PRESETS,
  BusinessModelPreset,
} from '../../stores/roasStore';
import { ShoppingBag, Video, Package, Zap, Truck, Info, Check } from 'lucide-react';

interface PresetRowProps {
  activeModelId: string;
  activeSampleId: string;
  onSelectModel: (presetId: string) => void;
  onSelectSample: (sampleId: string) => void;
}

export const PresetRow: React.FC<PresetRowProps> = ({
  activeModelId,
  activeSampleId,
  onSelectModel,
  onSelectSample,
}) => {
  const [selectedInfoPreset, setSelectedInfoPreset] = useState<BusinessModelPreset | null>(null);

  const getModelIcon = (id?: string) => {
    switch (id) {
      case 'shopify-dtc':
        return <ShoppingBag className="w-3.5 h-3.5" />;
      case 'tiktok-shop-us':
        return <Video className="w-3.5 h-3.5" />;
      case 'amazon-fba':
        return <Package className="w-3.5 h-3.5" />;
      case 'saas-digital':
        return <Zap className="w-3.5 h-3.5" />;
      case 'dropshipping':
        return <Truck className="w-3.5 h-3.5" />;
      default:
        return <ShoppingBag className="w-3.5 h-3.5" />;
    }
  };

  const activePreset = SAMPLE_DATA_PRESETS.find((s) => s.id === activeSampleId) || SAMPLE_DATA_PRESETS[0];
  const activeModel = BUSINESS_MODEL_PRESETS.find((m) => m.id === (activePreset.modelId || activeModelId)) || BUSINESS_MODEL_PRESETS[0];

  return (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      {/* Horizontal Unified Preset Pills - Full width on mobile, no conflicting dropdown */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          INDUSTRY PRESET:
        </span>

        {SAMPLE_DATA_PRESETS.map((preset) => {
          const isActive = preset.id === activeSampleId;
          const model = BUSINESS_MODEL_PRESETS.find((m) => m.id === preset.modelId) || BUSINESS_MODEL_PRESETS[0];
          const aovTag = preset.shortTag?.split(' · ')[0] || `$${preset.aov} AOV`;

          return (
            <div key={preset.id} className="relative inline-flex items-center shrink-0 z-10">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectSample(preset.id);
                  if (preset.modelId) {
                    onSelectModel(preset.modelId);
                  }
                }}
                className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                    : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
                }`}
              >
                <span className={isActive ? 'text-[#FFC21A]' : 'text-[var(--ink)]'}>
                  {getModelIcon(preset.modelId)}
                </span>
                <span>{preset.name}</span>
                <span className={`text-[10px] font-mono ${isActive ? 'text-[#FFC21A]/80' : 'text-[var(--ink-3)]'}`}>
                  ({aovTag})
                </span>
              </button>

              {isActive && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedInfoPreset(model);
                  }}
                  className="w-5 h-5 -ml-2 mr-1 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
                  title={`View ${model.name} platform fee schedule & details`}
                  aria-label={`View ${model.name} details`}
                >
                  <Info className="w-2.5 h-2.5 text-[#FFC21A]" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Only: Clean Static Fee Schedule Badge (Hidden on mobile so pills get 100% width) */}
      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold shrink-0">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">PLATFORM FEE:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {activeModel.feePercent}% + ${activeModel.feeFixed.toFixed(2)}
        </span>
      </div>

      {/* Fee Model Info Modal Popover */}
      {selectedInfoPreset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-[20px] bg-[var(--surface)] border border-[var(--line)] shadow-2xl p-5 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-full bg-[#111113] text-[#FFC21A]">
                  {getModelIcon(selectedInfoPreset.id)}
                </span>
                <h3 className="font-display font-bold text-base text-[var(--ink)]">
                  {selectedInfoPreset.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInfoPreset(null)}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[var(--ink-2)] mb-3 leading-relaxed">
              {selectedInfoPreset.scope}
            </p>

            <div className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] space-y-1.5 font-mono text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-[var(--ink-3)]">Processing Fee:</span>
                <span className="font-bold text-[var(--ink)]">{selectedInfoPreset.feePercent}% + ${selectedInfoPreset.feeFixed.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-3)]">Refund Reserve:</span>
                <span className="font-bold text-[var(--ink)]">{selectedInfoPreset.refundPercent}%</span>
              </div>
              {selectedInfoPreset.includedFees && (
                <div className="pt-1.5 border-t border-[var(--line)] text-[11px]">
                  <span className="text-[var(--ink-3)] block font-bold mb-0.5">Included Fees:</span>
                  <span className="text-[var(--ink-2)] block">{selectedInfoPreset.includedFees}</span>
                </div>
              )}
              {selectedInfoPreset.excludedFees && (
                <div className="pt-1 border-t border-[var(--line)] text-[11px]">
                  <span className="text-[var(--ink-3)] block font-bold mb-0.5">Excluded Overhead:</span>
                  <span className="text-[var(--ink-2)] block">{selectedInfoPreset.excludedFees}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
              <span>Audited: {selectedInfoPreset.lastAudited}</span>
              <button
                type="button"
                onClick={() => setSelectedInfoPreset(null)}
                className="px-3.5 py-1.5 rounded-full bg-[#111113] text-[#FFC21A] font-bold cursor-pointer hover:bg-black transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
