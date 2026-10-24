import React, { useState } from 'react';

interface KpiTileProps {
  label: string;
  value: string;
  subnote: string;
  formula: string;
  accentColor?: string; // e.g. '#12B76A' or '#F04438' or '#F79009'
  tooltipText?: string;
}

export const KpiTile: React.FC<KpiTileProps> = ({
  label,
  value,
  subnote,
  formula,
  accentColor = '#FFC21A',
  tooltipText,
}) => {
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  return (
    <div
      className="relative flex flex-col justify-between p-3 sm:p-3.5 h-[88px] rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] shadow-2xs text-left group transition-all hover:border-[var(--line-strong)]"
      style={{ borderLeftWidth: '3px', borderLeftColor: accentColor }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={() => setShowTooltip(!showTooltip)}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="font-mono text-[10px] sm:text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider truncate">
          {label}
        </span>
      </div>

      <div className="font-mono font-extrabold text-[20px] sm:text-[22px] lg:text-[24px] text-[var(--ink)] leading-none tabular-nums truncate">
        {value}
      </div>

      <div className="text-[11px] text-[var(--ink-2)] truncate font-normal">
        {subnote}
      </div>

      {/* Floating Formula Tooltip on hover/tap */}
      {showTooltip && (
        <div className="absolute left-0 bottom-full mb-1.5 w-52 p-2.5 rounded-[12px] bg-[#111113] text-white text-[11px] shadow-xl z-30 pointer-events-none animate-in fade-in duration-150">
          <div className="font-mono text-[9px] text-[#FFC21A] font-bold uppercase tracking-wider mb-0.5">
            Formula Definition
          </div>
          <div className="font-mono text-white/90 font-medium">{formula}</div>
          {tooltipText && <div className="text-white/70 text-[10px] mt-1">{tooltipText}</div>}
        </div>
      )}
    </div>
  );
};
