import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { NumberField } from '../tool-template/NumberField';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  calculateWhatnotFeeMetrics,
  formatCurrency,
  formatPercent,
} from '../../utils/calculatorMath';
import {
  Tv,
  Gift,
  Flame,
  Award,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Check,
  Share2,
  RotateCcw,
  Sparkles,
  Layers,
} from 'lucide-react';

const WHATNOT_TAKEAWAYS = [
  'Category Commission Rates: Whatnot charges 8.0% on standard collectibles/cards, 5.0% on refurbished tech, and 4.0% on coins and bullion.',
  'High-Value Fee Cap: On sales over $1,500, Whatnot cuts commission from 8% to just 1.0% on the portion exceeding $1,500.',
  'Stream Giveaway Drag: Free giveaways increase stream retention, but seller-paid prize COGS and shipping must be amortized across all completed auctions to determine your true minimum break-even start bid.',
];

interface WhatnotFeeCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface WhatnotPreset {
  id: string;
  name: string;
  category: 'standard' | 'electronics' | 'coins_bullion';
  sellingPrice: number;
  itemCogs: number;
  shippingMode: 'buyer_paid' | 'seller_subsidized';
  sellerShippingCost: number;
  giveawaysCount: number;
  giveawayItemCost: number;
  giveawayShippingCost: number;
  totalLotsSoldInStream: number;
}

const PRESETS: WhatnotPreset[] = [
  {
    id: 'trading-cards',
    name: 'Trading Cards / TCG Stream',
    category: 'standard',
    sellingPrice: 40.00,
    itemCogs: 15.00,
    shippingMode: 'buyer_paid',
    sellerShippingCost: 0,
    giveawaysCount: 3,
    giveawayItemCost: 5.00,
    giveawayShippingCost: 4.00,
    totalLotsSoldInStream: 25,
  },
  {
    id: 'high-value-grail',
    name: 'High-Value Grail Item ($2,500 1% Cap)',
    category: 'standard',
    sellingPrice: 2500.00,
    itemCogs: 1800.00,
    shippingMode: 'buyer_paid',
    sellerShippingCost: 0,
    giveawaysCount: 1,
    giveawayItemCost: 15.00,
    giveawayShippingCost: 5.00,
    totalLotsSoldInStream: 5,
  },
  {
    id: 'coins-bullion',
    name: 'Coins & Bullion Stream (4% Rate)',
    category: 'coins_bullion',
    sellingPrice: 85.00,
    itemCogs: 70.00,
    shippingMode: 'buyer_paid',
    sellerShippingCost: 0,
    giveawaysCount: 2,
    giveawayItemCost: 6.00,
    giveawayShippingCost: 4.00,
    totalLotsSoldInStream: 30,
  },
  {
    id: 'electronics-refurb',
    name: 'Refurbished Tech & Electronics (5%)',
    category: 'electronics',
    sellingPrice: 220.00,
    itemCogs: 140.00,
    shippingMode: 'seller_subsidized',
    sellerShippingCost: 6.50,
    giveawaysCount: 2,
    giveawayItemCost: 10.00,
    giveawayShippingCost: 5.00,
    totalLotsSoldInStream: 15,
  },
];

