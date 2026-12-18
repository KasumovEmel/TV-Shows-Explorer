import { useState } from 'react';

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
  const [feedback, setFeedback] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  function toggle(name: string) {
    if (isSaving) {
      return;
    }
    setIsSaving(true);
    setFeedback(undefined);
    runAbortableRequest({
      parentSignal: getSignal(),
      run: (signal) => mergeFeatureFlags({ [name]: !flags[name] }, { signal }),
      onSuccess: () => setFeedback('saved'),
      onError: (error) => {
        const status = getHttpFailure(error)?.status ?? 0;
        setFeedback(saveErrors[status] ?? 'failed');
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
