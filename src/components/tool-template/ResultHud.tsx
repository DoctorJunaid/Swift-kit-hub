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

  let textColor = 'text-[#F04438]';
  let badgeClass = 'bg-[#F04438]/10 text-[#F04438] border-[#F04438]/20';
  let StatusIcon = AlertCircle;
  let statusText = 'Loss';

  if (isProfit) {
    textColor = 'text-[#12B76A]';
    badgeClass = 'bg-[#12B76A]/10 text-[#12B76A] border-[#12B76A]/20';
    StatusIcon = CheckCircle2;
    statusText = 'Profit';
  } else if (isBreakEven) {
    textColor = 'text-[#F79009]';
    badgeClass = 'bg-[#F79009]/15 text-[#F79009] border-[#F79009]/25';
    StatusIcon = AlertTriangle;
    statusText = 'Break-Even';
  }

  const formattedProfit = formatCurrencySafe(netProfitPerOrder, currencySymbol);

  return (
    <div className="lg:hidden sticky top-[56px] z-40 w-full bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--line-strong)] shadow-xs transition-all">
      <div className="max-w-[1280px] mx-auto px-4 h-[64px] flex items-center justify-between gap-2">
        {/* Left: Net Profit Number & Status */}
        <div className="flex items-center gap-2">
          <div className="flex flex-col text-left">
            <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-3)] leading-tight">
              Net / Order
            </span>
            <span className={`font-mono font-black text-[22px] leading-tight tabular-nums ${textColor}`}>
              {formattedProfit}
            </span>
          </div>

          <div className={`hidden min-[360px]:inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${badgeClass}`}>
            <StatusIcon className="w-2.5 h-2.5" />
            <span>{statusText}</span>
          </div>
        </div>

        {/* Right: BE ROAS & POAS mini stats + Expand Chevron */}
        <div className="flex items-center gap-2.5 text-right">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-[var(--ink-2)]">
            <span>
              BE <strong className="text-[var(--ink)]">{formatMultiplierSafe(breakEvenRoas)}</strong>
            </span>
            <span className="text-[10px] text-[var(--ink-3)]">
              POAS <strong className="text-[var(--ink)]">{formatMultiplierSafe(currentPoas)}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Toggle mobile KPI sheet"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable 2x2 KPI Sheet on mobile */}
      {isExpanded && (
        <div className="p-3 bg-[var(--surface-2)] border-t border-[var(--line)] grid grid-cols-2 gap-2 text-left animate-in slide-in-from-top-2 duration-150">
          <div className="p-2.5 rounded-[10px] bg-[var(--surface)] border border-[var(--line)]">
            <span className="font-mono text-[9px] font-bold uppercase text-[var(--ink-3)] block">BE ROAS</span>
            <span className="font-mono text-base font-extrabold text-[var(--ink)] block">{formatMultiplierSafe(breakEvenRoas)}</span>
            <span className="text-[10px] text-[var(--ink-3)]">Floor floor</span>
          </div>
          <div className="p-2.5 rounded-[10px] bg-[var(--surface)] border border-[var(--line)]">
            <span className="font-mono text-[9px] font-bold uppercase text-[var(--ink-3)] block">Current ROAS</span>
            <span className="font-mono text-base font-extrabold text-[var(--ink)] block">{formatMultiplierSafe(currentRoas)}</span>
            <span className="text-[10px] text-[var(--ink-3)]">Realized</span>
          </div>
          <div className="p-2.5 rounded-[10px] bg-[var(--surface)] border border-[var(--line)]">
            <span className="font-mono text-[9px] font-bold uppercase text-[var(--ink-3)] block">Kill CPA</span>
            <span className="font-mono text-base font-extrabold text-[var(--ink)] block">{formatCurrencySafe(contributionMargin, currencySymbol)}</span>
            <span className="text-[10px] text-[var(--ink-3)]">Max allowable</span>
          </div>
          <div className="p-2.5 rounded-[10px] bg-[var(--surface)] border border-[var(--line)]">
            <span className="font-mono text-[9px] font-bold uppercase text-[var(--ink-3)] block">Target CPA (20%)</span>
            <span className="font-mono text-base font-extrabold text-[var(--ink)] block">{formatCurrencySafe(targetCpa, currencySymbol)}</span>
            <span className="text-[10px] text-[var(--ink-3)]">Growth target</span>
          </div>
        </div>
      )}
    </div>
  );
};
