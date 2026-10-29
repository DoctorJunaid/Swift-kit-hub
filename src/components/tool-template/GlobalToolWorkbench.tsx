import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { useRoasStore } from '../../stores/useRoasStore';
import {
  formatCurrencySafe,
  formatPercentSafe,
  formatMultiplierSafe,
  BUSINESS_MODEL_PRESETS,
  RoasInputs,
} from '../../stores/roasStore';
import { ToolPageTemplate } from './ToolPageTemplate';
import { ScenarioVault } from './ScenarioVault';
import { useScenarioVault } from './useScenarioVault';
import { PresetRow } from './PresetRow';
import { NumberField } from './NumberField';
import { ResultHero } from './ResultHero';
import { KpiTile } from './KpiTile';
import { InsightBanner } from './InsightBanner';
import { ResultHud } from './ResultHud';
import { AnalysisTabs } from './AnalysisTabs';
import { RecommendedToolsRail } from './RecommendedToolsRail';
import { GuideAccordion } from './GuideAccordion';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  Copy,
  Check,
  Share2,
  Download,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
} from 'lucide-react';

export interface GlobalToolWorkbenchProps {
  route: RouteDefinition;
  currencySymbol?: string;
  guideTitle: string;
  guideContent: React.ReactNode | ((props: {
    inputs: ReturnType<typeof useRoasStore>['inputs'];
    derived: ReturnType<typeof useRoasStore>['derived'];
    currencySymbol: string;
  }) => React.ReactNode);
}

const ROAS_WORKBENCH_TAKEAWAYS = [
  'Break-even ROAS is an operational floor, never a scaling target. Scaling at 1.0x net margin leaves zero buffer for inventory write-offs.',
  'Gateway fixed fees ($0.30–$0.49) and return drag compound exponentially on low-AOV checkouts, shrinking gross contribution.',
  'True POAS (Profit On Ad Spend) reconciles landed COGS and processing cuts to reveal whether ad spend is cash accretive or dilutive.',
];

