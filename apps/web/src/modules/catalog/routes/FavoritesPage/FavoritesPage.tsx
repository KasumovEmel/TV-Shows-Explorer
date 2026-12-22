import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { ShowCard } from '~/modules/catalog/components/ShowCard';
import { ShowCardList } from '~/modules/catalog/components/ShowCardList';
import { AnimatedCount } from '~/ui-kit/AnimatedCount';
import { Button } from '~/ui-kit/Button';
import type { FavoritesPageProps } from './types';

import styles from './styles.module.css';


export function FavoritesPage(props: FavoritesPageProps) {
  const { count, isFailed, refresh } = props.favorites;
  const { title, headingLabel, rows, label, message } = usePresenter(props);
  const headingId = 'favorites-heading';

  return (
    <>
      <div className={styles.header}>
        <AppHeader
          account={props.account}
          count={count}
          isFavoritesPage
          isDividerVisible={false}
          contentHeadingId={headingId}
        />
      </div>
      <main className={styles.page}>
        <h1 id={headingId} tabIndex={-1} aria-label={headingLabel}>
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
            {rows.map(({ show, onAction }, index) => (
              <ShowCard
                key={show.id}
                show={show}
                headingTag="h2"
                isSaved
                isPosterPriority={index === 0}
                onAction={onAction}
              />
            ))}
          </ShowCardList>
        ) : (
          <p role="status">{message}</p>
        )}
        {isFailed && <Button onClick={refresh}>{label}</Button>}
      </main>
    </>
  );
}
