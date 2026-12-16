import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { Button } from '~/ui-kit/Button';
import type { UpcomingShowsPageProps } from './types';

import styles from './styles.module.css';


export function UpcomingShowsPage(props: UpcomingShowsPageProps) {
  const headingId = 'upcoming-shows-heading';
  const { title, items, status, retry, isFailed, retryLabel, hallLabel, timeLabel, seatLabel } =
    usePresenter(props);

  return (
    <>
      <div className={styles.header}>
        <AppHeader account={props.account} contentHeadingId={headingId} />
      </div>
      <main className={styles.page}>
        <h1 id={headingId} tabIndex={-1}>
          {title}
        </h1>
        {status && <p role="status">{status}</p>}
        {isFailed && <Button onClick={retry}>{retryLabel}</Button>}
        {items && items.length > 0 && (
          <ul className={styles.tickets}>
            {items.map(({ id, showTitle, hallName, startsAt, dateLabel, seat }) => (
              <li key={id}>
                <h2>{showTitle}</h2>
                <dl>
                  <div>
                    <dt>{hallLabel}</dt>
                    <dd>{hallName}</dd>
                  </div>
                  <div>
                    <dt>{timeLabel}</dt>
                    <dd>
                      <time dateTime={startsAt}>{dateLabel}</time>
                    </dd>
                  </div>
                  <div>
                    <dt>{seatLabel}</dt>
                    <dd>{seat}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
