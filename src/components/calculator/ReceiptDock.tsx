import React from 'react';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';
import { Link2, Sparkles, CheckCircle2, TrendingUp, ShieldCheck } from 'lucide-react';

interface ReceiptDockProps {
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
  platformName?: string;
  currencySymbol?: string;
}

export const ReceiptDock: React.FC<ReceiptDockProps> = ({
  inputs,
  outputs,
  platformName = 'E-Commerce Marketplace',
  currencySymbol = '$'
}) => {
  const {
    grossRevenue,
    totalPlatformFees,
    totalFulfillmentCost,
    netProfit,
    netMarginPercent
  } = outputs;

  const adSpend = inputs.adSpendCpa || 0;
  const totalDeductions = totalPlatformFees + totalFulfillmentCost + adSpend;
  const isProfitable = netProfit > 0;

  return (
    <div className="my-16 max-w-5xl mx-auto">
      {/* Editorial Heading (Clean Light Montserrat Typography) */}
      <div className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-light text-slate-900 tracking-tight font-sans">
          Set It Up Once. It Runs On Its Own.
        </h2>
        <p className="text-sm sm:text-base text-slate-500 font-light mt-2.5 max-w-xl mx-auto font-sans leading-relaxed">
          No spreadsheets, no confusing formulas. Four simple steps between you and a profit balance you can actually trust.
        </p>
      </div>

      {/* 4 Steps Layout Surrounding the Physical Printed Receipt Dock */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left Steps: 1 & 2 */}
        <div className="md:col-span-3 space-y-10 text-center md:text-right">
          <div className="space-y-1.5">
            <div className="inline-block px-2.5 py-0.5 rounded-md text-xs font-normal tracking-wider text-slate-500 bg-slate-100 uppercase border border-slate-200/80">
              STEP 1
            </div>
            <h3 className="text-sm sm:text-base font-medium text-slate-800 font-sans">
              Enter Retail Price
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light leading-relaxed font-sans">
              Set what your customer pays. Our engine instantly calculates real-time transaction gross revenue.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-block px-2.5 py-0.5 rounded-md text-xs font-normal tracking-wider text-slate-500 bg-slate-100 uppercase border border-slate-200/80">
              STEP 2
            </div>
            <h3 className="text-sm sm:text-base font-medium text-slate-800 font-sans">
              Deduct Landed Cost
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light leading-relaxed font-sans">
              Input manufacturing COGS and shipping to isolate your true gross product margin.
            </p>
          </div>
        </div>

        {/* Center: The Physical Receipt Printing Out of the Dock (Image 3) */}
        <div className="md:col-span-6 flex flex-col items-center">
          <div className="relative w-full max-w-md bg-white rounded-2xl p-7 sm:p-8 shadow-2xl shadow-slate-300/50 border border-slate-200/90 text-sm select-none font-sans">
            {/* Top Brand Logo & Meta */}
            <div className="flex items-center justify-between pb-4 border-b border-dashed border-slate-200">
              <div>
                <div className="font-semibold text-sm tracking-wider text-slate-900 font-sans uppercase">
                  PROFIT STATEMENT
                </div>
                <div className="text-xs text-slate-400 font-light mt-0.5">
                  {platformName}
                </div>
              </div>
              <div className="text-right text-xs text-slate-400 font-light">
                <div>FEE-SCHEDULE</div>
                <div className="text-slate-600 font-medium">Published Terms</div>
              </div>
            </div>

            {/* Line Items */}
            <div className="py-4 space-y-2.5 text-slate-600 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-normal text-slate-700">Customer Retail Price</span>
                <span className="font-medium text-slate-900 tabular-nums text-sm sm:text-base">
                  {formatCurrency(grossRevenue, currencySymbol)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-500">
                <span className="font-light">Platform Deductions</span>
                <span className="font-normal text-rose-600 tabular-nums text-sm sm:text-base">
                  -{formatCurrency(totalPlatformFees, currencySymbol)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-500">
                <span className="font-light">Product Landed Sourcing</span>
                <span className="font-normal text-rose-600 tabular-nums text-sm sm:text-base">
                  -{formatCurrency(totalFulfillmentCost, currencySymbol)}
                </span>
              </div>

              {adSpend > 0 && (
                <div className="flex items-center justify-between text-slate-500">
                  <span className="font-light">Marketing & Ad Spend</span>
                  <span className="font-normal text-rose-600 tabular-nums text-sm sm:text-base">
                    -{formatCurrency(adSpend, currencySymbol)}
                  </span>
                </div>
              )}
            </div>

            {/* Subtotal & Final Take-Home Total */}
            <div className="pt-3 border-t-2 border-dashed border-slate-200">
              <div className="flex items-center justify-between text-slate-500 text-xs sm:text-sm mb-1 font-light">
                <span>Total Deductions</span>
                <span className="text-slate-700 font-normal tabular-nums">
                  -{formatCurrency(totalDeductions, currencySymbol)}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-2.5 border-t border-slate-100">
                <div>
                  <div className="text-xs uppercase tracking-wider text-slate-400 font-medium font-sans">
                    Net Take-Home
                  </div>
                  <div className="text-xs text-slate-400 font-light mt-0.5">
                    Margin: {formatPercent(netMarginPercent)}
                  </div>
                </div>
                <div className={`text-3xl sm:text-4xl font-light tabular-nums tracking-tight ${
                  isProfitable ? 'text-emerald-600' : 'text-rose-600'
                }`}>
                  {netProfit >= 0 ? '+' : ''}{formatCurrency(netProfit, currencySymbol)}
                </div>
              </div>
            </div>

            {/* Subtle Receipt Barcode */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between opacity-40">
              <div className="flex space-x-0.5 h-3 items-end">
                <div className="w-0.5 h-full bg-slate-900" />
                <div className="w-1 h-full bg-slate-900" />
                <div className="w-0.5 h-full bg-slate-900" />
                <div className="w-1.5 h-full bg-slate-900" />
                <div className="w-0.5 h-full bg-slate-900" />
                <div className="w-1 h-full bg-slate-900" />
                <div className="w-0.5 h-full bg-slate-900" />
                <div className="w-1.5 h-full bg-slate-900" />
                <div className="w-0.5 h-full bg-slate-900" />
              </div>
              <span className="text-[11px] text-slate-400 font-light tracking-wider">100% CLIENT-SIDE ENGINE</span>
            </div>
          </div>

          {/* Minimalist 3D White Dock Base (Exact Physical Dock from Image 3) */}
          <div className="w-72 h-8 bg-gradient-to-b from-white to-slate-100 rounded-2xl shadow-xl shadow-slate-300/60 border border-slate-300/80 -mt-3.5 relative z-20 flex items-center justify-center">
            <div className="w-40 h-1.5 bg-slate-300/80 rounded-full" />
          </div>
        </div>

        {/* Right Steps: 3 & 4 */}
        <div className="md:col-span-3 space-y-10 text-center md:text-left">
          <div className="space-y-1.5">
            <div className="inline-block px-2.5 py-0.5 rounded-md text-xs font-normal tracking-wider text-slate-500 bg-slate-100 uppercase border border-slate-200/80">
              STEP 3
            </div>
            <h3 className="text-sm sm:text-base font-medium text-slate-800 font-sans">
              Apply Configured Platform Fees
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light leading-relaxed font-sans">
              Marketplace referral percentages and payment processing rates are calculated automatically from documented terms.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-block px-2.5 py-0.5 rounded-md text-xs font-normal tracking-wider text-slate-500 bg-slate-100 uppercase border border-slate-200/80">
              STEP 4
            </div>
            <h3 className="text-sm sm:text-base font-medium text-slate-800 font-sans">
              Model Your Baseline Floor
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-light leading-relaxed font-sans">
              One honest take-home balance and a modeled Break-Even ROAS floor before you spend a dime on ads.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
