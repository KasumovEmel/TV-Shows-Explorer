import { useRef } from 'react';

import { animateTicketArrival } from '../utils/animateTicketArrival';


export function useTicketArrival() {
  const ticketRef = useRef<HTMLElement>(null);
  const ticketLinkRef = useRef<HTMLAnchorElement>(null);

  function playArrival(signal: AbortSignal) {
    return animateTicketArrival({ ticket: ticketRef.current, link: ticketLinkRef.current, signal });
  }

  return { ticketRef, ticketLinkRef, playArrival };
}
