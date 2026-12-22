import { CardListSkeleton } from './CardListSkeleton';
import { CountSkeleton } from './CountSkeleton';
import { ListBoundary } from './ListBoundary';
import { PageNav } from './PageNav';
import { usePresenter } from './usePresenter';
import { ShowCardList } from '~/modules/catalog/components/ShowCardList';
import type { ShowListProps } from './types';

import styles from './styles.module.css';


export function ShowList(props: ShowListProps) {
  const { isLoading } = props;
  const {
    heading,
    count,
    pages,
    current,
    groups,
    jump,
    bar,
    list,
    shown,
    total,
    isPageNavVisible,
    isFailed,
    retry,
  } = usePresenter(props);

  return (
    <>
      <div className={styles.heading} ref={bar}>
        <div>
          <h2>{heading}</h2>
          {isLoading ? (
            <CountSkeleton />
          ) : (
            <span className={styles.count} role="status">
              {count}
            </span>
          )}
        </div>
        {isPageNavVisible && (
          <PageNav isLoading={isLoading} pages={pages} current={current} jump={jump} />
        )}
      </div>
      {isLoading ? (
        <CardListSkeleton listClassName={styles.list} />
      ) : (
        <div ref={list}>
          {groups.map(({ page, cards, id, label }) => (
            <ShowCardList
              key={page}
              id={id}
              tabIndex={-1}
              aria-label={label}
              className={styles.list}
            >
              {cards.map((show, index) =>
                props.renderCard({ show, isFirstCard: page === 1 && index === 0 }),
              )}
            </ShowCardList>
          ))}
        </div>
      )}
      {isFailed && props.renderPageError(retry)}
      <ListBoundary isLoading={isLoading} shown={shown} total={total} />
    </>
  );
}
