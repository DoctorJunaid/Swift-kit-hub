import React from 'react';
import { RoasInputs, RoasDerivedOutputs, formatCurrencySafe } from '../../../stores/roasStore';

interface LedgerTabProps {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
}

export const LedgerTab: React.FC<LedgerTabProps> = ({ inputs, derived, currencySymbol = '$' }) => {
  const { effectiveAov, cogs, ship, feePercent, feeFixed, referralPercent, refundPercent } = inputs;
  const { feeAmount, totalPlatformFees, refundDrag, contributionMargin, effectiveCpa, netProfitPerOrder } = derived;

  const rows = [
    {
      label: 'Gross Retail Revenue (AOV)',
      type: 'credit',
      amount: effectiveAov,
      note: 'Target customer checkout volume',
    },
    {
      label: 'Product Sourcing / Landed COGS',
      type: 'debit',
      amount: -cogs,
      note: 'Unit manufacturing & landed freight',
    },
    {
      label: 'Shipping & Parcel Packaging',
      type: 'debit',
      amount: -ship,
      note: 'Outbound courier delivery & box pack',
    },
    {
      label: `Merchant Processing Fee (${feePercent}% + ${formatCurrencySafe(feeFixed, currencySymbol)})`,
      type: 'debit',
      amount: -feeAmount,
      note: 'Payment gateway transaction deduction',
    },
    ...(referralPercent > 0
      ? [
          {
            label: `Marketplace Referral Tier (${referralPercent}%)`,
            type: 'debit',
            amount: -(effectiveAov * (referralPercent / 100)),
            note: 'Platform channel commission',
          },
        ]
      : []),
    ...(refundPercent > 0
      ? [
          {
            label: `Customer Return & Refund Drag (${refundPercent}%)`,
            type: 'debit',
            amount: -refundDrag,
            note: 'Reserve buffer for returns & restocking',
          },
        ]
      : []),
    {
      label: 'Contribution Margin (Pre-Ads)',
      type: 'highlight',
      amount: contributionMargin,
      note: 'Gross cash available to acquire customer (= Kill-Point CPA)',
    },
    {
      label: 'Target Ad Spend / Customer Acquisition Cost (CPA)',
      type: 'debit',
      amount: -effectiveCpa,
      note: 'In-platform media acquisition expense',
    },
    {
      label: 'Net Modeled Profit / Loss Per Order',
      type: 'net',
      amount: netProfitPerOrder,
      note: 'Final take-home cash deposited into bank account',
    },
  ];

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">Per-Order Cashflow Ledger</h3>
          <p className="text-xs text-[var(--ink-2)]">Exact 1-unit itemized waterfall from gross checkout to net cash deposit.</p>
        </div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--profit)] bg-[var(--profit-bg)] px-2.5 py-1 rounded-full border border-[var(--profit)]/20 shrink-0">
          100% Itemized
        </span>
      </div>

      <div className="divide-y divide-[var(--line)]">
        {rows.map((row, idx) => {
          const isNet = row.type === 'net';
          const isHighlight = row.type === 'highlight';
          const isDebit = row.type === 'debit';

          let bgClass = 'hover:bg-[var(--surface-2)]/50';
          let amountColor = 'text-[var(--ink)]';

          if (isHighlight) {
            bgClass = 'bg-[#111113] text-white rounded-[10px] px-3 my-1';
            amountColor = 'text-[#FFC21A]';
          } else if (isNet) {
            bgClass = row.amount >= 0 ? 'bg-[var(--profit-bg)] rounded-[10px] px-3 mt-1' : 'bg-[var(--loss-bg)] rounded-[10px] px-3 mt-1';
            amountColor = row.amount >= 0 ? 'text-[var(--profit)]' : 'text-[var(--loss)]';
          } else if (isDebit) {
            amountColor = 'text-[var(--loss)]';
          }

          return (
            <div
              key={idx}
              className={`flex items-center justify-between py-2.5 sm:py-3 transition-colors ${bgClass}`}
            >
              <div className="pr-2 min-w-0">
                <div className={`font-semibold text-xs sm:text-[13px] truncate ${isHighlight ? 'text-white' : 'text-[var(--ink)]'}`}>
                  {row.label}
                </div>
                <div className={`text-[10px] sm:text-[11px] truncate ${isHighlight ? 'text-white/60' : 'text-[var(--ink-3)]'}`}>
                  {row.note}
                </div>
              </div>

              <div className={`font-mono font-bold text-xs sm:text-sm tabular-nums shrink-0 ${amountColor}`}>
                {row.amount > 0 ? `+${formatCurrencySafe(row.amount, currencySymbol)}` : formatCurrencySafe(row.amount, currencySymbol)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
