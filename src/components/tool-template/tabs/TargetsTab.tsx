import React from 'react';
import { RoasInputs, RoasDerivedOutputs, formatCurrencySafe, formatMultiplierSafe, formatPercentSafe } from '../../../stores/roasStore';
import { Target, ShieldAlert } from 'lucide-react';

interface TargetsTabProps {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  onUpdateTargetMargin: (marginPct: number) => void;
  currencySymbol?: string;
}

export const TargetsTab: React.FC<TargetsTabProps> = ({
  inputs,
  derived,
  onUpdateTargetMargin,
  currencySymbol = '$',
}) => {
  const { targetMarginPercent } = inputs;
  const {
    breakEvenRoas,
    contributionMargin,
    targetCpa,
    targetRoas,
    targetNetProfitPerUnit,
    isTargetAchievable,
    targetUnachievableReason,
  } = derived;

  const quickPicks = [0, 15, 20, 25, 35];

  return (
    <div className="space-y-5 text-left">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">Target Profit Margin Cushion</h3>
          <p className="text-xs text-[var(--ink-2)]">Never scale campaigns at $0 break-even. Protect a net profit buffer.</p>
        </div>
        <div className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#111113] text-[#FFC21A]">
          {formatPercentSafe(targetMarginPercent)} Target
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label htmlFor="target-margin-slider" className="text-xs font-semibold text-[var(--ink)]">
            Required Net Profit Margin Buffer:
          </label>
          <div className="flex items-center gap-1">
            {quickPicks.map((pick) => (
              <button
                key={pick}
                type="button"
                onClick={() => onUpdateTargetMargin(pick)}
                className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                  Math.abs(targetMarginPercent - pick) < 0.5
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                {pick}%
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            id="target-margin-slider"
            type="range"
            min="0"
            max="60"
            step="1"
            value={targetMarginPercent}
            onChange={(e) => onUpdateTargetMargin(parseFloat(e.target.value) || 0)}
            className="w-full h-2 rounded-lg bg-[var(--line-strong)] accent-[#FFC21A] cursor-pointer"
            aria-valuetext={`${targetMarginPercent} percent net margin`}
          />
          <span className="font-mono text-sm font-bold text-[var(--ink)] w-12 text-right tabular-nums">
            {targetMarginPercent}%
          </span>
        </div>
      </div>

      {/* Two Comparative Target Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-4 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)] uppercase tracking-wider mb-1">
            <span>Break-Even Floor</span>
            <span className="text-[var(--loss)] font-bold">Zero Profit</span>
          </div>
          <div className="font-mono text-2xl font-black text-[var(--ink)] tabular-nums">
            {formatMultiplierSafe(breakEvenRoas)}
          </div>
          <div className="text-xs text-[var(--ink-2)] mt-1 font-mono">
            Kill CPA: <strong>{formatCurrencySafe(contributionMargin, currencySymbol)}</strong>
          </div>
        </div>

        <div className="p-4 rounded-[14px] bg-[var(--surface)] border border-[var(--brand)] shadow-2xs bg-[var(--brand)]/5">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)] uppercase tracking-wider mb-1">
            <span className="text-[var(--ink)] font-bold">Target ROAS ({targetMarginPercent}% Net)</span>
            <span className="text-[var(--profit)] font-bold">Scale Target</span>
          </div>
          <div className="font-mono text-2xl font-black text-[var(--ink)] tabular-nums">
            {isTargetAchievable ? formatMultiplierSafe(targetRoas) : 'Unattainable'}
          </div>
          <div className="text-xs text-[var(--ink-2)] mt-1 font-mono">
            Max Allowable CPA: <strong>{isTargetAchievable ? formatCurrencySafe(targetCpa, currencySymbol) : '—'}</strong>
          </div>
        </div>
      </div>

      {/* Explanatory Callout */}
      {isTargetAchievable ? (
        <div className="p-3.5 rounded-[12px] bg-[var(--profit-bg)] border border-[var(--profit)]/20 text-xs text-[var(--profit)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 shrink-0" />
            <span>
              Achieving a <strong>{targetMarginPercent}% net margin</strong> requires capturing <strong>+{formatCurrencySafe(targetNetProfitPerUnit, currencySymbol)}</strong> net cash profit per order.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-[12px] bg-[var(--loss-bg)] border border-[var(--loss)]/20 text-xs text-[var(--loss)] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{targetUnachievableReason || 'Desired net profit exceeds total pre-ad margin.'}</span>
        </div>
      )}
    </div>
  );
};
