export type AnalyticsScopeValue = string | object | null;

export type AnalyticsScope<TScope> = TScope | false | undefined;

export interface DeliveryOptions {
  isKeepalive?: boolean;
}

export interface AnalyticsDelivery<TAction, TScope> extends DeliveryOptions {
  action: TAction;
  scope: TScope;
  eventId: string;
  occurredAt: number;
}

export type PendingDelivery<TAction> = Omit<AnalyticsDelivery<TAction, never>, 'scope'>;

export interface AnalyticsOptions<TAction, TScope> {
  send: (delivery: AnalyticsDelivery<TAction, TScope>) => Promise<unknown>;
}

export interface AnalyticsBinding<TScope> {
  scope: AnalyticsScope<TScope>;
  onError: (error: unknown) => void;
}

export type PreparedEvent = (options?: DeliveryOptions) => void;
