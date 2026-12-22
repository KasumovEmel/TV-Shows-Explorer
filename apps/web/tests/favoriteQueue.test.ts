import assert from 'node:assert/strict';
import test from 'node:test';

import { createFavoriteQueue } from '~/modules/catalog/features/favorites/logic/tasks/createFavoriteQueue';
import type { RejectChange, ResolveChange, StartChange } from './favoriteQueue.types';


function pendingChange() {
  let start!: StartChange;
  let resolve!: ResolveChange;
  let reject!: RejectChange;
  const started = new Promise<void>((ready) => {
    start = ready;
  });
  const result = new Promise<boolean>((success, failure) => {
    resolve = success;
    reject = failure;
  });

  function run() {
    start();

    return result;
  }

  return { run, started, resolve, reject };
}

void test('очередь избранного отклоняет дубль и продолжает работу после ошибки', async () => {
  const { signal } = new AbortController();
  const enqueue = createFavoriteQueue(signal);
  const change = pendingChange();
  const first = enqueue({ id: '1', run: change.run });
  await change.started;
  const calls: AbortSignal[] = [];

  const run = async (active: AbortSignal) => {
    calls.push(active);

    return true;
  };

  assert.equal(await enqueue({ id: '1', run }), 'duplicate');
  const next = enqueue({ id: '2', run });
  assert.deepEqual(calls, []);
  change.reject(new Error('offline'));
  await assert.rejects(first, /offline/);
  assert.equal(await next, 'saved');
  assert.deepEqual(calls, [signal]);
  assert.equal(await enqueue({ id: '1', run }), 'saved');
});

void test('после отмены сессии ожидающие записи не запускаются', async (t) => {
  const controller = new AbortController();
  const enqueue = createFavoriteQueue(controller.signal);
  const change = pendingChange();
  const first = enqueue({ id: '1', run: change.run });
  await change.started;
  const run = t.mock.fn(async () => true);
  const next = enqueue({ id: '2', run });
  controller.abort();
  change.resolve(false);
  assert.deepEqual(await Promise.all([first, next]), ['cancelled', 'cancelled']);
  assert.equal(await enqueue({ id: '3', run }), 'cancelled');
  assert.equal(run.mock.callCount(), 0);
});

void test('после неудачной записи можно повторить действие с тем же сериалом', async () => {
  const enqueue = createFavoriteQueue(new AbortController().signal);
  assert.equal(await enqueue({ id: '1', run: async () => false }), 'failed');
  assert.equal(await enqueue({ id: '1', run: async () => true }), 'saved');
});
