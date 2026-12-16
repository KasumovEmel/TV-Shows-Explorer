import type { ChangeEvent } from 'react';

import type { TFunction } from 'i18next';

import type { GetAnalyticsReportParams } from '~/api/generated/catalog.schemas';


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
