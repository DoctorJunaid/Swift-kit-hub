import React from 'react';
import { RoasDerivedOutputs, formatCurrencySafe, formatPercentSafe, formatMultiplierSafe } from '../../../stores/roasStore';

interface ScenariosTabProps {
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
}

export const ScenariosTab: React.FC<ScenariosTabProps> = ({ derived, currencySymbol = '$' }) => {
  const { effectiveAov, contributionMargin, breakEvenRoas, currentRoas, isProfitableBeforeAds } = derived;

  if (!isProfitableBeforeAds || breakEvenRoas === null) {
    return (
      <div className="p-8 text-center bg-[var(--surface-2)] rounded-[16px] text-xs text-[var(--ink-2)]">
        Pre-ad contribution margin is negative or zero. Sensitivity matrix is disabled until product economics produce positive contribution.
      </div>
    );
  }

  const be = breakEvenRoas;
  const tiers = [
    { name: 'Below Break-Even', multiplier: 0.75, status: 'loss' as const },
    { name: 'Break-Even Floor', multiplier: 1.0, status: 'break-even' as const },
    { name: 'Moderate Scale', multiplier: 1.25, status: 'profitable' as const },
    { name: 'Illustrative Scale', multiplier: 1.6, status: 'profitable' as const },
    { name: 'High Efficiency', multiplier: 2.2, status: 'profitable' as const },
  ];

  const scenarios = tiers.map((t) => {
    const roas = Math.round((be * t.multiplier + Number.EPSILON) * 100) / 100;
    let impliedCpa = 0;
    let netProfit = 0;
    let netMargin = 0;

    if (t.name === 'Break-Even Floor') {
      impliedCpa = contributionMargin;
      netProfit = 0.00;
      netMargin = 0.00;
    } else {
      impliedCpa = roas > 0 ? Math.round(((effectiveAov / roas) + Number.EPSILON) * 100) / 100 : effectiveAov;
      netProfit = Math.round(((contributionMargin - impliedCpa) + Number.EPSILON) * 100) / 100;
      netMargin = effectiveAov > 0 ? Math.round(((netProfit / effectiveAov) * 100 + Number.EPSILON) * 100) / 100 : 0;
    }

    // Check if user's current ROAS matches near this tier
    const isCurrent = currentRoas !== null && Math.abs(currentRoas - roas) <= 0.15;

    return {
      name: t.name,
      roas,
      impliedCpa,
      netProfit,
      netMargin,
      status: t.status,
      isCurrent,
    };
  });

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">ROAS Sensitivity &amp; Scaling Matrix</h3>
          <p className="text-xs text-[var(--ink-2)]">Projected cash outcomes across 5 distinct campaign efficiency tiers.</p>
        </div>
        <span className="font-mono text-[10px] font-bold text-[var(--ink-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full border border-[var(--line)] hidden sm:inline">
          BE Floor: {formatMultiplierSafe(breakEvenRoas)}
        </span>
      </div>

      {/* Desktop Table View (>= 768px) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--line-strong)] text-[10px] font-mono uppercase tracking-wider text-[var(--ink-3)]">
              <th className="py-2.5 px-3">Performance Tier</th>
              <th className="py-2.5 px-3">Campaign ROAS</th>
              <th className="py-2.5 px-3">Implied CPA</th>
              <th className="py-2.5 px-3">Net Profit / Ord</th>
              <th className="py-2.5 px-3">Net Margin</th>
              <th className="py-2.5 px-3 text-right">Campaign Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)] font-mono">
            {scenarios.map((s, idx) => {
              const isProfit = s.netProfit > 0.05;
              const isLoss = s.netProfit < -0.05;

              return (
                <tr
                  key={idx}
                  className={`transition-colors ${
                    s.isCurrent ? 'bg-[var(--brand)]/10 font-bold' : 'hover:bg-[var(--surface-2)]/50'
                  }`}
                >
                  <td className="py-3 px-3 font-medium text-[var(--ink)] flex items-center gap-1.5">
                    <span>{s.name}</span>
                    {s.isCurrent && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#111113] text-[#FFC21A] font-mono">
                        You Are Here
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-extrabold text-[var(--ink)]">{formatMultiplierSafe(s.roas)}</td>
                  <td className="py-3 px-3 text-[var(--ink-2)]">{formatCurrencySafe(s.impliedCpa, currencySymbol)}</td>
                  <td className={`py-3 px-3 font-bold ${isProfit ? 'text-[var(--profit)]' : isLoss ? 'text-[var(--loss)]' : 'text-[var(--breakeven)]'}`}>
                    {s.netProfit > 0 ? `+${formatCurrencySafe(s.netProfit, currencySymbol)}` : formatCurrencySafe(s.netProfit, currencySymbol)}
                  </td>
                  <td className="py-3 px-3 text-[var(--ink-2)]">{formatPercentSafe(s.netMargin)}</td>
                  <td className="py-3 px-3 text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isProfit
                          ? 'bg-[var(--profit-bg)] text-[var(--profit)]'
                          : isLoss
                          ? 'bg-[var(--loss-bg)] text-[var(--loss)]'
                          : 'bg-[var(--breakeven-bg)] text-[var(--breakeven)]'
                      }`}
                    >
                      {isProfit ? 'Scale Ready' : isLoss ? 'Loss' : 'Break-Even'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< 768px, No Horizontal Scrolling) */}
      <div className="sm:hidden space-y-2.5">
        {scenarios.map((s, idx) => {
          const isProfit = s.netProfit > 0.05;
          const isLoss = s.netProfit < -0.05;

          return (
            <div
              key={idx}
              className={`p-3 rounded-[14px] border transition-all text-left ${
                s.isCurrent
                  ? 'border-[var(--brand)] bg-[var(--brand)]/10 shadow-xs'
                  : 'border-[var(--line)] bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-[var(--ink)]">{s.name}</span>
                  {s.isCurrent && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#111113] text-[#FFC21A] font-mono">
                      Current
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-sm font-extrabold text-[var(--ink)]">{formatMultiplierSafe(s.roas)}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      isProfit
                        ? 'bg-[var(--profit-bg)] text-[var(--profit)]'
                        : isLoss
                        ? 'bg-[var(--loss-bg)] text-[var(--loss)]'
                        : 'bg-[var(--breakeven-bg)] text-[var(--breakeven)]'
                    }`}
                  >
                    {isProfit ? 'Scale' : isLoss ? 'Loss' : 'BE'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="p-1.5 rounded-[8px] bg-[var(--surface-2)]">
                  <span className="text-[9px] text-[var(--ink-3)] uppercase block">Implied CPA</span>
                  <span className="text-[11px] font-bold text-[var(--ink)] block">{formatCurrencySafe(s.impliedCpa, currencySymbol)}</span>
                </div>
                <div className="p-1.5 rounded-[8px] bg-[var(--surface-2)]">
                  <span className="text-[9px] text-[var(--ink-3)] uppercase block">Net Profit</span>
                  <span className={`text-[11px] font-bold block ${isProfit ? 'text-[var(--profit)]' : isLoss ? 'text-[var(--loss)]' : 'text-[var(--breakeven)]'}`}>
                    {formatCurrencySafe(s.netProfit, currencySymbol)}
                  </span>
                </div>
                <div className="p-1.5 rounded-[8px] bg-[var(--surface-2)]">
                  <span className="text-[9px] text-[var(--ink-3)] uppercase block">Margin</span>
                  <span className="text-[11px] font-bold text-[var(--ink-2)] block">{formatPercentSafe(s.netMargin)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
