import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const SHIPPING_COST_TAKEAWAYS = [
  'Dimensional Weight (DIM) Analysis: Evaluates whether volumetric cubic size or actual scale weight determines billable freight charges.',
  'Landed Fulfillment Unit Economics: Reconciles box packaging, pick-and-pack labor, and carrier fuel surcharges into total landed cost.',
  'Free Shipping Threshold Optimization: Calculates the minimum average order value (AOV) needed to subsidize free customer shipping safely.',
];
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateShippingCostMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Package,
  Truck,
  Scale,
  DollarSign,
  ShieldCheck,
  AlertCircle,
  Copy,
  Check,
  Share2,
  Box,
  Compass,
} from 'lucide-react';

interface ShippingCostFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ShippingPreset {
  id: string;
  name: string;
  carrier: string;
  length: number;
  width: number;
  height: number;
  actualWeightLbs: number;
  dimDivisor: number;
  baseRate: number;
  fuelSurchargePercent: number;
  residentialSurcharge: number;
  boxPackagingCost: number;
  customerShippingCharged: number;
  productPrice: number;
  productCogs: number;
  tag: string;
}

const SHIPPING_PRESETS: ShippingPreset[] = [
  {
    id: 'usps-ground-bubble',
    name: 'USPS Ground Bubble Mailer (8 oz)',
    carrier: 'USPS Ground Advantage',
    length: 10,
    width: 7,
    height: 1,
    actualWeightLbs: 0.5,
    dimDivisor: 139,
    baseRate: 4.85,
    fuelSurchargePercent: 0,
    residentialSurcharge: 0,
    boxPackagingCost: 0.75,
    customerShippingCharged: 4.99,
    productPrice: 38.00,
    productCogs: 9.00,
    tag: 'Lightweight Apparel / Accessories',
  },
  {
    id: 'usps-priority-medium',
    name: 'USPS Priority Box (2.5 lbs)',
    carrier: 'USPS Priority Mail',
    length: 12,
    width: 9,
    height: 4,
    actualWeightLbs: 2.5,
    dimDivisor: 139,
    baseRate: 9.80,
    fuelSurchargePercent: 0,
    residentialSurcharge: 0,
    boxPackagingCost: 1.50,
    customerShippingCharged: 0,
    productPrice: 65.00,
    productCogs: 18.00,
    tag: 'Free Shipping Threshold',
  },
  {
    id: 'fedex-home-delivery',
    name: 'FedEx Home Delivery (Bulky Parcel)',
    carrier: 'FedEx Home Delivery',
    length: 16,
    width: 12,
    height: 8,
    actualWeightLbs: 4.0,
    dimDivisor: 139,
    baseRate: 14.50,
    fuelSurchargePercent: 12.5,
    residentialSurcharge: 4.50,
    boxPackagingCost: 2.80,
    customerShippingCharged: 8.99,
    productPrice: 110.00,
    productCogs: 32.00,
    tag: 'Dim-Weight Dominated (11.0 lbs)',
  },
  {
    id: 'ups-ground-commercial',
    name: 'UPS Ground Commercial (5 lbs)',
    carrier: 'UPS Ground',
    length: 14,
    width: 10,
    height: 5,
    actualWeightLbs: 5.0,
    dimDivisor: 139,
    baseRate: 12.20,
    fuelSurchargePercent: 11.5,
    residentialSurcharge: 4.25,
    boxPackagingCost: 2.00,
    customerShippingCharged: 6.99,
    productPrice: 85.00,
    productCogs: 24.00,
    tag: 'Standard Box E-Commerce',
  },
];

