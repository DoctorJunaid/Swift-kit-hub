import React, { useState, useEffect, useRef } from 'react';
import {
  RoasDerivedOutputs,
  formatCurrencySafe,
  formatMultiplierSafe,
} from '../../stores/roasStore';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ResultHudProps {
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
  primaryMetric?: 'net-profit' | 'break-even-roas';
}

export const ResultHud: React.FC<ResultHudProps> = ({
  derived,
  currencySymbol = '$',
  primaryMetric = 'net-profit',
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const lastScrollY = useRef<number>(0);

  const {
    netProfitPerOrder,
    breakEvenRoas,
    currentRoas,
    currentPoas,
    contributionMargin,
    targetCpa,
    targetRoas,
    isProfitableBeforeAds,
  } = derived;

  const isLoss = netProfitPerOrder < -0.05;
  const isBreakEven = Math.abs(netProfitPerOrder) <= 0.05;
  const isProfit = netProfitPerOrder > 0.05;

  let profitColor = 'text-[#F04438]';
  let statusText = 'Loss';

  if (isProfit) {
    profitColor = 'text-[#12B76A]';
    statusText = 'Profit';
  } else if (isBreakEven) {
    profitColor = 'text-[#FFC21A]';
    statusText = 'Break-Even';
  }

  // Scroll listener: slide up on scroll down, slide down on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 40) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY.current + 8) {
        // Scrolling down -> animate up
        setIsVisible(false);
        setIsExpanded(false);
      } else if (currentScrollY < lastScrollY.current - 8) {
        // Scrolling up -> animate back down
        setIsVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formattedProfit = formatCurrencySafe(netProfitPerOrder, currencySymbol);

  if (primaryMetric === 'break-even-roas') {
    let beStatusText = 'Safe';
    let beStatusColor = 'text-[#12B76A]';

    if (!isProfitableBeforeAds || breakEvenRoas === null) {
      beStatusText = 'Unprofitable';
      beStatusColor = 'text-[#F04438]';
    } else if (isLoss) {
      beStatusText = 'Loss';
      beStatusColor = 'text-[#F04438]';
    } else if (isBreakEven) {
      beStatusText = 'Floor';
      beStatusColor = 'text-[#FFC21A]';
    }

    return (
      <div
        className={`lg:hidden sticky top-[56px] z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
          {/* Left: BE ROAS Floor & Clean Minimal Status */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex flex-col text-left shrink-0">
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
                BE ROAS FLOOR
              </span>
              <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${breakEvenRoas !== null ? 'text-white' : 'text-[#F04438]'}`}>
                {formatMultiplierSafe(breakEvenRoas)}
              </span>
            </div>

            <span className={`hidden min-[360px]:inline-block font-mono text-[11px] font-bold uppercase tracking-wider ${beStatusColor}`}>
              {beStatusText}
            </span>
          </div>

          {/* Right: Net & Kill CPA mini stats + Expand Button */}
          <div className="flex items-center gap-2 text-right shrink-0">
            <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
              <span>
                Net <strong className={`font-bold ${profitColor}`}>{formattedProfit}</strong>
              </span>
              <span className="text-[10px] text-white/60">
                Kill CPA <strong className="text-white font-bold">{formatCurrencySafe(contributionMargin, currencySymbol)}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FFC21A] hover:text-[#14120A] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Toggle mobile KPI sheet"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expandable 2x2 Obsidian Glass KPI Sheet on mobile */}
        {isExpanded && (
          <div className="p-3 bg-[#18181B] border-t border-white/10 grid grid-cols-2 gap-2 text-left animate-in slide-in-from-top-2 duration-150">
            <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
              <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">BE ROAS</span>
              <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplierSafe(breakEvenRoas)}</span>
              <span className="font-mono text-[10px] text-white/60">Survival floor</span>
            </div>
            <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
              <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Kill-Point CPA</span>
              <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrencySafe(contributionMargin, currencySymbol)}</span>
              <span className="font-mono text-[10px] text-white/60">Max ad acquisition</span>
            </div>
            <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
              <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Modeled Net</span>
              <span className={`font-mono text-[17px] font-extrabold block tabular-nums ${profitColor}`}>{formattedProfit}</span>
              <span className="font-mono text-[10px] text-white/60">After ad spend</span>
            </div>
            <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
              <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Target ROAS (20%)</span>
              <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplierSafe(targetRoas)}</span>
              <span className="font-mono text-[10px] text-white/60">Margin target</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`lg:hidden sticky top-[56px] z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        {/* Left: Net Profit Number & Clean Minimal Status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              NET / ORDER
            </span>
            <span className={`font-mono font-black text-[21px] leading-none tabular-nums tracking-tight ${profitColor}`}>
              {formattedProfit}
            </span>
          </div>

          <span className={`hidden min-[360px]:inline-block font-mono text-[11px] font-bold uppercase tracking-wider ${profitColor}`}>
            {statusText}
          </span>
        </div>

        {/* Right: BE ROAS & POAS mini stats + Expand Button */}
        <div className="flex items-center gap-2 text-right shrink-0">
          <div className="flex flex-col font-mono text-[11px] leading-tight text-white/80">
            <span>
              BE <strong className="text-white font-bold">{formatMultiplierSafe(breakEvenRoas)}</strong>
            </span>
            <span className="text-[10px] text-white/60">
              POAS <strong className="text-[#FFC21A] font-bold">{formatMultiplierSafe(currentPoas)}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FFC21A] hover:text-[#14120A] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Toggle mobile KPI sheet"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable 2x2 Obsidian Glass KPI Sheet on mobile */}
      {isExpanded && (
        <div className="p-3 bg-[#18181B] border-t border-white/10 grid grid-cols-2 gap-2 text-left animate-in slide-in-from-top-2 duration-150">
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">BE ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplierSafe(breakEvenRoas)}</span>
            <span className="font-mono text-[10px] text-white/60">Survival floor</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Current ROAS</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatMultiplierSafe(currentRoas)}</span>
            <span className="font-mono text-[10px] text-white/60">Realized return</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Kill-Point CPA</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrencySafe(contributionMargin, currencySymbol)}</span>
            <span className="font-mono text-[10px] text-white/60">Max ad acquisition</span>
          </div>
          <div className="p-2.5 rounded-[12px] bg-white/[0.05] border border-white/10">
            <span className="font-mono text-[9px] font-bold uppercase text-[#FFC21A] block">Target CPA (20%)</span>
            <span className="font-mono text-[17px] font-extrabold text-white block tabular-nums">{formatCurrencySafe(targetCpa, currencySymbol)}</span>
            <span className="font-mono text-[10px] text-white/60">Margin target</span>
          </div>
        </div>
      )}
    </div>
  );
};
