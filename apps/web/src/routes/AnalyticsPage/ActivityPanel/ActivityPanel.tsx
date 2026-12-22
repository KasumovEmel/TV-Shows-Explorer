import { AnalyticsHistory } from './AnalyticsHistory';
import { SelectSubject } from './SelectSubject';
import { usePresenter } from './usePresenter';
import type { SessionAccess } from '~/features/session';

import styles from './styles.module.css';


export function ActivityPanel(props: SessionAccess) {
  const { subjectsTitle, selection, selected, historyPrompt, refreshSubjects } =
    usePresenter(props);

  return (
    <div className={styles.content}>
      <h2 id="analytics-subjects">{subjectsTitle}</h2>
      <div className={styles.subjects}>
        <SelectSubject {...selection} />
      </div>
      {selected ? (
        <div className={styles.history}>
          <AnalyticsHistory
            key={selected.subjectId}
            subjectId={selected.subjectId}
            name={selected.title}
            signal={props.signal}
            onSessionError={props.onSessionError}
            refreshSubjects={refreshSubjects}
          />
        </div>
      ) : (
        <p className={styles.prompt}>{historyPrompt}</p>
      )}
    </div>
  );
}
