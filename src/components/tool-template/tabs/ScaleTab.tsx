import React, { useState } from 'react';
import { RoasInputs, RoasDerivedOutputs, formatCurrencySafe, formatMultiplierSafe, formatPercentSafe } from '../../../stores/roasStore';
import { simulateMonthlyScale, simulateTargetProfitScale } from '../../../utils/calculatorMath';
import { ChevronDown, ChevronUp, Info, TrendingUp, AlertTriangle, Target, Calendar } from 'lucide-react';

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
  const [scaleMode, setScaleMode] = useState<'budget' | 'profit-target'>('budget');
  const [targetMonthlyProfit, setTargetMonthlyProfit] = useState<number>(5000);
  const [showNotice, setShowNotice] = useState<boolean>(false);
  const { monthlyAdSpendBudget, aov, cpa } = inputs;
  const { contributionMargin, currentRoas, breakEvenRoas, targetRoas, netProfitPerOrder } = derived;

  // Use target ROAS if available, else current ROAS, fallback to break-even ROAS
  const activeSimulationRoas = targetRoas || currentRoas || breakEvenRoas || 2.0;

  const sim = simulateMonthlyScale(
    monthlyAdSpendBudget,
    aov,
    contributionMargin,
    activeSimulationRoas
  );

  const profitSim = simulateTargetProfitScale(
    targetMonthlyProfit,
    aov,
    contributionMargin,
    cpa
  );

  const budgetStages = [
    { label: 'Testing', budget: 500 },
    { label: 'Validation', budget: 5000 },
    { label: 'Growth', budget: 15000 },
    { label: 'Scale', budget: 50000 },
  ];

  const profitStages = [
    { label: '$2.5k', profit: 2500 },
    { label: '$5k', profit: 5000 },
    { label: '$10k', profit: 10000 },
    { label: '$25k', profit: 25000 },
    { label: '$50k', profit: 50000 },
  ];

  const isProfit = sim.projectedNetProfit > 0;
  const isLoss = sim.projectedNetProfit < 0;

  return (
    <div className="space-y-5 text-left">
      {/* Top Header with Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">
            {scaleMode === 'budget' ? 'Monthly Ad Spend & Scale Simulator' : 'Profit Goal Reverse-Engineering'}
          </h3>
          <p className="text-xs text-[var(--ink-2)]">
            {scaleMode === 'budget'
              ? 'Model total orders, gross sales, and take-home cash at target monthly spend.'
              : 'Calculate the exact required orders and daily ad budget needed to hit your take-home net profit goal.'}
          </p>
        </div>

        {/* Swiss Mode Switcher */}
        <div className="inline-flex p-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] shrink-0 self-start sm:self-auto" role="tablist" aria-label="Simulation Mode">
          <button
            type="button"
            role="tab"
            aria-selected={scaleMode === 'budget'}
            onClick={() => setScaleMode('budget')}
            className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer ${
              scaleMode === 'budget'
                ? 'bg-[#111113] text-[#FFC21A] shadow-2xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Budget Mode
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scaleMode === 'profit-target'}
            onClick={() => setScaleMode('profit-target')}
            className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer ${
              scaleMode === 'profit-target'
                ? 'bg-[#111113] text-[#FFC21A] shadow-2xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Profit Goal Mode
          </button>
        </div>
      </div>

      {scaleMode === 'budget' ? (
        <>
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
        </>
      ) : (
        <>
          {/* Profit Goal Slider & Quick Picks */}
          <div className="p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label htmlFor="scale-profit-slider" className="text-xs font-semibold text-[var(--ink)]">
                Desired Monthly Net Cash Profit:
              </label>
              <div className="flex items-center gap-1 overflow-x-auto">
                {profitStages.map((stage) => (
                  <button
                    key={stage.profit}
                    type="button"
                    onClick={() => setTargetMonthlyProfit(stage.profit)}
                    className={`px-2.5 py-1 rounded-full font-mono text-[10px] sm:text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      Math.abs(targetMonthlyProfit - stage.profit) < 100
                        ? 'bg-[#111113] text-white shadow-2xs'
                        : 'bg-[var(--surface)] text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="scale-profit-slider"
                type="range"
                min="500"
                max="100000"
                step="500"
                value={targetMonthlyProfit}
                onChange={(e) => setTargetMonthlyProfit(parseFloat(e.target.value) || 1000)}
                className="w-full h-2 rounded-lg bg-[var(--line-strong)] accent-[#FFC21A] cursor-pointer"
                aria-valuetext={`${targetMonthlyProfit} dollars target monthly profit`}
              />
              <span className="font-mono text-sm font-bold text-[var(--ink)] w-24 text-right tabular-nums">
                {formatCurrencySafe(targetMonthlyProfit, currencySymbol)}
              </span>
            </div>
          </div>

          {profitSim.isAchievable ? (
            <>
              {/* 4 Core Goal Requirement Projection Tiles */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                    Required Orders
                  </span>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
                    {profitSim.requiredOrders.toLocaleString()}
                  </div>
                  <span className="text-[11px] text-[var(--ink-2)] block mt-0.5 font-mono">
                    ~{profitSim.requiredDailyOrders}/day pacing
                  </span>
                </div>

                <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                    Target Monthly Ad Spend
                  </span>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
                    {formatCurrencySafe(profitSim.requiredMonthlySpend, currencySymbol)}
                  </div>
                  <span className="text-[11px] text-[var(--ink-2)] block mt-0.5 font-mono">
                    ~{formatCurrencySafe(profitSim.requiredDailySpend, currencySymbol)}/day ad budget
                  </span>
                </div>

                <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                    Projected GMV
                  </span>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
                    {formatCurrencySafe(profitSim.projectedGrossRevenue, currencySymbol)}
                  </div>
                  <span className="text-[11px] text-[var(--ink-2)] block mt-0.5">
                    At {formatMultiplierSafe(profitSim.impliedRoas)} ROAS
                  </span>
                </div>

                <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] shadow-2xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                    Projected Take-Home
                  </span>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--profit)] tabular-nums">
                    {formatCurrencySafe(profitSim.projectedNetProfit, currencySymbol)}
                  </div>
                  <span className="text-[11px] text-[var(--ink-2)] block mt-0.5">
                    {formatPercentSafe(profitSim.projectedNetMarginPercent)} net margin
                  </span>
                </div>
              </div>

              {/* Execution Blueprint Insight */}
              <div className="p-3.5 rounded-[12px] bg-[var(--profit-bg)] border border-[var(--profit)]/20 text-xs text-[var(--profit)] flex items-start gap-2.5">
                <Target className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    Growth Roadmap for {formatCurrencySafe(targetMonthlyProfit, currencySymbol)}/mo:
                  </p>
                  <p className="text-[11px] text-[var(--ink-2)] leading-relaxed">
                    At your current unit net profit of <strong>{formatCurrencySafe(netProfitPerOrder, currencySymbol)}</strong> per order, generate <strong>{profitSim.requiredOrders.toLocaleString()} purchases</strong> (~<strong>{profitSim.requiredDailyOrders} orders/day</strong>). Set your daily ad budget to <strong>{formatCurrencySafe(profitSim.requiredDailySpend, currencySymbol)}/day</strong> across Meta/TikTok while holding CPA at or below <strong>{formatCurrencySafe(cpa, currencySymbol)}</strong>.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="p-4 rounded-[14px] bg-[var(--loss-bg)] border border-[var(--loss)]/20 text-xs text-[var(--loss)] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-sm">Cannot Simulate Growth: Unprofitable Unit Economics</p>
                <p className="text-[11px] leading-relaxed">
                  {profitSim.unachievableReason || 'Current campaigns generate a loss per order.'}
                </p>
                <p className="text-[11px] text-[var(--ink-2)] pt-1">
                  To set a positive profit target, reduce your CPA below your pre-ad contribution margin of <strong>{formatCurrencySafe(contributionMargin, currencySymbol)}</strong>, increase your AOV, or negotiate lower supplier COGS.
                </p>
              </div>
            </div>
          )}
        </>
      )}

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
