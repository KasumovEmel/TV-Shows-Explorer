import { NotifyContext } from '../context';
import { Notification } from './Notification';
import { usePresenter } from './usePresenter';
import type { NotificationProviderProps } from './types';

import styles from './styles.module.css';


export function NotificationProvider(props: NotificationProviderProps) {
  const { children } = props;
  const { cards, departing, notify, dismiss, expire, finishExit } = usePresenter();

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <div className={styles.stack} aria-live="polite">
        {cards.length > 0 && (
          <Notification
            cards={cards}
            departing={departing}
            onDismiss={dismiss}
            onExpire={expire}
            onExitEnd={finishExit}
          />
        )}
      </div>
    </NotifyContext.Provider>
  );
}