export const ShippingCostFeeCalculatorPage: React.FC<ShippingCostFeeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [activePreset, setActivePreset] = useState<string>('usps-priority-medium');

  // Parcel & Dimensional Inputs
  const [length, setLength] = useState<number>(12);
  const [width, setWidth] = useState<number>(9);
  const [height, setHeight] = useState<number>(4);
  const [actualWeightLbs, setActualWeightLbs] = useState<number>(2.5);
  const [dimDivisor, setDimDivisor] = useState<number>(139);

  // Postage & Surcharges
  const [baseRate, setBaseRate] = useState<number>(9.80);
  const [fuelSurchargePercent, setFuelSurchargePercent] = useState<number>(0);
  const [residentialSurcharge, setResidentialSurcharge] = useState<number>(0);
  const [boxPackagingCost, setBoxPackagingCost] = useState<number>(1.50);

  // E-Commerce Economics
  const [customerShippingCharged, setCustomerShippingCharged] = useState<number>(0);
  const [productPrice, setProductPrice] = useState<number>(65.00);
  const [productCogs, setProductCogs] = useState<number>(18.00);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Hydrate from URL search parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const lVal = parseFloat(params.get('l') || '');
      if (!isNaN(lVal) && lVal >= 0) setLength(lVal);

      const wVal = parseFloat(params.get('w') || '');
      if (!isNaN(wVal) && wVal >= 0) setWidth(wVal);

      const hVal = parseFloat(params.get('h') || '');
      if (!isNaN(hVal) && hVal >= 0) setHeight(hVal);

      const wtVal = parseFloat(params.get('wt') || '');
      if (!isNaN(wtVal) && wtVal >= 0) setActualWeightLbs(wtVal);

      const baseVal = parseFloat(params.get('base') || '');
      if (!isNaN(baseVal) && baseVal >= 0) setBaseRate(baseVal);

      const chargedVal = parseFloat(params.get('charged') || '');
      if (!isNaN(chargedVal) && chargedVal >= 0) setCustomerShippingCharged(chargedVal);
    }
  }, []);

  const metrics = calculateShippingCostMetrics({
    length,
    width,
    height,
    actualWeightLbs,
    dimDivisor,
    baseRate,
    fuelSurchargePercent,
    residentialSurcharge,
    deliveryAreaSurcharge: 0,
    signatureFee: 0,
    boxPackagingCost,
    customerShippingCharged,
    productPrice,
    productCogs,
  });

  const applyPreset = (preset: ShippingPreset) => {
    setActivePreset(preset.id);
    setLength(preset.length);
    setWidth(preset.width);
    setHeight(preset.height);
    setActualWeightLbs(preset.actualWeightLbs);
    setDimDivisor(preset.dimDivisor);
    setBaseRate(preset.baseRate);
    setFuelSurchargePercent(preset.fuelSurchargePercent);
    setResidentialSurcharge(preset.residentialSurcharge);
    setBoxPackagingCost(preset.boxPackagingCost);
    setCustomerShippingCharged(preset.customerShippingCharged);
    setProductPrice(preset.productPrice);
    setProductCogs(preset.productCogs);
  };

  const handleReset = () => {
    applyPreset(SHIPPING_PRESETS[1]);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('l', length.toString());
    url.searchParams.set('w', width.toString());
    url.searchParams.set('h', height.toString());
    url.searchParams.set('wt', actualWeightLbs.toString());
    url.searchParams.set('base', baseRate.toString());
    url.searchParams.set('charged', customerShippingCharged.toString());
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const { isStuck } = useStickyHudScroll();

  return (
    <ToolPageTemplate
      route={route}
      mode="unit"
      onModeChange={() => {}}
      showModeToggle={false}
      onReset={handleReset}
      onShare={handleShare}
      copiedLink={copiedLink}
      stickyHud={
        isStuck ? (
          <div className="fixed top-14 left-0 right-0 z-40 bg-[#111113]/95 backdrop-blur-md border-b border-white/10 px-4 py-2.5 text-white flex items-center justify-between shadow-xl transition-all">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs font-mono text-slate-400">Total Fulfillment:</span>
              <span className="font-mono text-sm font-bold text-[#FFC21A]">
                {formatCurrency(metrics.totalLandedFulfillmentCost, currencySymbol)}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-xs font-mono text-slate-400">Billable Wt:</span>
              <span className="font-mono text-xs font-semibold text-white">
                {metrics.billableWeightLbs} lbs
              </span>
            </div>
            <button
              onClick={handleShare}
              className="px-3 py-1 bg-[#FFC21A] text-[#111113] rounded-full text-xs font-bold font-mono"
            >
              {copiedLink ? 'Copied' : 'Share'}
            </button>
          </div>
        ) : null
      }
      presetRow={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)] font-mono mr-1">
            Carrier Presets:
          </span>
          {SHIPPING_PRESETS.map((p) => {
            const isActive = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#111113] text-[#FFC21A] border-2 border-[#111113] shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      }
      inputsPanel={
        <div className="space-y-6">
          {/* Card 1: Package Dimensions & Weight */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Box className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900 font-sans">
                  Parcel Dimensions &amp; Scale Weight
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {metrics.cubicInches} cu in
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <NumberField
                label="Length (in)"
                value={length}
                onChange={setLength}
                min={1}
                max={108}
                step={0.5}
              />
              <NumberField
                label="Width (in)"
                value={width}
                onChange={setWidth}
                min={1}
                max={108}
                step={0.5}
              />
              <NumberField
                label="Height (in)"
                value={height}
                onChange={setHeight}
                min={1}
                max={108}
                step={0.5}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <NumberField
                label="Actual Scale Weight (lbs)"
                value={actualWeightLbs}
                onChange={setActualWeightLbs}
                min={0.1}
                max={150}
                step={0.1}
              />

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 font-sans">
                  DIM Divisor
                </label>
                <select
                  value={dimDivisor}
                  onChange={(e) => setDimDivisor(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FFC21A] cursor-pointer"
                >
                  <option value={139}>139 — USPS Priority / FedEx / UPS Commercial</option>
                  <option value={166}>166 — Retail Post Office / Old Standard</option>
                </select>
              </div>
            </div>

            {/* Billable Weight Notice */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-600">
              <Scale className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">
                  Billable Weight: {metrics.billableWeightLbs} lbs
                </span>{' '}
                {metrics.isDimWeightHeavier ? (
                  <span className="text-amber-800">
                    (Dimensional weight {metrics.dimWeightLbs} lbs exceeds actual scale weight {actualWeightLbs} lbs).
                  </span>
                ) : (
                  <span>
                    (Actual scale weight {actualWeightLbs} lbs exceeds dim weight {metrics.dimWeightLbs} lbs).
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Carrier Rates & Surcharges */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Truck className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                Postage, Surcharges &amp; Packaging
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                label="Base Postage Rate ($)"
                value={baseRate}
                onChange={setBaseRate}
                min={0}
                step={0.1}
                prefix={currencySymbol}
              />
              <NumberField
                label="Fuel Surcharge (%)"
                value={fuelSurchargePercent}
                onChange={setFuelSurchargePercent}
                min={0}
                max={50}
                step={0.5}
                suffix="%"
              />
              <NumberField
                label="Residential Delivery Fee ($)"
                value={residentialSurcharge}
                onChange={setResidentialSurcharge}
                min={0}
                step={0.25}
                prefix={currencySymbol}
              />
              <NumberField
                label="Box, Polybag &amp; Pack Cost ($)"
                value={boxPackagingCost}
                onChange={setBoxPackagingCost}
                min={0}
                step={0.25}
                prefix={currencySymbol}
              />
            </div>
          </div>

          {/* Card 3: E-Commerce Store & Customer Charging */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <DollarSign className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                Customer Charge &amp; Unit Economics
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <NumberField
                label="Customer Shipping Paid ($)"
                value={customerShippingCharged}
                onChange={setCustomerShippingCharged}
                min={0}
                step={0.5}
                prefix={currencySymbol}
              />
              <NumberField
                label="Product Retail Price ($)"
                value={productPrice}
                onChange={setProductPrice}
                min={0}
                step={1}
                prefix={currencySymbol}
              />
              <NumberField
                label="Product Sourcing COGS ($)"
                value={productCogs}
                onChange={setProductCogs}
                min={0}
                step={1}
                prefix={currencySymbol}
              />
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          {/* Main Hero Result Card */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5 text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Fulfillment Impact
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                100% Deterministic
              </span>
            </div>

            <div className="text-center py-2">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-medium font-sans">
                Total Landed Fulfillment Cost
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-mono mt-1">
                {formatCurrency(metrics.totalLandedFulfillmentCost, currencySymbol)}
              </div>
              <div className="text-xs text-slate-500 font-sans mt-1">
                Postage ({formatCurrency(metrics.carrierPostageTotal, currencySymbol)}) + Box &amp; Pack ({formatCurrency(boxPackagingCost, currencySymbol)})
              </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <KpiTile
                label="Shipping P&amp;L / Order"
                value={formatCurrency(metrics.shippingProfitLoss, currencySymbol)}
                subtext={
                  metrics.shippingProfitLoss >= 0
                    ? 'Shipping profit surplus'
                    : 'Seller subsidizes shipping'
                }
                status={metrics.shippingProfitLoss >= 0 ? 'good' : 'warning'}
              />
              <KpiTile
                label="Billable Weight"
                value={`${metrics.billableWeightLbs} lbs`}
                subtext={
                  metrics.isDimWeightHeavier
                    ? `DIM: ${metrics.dimWeightLbs} lbs`
                    : `Actual: ${actualWeightLbs} lbs`
                }
                status="neutral"
              />
              <KpiTile
                label="Net Order Profit"
                value={formatCurrency(metrics.netOrderProfit, currencySymbol)}
                subtext={`${formatPercent(metrics.netMarginPercent)} net margin`}
                status={metrics.netOrderProfit > 0 ? 'good' : 'bad'}
              />
              <KpiTile
                label="Free Shipping Floor"
                value={formatCurrency(metrics.freeShippingBreakEvenBasket, currencySymbol)}
                subtext="Min basket for 0% loss"
                status="neutral"
              />
            </div>

            {/* Free Shipping Guidance Callout */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-amber-700" />
                <span>Free Shipping Strategy Threshold</span>
              </div>
              <p className="leading-relaxed text-amber-800 font-sans">
                At your current {formatPercent(productPrice > 0 ? ((productPrice - productCogs) / productPrice) * 100 : 0)} gross margin, your store needs an average cart value of at least{' '}
                <strong>{formatCurrency(metrics.freeShippingBreakEvenBasket, currencySymbol)}</strong> to offer free shipping without eroding core operating profit.
              </p>
            </div>

            {/* Share / Copy Scenario Button */}
            <button
              onClick={handleShare}
              className="w-full py-3.5 px-4 bg-[#FFC21A] hover:bg-[#FFB300] text-[#111113] text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 active:scale-95 cursor-pointer font-sans"
            >
              <span>{copiedLink ? 'Scenario Link Copied!' : 'Copy Shipping Scenario Link'}</span>
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      }
      analysisTabs={
        <div className="space-y-6 text-left">
          {/* Dimensional Weight Audit Table */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-2 font-sans">
              Dimensional Weight Comparison Matrix
            </h3>
            <p className="text-xs text-slate-600 mb-4 font-sans leading-relaxed">
              Carriers charge whichever is higher: the scale weight or the volume of the box divided by their dimensional divisor factor.
            </p>

            {/* Desktop Table View (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-mono">
                    <th className="py-2.5 px-3">Carrier / Divisor</th>
                    <th className="py-2.5 px-3">Formula</th>
                    <th className="py-2.5 px-3">Calculated Dim Wt</th>
                    <th className="py-2.5 px-3">Billable Weight</th>
                    <th className="py-2.5 px-3">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">Commercial 139 (USPS/FedEx/UPS)</td>
                    <td className="py-2.5 px-3 text-slate-500">{length}×{width}×{height} ÷ 139</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{((length * width * height) / 139).toFixed(2)} lbs</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{Math.max(actualWeightLbs, Number(((length * width * height) / 139).toFixed(2)))} lbs</td>
                    <td className="py-2.5 px-3 text-slate-600">{((length * width * height) / 139) > actualWeightLbs ? 'Dim weight applies' : 'Scale weight applies'}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">Retail 166 (Legacy Standard)</td>
                    <td className="py-2.5 px-3 text-slate-500">{length}×{width}×{height} ÷ 166</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{((length * width * height) / 166).toFixed(2)} lbs</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{Math.max(actualWeightLbs, Number(((length * width * height) / 166).toFixed(2)))} lbs</td>
                    <td className="py-2.5 px-3 text-slate-600">{((length * width * height) / 166) > actualWeightLbs ? 'Dim weight applies' : 'Scale weight applies'}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">International Air 139</td>
                    <td className="py-2.5 px-3 text-slate-500">{length}×{width}×{height} ÷ 139</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{((length * width * height) / 139).toFixed(2)} lbs</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{Math.max(actualWeightLbs, Number(((length * width * height) / 139).toFixed(2)))} lbs</td>
                    <td className="py-2.5 px-3 text-slate-600">Standard air freight tier</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mobile Adaptive Card Stack (< 768px, zero awkward horizontal scroll) */}
            <div className="md:hidden space-y-3 font-mono text-xs">
              {[
                { name: 'Commercial 139 (USPS/FedEx/UPS)', div: 139, note: 'Commercial shipping accounts' },
                { name: 'Retail 166 (Legacy Standard)', div: 166, note: 'Counter retail walk-in rate' },
                { name: 'International Air 139', div: 139, note: 'Cross-border air transport' }
              ].map((tier, idx) => {
                const calcDim = Number(((length * width * height) / tier.div).toFixed(2));
                const billable = Math.max(actualWeightLbs, calcDim);
                const isDim = calcDim > actualWeightLbs;

                return (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs">{tier.name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isDim ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}`}>
                        {isDim ? 'Dim Dominates' : 'Scale Weight'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-200/60">
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Formula</span>
                        <span className="text-slate-700 font-medium">{length}×{width}×{height} ÷ {tier.div}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Calculated Dim Wt</span>
                        <span className="text-slate-900 font-bold">{calcDim} lbs</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Scale Weight</span>
                        <span className="text-slate-700">{actualWeightLbs.toFixed(2)} lbs</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Billable Weight</span>
                        <span className="text-amber-700 font-bold">{billable} lbs</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      }
      recommendedRail={<RecommendedToolsRail currentSlug="shipping-cost-fee-calculator" />}
      guideSection={
        <div className="space-y-4">
          <GuideAccordion
            title="E-Commerce Shipping Cost & Carrier DIM Weight Guide"
            takeaways={SHIPPING_COST_TAKEAWAYS}
            items={[
              {
                id: 'how-dim-weight-works',
                title: 'How does dimensional weight pricing work in 2026?',
                content:
                  'Carriers like USPS, UPS, and FedEx charge based on dimensional weight whenever a parcel’s volume (Length × Width × Height in inches divided by 139) exceeds its actual physical scale weight. This ensures shippers pay fairly for the cargo space occupied in delivery vans and aircraft.',
              },
              {
                id: 'fuel-residential-surcharges',
                title: 'What are fuel and residential delivery surcharges?',
                content:
                  'Residential surcharges are fixed fees (typically $3.50 to $5.50 per parcel) added by private carriers (FedEx, UPS) when delivering to residential addresses instead of commercial loading docks. Fuel surcharges are weekly or monthly floating percentages (typically 10%–16%) applied to the base rate.',
              },
              {
                id: 'free-shipping-strategy',
                title: 'How do I calculate a profitable free shipping threshold?',
                content:
                  'To avoid losing money on free shipping, divide your average total fulfillment cost by your gross margin percentage. For example, if shipping costs $8.00 and your gross margin is 40%, you must set a free shipping threshold of at least $8.00 / 0.40 = $20.00 above your break-even basket size.',
              },
            ]}
          />
        </div>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
