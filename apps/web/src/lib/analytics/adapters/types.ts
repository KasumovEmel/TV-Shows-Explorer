import type { ReactNode } from 'react';

import type { AnalyticsBinding } from '../core/types';
import type { EVENTS } from '../events.types';
import type { TrackAnalyticsEventBody } from '@/api/generated/catalog.schemas';


type WithContext<T> = T extends TrackAnalyticsEventBody
  ? { event: T['type']; context: T['params'] }
  : never;

export type AnalyticsAction = WithContext<TrackAnalyticsEventBody>;

type ContextFor<T extends EVENTS> = Extract<AnalyticsAction, { event: `${T}` }>['context'];

export type AnalyticsScreen = ContextFor<EVENTS.pageViewed>['screen'];

export type AnalyticsPageLeaveReason = ContextFor<EVENTS.pageLeft>['reason'];

export type AnalyticsGenre = ContextFor<EVENTS.genreChanged>['genre'];

export type KnownAnalyticsGenre = Exclude<AnalyticsGenre, 'all' | 'other'>;

export type SearchStartMethod = ContextFor<EVENTS.searchStarted>['method'];

export type AnalyticsField = ContextFor<EVENTS.fieldEdited>['field'];

export type CatalogAnalyticsScope = Pick<TrackAnalyticsEventBody, 'analyticsScope' | 'context'>;

export interface CatalogAnalyticsBinding extends AnalyticsBinding<string | null> {
  email: string | null | undefined;
}

export interface AnalyticsProviderProps extends CatalogAnalyticsBinding {
  children: ReactNode;
}
