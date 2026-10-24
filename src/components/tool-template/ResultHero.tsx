import React from 'react';
import { RoasDerivedOutputs, formatCurrencySafe, formatPercentSafe, formatMultiplierSafe } from '../../stores/roasStore';
import { AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ResultHeroProps {
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
}

export const ResultHero: React.FC<ResultHeroProps> = ({ derived, currencySymbol = '$' }) => {
  const { netProfitPerOrder, netMarginPercent, currentPoas, profitStatus, profitStatusLabel } = derived;

  const isLoss = netProfitPerOrder < -0.05;
  const isBreakEven = Math.abs(netProfitPerOrder) <= 0.05;
  const isProfit = netProfitPerOrder > 0.05;

  let textColor = 'text-[#F04438]';
  let badgeBg = 'bg-[#F04438]/10 border-[#F04438]/20 text-[#F04438]';
  let StatusIcon = AlertCircle;

  if (isProfit) {
    textColor = 'text-[#12B76A]';
    badgeBg = 'bg-[#12B76A]/10 border-[#12B76A]/20 text-[#12B76A]';
    StatusIcon = CheckCircle2;
  } else if (isBreakEven) {
    textColor = 'text-[#F79009]';
    badgeBg = 'bg-[#F79009]/15 border-[#F79009]/25 text-[#F79009]';
    StatusIcon = AlertTriangle;
  }

  const formattedProfit = formatCurrencySafe(netProfitPerOrder, currencySymbol);
  const formattedMargin = formatPercentSafe(netMarginPercent);
  const formattedPoas = formatMultiplierSafe(currentPoas);

  return (
    <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-3)]">
          MODELED NET CASH PROFIT / ORDER
        </span>
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium font-mono ${badgeBg}`}
          role="status"
          aria-live="polite"
        >
          <StatusIcon className="w-3 h-3 shrink-0" />
          <span>{profitStatusLabel}</span>
        </div>
      </div>

      <div className="flex items-baseline gap-3">
        <div
          className={`font-display font-extrabold text-[40px] sm:text-[48px] lg:text-[56px] leading-[0.95] tracking-[-0.035em] tabular-nums transition-colors duration-250 ${textColor}`}
        >
          {formattedProfit}
        </div>
      </div>

      <div className="mt-2 font-mono text-[11px] sm:text-[12px] text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
        <span>{formattedMargin} net margin</span>
        <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
        <span>{formattedPoas} POAS</span>
        <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
        <span className="text-[var(--ink-3)]">
          {currentPoas !== null && currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
        </span>
      </div>
    </div>
  );
};
