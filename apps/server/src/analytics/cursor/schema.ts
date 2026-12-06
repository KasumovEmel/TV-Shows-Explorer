import { z } from 'zod';


export const guestSubjectId = 'guests';
const profileKey = z.string().regex(/^[a-f0-9]{64}$/);

export const analyticsCursor = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('subjects'),
    after: profileKey,
  }),
  z.strictObject({
    kind: z.literal('history'),
    subjectId: z.union([z.literal(guestSubjectId), profileKey]),
    through: z.int().positive(),
    occurredAt: z.int().nonnegative(),
    sequence: z.int().positive(),
  }),
]);
