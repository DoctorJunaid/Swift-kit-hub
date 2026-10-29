import React, { useState } from 'react';
import { RoasDerivedOutputs, formatCurrencySafe, formatMultiplierSafe } from '../../stores/roasStore';
import { Zap, Copy, Check } from 'lucide-react';

export interface InsightBannerData {
  breakEvenRoas?: number | null;
  currentRoas?: number | null;
  contributionMargin?: number;
  targetRoas?: number | null;
  targetCpa?: number | null;
  profitStatus?: string;
  [key: string]: any;
}

interface InsightBannerProps {
  derived: InsightBannerData;
  currencySymbol?: string;
  onCopyBrief: () => void;
}

export const InsightBanner: React.FC<InsightBannerProps> = ({
  derived,
  currencySymbol = '$',
  onCopyBrief,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const { breakEvenRoas, currentRoas, contributionMargin, targetRoas, targetCpa, profitStatus } = derived;

  const handleCopy = () => {
    onCopyBrief();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRuleText = (): string => {
    if (profitStatus === 'loss') {
      return `PAUSE CAMPAIGN: Realized ROAS (${formatMultiplierSafe(currentRoas)}) is below your Break-Even floor (${formatMultiplierSafe(breakEvenRoas)}). Lower your target CPA below ${formatCurrencySafe(contributionMargin, currencySymbol)} to prevent equity bleed.`;
    }
    if ((profitStatus as string) === 'tight' || profitStatus === 'warning') {
      return `HOLD BUDGET: Unit margin is tight (<20%). Maintain CPA under ${formatCurrencySafe(targetCpa, currencySymbol)} and optimize creative CTR to push ROAS toward target ${formatMultiplierSafe(targetRoas)}.`;
    }
    return `SCALE BUDGET: Current ROAS (${formatMultiplierSafe(currentRoas)}) exceeds your target floor (${formatMultiplierSafe(targetRoas)}). Increase media spend +15% daily while CPA remains under ${formatCurrencySafe(targetCpa, currencySymbol)}.`;
  };

  return (
    <div className="w-full rounded-[18px] bg-[#111113] text-[#FFC21A] p-4 border border-[#111113] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-full bg-[#FFC21A]/15 border border-[#FFC21A]/30 flex items-center justify-center shrink-0 mt-0.5">
          <Zap className="w-3.5 h-3.5 text-[#FFC21A] fill-[#FFC21A]" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFC21A]/90">
            MEDIA BUYER AD RULE • 2026 AUDIT
          </div>
          <p className="font-sans text-xs sm:text-sm font-medium text-white/95 leading-snug mt-0.5">
            {getRuleText()}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] font-mono text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
        title="Copy executive unit economics brief to clipboard"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[#14120A]" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'Brief Copied' : 'Copy Brief'}</span>
      </button>
    </div>
  );
};
