import { Redirect, Route, Switch } from 'wouter';

import { PageLayout } from './PageLayout';
import { usePresenter } from './usePresenter';
import { LoginPage } from '~/domains/auth/routes/LoginPage';
import {
  buyTicketPath,
  buyTicketRoute,
  ticketLoginPath,
  upcomingShowsPath,
} from '~/domains/tickets/navigation';
import { UpcomingShowsPage } from '~/domains/tickets/routes/UpcomingShowsPage';
import { BuyTicket } from '~/flows/BuyTicket';
import { AnalyticsProvider } from '~/lib/analytics';
import { AnalyticsPage } from '~/routes/AnalyticsPage';
import { FavoritesPage } from '~/routes/FavoritesPage';
import { SearchPage } from '~/routes/SearchPage';
import type { RoutesProps } from './types';


export function Routes({ children, isRestored }: RoutesProps) {
  const { favorites, account, login, loginDestination, onAnalyticsError, analyticsScope, access } =
    usePresenter();
  const search = <SearchPage isRestored={isRestored} favorites={favorites} account={account} />;

  return (
    <AnalyticsProvider scope={analyticsScope} email={account.email} onError={onAnalyticsError}>
      {children}
      <Switch>
        <Route path="/login">
          <PageLayout screen={account.email === null ? 'login' : null} search={search}>
            {account.email && <Redirect to={loginDestination} replace />}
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
        <Route path={buyTicketRoute}>
          {({ showId }) => (
            <PageLayout screen={access.signal ? 'buy-ticket' : null} search={search}>
              {access.signal && account.email && (
                <BuyTicket
                  key={analyticsScope + ':' + showId}
                  showId={showId}
                  account={{ ...account, email: account.email }}
                  signal={access.signal}
                  onSessionError={access.onError}
                />
              )}
              {account.email === null && (
                <Redirect to={ticketLoginPath(buyTicketPath(showId))} replace />
              )}
            </PageLayout>
          )}
        </Route>
        <Route path={upcomingShowsPath}>
          <PageLayout screen={access.signal ? 'upcoming-shows' : null} search={search}>
            {access.signal && (
              <UpcomingShowsPage
                key={analyticsScope || undefined}
                account={account}
                signal={access.signal}
                onSessionError={access.onError}
              />
            )}
            {account.email === null && <Redirect to={ticketLoginPath(upcomingShowsPath)} replace />}
          </PageLayout>
        </Route>
        <Route>
          <PageLayout screen="search" search={search} />
        </Route>
      </Switch>
    </AnalyticsProvider>
  );
}
