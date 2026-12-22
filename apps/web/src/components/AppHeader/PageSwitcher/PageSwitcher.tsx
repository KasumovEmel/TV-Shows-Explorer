import { Link } from 'wouter';

import { usePresenter } from './usePresenter';
import { AnimatedCount } from '~/ui-kit/AnimatedCount';
import { Button } from '~/ui-kit/Button';
import type { PageSwitcherProps } from './types';

import styles from './styles.module.css';


const favoritesPath = '/favorites';

export function PageSwitcher(props: PageSwitcherProps) {
  const { count } = props;
  const { current, label, onClick } = usePresenter(props);

  return (
    <Link href={favoritesPath} asChild onClick={onClick}>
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
