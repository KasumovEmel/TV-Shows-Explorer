import { Link } from 'wouter';

import { usePresenter } from './usePresenter';
import { ShowCardLayout } from '~/domains/catalog/components/ShowCardLayout';
import { Button } from '~/ui-kit/Button';
import type { ShowCardProps } from './types';

import styles from './styles.module.css';


export function ShowCard(props: ShowCardProps) {
  const {
    title,
    coverText,
    year,
    rating,
    ratingLabel,
    summary,
    genres,
    genresLabel,
    poster,
    onError,
    favorite,
    purchase,
  } = usePresenter(props);

  return (
    <ShowCardLayout
      headingTag={props.headingTag}
      coverText={coverText}
      posterUrl={poster}
      isPosterPriority={props.isPosterPriority}
      onPosterError={onError}
      poster={
        <svg viewBox="0 0 38 32" width="38" height="32">
          <rect
            x="1"
            y="1"
            width="36"
            height="30"
            rx="3"
            fill="var(--tint)"
            stroke="currentColor"
          />
          <circle cx="19" cy="16" r="6" fill="none" stroke="currentColor" />
        </svg>
      }
      action={
        props.isActionVisible !== false && (
          <Button
            variant="icon"
            icon="heart"
            className={favorite.isLoading ? styles.loading : undefined}
            aria-busy={favorite.isLoading || undefined}
            disabled={favorite.isDisabled}
            aria-label={favorite.label}
            title={favorite.label}
            aria-pressed={favorite.isSaved}
            onClick={favorite.onClick}
          />
        )
      }
      title={title}
      year={year}
      rating={
        <span role="img" aria-label={ratingLabel} title={ratingLabel}>
          <span aria-hidden="true">★</span> {rating}
        </span>
      }
      summary={summary}
      purchase={
        purchase && (
          <Link
            href={purchase.href}
            className={styles.purchase}
            aria-label={purchase.accessibleLabel}
          >
            {purchase.label}
          </Link>
        )
      }
      genres={
        <>
          <strong>{genresLabel}:</strong> {genres}
        </>
      }
    />
  );
}
