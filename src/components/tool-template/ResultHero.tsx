import React from 'react';
import { RoasDerivedOutputs, formatCurrencySafe, formatPercentSafe, formatMultiplierSafe } from '../../stores/roasStore';

interface ResultHeroProps {
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
  primaryMetric?: 'net-profit' | 'break-even-roas';
}

export const ResultHero: React.FC<ResultHeroProps> = ({
  derived,
  currencySymbol = '$',
  primaryMetric = 'net-profit',
}) => {
  const {
    netProfitPerOrder,
    netMarginPercent,
    currentPoas,
    profitStatus,
    profitStatusLabel,
    breakEvenRoas,
    contributionMargin,
    effectiveAov,
    isProfitableBeforeAds,
  } = derived;

  const isLoss = netProfitPerOrder < -0.05;
  const isBreakEven = Math.abs(netProfitPerOrder) <= 0.05;
  const isProfit = netProfitPerOrder > 0.05;

  let profitColor = 'text-[#F04438]';

  if (isProfit) {
    profitColor = 'text-[#12B76A]';
  } else if (isBreakEven) {
    profitColor = 'text-[#FFC21A]';
  }

  const formattedProfit = formatCurrencySafe(netProfitPerOrder, currencySymbol);
  const formattedMargin = formatPercentSafe(netMarginPercent);
  const formattedPoas = formatMultiplierSafe(currentPoas);
  const formattedBeRoas = formatMultiplierSafe(breakEvenRoas);

  if (primaryMetric === 'break-even-roas') {
    let beStatusLabel = 'Safe to Scale';
    let beStatusColor = 'text-[#12B76A]';

    if (!isProfitableBeforeAds || breakEvenRoas === null) {
      beStatusLabel = 'Negative Margin (No Ad Budget)';
      beStatusColor = 'text-[#F04438]';
    } else if (isLoss) {
      beStatusLabel = 'Below Floor (Loss)';
      beStatusColor = 'text-[#F04438]';
    } else if (isBreakEven) {
      beStatusLabel = 'Exact Break-Even Floor';
      beStatusColor = 'text-[#FFC21A]';
    }

    const preAdMarginPercent = effectiveAov > 0 ? (contributionMargin / effectiveAov) * 100 : 0;

    return (
      <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
        {/* Top Header: Clean Mono Label + Subtle Minimal Status Indicator */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            BREAK-EVEN ROAS FLOOR
          </span>
          <div className="flex items-center font-mono text-[11px] font-bold" role="status">
            <span className={beStatusColor}>{beStatusLabel}</span>
          </div>
        </div>

        {/* Large Tabular Display BE ROAS */}
        <div className="flex items-baseline gap-3">
          <div
            className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${
              breakEvenRoas !== null ? 'text-[var(--ink)]' : 'text-[#F04438]'
            }`}
          >
            {formattedBeRoas}
          </div>
        </div>

        {/* Clean Editorial Metric Readout */}
        <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-bold text-[var(--ink)]">
            Kill CPA: {formatCurrencySafe(contributionMargin, currencySymbol)}
          </span>
          <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
          <span className="font-bold text-[var(--ink)]">
            {formatPercentSafe(preAdMarginPercent)} Pre-Ad Margin
          </span>
          <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
          <span className={`font-semibold ${profitColor}`}>
            Net: {formattedProfit} ({formattedMargin})
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-4 mb-4 border-b border-[var(--line)] text-left">
      {/* Top Header: Clean Mono Label + Subtle Minimal Status Indicator (NO PILLS, NO DOTS) */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
          MODELED NET CASH PROFIT / ORDER
        </span>
        <div className="flex items-center font-mono text-[11px] font-bold" role="status">
          <span className={profitColor}>{profitStatusLabel}</span>
        </div>
      </div>

      {/* Large Tabular Display Profit Figure */}
      <div className="flex items-baseline gap-3">
        <div
          className={`font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums transition-colors duration-250 ${profitColor}`}
        >
          {formattedProfit}
        </div>
      </div>

      {/* Clean Editorial Metric Readout (NO BUBBLY PILLS) */}
      <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-bold text-[var(--ink)]">{formattedMargin} Net Margin</span>
        <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
        <span className="font-bold text-[var(--ink)]">{formattedPoas} POAS</span>
        <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
        <span className={`font-semibold ${currentPoas !== null && currentPoas >= 1.0 ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
          {currentPoas !== null && currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
        </span>
      </div>
    </div>
  );
};
