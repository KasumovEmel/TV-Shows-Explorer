import { useRef } from 'react';

import { isReducedMotionPreferred } from '~/lib/motion';
import type { TicketArrival } from '../types/TicketArrival';


async function animateTicketArrival({ ticket, link, signal }: TicketArrival) {
  const icon = link?.querySelector('svg');
  if (!ticket?.animate || !icon?.animate || signal.aborted || isReducedMotionPreferred()) {
    return;
  }

  const from = ticket.getBoundingClientRect();
  const to = icon.getBoundingClientRect();
  const x = to.x + to.width / 2 - (from.x + from.width / 2);
  const y = to.y + to.height / 2 - (from.y + from.height / 2);
  const scale = Math.min(to.width / from.width, to.height / from.height);
  const arc = Math.min(48, Math.abs(y) * 0.18);
  const duration = 640;
  const animations: Animation[] = [];

  function cancel() {
    for (const animation of animations) {
      animation.cancel();
    }
  }

  signal.addEventListener('abort', cancel, { once: true });
  try {
    animations.push(
      ticket.animate(
        [
          { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1, zIndex: 4 },
          {
            offset: 0.2,
            transform: `translate(${x * 0.09}px, ${y * 0.1 - arc}px) rotate(-5deg) scale(.9)`,
            opacity: 1,
          },
          {
            offset: 0.78,
            transform: `translate(${x * 0.86}px, ${y * 0.86 - arc * 0.36}px) rotate(9deg) scale(.18)`,
            opacity: 1,
          },
          {
            transform: `translate(${x}px, ${y}px) rotate(0deg) scale(${scale})`,
            opacity: 0,
            zIndex: 4,
          },
        ],
        { duration, easing: 'cubic-bezier(.3, 0, .35, 1)', fill: 'forwards' },
      ),
    );
    animations.push(
      icon.animate(
        [
          { fill: 'none', stroke: 'currentColor', transform: 'scale(1)' },
          {
            offset: 0.28,
            fill: 'var(--ticket-fill)',
            stroke: 'var(--ticket-stroke)',
            transform: 'scale(1.22)',
            filter: 'drop-shadow(0 0 5px var(--ticket-fill))',
          },
          {
            fill: 'var(--ticket-fill)',
            stroke: 'var(--ticket-stroke)',
            transform: 'scale(1)',
            filter: 'none',
          },
        ],
        { duration: 300, delay: duration - 35, easing: 'ease-out', fill: 'forwards' },
      ),
    );
    await Promise.all(animations.map((animation) => animation.finished));
  } catch {
    // The animation is optional feedback. Its cancellation still lets the purchase finish.
  } finally {
    signal.removeEventListener('abort', cancel);
    cancel();
  }
}

export function useTicketArrival() {
  const ticketRef = useRef<HTMLElement>(null);
  const ticketLinkRef = useRef<HTMLAnchorElement>(null);

  function playArrival(signal: AbortSignal) {
    return animateTicketArrival({ ticket: ticketRef.current, link: ticketLinkRef.current, signal });
  }

  return { ticketRef, ticketLinkRef, playArrival };
}
