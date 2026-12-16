import type { Show } from '~/domains/catalog/types/Show';


export type NotificationKind = 'error' | 'warning' | 'success' | 'info';

export interface NotificationEvent {
  kind: NotificationKind;
  messageKey?: string;
  show?: Pick<Show, 'id' | 'originalTitle'>;
}

export type Notify = (event: NotificationEvent) => void;
