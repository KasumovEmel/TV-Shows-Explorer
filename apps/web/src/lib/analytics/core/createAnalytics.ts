import type {
  AnalyticsBinding,
  AnalyticsDelivery,
  AnalyticsOptions,
  AnalyticsScope,
  AnalyticsScopeValue,
  PendingDelivery,
  PreparedEvent,
} from './types';


const initialQueueLimit = 20;

export function createAnalytics<TAction, TScope extends AnalyticsScopeValue>({
  send,
}: AnalyticsOptions<TAction, TScope>) {
  let pending: PendingDelivery<TAction>[] = [];
  let activeScope: AnalyticsScope<TScope>;
  let initialScope: AnalyticsScope<TScope>;
  let onError: AnalyticsBinding<TScope>['onError'] | undefined;
  let isDeliveryFailing = false;

  async function deliver(delivery: AnalyticsDelivery<TAction, TScope>) {
    try {
      await send(delivery);
      isDeliveryFailing = false;
    } catch (error) {
      if (!isDeliveryFailing && !delivery.isKeepalive) {
        isDeliveryFailing = true;
        onError?.(error);
      }
    }
  }

  function bind({ scope, onError: reportError }: AnalyticsBinding<TScope>) {
    onError = reportError;
    const previousScope = activeScope;
    activeScope = scope;
    if (scope === undefined || previousScope !== undefined) {
      return;
    }
    initialScope = scope;
    const events = pending;
    pending = [];
    if (scope !== false) {
      for (const event of events) {
        void deliver({ ...event, scope });
      }
    }
  }

  function prepareEvent(action: TAction): PreparedEvent {
    const originalScope = activeScope;
    if (originalScope === false || !globalThis.crypto?.randomUUID) {
      return () => undefined;
    }
    const event = { action, eventId: crypto.randomUUID(), occurredAt: Date.now() };

    return ({ isKeepalive } = {}) => {
      const scope = originalScope === undefined ? initialScope : originalScope;
      if (scope === undefined) {
        pending = [...pending.slice(1 - initialQueueLimit), { ...event, isKeepalive }];
      } else if (scope !== false) {
        void deliver({ ...event, scope, isKeepalive });
      }
    };
  }

  function track(action: TAction) {
    prepareEvent(action)();
  }

  return { bind, prepareEvent, track };
}
