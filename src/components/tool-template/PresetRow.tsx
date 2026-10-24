import React, { useState, useRef, useEffect } from 'react';
import {
  BUSINESS_MODEL_PRESETS,
  SAMPLE_DATA_PRESETS,
  BusinessModelPreset,
  SampleDataPreset,
} from '../../stores/roasStore';
import { ShoppingBag, Video, Package, Zap, Truck, Info, ChevronDown, Check, ExternalLink } from 'lucide-react';

interface PresetRowProps {
  activeModelId: string;
  activeSampleId: string;
  onSelectModel: (preset: BusinessModelPreset) => void;
  onSelectSample: (sample: SampleDataPreset) => void;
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
    <div className="w-full flex items-center justify-between gap-3 py-2 border-b border-[var(--line)]">
      {/* Left: Horizontal Fees Preset Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 max-w-full">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          Fee Model:
        </span>

        {BUSINESS_MODEL_PRESETS.map((preset) => {
          const isActive = preset.id === activeModelId;
          return (
            <div key={preset.id} className="relative inline-flex items-center shrink-0">
              <button
                type="button"
                onClick={() => onSelectModel(preset)}
                className={`inline-flex items-center gap-1.5 h-9 sm:h-8 px-3 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#111113] text-white shadow-xs'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink-3)] hover:text-[var(--ink)]'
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
                  onClick={() => setSelectedInfoPreset(preset)}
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
      <div className="relative shrink-0" ref={sampleDropdownRef}>
        <button
          type="button"
          onClick={() => setShowSampleDropdown(!showSampleDropdown)}
          className="inline-flex items-center gap-1.5 h-9 sm:h-8 px-3 rounded-full bg-[var(--surface)] border border-[var(--line-strong)] text-[var(--ink)] text-xs font-mono font-medium hover:border-[var(--ink-2)] transition-all cursor-pointer shadow-2xs"
          aria-expanded={showSampleDropdown}
          aria-haspopup="listbox"
        >
          <span className="text-[var(--ink-3)] text-[11px] uppercase tracking-wider hidden lg:inline">Sample:</span>
          <span className="font-semibold truncate max-w-[120px] sm:max-w-[150px]">{activeSample.name}</span>
          <ChevronDown className="w-3 h-3 text-[var(--ink-3)]" />
        </button>

        {showSampleDropdown && (
          <div className="absolute right-0 top-full mt-1.5 w-64 rounded-[16px] bg-[var(--surface)] border border-[var(--line-strong)] shadow-xl p-1.5 z-50 text-left">
            <div className="px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] border-b border-[var(--line)] mb-1">
              Sample Industry Economics
            </div>
            {SAMPLE_DATA_PRESETS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  onSelectSample(sample);
                  setShowSampleDropdown(false);
                }}
                className={`w-full flex items-center justify-between p-2 rounded-[10px] text-xs transition-colors cursor-pointer ${
                  sample.id === activeSampleId
                    ? 'bg-[var(--surface-2)] font-semibold text-[var(--ink)]'
                    : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
                }`}
              >
                <div>
                  <div className="font-medium">{sample.name}</div>
                  <div className="text-[10px] font-mono text-[var(--ink-3)]">{sample.shortTag}</div>
                </div>
                {sample.id === activeSampleId && <Check className="w-3.5 h-3.5 text-[#12B76A]" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Preset Info Popover Modal / Bottom Sheet */}
      {selectedInfoPreset && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
          onClick={() => setSelectedInfoPreset(null)}
        >
          <div
            className="w-full max-w-md rounded-[20px] bg-[var(--surface)] border border-[var(--line-strong)] shadow-2xl p-6 text-left relative animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-[8px] bg-[#111113] text-[#FFC21A]">
                  {getModelIcon(selectedInfoPreset.id)}
                </span>
                <div>
                  <h3 className="font-display font-bold text-base text-[var(--ink)] leading-none">
                    {selectedInfoPreset.name}
                  </h3>
                  <span className="font-mono text-[10px] text-[var(--ink-3)]">
                    Audited {selectedInfoPreset.lastAudited}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInfoPreset(null)}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--ink-2)] flex items-center justify-center hover:bg-[var(--line-strong)] text-xs cursor-pointer"
                aria-label="Close preset details"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <p className="text-[var(--ink-2)]">{selectedInfoPreset.scope}</p>

              <div className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] block mb-1">
                  Included In Model:
                </span>
                <p className="text-[var(--ink)] font-medium">{selectedInfoPreset.includedFees}</p>
              </div>

              <div className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)]">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] block mb-1">
                  Excluded / Variable:
                </span>
                <p className="text-[var(--ink-2)]">{selectedInfoPreset.excludedFees}</p>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <a
                  href={selectedInfoPreset.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] font-semibold text-[var(--ink)] hover:underline inline-flex items-center gap-1"
                >
                  <span>Official Fee Schedule</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <button
                  type="button"
                  onClick={() => setSelectedInfoPreset(null)}
                  className="px-4 py-1.5 rounded-full bg-[#111113] text-white font-mono text-xs font-semibold cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
