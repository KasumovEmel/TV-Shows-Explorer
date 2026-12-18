import { useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, SyntheticEvent } from 'react';

import { listUpcomingTickets, removeTicket } from '~/api/generated/catalog';
import { useTicketResource } from '~/domains/tickets/features/ticketResource';
import { runAbortableRequest, useAbortScope } from '~/lib/abortableRequest';
import { useTranslation } from '~/lib/localization';
import type { TicketRemoval, UpcomingShowsPageProps } from './types';


function load(signal: AbortSignal) {
  return listUpcomingTickets({ signal });
}

export function usePresenter({ signal, onSessionError }: UpcomingShowsPageProps) {
  const { t, language } = useTranslation();
  const { data, setData, isFailed, retry } = useTicketResource({ signal, onSessionError, load });
  const { getSignal } = useAbortScope();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pendingRemoval, setPendingRemoval] = useState<TicketRemoval | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const seatLabel = t('tickets.seat');
  const items = data?.items.map((ticket) => {
    const title = t('titles.' + ticket.showId, { defaultValue: ticket.showTitle });
    const dateLabel = date.format(new Date(ticket.startsAt));

    return {
      ...ticket,
      showTitle: title,
      dateLabel,
      removal: {
        label: t('tickets.remove', { title, seat: ticket.seat }),
        isDisabled: isRemoving,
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
    if (pendingRemoval && !isRemoving && !signal.aborted) {
      dismissRemoval();
      remove(pendingRemoval);
    }
  }

  function remove({ id, button }: TicketRemoval) {
    setIsRemoving(true);
    runAbortableRequest({
      parentSignal: AbortSignal.any([signal, getSignal()]),
      run: (requestSignal) => removeTicket(id, { signal: requestSignal }),
      onSuccess: () => {
        if (document.activeElement === button) {
          headingRef.current?.focus({ preventScroll: true });
        }
        setData((current) => current && { items: current.items.filter((item) => item.id !== id) });
      },
      onError: onSessionError,
      onSettled: () => setIsRemoving(false),
    });
  }

  return {
    title: t('tickets.upcoming'),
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
