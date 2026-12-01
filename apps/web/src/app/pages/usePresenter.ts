import { useAuth } from '@/app/logic/auth';
import { useCardLayoutSettings } from '@/app/logic/cardLayout';
import { useFavoriteChanges, useFavoriteList } from '@/app/logic/favorites';


export function usePresenter() {
  const cardLayout = useCardLayoutSettings();
  const { session, isPending, login, logout, onFavoriteError } = useAuth();
  const access = { signal: session?.signal, onError: onFavoriteError };
  const { commit, ...list } = useFavoriteList(access);
  const setSaved = useFavoriteChanges({ ...access, commit });

  return {
    cardLayout,
    account: { email: session === null ? null : session?.email, isPending, logout },
    login,
    favorites: { ...list, setSaved },
  };
}
