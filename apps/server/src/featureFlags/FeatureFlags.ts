import type { FlagListener, FlagSnapshot } from './types';


export class FeatureFlags {
  private values: FlagSnapshot;
  private readonly listeners = new Set<FlagListener>();

  constructor(
    defaults: FlagSnapshot = { isShowCardV2Enabled: false, isTicketPurchaseEnabled: false },
  ) {
    this.values = Object.freeze({ ...defaults });
  }

  isEnabled(name: string) {
    return this.values[name] === true;
  }

  subscribe(listener: FlagListener) {
    this.listeners.add(listener);
    listener(this.values);

    return () => {
      this.listeners.delete(listener);
    };
  }

  merge(changes: FlagSnapshot) {
    const isChanged = Object.entries(changes).some(
      ([key, isEnabled]) => this.values[key] !== isEnabled,
    );
    if (isChanged) {
      this.values = Object.freeze({ ...this.values, ...changes });
      for (const listener of this.listeners) {
        listener(this.values);
      }
    }

    return this.values;
  }
}
