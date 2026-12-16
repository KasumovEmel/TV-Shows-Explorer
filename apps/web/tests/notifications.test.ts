import assert from 'node:assert/strict';
import test from 'node:test';

import { closeNotification } from '~/features/notifications/NotificationProvider/logic/tasks/closeNotification';
import { enqueueNotification } from '~/features/notifications/NotificationProvider/logic/tasks/enqueueNotification';
import type { QueuedNotification } from '~/features/notifications/NotificationProvider/types';


const first: QueuedNotification = { id: 1, kind: 'error' };
const second: QueuedNotification = { id: 2, kind: 'warning' };

void test('закрытие возвращает предыдущую карточку, таймер очищает всю стопку', () => {
  const stack = { queue: [first, second] };
  const closed = closeNotification({ stack, id: second.id, reason: 'dismiss' });

  assert.deepEqual(closed, { queue: [first], departing: second });
  assert.equal(closeNotification({ stack: closed, id: second.id, reason: 'dismiss' }), closed);
  assert.deepEqual(closeNotification({ stack, id: second.id, reason: 'expire' }), { queue: [] });
  assert.deepEqual(stack.queue, [first, second]);
});

void test('прежний таймер не очищает повторное сообщение с новым ID', () => {
  const item = { ...second, id: 3 };
  const queue = enqueueNotification({ queue: [first, second], item });
  const stack = { queue };

  assert.deepEqual(queue, [first, item]);
  assert.equal(closeNotification({ stack, id: second.id, reason: 'expire' }), stack);
});

void test('уведомления о сериалах остаются отдельными даже при совпадении текста', () => {
  const saved: QueuedNotification = {
    id: 1,
    kind: 'success',
    messageKey: 'favorites.added',
    show: { id: '1', originalTitle: 'A' },
  };
  const item = { ...saved, id: 2, show: { id: '2', originalTitle: 'B' } };

  assert.deepEqual(enqueueNotification({ queue: [saved], item }), [saved, item]);
});
