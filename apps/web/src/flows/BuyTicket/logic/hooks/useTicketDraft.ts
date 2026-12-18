import { useState } from 'react';

import { useLocation, useSearch } from 'wouter';

import { buyTicketPath } from '~/domains/tickets/navigation';
import type { TicketDraftParams, TicketStep } from '../../types';


export const steps: readonly TicketStep[] = ['hall', 'screening', 'seat', 'summary'];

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
  } else if (!hasScreening && (step === 'seat' || step === 'summary')) {
    step = 'screening';
  } else if (!hasSeat && step === 'summary') {
    step = 'seat';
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

  function selectScreening(value: string) {
    if (value !== startsAt) {
      setStartsAt(value);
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
    selectScreening,
    setSeat,
    reset,
  };
}
