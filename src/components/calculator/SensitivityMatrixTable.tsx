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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden mb-6">
      <div className="p-5 sm:p-6 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
        <span className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight">
          ROAS Sensitivity & Scaling Matrix
        </span>
        <span className="text-xs sm:text-sm text-slate-500 font-normal">
          Simulated profit across campaign performance tiers
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="p-8 text-center bg-slate-50/50">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-crimson-50 text-crimson-600 mb-2 font-semibold text-base">
            ✕
          </div>
          <h4 className="text-sm sm:text-base font-medium text-slate-800 mb-1">
            Sensitivity Matrix Undefined
          </h4>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Break-even ROAS cannot be computed because unit contribution before advertising is zero or negative. Performance scaling tiers require positive pre-ad contribution to model viable CPA targets.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-white text-slate-400 border-b border-slate-200 text-xs font-medium uppercase tracking-wider">
                  <th className="py-3.5 px-5 font-medium">Scenario</th>
                  <th className="py-3.5 px-5 font-medium text-right">ROAS</th>
                  <th className="py-3.5 px-5 font-medium text-right">Implied CPA</th>
                  <th className="py-3.5 px-5 font-medium text-right">Net Profit</th>
                  <th className="py-3.5 px-5 font-medium text-right">Margin</th>
                  <th className="py-3.5 px-5 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
                {rows.map((row, index) => {
                  const isBe = row.status === 'break-even';
                  const isProfit = row.status === 'profitable';
                  const isLoss = row.status === 'loss';

                  return (
                    <tr
                      key={index}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isBe ? 'bg-[#FFC21A]/10 font-medium' : ''
                      }`}
                    >
                      <td className="py-3.5 px-5 font-normal text-slate-800">
                        {row.scenarioName}
                      </td>
                      <td className="py-3.5 px-5 text-right font-medium text-slate-900 tabular-nums">
                        {formatMultiplier(row.simulatedRoas)}
                      </td>
                      <td className="py-3.5 px-5 text-right text-slate-500 font-normal tabular-nums">
                        {formatCurrency(row.impliedCpa, currencySymbol)}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right font-medium tabular-nums ${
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
                        className={`py-3.5 px-5 text-right font-medium tabular-nums ${
                          isProfit
                            ? 'text-emerald-600'
                            : isLoss
                            ? 'text-crimson-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {formatPercent(row.netMarginPercent)}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-normal text-slate-700 bg-white border border-slate-200/90 shadow-2xs">
                          {isProfit ? 'Profitable' : isLoss ? 'Loss' : 'Break-Even'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Scenario Card Stack (< 768px, zero awkward horizontal scrolling) */}
          <div className="md:hidden divide-y divide-slate-100">
            {rows.map((row, index) => {
              const isBe = row.status === 'break-even';
              const isProfit = row.status === 'profitable';
              const isLoss = row.status === 'loss';

              return (
                <div
                  key={index}
                  className={`p-4 space-y-3 ${
                    isBe ? 'bg-[#FFC21A]/10' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900">
                      {row.scenarioName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                        isProfit
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isLoss
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {isProfit ? 'Profitable' : isLoss ? 'Loss' : 'Break-Even Floor'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">ROAS Target</span>
                      <span className="text-sm font-bold text-slate-900 mt-0.5 block">
                        {formatMultiplier(row.simulatedRoas)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Implied CPA</span>
                      <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                        {formatCurrency(row.impliedCpa, currencySymbol)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Net Profit / Order</span>
                      <span
                        className={`text-sm font-bold mt-0.5 block ${
                          isProfit ? 'text-emerald-600' : isLoss ? 'text-rose-600' : 'text-amber-600'
                        }`}
                      >
                        {formatCurrency(row.netProfit, currencySymbol)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Net Margin %</span>
                      <span
                        className={`text-sm font-bold mt-0.5 block ${
                          isProfit ? 'text-emerald-600' : isLoss ? 'text-rose-600' : 'text-amber-600'
                        }`}
                      >
                        {formatPercent(row.netMarginPercent)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="px-5 py-3.5 text-xs text-slate-400 border-t border-border leading-relaxed font-light">
            All five tiers are fixed illustrative benchmarks derived as multiples of your break-even ROAS.
            {' '}<span className="font-normal text-slate-600">Illustrative Scale</span> (1.6×) is not derived from your configured target margin —
            use the Target Profit section below to model your specific margin goal.
          </p>
        </>
      )}
    </div>
  );
};
