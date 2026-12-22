import { PageControls } from '../components/PageControls';
import { usePresenter } from './usePresenter';
import type { SelectSubjectProps } from './types';

import styles from './styles.module.css';


export function SelectSubject(props: SelectSubjectProps) {
  const { cards, isPoster, status, emptyLabel } = usePresenter(props);

  return (
    <section aria-labelledby="analytics-subjects">
      <ul className={styles.cards} data-layout={isPoster ? 'poster' : 'classic'}>
        {cards.map(({ subjectId, title, summary, isSelected, select }) => (
          <li key={subjectId}>
            <button
              className={styles.card}
              type="button"
              aria-label={title}
              aria-pressed={isSelected}
              onClick={select}
            >
              <strong>{title}</strong>
              <span>{summary}</span>
            </button>
          </li>
        ))}
      </ul>
      {emptyLabel && <p className={styles.empty}>{emptyLabel}</p>}
      <PageControls
        {...status}
        isLoading={props.isLoading}
        isMoreAvailable={props.isMoreAvailable}
      />
    </section>
  );
}
