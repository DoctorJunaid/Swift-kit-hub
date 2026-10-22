import React from 'react';
import { CalculatorOutputs } from '../../types/calculator';
import { formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';
import { TrendingUp, AlertTriangle, AlertOctagon } from 'lucide-react';

interface ScorecardGridProps {
  outputs: CalculatorOutputs;
  currencySymbol?: string;
}

export const ScorecardGrid: React.FC<ScorecardGridProps> = ({ outputs, currencySymbol = '$' }) => {
  const {
    netProfit,
    netMarginPercent,
    breakEvenRoas,
    isProfitableBeforeAds,
    grossProfitBeforeAds,
    totalPlatformFees,
    effectiveTakeRatePercent,
    profitStatus,
    profitStatusLabel,
    actualRoas
  } = outputs;

  // Status Styling
  let statusBadgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  let StatusIcon = TrendingUp;

  if (profitStatus === 'warning') {
    statusBadgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    StatusIcon = AlertTriangle;
  } else if (profitStatus === 'loss') {
    statusBadgeClass = 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    StatusIcon = AlertOctagon;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      {/* 1. Net Profit Per Order */}
      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-800 text-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Net Profit
          </span>
          <div className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full border text-[10px] font-medium ${statusBadgeClass}`}>
            <StatusIcon className="w-3 h-3" />
            <span className="tabular-nums font-medium">{formatPercent(netMarginPercent)}</span>
          </div>
        </div>

        <div className="mt-2.5">
          <div className={`text-2xl sm:text-3xl font-light tabular-nums tracking-tight ${
            profitStatus === 'profitable' ? 'text-emerald-400' : profitStatus === 'warning' ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {netProfit >= 0 ? '+' : ''}{formatCurrency(netProfit, currencySymbol)}
          </div>
          <p className="text-[11px] text-slate-400 font-light mt-1 truncate">
            {profitStatusLabel}
          </p>
        </div>
      </div>

      {/* 2. Break-Even ROAS */}
      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-800 text-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Break-Even ROAS
          </span>
          {actualRoas !== null && (
            <span className="text-[10px] text-slate-400 font-normal tabular-nums">
              Current Ad ROAS: <strong className="text-white font-medium">{formatMultiplier(actualRoas)}</strong>
            </span>
          )}
        </div>

        <div className="mt-2.5">
          <div className="text-2xl sm:text-3xl font-light tabular-nums tracking-tight text-white">
            {isProfitableBeforeAds && breakEvenRoas !== null ? formatMultiplier(breakEvenRoas) : (
              <span className="text-rose-400 text-lg font-medium">N/A (Loss Pre-Ads)</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 font-light mt-1">
            {isProfitableBeforeAds && breakEvenRoas !== null
              ? `Keep ad ROAS above ${formatMultiplier(breakEvenRoas)} to not lose money.`
              : 'Variable product costs exceed selling price before advertising.'}
          </p>
        </div>
      </div>

      {/* 3. Max Allowable CPA */}
      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-800 text-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Max Ad CPA Floor
          </span>
          <span className="text-[10px] text-slate-400 font-normal">Gross Cushion</span>
        </div>

        <div className="mt-2.5">
          <div className="text-2xl font-light tabular-nums tracking-tight text-white">
            {grossProfitBeforeAds > 0 ? (
              formatCurrency(grossProfitBeforeAds, currencySymbol)
            ) : (
              <span className="text-rose-400 text-lg font-medium">No viable CPA</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 font-light mt-1">
            {grossProfitBeforeAds > 0
              ? 'Max you can spend to acquire 1 customer.'
              : `Negative pre-ad contribution (-${formatCurrency(Math.abs(grossProfitBeforeAds), currencySymbol)}). Every sale loses money.`}
          </p>
        </div>
      </div>

      {/* 4. Total Platform Fees */}
      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-800 text-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Effective Platform Cut
          </span>
          <span className="text-[10px] text-amber-400 font-medium tabular-nums">
            {formatPercent(effectiveTakeRatePercent)}
          </span>
        </div>

        <div className="mt-2.5">
          <div className="text-2xl font-light tabular-nums tracking-tight text-amber-400">
            {formatCurrency(totalPlatformFees, currencySymbol)}
          </div>
          <p className="text-[11px] text-slate-400 font-light mt-1">
            Effective fee percentage of revenue, including fixed per-order fees.
          </p>
        </div>
      </div>
    </div>
  );
};
