import { createHmac, timingSafeEqual } from 'node:crypto';

import { ApiFailure } from '../../errors';
import { analyticsCursor } from './schema';
import type { Cursor } from './types';


export class CursorCodec {
  constructor(private readonly secret: Buffer) {}

  encode(cursor: Cursor) {
    const value = Buffer.from(JSON.stringify(cursor)).toString('base64url');

    return value + '.' + this.sign(value).toString('hex');
  }

  decode(cursor: string): Cursor {
    const [value, signature, extra] = cursor.split('.');
    if (extra !== undefined || !/^[\w-]+$/.test(value) || !/^[a-f0-9]{64}$/.test(signature ?? '')) {
      throw invalidCursor();
    }
    if (!timingSafeEqual(this.sign(value), Buffer.from(signature, 'hex'))) {
      throw invalidCursor();
    }
    try {
      return analyticsCursor.parse(JSON.parse(Buffer.from(value, 'base64url').toString('utf8')));
    } catch {
      throw invalidCursor();
    }
  }

  private sign(value: string) {
    return createHmac('sha256', this.secret).update('cursor:').update(value).digest();
  }
}

export function invalidCursor() {
  return new ApiFailure({
    status: 400,
    code: 'invalid_input',
    message: 'Invalid analytics cursor',
  });
}
