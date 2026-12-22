import { SearchField } from './SearchField';
import { usePresenter } from './usePresenter';
import type { SearchIntroProps } from './types';

import styles from './styles.module.css';


export function SearchIntro(props: SearchIntroProps) {
  const { introRef, field } = props;
  const { label, heading } = usePresenter(props);

  return (
    <section ref={introRef} className={styles.intro} aria-labelledby={props.headingId}>
      <div>
        <p className={styles.eyebrow}>{label}</p>
        <h1 tabIndex={-1} id={props.headingId}>
          {heading}
        </h1>
      </div>
      <div className={styles.search}>
        <SearchField {...field} />
      </div>
    </section>
  );
}
