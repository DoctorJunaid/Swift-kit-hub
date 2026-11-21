import React, { useState } from 'react';

export interface KpiTileProps {
  label?: string;
  title?: string;
  value: string;
  subnote?: string;
  subtext?: string;
  subtitle?: string;
  formula?: string;
  trend?: 'positive' | 'negative' | 'neutral' | string;
  status?: string;
  color?: string;
  theme?: string;
  tone?: string;
  hint?: string;
  tooltipText?: string;
}

export const KpiTile: React.FC<KpiTileProps> = ({
  label,
  title,
  value,
  subnote,
  subtext,
  subtitle,
  formula,
  trend,
  status,
  color,
  theme,
  tone,
  hint,
  tooltipText,
}) => {
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const displayLabel = label || title || '';
  const displaySubnote = subnote || subtext || subtitle || hint || '';
  const displayFormula = formula || displayLabel;
  const activeTheme = theme || tone || trend || color || status;

  // Curated friendly pastel aesthetic inspired by reference tablet card system
  const getThemePalette = (t?: string) => {
    const key = (t || '').toLowerCase();
    if (key === 'positive' || key === 'emerald' || key === 'green' || key === 'success') {
      return {
        cardBg: 'bg-[#F0FDF4]',
        border: 'border-[#BBF7D0]',
        hoverBorder: 'hover:border-[#86EFAC]',
        pillBg: 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]/60',
        valColor: 'text-[#14532D]',
        dotColor: 'bg-[#22C55E]',
      };
    }
    if (key === 'negative' || key === 'rose' || key === 'red' || key === 'loss' || key === 'danger') {
      return {
        cardBg: 'bg-[#FFF1F2]',
        border: 'border-[#FECDD3]',
        hoverBorder: 'hover:border-[#FDA4AF]',
        pillBg: 'bg-[#FFE4E6] text-[#9F1239] border border-[#FDA4AF]/60',
        valColor: 'text-[#881337]',
        dotColor: 'bg-[#F43F5E]',
      };
    }
    if (key === 'amber' || key === 'yellow' || key === 'warning' || key === 'warn') {
      return {
        cardBg: 'bg-[#FEFCE8]',
        border: 'border-[#FEF08A]',
        hoverBorder: 'hover:border-[#FDE047]',
        pillBg: 'bg-[#FEF9C3] text-[#854D0E] border border-[#FDE047]/60',
        valColor: 'text-[#713F12]',
        dotColor: 'bg-[#EAB308]',
      };
    }
    if (key === 'purple' || key === 'lavender' || key === 'violet') {
      return {
        cardBg: 'bg-[#F5F3FF]',
        border: 'border-[#DDD6FE]',
        hoverBorder: 'hover:border-[#C4B5FD]',
        pillBg: 'bg-[#EDE9FE] text-[#5B21B6] border border-[#C4B5FD]/60',
        valColor: 'text-[#4C1D95]',
        dotColor: 'bg-[#A855F7]',
      };
    }
    if (key === 'peach' || key === 'orange') {
      return {
        cardBg: 'bg-[#FFF7ED]',
        border: 'border-[#FED7AA]',
        hoverBorder: 'hover:border-[#FDBA74]',
        pillBg: 'bg-[#FFEDD5] text-[#9A3412] border border-[#FDBA74]/60',
        valColor: 'text-[#7C2D12]',
        dotColor: 'bg-[#F97316]',
      };
    }
    if (key === 'blue' || key === 'sky' || key === 'cyan' || key === 'info') {
      return {
        cardBg: 'bg-[#F0F9FF]',
        border: 'border-[#BAE6FD]',
        hoverBorder: 'hover:border-[#7DD3FC]',
        pillBg: 'bg-[#E0F2FE] text-[#075985] border border-[#7DD3FC]/60',
        valColor: 'text-[#0C4A6E]',
        dotColor: 'bg-[#0EA5E9]',
      };
    }
    // Clean default: gentle warm tint with rounded pastel pill
    return {
      cardBg: 'bg-white',
      border: 'border-slate-200/90',
      hoverBorder: 'hover:border-slate-400',
      pillBg: 'bg-slate-100 text-slate-700 border border-slate-200',
      valColor: 'text-slate-900',
      dotColor: 'bg-slate-400',
    };
  };

  const palette = getThemePalette(activeTheme);

  return (
    <div
      className={`relative flex flex-col justify-between p-4 min-h-[96px] rounded-[20px] ${palette.cardBg} border ${palette.border} ${palette.hoverBorder} shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 text-left group transition-all duration-200 cursor-default select-none`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={() => setShowTooltip(!showTooltip)}
    >
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${palette.pillBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${palette.dotColor}`} />
          <span className="truncate">{displayLabel}</span>
        </span>
      </div>

      <div className={`font-mono font-extrabold text-[20px] sm:text-[22px] lg:text-[24px] ${palette.valColor} leading-none tracking-tight tabular-nums truncate my-1`}>
        {value}
      </div>

      <div className="font-sans text-[11px] text-slate-500 truncate font-medium">
        {displaySubnote}
      </div>

      {/* Floating Formula Tooltip on hover/tap */}
      {showTooltip && (
        <div className="absolute left-0 bottom-full mb-2 w-64 p-3 rounded-[16px] bg-[#110C1D] text-white text-[11px] shadow-2xl z-30 pointer-events-none animate-in fade-in zoom-in-95 duration-100 border border-white/10">
          <div className="font-mono text-[9px] text-[#C4B5FD] font-bold uppercase tracking-wider mb-0.5">
            Deterministic Formula
          </div>
          <div className="font-mono text-white/95 font-bold leading-snug">{displayFormula}</div>
          {tooltipText && <div className="text-white/70 text-[10px] mt-1.5 leading-snug">{tooltipText}</div>}
        </div>
      )}
    </div>
  );
};
