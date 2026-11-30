import type { SnapshotListener } from '../types';


export function subscribeToFeatureFlags(listener: SnapshotListener) {
  const source = new EventSource('/api/feature-flags/events');
  source.onmessage = (event: MessageEvent<string>) => {
    let snapshot;
    try {
      snapshot = JSON.parse(event.data);
    } catch {
      return;
    }
    if (
      snapshot &&
      typeof snapshot === 'object' &&
      !Array.isArray(snapshot) &&
      Object.values(snapshot).every((value) => typeof value === 'boolean')
    ) {
      listener(snapshot);
    }
  };

  return () => source.close();
}
