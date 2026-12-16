import { useLocation } from 'wouter';

import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import { useTranslation } from '~/lib/localization';


export function usePresenter() {
  const { t } = useTranslation();
  const [path] = useLocation();
  const { track } = useTrackAnalytics();

  return {
    path,
    skipToContent: t('skipToContent'),
    login: t('auth.login'),
    tickets: t('tickets.nav'),
    adminConsole: t('analytics.adminConsole'),
    onHomeClick: () => track({ event: EVENTS.homeClicked, context: {} }),
  };
}
