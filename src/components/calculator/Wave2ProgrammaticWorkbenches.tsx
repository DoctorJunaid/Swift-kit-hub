import React, { useState, useMemo } from 'react';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import {
  calculateDropshippingBreakEvenRoas,
  calculateTargetRoasPoasMetrics,
  calculateTikTokUkVatProfit,
  calculateDropshippingMarkupPrice,
  calculateTikTokAverageViews,
  calculateShortsRetentionMetrics,
} from '../../utils/calculatorMath';

// =========================================================================
// 1. ROAS WORKBENCH (Dropshipping BEROAS & Target ROAS / POAS)
// =========================================================================
export const RoasWorkbench: React.FC<{
  preset: Record<string, any>;
  title: string;
  currencySymbol?: string;
  slug: string;
}> = ({ preset, currencySymbol = '$', slug }) => {
  const isTargetRoas = slug.includes('target-roas');

  const [price, setPrice] = useState<number>(preset.productPrice || preset.targetAov || 45.0);
  const [cogs, setCogs] = useState<number>(preset.supplierCogs || preset.cogs || 14.0);
  const [shipping, setShipping] = useState<number>(preset.shippingCost || 6.5);
  const [gatewayPct, setGatewayPct] = useState<number>(preset.gatewayFeePercent || 2.9);
  const [gatewayFixed, setGatewayFixed] = useState<number>(preset.gatewayFixedFee || 0.30);
  const [refundPct, setRefundPct] = useState<number>(preset.refundRatePercent || 5.0);
  const [adCpa, setAdCpa] = useState<number>(preset.currentAdCpa || preset.adSpendPerOrder || 15.0);

  const [targetMarginPct, setTargetMarginPct] = useState<number>(preset.targetNetMarginPct || 20.0);
  const [operatingOpex, setOperatingOpex] = useState<number>(preset.operatingExpensesPerOrder || 7.50);

  const dropRoas = useMemo(() => {
    return calculateDropshippingBreakEvenRoas(price, cogs, shipping, gatewayPct, gatewayFixed, refundPct, adCpa);
  }, [price, cogs, shipping, gatewayPct, gatewayFixed, refundPct, adCpa]);

  const targetRoas = useMemo(() => {
    return calculateTargetRoasPoasMetrics(price, cogs, operatingOpex, targetMarginPct, adCpa);
  }, [price, cogs, operatingOpex, targetMarginPct, adCpa]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {isTargetRoas ? (
          <>
            <KpiTile
              label="Target ROAS Bid Cap"
              value={targetRoas.targetRoasBidCap ? `${targetRoas.targetRoasBidCap}x` : 'N/A'}
              subnote={`Enter ${Math.round((targetRoas.targetRoasBidCap || 0) * 100)}% in Google / Meta`}
              theme="amber"
            />
            <KpiTile
              label="Max Allowable Ad Spend"
              value={`${currencySymbol}${targetRoas.maxAllowableAdSpend.toFixed(2)}`}
              subnote={`Leaves ${targetMarginPct}% net profit`}
              theme="emerald"
            />
            <KpiTile
              label="Break-Even ROAS Floor"
              value={targetRoas.breakEvenRoasFloor ? `${targetRoas.breakEvenRoasFloor}x` : 'N/A'}
              subnote="0% net profit floor"
            />
            <KpiTile
              label="Profit on Ad Spend (POAS)"
              value={targetRoas.realizedPoas ? `${targetRoas.realizedPoas}x` : 'N/A'}
              subnote={targetRoas.realizedPoas && targetRoas.realizedPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
              theme={targetRoas.realizedPoas && targetRoas.realizedPoas >= 1.0 ? 'emerald' : 'rose'}
            />
          </>
        ) : (
          <>
            <KpiTile
              label="Break-Even ROAS (BEROAS)"
              value={dropRoas.breakEvenRoas ? `${dropRoas.breakEvenRoas}x` : 'N/A'}
              subnote="Operational floor multiplier"
              theme="amber"
            />
            <KpiTile
              label="Max Allowable CPA Floor"
              value={`${currencySymbol}${dropRoas.maxCpaFloor.toFixed(2)}`}
              subnote="Cap before order turns negative"
              theme="emerald"
            />
            <KpiTile
              label="Net Profit @ Ad CPA"
              value={`${currencySymbol}${dropRoas.currentNetProfit.toFixed(2)}`}
              subnote={`${dropRoas.currentNetMarginPercent}% net margin`}
              theme={dropRoas.currentNetProfit >= 0 ? 'emerald' : 'rose'}
            />
            <KpiTile
              label="Landed Non-Ad Expenses"
              value={`${currencySymbol}${dropRoas.totalCostBeforeAds.toFixed(2)}`}
              subnote="COGS + Freight + Gateway + Refund"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white p-6 rounded-[24px] border border-stone-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            {isTargetRoas ? 'Target ROAS Order Parameters' : 'Dropshipping Unit Economics'}
          </h3>
          <div className="grid grid-cols-2 gap-3.5">
            <NumberField
              id="roas-price"
              label={isTargetRoas ? 'Target Order AOV' : 'Retail Selling Price'}
              value={price}
              onChange={setPrice}
              prefix={currencySymbol}
              min={0}
            />
            <NumberField
              id="roas-cogs"
              label="Supplier Landed COGS"
              value={cogs}
              onChange={setCogs}
              prefix={currencySymbol}
              min={0}
            />
            {isTargetRoas ? (
              <>
                <NumberField
                  id="roas-opex"
                  label="Logistics & OPEX / Order"
                  value={operatingOpex}
                  onChange={setOperatingOpex}
                  prefix={currencySymbol}
                  min={0}
                />
                <NumberField
                  id="roas-target-margin"
                  label="Required Net Margin (%)"
                  value={targetMarginPct}
                  onChange={setTargetMarginPct}
                  suffix="%"
                  min={1}
                  max={90}
                />
              </>
            ) : (
              <>
                <NumberField
                  id="roas-ship"
                  label="Overseas Packet Shipping"
                  value={shipping}
                  onChange={setShipping}
                  prefix={currencySymbol}
                  min={0}
                />
                <NumberField
                  id="roas-refund"
                  label="Customer Refund Drag (%)"
                  value={refundPct}
                  onChange={setRefundPct}
                  suffix="%"
                  min={0}
                  max={50}
                />
              </>
            )}
            <NumberField
              id="roas-ad-cpa"
              label="Current / Expected Ad CPA"
              value={adCpa}
              onChange={setAdCpa}
              prefix={currencySymbol}
              min={0}
            />
            {!isTargetRoas && (
              <NumberField
                id="roas-gateway-pct"
                label="Gateway Fee (%)"
                value={gatewayPct}
                onChange={setGatewayPct}
                suffix="%"
                min={0}
                max={20}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-stone-50/70 p-6 rounded-[24px] border border-stone-200/80 space-y-3.5">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-200/60 pb-2">
            Contribution Margin & Scale Breakdown
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-stone-200/40">
              <span className="text-stone-600">Gross Checkout Value:</span>
              <span className="font-mono font-bold text-stone-900">{currencySymbol}{price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-stone-200/40">
              <span className="text-stone-600">Inventory Cost of Goods (COGS):</span>
              <span className="font-mono text-rose-700">-{currencySymbol}{cogs.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-stone-200/40">
              <span className="text-stone-600">{isTargetRoas ? 'Logistics & Variable Expenses:' : 'Air Express Freight:'}</span>
              <span className="font-mono text-rose-700">-{currencySymbol}{(isTargetRoas ? operatingOpex : shipping).toFixed(2)}</span>
            </div>
            {!isTargetRoas && (
              <>
                <div className="flex justify-between py-1 border-b border-stone-200/40">
                  <span className="text-stone-600">Payment Processor Fee:</span>
                  <span className="font-mono text-rose-700">-{currencySymbol}{dropRoas.gatewayFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-200/40">
                  <span className="text-stone-600">Refund & Dispute Allowance (5%):</span>
                  <span className="font-mono text-rose-700">-{currencySymbol}{dropRoas.refundLoss.toFixed(2)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between py-1.5 border-t border-stone-200 font-bold text-stone-900">
              <span>Gross Contribution Before Ads:</span>
              <span className="font-mono text-emerald-700">{currencySymbol}{(isTargetRoas ? targetRoas.grossProfitBeforeAds : dropRoas.netContributionBeforeAds).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. UK VAT COMMERCE WORKBENCH
// =========================================================================
export const UkVatCommerceWorkbench: React.FC<{
  preset: Record<string, any>;
  title: string;
  currencySymbol?: string;
}> = ({ preset, currencySymbol = '£' }) => {
  const [retailPrice, setRetailPrice] = useState<number>(preset.retailPriceIncVat || 36.00);
  const [landedCost, setLandedCost] = useState<number>(preset.landedCostExVat || 9.50);
  const [fbtShipping, setFbtShipping] = useState<number>(preset.fbtShippingExVat || 2.50);
  const [isVatRegistered, setIsVatRegistered] = useState<boolean>(preset.isVatRegistered ?? true);
  const [referralFeePct, setReferralFeePct] = useState<number>(preset.referralFeePct || 9.0);
  const [affiliatePct, setAffiliatePct] = useState<number>(preset.affiliateCommissionPct || 10.0);

  const res = useMemo(() => {
    return calculateTikTokUkVatProfit(retailPrice, landedCost, fbtShipping, isVatRegistered, referralFeePct, affiliatePct);
  }, [retailPrice, landedCost, fbtShipping, isVatRegistered, referralFeePct, affiliatePct]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiTile
          label="Net Payout Profit"
          value={`${currencySymbol}${res.netProfit.toFixed(2)}`}
          subnote={`${res.netMarginPercent}% net margin`}
          theme={res.netProfit >= 0 ? 'emerald' : 'rose'}
        />
        <KpiTile
          label="Output VAT Remittance"
          value={`${currencySymbol}${res.outputVat.toFixed(2)}`}
          subnote={isVatRegistered ? 'Standard 20% UK VAT' : 'Exempt (<£90k threshold)'}
          theme="amber"
        />
        <KpiTile
          label="TikTok Platform Take"
          value={`${currencySymbol}${res.totalMarketplaceFees.toFixed(2)}`}
          subnote={`9% Referral + ${affiliatePct}% Affiliate`}
        />
        <KpiTile
          label="Net Revenue Ex VAT"
          value={`${currencySymbol}${res.netRevenueExVat.toFixed(2)}`}
          subnote="Effective retained sales baseline"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white p-6 rounded-[24px] border border-stone-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            UK Order & VAT Configuration
          </h3>
          <div className="grid grid-cols-2 gap-3.5">
            <NumberField
              id="uk-retail"
              label="Retail Checkout Price (Inc VAT)"
              value={retailPrice}
              onChange={setRetailPrice}
              prefix={currencySymbol}
              min={0}
            />
            <NumberField
              id="uk-cogs"
              label="Landed Inventory (Ex VAT)"
              value={landedCost}
              onChange={setLandedCost}
              prefix={currencySymbol}
              min={0}
            />
            <NumberField
              id="uk-fbt"
              label="FBT Domestic Fulfillment"
              value={fbtShipping}
              onChange={setFbtShipping}
              prefix={currencySymbol}
              min={0}
            />
            <NumberField
              id="uk-affiliate"
              label="Creator Affiliate Commission (%)"
              value={affiliatePct}
              onChange={setAffiliatePct}
              suffix="%"
              min={0}
              max={50}
            />
          </div>
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={isVatRegistered}
                onChange={(e) => setIsVatRegistered(e.target.checked)}
                className="rounded border-stone-300 text-stone-900 focus:ring-0"
              />
              <span>Seller is UK VAT Registered (Standard 20% Output VAT Remitted)</span>
            </label>
          </div>
        </div>

        <div className="lg:col-span-6 bg-stone-50/70 p-6 rounded-[24px] border border-stone-200/80 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-200/60 pb-2">
            HMRC & Platform Fee Audit
          </h3>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">Customer Gross Payment:</span>
            <span className="font-mono font-bold text-stone-900">{currencySymbol}{retailPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">20% UK Output VAT:</span>
            <span className="font-mono text-amber-700">-{currencySymbol}{res.outputVat.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">TikTok 9% Referral Commission:</span>
            <span className="font-mono text-rose-700">-{currencySymbol}{res.tiktokReferralFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">Creator Affiliate Cut ({affiliatePct}%):</span>
            <span className="font-mono text-rose-700">-{currencySymbol}{res.tiktokAffiliateFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">Landed COGS & FBT Parcel Delivery:</span>
            <span className="font-mono text-rose-700">-{currencySymbol}{res.totalLandedCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1.5 border-t border-stone-200 font-bold text-stone-900 text-sm">
            <span>Net Take-Home Payout:</span>
            <span className="font-mono text-emerald-700">{currencySymbol}{res.netProfit.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. PRICING & MARKUP WORKBENCH
// =========================================================================
export const PricingMarkupWorkbench: React.FC<{
  preset: Record<string, any>;
  title: string;
  currencySymbol?: string;
}> = ({ preset, currencySymbol = '$' }) => {
  const [cogs, setCogs] = useState<number>(preset.supplierLandedCost || 12.50);
  const [targetMargin, setTargetMargin] = useState<number>(preset.desiredNetMarginPct || 25.0);
  const [expectedCpa, setExpectedCpa] = useState<number>(preset.expectedAdCpa || 18.00);
  const [feePct, setFeePct] = useState<number>(preset.platformFeePct || 2.9);

  const res = useMemo(() => {
    return calculateDropshippingMarkupPrice(cogs, targetMargin, expectedCpa, feePct, 0.30);
  }, [cogs, targetMargin, expectedCpa, feePct]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiTile
          label="Recommended Selling Price"
          value={`${currencySymbol}${res.targetSellingPrice.toFixed(2)}`}
          subnote={`Yields ${targetMargin}% clean net profit`}
          theme="amber"
        />
        <KpiTile
          label="Compare-At Anchor Price"
          value={`${currencySymbol}${res.compareAtAnchorPrice.toFixed(2)}`}
          subnote="37.5% perceived discount anchor"
          theme="emerald"
        />
        <KpiTile
          label="Markup Multiple"
          value={`${res.markupMultiple}x`}
          subnote="Ratio of retail price to landed COGS"
        />
        <KpiTile
          label="Net Profit Dollars"
          value={`${currencySymbol}${res.netProfitDollars.toFixed(2)}`}
          subnote="Retained profit cash per order"
          theme="emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white p-6 rounded-[24px] border border-stone-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            Target Pricing Controls
          </h3>
          <div className="grid grid-cols-2 gap-3.5">
            <NumberField
              id="markup-cogs"
              label="Supplier Landed Cost"
              value={cogs}
              onChange={setCogs}
              prefix={currencySymbol}
              min={0}
            />
            <NumberField
              id="markup-cpa"
              label="Expected Ad CPA"
              value={expectedCpa}
              onChange={setExpectedCpa}
              prefix={currencySymbol}
              min={0}
            />
            <NumberField
              id="markup-target-margin"
              label="Desired Net Profit Margin (%)"
              value={targetMargin}
              onChange={setTargetMargin}
              suffix="%"
              min={1}
              max={80}
            />
            <NumberField
              id="markup-fee-pct"
              label="Platform / Gateway Cut (%)"
              value={feePct}
              onChange={setFeePct}
              suffix="%"
              min={0}
              max={30}
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-stone-50/70 p-6 rounded-[24px] border border-stone-200/80 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-200/60 pb-2">
            Psychological & Break-Even Anchors
          </h3>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">Break-Even Floor Price:</span>
            <span className="font-mono text-rose-700 font-bold">{currencySymbol}{res.breakEvenFloorPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">Supplier COGS Outlay:</span>
            <span className="font-mono text-stone-900">{currencySymbol}{cogs.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-stone-200/40">
            <span className="text-stone-600">Ad Acquisition Budget:</span>
            <span className="font-mono text-stone-900">{currencySymbol}{expectedCpa.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1.5 border-t border-stone-200 font-bold text-stone-900 text-sm">
            <span>Target Price Recommendation:</span>
            <span className="font-mono text-emerald-700">{currencySymbol}{res.targetSellingPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. CREATOR METRICS WORKBENCH (TikTok Average Views & YouTube Shorts Retention)
// =========================================================================
export const CreatorMetricsWorkbench: React.FC<{
  preset: Record<string, any>;
  title: string;
  slug: string;
}> = ({ preset, slug }) => {
  const isShorts = slug.includes('youtube-shorts');

  const [viewsRaw, setViewsRaw] = useState<string>((preset.viewsBatch || [1200, 2500, 1800, 15000, 3100, 2900, 4200]).join(', '));
  const [engagements, setEngagements] = useState<number>(preset.totalEngagements || 1850);

  const [views, setViews] = useState<number>(preset.views || 50000);
  const [stayedPct, setStayedPct] = useState<number>(preset.stayedToWatchPct || 76.5);
  const [apvPct, setApvPct] = useState<number>(preset.avgPercentageViewed || 115.0);
  const [likes, setLikes] = useState<number>(preset.likes || 3200);
  const [comments, setComments] = useState<number>(preset.comments || 240);
  const [shares, setShares] = useState<number>(preset.shares || 480);

  const tiktokRes = useMemo(() => {
    const list = viewsRaw.split(',').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n) && n > 0);
    return calculateTikTokAverageViews(list, engagements);
  }, [viewsRaw, engagements]);

  const shortsRes = useMemo(() => {
    return calculateShortsRetentionMetrics(views, stayedPct, apvPct, likes, comments, shares);
  }, [views, stayedPct, apvPct, likes, comments, shares]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {isShorts ? (
          <>
            <KpiTile
              label="Algorithm Verdict"
              value={shortsRes.algorithmVerdict}
              subnote={`${stayedPct}% stayed in feed`}
              theme={stayedPct >= 72 ? 'emerald' : stayedPct >= 60 ? 'amber' : 'rose'}
            />
            <KpiTile
              label="Composite Score"
              value={`${shortsRes.retentionScore} / 100`}
              subnote="Weighted retention power"
              theme="emerald"
            />
            <KpiTile
              label="Engagements / 1k Views"
              value={`${shortsRes.engagementsPer1kViews}`}
              subnote={`${shortsRes.totalEngagements.toLocaleString()} total interactions`}
            />
            <KpiTile
              label="Loop APV Multiplier"
              value={`${apvPct}%`}
              subnote={apvPct >= 100 ? 'Viral Re-watch Bonus' : 'Standard Watch Length'}
              theme={apvPct >= 100 ? 'emerald' : 'sky'}
            />
          </>
        ) : (
          <>
            <KpiTile
              label="Median Baseline Views"
              value={tiktokRes.medianViews.toLocaleString()}
              subnote="Outlier-resistant typical reach"
              theme="emerald"
            />
            <KpiTile
              label="Mean (Average) Views"
              value={tiktokRes.meanViews.toLocaleString()}
              subnote="Arithmetic batch average"
            />
            <KpiTile
              label="Viral Outlier Multiple"
              value={`${tiktokRes.viralOutlierMultiplier}x`}
              subnote="Ratio of peak post to median"
              theme={tiktokRes.viralOutlierMultiplier >= 4.0 ? 'amber' : 'sky'}
            />
            <KpiTile
              label="Weighted Engagement"
              value={`${tiktokRes.averageEngagementRatePercent}%`}
              subnote="Interactions / total views"
              theme="emerald"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white p-6 rounded-[24px] border border-stone-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            {isShorts ? 'YouTube Shorts Analytics Inputs' : 'TikTok Video Performance Batch'}
          </h3>
          {isShorts ? (
            <div className="grid grid-cols-2 gap-3.5">
              <NumberField id="shorts-views" label="Total Video Views" value={views} onChange={setViews} min={1} />
              <NumberField id="shorts-stayed" label="Stayed to Watch (%)" value={stayedPct} onChange={setStayedPct} suffix="%" min={1} max={100} />
              <NumberField id="shorts-apv" label="Average % Viewed (APV)" value={apvPct} onChange={setApvPct} suffix="%" min={1} max={500} />
              <NumberField id="shorts-likes" label="Total Likes" value={likes} onChange={setLikes} min={0} />
              <NumberField id="shorts-comments" label="Total Comments" value={comments} onChange={setComments} min={0} />
              <NumberField id="shorts-shares" label="Total Shares" value={shares} onChange={setShares} min={0} />
            </div>
          ) : (
            <div className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Recent Video View Counts (Comma-Separated)
                </label>
                <input
                  type="text"
                  value={viewsRaw}
                  onChange={(e) => setViewsRaw(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white font-mono text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  placeholder="1200, 2500, 1800, 15000, 3100"
                />
                <span className="text-[11px] text-stone-500 mt-1 block">
                  Paste the view counts of your last 5 to 15 non-pinned video uploads.
                </span>
              </div>
              <NumberField
                id="tiktok-engagements"
                label="Total Interactions (Likes + Comments + Shares + Saves)"
                value={engagements}
                onChange={setEngagements}
                min={0}
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-stone-50/70 p-6 rounded-[24px] border border-stone-200/80 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-stone-900 border-b border-stone-200/60 pb-2">
            2027 Algorithmic Evaluation
          </h3>
          {isShorts ? (
            <div className="space-y-2">
              <div className="p-3 bg-white rounded-xl border border-stone-200/70">
                <span className="font-bold text-stone-900 block mb-0.5">Feed Gatekeeper Benchmark:</span>
                <span className="text-stone-600">
                  {stayedPct >= 72
                    ? '✓ Exceeds 72% algorithmic gatekeeper. Algorithm will continue distributing to cold interest clusters.'
                    : '⚠ Below 72% threshold. YouTube reduces cold feed impression volume to preserve viewer retention.'}
                </span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-stone-200/70">
                <span className="font-bold text-stone-900 block mb-0.5">Loop Replay Momentum:</span>
                <span className="text-stone-600">
                  {apvPct >= 100
                    ? `✓ Outstanding ${apvPct}% APV demonstrates seamless narrative loop or high replay density.`
                    : `${apvPct}% APV indicates viewers watch most of the Short but rarely trigger automated loops.`}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="p-3 bg-white rounded-xl border border-stone-200/70">
                <span className="font-bold text-stone-900 block mb-0.5">True Baseline Traction:</span>
                <span className="text-stone-600">
                  Expect upcoming video uploads to achieve approximately {tiktokRes.medianViews.toLocaleString()} views before FYP algorithmic testing occurs.
                </span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-stone-200/70">
                <span className="font-bold text-stone-900 block mb-0.5">Outlier Elasticity:</span>
                <span className="text-stone-600">
                  A {tiktokRes.viralOutlierMultiplier}x outlier multiple shows your viral hooks expand audience reach by up to {tiktokRes.viralOutlierMultiplier} times your standard baseline.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
