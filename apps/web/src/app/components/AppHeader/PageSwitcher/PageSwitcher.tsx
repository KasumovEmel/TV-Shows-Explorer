import { Link } from 'wouter';

import { usePresenter } from './usePresenter';
import { AnimatedCount } from '@components/AnimatedCount';
import { Button } from '@components/Button';
import type { PageSwitcherProps } from './types';

import styles from './styles.module.css';


const favoritesPath = '/favorites';

export function PageSwitcher(props: PageSwitcherProps) {
  const { current, label, count } = usePresenter(props);

  return (
    <Link href={favoritesPath} asChild>
      <Button
        variant="framedIcon"
        isTransparent
        icon="heart"
        href={favoritesPath}
        aria-current={current}
        className={styles.navigation}
        aria-label={label}
        title={label}
      >
        {count !== undefined && (
          <span className={styles.count}>
            <AnimatedCount value={count} />
          </span>
        )}
      </Button>
    </Link>
  );
}
