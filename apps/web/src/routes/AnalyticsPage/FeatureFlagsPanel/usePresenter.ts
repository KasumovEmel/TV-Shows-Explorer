import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { mergeFeatureFlags } from '~/api/generated/catalog';
import { runAbortableRequest, useAbortScope } from '~/lib/abortableRequest';
import { useFeatureFlags } from '~/lib/featureFlags';
import { getHttpFailure } from '~/lib/http';
import { useTranslation } from '~/lib/localization';


const saveErrors: Partial<Record<number, string>> = { 401: 'unauthorized', 503: 'unavailable' };

export function usePresenter() {
  const { t } = useTranslation();
  const flags = useFeatureFlags();
  const { getSignal } = useAbortScope();
  const [draft, setDraft] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);
  const changes = Object.entries(draft).filter(([name, value]) => flags[name] !== value);
  const controls = Object.entries(flags).map(([name, current]) => ({
    name,
    label: t(`analytics.flags.names.${name}`, { defaultValue: name }),
    isChecked: draft[name] ?? current,
  }));

  function change({ currentTarget }: ChangeEvent<HTMLInputElement>) {
    const { name, checked: isChecked } = currentTarget;
    setDraft((previous) => ({ ...previous, [name]: isChecked }));
    setFeedback(undefined);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || changes.length === 0) {
      return;
    }

    const fields = new FormData(event.currentTarget);
    const username = fields.get('username');
    const password = fields.get('password');
    if (typeof username !== 'string' || typeof password !== 'string') {
      return;
    }
    setIsSaving(true);
    setFeedback(undefined);
    runAbortableRequest({
      parentSignal: getSignal(),
      run: (signal) =>
        mergeFeatureFlags(Object.fromEntries(changes), { signal, auth: { username, password } }),
      onSuccess: () => {
        setDraft({});
        setFeedback('saved');
      },
      onError: (error) => {
        const status = getHttpFailure(error)?.status ?? 0;
        setFeedback(saveErrors[status] ?? 'failed');
      },
      onSettled: () => setIsSaving(false),
    });
  }

  return {
    controls,
    isSaving,
    isSaveDisabled: isSaving || changes.length === 0,
    labels: {
      flags: t('analytics.flags.configuration'),
      loading: t('analytics.flags.loading'),
      credentials: t('analytics.flags.credentials'),
      username: t('analytics.flags.username'),
      password: t('analytics.flags.passwordLabel'),
      save: t(isSaving ? 'analytics.flags.saving' : 'analytics.flags.save'),
      feedback: feedback ? t(`analytics.flags.${feedback}`) : '',
    },
    change,
    submit,
  };
}
