import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { OdometerNumber } from '../common/OdometerNumber';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateEuParcelDutyMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Globe2,
  RotateCcw,
  PackageCheck,
  AlertTriangle,
  Copy,
  Check,
  Download,
  Share2,
  ShieldAlert,
} from 'lucide-react';

const EU_PARCEL_TAKEAWAYS = [
  'July 1, 2026 — Council Reg. (EU) 2026/382 (€3 Flat Duty): Abolished the €150 customs duty-free threshold on B2C distance sales, applying €3.00 per distinct customs tariff line (HS subheading + origin) — NOT per parcel.',
  'November 1, 2026 — Delegated Reg. (EU) 2026/2152 (€2 Union Handling Fee): Adds a permanent, strictly non-refundable €2.00 per declaration line on B2C imports of ANY value (stacking with €3 duty to €5.00/line ≤ €150).',
  'IOSS Does Not Cover Border Levies: Collecting VAT at checkout via IOSS skips DDU carrier handling surcharges (€4.50–€8.50), but €3 duty + €2 handling still apply at customs and enter the VAT taxable base.',
  'Mandatory Nov 2026 PIDs: Low-value customs declarations now require Merchant Product Identifiers (M-PID SKU) and Standardized Product Identifiers (S-PID / GTIN / UPC) for traceability.',
];

interface EuParcelDutyCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface EuCountryPreset {
  code: string;
  label: string;
  vatPct: number;
  dduFee: number;
}

const EU_COUNTRIES: EuCountryPreset[] = [
  { code: 'DE', label: 'Germany (19%)', vatPct: 19, dduFee: 6.0 },
  { code: 'FR', label: 'France (20%)', vatPct: 20, dduFee: 5.0 },
  { code: 'NL', label: 'Netherlands (21%)', vatPct: 21, dduFee: 6.0 },
  { code: 'ES', label: 'Spain (21%)', vatPct: 21, dduFee: 5.88 },
  { code: 'IT', label: 'Italy (22%)', vatPct: 22, dduFee: 7.5 },
  { code: 'PL', label: 'Poland (23%)', vatPct: 23, dduFee: 4.5 },
  { code: 'SE', label: 'Sweden (25%)', vatPct: 25, dduFee: 8.5 },
  { code: 'HU', label: 'Hungary (27%)', vatPct: 27, dduFee: 6.0 },
];

interface EuScenarioPreset {
  id: string;
  name: string;
  countryCode: string;
  intrinsicGoodsValue: number;
  shippingCost: number;
  distinctTariffLines: number;
  euVatRatePercent: number;
  isIossRegistered: boolean;
  carrierDduFee: number;
  includeUnionHandlingFee: boolean;
  retailPriceIncVat: number;
  productCogs: number;
  over150TaricDutyPercent: number;
}

const EU_SCENARIO_PRESETS: EuScenarioPreset[] = [
  {
    id: 'single-de-ioss',
    name: 'Single-SKU Parcel to DE (€14+€6)',
    countryCode: 'DE',
    intrinsicGoodsValue: 14.0,
    shippingCost: 6.0,
    distinctTariffLines: 1,
    euVatRatePercent: 19,
    isIossRegistered: true,
    carrierDduFee: 6.0,
    includeUnionHandlingFee: true,
    retailPriceIncVat: 45.0,
    productCogs: 14.0,
    over150TaricDutyPercent: 4.0,
  },
  {
    id: 'multi-sku-3-line',
    name: 'Multi-SKU 3-Line Order (€30+€6)',
    countryCode: 'DE',
    intrinsicGoodsValue: 30.0,
    shippingCost: 6.0,
    distinctTariffLines: 3,
    euVatRatePercent: 19,
    isIossRegistered: true,
    carrierDduFee: 6.0,
    includeUnionHandlingFee: true,
    retailPriceIncVat: 89.0,
    productCogs: 30.0,
    over150TaricDutyPercent: 4.0,
  },
  {
    id: 'non-ioss-fr-ddu',
    name: 'Non-IOSS DDU Parcel to FR (€20+€5)',
    countryCode: 'FR',
    intrinsicGoodsValue: 20.0,
    shippingCost: 5.0,
    distinctTariffLines: 1,
    euVatRatePercent: 20,
    isIossRegistered: false,
    carrierDduFee: 5.0,
    includeUnionHandlingFee: true,
    retailPriceIncVat: 55.0,
    productCogs: 20.0,
    over150TaricDutyPercent: 4.0,
  },
  {
    id: 'over-150-taric',
    name: 'Over-€150 Consignment (€200)',
    countryCode: 'DE',
    intrinsicGoodsValue: 200.0,
    shippingCost: 15.0,
    distinctTariffLines: 1,
    euVatRatePercent: 19,
    isIossRegistered: true,
    carrierDduFee: 6.0,
    includeUnionHandlingFee: true,
    retailPriceIncVat: 380.0,
    productCogs: 200.0,
    over150TaricDutyPercent: 4.0,
  },
];

