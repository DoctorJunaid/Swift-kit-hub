import React from 'react';
import { CalculatorInputs, CalculatorOutputs } from '../../types/calculator';
import { formatCurrency, formatPercent } from '../../utils/calculatorMath';

interface ReceiptSlipProps {
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
  platformName?: string;
  currencySymbol?: string;
}

export const ReceiptSlip: React.FC<ReceiptSlipProps> = ({
  inputs,
  outputs,
  platformName = 'E-Commerce Marketplace',
  currencySymbol = '$'
}) => {
  const {
    grossRevenue,
    totalPlatformFees,
    totalFulfillmentCost,
    adSpendCpa,
    netProfit,
    netMarginPercent,
    profitStatus
  } = outputs;
  const totalMarketingCost = adSpendCpa;

  return (
    <div className="relative bg-white text-slate-800 rounded-xl p-5 shadow-sm border border-slate-200/80 font-sans text-xs select-none">
      {/* Top Receipt Notch / Perforation effect */}
      <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-300">
        <div>
          <div className="font-semibold text-slate-900 text-sm tracking-tight font-sans">
            TRANSACTION RECEIPT
          </div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
            {platformName} • 2026 Schedule
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium uppercase bg-slate-100 text-slate-600">
            1 Unit Sale
          </span>
        </div>
      </div>

      {/* Itemized Line Items */}
      <div className="py-3.5 space-y-2 text-slate-600">
        <div className="flex items-center justify-between">
          <span className="font-normal text-slate-500">Customer Paid (Price)</span>
          <span className="font-medium text-slate-900 tabular-nums">
            +{formatCurrency(grossRevenue, currencySymbol)}
          </span>
        </div>

        <div className="flex items-center justify-between text-slate-500">
          <span className="truncate pr-2 font-normal">Platform Cut & Fees</span>
          <span className="font-medium text-rose-600 tabular-nums shrink-0">
            -{formatCurrency(totalPlatformFees, currencySymbol)}
          </span>
        </div>

        <div className="flex items-center justify-between text-slate-500">
          <span className="truncate pr-2 font-normal">Landed Cost & Shipping</span>
          <span className="font-medium text-rose-600 tabular-nums shrink-0">
            -{formatCurrency(totalFulfillmentCost, currencySymbol)}
          </span>
        </div>

        {totalMarketingCost > 0 && (
          <div className="flex items-center justify-between text-slate-500">
            <span className="truncate pr-2 font-normal">Ad Spend / CPA</span>
            <span className="font-medium text-rose-600 tabular-nums shrink-0">
              -{formatCurrency(totalMarketingCost, currencySymbol)}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Total Divider */}
      <div className="pt-3 border-t-2 border-dashed border-slate-300">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 font-sans">
              What Hits Your Bank
            </div>
            <div className="text-[10px] text-slate-400 font-sans font-light">
              Net Margin: {formatPercent(netMarginPercent)}
            </div>
          </div>
          <div className={`text-2xl font-light tabular-nums tracking-tight ${
            profitStatus === 'profitable' ? 'text-emerald-600' : profitStatus === 'warning' ? 'text-amber-600' : 'text-rose-600'
          }`}>
            {netProfit >= 0 ? '+' : ''}{formatCurrency(netProfit, currencySymbol)}
          </div>
        </div>
      </div>

      {/* Subtle Barcode Visual at bottom */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between opacity-50">
        <div className="flex space-x-1 h-3 items-end">
          <div className="w-0.5 h-full bg-slate-900"></div>
          <div className="w-1 h-full bg-slate-900"></div>
          <div className="w-0.5 h-full bg-slate-900"></div>
          <div className="w-1.5 h-full bg-slate-900"></div>
          <div className="w-0.5 h-full bg-slate-900"></div>
          <div className="w-1 h-full bg-slate-900"></div>
          <div className="w-0.5 h-full bg-slate-900"></div>
          <div className="w-1.5 h-full bg-slate-900"></div>
          <div className="w-0.5 h-full bg-slate-900"></div>
          <div className="w-1 h-full bg-slate-900"></div>
          <div className="w-0.5 h-full bg-slate-900"></div>
        </div>
        <span className="text-[9px] text-slate-400 font-sans font-light">100% CLIENT-SIDE ESTIMATE</span>
      </div>
    </div>
  );
};
