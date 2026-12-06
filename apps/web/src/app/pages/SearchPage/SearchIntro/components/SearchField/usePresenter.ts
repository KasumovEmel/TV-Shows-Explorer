import type { ChangeEvent, SubmitEvent } from 'react';

import { useTrackFieldEdit } from '@/app/logic/analytics';
import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { useTranslation } from '@/lib/localization';
import type { SearchFieldProps } from './types';


export function usePresenter({ value, onChange, onSubmit, inputRef }: SearchFieldProps) {
  const { t } = useTranslation();
  const { track } = useTrackAnalytics();
  const { recordEdit, resetEdit } = useTrackFieldEdit('search');

  function recordClear() {
    track({ event: EVENTS.searchCleared, context: {} });
    resetEdit();
  }

  function clear() {
    if (value) {
      recordClear();
      onChange('');
    }
    inputRef.current?.focus();
  }

  function change(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    if (value !== next) {
      recordEdit();
      if (value && !next.trim()) {
        recordClear();
      }
    }
    onChange(next);
  }

  return {
    value,
    change,
    resetEdit,
    submit: (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSubmit();
    },
    clear,
    inputRef,
    label: t('search.label'),
    placeholder: t('search.placeholder'),
    clearLabel: t('search.clear'),
  };
}
