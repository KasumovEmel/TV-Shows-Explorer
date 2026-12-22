export type NotificationKind = 'error' | 'warning' | 'success' | 'info';

export interface NotificationEvent {
  kind: NotificationKind;
  messageKey?: string;
  show?: { id: string; originalTitle: string };
}

export type Notify = (event: NotificationEvent) => void;
