import { useCallback, useEffect, useRef, useState } from 'react';

import { closeNotification } from './logic/tasks/closeNotification';
import { enqueueNotification } from './logic/tasks/enqueueNotification';
import type { NotificationEvent } from '../types';
import type { NotificationStack } from './logic/types/NotificationQueue';


export function usePresenter() {
  const [stack, setStack] = useState<NotificationStack>({ queue: [] });
  const nextId = useRef(0);

  const notify = useCallback((event: NotificationEvent) => {
    const item = { ...event, id: ++nextId.current };
    setStack(({ queue }) => ({ queue: enqueueNotification({ queue, item }) }));
  }, []);

  const dismiss = useCallback((id: number) => {
    setStack((stack) => closeNotification({ stack, id, reason: 'dismiss' }));
  }, []);

  const expire = useCallback((id: number) => {
    setStack((stack) => closeNotification({ stack, id, reason: 'expire' }));
  }, []);

  const finishExit = useCallback((id: number) => {
    setStack((current) => (current.departing?.id === id ? { queue: current.queue } : current));
  }, []);

  useEffect(() => {
    const offline = () => notify({ kind: 'warning' });

    window.addEventListener('offline', offline);

    return () => window.removeEventListener('offline', offline);
  }, [notify]);

  return {
    cards: stack.queue.slice(-3),
    departing: stack.departing,
    notify,
    dismiss,
    expire,
    finishExit,
  };
}
