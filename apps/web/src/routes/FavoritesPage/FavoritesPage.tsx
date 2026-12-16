import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { ShowCard } from '~/domains/catalog/components/ShowCard';
import { ShowCardList } from '~/domains/catalog/components/ShowCardList';
import { AnimatedCount } from '~/ui-kit/AnimatedCount';
import { Button } from '~/ui-kit/Button';
import type { FavoritesPageProps } from './types';

import styles from './styles.module.css';


export function FavoritesPage(props: FavoritesPageProps) {
  const { title, headingLabel, count, rows, isFailed, retry, label, message } = usePresenter(props);

  return (
    <>
      <div className={styles.header}>
        <AppHeader account={props.account} count={count} isFavoritesPage />
      </div>
      <main className={styles.page}>
        <h1 id="favorites-heading" tabIndex={-1} aria-label={headingLabel}>
          {title}
          {count !== undefined && (
            <>
              {' '}
              (<AnimatedCount value={count} />)
            </>
          )}
        </h1>
        {rows.length ? (
          <ShowCardList data-empty-label={message}>
            {rows.map(({ show, onAction }) => (
              <ShowCard key={show.id} show={show} headingTag="h2" isSaved onAction={onAction} />
            ))}
          </ShowCardList>
        ) : (
          <p role="status">{message}</p>
        )}
        {isFailed && <Button onClick={retry}>{label}</Button>}
      </main>
    </>
  );
}
