import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Router as Wouter } from 'wouter';

import { ErrorBoundary } from './components/ErrorBoundary';
import { NotificationProvider } from './notifications';
import { Router } from './router';
import { transitionNavigation } from '@/lib/navigation';
import type { AppParams } from './types/app.types';

import '@/styles/base.css';


export function App({ root, children }: AppParams) {
  createRoot(root).render(
    <StrictMode>
      <NotificationProvider>
        <ErrorBoundary>
          {({ isRestored }) => (
            <Wouter aroundNav={transitionNavigation}>
              <Router isRestored={isRestored}>{children}</Router>
            </Wouter>
          )}
        </ErrorBoundary>
      </NotificationProvider>
    </StrictMode>,
  );
}
