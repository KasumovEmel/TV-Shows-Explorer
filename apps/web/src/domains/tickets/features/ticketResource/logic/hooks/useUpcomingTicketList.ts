import { useTicketResource } from './useTicketResource';
import { listUpcomingTickets } from '~/api/generated/catalog';
import type { TicketAccess } from '../../types';


function load(signal: AbortSignal) {
  return listUpcomingTickets({ signal });
}

export function useUpcomingTicketList(access: TicketAccess) {
  const { data, setData, isFailed, retry } = useTicketResource({ ...access, load });

  function discardTicket(id: string) {
    setData((current) => current && { items: current.items.filter((item) => item.id !== id) });
  }

  return { data, discardTicket, isFailed, retry };
}
