import { useCallback, useLayoutEffect, useState } from 'react';
import type { FormEvent } from 'react';

import { useConfirmPurchase } from './logic/hooks/useConfirmPurchase';
import { useTicketArrival } from './logic/hooks/useTicketArrival';
import { steps, useTicketDraft } from './logic/hooks/useTicketDraft';
import { getTicketOptions } from '~/api/generated/catalog';
import { useTicketResource } from '~/domains/tickets/features/ticketResource';
import { useTranslation } from '~/lib/localization';
import type { BuyTicketProps } from './types';


export function usePresenter({ showId, account, ...access }: BuyTicketProps) {
  const { t, language } = useTranslation();
  const [unavailablePoster, setUnavailablePoster] = useState<string>();
  const { ticketRef, ticketLinkRef, playArrival } = useTicketArrival();

  const load = useCallback((signal: AbortSignal) => getTicketOptions(showId, { signal }), [showId]);

  const { data: options, isFailed, retry } = useTicketResource({ ...access, load });
  const draft = useTicketDraft({ showId, options });
  const { step, back, advance, hall, hallId, startsAt, seat, selection } = draft;
  const { confirm, isPending, isChecking } = useConfirmPurchase({
    email: account.email,
    ...access,
    playArrival,
    onExpired: () => {
      draft.reset();
      retry();
    },
  });

  useLayoutEffect(() => {
    document.getElementById('buy-ticket-step-content')?.focus();
  }, [step, options]);

  const titles = {
    hall: t('tickets.chooseHall'),
    seat: t('tickets.chooseSeat'),
    screening: t('tickets.chooseScreening'),
    summary: t('tickets.payment'),
  };
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const showTitle = t('titles.' + showId, { defaultValue: options?.showTitle ?? '' });
  const poster = options?.poster;
  const choices = {
    hall: {
      value: hallId,
      select: draft.selectHall,
      items: options?.halls.map(({ id, name }) => ({ id, label: name, isDisabled: false })) ?? [],
    },
    screening: {
      value: startsAt,
      select: draft.selectScreening,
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
    if (step === 'summary' && selection) {
      confirm(selection);
    } else if (step !== 'summary' && choices[step].value) {
      advance?.();
    }
  }

  return {
    title: (options && showTitle) || t('tickets.purchaseTitle'),
    poster: poster !== unavailablePoster ? poster : undefined,
    hidePoster: () => setUnavailablePoster(poster),
    progress: {
      label: t('tickets.progress'),
      steps: steps.map((id) => ({ id, label: titles[id] })),
      activePosition: steps.indexOf(step),
    },
    choice: step === 'summary' ? null : choices[step],
    step,
    submit,
    back,
    backLabel: t('tickets.back'),
    exitLabel: t('tickets.catalog'),
    actionLabel: step === 'summary' ? t('tickets.confirm') : t('tickets.next'),
    isActionDisabled: isPending || (step !== 'summary' && !choices[step].value),
    isPending,
    pendingLabel: t(isChecking ? 'tickets.checking' : 'tickets.confirming'),
    ticketLinkRef,
    summary: step === 'summary' &&
      selection &&
      hall && {
        ref: ticketRef,
        title: showTitle,
        hall: hall.name,
        startsAt,
        dateLabel: date.format(new Date(startsAt)),
        seat,
        labels: { hall: t('tickets.hall'), time: t('tickets.screening'), seat: t('tickets.seat') },
      },
    isReady: !!options,
    isFailed,
    retry,
    retryLabel: t('tickets.retry'),
    status: isFailed ? t('tickets.optionsFailed') : t('tickets.loading'),
  };
}
