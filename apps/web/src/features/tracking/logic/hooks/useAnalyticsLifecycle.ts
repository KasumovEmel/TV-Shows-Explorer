import { useEffect } from 'react';

import { leaveAnalyticsScreen, visitAnalyticsScreen } from '../../screenVisits';
import type { AnalyticsScreen } from '~/lib/analytics';


export function useAnalyticsLifecycle() {
  useEffect(() => {
    let restoredScreen: AnalyticsScreen | null = null;

    function onPageHide() {
      restoredScreen = leaveAnalyticsScreen('pagehide');
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        visitAnalyticsScreen(restoredScreen);
        restoredScreen = null;
      }
    }

    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);

    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);
}
