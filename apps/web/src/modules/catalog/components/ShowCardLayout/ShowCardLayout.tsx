import { usePresenter } from './usePresenter';
import type { ShowCardLayoutProps } from './types';

import art from './posterArt.module.css';


export function ShowCardLayout({
  action,
  poster,
  posterUrl,
  isPosterPriority = false,
  onPosterError,
  coverText,
  headingTag: Heading = 'h3',
  title,
  year,
  rating,
  summary,
  genres,
  purchase,
}: ShowCardLayoutProps) {
  const {
    tile,
    frame,
    layout: styles,
    isPoster,
    loading,
    backdropPriority,
    imagePriority,
  } = usePresenter(isPosterPriority);
  const placeholder =
    isPoster && coverText ? <span className={art.cover}>{coverText}</span> : poster;

  return (
    <li className={tile}>
      <div aria-hidden="true" className={frame}>
        {isPoster && posterUrl && (
          <img
            alt=""
            className={art.backdrop}
            src={posterUrl}
            loading={loading}
            fetchPriority={backdropPriority}
          />
        )}
        {posterUrl ? (
          <img
            alt=""
            src={posterUrl}
            onError={onPosterError}
            loading={loading}
            fetchPriority={imagePriority}
          />
        ) : (
          placeholder
        )}
      </div>
      <div className={styles.intro}>
        <Heading className={styles.title}>{title}</Heading>
        {action}
        <p className={styles.meta}>
          <span>{year}</span>
          <span className={styles.rating}>{rating}</span>
        </p>
      </div>
      <div className={styles.details}>
        <p>{summary}</p>
        <p className={styles.genres}>{genres}</p>
        {purchase}
      </div>
    </li>
  );
}
