import React, { useState, useEffect } from 'react';
import { RoasDerivedOutputs, RoasInputs } from '../../stores/roasStore';
import { LedgerTab } from './tabs/LedgerTab';
import { ScenariosTab } from './tabs/ScenariosTab';
import { TargetsTab } from './tabs/TargetsTab';
import { ScaleTab } from './tabs/ScaleTab';
import { ModelsTab } from './tabs/ModelsTab';
import { Receipt, BarChart3, Target, TrendingUp, Layers } from 'lucide-react';

export type AnalysisTabId = 'ledger' | 'scenarios' | 'targets' | 'scale' | 'models';

interface AnalysisTabsProps {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  currencySymbol?: string;
  onUpdateTargetMargin?: (margin: number) => void;
  onTargetMarginChange?: (margin: number) => void;
  onUpdateMonthlyBudget?: (budget: number) => void;
  onScaleOrdersChange?: (orders: number) => void;
  onSelectModel?: (presetId: string) => void;
  onSelectModelPreset?: (presetId: string) => void;
}

export const AnalysisTabs: React.FC<AnalysisTabsProps> = ({
  inputs,
  derived,
  currencySymbol = '$',
  onUpdateTargetMargin,
  onTargetMarginChange,
  onUpdateMonthlyBudget,
  onScaleOrdersChange,
  onSelectModel,
  onSelectModelPreset,
}) => {
  const [activeTab, setActiveTab] = useState<AnalysisTabId>('ledger');

  const handleMarginChange = onUpdateTargetMargin || onTargetMarginChange || (() => {});
  const handleBudgetChange = onUpdateMonthlyBudget || onScaleOrdersChange || (() => {});
  const handleModelSelect = onSelectModel || onSelectModelPreset || (() => {});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab') as AnalysisTabId | null;
      if (urlTab && ['ledger', 'scenarios', 'targets', 'scale', 'models'].includes(urlTab)) {
        setActiveTab(urlTab);
      }
    }
  }, []);

  const handleTabChange = (tabId: AnalysisTabId) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tabId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const tabs = [
    { id: 'ledger' as AnalysisTabId, label: 'Ledger Waterfall', icon: <Receipt className="w-3.5 h-3.5" /> },
    { id: 'scenarios' as AnalysisTabId, label: 'Sensitivity Matrix', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'targets' as AnalysisTabId, label: 'Target Cushion', icon: <Target className="w-3.5 h-3.5" /> },
    { id: 'scale' as AnalysisTabId, label: 'Scale Simulator', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'models' as AnalysisTabId, label: 'Fee Schedules', icon: <Layers className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card p-4 sm:p-6 text-left">
      {/* Tab Switcher matching Home Page Segmented Control */}
      <div className="flex items-center gap-1.5 p-1 rounded-[16px] bg-[var(--surface-2)] border border-[var(--line)] mb-5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 min-w-[130px] sm:min-w-0 py-2 px-3 rounded-[12px] font-mono text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 ${
                isActive
                  ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              <span className={isActive ? 'text-[#FFC21A]' : 'text-[var(--ink-3)]'}>
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panes (Max height with internal scroll) */}
      <div className="max-h-[540px] overflow-y-auto pr-1">
        {activeTab === 'ledger' && (
          <LedgerTab inputs={inputs} derived={derived} currencySymbol={currencySymbol} />
        )}
        {activeTab === 'scenarios' && (
          <ScenariosTab derived={derived} currencySymbol={currencySymbol} />
        )}
        {activeTab === 'targets' && (
          <TargetsTab inputs={inputs} derived={derived} currencySymbol={currencySymbol} onUpdateTargetMargin={handleMarginChange} />
        )}
        {activeTab === 'scale' && (
          <ScaleTab inputs={inputs} derived={derived} currencySymbol={currencySymbol} onUpdateMonthlyBudget={handleBudgetChange} />
        )}
        {activeTab === 'models' && (
          <ModelsTab activeModelId={inputs.activeModelPresetId} onSelectModel={handleModelSelect} currencySymbol={currencySymbol} />
        )}
      </div>
    </div>
  );
};
