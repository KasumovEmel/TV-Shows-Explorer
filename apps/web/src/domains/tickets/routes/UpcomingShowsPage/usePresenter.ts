import { listUpcomingTickets } from '~/api/generated/catalog';
import { useTicketResource } from '~/domains/tickets/features/ticketResource';
import { useTranslation } from '~/lib/localization';
import type { UpcomingShowsPageProps } from './types';


function load(signal: AbortSignal) {
  return listUpcomingTickets({ signal });
}

export function usePresenter({ signal, onSessionError }: UpcomingShowsPageProps) {
  const { t, language } = useTranslation();
  const { data, isFailed, retry } = useTicketResource({ signal, onSessionError, load });
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const items = data?.items.map((ticket) => ({
    ...ticket,
    showTitle: t('titles.' + ticket.showId, { defaultValue: ticket.showTitle }),
    dateLabel: date.format(new Date(ticket.startsAt)),
  }));
  let status = t('tickets.loading');
  if (isFailed) {
    status = t('tickets.loadFailed');
  } else if (items) {
    status = items.length ? '' : t('tickets.empty');
  }

  return {
    title: t('tickets.upcoming'),
    items,
    status,
    isFailed,
    retry,
    retryLabel: t('tickets.retry'),
    hallLabel: t('tickets.hall'),
    timeLabel: t('tickets.screening'),
    seatLabel: t('tickets.seat'),
  };
}
