import { useAnalyticsLifecycle } from '@/app/logic/analytics';
import { useAuth } from '@/app/logic/auth';
import { useCardLayoutSettings } from '@/app/logic/cardLayout';
import { useFavoriteChanges, useFavoriteList } from '@/app/logic/favorites';
import { useRequestError } from '@/app/notifications';


export function usePresenter() {
  const cardLayout = useCardLayoutSettings();
  const { session, analyticsScope, isPending, login, logout, onSessionError } = useAuth();

  useAnalyticsLifecycle();

  const onAnalyticsError = useRequestError();
  const access = { signal: session?.signal, onError: onSessionError };
  const { commit, ...list } = useFavoriteList(access);
  const setSaved = useFavoriteChanges({ ...access, commit });

  return {
    cardLayout,
    onAnalyticsError,
    analyticsScope,
    access,
    account: { email: session === null ? null : session?.email, isPending, logout },
    login,
    favorites: { ...list, setSaved },
  };
}
