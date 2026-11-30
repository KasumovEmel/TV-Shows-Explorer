import { usePresenter } from './usePresenter';

import styles from './styles.module.css';


export function CardLayoutSelector() {
  const { label, isPoster, toggle } = usePresenter();

  return (
    <button type="button" role="switch" aria-checked={isPoster} onClick={toggle}>
      {label}
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
}
