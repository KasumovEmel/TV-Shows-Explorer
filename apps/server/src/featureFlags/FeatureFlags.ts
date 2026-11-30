import type { FlagListener, FlagSnapshot } from './types';


export class FeatureFlags {
  private values: FlagSnapshot;
  private readonly listeners = new Set<FlagListener>();

  constructor(defaults: FlagSnapshot = { isShowCardV2Enabled: false }) {
    this.values = Object.freeze({ ...defaults });
  }

  subscribe(listener: FlagListener) {
    this.listeners.add(listener);
    listener(this.values);

    return () => {
      this.listeners.delete(listener);
    };
  }

  merge(changes: FlagSnapshot) {
    const hasChanges = Object.entries(changes).some(([key, value]) => this.values[key] !== value);
    if (hasChanges) {
      this.values = Object.freeze({ ...this.values, ...changes });
      for (const listener of this.listeners) {
        listener(this.values);
      }
    }

    return this.values;
  }
}
