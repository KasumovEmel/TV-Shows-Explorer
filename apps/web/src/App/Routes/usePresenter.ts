import { useRoute, useSearch } from 'wouter';

import { useRequestError } from '~/features/notifications';
import { useAuth } from '~/features/session';
import { useAnalyticsLifecycle } from '~/features/tracking';
import { useFavorites } from '~/modules/catalog/features/favorites';
import { readTicketReturnPath } from '~/modules/tickets/navigation';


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
