import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Router } from 'wouter';

import { ErrorBoundary } from './components/ErrorBoundary';
import { NotificationProvider } from './notifications';
import { Pages } from './pages';
import { transitionNavigation } from '@/lib/navigation';
import type { AppParams } from './types/app.types';

import '@/styles/base.css';


export function App({ root, children }: AppParams) {
  createRoot(root).render(
    <StrictMode>
      <NotificationProvider>
        <ErrorBoundary>
          {({ isRestored }) => (
            <Router aroundNav={transitionNavigation}>
              <Pages isRestored={isRestored}>{children}</Pages>
            </Router>
          )}
        </ErrorBoundary>
      </NotificationProvider>
    </StrictMode>,
  );
}
