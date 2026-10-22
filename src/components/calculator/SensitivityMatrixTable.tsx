import React from 'react';
import { SensitivityRow } from '../../types/calculator';
import { formatCurrency, formatPercent, formatMultiplier } from '../../utils/calculatorMath';

interface SensitivityMatrixTableProps {
  rows: SensitivityRow[];
  currencySymbol?: string;
}

export const SensitivityMatrixTable: React.FC<SensitivityMatrixTableProps> = ({
  rows,
  currencySymbol = '$'
}) => {
  return (
    <div className="bg-surface rounded-2xl border border-border shadow-subtle overflow-hidden mb-6">
      <div className="p-4 sm:p-5 bg-slate-50/60 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
          ROAS Sensitivity & Scaling Matrix
        </span>
        <span className="text-xs text-slate-500 font-normal">
          Simulated profit across campaign performance tiers
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="p-6 text-center bg-slate-50/50">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-crimson-50 text-crimson-600 mb-2 font-semibold text-base">
            ✕
          </div>
          <h4 className="text-sm font-semibold text-slate-800 mb-1">
            Sensitivity Matrix Undefined
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Break-even ROAS cannot be computed because unit contribution before advertising is zero or negative. Performance scaling tiers require positive pre-ad contribution to model viable CPA targets.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-white text-slate-500 border-b border-border text-[11px] font-medium uppercase tracking-wider">
                  <th className="py-3 px-4 font-medium">Scenario</th>
                  <th className="py-3 px-4 font-medium text-right">ROAS</th>
                  <th className="py-3 px-4 font-medium text-right">Implied CPA</th>
                  <th className="py-3 px-4 font-medium text-right">Net Profit</th>
                  <th className="py-3 px-4 font-medium text-right">Margin</th>
                  <th className="py-3 px-4 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs sm:text-sm tabular-nums">
                {rows.map((row, index) => {
                  const isBe = row.status === 'break-even';
                  const isProfit = row.status === 'profitable';
                  const isLoss = row.status === 'loss';

                  return (
                    <tr
                      key={index}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isBe ? 'bg-amber-50/40' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-normal text-slate-800">
                        {row.scenarioName}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 tabular-nums">
                        {formatMultiplier(row.simulatedRoas)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500 font-normal tabular-nums">
                        {formatCurrency(row.impliedCpa, currencySymbol)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-medium tabular-nums ${
                          isProfit
                            ? 'text-emerald-600'
                            : isLoss
                            ? 'text-crimson-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {formatCurrency(row.netProfit, currencySymbol)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-medium tabular-nums ${
                          isProfit
                            ? 'text-emerald-600'
                            : isLoss
                            ? 'text-crimson-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {formatPercent(row.netMarginPercent)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            isProfit
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : isLoss
                              ? 'bg-crimson-50 text-crimson-700 border-crimson-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {isProfit ? 'Profitable' : isLoss ? 'Loss' : 'Break-Even'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="px-4 sm:px-5 py-3 text-[11px] text-slate-400 border-t border-border leading-relaxed">
            All five tiers are fixed illustrative benchmarks derived as multiples of your break-even ROAS.
            {' '}<span className="font-medium text-slate-500">Illustrative Scale</span> (1.6×) is not derived from your configured target margin —
            use the Target Profit section below to model your specific margin goal.
          </p>
        </>
      )}
    </div>
  );
};
