import { useState } from 'react';

import { mergeFeatureFlags } from '~/api/generated/catalog';
import { runAbortableRequest, useAbortScope } from '~/lib/abortableRequest';
import { useFeatureFlags } from '~/lib/featureFlags';
import { getHttpFailure } from '~/lib/http';
import { useTranslation } from '~/lib/localization';
import type { SessionAccess } from '~/domains/auth/features/session';


export function usePresenter({ signal, onSessionError }: SessionAccess) {
  const { t } = useTranslation();
  const flags = useFeatureFlags();
  const { getSignal } = useAbortScope();
  const [feedback, setFeedback] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  function toggle(name: string) {
    if (isSaving) {
      return;
    }
    setIsSaving(true);
    setFeedback(undefined);
    runAbortableRequest({
      parentSignal: AbortSignal.any([signal, getSignal()]),
      run: (signal) => mergeFeatureFlags({ [name]: !flags[name] }, { signal }),
      onSuccess: () => setFeedback('saved'),
      onError: (error) => {
        if (getHttpFailure(error)?.status === 401) {
          onSessionError(error);

          return;
        }
        setFeedback('failed');
      },
      onSettled: () => setIsSaving(false),
    });
  }

  return {
    controls: Object.entries(flags).map(([name, isChecked]) => ({
      name,
      label: t(`analytics.flags.names.${name}`, { defaultValue: name }),
      isChecked,
      toggle: () => toggle(name),
    })),
    isSaving,
    labels: {
      flags: t('analytics.flags.configuration'),
      loading: t('analytics.flags.loading'),
      feedback: feedback ? t(`analytics.flags.${feedback}`) : '',
    },
  };
}
