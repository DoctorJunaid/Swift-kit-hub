import React, { useState, useRef, useEffect } from 'react';
import {
  BUSINESS_MODEL_PRESETS,
  SAMPLE_DATA_PRESETS,
  BusinessModelPreset,
  SampleDataPreset,
} from '../../stores/roasStore';
import { ShoppingBag, Video, Package, Zap, Truck, Info, ChevronDown, Check } from 'lucide-react';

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
  const [showSampleDropdown, setShowSampleDropdown] = useState<boolean>(false);
  const [selectedInfoPreset, setSelectedInfoPreset] = useState<BusinessModelPreset | null>(null);
  const sampleDropdownRef = useRef<HTMLDivElement>(null);

  // Close sample dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (sampleDropdownRef.current && !sampleDropdownRef.current.contains(e.target as Node)) {
        setShowSampleDropdown(false);
      }
    };
    if (showSampleDropdown) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showSampleDropdown]);

  const getModelIcon = (id: string) => {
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

  const activeSample = SAMPLE_DATA_PRESETS.find((s) => s.id === activeSampleId) || SAMPLE_DATA_PRESETS[0];

  return (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      {/* Left: Horizontal Fees Preset Chips matching Home Page */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          FEE MODEL:
        </span>

        {BUSINESS_MODEL_PRESETS.map((preset) => {
          const isActive = preset.id === activeModelId;
          return (
            <div key={preset.id} className="relative inline-flex items-center shrink-0 z-10">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectModel(preset.id);
                }}
                className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#111113] text-[#FFC21A] border border-[#111113] shadow-xs'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                <span className={isActive ? 'text-[#FFC21A]' : 'text-[var(--ink-3)]'}>
                  {getModelIcon(preset.id)}
                </span>
                <span>{preset.shortName}</span>
              </button>

              {isActive && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedInfoPreset(preset);
                  }}
                  className="w-5 h-5 -ml-2 mr-1 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="View fee audit & schedule details"
                  aria-label={`View ${preset.name} details`}
                >
                  <Info className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Right: Sample Data Dropdown */}
      <div className="relative self-end sm:self-auto shrink-0" ref={sampleDropdownRef}>
        <button
          type="button"
          onClick={() => setShowSampleDropdown(!showSampleDropdown)}
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold hover:border-[#FFC21A] transition-all cursor-pointer shadow-2xs"
          aria-expanded={showSampleDropdown}
          aria-haspopup="listbox"
        >
          <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">SAMPLE:</span>
          <span className="font-bold truncate max-w-[130px] sm:max-w-[150px]">{activeSample.name}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-3)]" />
        </button>

        {showSampleDropdown && (
          <div className="absolute right-0 top-full mt-1.5 w-64 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] shadow-xl p-1.5 z-50 text-left animate-in fade-in zoom-in-95 duration-100">
            <div className="px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] border-b border-[var(--line)] mb-1">
              Sample Industry Scenarios
            </div>
            {SAMPLE_DATA_PRESETS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  onSelectSample(sample.id);
                  setShowSampleDropdown(false);
                }}
                className={`w-full flex items-center justify-between p-2 rounded-[10px] text-xs transition-colors cursor-pointer ${
                  sample.id === activeSampleId
                    ? 'bg-[#111113] text-[#FFC21A] font-bold'
                    : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
                }`}
              >
                <div>
                  <div className="font-semibold">{sample.name}</div>
                  <div className={`text-[10px] font-mono ${sample.id === activeSampleId ? 'text-[#FFC21A]/70' : 'text-[var(--ink-3)]'}`}>{sample.shortTag}</div>
                </div>
                {sample.id === activeSampleId && <Check className="w-3.5 h-3.5 text-[#FFC21A]" />}
              </button>
            ))}
          </div>
        )}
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
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[var(--ink-2)] mb-3 leading-relaxed">
              {selectedInfoPreset.description}
            </p>

            <div className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] space-y-1.5 font-mono text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-[var(--ink-3)]">Processing Fee:</span>
                <span className="font-bold text-[var(--ink)]">{selectedInfoPreset.feePercent}% + ${selectedInfoPreset.feeFixed.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-3)]">Marketplace Referral:</span>
                <span className="font-bold text-[var(--ink)]">{selectedInfoPreset.referralPercent}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-3)]">Refund Reserve:</span>
                <span className="font-bold text-[var(--ink)]">{selectedInfoPreset.refundPercent}%</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[var(--line)] text-[11px]">
                <span className="text-[var(--ink-3)]">Fee Scope:</span>
                <span className="text-[var(--ink-2)]">{selectedInfoPreset.feeScope}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
              <span>Audited: {selectedInfoPreset.lastAudited}</span>
              <button
                type="button"
                onClick={() => setSelectedInfoPreset(null)}
                className="px-3 py-1.5 rounded-full bg-[#111113] text-white font-semibold cursor-pointer"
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
