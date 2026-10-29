import React, { useState, useRef, useEffect } from 'react';
import {
  Bookmark,
  Plus,
  Trash2,
  Download,
  Check,
  X,
  FileSpreadsheet,
  FileJson,
  Layers,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { ScenarioSnapshot, ScenarioSnapshotMetrics } from './useScenarioVault';

export interface ScenarioVaultProps<TInputs = Record<string, any>> {
  toolSlug: string;
  toolName?: string;
  scenarios: ScenarioSnapshot<TInputs>[];
  activeScenarioId: string | null;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  onSaveScenario: (name: string) => void;
  onApplyScenario: (snapshot: ScenarioSnapshot<TInputs>) => void;
  onDeleteScenario: (id: string) => void;
  onClearAll: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
}

const QUICK_SUGGESTIONS = [
  'Current Baseline',
  'Conservative',
  'Aggressive Scale',
  'Black Friday / Peak',
  'Optimized Target',
];

export const ScenarioVault = <TInputs = any>({
  toolSlug,
  toolName = 'Calculator',
  scenarios,
  activeScenarioId,
  isModalOpen,
  setIsModalOpen,
  onSaveScenario,
  onApplyScenario,
  onDeleteScenario,
  onClearAll,
  onExportJson,
  onExportCsv,
}: ScenarioVaultProps<TInputs>): React.ReactElement => {
  const [scenarioNameInput, setScenarioNameInput] = useState<string>('');
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isModalOpen) {
      setScenarioNameInput('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isModalOpen]);

  const handleSaveSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSaveScenario(scenarioNameInput);
  };

  return (
    <div className="w-full pb-2 mb-1 flex flex-col gap-2 font-sans text-left">
      {/* Vault Header Bar */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar py-0.5">
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink-2)]">
            <Bookmark className="w-3.5 h-3.5 text-amber-500" />
            <span>Scenario Vault</span>
          </div>

          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
            {scenarios.length} saved
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-white border border-slate-300 hover:border-slate-400 text-slate-800 shadow-2xs transition-all cursor-pointer hover:bg-slate-50"
            title="Save current inputs as a named scenario snapshot"
          >
            <Plus className="w-3 h-3 text-amber-600" />
            <span>Save Snapshot</span>
          </button>

          {scenarios.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-white border border-slate-300 hover:border-slate-400 text-slate-700 shadow-2xs transition-all cursor-pointer hover:bg-slate-50"
                title="Export all saved scenarios"
              >
                <Download className="w-3 h-3 text-slate-500" />
                <span>Export</span>
              </button>

              {showExportMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl p-1 z-50 text-xs font-mono animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      onExportCsv();
                      setShowExportMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-50 text-slate-800 transition-colors text-left"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onExportJson();
                      setShowExportMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-50 text-slate-800 transition-colors text-left"
                  >
                    <FileJson className="w-3.5 h-3.5 text-blue-600" />
                    <span>Export JSON</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmClear) {
                        onClearAll();
                        setConfirmClear(false);
                        setShowExportMenu(false);
                      } else {
                        setConfirmClear(true);
                      }
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-red-50 text-red-600 transition-colors text-left"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{confirmClear ? 'Confirm Clear All' : 'Clear All'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Scenarios Horizontal Chips Track */}
      {scenarios.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1">
          {scenarios.map((snapshot) => {
            const isActive = activeScenarioId === snapshot.id;
            return (
              <div
                key={snapshot.id}
                className={`group inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium transition-all shrink-0 cursor-pointer border ${
                  isActive
                    ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onApplyScenario(snapshot)}
                  className="flex items-center gap-1.5 focus:outline-none"
                >
                  <span className="font-semibold">{snapshot.name}</span>
                  {snapshot.metricsSummary && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                        isActive
                          ? 'bg-white/10 text-amber-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {snapshot.metricsSummary.primaryKpiValue}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteScenario(snapshot.id);
                  }}
                  className={`p-0.5 rounded-full hover:bg-red-500/20 hover:text-red-600 transition-colors opacity-70 group-hover:opacity-100 ${
                    isActive ? 'text-slate-400 hover:text-white' : 'text-slate-400'
                  }`}
                  title="Delete scenario snapshot"
                  aria-label={`Delete scenario ${snapshot.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Save Scenario Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-scenario-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 text-left text-slate-900 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="save-scenario-title" className="text-sm font-bold text-slate-900 font-sans">
                    Save Scenario Snapshot
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Stored 100% locally in your browser
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="scenario-name-input"
                  className="block text-xs font-mono font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Scenario Name
                </label>
                <input
                  ref={inputRef}
                  id="scenario-name-input"
                  type="text"
                  value={scenarioNameInput}
                  onChange={(e) => setScenarioNameInput(e.target.value)}
                  placeholder="e.g. Q4 Black Friday Scale ($65 AOV)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm font-sans text-slate-900 placeholder-slate-400 outline-none transition-all"
                  maxLength={50}
                />
              </div>

              {/* Quick Suggestion Pills */}
              <div>
                <span className="block text-[11px] font-mono text-slate-500 mb-1.5 font-semibold">
                  Quick Suggestions:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SUGGESTIONS.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setScenarioNameInput(sug)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dialog Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-slate-900 text-amber-300 hover:bg-slate-800 shadow-sm transition-all"
                >
                  Save Snapshot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
