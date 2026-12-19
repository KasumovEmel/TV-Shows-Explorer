import { Button } from '~/ui-kit/Button';
import type { TicketProps } from './types';

import styles from './styles.module.css';


export function Ticket({
  title,
  hall,
  startsAt,
  dateLabel,
  seat,
  labels,
  removal,
  ref,
}: TicketProps) {
  return (
    <article className={styles.ticket} ref={ref} aria-busy={removal?.isRemoving}>
      <div className={styles.main}>
        <h2>{title}</h2>
        <dl className={styles.details}>
          <div>
            <dt>{labels.hall}</dt>
            <dd>{hall}</dd>
          </div>
          <div>
            <dt>{labels.time}</dt>
            <dd>
              <time dateTime={startsAt}>{dateLabel}</time>
            </dd>
          </div>
        </dl>
      </div>
      <dl className={styles.stub}>
        <dt>{labels.seat}</dt>
        <dd>{seat}</dd>
      </dl>
      {removal && (
        <Button
          className={styles.remove}
          variant="icon"
          icon="trash"
          aria-label={removal.label}
          title={removal.label}
          disabled={removal.isRemoving}
          onClick={removal.onClick}
        />
      )}
    </article>
  );
}
