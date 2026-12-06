import { createHmac, randomBytes, randomUUID } from 'node:crypto';

import { CursorCodec } from './cursor/CursorCodec';
import { guestSubjectId } from './cursor/schema';
import { readAnalyticsHistory } from './logic/tasks/readAnalyticsHistory';
import { readAnalyticsReport } from './logic/tasks/readAnalyticsReport';
import { readAnalyticsSubjects } from './logic/tasks/readAnalyticsSubjects';
import type { GetAnalyticsReportParams } from '../generated/routes.schemas';
import type { Clock } from '../types';
import type {
  AnalyticsHistoryInput,
  AnalyticsPageInput,
  AnalyticsRecordInput,
  AnalyticsStoreOptions,
  ConfirmedAnalyticsInput,
  StoredAnalyticsEvent,
} from './types';


const clockTolerance = 5 * 60_000;

export class AnalyticsStore {
  private readonly secret = randomBytes(32);
  private readonly codec = new CursorCodec(this.secret);
  private readonly records = new Map<string, StoredAnalyticsEvent>();
  private readonly capacity: number;
  private readonly now: Clock;
  private sequence = 0;

  constructor({ capacity = 10_000, now = Date.now }: AnalyticsStoreOptions = {}) {
    this.capacity = capacity;
    this.now = now;
  }

  record({ email, event }: AnalyticsRecordInput) {
    const subjectId = email
      ? createHmac('sha256', this.secret).update('profile:').update(email).digest('hex')
      : guestSubjectId;
    const eventId = event.eventId.toLowerCase();
    const key = subjectId + ':' + eventId;
    if (this.records.has(key)) {
      return;
    }
    const now = this.now();
    const occurredAt = Math.abs(event.occurredAt - now) <= clockTolerance ? event.occurredAt : now;
    this.records.set(key, {
      subjectId,
      email,
      sequence: ++this.sequence,
      event: structuredClone({ ...event, eventId, occurredAt }),
    });

    const first = this.records.keys().next();
    if (this.records.size > this.capacity && !first.done) {
      this.records.delete(first.value);
    }
  }

  recordConfirmed({ email, action }: ConfirmedAnalyticsInput) {
    this.record({
      email,
      event: { ...action, eventId: randomUUID(), occurredAt: this.now() },
    });
  }

  listSubjects(input: AnalyticsPageInput) {
    return readAnalyticsSubjects({ ...input, records: this.records.values(), codec: this.codec });
  }

  listEvents(input: AnalyticsHistoryInput) {
    const page = readAnalyticsHistory({
      ...input,
      records: this.records.values(),
      sequence: this.sequence,
      codec: this.codec,
    });

    return structuredClone(page);
  }

  report(query: GetAnalyticsReportParams) {
    return readAnalyticsReport({ query, records: this.records.values(), now: this.now() });
  }
}
