import { useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, SyntheticEvent } from 'react';

import { useUpcomingTickets } from './logic/hooks/useUpcomingTickets';
import { useTranslation } from '~/lib/localization';
import type { TicketRemoval, UpcomingShowsPageProps } from './types';


export function usePresenter({ signal, onSessionError }: UpcomingShowsPageProps) {
  const { t, language } = useTranslation();
  const { data, isFailed, retry, headingRef, removingIds, remove } = useUpcomingTickets({
    signal,
    onSessionError,
  });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pendingRemoval, setPendingRemoval] = useState<TicketRemoval | null>(null);
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const seatLabel = t('tickets.seat');
  const items = data?.items.map((ticket) => {
    const isRemoving = removingIds.includes(ticket.id);
    const title = t('titles.' + ticket.showId, { defaultValue: ticket.showTitle });
    const dateLabel = date.format(new Date(ticket.startsAt));

    return {
      ...ticket,
      showTitle: title,
      dateLabel,
      removal: {
        label: t('tickets.remove', { title, seat: ticket.seat }),
        isRemoving,
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
          if (!isRemoving && !signal.aborted) {
            const button = event.currentTarget;
            button.focus({ preventScroll: true });
            setPendingRemoval({ id: ticket.id, button });
          }
        },
      },
    };
  });
  const selectedTicket = items?.find((ticket) => ticket.id === pendingRemoval?.id);
  const isConfirming = selectedTicket !== undefined;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (isConfirming && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [isConfirming]);

  let status = t('tickets.loading');
  if (isFailed) {
    status = t('tickets.loadFailed');
  } else if (items) {
    status = items.length ? '' : t('tickets.empty');
  }

  function dismissRemoval() {
    dialogRef.current?.close();
    setPendingRemoval(null);
  }

  function confirmRemoval() {
    if (pendingRemoval) {
      dismissRemoval();
      remove(pendingRemoval);
    }
  }

  return {
    title: t('tickets.upcoming'),
    removingLabel: t('tickets.removing'),
    headingRef,
    items,
    status,
    isFailed,
    retry,
    retryLabel: t('tickets.retry'),
    hallLabel: t('tickets.hall'),
    timeLabel: t('tickets.screening'),
    seatLabel,
    confirmation: selectedTicket && {
      ref: dialogRef,
      heading: t('tickets.removeTitle'),
      showTitle: selectedTicket.showTitle,
      dateLabel: selectedTicket.dateLabel,
      startsAt: selectedTicket.startsAt,
      seatLabel,
      seat: selectedTicket.seat,
      cancelLabel: t('tickets.cancel'),
      confirmLabel: t('tickets.confirmRemove'),
      onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault();
        dismissRemoval();
      },
      onDismiss: dismissRemoval,
      onConfirm: confirmRemoval,
    },
  };
}
