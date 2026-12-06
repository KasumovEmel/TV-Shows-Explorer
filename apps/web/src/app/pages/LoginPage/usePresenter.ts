import type { FormEvent } from 'react';

import { useTrackFieldEdit } from '@/app/logic/analytics';
import { useTranslation } from '@/lib/localization';
import type { LoginPageProps } from './types';


export function usePresenter({ login }: LoginPageProps) {
  const { t } = useTranslation();
  const { recordEdit, resetEdit } = useTrackFieldEdit('email');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    if (typeof email === 'string') {
      login(email);
    }
  }

  return {
    submit,
    recordEdit,
    resetEdit,
    title: t('auth.title'),
    emailLabel: t('auth.email'),
    buttonLabel: t('auth.login'),
  };
}
