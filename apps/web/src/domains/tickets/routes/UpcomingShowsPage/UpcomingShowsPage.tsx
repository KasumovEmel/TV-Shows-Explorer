import { RemoveTicketDialog } from './RemoveTicketDialog';
import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { Ticket } from '~/domains/tickets/components/Ticket';
import { Button } from '~/ui-kit/Button';
import type { UpcomingShowsPageProps } from './types';

import styles from './styles.module.css';


export function UpcomingShowsPage(props: UpcomingShowsPageProps) {
  const headingId = 'upcoming-shows-heading';
  const {
    title,
    removingLabel,
    headingRef,
    items,
    status,
    retry,
    isFailed,
    retryLabel,
    hallLabel,
    timeLabel,
    seatLabel,
    confirmation,
  } = usePresenter(props);

  return (
    <>
      <div className={styles.header}>
        <AppHeader account={props.account} isDividerVisible={false} contentHeadingId={headingId} />
      </div>
      <main className={styles.page}>
        <h1 id={headingId} tabIndex={-1} ref={headingRef}>
          {title}
        </h1>
        {status && <p role="status">{status}</p>}
        {isFailed && <Button onClick={retry}>{retryLabel}</Button>}
        {items && items.length > 0 && (
          <ul className={styles.tickets} role="list">
            {items.map(({ id, showTitle, hallName, startsAt, dateLabel, seat, removal }) => (
              <li key={id}>
                <Ticket
                  title={showTitle}
                  hall={hallName}
                  startsAt={startsAt}
                  dateLabel={dateLabel}
                  seat={seat}
                  labels={{ hall: hallLabel, time: timeLabel, seat: seatLabel }}
                  removal={removal}
                />
                {removal.isRemoving && (
                  <span className={styles.removing} role="status">
                    {removingLabel}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {confirmation && <RemoveTicketDialog {...confirmation} />}
      </main>
    </>
  );
}
