import React, { useState } from 'react';
import { RoasDerivedOutputs, formatCurrencySafe } from '../../stores/roasStore';
import { AlertCircle, CheckCircle2, AlertTriangle, Copy, Check } from 'lucide-react';

interface InsightBannerProps {
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
  onCopyBrief?: () => void;
}

export const InsightBanner: React.FC<InsightBannerProps> = ({
  derived,
  currencySymbol = '$',
  onCopyBrief,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const { effectiveCpa, contributionMargin, netProfitPerOrder, isProfitableBeforeAds } = derived;

  const isLoss = netProfitPerOrder < -0.05;
  const isBreakEven = Math.abs(netProfitPerOrder) <= 0.05;

  let bgClass = 'bg-[#F04438]/10 border-[#F04438]/20 text-[#B42318]';
  let Icon = AlertCircle;
  let message = '';

  if (!isProfitableBeforeAds) {
    message = `Unit contribution is structurally negative. Product sourcing & gateway deductions exceed retail price by ${formatCurrencySafe(Math.abs(contributionMargin), currencySymbol)}.`;
  } else if (isLoss) {
    message = `Your CPA (${formatCurrencySafe(effectiveCpa, currencySymbol)}) exceeds break-even floor (${formatCurrencySafe(contributionMargin, currencySymbol)}): modeled loss of ${formatCurrencySafe(Math.abs(netProfitPerOrder), currencySymbol)}/order.`;
  } else if (isBreakEven) {
    Icon = AlertTriangle;
    bgClass = 'bg-[#F79009]/10 border-[#F79009]/25 text-[#B54708]';
    message = `Operating at exact break-even floor (${formatCurrencySafe(contributionMargin, currencySymbol)} CPA). Zero profit buffer against auction cost volatility.`;
  } else {
    Icon = CheckCircle2;
    bgClass = 'bg-[#12B76A]/10 border-[#12B76A]/20 text-[#027A48]';
    message = `Profitable unit economics: clearing ${formatCurrencySafe(netProfitPerOrder, currencySymbol)} net cash per order after all landed COGS, fees, and ad CPA.`;
  }

  const handleCopy = () => {
    if (onCopyBrief) {
      onCopyBrief();
    } else {
      navigator.clipboard.writeText(`[Media Plan Brief] ${message}`);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`w-full p-3 sm:p-3.5 rounded-[14px] border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-[13px] text-left transition-colors ${bgClass}`}
    >
      <div className="flex items-start sm:items-center gap-2">
        <Icon className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
        <span className="font-medium leading-relaxed">{message}</span>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-[var(--ink)] font-mono text-[11px] font-semibold border border-black/10 shadow-2xs self-start sm:self-auto shrink-0 transition-all cursor-pointer active:scale-95"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3 text-[#12B76A]" />
            <span>Copied Brief</span>
          </>
        ) : (
          <>
            <Copy className="w-3 h-3 text-[var(--ink-2)]" />
            <span>Copy Brief</span>
          </>
        )}
      </button>
    </div>
  );
};
