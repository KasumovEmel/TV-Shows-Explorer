import { ApiFailure } from '../../../errors';
import { invalidCursor } from '../../cursor/CursorCodec';
import { guestSubjectId } from '../../cursor/schema';
import type { AnalyticsEvent, StoredAnalyticsEvent } from '../../types';
import type { ReadAnalyticsHistoryInput } from '../types/ReadAnalyticsHistory';


export function readAnalyticsHistory({
  records,
  sequence,
  subjectId,
  codec,
  cursor,
  limit,
}: ReadAnalyticsHistoryInput) {
  const position = cursor === undefined ? undefined : codec.decode(cursor);
  if (position && (position.kind !== 'history' || position.subjectId !== subjectId)) {
    throw invalidCursor();
  }
  const through = position?.through ?? sequence;
  const matches: StoredAnalyticsEvent[] = [];
  for (const record of records) {
    if (record.subjectId !== subjectId || record.sequence > through) {
      continue;
    }
    const time = record.event.occurredAt;
    if (
      !position ||
      time > position.occurredAt ||
      (time === position.occurredAt && record.sequence > position.sequence)
    ) {
      matches.push(record);
    }
  }
  if (!position && matches.length === 0 && subjectId !== guestSubjectId) {
    throw new ApiFailure({ status: 404, code: 'not_found', message: 'Unknown analytics profile' });
  }
  // oxlint-disable-next-line project/object-parameters -- Array.sort передаёт две записи отдельно.
  matches.sort((a, b) => a.event.occurredAt - b.event.occurredAt || a.sequence - b.sequence);
  const page = matches.slice(0, limit);
  const last = page.at(-1);
  const nextCursor =
    last && matches.length > limit
      ? codec.encode({
          kind: 'history',
          subjectId,
          through,
          occurredAt: last.event.occurredAt,
          sequence: last.sequence,
        })
      : null;

  return { items: page.map(toHistoryEvent), nextCursor };
}

function toHistoryEvent({ event, subjectId }: StoredAnalyticsEvent): AnalyticsEvent {
  const context = { anonymous: subjectId === guestSubjectId };
  if (event.type === 'search_started') {
    // The shared history only shows how the search was started.
    return { ...event, params: { method: event.params.method }, context };
  }

  return { ...event, context };
}
