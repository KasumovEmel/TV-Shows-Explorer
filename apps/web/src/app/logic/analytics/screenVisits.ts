import { EVENTS, prepareEvent, track } from '@/lib/analytics';
import type { AnalyticsPageLeaveReason, AnalyticsScreen } from '@/lib/analytics';


let currentScreen: AnalyticsScreen | null = null;
let startedAt: number | undefined;

export function isAnalyticsSearchVisible() {
  return currentScreen === 'search';
}

export function visitAnalyticsScreen(screen: AnalyticsScreen | null) {
  if (screen === currentScreen) {
    return;
  }
  leaveAnalyticsScreen('navigation');
  if (!screen) {
    return;
  }
  if (startedAt === undefined) {
    startedAt = performance.now();
    track({ event: EVENTS.appOpened, context: {} });
  }
  currentScreen = screen;
  track({ event: EVENTS.pageViewed, context: { screen } });
}

export function leaveAnalyticsScreen(reason: AnalyticsPageLeaveReason) {
  const screen = currentScreen;
  currentScreen = null;
  if (screen && startedAt !== undefined) {
    const sessionDurationMs = Math.floor(performance.now() - startedAt);
    prepareEvent({
      event: EVENTS.pageLeft,
      context: { screen, reason, sessionDurationMs },
    })({ isKeepalive: reason === 'pagehide' });
  }

  return screen;
}