export const WhatnotFeeCalculatorPage: React.FC<WhatnotFeeCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search);
  }, []);

  const [activePresetId, setActivePresetId] = useState<string>('trading-cards');
  const [category, setCategory] = useState<'standard' | 'electronics' | 'coins_bullion'>(() => {
    const p = initialParams?.get('cat');
    return (p as any) || 'standard';
  });
  const [sellingPrice, setSellingPrice] = useState<number>(() => {
    const p = initialParams?.get('price');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 40) : 40.00;
  });
  const [itemCogs, setItemCogs] = useState<number>(() => {
    const p = initialParams?.get('cogs');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 15) : 15.00;
  });
  const [shippingMode, setShippingMode] = useState<'buyer_paid' | 'seller_subsidized'>(() => {
    const p = initialParams?.get('shipMode');
    return p === 'seller_subsidized' ? 'seller_subsidized' : 'buyer_paid';
  });
  const [sellerShippingCost, setSellerShippingCost] = useState<number>(() => {
    const p = initialParams?.get('shipCost');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 0) : 0;
  });
  const [giveawaysCount, setGiveawaysCount] = useState<number>(() => {
    const p = initialParams?.get('gives');
    return typeof p === 'string' ? Math.max(0, parseInt(p, 10) || 3) : 3;
  });
  const [giveawayItemCost, setGiveawayItemCost] = useState<number>(() => {
    const p = initialParams?.get('giveItem');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 5) : 5.00;
  });
  const [giveawayShippingCost, setGiveawayShippingCost] = useState<number>(() => {
    const p = initialParams?.get('giveShip');
    return typeof p === 'string' ? Math.max(0, parseFloat(p) || 4) : 4.00;
  });
  const [totalLotsSoldInStream, setTotalLotsSoldInStream] = useState<number>(() => {
    const p = initialParams?.get('lots');
    return typeof p === 'string' ? Math.max(1, parseInt(p, 10) || 25) : 25;
  });

  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const showStickyHud = useStickyHudScroll();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('cat', category);
    params.set('price', sellingPrice.toString());
    params.set('cogs', itemCogs.toString());
    params.set('shipMode', shippingMode);
    params.set('shipCost', sellerShippingCost.toString());
    params.set('gives', giveawaysCount.toString());
    params.set('giveItem', giveawayItemCost.toString());
    params.set('giveShip', giveawayShippingCost.toString());
    params.set('lots', totalLotsSoldInStream.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [
    category,
    sellingPrice,
    itemCogs,
    shippingMode,
    sellerShippingCost,
    giveawaysCount,
    giveawayItemCost,
    giveawayShippingCost,
    totalLotsSoldInStream,
  ]);

  const outputs = useMemo(() => {
    return calculateWhatnotFeeMetrics({
      category,
      sellingPrice,
      itemCogs,
      shippingMode,
      sellerShippingCost,
      giveawaysCount,
      giveawayItemCost,
      giveawayShippingCost,
      totalLotsSoldInStream,
    });
  }, [
    category,
    sellingPrice,
    itemCogs,
    shippingMode,
    sellerShippingCost,
    giveawaysCount,
    giveawayItemCost,
    giveawayShippingCost,
    totalLotsSoldInStream,
  ]);

  const handleApplyPreset = (preset: WhatnotPreset) => {
    setActivePresetId(preset.id);
    setCategory(preset.category);
    setSellingPrice(preset.sellingPrice);
    setItemCogs(preset.itemCogs);
    setShippingMode(preset.shippingMode);
    setSellerShippingCost(preset.sellerShippingCost);
    setGiveawaysCount(preset.giveawaysCount);
    setGiveawayItemCost(preset.giveawayItemCost);
    setGiveawayShippingCost(preset.giveawayShippingCost);
    setTotalLotsSoldInStream(preset.totalLotsSoldInStream);
  };

  const handleReset = () => {
    handleApplyPreset(PRESETS[0]);
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const presetRow = (
    <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold whitespace-nowrap mr-1">
        Presets:
      </span>
      {PRESETS.map((p) => {
        const isActive = activePresetId === p.id;
        return (
          <button
            key={p.id}
            onClick={() => handleApplyPreset(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
              isActive
                ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:bg-[var(--surface-3)] hover:text-[var(--ink)] border border-[var(--line)]'
            }`}
          >
            <span>{p.name}</span>
          </button>
        );
      })}
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
        <div>
          <h2 className="text-sm font-bold font-display text-[var(--ink)]">
            Auction Lot &amp; Live Stream Settings
          </h2>
          <p className="text-xs text-[var(--ink-2)]">
            Category commissions, winning bids, shipping and giveaways
          </p>
        </div>
        <button
          onClick={handleReset}
          className="text-xs font-mono text-[var(--ink-3)] hover:text-[var(--ink)] flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Product Category
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'standard', label: 'Standard (8%)', sub: 'Cards / Vintage' },
              { id: 'electronics', label: 'Tech (5%)', sub: 'Electronics' },
              { id: 'coins_bullion', label: 'Coins (4%)', sub: 'Gold / Bullion' },
            ].map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id as any)}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    isSelected
                      ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                      : 'bg-[var(--surface-2)] border-[var(--line)] hover:border-[#6929EC]/40'
                  }`}
                >
                  <div className={`font-bold text-xs ${isSelected ? 'text-[#6929EC]' : 'text-[var(--ink)]'}`}>
                    {cat.label}
                  </div>
                  <div className={`text-[10px] ${isSelected ? 'text-[#6929EC]/80' : 'text-[var(--ink-3)]'}`}>
                    {cat.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <NumberField
          id="sellingPrice"
          label="Auction Winning Bid / Buy It Now"
          helperText="Final hammer price accepted on stream"
          value={sellingPrice}
          onChange={setSellingPrice}
          prefix={currencySymbol}
          step={5}
          min={1}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--line)]">
        <NumberField
          id="itemCogs"
          label="Item Acquisition COGS"
          helperText="What you paid for the product / inventory lot"
          value={itemCogs}
          onChange={setItemCogs}
          prefix={currencySymbol}
          step={2}
          min={0}
        />

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Shipping Model
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setShippingMode('buyer_paid');
                setSellerShippingCost(0);
              }}
              className={`p-2 rounded-lg border text-left transition-all ${
                shippingMode === 'buyer_paid'
                  ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] hover:border-[#6929EC]/40'
              }`}
            >
              <div className={`font-bold text-xs ${shippingMode === 'buyer_paid' ? 'text-[#6929EC]' : 'text-[var(--ink)]'}`}>Buyer Pays</div>
              <div className={`text-[10px] ${shippingMode === 'buyer_paid' ? 'text-[#6929EC]/80' : 'text-[var(--ink-3)]'}`}>$0 seller cost</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setShippingMode('seller_subsidized');
                setSellerShippingCost(4.50);
              }}
              className={`p-2 rounded-lg border text-left transition-all ${
                shippingMode === 'seller_subsidized'
                  ? 'bg-[#F4F0FF] border-[#6929EC] shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--line)] hover:border-[#6929EC]/40'
              }`}
            >
              <div className={`font-bold text-xs ${shippingMode === 'seller_subsidized' ? 'text-[#6929EC]' : 'text-[var(--ink)]'}`}>Seller Free Ship</div>
              <div className={`text-[10px] ${shippingMode === 'seller_subsidized' ? 'text-[#6929EC]/80' : 'text-[var(--ink-3)]'}`}>Subsidized label</div>
            </button>
          </div>
        </div>
      </div>

      {shippingMode === 'seller_subsidized' && (
        <div className="pt-2">
          <NumberField
            id="sellerShippingCost"
            label="Seller Subsidized Shipping Label Cost"
            helperText="Whatnot label postage fee deducted from payout"
            value={sellerShippingCost}
            onChange={setSellerShippingCost}
            prefix={currencySymbol}
            step={0.50}
            min={0}
          />
        </div>
      )}

      {/* Stream Giveaways Burden Panel */}
      <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-3 pt-2">
        <div className="flex items-center gap-1.5 font-bold text-xs text-[var(--ink)]">
          <Gift className="w-4 h-4 text-purple-600" />
          <span>Live Stream Giveaways Drag Allocation</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <NumberField
            id="giveawaysCount"
            label="Giveaways Run"
            helperText="Number of prizes"
            value={giveawaysCount}
            onChange={setGiveawaysCount}
            step={1}
            min={0}
          />
          <NumberField
            id="giveawayItemCost"
            label="Prize COGS"
            helperText="Cost of free item"
            value={giveawayItemCost}
            onChange={setGiveawayItemCost}
            prefix={currencySymbol}
            step={1}
            min={0}
          />
          <NumberField
            id="giveawayShippingCost"
            label="Prize Postage"
            helperText="Seller-paid ship"
            value={giveawayShippingCost}
            onChange={setGiveawayShippingCost}
            prefix={currencySymbol}
            step={0.50}
            min={0}
          />
          <NumberField
            id="totalLotsSoldInStream"
            label="Total Lots Sold"
            helperText="Amortize drag across"
            value={totalLotsSoldInStream}
            onChange={setTotalLotsSoldInStream}
            step={5}
            min={1}
          />
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Hero Profit Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-3)] font-semibold">
              Net Profit Per Item Sold
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-display font-extrabold text-emerald-600 tracking-tight">
                {formatCurrency(outputs.finalNetProfitPerItem, currencySymbol)}
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                {formatPercent(outputs.finalNetMarginPercent)} Net Margin
              </span>
            </div>
            <p className="text-xs text-[var(--ink-2)] mt-1">
              Minimum auction start bid to avoid loss: <strong>{formatCurrency(outputs.breakEvenAuctionStartBid, currencySymbol)}</strong>.
            </p>
          </div>

          <button
            onClick={handleCopyShareUrl}
            className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--line)] hover:bg-[var(--surface-3)] text-[var(--ink-2)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5 text-xs font-mono"
            title="Copy scenario permalink"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--line)]">
          <KpiTile
            label="Whatnot Total Fees"
            value={formatCurrency(outputs.totalWhatnotFees, currencySymbol)}
            subtext={`${outputs.commissionPercent}% + 2.9% & $0.30`}
            theme="neutral"
          />
          <KpiTile
            label="Giveaway Drag / Sale"
            value={formatCurrency(outputs.giveawayCostPerSale, currencySymbol)}
            subtext={`${formatCurrency(outputs.giveawayTotalCost, currencySymbol)} stream total`}
            theme={outputs.giveawayTotalCost > 0 ? 'amber' : 'neutral'}
          />
          <KpiTile
            label="Break-Even Start Bid"
            value={formatCurrency(outputs.breakEvenAuctionStartBid, currencySymbol)}
            subtext="Floor auction bid"
            theme="amber"
          />
          <KpiTile
            label="Net Cash Payout"
            value={formatCurrency(outputs.netPayoutBeforeGiveaways, currencySymbol)}
            subtext="Deposited to balance"
            theme="emerald"
          />
        </div>
      </div>

      {/* Stream Protection & Breakdown */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)] font-mono flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            Live Auction Risk &amp; Fee Breakdown
          </h3>
          {outputs.highValueDiscountApplied && (
            <span className="text-[10px] font-mono font-bold bg-purple-500/10 text-purple-700 px-2 py-0.5 rounded-full border border-purple-500/20">
              1.0% High-Value Cap Applied
            </span>
          )}
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Winning Bid Price:</span>
            <span className="font-mono font-bold text-[var(--ink)]">{formatCurrency(sellingPrice, currencySymbol)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Item Acquisition COGS:</span>
            <span className="font-mono text-rose-600">-{formatCurrency(itemCogs, currencySymbol)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Whatnot Category Commission ({outputs.commissionPercent}%):</span>
            <span className="font-mono text-rose-600">-{formatCurrency(outputs.commissionFee, currencySymbol)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Payment Processing (2.9% + $0.30):</span>
            <span className="font-mono text-rose-600">-{formatCurrency(outputs.paymentProcessingFee, currencySymbol)}</span>
          </div>
          {shippingMode === 'seller_subsidized' && (
            <div className="flex justify-between py-1 border-b border-[var(--line)]">
              <span className="text-[var(--ink-2)]">Seller Shipping Subsidy:</span>
              <span className="font-mono text-rose-600">-{formatCurrency(sellerShippingCost, currencySymbol)}</span>
            </div>
          )}
          <div className="flex justify-between py-1 border-b border-[var(--line)]">
            <span className="text-[var(--ink-2)]">Stream Giveaway Drag Allocated:</span>
            <span className="font-mono text-rose-600">-{formatCurrency(outputs.giveawayCostPerSale, currencySymbol)}</span>
          </div>
          <div className="flex justify-between pt-1 font-bold text-sm text-[var(--ink)]">
            <span>Net Profit Per Lot:</span>
            <span className="font-mono text-emerald-600">{formatCurrency(outputs.finalNetProfitPerItem, currencySymbol)}</span>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-900 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Auction Floor Protection:</strong> Starting this item at $1 on a low-viewer stream risks selling below your{' '}
            <strong>{formatCurrency(outputs.breakEvenAuctionStartBid, currencySymbol)} break-even floor</strong>. Consider setting your sudden-death starting bid at or above this threshold.
          </span>
        </div>
      </div>
    </div>
  );

  const stickyHud = (
    <div
      className={`fixed top-14 left-0 right-0 z-40 bg-[var(--surface)]/95 border-b border-[var(--line)] transition-all duration-200 ${
        showStickyHud ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-[var(--ink)]">Net Profit / Lot:</span>
          <span className="font-mono font-extrabold text-emerald-600 text-sm">
            {formatCurrency(outputs.finalNetProfitPerItem, currencySymbol)}
          </span>
          <span className="text-[11px] text-[var(--ink-2)]">
            ({formatPercent(outputs.finalNetMarginPercent)} margin)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[var(--ink-2)]">
            Break-Even Bid: <strong>{formatCurrency(outputs.breakEvenAuctionStartBid, currencySymbol)}</strong>
          </span>
          <button
            onClick={handleCopyShareUrl}
            className="px-2.5 py-1 rounded bg-[var(--ink)] text-[var(--surface)] font-mono text-[11px] font-bold"
          >
            {copiedLink ? 'Copied!' : 'Share Scenario'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol={currencySymbol}
      badgeText="Whatnot Live Stream Math"
      onReset={handleReset}
      onShare={handleCopyShareUrl}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      stickyHud={stickyHud}
      guideSection={
        <GuideAccordion
          title="Whatnot Live Stream Fee Schedules, Category Rates & Giveaway Economics"
          takeaways={WHATNOT_TAKEAWAYS}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
