import { Results } from './Results';
import { SearchIntro } from './SearchIntro';
import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { ShowCard } from '~/modules/catalog/components/ShowCard';
import type { SearchPageProps } from './types';

import styles from './styles.module.css';


export function SearchPage(props: SearchPageProps) {
  const { intro, results, resultsRef, term, cardProps } = usePresenter(props);
  const headingId = 'search-heading';

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <AppHeader
          account={props.account}
          count={props.favorites.count}
          contentHeadingId={headingId}
        />
      </div>
      <main className={styles.main}>
        <div className={styles.intro}>
          <SearchIntro {...intro} isRestored={props.isRestored} headingId={headingId} />
        </div>
        <div className={styles.results} ref={resultsRef}>
          {results && (
            <Results
              key={term}
              {...results}
              renderCard={({ show, isFirstCard }) => (
                <ShowCard key={show.id} isPosterPriority={isFirstCard} {...cardProps(show)} />
              )}
            />
          )}
        </div>
      </main>
    </div>
  );
}
