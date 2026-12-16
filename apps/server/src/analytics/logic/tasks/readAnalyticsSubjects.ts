import { invalidCursor } from '../../cursor/CursorCodec';
import { guestSubjectId } from '../../cursor/schema';
import type { ProfileEventCount, ReadAnalyticsSubjectsInput } from '../types/ReadAnalyticsSubjects';


export function readAnalyticsSubjects({
  records,
  codec,
  cursor,
  limit,
}: ReadAnalyticsSubjectsInput) {
  const position = cursor === undefined ? undefined : codec.decode(cursor);
  if (position && position.kind !== 'subjects') {
    throw invalidCursor();
  }

  const profiles = new Map<string, ProfileEventCount>();
  let guestCount = 0;
  for (const { subjectId, email } of records) {
    if (subjectId === guestSubjectId) {
      guestCount += 1;
    } else {
      const profile = profiles.get(subjectId);
      profiles.set(subjectId, {
        email: email ?? profile?.email ?? null,
        eventCount: (profile?.eventCount ?? 0) + 1,
      });
    }
  }

  const keys = [...profiles.keys()].filter((key) => key > (position?.after ?? '')).sort();
  const page = keys.slice(0, limit);
  const last = page.at(-1);
  const nextCursor =
    last && keys.length > limit ? codec.encode({ kind: 'subjects', after: last }) : null;

  return {
    items: page.map((subjectId) => {
      const { email, eventCount } = profiles.get(subjectId)!;

      return {
        subjectId,
        label: subjectId.slice(0, 12).toUpperCase(),
        email: email ?? undefined,
        eventCount,
      };
    }),
    guests: { subjectId: guestSubjectId, eventCount: guestCount },
    nextCursor,
  };
}
