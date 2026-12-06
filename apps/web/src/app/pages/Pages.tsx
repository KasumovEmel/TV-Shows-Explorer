import { Redirect, Route, Switch } from 'wouter';

import { AnalyticsPage } from './AnalyticsPage';
import { FavoritesPage } from './FavoritesPage';
import { LoginPage } from './LoginPage';
import { PageLayout } from './PageLayout';
import { SearchPage } from './SearchPage';
import { usePresenter } from './usePresenter';
import { CardLayoutContext } from '@/app/logic/cardLayout';
import { AnalyticsProvider } from '@/lib/analytics';
import type { PagesProps } from './types';


export function Pages({ children, isRestored }: PagesProps) {
  const { favorites, account, login, cardLayout, onAnalyticsError, analyticsScope, access } =
    usePresenter();
  const search = <SearchPage isRestored={isRestored} favorites={favorites} account={account} />;

  return (
    <AnalyticsProvider scope={analyticsScope} email={account.email} onError={onAnalyticsError}>
      <CardLayoutContext.Provider value={cardLayout}>
        {children}
        <Switch>
          <Route path="/login">
            <PageLayout screen={account.email === null ? 'login' : null} search={search}>
              {account.email && <Redirect to="/" replace />}
              {account.email === null && <LoginPage account={account} login={login} />}
            </PageLayout>
          </Route>
          <Route path="/favorites">
            <PageLayout screen={account.email ? 'favorites' : null} search={search}>
              {account.email && <FavoritesPage favorites={favorites} account={account} />}
              {account.email === null && <Redirect to="/login" replace />}
            </PageLayout>
          </Route>
          <Route path="/admin/analytics">
            <PageLayout screen={account.email ? 'analytics' : null} search={search}>
              {access.signal && (
                <AnalyticsPage
                  key={analyticsScope || undefined}
                  account={account}
                  signal={access.signal}
                  onSessionError={access.onError}
                />
              )}
              {account.email === null && <Redirect to="/login" replace />}
            </PageLayout>
          </Route>
          <Route>
            <PageLayout screen="search" search={search} />
          </Route>
        </Switch>
      </CardLayoutContext.Provider>
    </AnalyticsProvider>
  );
}
