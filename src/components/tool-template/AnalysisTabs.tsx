import React, { useState, useEffect } from 'react';
import { RoasInputs, RoasDerivedOutputs, BusinessModelPreset } from '../../stores/roasStore';
import { LedgerTab } from './tabs/LedgerTab';
import { ScenariosTab } from './tabs/ScenariosTab';
import { TargetsTab } from './tabs/TargetsTab';
import { ScaleTab } from './tabs/ScaleTab';
import { ModelsTab } from './tabs/ModelsTab';
import { FileText, Sliders, Target, TrendingUp, Layers } from 'lucide-react';

interface AnalysisTabsProps {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  onUpdateTargetMargin: (margin: number) => void;
  onUpdateMonthlyBudget: (budget: number) => void;
  onSelectModel: (preset: BusinessModelPreset) => void;
  currencySymbol?: string;
}

type TabKey = 'ledger' | 'scenarios' | 'targets' | 'scale' | 'models';

interface TabItem {
  key: TabKey;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export const AnalysisTabs: React.FC<AnalysisTabsProps> = ({
  inputs,
  derived,
  onUpdateTargetMargin,
  onUpdateMonthlyBudget,
  onSelectModel,
  currencySymbol = '$',
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('tab') as TabKey;
      if (['ledger', 'scenarios', 'targets', 'scale', 'models'].includes(param)) {
        return param;
      }
      const saved = localStorage.getItem('swiftkit_roas_active_tab') as TabKey;
      if (['ledger', 'scenarios', 'targets', 'scale', 'models'].includes(saved)) {
        return saved;
      }
    }
    return 'ledger';
  });

  const handleTabChange = (key: TabKey) => {
    setActiveTab(key);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('swiftkit_roas_active_tab', key);
        const url = new URL(window.location.href);
        url.searchParams.set('tab', key);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore
      }
    }
  };

  const tabs: TabItem[] = [
    { key: 'ledger', label: 'Cashflow Ledger', icon: <FileText className="w-3.5 h-3.5" /> },
    { key: 'scenarios', label: 'ROAS Sensitivity', icon: <Sliders className="w-3.5 h-3.5" />, badge: '5 Tiers' },
    { key: 'targets', label: 'Margin Cushion', icon: <Target className="w-3.5 h-3.5" /> },
    { key: 'scale', label: 'Scale Simulator', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { key: 'models', label: '2026 Models', icon: <Layers className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="w-full rounded-[20px] bg-[var(--surface)] border border-[var(--line-strong)] shadow-card overflow-hidden text-left">
      {/* Sticky Tab Navigation Header */}
      <div className="sticky top-0 z-20 bg-[var(--surface)] border-b border-[var(--line)] px-4 sm:px-6 pt-3 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 sm:gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 border-b-2 font-mono text-xs sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#111113] text-[var(--ink)] font-bold'
                    : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
                }`}
              >
                <span className={isActive ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'}>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="hidden sm:inline text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-[var(--surface-2)] text-[var(--ink-3)]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panel Body with Max Height and Smooth Crossfade */}
      <div className="p-4 sm:p-6 max-h-[520px] overflow-y-auto scroll-smooth">
        {activeTab === 'ledger' && (
          <LedgerTab inputs={inputs} derived={derived} currencySymbol={currencySymbol} />
        )}
        {activeTab === 'scenarios' && (
          <ScenariosTab derived={derived} currencySymbol={currencySymbol} />
        )}
        {activeTab === 'targets' && (
          <TargetsTab
            inputs={inputs}
            derived={derived}
            onUpdateTargetMargin={onUpdateTargetMargin}
            currencySymbol={currencySymbol}
          />
        )}
        {activeTab === 'scale' && (
          <ScaleTab
            inputs={inputs}
            derived={derived}
            onUpdateMonthlyBudget={onUpdateMonthlyBudget}
            currencySymbol={currencySymbol}
          />
        )}
        {activeTab === 'models' && (
          <ModelsTab activeModelId={inputs.activeModelPresetId} onSelectModel={onSelectModel} />
        )}
      </div>
    </div>
  );
};
