import type { JSHandle, Locator, Page, Route } from '@playwright/test';

import type { Show } from '~/domains/catalog/types/Show';
import type { NotificationEvent } from '~/features/notifications';


export type ReleaseRequest = () => void;

export interface NotifyParams {
  page: Page;
  events: NotificationEvent[];
}

export interface SeekRemovalParams {
  motions: JSHandle<Animation[]>;
  time: number;
}

export interface PageResponseParams {
  items: Show[];
  url: string;
}

export interface RespondParams {
  route: Route;
  items: Show[];
}

export interface HoldRequestsParams {
  page: Page;
  pattern: RegExp;
}

export interface ExpectRowsParams {
  rows: Locator;
  container: Locator;
}

export interface EmailLogin {
  page: Page;
  email: string;
}
