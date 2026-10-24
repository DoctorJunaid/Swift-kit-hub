// src/stores/useRoasStore.ts
import { useSyncExternalStore } from 'react';
import { roasStore, RoasInputs, RoasDerivedOutputs } from './roasStore';

export function useRoasStore(): {
  inputs: RoasInputs;
  derived: RoasDerivedOutputs;
  setInput: <K extends keyof RoasInputs>(key: K, value: RoasInputs[K]) => void;
  setMultipleInputs: (partial: Partial<RoasInputs>) => void;
  applyBusinessModel: (presetId: string) => void;
  applySampleData: (sampleId: string) => void;
  resetToDefaults: () => void;
} {
  const inputs = useSyncExternalStore(
    (cb) => roasStore.subscribe(cb),
    () => roasStore.getState(),
    () => roasStore.getState()
  );

  const derived = useSyncExternalStore(
    (cb) => roasStore.subscribe(cb),
    () => roasStore.getDerived(),
    () => roasStore.getDerived()
  );

  return {
    inputs,
    derived,
    setInput: (key, value) => roasStore.setInput(key, value),
    setMultipleInputs: (partial) => roasStore.setMultipleInputs(partial),
    applyBusinessModel: (presetId) => roasStore.applyBusinessModel(presetId),
    applySampleData: (sampleId) => roasStore.applySampleData(sampleId),
    resetToDefaults: () => roasStore.resetToDefaults(),
  };
}
