import React, { useState } from 'react';
import {
  RoasDerivedOutputs,
  formatCurrencySafe,
  formatMultiplierSafe,
} from '../../stores/roasStore';
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ResultHudProps {
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
}

export const ResultHud: React.FC<ResultHudProps> = ({ derived, currencySymbol = '$' }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const { netProfitPerOrder, breakEvenRoas, currentRoas, currentPoas, contributionMargin, targetCpa } = derived;

  const isLoss = netProfitPerOrder < -0.05;
  const isBreakEven = Math.abs(netProfitPerOrder) <= 0.05;
  const isProfit = netProfitPerOrder > 0.05;

  let profitColor = 'text-[#F04438]';
  let badgeClass = 'bg-[#F04438]/20 text-[#F04438] border-[#F04438]/30';
  let StatusIcon = AlertCircle;
  let statusText = 'Loss';

  if (isProfit) {
    profitColor = 'text-[#12B76A]';
    badgeClass = 'bg-[#12B76A]/20 text-[#12B76A] border-[#12B76A]/30';
    StatusIcon = CheckCircle2;
    statusText = 'Profit';
  } else if (isBreakEven) {
    profitColor = 'text-[#FFC21A]';
    badgeClass = 'bg-[#FFC21A]/20 text-[#FFC21A] border-[#FFC21A]/30';
    StatusIcon = AlertTriangle;
    statusText = 'Break-Even';
  }

  const formattedProfit = formatCurrencySafe(netProfitPerOrder, currencySymbol);

  return (
    <div className="lg:hidden sticky top-[56px] z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all">
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        {/* Left: Net Profit Number & Status Pill */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              NET / ORDER
            </span>
            <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
              {formattedProfit}
            </span>
          </div>

          <div className={`hidden min-[360px]:inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold shrink-0 ${badgeClass}`}>
            <StatusIcon className="w-2.5 h-2.5" />
            <span>{statusText}</span>
          </div>
        </div>

        {/* Right: BE ROAS & POAS mini stats + Expand Button */}
        <div className="flex items-center gap-2 text-right shrink-0">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
            <span>
              BE <strong className="text-white font-bold">{formatMultiplierSafe(breakEvenRoas)}</strong>
            </span>
            <span className="text-[10px] text-white/60">
              POAS <strong className="text-[#FFC21A] font-bold">{formatMultiplierSafe(currentPoas)}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FFC21A] hover:text-[#14120A] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Toggle mobile KPI sheet"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable 2x2 Obsidian Glass KPI Sheet on mobile */}
      {isExpanded && (
        <div className="p-3 bg-[#18181B] border-t border-white/10 grid grid-cols-2 gap-2 text-left animate-in slide-in-from-top-2 duration-150">
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">BE ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplierSafe(breakEvenRoas)}</span>
            <span className="font-mono text-[10px] text-white/60">Survival floor</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Current ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplierSafe(currentRoas)}</span>
            <span className="font-mono text-[10px] text-white/60">Realized return</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Kill-Point CPA</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrencySafe(contributionMargin, currencySymbol)}</span>
            <span className="font-mono text-[10px] text-white/60">Max ad acquisition</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Target CPA (20%)</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrencySafe(targetCpa, currencySymbol)}</span>
            <span className="font-mono text-[10px] text-white/60">Margin target</span>
          </div>
        </div>
      )}
    </div>
  );
};
