import { useRoute, useSearch } from 'wouter';

import { useAuth } from '~/domains/auth/features/session';
import { useFavorites } from '~/domains/catalog/features/favorites';
import { readTicketReturnPath } from '~/domains/tickets/navigation';
import { useRequestError } from '~/features/notifications';
import { useAnalyticsLifecycle } from '~/features/tracking';


export function usePresenter() {
  const [isFavoritesPage] = useRoute('/favorites');
  const loginDestination = readTicketReturnPath(useSearch());
  const { session, analyticsScope, isPending, login, logout, onSessionError } =
    useAuth(loginDestination);

  useAnalyticsLifecycle();

  const onAnalyticsError = useRequestError();
  const access = { signal: session?.signal, onError: onSessionError };
  const { items, count, isLoading, isFailed, refresh, setSaved } = useFavorites({
    ...access,
    isInitialCountNeeded: !isFavoritesPage,
  });

  return {
    onAnalyticsError,
    analyticsScope,
    access,
    account: { email: session === null ? null : session?.email, isPending, logout },
    login,
    loginDestination,
    favorites: { items, count, isLoading, isFailed, refresh, setSaved },
  };
}
