import React, { useState } from 'react';

interface KpiTileProps {
  label: string;
  value: string;
  subnote?: string;
  subtext?: string;
  formula?: string;
  trend?: 'positive' | 'negative' | 'neutral' | string;
  status?: string;
  color?: string;
  tooltipText?: string;
}

export const KpiTile: React.FC<KpiTileProps> = ({
  label,
  value,
  subnote,
  subtext,
  formula,
  trend,
  status,
  color,
  tooltipText,
}) => {
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const displaySubnote = subnote || subtext || '';
  const displayFormula = formula || label;

  return (
    <div
      className="relative flex flex-col justify-between p-3.5 sm:p-4 min-h-[92px] rounded-[16px] bg-white border border-[var(--line)] hover:border-[#FFC21A] shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] text-left group transition-all cursor-default select-none"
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

      <div className="font-mono text-[10px] sm:text-[11px] text-[var(--ink-2)] truncate font-medium">
        {displaySubnote}
      </div>

      {/* Floating Formula Tooltip on hover/tap matching Home Page dark card */}
      {showTooltip && (
        <div className="absolute left-0 bottom-full mb-1.5 w-56 p-3 rounded-[14px] bg-[#111113] text-white text-[11px] shadow-2xl z-30 pointer-events-none animate-in fade-in zoom-in-95 duration-100 border border-white/10">
          <div className="font-mono text-[9px] text-[#FFC21A] font-bold uppercase tracking-wider mb-0.5">
            Deterministic Formula
          </div>
          <div className="font-mono text-white/90 font-bold">{displayFormula}</div>
          {tooltipText && <div className="text-white/70 text-[10px] mt-1 leading-snug">{tooltipText}</div>}
        </div>
      )}
    </div>
  );
};
