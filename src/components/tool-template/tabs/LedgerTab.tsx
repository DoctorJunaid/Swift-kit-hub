import React from 'react';
import { RoasInputs, RoasDerivedOutputs, formatCurrencySafe } from '../../../stores/roasStore';

interface LedgerTabProps {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
}

export const LedgerTab: React.FC<LedgerTabProps> = ({ inputs, derived, currencySymbol = '$' }) => {
  const { effectiveAov, cogs, ship, feePercent, feeFixed, referralPercent, refundPercent } = inputs;
  const { feeAmount, refundDrag, contributionMargin, effectiveCpa, netProfitPerOrder } = derived;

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
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] shrink-0">
          100% Itemized
        </span>
      </div>

      <div className="divide-y divide-[var(--line)] font-mono text-xs">
        {rows.map((row, idx) => {
          const isNet = row.type === 'net';
          const isHighlight = row.type === 'highlight';

          if (isHighlight) {
            return (
              <div
                key={idx}
                className="py-3 px-3 my-1 rounded-[12px] bg-[#111113] text-[#FFC21A] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm text-white">{row.label}</div>
                  <div className="text-[10px] text-white/60 font-sans">{row.note}</div>
                </div>
                <div className="font-mono font-extrabold text-sm sm:text-base tabular-nums text-[#FFC21A] shrink-0">
                  {formatCurrencySafe(row.amount, currencySymbol)}
                </div>
              </div>
            );
          }

          if (isNet) {
            const isPos = row.amount >= 0;
            return (
              <div
                key={idx}
                className="py-3 px-3 mt-1 rounded-[12px] bg-[var(--surface-2)] flex items-center justify-between gap-3 border border-[var(--line)]"
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm text-[var(--ink)]">{row.label}</div>
                  <div className="text-[10px] text-[var(--ink-3)] font-sans">{row.note}</div>
                </div>
                <div className={`font-mono font-black text-sm sm:text-base tabular-nums shrink-0 ${isPos ? 'text-[#12B76A]' : 'text-[#F04438]'}`}>
                  {row.amount > 0 ? `+${formatCurrencySafe(row.amount, currencySymbol)}` : formatCurrencySafe(row.amount, currencySymbol)}
                </div>
              </div>
            );
          }

          return (
            <div
              key={idx}
              className="py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-[var(--surface-2)]/40 transition-colors"
            >
              <div className="min-w-0">
                <div className="font-medium text-[var(--ink)] truncate">{row.label}</div>
                <div className="text-[10px] text-[var(--ink-3)] font-sans truncate">{row.note}</div>
              </div>
              <div className={`font-mono font-semibold tabular-nums shrink-0 ${row.type === 'debit' ? 'text-[var(--ink-2)]' : 'text-[var(--ink)]'}`}>
                {row.amount > 0 ? `+${formatCurrencySafe(row.amount, currencySymbol)}` : formatCurrencySafe(row.amount, currencySymbol)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
