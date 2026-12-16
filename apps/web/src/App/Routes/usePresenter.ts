import { useRoute } from 'wouter';

import { useAuth } from '~/domains/auth/features/session';
import { useFavorites } from '~/domains/catalog/features/favorites';
import { useRequestError } from '~/features/notifications';
import { useAnalyticsLifecycle } from '~/features/tracking';


export function usePresenter() {
  const [isFavoritesPage] = useRoute('/favorites');
  const { session, analyticsScope, isPending, login, logout, onSessionError } = useAuth();

  useAnalyticsLifecycle();

  const onAnalyticsError = useRequestError();
  const access = { signal: session?.signal, onError: onSessionError };
  const favorites = useFavorites({ ...access, isInitialCountNeeded: !isFavoritesPage });

  return {
    onAnalyticsError,
    analyticsScope,
    access,
    account: { email: session === null ? null : session?.email, isPending, logout },
    login,
    favorites,
  };
}
