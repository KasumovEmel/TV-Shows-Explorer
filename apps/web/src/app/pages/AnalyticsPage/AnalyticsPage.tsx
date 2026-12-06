import { AnalyticsDirectory } from './components/AnalyticsDirectory';
import { AnalyticsReports } from './components/AnalyticsReports';
import { usePresenter } from './usePresenter';
import { AppHeader } from '@components/AppHeader';
import type { AnalyticsPageProps } from './types';

import styles from './styles.module.css';


export function AnalyticsPage({ account, signal, onSessionError }: AnalyticsPageProps) {
  const { title, tabsLabel, tab, tabs, onTabKeyDown } = usePresenter();
  const access = { signal, onSessionError };

  return (
    <>
      <div className={styles.header}>
        <AppHeader account={account} isAnalyticsPage />
      </div>
      <main className={styles.page}>
        <h1 id="analytics-heading" tabIndex={-1}>
          {title}
        </h1>
        <div className={styles.tabs} role="tablist" aria-label={tabsLabel} onKeyDown={onTabKeyDown}>
          {tabs.map(({ id, label, isSelected, select }) => (
            <button
              key={id}
              id={`analytics-tab-${id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`analytics-panel-${id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={select}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          id="analytics-panel-history"
          role="tabpanel"
          aria-labelledby="analytics-tab-history"
          hidden={tab !== 'history'}
        >
          {tab === 'history' && <AnalyticsDirectory {...access} />}
        </div>
        <div
          id="analytics-panel-reports"
          role="tabpanel"
          aria-labelledby="analytics-tab-reports"
          hidden={tab !== 'reports'}
        >
          {tab === 'reports' && account.email && (
            <AnalyticsReports {...access} email={account.email} />
          )}
        </div>
      </main>
    </>
  );
}
