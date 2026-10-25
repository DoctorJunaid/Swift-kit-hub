import { useSyncExternalStore } from 'react';
import { openGraphStore, OpenGraphInputs } from './openGraphStore';

export function useOpenGraphStore() {
  const inputs = useSyncExternalStore(
    (cb) => openGraphStore.subscribe(cb),
    () => openGraphStore.getState().inputs,
    () => openGraphStore.getState().inputs
  );

  return {
    inputs,
    setInput: (key: keyof OpenGraphInputs, value: string) => openGraphStore.getState().setInput(key, value),
    resetToDefaults: () => openGraphStore.getState().resetToDefaults(),
  };
}
