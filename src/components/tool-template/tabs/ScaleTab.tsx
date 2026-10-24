import React, { useState } from 'react';
import { RoasInputs, RoasDerivedOutputs, formatCurrencySafe, formatMultiplierSafe, formatPercentSafe } from '../../../stores/roasStore';
import { simulateMonthlyScale } from '../../../utils/calculatorMath';
import { ChevronDown, ChevronUp, Info, TrendingUp, AlertTriangle } from 'lucide-react';

interface ScaleTabProps {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  onUpdateMonthlyBudget: (budget: number) => void;
  currencySymbol?: string;
}

export const ScaleTab: React.FC<ScaleTabProps> = ({
  inputs,
  derived,
  onUpdateMonthlyBudget,
  currencySymbol = '$',
}) => {
  const [showNotice, setShowNotice] = useState<boolean>(false);
  const { monthlyAdSpendBudget, aov } = inputs;
  const { contributionMargin, currentRoas, breakEvenRoas, targetRoas } = derived;

  // Use target ROAS if available, else current ROAS, fallback to break-even ROAS
  const activeSimulationRoas = targetRoas || currentRoas || breakEvenRoas || 2.0;

  const sim = simulateMonthlyScale(
    monthlyAdSpendBudget,
    aov,
    contributionMargin,
    activeSimulationRoas
  );

  const budgetStages = [
    { label: 'Testing', budget: 500 },
    { label: 'Validation', budget: 5000 },
    { label: 'Growth', budget: 15000 },
    { label: 'Scale', budget: 50000 },
  ];

  const isProfit = sim.projectedNetProfit > 0;
  const isLoss = sim.projectedNetProfit < 0;

  return (
    <div className="space-y-5 text-left">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">Monthly Ad Spend &amp; Scale Simulator</h3>
          <p className="text-xs text-[var(--ink-2)]">Model total orders, gross sales, and take-home cash at target monthly spend.</p>
        </div>
        <div className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#111113] text-[#FFC21A]">
          {formatCurrencySafe(monthlyAdSpendBudget, currencySymbol)} / mo
        </div>
      </div>

      {/* Budget Slider & Stage Quick Picks */}
      <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label htmlFor="scale-budget-slider" className="text-xs font-semibold text-[var(--ink)]">
            Monthly Paid Advertising Budget:
          </label>
          <div className="flex items-center gap-1 overflow-x-auto">
            {budgetStages.map((stage) => (
              <button
                key={stage.budget}
                type="button"
                onClick={() => onUpdateMonthlyBudget(stage.budget)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] sm:text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  Math.abs(monthlyAdSpendBudget - stage.budget) < 100
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'bg-[var(--surface)] text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                {stage.label} (${stage.budget >= 1000 ? `${stage.budget / 1000}k` : stage.budget})
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            id="scale-budget-slider"
            type="range"
            min="250"
            max="100000"
            step="250"
            value={monthlyAdSpendBudget}
            onChange={(e) => onUpdateMonthlyBudget(parseFloat(e.target.value) || 500)}
            className="w-full h-2 rounded-lg bg-[var(--line-strong)] accent-[#FFC21A] cursor-pointer"
            aria-valuetext={`${monthlyAdSpendBudget} dollars monthly budget`}
          />
          <span className="font-mono text-sm font-bold text-[var(--ink)] w-24 text-right tabular-nums">
            {formatCurrencySafe(monthlyAdSpendBudget, currencySymbol)}
          </span>
        </div>
      </div>

      {/* 4 Core Result Projection Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
          <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
            Required Orders
          </span>
          <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
            {sim.estimatedOrders.toLocaleString()}
          </div>
          <span className="text-[11px] text-[var(--ink-2)] block mt-0.5">Whole customer orders</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
          <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
            Projected GMV
          </span>
          <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
            {formatCurrencySafe(sim.projectedGrossRevenue, currencySymbol)}
          </div>
          <span className="text-[11px] text-[var(--ink-2)] block mt-0.5">At {formatMultiplierSafe(activeSimulationRoas)} ROAS</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
          <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
            Estimated Net Cash
          </span>
          <div className={`font-mono text-xl sm:text-2xl font-extrabold tabular-nums ${isProfit ? 'text-[var(--profit)]' : isLoss ? 'text-[var(--loss)]' : 'text-[var(--breakeven)]'}`}>
            {formatCurrencySafe(sim.projectedNetProfit, currencySymbol)}
          </div>
          <span className="text-[11px] text-[var(--ink-2)] block mt-0.5">{formatPercentSafe(sim.projectedNetMarginPercent)} net margin</span>
        </div>

        <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
          <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
            Projected POAS
          </span>
          <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
            {formatMultiplierSafe(sim.poas)}
          </div>
          <span className="text-[11px] text-[var(--ink-2)] block mt-0.5">
            {sim.poas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
          </span>
        </div>
      </div>

      {/* Integer Order Volume Notice Collapsible */}
      <div className="border border-[var(--line)] rounded-[12px] bg-[var(--surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowNotice(!showNotice)}
          className="w-full p-3 flex items-center justify-between text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[var(--ink-3)]" />
            <span>Integer Order Volume Calculation Notice</span>
          </div>
          {showNotice ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showNotice && (
          <div className="p-3 pt-0 text-[11px] text-[var(--ink-2)] leading-relaxed border-t border-[var(--line)] bg-[var(--surface-2)]/50">
            Because physical customers purchase discrete whole units (you cannot ship 0.37 of an order), the simulation rounds order volume to the nearest integer. Projected Gross Revenue reflects exact <code>Orders × AOV</code>, preventing decimal inventory leakage in financial reporting.
          </div>
        )}
      </div>
    </div>
  );
};
