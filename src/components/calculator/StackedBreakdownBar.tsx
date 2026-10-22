import React from 'react';
import { CalculatorOutputs } from '../../types/calculator';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';

interface StackedBreakdownBarProps {
  outputs: CalculatorOutputs;
  currencySymbol?: string;
}

export const StackedBreakdownBar: React.FC<StackedBreakdownBarProps> = ({ outputs, currencySymbol = '$' }) => {
  const { grossRevenue, totalFulfillmentCost, totalPlatformFees, netProfit, adSpendCpa, netMarginPercent } = outputs;
  const adSpend = adSpendCpa !== undefined ? adSpendCpa : Math.max(0, outputs.grossProfitBeforeAds - netProfit);

  // Calculate percentages safely
  const rev = Math.max(0.01, grossRevenue);
  const cogsPct = Math.min(100, Math.max(0, (totalFulfillmentCost / rev) * 100));
  const feePct = Math.min(100, Math.max(0, (totalPlatformFees / rev) * 100));
  const adPct = Math.min(100, Math.max(0, (adSpend / rev) * 100));
  const profitPct = netMarginPercent !== undefined ? netMarginPercent : ((netProfit / rev) * 100);

  const isLoss = netProfit < 0;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-800 tracking-tight font-sans">
          Where Every Dollar of Revenue Goes
        </span>
        <span className="text-sm font-light text-slate-500">
          Gross: <span className="text-slate-800 font-normal tabular-nums">{formatCurrency(grossRevenue, currencySymbol)}</span>
        </span>
      </div>

      {/* Multi-Segment Stacked Progress Bar */}
      <div className="w-full h-3.5 rounded-full bg-slate-100 flex overflow-hidden p-0.5 space-x-1">
        {/* COGS & Fulfillment */}
        {cogsPct > 0 && (
          <div
            style={{ width: `${cogsPct}%` }}
            className="h-full bg-slate-400 rounded-full transition-all duration-300"
            title={`Landed Cost: ${formatCurrency(totalFulfillmentCost, currencySymbol)} (${formatPercent(cogsPct)})`}
          />
        )}

        {/* Platform Fees */}
        {feePct > 0 && (
          <div
            style={{ width: `${feePct}%` }}
            className="h-full bg-amber-500 rounded-full transition-all duration-300"
            title={`Platform Fees: ${formatCurrency(totalPlatformFees, currencySymbol)} (${formatPercent(feePct)})`}
          />
        )}

        {/* Ad Spend */}
        {adPct > 0 && (
          <div
            style={{ width: `${adPct}%` }}
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            title={`Ad Spend / CPA: ${formatCurrency(adSpend, currencySymbol)} (${formatPercent(adPct)})`}
          />
        )}

        {/* Net Profit or Loss */}
        {!isLoss && profitPct > 0 ? (
          <div
            style={{ width: `${Math.min(100, profitPct)}%` }}
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            title={`Net Take-Home: ${formatCurrency(netProfit, currencySymbol)} (${formatPercent(profitPct)} of gross retail price)`}
          />
        ) : isLoss ? (
          <div
            style={{ width: `${Math.min(100, Math.abs(profitPct))}%` }}
            className="h-full bg-rose-500 rounded-full transition-all duration-300 ring-1 ring-rose-400/40"
            title={`Net Deficit / Out-of-Pocket Loss: ${formatCurrency(netProfit, currencySymbol)} (${formatPercent(profitPct)} of gross retail price)`}
          />
        ) : null}
      </div>

      {/* Out-of-pocket Deficit Callout for Negative Margin */}
      {isLoss && (
        <div className="mt-3 px-3.5 py-2 rounded-xl bg-rose-50/80 border border-rose-200/90 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-rose-900 gap-1">
          <span className="font-medium flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
            <span>Negative Net Return: Current acquisition cost exceeds unit contribution margin</span>
          </span>
          <span className="font-bold tabular-nums text-rose-700">
            {formatCurrency(netProfit, currencySymbol)} ({formatPercent(profitPct)} of gross retail price)
          </span>
        </div>
      )}

      {/* Segment Legend (Inspired by Reference 2) */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 mt-4 text-xs sm:text-sm text-slate-600 font-light">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          <span>Product Cost: <span className="tabular-nums font-normal text-slate-700">{formatCurrency(totalFulfillmentCost, currencySymbol)}</span> ({formatPercent(cogsPct)} of gross)</span>
        </div>

        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <span>Platform Cut: <span className="tabular-nums font-normal text-slate-700">{formatCurrency(totalPlatformFees, currencySymbol)}</span> ({formatPercent(feePct)} of gross)</span>
        </div>

        {adSpend > 0 && (
          <div className="flex items-center space-x-2">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Ads (CPA): <span className="tabular-nums font-normal text-slate-700">{formatCurrency(adSpend, currencySymbol)}</span> ({formatPercent(adPct)} of gross)</span>
          </div>
        )}

        <div className="flex items-center space-x-2 font-medium">
          <div className={`w-2.5 h-2.5 rounded-full ${!isLoss ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <span className={!isLoss ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
            {!isLoss ? 'Take-Home' : 'Net Loss'}: <span className="tabular-nums">{formatCurrency(netProfit, currencySymbol)}</span> ({formatPercent(profitPct)} of gross)
          </span>
        </div>
      </div>
    </div>
  );
};
