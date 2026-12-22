import { useState } from 'react';

import { useLocation, useSearch } from 'wouter';

import { buyTicketPath } from '~/modules/tickets/navigation';
import type { TicketDraftParams, TicketStep } from '../../types';


export const steps: readonly TicketStep[] = ['hall', 'seat', 'screening', 'summary'];

export function useTicketDraft({ showId, options }: TicketDraftParams) {
  const [hallId, setHallId] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [seat, setSeat] = useState('');
  const [, navigate] = useLocation();
  const search = useSearch();
  const requested = new URLSearchParams(search).get('step');
  const requestedStep = steps.find((step) => step === requested) ?? 'hall';
  const hall = options?.halls.find(({ id }) => id === hallId);
  const hasScreening = hall?.screenings.includes(startsAt);
  const hasSeat = hall?.seats.some(({ id, isAvailable }) => id === seat && isAvailable);
  const selection = hall && hasScreening && hasSeat ? { showId, hallId, startsAt, seat } : null;
  let step = requestedStep;
  if (!hall) {
    step = 'hall';
  } else if (!hasSeat && (step === 'screening' || step === 'summary')) {
    step = 'seat';
  } else if (!hasScreening && step === 'summary') {
    step = 'screening';
  }

  function goTo(next: TicketStep) {
    const path = buyTicketPath(showId);
    navigate(next === 'hall' ? path : path + '?' + new URLSearchParams({ step: next }), {
      replace: true,
      transition: false,
    });
  }

  function selectHall(value: string) {
    if (value !== hallId) {
      setHallId(value);
      setStartsAt('');
      setSeat('');
    }
  }

  function reset() {
    selectHall('');
    goTo('hall');
  }

  const index = steps.indexOf(step);
  const previous = steps[index - 1];
  const next = steps[index + 1];

  return {
    step,
    back: previous && (() => goTo(previous)),
    advance: next && (() => goTo(next)),
    hall,
    hallId,
    startsAt,
    seat,
    selection,
    selectHall,
    selectScreening: (value: string) => setStartsAt(value),
    selectSeat: (value: string) => setSeat(value),
    reset,
  };
}
