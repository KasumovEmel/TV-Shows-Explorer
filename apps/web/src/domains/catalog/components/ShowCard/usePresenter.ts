import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import { getCoverText } from './logic/utils/getCoverText';
import { buyTicketPath } from '~/domains/tickets/navigation';
import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import { useFeatureFlags } from '~/lib/featureFlags';
import { useTranslation } from '~/lib/localization';
import type { ShowCardProps } from './types';


export function usePresenter({ show, isSaved, isLoading, isFailed, onAction }: ShowCardProps) {
  const { t, language } = useTranslation();
  const { track } = useTrackAnalytics();
  const { isTicketPurchaseEnabled } = useFeatureFlags();
  const [broken, setBroken] = useState<string>();
  const title = t('titles.' + show.id, { defaultValue: show.originalTitle });
  const rating = show.rating?.toLocaleString(language) ?? '-';
  const [isPending, setIsPending] = useState(false);
  const isLocked = useRef(false);
  let action = isSaved ? 'favorites.remove' : 'favorites.add';
  if (isLoading) {
    action = 'favorites.loading';
  }
  if (isFailed) {
    action = 'favorites.retry';
  }

  async function activate(button: HTMLButtonElement) {
    if (isLoading || isLocked.current) {
      return;
    }
    isLocked.current = true;
    setIsPending(true);
    const changeAction = isSaved ? 'remove' : 'add';
    track({
      event: EVENTS.favoriteClicked,
      context: { showId: show.id, action: isFailed ? 'retry' : changeAction },
    });
    try {
      await onAction(button);
    } finally {
      isLocked.current = false;
      setIsPending(false);
    }
  }

  return {
    purchase: isTicketPurchaseEnabled
      ? {
          href: buyTicketPath(show.id),
          label: t('tickets.buy'),
          accessibleLabel: t('tickets.buyFor', { title }),
        }
      : null,
    favorite: {
      isSaved: isLoading || isFailed ? undefined : isSaved,
      isLoading,
      isDisabled: isLoading || isPending,
      label: t(action, { title }),
      onClick: ({ currentTarget }: MouseEvent<HTMLButtonElement>) => void activate(currentTarget),
    },
    title,
    coverText: getCoverText(title),
    year: show.year ? t('catalog.premiereYear', { year: show.year }) : t('catalog.noYear'),
    rating,
    ratingLabel: show.rating == null ? t('catalog.noRating') : t('catalog.rating', { rating }),
    summary: show.summary ?? t('catalog.noSummary'),
    genresLabel: t('catalog.genres'),
    genres:
      show.genres.map((g) => t('genres.' + g, { defaultValue: g })).join(', ') ||
      t('catalog.noGenre'),
    poster: show.poster !== broken ? show.poster : undefined,
    onError: () => setBroken(show.poster),
  };
}