export const GlobalToolWorkbench: React.FC<GlobalToolWorkbenchProps> = ({
  route,
  currencySymbol = '$',
  guideTitle,
  guideContent,
}) => {
  const {
    inputs,
    derived,
    setInput,
    setMultipleInputs,
    applyBusinessModel,
    applySampleData,
    resetToDefaults,
  } = useRoasStore();

  // Client-Side Scenario Vault (Snapshots & Multi-Scenario Comparison)
  const vault = useScenarioVault<RoasInputs>({
    toolSlug: route.slug,
    currentInputs: inputs,
    currentMetrics: {
      primaryKpiLabel: 'Break-Even ROAS',
      primaryKpiValue: `${derived.breakEvenRoas !== null ? derived.breakEvenRoas.toFixed(2) : 'N/A'}x`,
      secondaryKpiLabel: 'Kill CPA',
      secondaryKpiValue: formatCurrencySafe(derived.contributionMargin, currencySymbol),
    },
    onApplySnapshot: (snapInputs) => {
      setMultipleInputs(snapInputs);
    },
  });

  const [showOverrides, setShowOverrides] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Copy Executive Brief Handler
  const handleCopyBrief = () => {
    const brief = `📊 ROAS & UNIT ECONOMICS EXECUTIVE BRIEF (${route.targetKeyword || route.shortTitle || 'ROAS Calculator'})
• Retail Selling Price (AOV): ${formatCurrencySafe(derived.effectiveAov, currencySymbol)}
• Landed Product COGS: ${formatCurrencySafe(inputs.cogs, currencySymbol)} | Shipping & Pack: ${formatCurrencySafe(inputs.ship, currencySymbol)}
• Gateway Deductions: ${formatCurrencySafe(derived.feeAmount, currencySymbol)} (${inputs.feePercent}% + ${formatCurrencySafe(inputs.feeFixed, currencySymbol)})
• Actual Media CPA: ${formatCurrencySafe(derived.effectiveCpa, currencySymbol)} ➔ Realized ROAS: ${formatMultiplierSafe(derived.currentRoas)}
• Gross Margin (Pre-Ads): ${formatCurrencySafe(derived.contributionMargin, currencySymbol)} (${formatPercentSafe(derived.effectiveAov > 0 ? (derived.contributionMargin / derived.effectiveAov) * 100 : 0)})
• Break-Even ROAS Floor: ${formatMultiplierSafe(derived.breakEvenRoas)} (Kill-Point CPA: ${formatCurrencySafe(derived.contributionMargin, currencySymbol)})
• Target ROAS (${inputs.targetMarginPercent}% Margin): ${formatMultiplierSafe(derived.targetRoas)} (Target Allowable CPA: ${formatCurrencySafe(derived.targetCpa, currencySymbol)})
• Net Cash Profit/Order: ${formatCurrencySafe(derived.netProfitPerOrder, currencySymbol)} (${formatPercentSafe(derived.netMarginPercent)} Net Margin)
• True POAS: ${formatMultiplierSafe(derived.currentPoas)} (${derived.currentPoas !== null && derived.currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'})
• Stop-Loss Rule: IF 3-Day ROAS < ${formatMultiplierSafe(derived.breakEvenRoas)} AND Spend > ${formatCurrencySafe(derived.contributionMargin, currencySymbol)} THEN PAUSE AD SET
Generated via SwiftKitHub: https://swiftkithub.com${route.path || '/roas-calculator'}`;

    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  // Copy Shareable URL
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('price', inputs.aov.toFixed(2));
      url.searchParams.set('cpa', inputs.cpa.toFixed(2));
      url.searchParams.set('cogs', inputs.cogs.toFixed(2));
      url.searchParams.set('ship_cost', inputs.ship.toFixed(2));
      if (inputs.refundPercent > 0) url.searchParams.set('refund', inputs.refundPercent.toFixed(1));

      window.history.replaceState({}, '', url.toString());
      navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Export CSV Audit Data
  const handleDownloadCsv = () => {
    const csvContent = [
      ['Metric', 'Value'],
      ['Retail Selling Price (AOV)', derived.effectiveAov.toFixed(2)],
      ['Landed Product COGS', inputs.cogs.toFixed(2)],
      ['Shipping & Packaging', inputs.ship.toFixed(2)],
      ['Payment Gateway Fees', derived.feeAmount.toFixed(2)],
      ['Refund Reserve Drag', derived.refundDrag.toFixed(2)],
      ['Contribution Margin (Pre-Ads)', derived.contributionMargin.toFixed(2)],
      ['Target Ad CPA', derived.effectiveCpa.toFixed(2)],
      ['Net Profit Per Order', derived.netProfitPerOrder.toFixed(2)],
      ['Net Margin %', derived.netMarginPercent !== null ? `${derived.netMarginPercent.toFixed(2)}%` : 'N/A'],
      ['Break-Even ROAS Floor', derived.breakEvenRoas !== null ? `${derived.breakEvenRoas.toFixed(2)}x` : 'N/A'],
      ['Current ROAS', derived.currentRoas !== null ? `${derived.currentRoas.toFixed(2)}x` : 'N/A'],
      ['True POAS', derived.currentPoas !== null ? `${derived.currentPoas.toFixed(2)}x` : 'N/A'],
      ['Target CPA (Buffer)', derived.targetCpa !== null ? derived.targetCpa.toFixed(2) : 'N/A'],
      ['Target ROAS', derived.targetRoas !== null ? `${derived.targetRoas.toFixed(2)}x` : 'N/A'],
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${route.slug || 'unit_economics'}_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeModel = BUSINESS_MODEL_PRESETS.find((p) => p.id === inputs.activeModelPresetId) || BUSINESS_MODEL_PRESETS[0];

  // 1. Inputs Panel Card
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            1 · ORDER ECONOMICS &amp; AD SPEND
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-3)] font-semibold uppercase tracking-wider">
            {inputs.mode === 'unit-order' ? 'Single Order Unit Mode' : 'Campaign Totals Mode'}
          </span>
        </div>

        {/* 2-Column Field Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {inputs.mode === 'unit-order' ? (
            <>
              <NumberField
                id={`${route.slug}-aov`}
                label="Retail Selling Price (AOV)"
                value={inputs.aov}
                onChange={(val) => setInput('aov', val)}
                prefix={currencySymbol}
                step={1}
                min={0}
                helpText="Gross customer checkout price"
              />
              <NumberField
                id={`${route.slug}-cpa`}
                label="Target Ad Spend / CPA"
                value={inputs.cpa}
                onChange={(val) => setInput('cpa', val)}
                prefix={currencySymbol}
                step={0.5}
                min={0}
                helpText="Cost per customer acquisition"
              />
            </>
          ) : (
            <>
              <NumberField
                id={`${route.slug}-totalRevenue`}
                label="Total Campaign Revenue"
                value={inputs.totalRevenue}
                onChange={(val) => setInput('totalRevenue', val)}
                prefix={currencySymbol}
                step={100}
                min={0}
                helpText="Gross campaign receipts"
              />
              <NumberField
                id={`${route.slug}-totalAdSpend`}
                label="Total Media Ad Spend"
                value={inputs.totalAdSpend}
                onChange={(val) => setInput('totalAdSpend', val)}
                prefix={currencySymbol}
                step={100}
                min={0}
                helpText="Total paid ad budget spend"
              />
            </>
          )}

          <NumberField
            id={`${route.slug}-cogs`}
            label="Product Sourcing (COGS)"
            value={inputs.cogs}
            onChange={(val) => setInput('cogs', val)}
            prefix={currencySymbol}
            step={1}
            min={0}
            helpText="Unit manufacturing & landed freight"
          />
          <NumberField
            id={`${route.slug}-ship`}
            label="Shipping & Packaging"
            value={inputs.ship}
            onChange={(val) => setInput('ship', val)}
            prefix={currencySymbol}
            step={0.5}
            min={0}
            helpText="Courier freight & box materials"
          />

          <NumberField
            id={`${route.slug}-feePercent`}
            label="Processing Fee (%)"
            value={inputs.feePercent}
            onChange={(val) => setInput('feePercent', val)}
            suffix="%"
            step={0.1}
            min={0}
            max={100}
            helpText="Gateway processing percentage"
          />
          <NumberField
            id={`${route.slug}-feeFixed`}
            label="+ Fixed Fee ($)"
            value={inputs.feeFixed}
            onChange={(val) => setInput('feeFixed', val)}
            prefix={currencySymbol}
            step={0.05}
            min={0}
            helpText="Per-order checkout surcharge"
          />

          <NumberField
            id={`${route.slug}-refundPercent`}
            label="Customer Refund Rate"
            value={inputs.refundPercent}
            onChange={(val) => setInput('refundPercent', val)}
            suffix="%"
            step={0.5}
            min={0}
            max={100}
            helpText="Reserve allowance for returns"
          />
          <NumberField
            id={`${route.slug}-targetMarginPercent`}
            label="Target Profit Margin (%)"
            value={inputs.targetMarginPercent}
            onChange={(val) => setInput('targetMarginPercent', val)}
            suffix="%"
            step={1}
            min={0}
            max={90}
            helpText="Required net profit margin goal"
          />
        </div>

        {/* Campaign Orders count if campaign mode */}
        {inputs.mode === 'total-campaign' && (
          <div className="mt-3">
            <NumberField
              id={`${route.slug}-totalOrders`}
              label="Total Attributed Orders"
              value={inputs.totalOrders}
              onChange={(val) => setInput('totalOrders', val)}
              step={10}
              min={1}
              helpText="Number of customer orders in campaign"
            />
          </div>
        )}

        {/* Inline Overrides Accordion */}
        <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => setShowOverrides(!showOverrides)}
            className="flex items-center justify-between w-full text-xs font-mono font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Custom price &amp; platform fee overrides</span>
            </div>
            {showOverrides ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showOverrides && (
            <div className="grid grid-cols-2 gap-3 mt-3 pt-2 border-t border-[var(--line)] animate-in slide-in-from-top-1 duration-150">
              <NumberField
                id={`${route.slug}-referralPercent`}
                label="Referral Commission"
                value={inputs.referralPercent}
                onChange={(val) => setInput('referralPercent', val)}
                suffix="%"
                step={0.5}
                min={0}
                helpText="Marketplace referral cut (e.g. Amazon 15%)"
              />
              <NumberField
                id={`${route.slug}-customFixedFee`}
                label="Custom Fixed Overhead"
                value={inputs.customFixedFee}
                onChange={(val) => setInput('customFixedFee', val)}
                prefix={currencySymbol}
                step={0.25}
                min={0}
                helpText="Handling, warehouse or pick fee"
              />
            </div>
          )}
        </div>
      </div>

      {/* Preset Status Footer inside input card */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-3)]">
        <span>Active Model: <strong className="text-[var(--ink)]">{activeModel.shortName}</strong></span>
        <button
          type="button"
          onClick={() => applyBusinessModel(inputs.activeModelPresetId)}
          className="text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] underline cursor-pointer"
        >
          Reset to preset
        </button>
      </div>
    </div>
  );

  // 2. Results Panel Card (Signature Vibrant Green/Red/Yellow Hierarchy)
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        {/* Result Hero Headline: Vibrant Green / Red / Yellow Net Profit */}
        <ResultHero derived={derived} currencySymbol={currencySymbol} />

        {/* 4 KPI Tiles Grid (1 row desktop, 2x2 phone/tablet) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
          <KpiTile
            label="Break-Even ROAS"
            value={formatMultiplierSafe(derived.breakEvenRoas)}
            subnote="Survival floor"
            formula="AOV ÷ Contribution Margin"
            tooltipText="Minimum ad return needed to avoid losing money."
          />
          <KpiTile
            label="Current ROAS"
            value={formatMultiplierSafe(derived.currentRoas)}
            subnote={derived.targetRoas ? `Goal: ${formatMultiplierSafe(derived.targetRoas)}` : 'Realized return'}
            formula="AOV ÷ Ad CPA"
            tooltipText="Current revenue generated per dollar of ad spend."
          />
          <KpiTile
            label="Kill-Point CPA"
            value={formatCurrencySafe(derived.contributionMargin, currencySymbol)}
            subnote={derived.targetCpa ? `Goal: ${formatCurrencySafe(derived.targetCpa, currencySymbol)}` : 'Pre-ad margin'}
            formula="Gross Revenue − COGS − Fees − Ship"
            tooltipText="Maximum allowable acquisition cost before operating at a loss."
          />
          <KpiTile
            label="True POAS"
            value={formatMultiplierSafe(derived.currentPoas)}
            subnote={derived.currentPoas !== null && derived.currentPoas >= 1.0 ? 'Cash Accretive' : 'Cash Dilutive'}
            formula="Contribution Margin ÷ Ad CPA"
            tooltipText="Profit On Ad Spend: real cash profit earned per ad dollar."
          />
        </div>

        {/* Insight Banner */}
        <div className="mb-4">
          <InsightBanner derived={derived} currencySymbol={currencySymbol} onCopyBrief={handleCopyBrief} />
        </div>

        {/* Mini Breakdown Summary (4 rows) */}
        <div className="p-3.5 sm:p-4 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Gross contribution (pre-ads):</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrencySafe(derived.contributionMargin, currencySymbol)} ({formatPercentSafe(derived.effectiveAov > 0 ? (derived.contributionMargin / derived.effectiveAov) * 100 : 0)})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Platform take-rate deductions:</span>
            <span className="font-bold text-[var(--ink)]">
              {formatPercentSafe(derived.effectiveTakeRatePercent)} ({formatCurrencySafe(derived.totalPlatformFees, currencySymbol)})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Target CPA ({inputs.targetMarginPercent}% margin):</span>
            <span className="font-bold text-[var(--ink)]">
              {derived.targetCpa !== null ? formatCurrencySafe(derived.targetCpa, currencySymbol) : '—'} (Target ROAS: {formatMultiplierSafe(derived.targetRoas)})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--ink-2)]">
            <span>Break-even floor CPA:</span>
            <span className="font-bold text-[var(--ink)]">
              {formatCurrencySafe(derived.contributionMargin, currencySymbol)}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Actions Row (Brand Yellow Primary matching Home) */}
      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyBrief}
          className="flex-1 min-h-[44px] px-5 rounded-full bg-[#FFC21A] hover:bg-white text-[#14120A] border border-[#E5CE52] font-display font-bold text-xs sm:text-[14px] shadow-xs active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedBrief ? <Check className="w-4 h-4 text-[#14120A]" /> : <Copy className="w-4 h-4 text-[#14120A]" />}
          <span>{copiedBrief ? 'Executive Brief Copied!' : 'Copy Executive Brief'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Share calculation link"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#12B76A]" /> : <Share2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-[44px] px-4 rounded-full bg-[var(--surface-2)] hover:bg-[#111113] hover:text-white text-[var(--ink)] font-mono text-xs font-bold border border-[var(--line)] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          title="Export CSV audit file"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CSV</span>
        </button>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode={inputs.mode}
      onModeChange={(m) => setInput('mode', m)}
      onReset={resetToDefaults}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      stickyHud={<ResultHud derived={derived} currencySymbol={currencySymbol} />}
      scenarioVault={
        <ScenarioVault
          toolSlug={route.slug}
          toolName={route.shortTitle || route.h1}
          scenarios={vault.scenarios}
          activeScenarioId={vault.activeScenarioId}
          isModalOpen={vault.isModalOpen}
          setIsModalOpen={vault.setIsModalOpen}
          onSaveScenario={vault.saveScenario}
          onApplyScenario={vault.applyScenario}
          onDeleteScenario={vault.deleteScenario}
          onClearAll={vault.clearAllScenarios}
          onExportJson={vault.exportScenariosJson}
          onExportCsv={vault.exportScenariosCsv}
        />
      }
      presetRow={
        <PresetRow
          activeModelId={inputs.activeModelPresetId}
          activeSampleId={inputs.activeSampleDataId}
          onSelectModel={applyBusinessModel}
          onSelectSample={applySampleData}
        />
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={
        <AnalysisTabs
          inputs={inputs}
          derived={derived}
          onUpdateTargetMargin={(m) => setInput('targetMarginPercent', m)}
          onUpdateMonthlyBudget={(b) => setInput('monthlyAdSpendBudget', b)}
          onSelectModel={applyBusinessModel}
          currencySymbol={currencySymbol}
        />
      }
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      guideSection={
        <GuideAccordion title={guideTitle} takeaways={ROAS_WORKBENCH_TAKEAWAYS}>
          {typeof guideContent === 'function'
            ? guideContent({ inputs, derived, currencySymbol })
            : guideContent}
        </GuideAccordion>
      }
      relatedSection={
        <BentoSeoSection
          route={route}
          currencySymbol={currencySymbol}
        />
      }
    />
  );
};
