import React from 'react';
import { ArrowRight, Minus, Divide, Equal } from 'lucide-react';
import { formatCurrency, formatMultiplier } from '../../utils/calculatorMath';

interface VisualFormulaInfographicProps {
  grossRevenue: number;
  totalPlatformFees: number;
  totalFulfillmentCost: number;
  grossProfitBeforeAds: number; // Max Allowable CPA
  breakEvenRoas: number | null;
  currencySymbol?: string;
}

export const VisualFormulaInfographic: React.FC<VisualFormulaInfographicProps> = ({
  grossRevenue,
  totalPlatformFees,
  totalFulfillmentCost,
  grossProfitBeforeAds,
  breakEvenRoas,
  currencySymbol = '$'
}) => {
  return (
    <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-border shadow-subtle mb-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-slate-900 uppercase tracking-wider font-sans">
          Visual Mathematical Logic Flow
        </span>
        <span className="text-xs text-slate-500 font-semibold font-sans">
          Interactive Node Diagram
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Diagram 1: Max Allowable CPA Equation */}
        <div className="p-4 bg-slate-50/70 border border-border rounded-xl flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            1. Max Allowable CPA Equation (Break-Even Floor)
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            {/* Price Node */}
            <div className="px-3 py-2 bg-white border border-border rounded-lg shadow-subtle text-center">
              <div className="text-xs text-slate-500 font-bold uppercase mb-0.5">Revenue</div>
              <div className="font-bold text-slate-900 tabular-nums">{formatCurrency(grossRevenue, currencySymbol)}</div>
            </div>

            <Minus className="w-4 h-4 text-slate-400 shrink-0" />

            {/* Fee Node */}
            <div className="px-3 py-2 bg-white border border-border rounded-lg shadow-subtle text-center">
              <div className="text-xs text-slate-500 font-bold uppercase mb-0.5">Fees</div>
              <div className="font-bold text-amber-600 tabular-nums">{formatCurrency(totalPlatformFees, currencySymbol)}</div>
            </div>

            <Minus className="w-4 h-4 text-slate-400 shrink-0" />

            {/* COGS Node */}
            <div className="px-3 py-2 bg-white border border-border rounded-lg shadow-subtle text-center">
              <div className="text-xs text-slate-500 font-bold uppercase mb-0.5">Landed COGS</div>
              <div className="font-bold text-slate-700 tabular-nums">{formatCurrency(totalFulfillmentCost, currencySymbol)}</div>
            </div>

            <Equal className="w-4 h-4 text-slate-500 shrink-0" />

            {/* Max CPA Output Node */}
            <div className={`px-3 py-2 border rounded-lg shadow-subtle text-center ${
              grossProfitBeforeAds > 0
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-crimson-50 border-crimson-200'
            }`}>
              <div className={`text-xs font-bold uppercase mb-0.5 ${grossProfitBeforeAds > 0 ? 'text-emerald-700' : 'text-crimson-700'}`}>
                {grossProfitBeforeAds > 0 ? 'Max CPA Floor' : 'Pre-Ad Margin'}
              </div>
              <div className={`font-bold tabular-nums ${grossProfitBeforeAds > 0 ? 'text-emerald-800' : 'text-crimson-800'}`}>
                {grossProfitBeforeAds > 0 ? formatCurrency(grossProfitBeforeAds, currencySymbol) : `No viable CPA (${formatCurrency(grossProfitBeforeAds, currencySymbol)})`}
              </div>
            </div>
          </div>
        </div>

        {/* Diagram 2: Break-Even ROAS Equation */}
        <div className="p-4 bg-slate-50/70 border border-border rounded-xl flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            2. Break-Even ROAS Floor Equation
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            {/* Revenue Node */}
            <div className="px-3 py-2 bg-white border border-border rounded-lg shadow-subtle text-center">
              <div className="text-xs text-slate-500 font-bold uppercase mb-0.5">Revenue</div>
              <div className="font-bold text-slate-900 tabular-nums">{formatCurrency(grossRevenue, currencySymbol)}</div>
            </div>

            <Divide className="w-4 h-4 text-slate-400 shrink-0" />

            {/* Max CPA Node */}
            <div className="px-3 py-2 bg-white border border-border rounded-lg shadow-subtle text-center">
              <div className="text-xs text-slate-500 font-bold uppercase mb-0.5">Max CPA</div>
              <div className="font-bold text-slate-800 tabular-nums">{formatCurrency(grossProfitBeforeAds, currencySymbol)}</div>
            </div>

            <Equal className="w-4 h-4 text-slate-500 shrink-0" />

            {/* Target ROAS Output Node */}
            <div className={`px-3 py-2 border rounded-lg shadow-subtle text-center ${
              breakEvenRoas !== null
                ? 'bg-brand-50 border-brand-200'
                : 'bg-crimson-50 border-crimson-200'
            }`}>
              <div className={`text-xs font-bold uppercase mb-0.5 ${breakEvenRoas !== null ? 'text-brand-700' : 'text-crimson-700'}`}>
                Break-Even ROAS
              </div>
              <div className={`font-bold tabular-nums ${breakEvenRoas !== null ? 'text-brand-900' : 'text-crimson-800'}`}>
                {breakEvenRoas !== null ? formatMultiplier(breakEvenRoas) : 'N/A (Loss Pre-Ads)'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
