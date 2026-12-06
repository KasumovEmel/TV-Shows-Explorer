import { usePresenter } from './usePresenter';
import type { CardLayoutSelectorProps } from './types';

import styles from './styles.module.css';


export function CardLayoutSelector(props: CardLayoutSelectorProps) {
  const { label, isPoster, toggle } = usePresenter(props);

  return (
    <button type="button" role="switch" aria-checked={isPoster} onClick={toggle}>
      {label}
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
}
