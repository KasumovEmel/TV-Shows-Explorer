import { StrictMode } from 'react';
import type { PropsWithChildren } from 'react';

import { Router } from 'wouter';

import { ErrorBoundary } from './ErrorBoundary';
import { Routes } from './Routes';
import { CardLayoutProvider } from '~/features/cardLayout';
import { NotificationProvider } from '~/features/notifications';
import { FeatureFlagsProvider } from '~/lib/featureFlags';
import { transitionNavigation } from '~/lib/navigation';

import './global.css';


export function App({ children }: PropsWithChildren) {
  return (
    <StrictMode>
      <NotificationProvider>
        <ErrorBoundary>
          {({ isRestored }) => (
            <FeatureFlagsProvider>
              <CardLayoutProvider>
                <Router aroundNav={transitionNavigation}>
                  <Routes isRestored={isRestored}>{children}</Routes>
                </Router>
              </CardLayoutProvider>
            </FeatureFlagsProvider>
          )}
        </ErrorBoundary>
      </NotificationProvider>
    </StrictMode>
  );
}
