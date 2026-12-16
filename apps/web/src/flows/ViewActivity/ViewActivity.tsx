import { AnalyticsHistory } from './routes/AnalyticsHistory';
import { SelectSubject } from './routes/SelectSubject';
import { usePresenter } from './usePresenter';
import type { SessionAccess } from '~/domains/auth/features/session';

import styles from './styles.module.css';


export function ViewActivity(props: SessionAccess) {
  const { selection, selected, historyPrompt, refreshSubjects } = usePresenter(props);

  return (
    <div className={styles.content}>
      <SelectSubject {...selection} />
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
