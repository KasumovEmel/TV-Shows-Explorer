import { usePresenter } from './usePresenter';
import { Button } from '~/ui-kit/Button';
import { Icon } from '~/ui-kit/Icon';
import type { RemoveTicketDialogProps } from './types';

import styles from './styles.module.css';


export function RemoveTicketDialog({
  ref,
  heading,
  showTitle,
  dateLabel,
  startsAt,
  seatLabel,
  seat,
  cancelLabel,
  confirmLabel,
  onCancel,
  onDismiss,
  onConfirm,
}: RemoveTicketDialogProps) {
  const { onPointerDown, onClick } = usePresenter(onDismiss);

  return (
    <dialog
      className={styles.dialog}
      ref={ref}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="remove-ticket-heading"
      aria-describedby="remove-ticket-details"
      onCancel={onCancel}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <div className={styles.header}>
        <span className={styles.icon}>
          <Icon name="trash" size={22} />
        </span>
        <h2 id="remove-ticket-heading">{heading}</h2>
      </div>
      <div id="remove-ticket-details" className={styles.details}>
        <div className={styles.show}>
          <p>{showTitle}</p>
          <time dateTime={startsAt}>{dateLabel}</time>
        </div>
        <dl className={styles.seat}>
          <dt>{seatLabel}</dt>
          <dd>{seat}</dd>
        </dl>
      </div>
      <div className={styles.actions}>
        <Button className={styles.cancel} onClick={onDismiss}>
          {cancelLabel}
        </Button>
        <Button className={styles.remove} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
