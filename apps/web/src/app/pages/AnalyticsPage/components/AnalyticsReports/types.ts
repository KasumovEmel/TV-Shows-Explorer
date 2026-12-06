import type { ChangeEvent } from 'react';

import type { TFunction } from 'i18next';

import type { AnalyticsAccess } from '../../types';
import type {
  GetAnalyticsReport200,
  GetAnalyticsReportParams,
} from '@/api/generated/catalog.schemas';


export interface AnalyticsReportsProps extends AnalyticsAccess {
  email: string;
}

export interface SavedReport {
  name: string;
  query: GetAnalyticsReportParams;
}

export interface SavedReportInput extends SavedReport {
  email: string;
}

export interface ReportQueryOptions extends AnalyticsAccess {
  query?: GetAnalyticsReportParams;
}

export interface LoadReportOptions {
  query: GetAnalyticsReportParams;
  signal: AbortSignal;
}

export interface ReportResponse {
  query: GetAnalyticsReportParams;
  data?: GetAnalyticsReport200;
  isFailed?: boolean;
}

export interface ReportFieldsOptions {
  query: GetAnalyticsReportParams;
  update: (change: Partial<GetAnalyticsReportParams>) => void;
}

export interface ReportDetailLabel {
  metric: GetAnalyticsReportParams['metric'];
  detail: string;
  t: TFunction;
}

export interface ReportGroupLabel {
  metric: GetAnalyticsReportParams['metric'];
  groupBy: GetAnalyticsReportParams['groupBy'];
  t: TFunction;
}

export interface ReportSelectOptions<T extends string> {
  id: string;
  label: string;
  values: readonly T[];
  value: string;
  describe: (value: T) => string;
  select: (value: T) => void;
}

export interface ReportSelectField {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}
