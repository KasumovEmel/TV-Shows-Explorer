import { useEffect } from 'react';

import { useLocation } from 'wouter';

import { getScreen } from './logic/helpers/getScreen';
import { usePageHeading } from './logic/hooks/usePageHeading';
import { useAuth } from '@/app/logic/auth';
import { useCardLayoutSettings } from '@/app/logic/cardLayout';
import { useFavoriteChanges, useFavoriteList } from '@/app/logic/favorites';


export function usePresenter() {
  const cardLayout = useCardLayoutSettings();
  const [path, navigate] = useLocation();
  const { session, isPending, login, logout, onFavoriteError } = useAuth();
  const access = { signal: session?.signal, onError: onFavoriteError };
  const { commit, ...list } = useFavoriteList(access);
  const setSaved = useFavoriteChanges({ ...access, commit });
  const screen = getScreen({ path, isSignedIn: !!session });

  usePageHeading(screen);

  useEffect(() => {
    if (path === '/favorites' && session === null) {
      navigate('/login', { replace: true });
    } else if (path === '/login' && session) {
      navigate('/', { replace: true });
    }
  }, [navigate, path, session]);

  return {
    cardLayout,
    isSearchPage: screen === 'search',
    isLoginPage: screen === 'login',
    isFavoritesPage: screen === 'favorites',
    account: { email: session === null ? null : session?.email, isPending, logout },
    login,
    favorites: { ...list, setSaved },
  };
}
