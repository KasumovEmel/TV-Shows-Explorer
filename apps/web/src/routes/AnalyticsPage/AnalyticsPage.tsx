import { AnalyticsReports } from './AnalyticsReports';
import { FeatureFlagsPanel } from './FeatureFlagsPanel';
import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { ViewActivity } from '~/flows/ViewActivity';
import type { AnalyticsPageProps } from './types';

import styles from './styles.module.css';


export function AnalyticsPage({ account, signal, onSessionError }: AnalyticsPageProps) {
  const { title, tabsLabel, tab, tabs, onTabKeyDown } = usePresenter();
  const access = { signal, onSessionError };
  const headingId = 'analytics-heading';

  return (
    <>
      <div className={styles.header}>
        <AppHeader
          account={account}
          isAnalyticsPage
          isDividerVisible={false}
          contentHeadingId={headingId}
        />
      </div>
      <main className={styles.page}>
        <h1 id={headingId} tabIndex={-1}>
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
          {tab === 'history' && <ViewActivity {...access} />}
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
        <div
          id="analytics-panel-flags"
          role="tabpanel"
          aria-labelledby="analytics-tab-flags"
          hidden={tab !== 'flags'}
        >
          {tab === 'flags' && <FeatureFlagsPanel {...access} />}
        </div>
      </main>
    </>
  );
}
