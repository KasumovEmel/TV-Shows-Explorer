import type { CloseNotificationParams, NotificationStack } from '../types/NotificationQueue';


export function closeNotification({
  stack,
  id,
  reason,
}: CloseNotificationParams): NotificationStack {
  const front = stack.queue.at(-1);
  if (front?.id !== id) {
    return stack;
  }
  if (reason === 'expire') {
    return { queue: [] };
  }
  const queue = stack.queue.slice(0, -1);

  return { queue, departing: queue.length ? front : undefined };
}
