import { ListBoundarySkeleton } from './ListBoundarySkeleton';
import { usePresenter } from './usePresenter';
import type { ListBoundaryProps } from './types';

import styles from './styles.module.css';


export function ListBoundary(props: ListBoundaryProps) {
  const { isLoading } = props;
  const { hint, source, openSource } = usePresenter(props);

  return (
    <footer className={styles.end} aria-hidden={isLoading || undefined}>
      {isLoading ? (
        <ListBoundarySkeleton hint={hint} source={source} />
      ) : (
        <>
          {hint && <span role="status">{hint}</span>}
          <a href="https://www.tvmaze.com/" onClick={openSource}>
            {source}
          </a>
        </>
      )}
    </footer>
  );
}
