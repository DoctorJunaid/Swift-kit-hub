import React from 'react';
import {
  BUSINESS_MODEL_PRESETS,
  BusinessModelPreset,
} from '../../../stores/roasStore';
import { Check, ExternalLink, ShoppingBag, Video, Package, Zap, Truck } from 'lucide-react';

interface ModelsTabProps {
  activeModelId: string;
  onSelectModel: (presetId: string) => void;
  currencySymbol?: string;
}

export const ModelsTab: React.FC<ModelsTabProps> = ({ activeModelId, onSelectModel }) => {
  const getModelIcon = (id: string) => {
    switch (id) {
      case 'shopify-dtc':
        return <ShoppingBag className="w-4 h-4" />;
      case 'tiktok-shop-us':
        return <Video className="w-4 h-4" />;
      case 'amazon-fba':
        return <Package className="w-4 h-4" />;
      case 'saas-digital':
        return <Zap className="w-4 h-4" />;
      case 'dropshipping':
        return <Truck className="w-4 h-4" />;
      default:
        return <ShoppingBag className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">2026 Platform Fee Schedules &amp; Scopes</h3>
          <p className="text-xs text-[var(--ink-2)]">Select a documented marketplace take-rate to pre-fill merchant fee parameters.</p>
        </div>
      </div>

      <div className="space-y-3">
        {BUSINESS_MODEL_PRESETS.map((preset) => {
          const isActive = preset.id === activeModelId;

          return (
            <div
              key={preset.id}
              onClick={() => onSelectModel(preset.id)}
              className={`p-4 rounded-[16px] border transition-all cursor-pointer ${
                isActive
                  ? 'border-[var(--brand)] bg-[var(--brand)]/5 shadow-xs'
                  : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)]'
              }`}
            >
              <div className="flex items-start sm:items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-[var(--line)]">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-[10px] flex items-center justify-center ${isActive ? 'bg-[#111113] text-[#FFC21A]' : 'bg-[var(--surface-2)] text-[var(--ink)]'}`}>
                    {getModelIcon(preset.id)}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[var(--ink)] flex items-center gap-2">
                      <span>{preset.name}</span>
                      {isActive && (
                        <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-[#12B76A]/10 text-[#12B76A] border border-[#12B76A]/20 font-bold">
                          Active Preset
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-[var(--ink-3)]">
                      Standard fee: {preset.feePercent}% {preset.feeFixed > 0 ? `+ $${preset.feeFixed.toFixed(2)}` : ''} · {preset.refundPercent}% refund drag
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={preset.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-full text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)] transition-colors"
                    title="Open official documentation"
                    aria-label={`Official documentation for ${preset.name}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onSelectModel(preset.id)}
                    className={`px-3 py-1.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#111113] text-white'
                        : 'bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--line-strong)]'
                    }`}
                  >
                    {isActive ? 'Loaded' : 'Apply'}
                  </button>
                </div>
              </div>

              <p className="text-xs text-[var(--ink-2)] mb-3 leading-relaxed">{preset.scope}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-[10px] bg-[var(--surface-2)]">
                  <span className="font-mono font-bold text-[9px] uppercase tracking-wider text-[var(--ink-3)] block mb-0.5">
                    Included Fees:
                  </span>
                  <span className="text-[var(--ink)]">{preset.includedFees}</span>
                </div>
                <div className="p-2.5 rounded-[10px] bg-[var(--surface-2)]">
                  <span className="font-mono font-bold text-[9px] uppercase tracking-wider text-[var(--ink-3)] block mb-0.5">
                    Excluded / External Costs:
                  </span>
                  <span className="text-[var(--ink-2)]">{preset.excludedFees}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
