import { usePresenter } from './usePresenter';
import type { ShowCardLayoutProps } from './types';

import art from './posterArt.module.css';


export function ShowCardLayout({
  action,
  poster,
  posterUrl,
  coverText,
  headingTag: Heading = 'h3',
  title,
  year,
  rating,
  summary,
  genres,
}: ShowCardLayoutProps) {
  const { tile, frame, layout: styles, isPoster } = usePresenter();

  return (
    <li className={tile}>
      <div aria-hidden="true" className={frame}>
        {isPoster && posterUrl && <img alt="" className={art.backdrop} src={posterUrl} />}
        {isPoster && coverText && !posterUrl ? (
          <span className={art.cover}>{coverText}</span>
        ) : (
          poster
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
      </div>
    </li>
  );
}
