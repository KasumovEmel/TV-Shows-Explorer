import { AnalyticsHistory } from '../AnalyticsHistory';
import { PageControls } from '../PageControls';
import { usePresenter } from './usePresenter';
import type { AnalyticsAccess } from '../../types';

import styles from './styles.module.css';


export function AnalyticsDirectory(props: AnalyticsAccess) {
  const {
    subjectsTitle,
    historyPrompt,
    cards,
    selected,
    isPoster,
    status,
    emptyLabel,
    refreshSubjects,
  } = usePresenter(props);

  return (
    <div className={styles.content}>
      <section aria-labelledby="analytics-subjects">
        <h2 id="analytics-subjects">{subjectsTitle}</h2>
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
        <PageControls {...status} />
      </section>
      {selected ? (
        <AnalyticsHistory
          key={selected.subjectId}
          subjectId={selected.subjectId}
          name={selected.title}
          signal={props.signal}
          onSessionError={props.onSessionError}
          refreshSubjects={refreshSubjects}
        />
      ) : (
        <p className={styles.prompt}>{historyPrompt}</p>
      )}
    </div>
  );
}
