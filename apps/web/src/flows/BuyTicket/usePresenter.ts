import { useCallback, useLayoutEffect } from 'react';
import type { FormEvent } from 'react';

import { useConfirmPurchase } from './logic/hooks/useConfirmPurchase';
import { steps, useTicketDraft } from './logic/hooks/useTicketDraft';
import { getTicketOptions } from '~/api/generated/catalog';
import { useTicketResource } from '~/domains/tickets/features/ticketResource';
import { useTranslation } from '~/lib/localization';
import type { BuyTicketProps } from './types';


export function usePresenter({ showId, signal, onSessionError }: BuyTicketProps) {
  const { t, language } = useTranslation();

  const load = useCallback(
    (requestSignal: AbortSignal) => getTicketOptions(showId, { signal: requestSignal }),
    [showId],
  );

  const { data: options, isFailed, retry } = useTicketResource({ signal, onSessionError, load });
  const draft = useTicketDraft({ showId, options });
  const { step, back, advance, hall, hallId, startsAt, seat, selection } = draft;
  const { confirm, isPending } = useConfirmPurchase({
    signal,
    onSessionError,
    onExpired: () => {
      draft.reset();
      retry();
    },
  });

  useLayoutEffect(() => {
    document.getElementById('buy-ticket-step-heading')?.focus();
  }, [step, options]);

  const titles = {
    hall: t('tickets.chooseHall'),
    screening: t('tickets.chooseScreening'),
    seat: t('tickets.chooseSeat'),
    summary: t('tickets.summary'),
  };
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const showTitle = t('titles.' + showId, { defaultValue: options?.showTitle ?? '' });
  const choices = {
    hall: {
      value: hallId,
      select: draft.selectHall,
      legend: t('tickets.hall'),
      items: options?.halls.map(({ id, name }) => ({ id, label: name, isDisabled: false })) ?? [],
    },
    screening: {
      value: startsAt,
      select: draft.selectScreening,
      legend: t('tickets.screening'),
      items:
        hall?.screenings.map((id) => ({
          id,
          label: date.format(new Date(id)),
          isDisabled: false,
        })) ?? [],
    },
    seat: {
      value: seat,
      select: draft.setSeat,
      legend: t('tickets.seat'),
      items:
        hall?.seats.map(({ id, isAvailable }) => ({
          id,
          label: isAvailable ? id : t('tickets.unavailableSeat', { id }),
          isDisabled: !isAvailable,
        })) ?? [],
    },
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 'summary') {
      if (selection) {
        confirm(selection);
      }
    } else if (choices[step].value) {
      advance?.();
    }
  }

  return {
    title: t('tickets.buy'),
    progressLabel: t('tickets.progress'),
    progress: steps.map((id) => ({ id, label: titles[id], isCurrent: step === id })),
    showTitle,
    stepTitle: titles[step],
    choice: step === 'summary' ? null : choices[step],
    step,
    submit,
    back,
    backLabel: t('tickets.back'),
    exitLabel: t('tickets.catalog'),
    actionLabel: step === 'summary' ? t('tickets.confirm') : t('tickets.next'),
    isActionDisabled: isPending || (step !== 'summary' && !choices[step].value),
    isPending,
    pendingLabel: t('tickets.confirming'),
    summary:
      step === 'summary' && selection && hall
        ? [
            { label: t('tickets.show'), value: showTitle },
            { label: t('tickets.hall'), value: hall.name },
            { label: t('tickets.screening'), value: date.format(new Date(startsAt)) },
            { label: t('tickets.seat'), value: seat },
          ]
        : null,
    isReady: !!options,
    isFailed,
    retry,
    retryLabel: t('tickets.retry'),
    status: isFailed ? t('tickets.optionsFailed') : t('tickets.loading'),
  };
}
