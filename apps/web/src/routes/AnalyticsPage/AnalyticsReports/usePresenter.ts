import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { useReportFields } from './logic/hooks/useReportFields';
import { useSavedReports } from './logic/hooks/useSavedReports';
import { isReportQuery } from './logic/tasks/isReportQuery';
import { presets, reportDefaults } from './reportOptions';
import { useTranslation } from '~/lib/localization';
import type { AnalyticsReportsProps } from './types';
import type { GetAnalyticsReportParams } from '~/api/generated/catalog.schemas';


export function usePresenter({ email }: AnalyticsReportsProps) {
  const { t } = useTranslation();
  const saved = useSavedReports(email);
  const [query, setQuery] = useState<GetAnalyticsReportParams>(reportDefaults);
  const [preview, setPreview] = useState<GetAnalyticsReportParams>(reportDefaults);
  const isCustom = query.period === 'custom';
  const isValid = isReportQuery(query);
  const { fields, today, custom } = useReportFields({ query, update });

  function update(change: Partial<GetAnalyticsReportParams>) {
    setQuery((previous) => ({ ...previous, ...change }));
    saved.resetStatus();
  }

  function build(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isValid) {
      setPreview({ ...query });
    }
  }

  function save() {
    if (isValid) {
      saved.save(query);
    }
  }

  function openSaved(event: ChangeEvent<HTMLSelectElement>) {
    const report = saved.open(event.currentTarget.value);
    if (report) {
      setQuery(report);
      setPreview({ ...report });
    }
  }

  function openPreset(report: GetAnalyticsReportParams) {
    saved.open('');
    setQuery(report);
    setPreview({ ...report });
    document.getElementById('report-builder')?.focus();
  }

  return {
    presets: presets.map((query) => ({ query, edit: () => openPreset(query) })),
    preview,
    fields,
    today,
    custom,
    savedReports: {
      selection: saved.selection,
      options: saved.reports.map(({ name }) => name),
      open: openSaved,
      name: saved.name,
      rename: (event: ChangeEvent<HTMLInputElement>) => saved.rename(event.currentTarget.value),
    },
    isBuildDisabled: !isValid,
    isSaveDisabled: !isValid || !saved.name.trim(),
    save,
    build,
    labels: {
      ready: t('analytics.reports.ready'),
      coverage: t('analytics.reports.coverage'),
      builder: t('analytics.reports.builder'),
      saved: t('analytics.reports.saved'),
      pick: t('analytics.reports.pick'),
      name: t('analytics.reports.fields.name'),
      build: t('analytics.reports.build'),
      save: t('analytics.reports.save'),
      savedLocally: t('analytics.reports.savedLocally'),
      dates: !isValid && isCustom ? t('analytics.reports.invalidDates') : null,
      memory: saved.isFailed ? t('analytics.reports.saveError') : null,
      status: saved.isSaved ? t('analytics.reports.saveSuccess') : '',
    },
  };
}
