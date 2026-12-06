import type { AnalyticsStore } from '../../AnalyticsStore';
import type { ConfirmedAnalyticsRecorder } from '../../types';


export function createConfirmedAnalyticsRecorder(
  analytics: AnalyticsStore,
): ConfirmedAnalyticsRecorder {
  return (input) => {
    try {
      analytics.recordConfirmed(input);
    } catch {
      console.warn('Could not write a confirmed analytics event');
    }
  };
}
