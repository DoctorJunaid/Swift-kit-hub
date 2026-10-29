import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const TIP_CALCULATOR_TAKEAWAYS = [
  'Pre-Tax vs Post-Tax Gratuity: Accurately calculate fair gratuity on the meal subtotal to avoid paying tips on sales taxes.',
  'Multi-Diner Bill Splitting: Divides food and tip subtotals evenly across dining parties with transparent per-person payment breakdowns.',
  'Custom Rounding Options: Easily round total bills or per-person shares up or down to eliminate small change during cash or card settlement.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import { calculateTipMetrics } from '../../utils/calculatorMath';
import {
  Utensils,
  Users,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';

interface TipCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface DiningPreset {
  id: string;
  name: string;
  subtotal: number;
  tax: number;
  tipPercent: number;
  people: number;
  basis: 'pre-tax' | 'post-tax';
  tag: string;
}

const DINING_PRESETS: DiningPreset[] = [
  { id: 'casual-two', name: 'Casual Dinner (2 People)', subtotal: 65, tax: 8.5, tipPercent: 18, people: 2, basis: 'pre-tax', tag: 'Duo' },
  { id: 'group-six', name: 'Party Feast (6 People)', subtotal: 240, tax: 8.875, tipPercent: 20, people: 6, basis: 'pre-tax', tag: 'Group' },
  { id: 'fine-dining', name: 'Fine Dining (4 People)', subtotal: 380, tax: 9.0, tipPercent: 22, people: 4, basis: 'pre-tax', tag: 'Bistro' },
  { id: 'quick-lunch', name: 'Solo Lunch (1 Person)', subtotal: 24, tax: 7.5, tipPercent: 15, people: 1, basis: 'pre-tax', tag: 'Solo' },
  { id: 'post-tax-split', name: 'Post-Tax Split (3 People)', subtotal: 110, tax: 8.25, tipPercent: 20, people: 3, basis: 'post-tax', tag: 'Post-Tax' },
];

export const TipCalculatorPage: React.FC<TipCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [billSubtotal, setBillSubtotal] = useState<number>(85);
  const [taxRatePercent, setTaxRatePercent] = useState<number>(8.5);
  const [tipPercent, setTipPercent] = useState<number>(18);
  const [numberOfPeople, setNumberOfPeople] = useState<number>(3);
  const [tippingBasis, setTippingBasis] = useState<'pre-tax' | 'post-tax'>('pre-tax');
  const [roundOption, setRoundOption] = useState<'none' | 'round-up-total' | 'round-up-person'>('none');
  const [activePreset, setActivePreset] = useState<string>('casual-two');

  const [activeTab, setActiveTab] = useState<'matrix' | 'etiquette'>('matrix');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const handleApplyPreset = (p: DiningPreset) => {
    setActivePreset(p.id);
    setBillSubtotal(p.subtotal);
    setTaxRatePercent(p.tax);
    setTipPercent(p.tipPercent);
    setNumberOfPeople(p.people);
    setTippingBasis(p.basis);
  };

  const handleReset = () => {
    handleApplyPreset(DINING_PRESETS[0]);
    setRoundOption('none');
  };

  const metrics = calculateTipMetrics({
    billSubtotal,
    taxRatePercent,
    tipPercent,
    numberOfPeople,
    tippingBasis,
    roundOption,
  });

  const formatMoney = (val: number | undefined | null) => {
    const num = Number(val) || 0;
    return `${currencySymbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('bill', billSubtotal.toString());
      url.searchParams.set('tip', tipPercent.toString());
      url.searchParams.set('tax', taxRatePercent.toString());
      url.searchParams.set('split', numberOfPeople.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Sticky HUD for Mobile
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              {numberOfPeople > 1 ? 'EACH DINER PAYS' : 'TOTAL WITH TIP'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-black text-[21px] leading-none tabular-nums tracking-tight text-[#12B76A]">
                {formatMoney(numberOfPeople > 1 ? metrics.perPersonTotal : metrics.grandTotal)}
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#12B76A]/20 text-[#12B76A]">
                Tip: {formatMoney(metrics.tipAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="h-8 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5 text-white/80" />}
            <span className="text-[11px] font-bold">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsHudExpanded(!isHudExpanded)}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Toggle HUD details"
          >
            {isHudExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isHudExpanded && (
        <div className="px-4 pb-3 pt-1 border-t border-white/10 bg-[#161619] grid grid-cols-2 gap-2 text-left font-mono text-xs">
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Grand Total</span>
            <span className="text-white font-bold">{formatMoney(metrics.grandTotal)}</span>
          </div>
          <div>
            <span className="text-white/50 block text-[9px] uppercase tracking-wider">Tip per Person</span>
            <span className="text-[#FFC21A] font-bold">{formatMoney(metrics.perPersonTip)}</span>
          </div>
        </div>
      )}
    </div>
  );

  // Preset Row
  const presetRow = (
    <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--line)]">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 flex-1 min-w-0">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] shrink-0 hidden md:inline mr-1">
          DINING SCENARIO:
        </span>
        {DINING_PRESETS.map((p) => {
          const isSelected = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs font-bold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border border-[#C8C8D0] dark:border-white/25 hover:border-[var(--ink)] hover:bg-[var(--surface-2)] shadow-2xs font-bold'
              }`}
            >
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-xs font-mono font-semibold shrink-0">
        <span className="text-[var(--ink-3)] text-[10px] uppercase tracking-wider">OCCASION:</span>
        <span className="font-bold text-[#FFC21A] bg-[#111113] px-2 py-0.5 rounded-full text-[10px]">
          {DINING_PRESETS.find((p) => p.id === activePreset)?.tag || 'Dining'}
        </span>
      </div>
    </div>
  );

  // Inputs Panel
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · BILL &amp; GRATUITY PARAMETERS
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            Fair Share Math
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
          <NumberField
            id="tip-subtotal"
            label="Bill Subtotal (Pre-Tax)"
            value={billSubtotal}
            onChange={(val) => setBillSubtotal(val)}
            prefix={currencySymbol}
            step={5}
            min={0}
            helpText="Food and beverage total"
          />
          <NumberField
            id="tip-people"
            label="Number of Diners (Split)"
            value={numberOfPeople}
            onChange={(val) => setNumberOfPeople(Math.max(1, Math.round(val)))}
            step={1}
            min={1}
            max={50}
            helpText="Even check division count"
          />
          <NumberField
            id="tip-percent"
            label="Gratuity / Tip Rate (%)"
            value={tipPercent}
            onChange={(val) => setTipPercent(val)}
            suffix="%"
            step={1}
            min={0}
            max={100}
            helpText="Standard 18% - 22%"
          />
          <NumberField
            id="tip-taxRate"
            label="Sales Tax Rate (%)"
            value={taxRatePercent}
            onChange={(val) => setTaxRatePercent(val)}
            suffix="%"
            step={0.25}
            min={0}
            max={25}
            helpText="Local restaurant meal tax"
          />
        </div>

        {/* Tipping Basis + Rounding Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--line)]">
          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1.5">
              Tipping Calculation Basis
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setTippingBasis('pre-tax')}
                className={`py-1.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
                  tippingBasis === 'pre-tax'
                    ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                Pre-Tax (Etiquette)
              </button>
              <button
                type="button"
                onClick={() => setTippingBasis('post-tax')}
                className={`py-1.5 text-xs font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
                  tippingBasis === 'post-tax'
                    ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                Post-Tax (Generous)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[var(--ink-2)] mb-1.5">
              Cash Round-Up Mode
            </label>
            <select
              value={roundOption}
              onChange={(e) => setRoundOption(e.target.value as any)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
            >
              <option value="none">Exact Cents (No Rounding)</option>
              <option value="round-up-total">Round Up Table Total to $1</option>
              <option value="round-up-person">Round Up Each Person to $1</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
        <span>Basis: <strong className="text-[var(--ink)]">{tippingBasis === 'pre-tax' ? 'Food & Drink Only' : 'Total With Tax'}</strong></span>
        <span>Split: <strong className="text-[#12B76A]">{numberOfPeople} Guests</strong></span>
      </div>
    </div>
  );

  // Result Panel
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-2)] border border-[var(--line)] mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
              {numberOfPeople > 1 ? 'EACH DINER OWES' : 'FINAL TOTAL WITH GRATUITY'}
            </span>
            <div className="flex items-center font-mono text-[11px] font-bold" role="status">
              <span className="text-[#12B76A]">
                {metrics.effectiveTipPercent}% Realized Tip
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="font-display font-black text-[42px] sm:text-[54px] lg:text-[62px] leading-[0.95] tracking-[-0.04em] tabular-nums text-[#12B76A]">
              {formatMoney(numberOfPeople > 1 ? metrics.perPersonTotal : metrics.grandTotal)}
            </div>
          </div>

          <div className="mt-2.5 font-mono text-xs text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-[var(--ink)]">Table Total: {formatMoney(metrics.grandTotal)}</span>
            <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
            <span className="font-bold text-[#FFC21A]">Total Tip: {formatMoney(metrics.tipAmount)}</span>
            {numberOfPeople > 1 && (
              <>
                <span className="text-[var(--ink-3)]" aria-hidden="true">•</span>
                <span className="font-semibold text-[var(--ink)]">Tip/Person: {formatMoney(metrics.perPersonTip)}</span>
              </>
            )}
          </div>
        </div>

        {/* 4 KPI Summary Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label={numberOfPeople > 1 ? "Per Person Total" : "Grand Total"}
            value={formatMoney(numberOfPeople > 1 ? metrics.perPersonTotal : metrics.grandTotal)}
            subnote="Tax + Gratuity"
            formula="Total ÷ Diners"
            tooltipText="Complete payment share including meals tax and tip."
          />
          <KpiTile
            label="Server Gratuity"
            value={formatMoney(metrics.tipAmount)}
            subnote={`${metrics.effectiveTipPercent}% effective`}
            formula="Subtotal × Tip %"
            tooltipText="Total cash gratuity collected for waitstaff."
          />
          <KpiTile
            label="Table Grand Total"
            value={formatMoney(metrics.grandTotal)}
            subnote="All food + tax + tip"
            formula="Bill + Tax + Tip"
            tooltipText="The complete receipt total charged to the credit card."
          />
          <KpiTile
            label="Tip Per Person"
            value={formatMoney(metrics.perPersonTip)}
            subnote="Waiter contribution"
            formula="Tip ÷ Diners"
            tooltipText="Individual tip share contributed by each party member."
          />
        </div>

        {/* Ledger Breakdown */}
        <div className="p-3.5 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 mb-4 font-mono text-xs">
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Food &amp; Drink Subtotal:</span>
            <span className="font-bold text-[var(--ink)]">{formatMoney(metrics.subtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Sales Tax ({taxRatePercent}%):</span>
            <span className="font-bold text-[var(--ink)]">+{formatMoney(metrics.taxAmount)}</span>
          </div>
          <div className="flex justify-between items-center text-[var(--ink-2)]">
            <span>Server Tip ({tipPercent}% on {tippingBasis}):</span>
            <span className="font-bold text-[#12B76A]">+{formatMoney(metrics.tipAmount)}</span>
          </div>
          {metrics.roundingAdjustment !== 0 && (
            <div className="flex justify-between items-center text-[var(--ink-2)]">
              <span>Cash Round-Up Buffer:</span>
              <span className="font-bold text-[#FFC21A]">+{formatMoney(metrics.roundingAdjustment)}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-2 border-t border-[var(--line)] text-[var(--ink)]">
            <span className="font-bold">Grand Total (Split {numberOfPeople} Ways):</span>
            <span className="font-bold text-[#12B76A]">{formatMoney(metrics.grandTotal)} ({formatMoney(metrics.perPersonTotal)} each)</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex-1 min-h-[44px] flex items-center justify-center gap-2 text-xs font-mono font-bold bg-[#111113] text-[#FFC21A] hover:bg-[#222226] rounded-xl transition-all cursor-pointer shadow-xs"
        >
          {copiedLink ? <Check size={14} /> : <Copy size={14} />}
          <span>{copiedLink ? 'Link Copied!' : 'Copy Bill Split'}</span>
        </button>
      </div>
    </div>
  );

  // Analysis Tabs
  const analysisTabs = (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-6 shadow-card text-left">
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-3 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Tip Comparison Matrix
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('etiquette')}
          className={`py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
            activeTab === 'etiquette'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          Tipping Etiquette Rules
        </button>
      </div>

      {activeTab === 'matrix' && (
        <div>
          {/* Desktop Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--ink-3)]">
                  <th className="py-2 px-3">Tip Rate</th>
                  <th className="py-2 px-3">Tip Total</th>
                  <th className="py-2 px-3">Grand Total</th>
                  <th className="py-2 px-3">Each Person Pays ({numberOfPeople})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
                {[10, 15, 18, 20, 22, 25].map((pct) => {
                  const m = calculateTipMetrics({
                    billSubtotal,
                    taxRatePercent,
                    tipPercent: pct,
                    numberOfPeople,
                    tippingBasis,
                    roundOption: 'none',
                  });
                  return (
                    <tr key={pct} className="hover:bg-[var(--surface-2)]">
                      <td className="py-2 px-3 font-bold">{pct}%</td>
                      <td className="py-2 px-3 text-[#12B76A]">{formatMoney(m.tipAmount)}</td>
                      <td className="py-2 px-3">{formatMoney(m.grandTotal)}</td>
                      <td className="py-2 px-3 font-bold text-[#FFC21A]">{formatMoney(m.perPersonTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack (< 768px) */}
          <div className="md:hidden space-y-2.5">
            {[10, 15, 18, 20, 22, 25].map((pct) => {
              const m = calculateTipMetrics({
                billSubtotal,
                taxRatePercent,
                tipPercent: pct,
                numberOfPeople,
                tippingBasis,
                roundOption: 'none',
              });
              return (
                <div
                  key={pct}
                  className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs font-mono"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-[var(--line)]">
                    <span className="font-bold text-[var(--ink)]">{pct}% Gratuity</span>
                    <span className="font-bold text-[#FFC21A]">{formatMoney(m.perPersonTotal)} / person</span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 text-[11px]">
                    <span className="text-[var(--ink-2)]">Tip: <strong className="text-[#12B76A]">{formatMoney(m.tipAmount)}</strong></span>
                    <span className="text-[var(--ink-3)]">Total: <strong className="text-[var(--ink)]">{formatMoney(m.grandTotal)}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'etiquette' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Pre-Tax Tipping Standard:</span>
            <p className="text-[var(--ink-2)]">The Emily Post Institute confirms that gratuity should be calculated on food and drinks before tax, not the government surcharge.</p>
          </div>
          <div className="p-3 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
            <span className="font-bold text-[var(--ink)] block mb-1">Large Party Auto-Gratuity:</span>
            <p className="text-[var(--ink-2)]">Always check your printed check for parties of 6 or more; many restaurants automatically add an 18% service charge.</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The 2026 Dining Gratuity & Bill Splitting Guide"
          takeaways={TIP_CALCULATOR_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Tipping etiquette in North America has evolved into a digital standard where 18% to 20% represents the baseline for quality table service. Using an exact bill splitter eliminates payment ambiguity and ensures restaurant staff are fairly compensated.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Pre-Tax vs. Post-Tax Calculation</h4>
            <p>
              Traditional restaurant etiquette applies gratuity to the food and beverage subtotal. Sales tax is an obligatory state assessment rather than a service provided by your waitstaff. However, tipping on the post-tax balance is a widespread generous practice welcomed by hospitality workers.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