interface EuNumInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  helper?: string;
}

const EuNumInput: React.FC<EuNumInputProps> = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 1,
  helper,
}) => {
  const [text, setText] = useState<string>(() => String(value));
  const [focused, setFocused] = useState<boolean>(false);

  useEffect(() => {
    if (!focused) {
      setText(String(value));
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    }
    setText(raw);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      const clamped = max !== undefined ? Math.min(max, Math.max(min, parsed)) : Math.max(min, parsed);
      onChange(clamped);
    } else if (raw === '') {
      onChange(min);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold text-[#110E1B] mb-1.5">
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-[14px] font-semibold text-[#86829A] pointer-events-none select-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={text}
          onChange={handleChange}
          onFocus={(e) => {
            setFocused(true);
            e.target.select();
          }}
          onBlur={() => {
            setFocused(false);
            const parsed = parseFloat(text);
            if (isNaN(parsed)) {
              setText(String(value));
            } else {
              setText(String(parsed));
            }
          }}
          className={`w-full h-11 rounded-[10px] bg-[#F8F7FA] border border-[#DCD8EC] text-[15px] font-semibold text-[#110E1B] tabular-nums focus:bg-white focus:border-[#6929EC] focus:ring-2 focus:ring-[#6929EC]/15 outline-none transition-colors ${
            prefix ? 'pl-7' : 'pl-3.5'
          } ${suffix ? 'pr-8' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="absolute right-3 text-[13px] font-semibold text-[#86829A] pointer-events-none select-none">
            {suffix}
          </span>
        )}
      </div>
      {helper && <p className="text-[11px] text-[#86829A] mt-1 leading-snug">{helper}</p>}
    </div>
  );
};

export const EuParcelDutyCalculatorPage: React.FC<EuParcelDutyCalculatorPageProps> = ({
  route,
  currencySymbol = '€',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('single-de-ioss');
  const [selectedCountry, setSelectedCountry] = useState<string>('DE');

  const [intrinsicGoodsValue, setIntrinsicGoodsValue] = useState<number>(() => {
    const p = initialParams?.get('val');
    return typeof p === 'string' && !isNaN(parseFloat(p)) ? Math.max(0, parseFloat(p)) : 14.0;
  });
  const [shippingCost, setShippingCost] = useState<number>(() => {
    const p = initialParams?.get('ship');
    return typeof p === 'string' && !isNaN(parseFloat(p)) ? Math.max(0, parseFloat(p)) : 6.0;
  });
  const [distinctTariffLines, setDistinctTariffLines] = useState<number>(() => {
    const p = initialParams?.get('lines');
    return typeof p === 'string' && !isNaN(parseInt(p, 10)) ? Math.max(1, Math.min(10, parseInt(p, 10))) : 1;
  });
  const [euVatRatePercent, setEuVatRatePercent] = useState<number>(() => {
    const p = initialParams?.get('vat');
    return typeof p === 'string' && !isNaN(parseFloat(p)) ? Math.max(0, Math.min(35, parseFloat(p))) : 19;
  });
  const [isIossRegistered, setIsIossRegistered] = useState<boolean>(() => {
    const p = initialParams?.get('ioss');
    return p === '0' ? false : true;
  });
  const [includeUnionHandlingFee, setIncludeUnionHandlingFee] = useState<boolean>(() => {
    const p = initialParams?.get('uhf');
    return p === '0' ? false : true;
  });
  const [carrierDduFee, setCarrierDduFee] = useState<number>(6.0);
  const [retailPriceIncVat, setRetailPriceIncVat] = useState<number>(45.0);
  const [productCogs, setProductCogs] = useState<number>(14.0);
  const [over150TaricDutyPercent, setOver150TaricDutyPercent] = useState<number>(4.0);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('val', String(intrinsicGoodsValue));
    params.set('ship', String(shippingCost));
    params.set('lines', String(distinctTariffLines));
    params.set('vat', String(euVatRatePercent));
    params.set('ioss', isIossRegistered ? '1' : '0');
    params.set('uhf', includeUnionHandlingFee ? '1' : '0');
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, [intrinsicGoodsValue, shippingCost, distinctTariffLines, euVatRatePercent, isIossRegistered, includeUnionHandlingFee]);

  const metrics = useMemo(
    () =>
      calculateEuParcelDutyMetrics({
        intrinsicGoodsValue,
        shippingCost,
        distinctTariffLines,
        euVatRatePercent,
        isIossRegistered,
        carrierDduFee,
        includeUnionHandlingFee,
        retailPriceIncVat,
        productCogs,
        over150TaricDutyPercent,
      }),
    [
      intrinsicGoodsValue,
      shippingCost,
      distinctTariffLines,
      euVatRatePercent,
      isIossRegistered,
      carrierDduFee,
      includeUnionHandlingFee,
      retailPriceIncVat,
      productCogs,
      over150TaricDutyPercent,
    ]
  );

  const applyPreset = (p: EuScenarioPreset) => {
    setActivePresetId(p.id);
    setSelectedCountry(p.countryCode);
    setIntrinsicGoodsValue(p.intrinsicGoodsValue);
    setShippingCost(p.shippingCost);
    setDistinctTariffLines(p.distinctTariffLines);
    setEuVatRatePercent(p.euVatRatePercent);
    setIsIossRegistered(p.isIossRegistered);
    setCarrierDduFee(p.carrierDduFee);
    setIncludeUnionHandlingFee(p.includeUnionHandlingFee);
    setRetailPriceIncVat(p.retailPriceIncVat);
    setProductCogs(p.productCogs);
    setOver150TaricDutyPercent(p.over150TaricDutyPercent);
  };

  const handleSelectCountry = (c: EuCountryPreset) => {
    setSelectedCountry(c.code);
    setEuVatRatePercent(c.vatPct);
    setCarrierDduFee(c.dduFee);
  };

  const handleReset = () => {
    applyPreset(EU_SCENARIO_PRESETS[0]);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopySummary = () => {
    const lines = [
      `2026 EU Customs Reform (€3 Duty + €2 Union Handling + IOSS VAT) Audit`,
      `Destination: ${selectedCountry} (${metrics.euVatRatePercent}% VAT) | IOSS: ${metrics.isIossRegistered && metrics.isIossEligible ? 'Registered (≤ €150)' : !metrics.isIossEligible ? 'Ineligible (> €150)' : 'Non-IOSS DDU'}`,
      `Customs Valuation: ${formatCurrency(metrics.intrinsicGoodsValue, currencySymbol)} goods + ${formatCurrency(metrics.shippingCost, currencySymbol)} shipping | ${metrics.distinctTariffLines} tariff line(s)`,
      `EU €3 Flat Duty (Reg. 2026/382): ${formatCurrency(metrics.euFlatCustomsDuty, currencySymbol)}`,
      `EU €2 Union Handling Fee (Reg. 2026/2152): ${formatCurrency(metrics.euUnionHandlingFee, currencySymbol)} (non-refundable)`,
      `Carrier DDU Brokerage Fee: ${formatCurrency(metrics.carrierDduBrokerageFee, currencySymbol)}`,
      `VAT Taxable Base: ${formatCurrency(metrics.vatTaxableBase, currencySymbol)} -> Import VAT (${metrics.euVatRatePercent}%): ${formatCurrency(metrics.importVatAmount, currencySymbol)}`,
      `2026 Total Landed Cost: ${formatCurrency(metrics.totalLandedCost, currencySymbol)} (+${formatCurrency(metrics.reformCostIncrease, currencySymbol)} vs pre-July 2026 €${metrics.preReformLandedCost.toFixed(2)})`,
      `Seller Net Profit (on ${formatCurrency(retailPriceIncVat, currencySymbol)} inc. VAT): ${formatCurrency(metrics.sellerUnitNetProfit, currencySymbol)} (${formatPercent(metrics.sellerNetMarginPercent)} margin)`,
      `Calculated via SwiftKitHub: ${window.location.href}`,
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Metric', 'Amount', 'Regulation / Notes'],
      ['Intrinsic Goods Value', metrics.intrinsicGoodsValue.toFixed(2), `${currencySymbol} Customs goods value`],
      ['Shipping & Insurance', metrics.shippingCost.toFixed(2), `${currencySymbol} Freight to EU border`],
      ['Distinct Tariff Lines (HS Codes)', String(metrics.distinctTariffLines), 'Split by 6-digit HS code & origin'],
      ['EU Flat Customs Duty', metrics.euFlatCustomsDuty.toFixed(2), metrics.isIossEligible ? 'Reg. (EU) 2026/382 (€3/line ≤ €150)' : `Standard ${over150TaricDutyPercent}% TARIC (> €150)`],
      ['EU Union Handling Fee', metrics.euUnionHandlingFee.toFixed(2), 'Reg. (EU) 2026/2152 (€2/line non-refundable)'],
      ['Carrier DDU Brokerage', metrics.carrierDduBrokerageFee.toFixed(2), metrics.isIossRegistered && metrics.isIossEligible ? 'Waived via IOSS' : 'DDU / formal clearance surcharge'],
      ['VAT Taxable Base', metrics.vatTaxableBase.toFixed(2), 'Goods + Shipping + Duty + Handling Fee'],
      [`Import VAT (${metrics.euVatRatePercent}%)`, metrics.importVatAmount.toFixed(2), `Destination ${selectedCountry} VAT`],
      ['2026 Total Landed Cost', metrics.totalLandedCost.toFixed(2), `${currencySymbol} All-in landed cost`],
      ['Pre-July 2026 Baseline', metrics.preReformLandedCost.toFixed(2), 'Legacy €150 duty-free exemption'],
      ['2026 Reform Cost Jump', `+${metrics.reformCostIncrease.toFixed(2)}`, 'Additional customs + handling + VAT'],
      ['Seller Net Profit / Order', metrics.sellerUnitNetProfit.toFixed(2), `${metrics.sellerNetMarginPercent}% margin on €${retailPriceIncVat.toFixed(2)} retail`],
    ];
    const csv = 'data:text/csv;charset=utf-8,' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `eu-parcel-duty-audit-${selectedCountry.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const stickyHud = showStickyHud ? (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[540px] bg-[#110E1B]/95 text-white backdrop-blur-md px-5 py-3 rounded-[16px] shadow-[0_12px_36px_rgba(0,0,0,0.35)] border border-white/10 flex items-center justify-between">
      <div>
        <span className="block text-[11px] text-[#A29DB8] font-medium">
          EU Landed Cost ({selectedCountry}, {distinctTariffLines} {distinctTariffLines === 1 ? 'line' : 'lines'})
        </span>
        <div className="text-[17px] sm:text-[19px] font-bold text-white tabular-nums">
          {formatCurrency(metrics.totalLandedCost, currencySymbol)}
          <span className="text-[12px] font-medium text-amber-300 ml-2">
            (+{formatCurrency(metrics.reformCostIncrease, currencySymbol)})
          </span>
        </div>
      </div>
      <div className="text-right">
        <span className="block text-[11px] text-[#A29DB8] font-medium">Border Levies</span>
        <span className="text-[14px] sm:text-[15px] font-bold text-white tabular-nums">
          {formatCurrency(metrics.combinedEuBorderLevies, currencySymbol)}
        </span>
      </div>
      <button
        type="button"
        onClick={handleCopyShareUrl}
        className="ml-2 px-3 py-1.5 rounded-[8px] bg-[#6929EC] hover:bg-[#5B1FD6] text-white text-[12px] font-semibold transition-colors cursor-pointer"
      >
        {copiedLink ? 'Copied' : 'Share'}
      </button>
    </div>
  ) : null;

  return (
    <ToolPageTemplate
      route={route}
      title={route.h1}
      currencySymbol={currencySymbol}
      badgeText="EU Reg. 2026/382 + 2026/2152"
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[13px] font-bold text-[#110E1B] flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#6929EC]" />
              <span>EU Customs Reform: €3 Duty (July 2026) + €2 Union Handling Fee (Nov 2026)</span>
            </span>
            <span className="text-[12px] text-[#5E5B70]">
              Border Levy Stack:{' '}
              <strong className="text-[#110E1B]">
                {formatCurrency(metrics.combinedEuBorderLevies, currencySymbol)} / parcel ({metrics.distinctTariffLines}{' '}
                {metrics.distinctTariffLines === 1 ? 'line' : 'lines'})
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#86829A] whitespace-nowrap mr-1">
              Scenarios:
            </span>
            {EU_SCENARIO_PRESETS.map((p) => {
              const isSelected = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`px-3.5 py-2 rounded-[10px] text-[12.5px] font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 border ${
                    isSelected
                      ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-xs'
                      : 'bg-white text-[#3F3B52] border-[#EAE7F5] hover:border-[#6929EC]/40 hover:bg-[#FBFBFE]'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      }
      inputsPanel={
        <div className="bg-white rounded-[20px] p-5 sm:p-6 shadow-[0_12px_40px_rgba(20,16,53,0.04)] border border-[#DCD8EC] space-y-5 flex-1">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCD8EC]">
            <div>
              <h2 className="text-[17px] font-bold text-[#110E1B]">EU Parcel &amp; Customs Parameters</h2>
              <p className="text-[12px] text-[#5E5B70]">
                Configure destination VAT, distinct HS declaration lines, and IOSS status
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[#86829A] hover:text-[#110E1B] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Destination Member State Quick Selector */}
          <div>
            <label className="block text-[13px] font-bold text-[#110E1B] mb-2">
              EU Destination Member State
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {EU_COUNTRIES.map((c) => {
                const isSelected = selectedCountry === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c)}
                    className={`px-2.5 py-2 rounded-[9px] text-[11.5px] font-bold border transition-all cursor-pointer truncate ${
                      isSelected
                        ? 'bg-[#6929EC] text-white border-[#6929EC] shadow-2xs'
                        : 'bg-[#F8F7FA] text-[#3F3B52] border-[#DCD8EC] hover:border-[#6929EC]/40'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <EuNumInput
              id="eu-goods-value"
              label="Intrinsic Goods Value"
              value={intrinsicGoodsValue}
              onChange={setIntrinsicGoodsValue}
              prefix={currencySymbol}
              step={1}
              helper={metrics.isIossEligible ? '≤ €150: €3 flat duty eligible' : '> €150: Standard TARIC + DDU'}
            />
            <EuNumInput
              id="eu-shipping-cost"
              label="Shipping & Insurance"
              value={shippingCost}
              onChange={setShippingCost}
              prefix={currencySymbol}
              step={0.5}
              helper="Included in EU VAT taxable base"
            />
          </div>

          {/* Distinct Tariff Lines (HS Code + Origin) */}
          <div className="pt-3 border-t border-[#DCD8EC]">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="eu-tariff-lines" className="text-[13px] font-bold text-[#110E1B]">
                Distinct Tariff Lines (HS Codes / Origins)
              </label>
              <span className="text-[11px] font-mono font-semibold text-[#6929EC]">
                {distinctTariffLines} × (€3 + {includeUnionHandlingFee ? '€2' : '€0'})
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2 items-center">
              {[1, 2, 3, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDistinctTariffLines(n)}
                  className={`h-10 rounded-[9px] text-[12px] font-bold border transition-colors cursor-pointer ${
                    distinctTariffLines === n
                      ? 'bg-[#F5F2FD] border-[#6929EC] text-[#6929EC]'
                      : 'bg-[#F8F7FA] border-[#DCD8EC] text-[#4E4A60] hover:border-[#6929EC]/40'
                  }`}
                >
                  {n} {n === 1 ? 'line' : 'lines'}
                </button>
              ))}
              <input
                id="eu-tariff-lines"
                type="number"
                min={1}
                max={20}
                value={distinctTariffLines}
                onChange={(e) => setDistinctTariffLines(Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)))}
                className="h-10 rounded-[9px] bg-[#F8F7FA] border border-[#DCD8EC] text-center text-[14px] font-bold text-[#110E1B] focus:border-[#6929EC] outline-none"
                aria-label="Custom tariff lines count"
              />
            </div>
            <p className="text-[11px] text-[#86829A] mt-1.5">
              Mixed-SKU parcels split by 6-digit HS code &amp; origin pay €3 duty + €2 handling per line item, not once per box.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 pt-3 border-t border-[#DCD8EC]">
            <EuNumInput
              id="eu-vat-rate"
              label="Destination VAT Rate"
              value={euVatRatePercent}
              onChange={setEuVatRatePercent}
              suffix="%"
              min={0}
              max={35}
              step={0.5}
            />
            {!metrics.isIossEligible ? (
              <EuNumInput
                id="eu-taric-rate"
                label="Standard TARIC Duty (> €150)"
                value={over150TaricDutyPercent}
                onChange={setOver150TaricDutyPercent}
                suffix="%"
                min={0}
                max={50}
                step={0.5}
              />
            ) : (
              <EuNumInput
                id="eu-retail-price"
                label="Retail Price (Inc. VAT)"
                value={retailPriceIncVat}
                onChange={setRetailPriceIncVat}
                prefix={currencySymbol}
                step={1}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <EuNumInput
              id="eu-product-cogs"
              label="Seller Product COGS"
              value={productCogs}
              onChange={setProductCogs}
              prefix={currencySymbol}
              step={0.5}
            />
            {(!isIossRegistered || !metrics.isIossEligible) ? (
              <EuNumInput
                id="eu-ddu-fee"
                label="Carrier DDU / Clearance Fee"
                value={carrierDduFee}
                onChange={setCarrierDduFee}
                prefix={currencySymbol}
                step={0.5}
              />
            ) : (
              <div className="flex flex-col justify-end pb-1">
                <div className="p-2.5 rounded-[10px] bg-emerald-50 border border-emerald-200 text-[11.5px] text-emerald-900 font-medium">
                  IOSS active: €0 carrier DDU surcharge
                </div>
              </div>
            )}
          </div>

          {/* Toggles for IOSS & Nov 2026 €2 Union Handling Fee */}
          <div className="pt-3 border-t border-[#DCD8EC] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">IOSS Registered at Checkout</div>
                <div className="text-[11px] text-[#5E5B70]">
                  Collects VAT upfront (≤ €150) &amp; avoids postal DDU fees
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="IOSS Registered at Checkout"
                aria-checked={isIossRegistered}
                onClick={() => setIsIossRegistered(!isIossRegistered)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  isIossRegistered ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                    isIossRegistered ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-[13px] font-bold text-[#110E1B]">
                  €2 Union Handling Fee (Nov 1, 2026)
                </div>
                <div className="text-[11px] text-[#5E5B70]">
                  Delegated Reg. (EU) 2026/2152 • €2/line on B2C imports of any value
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Include €2 Union Handling Fee"
                aria-checked={includeUnionHandlingFee}
                onClick={() => setIncludeUnionHandlingFee(!includeUnionHandlingFee)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  includeUnionHandlingFee ? 'bg-[#6929EC]' : 'bg-[#EAE7F5]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                    includeUnionHandlingFee ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-5 flex-1 flex flex-col justify-between">
          {/* Primary Electric Violet Results Card */}
          <div className="bg-gradient-to-b from-[#6929EC] to-[#4F14C7] text-white rounded-[20px] p-5 sm:p-7 shadow-[0_16px_48px_rgba(105,41,236,0.24)] border border-[#5B1FD6] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/20">
              <span className="text-[12px] font-mono uppercase tracking-[0.08em] text-white/90 font-bold">
                2026 EU Landed Cost Verdict ({selectedCountry})
              </span>
              <span className="text-[11px] font-mono text-white/80">
                {metrics.isIossEligible ? '≤ €150 Consignment' : '> €150 Formal TARIC'}
              </span>
            </div>

            <div>
              <span className="block text-[12px] font-medium text-white/85 uppercase tracking-wider">
                Total Landed Cost (Incl. Duty, Handling &amp; VAT)
              </span>
              <div className="flex items-baseline gap-2.5 mt-1 flex-wrap">
                <div className="font-display text-[40px] sm:text-[46px] font-bold text-white tabular-nums tracking-tight leading-none">
                  {currencySymbol}
                  <OdometerNumber value={metrics.totalLandedCost.toFixed(2)} />
                </div>
                <span className="text-[14px] font-bold text-amber-300 tabular-nums">
                  +{formatCurrency(metrics.reformCostIncrease, currencySymbol)} vs. pre-July 2026 (
                  {formatCurrency(metrics.preReformLandedCost, currencySymbol)})
                </span>
              </div>
            </div>

            {/* 4 Breakdown Columns */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-4 border-t border-white/15">
              <div>
                <span className="block text-[11px] text-white/75 font-medium">
                  {metrics.isIossEligible ? '€3 Flat Duty' : 'TARIC Duty'}
                </span>
                <div className="text-[19px] font-bold text-white tabular-nums mt-0.5">
                  {formatCurrency(metrics.euFlatCustomsDuty, currencySymbol)}
                </div>
                <span className="block text-[10.5px] text-white/65 mt-0.5">
                  {metrics.isIossEligible ? `${metrics.distinctTariffLines} × €3.00` : `${over150TaricDutyPercent}% ad valorem`}
                </span>
              </div>

              <div>
                <span className="block text-[11px] text-white/75 font-medium">€2 Union Handling</span>
                <div className="text-[19px] font-bold text-white tabular-nums mt-0.5">
                  {formatCurrency(metrics.euUnionHandlingFee, currencySymbol)}
                </div>
                <span className="block text-[10.5px] text-white/65 mt-0.5">
                  {includeUnionHandlingFee ? `${metrics.distinctTariffLines} × €2.00 (Reg 2152)` : 'Disabled'}
                </span>
              </div>

              <div>
                <span className="block text-[11px] text-white/75 font-medium">Import VAT ({euVatRatePercent}%)</span>
                <div className="text-[19px] font-bold text-white tabular-nums mt-0.5">
                  {formatCurrency(metrics.importVatAmount, currencySymbol)}
                </div>
                <span className="block text-[10.5px] text-white/65 mt-0.5">
                  Base: {formatCurrency(metrics.vatTaxableBase, currencySymbol)}
                </span>
              </div>

              <div>
                <span className="block text-[11px] text-white/75 font-medium">Seller Net Profit</span>
                <div className="text-[19px] font-bold text-white tabular-nums mt-0.5">
                  {formatCurrency(metrics.sellerUnitNetProfit, currencySymbol)}
                </div>
                <span className="block text-[10.5px] text-white/65 mt-0.5">
                  {formatPercent(metrics.sellerNetMarginPercent)} on {formatCurrency(retailPriceIncVat, currencySymbol)}
                </span>
              </div>
            </div>

            {/* Ruled Rows */}
            <div className="pt-2 border-t border-white/15 divide-y divide-white/15 text-[12.5px]">
              <div className="py-2 flex items-center justify-between gap-2">
                <span className="text-white/80">VAT Taxable Base (Goods + Ship + €3 Duty + €2 UHF)</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {formatCurrency(metrics.vatTaxableBase, currencySymbol)}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <span className="text-white/80">Carrier DDU Clearance Surcharge</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {metrics.carrierDduBrokerageFee > 0
                    ? formatCurrency(metrics.carrierDduBrokerageFee, currencySymbol)
                    : '€0.00 (Waived via IOSS)'}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <span className="text-white/80">Seller Ex-VAT Revenue (on €{retailPriceIncVat.toFixed(2)} checkout)</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {formatCurrency(metrics.netRevenueExVat, currencySymbol)} (Output VAT: {formatCurrency(metrics.sellerOutputVat, currencySymbol)})
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="h-[38px] px-3.5 rounded-[10px] bg-white text-[#110E1B] hover:bg-white/90 text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSummary ? 'Copied Summary' : 'Copy Audit Summary'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="h-[38px] px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="h-[38px] px-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Operational Risk & Nov 2026 PID Compliance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-[16px] bg-amber-50 border border-amber-200/80 text-xs text-amber-950 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-[12.5px]">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Non-Refundable Return Drag</span>
              </div>
              <p className="leading-relaxed text-amber-900">
                Under Reg. (EU) 2026/2152, the <strong>{formatCurrency(metrics.euUnionHandlingFee, currencySymbol)}</strong> Union Handling Fee is strictly non-refundable even when a buyer returns the order.
              </p>
            </div>

            <div className="p-4 rounded-[16px] bg-white border border-[#DCD8EC] text-xs text-[#5E5B70] space-y-1">
              <div className="font-bold text-[#110E1B] flex items-center gap-1.5 text-[12.5px]">
                <PackageCheck className="w-4 h-4 text-[#6929EC] shrink-0" />
                <span>Nov 2026 Mandatory PIDs</span>
              </div>
              <p className="leading-relaxed">
                EU customs declarations require both <strong>M-PID</strong> (merchant SKU) and <strong>S-PID</strong> (GTIN/UPC barcode) alongside 6-digit HS codes.
              </p>
            </div>
          </div>

          {!metrics.isIossEligible && (
            <div className="p-3.5 rounded-[14px] bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                Consignment intrinsic value ({formatCurrency(intrinsicGoodsValue, currencySymbol)}) exceeds €150: IOSS VAT simplification does not apply. Standard TARIC duty + €2 Union handling fee + carrier formal clearance apply.
              </span>
            </div>
          )}
        </div>
      }
      recommendedRail={
        <RecommendedToolsRail
          currentSlug="eu-3-euro-low-value-parcel-duty-ioss"
          toolSlugs={['shopify-fee-calculator', 'tiktok-shop-fee-calculator-uk', 'product-margin-calculator']}
        />
      }
      guideSection={
        <GuideAccordion
          title="EU 2026 Customs Reform (€3 Flat Duty + €2 Handling Fee + IOSS) Guide"
          takeaways={EU_PARCEL_TAKEAWAYS}
        >
          <div className="space-y-5 text-[13.5px] text-[#3B374D] leading-relaxed text-left">
            <section>
              <h2 className="text-[17px] font-bold text-[#110E1B] mb-1.5">
                Why Multi-SKU Parcels Pay €5, €10, or €15 Instead of €5 Flat
              </h2>
              <p>
                Both the temporary <strong>€3.00 customs duty</strong> (Council Regulation (EU) 2026/382, effective July 1, 2026 for consignments ≤ €150) and the permanent <strong>€2.00 Union Handling Fee</strong> (Commission Delegated Regulation (EU) 2026/2152, effective November 1, 2026 for all B2C distance sales) are assessed <strong>per distinct customs declaration line item</strong>—split by 6-digit HS/TARIC code and country of origin—rather than once per parcel. Consolidating accessories under identical HS classifications or fulfilling from an EU warehouse avoids per-parcel border levies.
              </p>
            </section>
            <section>
              <h2 className="text-[17px] font-bold text-[#110E1B] mb-1.5">
                How Border Levies Enter the Import VAT Taxable Base
              </h2>
              <p>
                Under EU customs valuation rules, import VAT is calculated on the CIF goods value plus shipping, insurance, customs duties (€3/line), and ancillary customs charges (€2/line handling fee). In Germany (19% VAT), €5.00 of combined border levies therefore raises landed cost by <strong>€5.00 × 1.19 = €5.95 per tariff line</strong>.
              </p>
            </section>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};

export default EuParcelDutyCalculatorPage;
