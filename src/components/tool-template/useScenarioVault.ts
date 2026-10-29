import { useState, useEffect, useCallback } from 'react';

export interface ScenarioSnapshotMetrics {
  primaryKpiLabel: string;
  primaryKpiValue: string;
  secondaryKpiLabel?: string;
  secondaryKpiValue?: string;
}

export interface ScenarioSnapshot<TInputs = Record<string, any>> {
  id: string;
  name: string;
  createdAt: number;
  toolSlug: string;
  inputs: TInputs;
  metricsSummary?: ScenarioSnapshotMetrics;
}

export interface UseScenarioVaultOptions<TInputs = Record<string, any>> {
  toolSlug: string;
  currentInputs: TInputs;
  currentMetrics?: ScenarioSnapshotMetrics;
  onApplySnapshot: (inputs: TInputs) => void;
  maxScenarios?: number;
}

const STORAGE_PREFIX = 'swiftkit_scenarios_';

export function useScenarioVault<TInputs = Record<string, any>>({
  toolSlug,
  currentInputs,
  currentMetrics,
  onApplySnapshot,
  maxScenarios = 12,
}: UseScenarioVaultOptions<TInputs>) {
  const [scenarios, setScenarios] = useState<ScenarioSnapshot<TInputs>[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const storageKey = `${STORAGE_PREFIX}${toolSlug}`;

  // Hydrate scenarios from localStorage on mount or tool change
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setScenarios(parsed);
        }
      } else {
        setScenarios([]);
      }
    } catch (err) {
      console.warn(`[ScenarioVault] Failed to load saved scenarios for ${toolSlug}:`, err);
      setScenarios([]);
    }
    setActiveScenarioId(null);
  }, [storageKey, toolSlug]);

  // Persist scenarios
  const persistScenarios = useCallback(
    (newScenarios: ScenarioSnapshot<TInputs>[]) => {
      setScenarios(newScenarios);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(newScenarios));
        } catch (err) {
          console.warn(`[ScenarioVault] Failed to persist scenarios for ${toolSlug}:`, err);
        }
      }
    },
    [storageKey, toolSlug]
  );

  // Save current state as new snapshot
  const saveScenario = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      const finalName = trimmed || `Scenario ${scenarios.length + 1}`;
      const newSnapshot: ScenarioSnapshot<TInputs> = {
        id: `sc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: finalName,
        createdAt: Date.now(),
        toolSlug,
        inputs: JSON.parse(JSON.stringify(currentInputs)),
        metricsSummary: currentMetrics ? { ...currentMetrics } : undefined,
      };

      const updated = [newSnapshot, ...scenarios].slice(0, maxScenarios);
      persistScenarios(updated);
      setActiveScenarioId(newSnapshot.id);
      setIsModalOpen(false);
      return newSnapshot;
    },
    [scenarios, toolSlug, currentInputs, currentMetrics, maxScenarios, persistScenarios]
  );

  // Apply a saved snapshot
  const applyScenario = useCallback(
    (snapshot: ScenarioSnapshot<TInputs>) => {
      setActiveScenarioId(snapshot.id);
      onApplySnapshot(JSON.parse(JSON.stringify(snapshot.inputs)));
    },
    [onApplySnapshot]
  );

  // Delete a scenario
  const deleteScenario = useCallback(
    (id: string) => {
      const filtered = scenarios.filter((s) => s.id !== id);
      persistScenarios(filtered);
      if (activeScenarioId === id) {
        setActiveScenarioId(null);
      }
    },
    [scenarios, activeScenarioId, persistScenarios]
  );

  // Clear all scenarios for this tool
  const clearAllScenarios = useCallback(() => {
    persistScenarios([]);
    setActiveScenarioId(null);
  }, [persistScenarios]);

  // Export as JSON file
  const exportScenariosJson = useCallback(() => {
    if (scenarios.length === 0) return;
    const blob = new Blob([JSON.stringify(scenarios, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiftkit-${toolSlug}-scenarios.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [scenarios, toolSlug]);

  // Export as CSV file
  const exportScenariosCsv = useCallback(() => {
    if (scenarios.length === 0) return;

    // Collect all unique input keys
    const inputKeys = Array.from(
      new Set(scenarios.flatMap((s) => Object.keys(s.inputs as Record<string, any>)))
    );

    const headers = [
      'Scenario Name',
      'Created Date',
      'Primary KPI',
      'Value',
      ...inputKeys,
    ];

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = scenarios.map((s) => {
      const inputsObj = s.inputs as Record<string, any>;
      return [
        escapeCsv(s.name),
        escapeCsv(new Date(s.createdAt).toISOString().split('T')[0]),
        escapeCsv(s.metricsSummary?.primaryKpiLabel || 'N/A'),
        escapeCsv(s.metricsSummary?.primaryKpiValue || 'N/A'),
        ...inputKeys.map((k) => escapeCsv(inputsObj[k])),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swiftkit-${toolSlug}-scenarios.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [scenarios, toolSlug]);

  return {
    scenarios,
    activeScenarioId,
    isModalOpen,
    setIsModalOpen,
    saveScenario,
    applyScenario,
    deleteScenario,
    clearAllScenarios,
    exportScenariosJson,
    exportScenariosCsv,
  };
}
