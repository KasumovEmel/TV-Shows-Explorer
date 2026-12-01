import { Redirect, Route, Switch } from 'wouter';

import { FavoritesPage } from './FavoritesPage';
import { LoginPage } from './LoginPage';
import { PageLayout } from './PageLayout';
import { SearchPage } from './SearchPage';
import { usePresenter } from './usePresenter';
import { CardLayoutContext } from '@/app/logic/cardLayout';
import type { PagesProps } from './types';


export function Pages({ children, isRestored }: PagesProps) {
  const { favorites, account, login, cardLayout } = usePresenter();
  const search = <SearchPage isRestored={isRestored} favorites={favorites} account={account} />;

  return (
    <CardLayoutContext.Provider value={cardLayout}>
      {children}
      <Switch>
        <Route path="/login">
          <PageLayout screen={account.email ? null : 'login'} search={search}>
            {account.email ? (
              <Redirect to="/" replace />
            ) : (
              <LoginPage account={account} login={login} />
            )}
          </PageLayout>
        </Route>
        <Route path="/favorites">
          <PageLayout screen={account.email ? 'favorites' : null} search={search}>
            {account.email && <FavoritesPage favorites={favorites} account={account} />}
            {account.email === null && <Redirect to="/login" replace />}
          </PageLayout>
        </Route>
        <Route>
          <PageLayout screen="search" search={search} />
        </Route>
      </Switch>
    </CardLayoutContext.Provider>
  );
}
