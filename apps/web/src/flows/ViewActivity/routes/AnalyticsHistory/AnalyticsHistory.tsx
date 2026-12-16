import { PageControls } from '../../components/PageControls';
import { usePresenter } from './usePresenter';
import { Button } from '~/ui-kit/Button';
import type { AnalyticsHistoryProps } from './types';

import styles from './styles.module.css';


export function AnalyticsHistory(props: AnalyticsHistoryProps) {
  const { title, events, isMissing, missingLabel, refreshLabel, emptyLabel, status } =
    usePresenter(props);

  return (
    <section className={styles.history} aria-labelledby="analytics-history">
      <h2 id="analytics-history">{title}</h2>
      {events && events.length > 0 && (
        <ol className={styles.events}>
          {events.map(({ id, dateTime, time, description }) => (
            <li key={id}>
              <time dateTime={dateTime}>{time}</time>
              <span>{description}</span>
            </li>
          ))}
        </ol>
      )}
      {emptyLabel && <p role="status">{emptyLabel}</p>}
      {isMissing ? (
        <>
          <p role="status">{missingLabel}</p>
          <Button onClick={props.refreshSubjects}>{refreshLabel}</Button>
        </>
      ) : (
        <PageControls {...status} />
      )}
    </section>
  );
}
